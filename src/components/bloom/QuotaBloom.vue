<script setup lang="ts">
import { computed } from 'vue'
import BloomMark from './BloomMark.vue'
import { useQuotaStore } from '@/stores/quota'
import { useAuthStore } from '@/stores/auth'

/**
 * QuotaBloom —— 首页头条。
 * 公报报头式：双规线 + 衬线大字 + mono 大号配额数字（每一朵花都记上账）。
 * 印章 bloom 作钤印。对用户最重要的一件事是「今天还能送几朵」，所以它配得上头条。
 */
const quota = useQuotaStore()
const auth = useAuthStore()

const seed = computed(() => auth.user?.employeeId ?? 'cstar-hero')
const hasQuota = computed(() => quota.remaining > 0)
const remaining = computed(() => quota.remaining)
</script>

<template>
  <section class="quota-bloom">
    <div class="quota-bloom__masthead">
      <span class="quota-bloom__eyebrow cstar-eyebrow">今日配额 · 公报</span>
      <BloomMark class="quota-bloom__seal" :seed="seed" :size="40" variant="solid" />
    </div>
    <div class="cstar-rule-double" />

    <div class="quota-bloom__body">
      <p v-if="hasQuota" class="quota-bloom__line">
        你今天还能送出
        <span class="quota-bloom__num cstar-mono">{{ remaining }}</span>
        朵红花
      </p>
      <p v-else class="quota-bloom__line">
        今天的红花用完啦
        <span class="quota-bloom__hint">北京时间 0 点重置。</span>
      </p>
      <router-link v-if="hasQuota" to="/give" class="quota-bloom__cta">
        去送一朵 →
      </router-link>
    </div>
  </section>
</template>

<style scoped>
.quota-bloom {
  background: var(--cstar-surface);
  border: 1px solid var(--cstar-line);
  border-radius: var(--cstar-radius);
}
.quota-bloom__masthead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--cstar-space-4) var(--cstar-space-5) var(--cstar-space-3);
}
.quota-bloom__seal {
  opacity: 0.92;
}
.quota-bloom__body {
  padding: var(--cstar-space-6) var(--cstar-space-5) var(--cstar-space-6);
}
.quota-bloom__line {
  margin: 0;
  font-family: var(--cstar-font-display);
  font-size: var(--cstar-fs-h1);
  font-weight: 700;
  line-height: 1.35;
  max-width: 24ch;
}
.quota-bloom__num {
  color: var(--cstar-bloom);
  font-size: 1.35em;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.quota-bloom__hint {
  display: block;
  font-family: var(--cstar-font-body);
  font-size: var(--cstar-fs-small);
  font-weight: 400;
  color: var(--cstar-muted);
  margin-top: var(--cstar-space-2);
}
.quota-bloom__cta {
  display: inline-block;
  margin-top: var(--cstar-space-4);
  font-family: var(--cstar-font-body);
  font-weight: 600;
  font-size: var(--cstar-fs-body);
  color: var(--cstar-bloom);
  border-bottom: 1px solid var(--cstar-bloom);
}
.quota-bloom__cta:hover {
  opacity: 0.8;
}
</style>
