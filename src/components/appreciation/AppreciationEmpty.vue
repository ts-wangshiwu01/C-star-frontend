<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ElButton } from 'element-plus'

/**
 * 空态是一个行动邀请，不是一种情绪。文案按列表类型（动态 / 送出 / 收到）区分。
 */
const props = defineProps<{ kind: 'feed' | 'sent' | 'received' }>()
const router = useRouter()

const copy: Record<typeof props.kind, string> = {
  feed: '还没有人送出过红花。来当第一个吧。',
  sent: '你还没送出过红花。写一句你看到同事做了什么。',
  received: '暂时还没收到红花。帮到别人的时候，它们往往会冒出来。',
}

function goGive() {
  void router.push({ name: 'give' })
}
</script>

<template>
  <div class="empty cstar-card">
    <p class="empty__line">{{ copy[kind] }}</p>
    <ElButton v-if="kind !== 'received'" type="primary" @click="goGive">
      送出一朵红花
    </ElButton>
  </div>
</template>

<style scoped>
.empty {
  text-align: center;
  padding: var(--cstar-space-7) var(--cstar-space-4);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--cstar-space-4);
}
.empty__line {
  margin: 0;
  font-family: var(--cstar-font-display);
  color: var(--cstar-muted);
  max-width: 32ch;
  font-size: var(--cstar-fs-h2);
}
</style>
