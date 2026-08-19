import axios from 'axios'
import type { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios'
import type { ApiErrorBody } from '@/types/api'

/**
 * Shared axios instance for the C-Star gateway.
 *
 * MOCK SWITCH: by default (VITE_USE_MOCK !== 'false') the api/*.ts modules
 * return in-memory mock data and never reach this client — the app runs with
 * zero backend. To use the real API: set VITE_USE_MOCK=false (in .env /
 * .env.local / shell) AND start c-star-api-gateway (:8080) + core-service.
 * Mock data + validation live in `./mock/` (handlers.ts → data.ts).
 *
 * - Auth: every request carries `Authorization: Bearer <jwt>` from the auth
 *   store's persisted token. On 401 the token is cleared and the user is sent
 *   to /login.
 * - Errors: the gateway returns `{ error_code, error_message }` (snake_case)
 *   on non-2xx. We normalize to an `ApiError` so callers never parse axios
 *   internals. Field casing on SUCCESS bodies is normalized per-endpoint in
 *   the api/*.ts modules (gateway Java records may emit camelCase while proto
 *   uses snake_case — 待后端 confirm).
 */

const TOKEN_STORAGE_KEY = 'cstar.jwt'

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

export function setStoredToken(token: string): void {
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, token)
  } catch {
    /* storage unavailable (private mode) — session-only auth */
  }
}

export function clearStoredToken(): void {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
  } catch {
    /* ignore */
  }
}

export class ApiError extends Error {
  readonly status: number
  readonly errorCode: number | null
  constructor(message: string, status: number, errorCode: number | null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errorCode = errorCode
  }
}

/** 401 hook — set by main.ts so the client stays decoupled from the router. */
let onUnauthorized: (() => void) | null = null
export function registerUnauthorizedHandler(handler: () => void): void {
  onUnauthorized = handler
}

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

export const http: AxiosInstance = axios.create({
  baseURL,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
})

http.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getStoredToken()
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }
  return config
})

http.interceptors.response.use(
  (resp) => resp,
  (error: AxiosError<ApiErrorBody>) => {
    const status = error.response?.status ?? 0
    const body = error.response?.data
    const message =
      body?.error_message ||
      error.message ||
      'Something went wrong on our end. Try again in a moment.'
    const code = typeof body?.error_code === 'number' ? body.error_code : null

    if (status === 401) {
      clearStoredToken()
      onUnauthorized?.()
    }

    return Promise.reject(new ApiError(message, status, code))
  },
)
