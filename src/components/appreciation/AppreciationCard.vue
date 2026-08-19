<script setup lang="ts">
import { computed } from 'vue'
import BloomMark from '@/components/bloom/BloomMark.vue'
import { useCategoriesStore } from '@/stores/categories'
import { formatFlowers, formatRelative } from '@/utils/format'
import type { AppreciationView } from '@/types/api'

/**
 * 一条公开赞赏，渲染成「公报登记录」。
 * 小花用赞赏 id 作为种子，所以每一条都略微不同 —— 像一枚枚不同的钤印，
 * 而不是一排一模一样的图标。条目以 hairline 顶规分隔，平纸无影。
 */
const props = defineProps<{ appreciation: AppreciationView }>()

const categories = useCategoriesStore()
const categoryName = computed(() => categories.nameOf(props.appreciation.categoryId))
const when = computed(() => formatRelative(props.appreciation.sentAt))
const flowers = computed(() => formatFlowers(props.appreciation.flowerCount))
const recordNo = computed(() => `№ ${String(props.appreciation.id).padStart(4, '0')}`)
</script>

<template>
  <article class="entry cstar-card--hover">
    <div class="entry__bloom" aria-hidden="true">
      <BloomMark :seed="appreciation.id" :size="32" variant="solid" />
    </div>
    <div class="entry__body">
      <p class="entry__line">
        <span class="entry__name">{{ appreciation.giver.displayName }}</span>
        <span class="entry__verb">送给</span>
        <span class="entry__name">{{ appreciation.receiver.displayName }}</span>
        <span class="entry__flowers cstar-mono">{{ flowers }}</span>
      </p>
      <p class="entry__message">{{ appreciation.message }}</p>
      <p class="entry__meta">
        <span class="entry__chip">〔{{ categoryName }}〕</span>
        <span class="entry__dot">·</span>
        <span class="entry__no cstar-mono">{{ recordNo }}</span>
        <span class="entry__dot">·</span>
        <time class="entry__time cstar-mono" :datetime="appreciation.sentAt">{{ when }}</time>
      </p>
    </div>
  </article>
</template>

<style scoped>
.entry {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: var(--cstar-space-4);
  padding: var(--cstar-space-5) 0;
  border-top: 1px solid var(--cstar-line);
  position: relative;
}
.entry:first-child {
  border-top: none;
  padding-top: 0;
}
.entry__bloom {
  padding-top: 0.15rem;
}
.entry__line {
  margin: 0 0 var(--cstar-space-2);
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.4rem;
  font-family: var(--cstar-font-display);
  font-size: var(--cstar-fs-body);
  font-weight: 600;
}
.entry__name {
  color: var(--cstar-ink);
}
.entry__verb {
  color: var(--cstar-muted);
  font-family: var(--cstar-font-body);
  font-size: var(--cstar-fs-small);
  font-weight: 400;
}
.entry__flowers {
  margin-inline-start: auto;
  color: var(--cstar-bloom);
  font-size: var(--cstar-fs-small);
  font-weight: 600;
}
.entry__message {
  margin: 0 0 var(--cstar-space-3);
  color: var(--cstar-ink);
  line-height: 1.7;
}
.entry__meta {
  margin: 0;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.4rem;
  font-size: var(--cstar-fs-caption);
  color: var(--cstar-muted);
}
.entry__chip {
  color: var(--page-accent);
  font-weight: 600;
}
.entry__dot {
  opacity: 0.5;
}
</style>
