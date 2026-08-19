import { http } from './client'
import { useMock } from './mock/env'
import { mockDelayFn } from './mock/delay'
import { mockQuota } from './mock/handlers'
import type { QuotaView } from '@/types/api'

/** PENDING BACKEND (待后端): GET /api/v1/quota. Mirrors HLD §3.1 #4. */
export async function fetchQuota(): Promise<QuotaView> {
  if (useMock()) return mockDelayFn(() => mockQuota())
  const { data } = await http.get<unknown>('/api/v1/quota')
  return normalizeQuota(data)
}

function normalizeQuota(raw: unknown): QuotaView {
  const o = (raw ?? {}) as Record<string, unknown>
  return {
    remaining: Number(o.remaining ?? 0),
    default: Number(o.default ?? o.defaultQuota ?? o.default_quota ?? 0),
    consumed: Number(o.consumed ?? 0),
    periodDate: String(o.periodDate ?? o.period_date ?? ''),
  }
}
