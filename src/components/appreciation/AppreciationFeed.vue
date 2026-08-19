<script setup lang="ts">
import { onMounted } from 'vue'
import { ElButton } from 'element-plus'
import AppreciationCard from './AppreciationCard.vue'
import AppreciationEmpty from './AppreciationEmpty.vue'
import { useAppreciations } from '@/composables/useAppreciations'
import type { AppreciationView } from '@/types/api'

/**
 * 列表容器：持有 composable，渲染条目 + 分页页脚，把单条渲染交给
 * AppreciationCard。模板里不做排序/过滤 —— composable 持有状态，
 * 后端决定顺序。
 */
const props = defineProps<{
  kind: 'feed' | 'sent' | 'received'
  size?: number
}>()

const list = useAppreciations({ kind: props.kind, size: props.size })

onMounted(() => void list.load(1))

function itemKey(item: AppreciationView): string {
  return String(item.id)
}
</script>

<template>
  <div class="feed">
    <AppreciationEmpty v-if="list.isEmpty.value && !list.error.value" :kind="kind" />

    <p v-else-if="list.error.value" class="feed__error">
      {{ list.error.value }}
      <ElButton link type="primary" @click="list.load(1)">重试</ElButton>
    </p>

    <transition-group v-else name="cstar-list" tag="div" class="feed__list cstar-card">
      <AppreciationCard
        v-for="(item, i) in list.items.value"
        :key="itemKey(item)"
        :appreciation="item"
        class="cstar-rise feed__entry"
        :style="{ '--i': i }"
      />
    </transition-group>

    <footer v-if="list.total.value > list.size" class="feed__pager">
      <ElButton :disabled="list.page.value === 1" link @click="list.prev">
        ← 上一页
      </ElButton>
      <span class="feed__page cstar-mono">
        {{ list.page.value }} / {{ list.pageCount.value }}
      </span>
      <ElButton
        :disabled="list.page.value >= list.pageCount.value"
        link
        @click="list.next"
      >
        下一页 →
      </ElButton>
    </footer>
  </div>
</template>

<style scoped>
.feed__list {
  display: flex;
  flex-direction: column;
  padding: 0 var(--cstar-space-5);
}
.feed__entry {
  padding-inline: 0;
}
.feed__error {
  color: var(--cstar-muted);
  display: flex;
  align-items: center;
  gap: var(--cstar-space-2);
}
.feed__pager {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--cstar-space-5);
  margin-top: var(--cstar-space-5);
  font-family: var(--cstar-font-mono);
  font-size: var(--cstar-fs-small);
  color: var(--cstar-muted);
}

.cstar-list-enter-active {
  transition: opacity var(--cstar-dur) var(--cstar-ease);
}
.cstar-list-enter-from {
  opacity: 0;
}
</style>
