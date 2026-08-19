import { http } from './client'
import { useMock } from './mock/env'
import { mockDelayFn } from './mock/delay'
import { mockLogin } from './mock/handlers'
import type { LoginSuccess } from '@/types/api'

/**
 * CONFIRMED endpoint: POST /api/v1/login.
 * Gateway verifies the ALDP JWT (Authorization header) and lazily syncs the
 * employee record in core-service (ADR-0004).
 *
 * Mock: when VITE_USE_MOCK !== 'false' (default), any token logs in as
 * "Dev Demo" and the full session flow runs (store token → set session →
 * route). No network. See README "Run" for how to switch to the real backend.
 *
 * The gateway's LoginResponse Java record uses camelCase fields
 * (employeeId / displayName / isFirstLogin); the detail-design doc names them
 * snake_case. We read defensively so either casing works. 待后端 confirm.
 */
export async function loginWithJwt(jwt: string): Promise<LoginSuccess> {
  if (useMock()) return mockDelayFn(() => mockLogin(jwt))

  // The auth header is set by the request interceptor from stored token, but
  // login is the one call where the token isn't stored yet — pass it explicitly.
  const { data } = await http.post<unknown>(
    '/api/v1/login',
    undefined,
    { headers: { Authorization: `Bearer ${jwt}` } },
  )
  return normalizeLogin(data)
}

function normalizeLogin(raw: unknown): LoginSuccess {
  const o = (raw ?? {}) as Record<string, unknown>
  return {
    employeeId: Number(o.employeeId ?? o.employee_id ?? 0),
    displayName: String(o.displayName ?? o.display_name ?? ''),
    isFirstLogin: Boolean(o.isFirstLogin ?? o.is_first_login ?? false),
  }
}
