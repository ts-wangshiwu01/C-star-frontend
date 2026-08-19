import { defineStore } from 'pinia'
import { computed, shallowRef } from 'vue'
import { fetchQuota } from '@/api/quota'
import type { QuotaView } from '@/types/api'

/**
 * Quota store — cross-feature (header widget, home, give form all read it).
 * One source of truth; views derive `remaining` etc. via computed.
 */
export const useQuotaStore = defineStore('quota', () => {
  const quota = shallowRef<QuotaView | null>(null)
  const loading = shallowRef(false)
  const error = shallowRef<string | null>(null)

  const remaining = computed(() => quota.value?.remaining ?? 0)
  const total = computed(() => quota.value?.default ?? 0)
  const consumed = computed(() => quota.value?.consumed ?? 0)
  const hasQuota = computed(() => remaining.value > 0)

  async function load(): Promise<void> {
    loading.value = true
    error.value = null
    try {
      quota.value = await fetchQuota()
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Could not load quota.'
    } finally {
      loading.value = false
    }
  }

  /** Apply a server-returned remaining (after a successful Give) without a refetch. */
  function applyRemaining(next: number): void {
    if (!quota.value) return
    const consumed = quota.value.default - next
    quota.value = { ...quota.value, remaining: next, consumed }
  }

  return {
    quota,
    loading,
    error,
    remaining,
    total,
    consumed,
    hasQuota,
    load,
    applyRemaining,
  }
})
