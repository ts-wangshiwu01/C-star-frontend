<script setup lang="ts">
import { shallowRef } from 'vue'
import { ElTabPane, ElTabs } from 'element-plus'
import LeaderboardList from '@/components/leaderboard/LeaderboardList.vue'
import type { LeaderboardScope } from '@/types/api'

// 本期（今天，北京时间）vs 全部时期（含离职，ADR-0006）。
const tab = shallowRef<LeaderboardScope>('period')
</script>

<template>
  <div class="lb cstar-page">
    <div class="cstar-container">
      <header class="lb__head">
        <span class="cstar-eyebrow">红花榜 · 公报</span>
        <h2 class="lb__title">全公司都在认可谁</h2>
        <p class="lb__lede">
          本期榜每天北京时间 0 点重置。全部时期榜保留所有人，永久不变。
        </p>
      </header>

      <ElTabs v-model="tab" class="lb__tabs">
        <ElTabPane label="本期" name="period" lazy>
          <LeaderboardList v-if="tab === 'period'" scope="period" />
        </ElTabPane>
        <ElTabPane label="全部时期" name="all_time" lazy>
          <LeaderboardList v-if="tab === 'all_time'" scope="all_time" />
        </ElTabPane>
      </ElTabs>
    </div>
  </div>
</template>

<style scoped>
.lb__head {
  margin-bottom: var(--cstar-space-4);
  padding-bottom: var(--cstar-space-4);
  border-bottom: 1px solid var(--cstar-line);
}
.lb__title {
  font-size: var(--cstar-fs-h1);
  margin-top: var(--cstar-space-2);
}
.lb__lede {
  margin: var(--cstar-space-2) 0 0;
  color: var(--cstar-muted);
  max-width: 48ch;
}
</style>
