<script setup lang="ts">
import { computed } from 'vue'
import { bloomParams } from '@/utils/bloom'

/**
 * BloomMark — the C-Star signature, 「木刻朱花」。
 *
 * A layered camellia-style bloom (not the old flat teardrop ring):
 *   1. Outer whorl — 5/6 broad, ROUNDED petals (wide rounded tips, not pointed),
 *      filled seal-red with a thin deeper-ink edge (the woodblock ink line).
 *   2. Inner whorl — the same petal, scaled ~0.6 and rotated by half a petal
 *      angle, in deeper ink. Creates nesting/volume (an "opened rose" feel).
 *   3. Center — an antique-gold disk ringed by tiny ink stamen dots. A real
 *      detailed flower center, not a bald dot.
 *
 * Petal count/rotation/inner+center scale derive deterministically from a seed
 * (an appreciation id, a user id…), so the public feed reads like a garden of
 * subtly different blooms. Ranges are tight (see bloom.ts) — no seed can grow
 * an ugly/畸形 flower; the petal shape itself is constant.
 *
 * Two motion modes (both respect reduced-motion):
 *   - breathing: a slow ambient scale on the home hero bloom.
 *   - unfolding: a layered "花开" — whole bloom scales in, inner whorl appears,
 *     gold center pops last (spring overshoot). Used for the Give → Given moment.
 */
const props = withDefaults(
  defineProps<{
    seed: string | number
    size?: number
    variant?: 'solid' | 'soft' | 'outline'
    breathing?: boolean
    unfolding?: boolean
  }>(),
  {
    size: 24,
    variant: 'solid',
    breathing: false,
    unfolding: false,
  },
)

const params = computed(() => bloomParams(props.seed))

// The one constant petal — broad, rounded, woodblock. Points up from (50,50),
// widest near y≈22, rounded tip at y≈9. Never seeded (so shape is always clean).
const PETAL_D =
  'M50,50 C38,42 35,24 42,13 C45,9.5 55,9.5 58,13 C65,24 62,42 50,50 Z'

const n = computed(() => params.value.petals)

const outerPetals = computed(() =>
  Array.from({ length: n.value }, (_, i) => ({
    key: `o${i}`,
    rotate: (360 / n.value) * i,
    delay: `${i * 50}ms`,
  })),
)

// Inner whorl: offset by half a petal angle so it nests between the outer petals.
const innerAngle = computed(() => 180 / n.value)
const innerScaleTransform = computed(
  () =>
    `rotate(${innerAngle.value} 50 50) translate(50 50) scale(${params.value.innerScale}) translate(-50 -50)`,
)
const innerPetals = computed(() =>
  Array.from({ length: n.value }, (_, i) => ({
    key: `i${i}`,
    rotate: (360 / n.value) * i,
  })),
)

// Center: gold disk + ring of ink stamen dots.
const centerR = computed(() => 7 * params.value.centerScale)
const dotR = computed(() => 1.5 * params.value.centerScale)
const dotRing = computed(() => 4.6 * params.value.centerScale)
const stamenDots = computed(() =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3
    return {
      key: `s${i}`,
      x: 50 + dotRing.value * Math.cos(a),
      y: 50 + dotRing.value * Math.sin(a),
    }
  }),
)
</script>

<template>
  <svg
    class="bloom"
    :class="[`bloom--${variant}`, { 'bloom--breathing': breathing, 'bloom--unfolding': unfolding }]"
    :width="size"
    :height="size"
    viewBox="0 0 100 100"
    aria-hidden="true"
    focusable="false"
  >
    <g :transform="`rotate(${params.rotation} 50 50)`">
      <!-- seed rotation lives on this outer wrapper (never CSS-animated, so the
           CSS transform on .bloom-anim can't override it) -->
      <g class="bloom-anim">
        <!-- outer whorl -->
        <g class="bloom-outer">
          <path
            v-for="p in outerPetals"
            :key="p.key"
            class="bloom-petal bloom-petal--outer"
            :d="PETAL_D"
            :transform="`rotate(${p.rotate} 50 50)`"
            :style="{ animationDelay: unfolding ? p.delay : undefined }"
          />
        </g>

        <!-- inner whorl (nested, half-angle offset, scaled) -->
        <g class="bloom-inner" :transform="innerScaleTransform">
          <path
            v-for="p in innerPetals"
            :key="p.key"
            class="bloom-petal bloom-petal--inner"
            :d="PETAL_D"
            :transform="`rotate(${p.rotate} 50 50)`"
          />
        </g>

        <!-- center: gold disk + ink stamen dots -->
        <g class="bloom-center">
          <circle class="bloom-disk" cx="50" cy="50" :r="centerR" />
          <circle
            v-for="d in stamenDots"
            :key="d.key"
            class="bloom-dot"
            :cx="d.x"
            :cy="d.y"
            :r="dotR"
          />
        </g>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.bloom {
  display: block;
  overflow: visible;
}

/* All animated groups scale around the SVG center (50,50). */
.bloom-anim,
.bloom-inner,
.bloom-center {
  transform-box: view-box;
  transform-origin: center;
}

/* ---- solid: 主花 —— 印章红花瓣 + 墨边 + 深墨内层 + 金心墨蕊 ---- */
.bloom--solid .bloom-petal--outer {
  fill: var(--cstar-bloom);
  stroke: var(--cstar-bloom-ink);
  stroke-width: 1.2;
  stroke-linejoin: round;
}
.bloom--solid .bloom-petal--inner {
  fill: var(--cstar-bloom-ink);
  stroke: none;
}
.bloom--solid .bloom-disk {
  fill: var(--cstar-bloom-gold);
}
.bloom--solid .bloom-dot {
  fill: var(--cstar-bloom-ink);
}

/* ---- soft: 次要 —— 浅花瓣 + 红内层 + 米心底色 + 红蕊 ---- */
.bloom--soft .bloom-petal--outer {
  fill: var(--cstar-bloom-soft);
  stroke: none;
}
.bloom--soft .bloom-petal--inner {
  fill: var(--cstar-bloom);
  stroke: none;
}
.bloom--soft .bloom-disk {
  fill: var(--cstar-surface);
  stroke: var(--cstar-bloom);
  stroke-width: 1;
}
.bloom--soft .bloom-dot {
  fill: var(--cstar-bloom);
}

/* ---- outline: 线条 —— 描边花瓣 + 金心墨蕊（中心仍实心，保焦点） ---- */
.bloom--outline .bloom-petal--outer {
  fill: none;
  stroke: var(--cstar-bloom);
  stroke-width: 2.4;
  stroke-linejoin: round;
}
.bloom--outline .bloom-petal--inner {
  fill: none;
  stroke: var(--cstar-bloom-ink);
  stroke-width: 1.6;
  stroke-linejoin: round;
}
.bloom--outline .bloom-disk {
  fill: var(--cstar-bloom-gold);
}
.bloom--outline .bloom-dot {
  fill: var(--cstar-bloom-ink);
}

/* ---- ambient breathing (home hero) ---- */
.bloom--breathing .bloom-anim {
  animation: cstar-breathe 6s var(--cstar-ease) infinite;
}
@keyframes cstar-breathe {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

/* ---- one-shot layered unfold (Give → Given) ---- */
.bloom--unfolding .bloom-anim {
  animation: cstar-unfold var(--cstar-dur-slow) var(--cstar-ease-spring, var(--cstar-ease)) both;
}
.bloom--unfolding .bloom-petal--outer {
  opacity: 0;
  animation: cstar-petal-in var(--cstar-dur) var(--cstar-ease) both;
}
.bloom--unfolding .bloom-inner {
  opacity: 0;
  animation: cstar-inner-in var(--cstar-dur) var(--cstar-ease) 220ms both;
}
.bloom--unfolding .bloom-center {
  opacity: 0;
  transform: scale(0.4);
  animation: cstar-center-in var(--cstar-dur) var(--cstar-ease) 360ms both;
}
@keyframes cstar-unfold {
  0% {
    transform: scale(0.3);
    opacity: 0;
  }
  60% {
    opacity: 1;
  }
  80% {
    transform: scale(1.06);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}
@keyframes cstar-petal-in {
  to {
    opacity: 1;
  }
}
@keyframes cstar-inner-in {
  to {
    opacity: 1;
  }
}
@keyframes cstar-center-in {
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .bloom--breathing .bloom-anim,
  .bloom--unfolding .bloom-anim,
  .bloom--unfolding .bloom-petal--outer,
  .bloom--unfolding .bloom-inner,
  .bloom--unfolding .bloom-center {
    animation: none;
  }
  .bloom--unfolding .bloom-petal--outer,
  .bloom--unfolding .bloom-inner,
  .bloom--unfolding .bloom-center {
    opacity: 1;
    transform: none;
  }
}
</style>
