import { http } from './client'
import { useMock } from './mock/env'
import { mockDelayFn } from './mock/delay'
import { mockCategories } from './mock/handlers'
import { PRESET_CATEGORIES } from './categories-data'
import type { Category } from '@/types/api'

/**
 * PENDING BACKEND (待后端): GET /api/v1/categories.
 * Phase 1 returns the 5 presets (Teamwork / Excellence / Innovation /
 * Customer Focus / Going Above & Beyond) from config; Phase 2 queries
 * admin-service (HLD §3.1 #8, GLOSSARY).
 *
 * Fallback presets are used when the endpoint is unavailable so the Give form
 * stays usable during local frontend-only development.
 */
export const FALLBACK_CATEGORIES: Category[] = PRESET_CATEGORIES

export async function fetchCategories(): Promise<Category[]> {
  if (useMock()) return mockDelayFn(() => mockCategories())
  const { data } = await http.get<unknown>('/api/v1/categories')
  const arr = Array.isArray(data) ? data : []
  return (arr as unknown[]).map(normalizeCategory)
}

function normalizeCategory(raw: unknown): Category {
  const o = (raw ?? {}) as Record<string, unknown>
  return {
    id: Number(o.id ?? 0),
    name: String(o.name ?? ''),
    description: o.description === undefined ? undefined : String(o.description),
  }
}
