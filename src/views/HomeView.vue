<script setup lang="ts">
import { onMounted } from 'vue'
import QuotaBloom from '@/components/bloom/QuotaBloom.vue'
import AppreciationFeed from '@/components/appreciation/AppreciationFeed.vue'
import { useQuotaStore } from '@/stores/quota'

// 视图 = 组合面。加载跨特性的配额，组合 hero + 最近动态片段 + 榜单引子。
const quota = useQuotaStore()

onMounted(() => {
  if (!quota.quota) void quota.load()
})
</script>

<template>
  <div class="home cstar-page">
    <div class="cstar-container">
      <QuotaBloom />
    </div>

    <section class="cstar-container cstar-container--wide home__section">
      <div class="home__head">
        <span class="cstar-eyebrow">全公司最新 · 公报</span>
        <router-link to="/feed" class="home__more">查看全部 →</router-link>
      </div>
      <AppreciationFeed kind="feed" :size="5" />
    </section>

    <section class="cstar-container home__teaser">
      <div class="home__teaser-inner cstar-card cstar-card--hover">
        <div>
          <span class="cstar-eyebrow">红花榜 · 公报</span>
          <p class="home__teaser-line">看看全公司都在认可谁。</p>
        </div>
        <router-link to="/leaderboard" class="home__more">打开 →</router-link>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home__section {
  margin-top: var(--cstar-space-7);
}
.home__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding-bottom: var(--cstar-space-3);
  margin-bottom: var(--cstar-space-4);
  border-bottom: 1px solid var(--cstar-line);
}
.home__more {
  font-size: var(--cstar-fs-small);
  font-weight: 600;
}
.home__teaser {
  margin-top: var(--cstar-space-7);
}
.home__teaser-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--cstar-space-4);
  padding: var(--cstar-space-5) var(--cstar-space-6);
}
.home__teaser-line {
  margin: var(--cstar-space-1) 0 0;
  color: var(--cstar-ink);
  font-family: var(--cstar-font-display);
  font-weight: 700;
  font-size: var(--cstar-fs-h2);
}
</style>
