import { http } from './client'
import { useMock } from './mock/env'
import { mockDelayFn } from './mock/delay'
import { mockLeaderboard } from './mock/handlers'
import type { LeaderboardEntry, LeaderboardScope } from '@/types/api'

/**
 * PENDING BACKEND (待后端): GET /api/v1/leaderboards?scope=period|all_time.
 * Mirrors HLD §3.1 #6. Period = today (Beijing time); all_time includes
 * departed employees (ADR-0006).
 */
export async function fetchLeaderboard(
  scope: LeaderboardScope,
): Promise<LeaderboardEntry[]> {
  if (useMock()) return mockDelayFn(() => mockLeaderboard(scope))
  const { data } = await http.get<unknown>('/api/v1/leaderboards', {
    params: { scope },
  })
  const arr = Array.isArray(data) ? data : ((data as Record<string, unknown>)?.items ?? [])
  return (arr as unknown[]).map(normalizeEntry)
}

function normalizeEntry(raw: unknown): LeaderboardEntry {
  const o = (raw ?? {}) as Record<string, unknown>
  return {
    employeeId: Number(o.employeeId ?? o.employee_id ?? 0),
    displayName: (o.displayName ?? o.display_name ?? '—') as number | string,
    total: Number(o.total ?? 0),
    rank: Number(o.rank ?? 0),
  }
}
