<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { ElButton } from 'element-plus'
import BloomMark from '@/components/bloom/BloomMark.vue'
import LeaderboardRow from './LeaderboardRow.vue'
import { useLeaderboard } from '@/composables/useLeaderboard'
import { formatCount } from '@/utils/format'
import type { LeaderboardScope } from '@/types/api'

/**
 * 榜单列表容器。持有一个 scope 的 composable，前三名渲染成颁奖台，
 * 其余渲染成排名列表。视图负责切换 scope。
 */
const props = defineProps<{ scope: LeaderboardScope }>()
const board = useLeaderboard(props.scope)

onMounted(() => void board.load())

const podium = computed(() => board.podium.value)
const rest = computed(() => board.rest.value)
const hasData = computed(() => board.entries.value.length > 0)

function podiumSeed(rank: number): string | number {
  return `${props.scope}-${rank}`
}
function podiumSize(rank: number): number {
  return rank === 1 ? 64 : 48
}
function podiumTotal(entry: { total: number }): string {
  return formatCount(entry.total)
}
</script>

<template>
  <div class="board">
    <p v-if="board.error.value" class="board__error">
      {{ board.error.value }}
      <ElButton link type="primary" @click="board.load()">重试</ElButton>
    </p>

    <template v-else-if="hasData">
      <ol v-if="podium.length" class="podium" aria-label="三甲">
        <li
          v-for="(e, i) in podium"
          :key="e.employeeId"
          class="podium__item cstar-rise"
          :class="[`podium__item--${e.rank}`]"
          :style="{ '--i': i }"
        >
          <BloomMark :seed="podiumSeed(e.rank)" :size="podiumSize(e.rank)" variant="solid" />
          <span class="podium__rank cstar-mono">第 {{ e.rank }} 名</span>
          <span class="podium__name">{{ e.displayName }}</span>
          <span class="podium__total cstar-mono">{{ podiumTotal(e) }} 朵</span>
        </li>
      </ol>

      <div v-if="rest.length" class="board__rest cstar-card" aria-label="第四名及以后">
        <div class="board__head">
          <span class="cstar-eyebrow">名次</span>
          <span class="cstar-eyebrow">姓名</span>
          <span class="cstar-eyebrow board__head-total">累计红花</span>
        </div>
        <ul class="board__rows">
          <LeaderboardRow
            v-for="e in rest"
            :key="e.employeeId"
            :entry="e"
          />
        </ul>
      </div>
    </template>

    <p v-else-if="!board.loading.value" class="board__empty">
      这个榜上还没有红花。
    </p>
  </div>
</template>

<style scoped>
.board__error {
  color: var(--cstar-muted);
  display: flex;
  align-items: center;
  gap: var(--cstar-space-2);
}
.board__empty {
  color: var(--cstar-muted);
  text-align: center;
  padding: var(--cstar-space-6);
  font-family: var(--cstar-font-display);
}
/* 三甲：纸面内嵌的三联格，hairline 分隔，第一名印章红左规 */
.podium {
  list-style: none;
  margin: 0 0 var(--cstar-space-5);
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border: 1px solid var(--cstar-line);
  border-radius: var(--cstar-radius);
  background: var(--cstar-surface);
}
.podium__item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.3rem;
  padding: var(--cstar-space-5) var(--cstar-space-3);
  border-right: 1px solid var(--cstar-line);
}
.podium__item:last-child {
  border-right: none;
}
.podium__item--1 {
  background: var(--cstar-bloom-tint);
}
.podium__item--1::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 2px;
  background: var(--cstar-bloom);
}
.podium__rank {
  font-size: var(--cstar-fs-caption);
  letter-spacing: 0.06em;
  color: var(--cstar-muted);
}
.podium__name {
  font-family: var(--cstar-font-display);
  font-weight: 700;
  font-size: var(--cstar-fs-h2);
  color: var(--cstar-ink);
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.podium__total {
  color: var(--cstar-bloom);
  font-weight: 600;
}
/* 名榜正文：表头 + 规线行 */
.board__rest {
  padding: 0;
  overflow: hidden;
}
.board__head {
  display: grid;
  grid-template-columns: 2.5rem 1fr auto;
  gap: var(--cstar-space-3);
  padding: var(--cstar-space-3) var(--cstar-space-4);
  border-bottom: 1px solid var(--cstar-ink);
  background: var(--cstar-paper-tint);
}
.board__head-total {
  text-align: right;
}
.board__rows {
  list-style: none;
  margin: 0;
  padding: 0;
}
@media (max-width: 540px) {
  .podium {
    grid-template-columns: 1fr;
  }
  .podium__item {
    border-right: none;
    border-bottom: 1px solid var(--cstar-line);
  }
  .podium__item:last-child {
    border-bottom: none;
  }
}
</style>
