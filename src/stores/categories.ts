import { defineStore } from 'pinia'
import { computed, shallowRef } from 'vue'
import { FALLBACK_CATEGORIES, fetchCategories } from '@/api/categories'
import type { Category } from '@/types/api'

/**
 * Categories store — shared reference data (Give form, feed labels).
 * Falls back to the 5 presets (GLOSSARY) if the endpoint is unavailable, so
 * the app stays usable in frontend-only development.
 */
export const useCategoriesStore = defineStore('categories', () => {
  const items = shallowRef<Category[]>([])
  const loading = shallowRef(false)
  const loaded = shallowRef(false)

  const byId = computed(() => {
    const map = new Map<number, Category>()
    for (const c of items.value) map.set(c.id, c)
    return map
  })

  async function load(): Promise<void> {
    if (loaded.value) return
    loading.value = true
    try {
      items.value = await fetchCategories()
      loaded.value = true
    } catch {
      // 待后端: endpoint not exposed yet — use presets so the form works.
      items.value = FALLBACK_CATEGORIES
      loaded.value = true
    } finally {
      loading.value = false
    }
  }

  function nameOf(id: number): string {
    return byId.value.get(id)?.name ?? '—'
  }

  return { items, loading, loaded, byId, load, nameOf }
})
