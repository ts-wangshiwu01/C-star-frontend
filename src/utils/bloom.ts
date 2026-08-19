/**
 * Deterministic bloom parameters from a seed (e.g. an appreciation id).
 * Pure utility — not a composable. Feeds BloomMark.vue so every feed entry
 * is a slightly different flower (a garden, not identical icons), while the
 * same id always renders the same flower.
 *
 * Ranges are deliberately TIGHT so no seed can produce an ugly/畸形 bloom:
 *  - petals ∈ {5, 6} only (5 weighted 2:1). 7/8 petals read as gears; dropped.
 *  - the petal PATH itself is constant (never seeded) — shape is always the
 *    same broad, rounded, woodblock petal. Variation comes only from count,
 *    rotation, and tiny inner/center scale jitter, all of which look good
 *    across their entire range.
 */
export interface BloomParams {
  /** Petal count — 5 (most classic) or 6. Never 7/8. */
  petals: 5 | 6
  /** Overall rotation in degrees [0, 360). */
  rotation: number
  /** Inner whorl scale relative to outer, in [0.58, 0.64] — subtle nesting. */
  innerScale: number
  /** Center disk scale in [0.9, 1.1] — subtle center size jitter. */
  centerScale: number
}

/** Tiny deterministic hash → [0,1). */
function hashSeed(seed: string | number): number {
  const s = String(seed)
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) / 4294967296
}

function pick<T>(arr: readonly T[], r: number): T {
  return arr[Math.floor(r * arr.length) % arr.length]
}

export function bloomParams(seed: string | number): BloomParams {
  const r1 = hashSeed(`${seed}#1`)
  const r2 = hashSeed(`${seed}#2`)
  const r3 = hashSeed(`${seed}#3`)
  const r4 = hashSeed(`${seed}#4`)
  return {
    petals: pick([5, 5, 6] as const, r1), // 5 出现两倍频，最经典
    rotation: Math.round(r2 * 360),
    innerScale: 0.58 + r3 * 0.06,
    centerScale: 0.9 + r4 * 0.2,
  }
}
