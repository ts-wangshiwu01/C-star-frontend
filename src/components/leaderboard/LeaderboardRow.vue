<script setup lang="ts">
import { computed } from 'vue'
import { formatCount } from '@/utils/format'
import type { LeaderboardEntry } from '@/types/api'

/** 第 4 名及以后的单行。前三名在列表里渲染成颁奖台。 */
const props = defineProps<{ entry: LeaderboardEntry }>()
const total = computed(() => formatCount(props.entry.total))
const name = computed(() => String(props.entry.displayName))
</script>

<template>
  <li class="row">
    <span class="row__rank cstar-mono">{{ entry.rank }}</span>
    <span class="row__name">{{ name }}</span>
    <span class="row__total cstar-mono">{{ total }}</span>
  </li>
</template>

<style scoped>
.row {
  display: grid;
  grid-template-columns: 2.5rem 1fr auto;
  align-items: center;
  gap: var(--cstar-space-3);
  padding: var(--cstar-space-3) var(--cstar-space-4);
  border-bottom: 1px solid var(--cstar-line);
  transition: background var(--cstar-dur-fast) var(--cstar-ease);
}
.row:hover {
  background: var(--cstar-paper-tint);
}
.row:last-child {
  border-bottom: none;
}
.row__rank {
  color: var(--cstar-muted);
  font-size: var(--cstar-fs-small);
}
.row__name {
  font-family: var(--cstar-font-display);
  font-weight: 600;
  color: var(--cstar-ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.row__total {
  color: var(--cstar-bloom);
  font-weight: 600;
  text-align: right;
}
</style>
