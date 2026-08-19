import { computed, ref, shallowRef } from 'vue'
import { fetchLeaderboard } from '@/api/leaderboard'
import type { LeaderboardEntry, LeaderboardScope } from '@/types/api'

/**
 * Feature-local composable for one leaderboard scope.
 * The view owns tab switching; each tab mounts its own useLeaderboard.
 */
export function useLeaderboard(scope: LeaderboardScope) {
  const entries = ref<LeaderboardEntry[]>([])
  const loading = shallowRef(false)
  const error = shallowRef<string | null>(null)

  // Top 3 kept distinct for the podium treatment; rest in a plain list.
  const podium = computed(() => entries.value.slice(0, 3))
  const rest = computed(() => entries.value.slice(3))

  async function load(): Promise<void> {
    loading.value = true
    error.value = null
    try {
      entries.value = await fetchLeaderboard(scope)
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Could not load the board.'
      entries.value = []
    } finally {
      loading.value = false
    }
  }

  return { entries, loading, error, podium, rest, load }
}
