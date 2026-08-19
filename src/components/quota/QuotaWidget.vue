<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import BloomMark from '@/components/bloom/BloomMark.vue'
import { useQuotaStore } from '@/stores/quota'

/**
 * QuotaWidget —— 侧边栏底部的紧凑配额卡。
 * 一朵小花 +「今日剩 N」+ 一条已用/总额的细进度条。点它去送花页
 * （配额唯一被消耗的地方）。
 */
const quota = useQuotaStore()
const router = useRouter()

const pct = computed(() => {
  if (quota.total <= 0) return 0
  return Math.round((quota.consumed / quota.total) * 100)
})
const low = computed(() => quota.remaining === 0)

function go() {
  void router.push({ name: 'give' })
}
</script>

<template>
  <button
    class="quota-widget"
    :class="{ 'quota-widget--low': low }"
    type="button"
    @click="go"
  >
    <BloomMark :seed="'quota'" :size="18" variant="solid" />
    <span class="quota-widget__body">
      <span class="quota-widget__num cstar-mono">{{ quota.remaining }}</span>
      <span class="quota-widget__label">今日剩余</span>
    </span>
    <span class="quota-widget__bar" aria-hidden="true">
      <span class="quota-widget__fill" :style="{ width: `${100 - pct}%` }" />
    </span>
  </button>
</template>

<style scoped>
.quota-widget {
  display: flex;
  align-items: center;
  gap: var(--cstar-space-2);
  width: 100%;
  padding: 0.4rem 0.5rem;
  border: 1px solid var(--cstar-line);
  border-radius: var(--cstar-radius);
  background: var(--cstar-surface);
  cursor: pointer;
  transition: border-color var(--cstar-dur-fast) var(--cstar-ease),
    background var(--cstar-dur-fast) var(--cstar-ease);
}
.quota-widget:hover {
  border-color: var(--cstar-bloom);
  background: var(--cstar-paper-tint);
}
.quota-widget--low {
  opacity: 0.72;
}
.quota-widget__body {
  display: inline-flex;
  align-items: baseline;
  gap: 0.3rem;
  line-height: 1;
}
.quota-widget__num {
  font-weight: 600;
  color: var(--cstar-ink);
}
.quota-widget__label {
  font-size: var(--cstar-fs-caption);
  color: var(--cstar-muted);
}
.quota-widget__bar {
  margin-left: auto;
  width: 30px;
  height: 3px;
  border-radius: 0;
  background: var(--cstar-line);
  overflow: hidden;
}
.quota-widget__fill {
  display: block;
  height: 100%;
  background: var(--cstar-bloom);
  transition: width var(--cstar-dur) var(--cstar-ease);
}
</style>
