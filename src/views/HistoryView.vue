<script setup lang="ts">
import { shallowRef } from 'vue'
import { ElTabPane, ElTabs } from 'element-plus'
import AppreciationFeed from '@/components/appreciation/AppreciationFeed.vue'

// 送出 vs 收到，同一页。每个 pane 懒加载，只有激活的列表才取数。
const tab = shallowRef<'sent' | 'received'>('sent')
</script>

<template>
  <div class="history cstar-page">
    <div class="cstar-container cstar-container--wide">
      <header class="history__head">
        <span class="cstar-eyebrow">送出与收到 · 公报</span>
        <h2 class="history__title">我的红花</h2>
      </header>

      <ElTabs v-model="tab" class="history__tabs">
        <ElTabPane label="我送出的" name="sent" lazy>
          <AppreciationFeed kind="sent" :size="10" />
        </ElTabPane>
        <ElTabPane label="我收到的" name="received" lazy>
          <AppreciationFeed kind="received" :size="10" />
        </ElTabPane>
      </ElTabs>
    </div>
  </div>
</template>

<style scoped>
.history__head {
  margin-bottom: var(--cstar-space-4);
  padding-bottom: var(--cstar-space-4);
  border-bottom: 1px solid var(--cstar-line);
}
.history__title {
  font-size: var(--cstar-fs-h1);
  margin-top: var(--cstar-space-2);
}
</style>
