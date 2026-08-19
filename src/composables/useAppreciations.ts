import { computed, ref, shallowRef } from 'vue'
import {
  fetchFeed,
  fetchReceived,
  fetchSent,
} from '@/api/appreciation'
import type { AppreciationView, PageResult } from '@/types/api'

type Kind = 'feed' | 'sent' | 'received'

const fetchers: Record<Kind, (p: { page: number; size: number }) => Promise<PageResult<AppreciationView>>> = {
  feed: fetchFeed,
  sent: fetchSent,
  received: fetchReceived,
}

/**
 * Feature-local composable for a paginated appreciation list.
 * Keeps list state out of the view; the view only reads + calls actions.
 * Options object pattern per the composables skill.
 */
export function useAppreciations(options: { kind: Kind; size?: number } = { kind: 'feed' }) {
  const { kind, size = 10 } = options

  const items = ref<AppreciationView[]>([])
  const page = shallowRef(1)
  const total = shallowRef(0)
  const loading = shallowRef(false)
  const error = shallowRef<string | null>(null)

  const pageCount = computed(() => Math.max(1, Math.ceil(total.value / size)))
  const isEmpty = computed(() => !loading.value && items.value.length === 0)

  async function load(target = 1): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const result = await fetchers[kind]({ page: target, size })
      items.value = result.items
      total.value = result.total
      page.value = target
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Could not load recognitions.'
      items.value = []
      total.value = 0
    } finally {
      loading.value = false
    }
  }

  function next(): void {
    if (page.value < pageCount.value) void load(page.value + 1)
  }
  function prev(): void {
    if (page.value > 1) void load(page.value - 1)
  }

  return { items, page, size, total, pageCount, loading, error, isEmpty, load, next, prev }
}
