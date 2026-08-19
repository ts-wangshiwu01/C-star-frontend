import { defineStore } from 'pinia'
import { computed, shallowRef } from 'vue'
import { loginWithJwt } from '@/api/auth'
import {
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from '@/api/client'
import type { LoginSuccess } from '@/types/api'

/**
 * Auth store — the single source of truth for "who am I".
 * Cross-feature (header, every view), so it lives in Pinia, not a composable.
 */
export const useAuthStore = defineStore('auth', () => {
  const token = shallowRef<string | null>(getStoredToken())
  const user = shallowRef<LoginSuccess | null>(null)
  const error = shallowRef<string | null>(null)
  const loading = shallowRef(false)

  const isAuthenticated = computed(() => !!token.value)
  const displayName = computed(() => user.value?.displayName ?? '')
  const isFirstLogin = computed(() => user.value?.isFirstLogin ?? false)

  async function login(jwt: string): Promise<LoginSuccess> {
    loading.value = true
    error.value = null
    try {
      const result = await loginWithJwt(jwt)
      setStoredToken(jwt)
      token.value = jwt
      user.value = result
      return result
    } catch (e) {
      clearStoredToken()
      token.value = null
      user.value = null
      error.value = e instanceof Error ? e.message : 'Sign-in failed.'
      throw e
    } finally {
      loading.value = false
    }
  }

  function logout(): void {
    clearStoredToken()
    token.value = null
    user.value = null
  }

  /** Restore identity from a stored token (called once on app boot). */
  function setSession(jwt: string, result: LoginSuccess): void {
    token.value = jwt
    user.value = result
  }

  return {
    token,
    user,
    error,
    loading,
    isAuthenticated,
    displayName,
    isFirstLogin,
    login,
    logout,
    setSession,
  }
})
