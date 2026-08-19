<script setup lang="ts">
import AppreciationFeed from '@/components/appreciation/AppreciationFeed.vue'

// 全公司公开动态。只读浏览每一条赞赏。
</script>

<template>
  <div class="feed cstar-page">
    <div class="cstar-container cstar-container--wide">
      <header class="feed__head">
        <span class="cstar-eyebrow">全公司动态 · 公报</span>
        <h2 class="feed__title">每一朵红花，按最新排序</h2>
      </header>
      <AppreciationFeed kind="feed" :size="10" />
    </div>
  </div>
</template>

<style scoped>
.feed__head {
  margin-bottom: var(--cstar-space-5);
  padding-bottom: var(--cstar-space-4);
  border-bottom: 1px solid var(--cstar-line);
}
.feed__title {
  font-size: var(--cstar-fs-h1);
  margin-top: var(--cstar-space-2);
}
</style>
