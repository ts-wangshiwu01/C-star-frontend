<script setup lang="ts">
import AppreciationForm from '@/components/appreciation/AppreciationForm.vue'
import type { SendAppreciationResult } from '@/types/api'

// 薄视图：标题 + 表单。送花时刻归表单；视图仅确认成功
// （侧边栏配额组件实时更新）。
function onGiven(_result: SendAppreciationResult): void {
  // bloom 时刻 + 「已送出」toast 都在表单内处理。这里无需再做 ——
  // 用户可以直接再送一朵。
}
</script>

<template>
  <div class="give cstar-page">
    <div class="cstar-container">
      <header class="give__head">
        <span class="cstar-eyebrow">送花 · 公报</span>
        <h2 class="give__title">送出一朵红花</h2>
        <p class="give__lede">
          写清楚你看到 TA 做了什么。它是公开的、会留下来的 —— 所以具体一点。
        </p>
      </header>

      <div class="give__card cstar-card">
        <AppreciationForm @given="onGiven" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.give__head {
  margin-bottom: var(--cstar-space-5);
  padding-bottom: var(--cstar-space-4);
  border-bottom: 1px solid var(--cstar-line);
}
.give__title {
  font-size: var(--cstar-fs-h1);
  margin-top: var(--cstar-space-2);
}
.give__lede {
  margin: var(--cstar-space-2) 0 0;
  color: var(--cstar-muted);
  max-width: 40ch;
}
.give__card {
  padding: var(--cstar-space-6);
}
</style>
