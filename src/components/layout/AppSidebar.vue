<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElButton } from 'element-plus'
import BloomMark from '@/components/bloom/BloomMark.vue'
import QuotaWidget from '@/components/quota/QuotaWidget.vue'
import { useAuthStore } from '@/stores/auth'

/**
 * 左侧报头栏 —— 主导航（取代顶部导航）。
 * 桌面：固定左栏常驻；窄屏：离屏抽屉（开合状态由 AppShell 持有，经 `open` 传入）。
 *
 * 正式报道风：品牌用衬线、导航是 hairline 分隔的规整列表，激活态为
 * 左侧 accent 规线 + 衬线加粗（不是彩色药丸）。Bloom 作报头钤印。
 */
defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

interface NavItem {
  to: string
  label: string
  accent: string
  icon: string
}

const navItems: NavItem[] = [
  { to: '/', label: '首页', accent: 'var(--cstar-accent-home)', icon: 'home' },
  { to: '/feed', label: '动态', accent: 'var(--cstar-accent-feed)', icon: 'feed' },
  { to: '/history', label: '收发', accent: 'var(--cstar-accent-history)', icon: 'history' },
  { to: '/leaderboard', label: '榜单', accent: 'var(--cstar-accent-board)', icon: 'board' },
]

const activePath = computed(() => route.path)

const initial = computed(() => {
  const name = auth.displayName.trim()
  return name ? name.charAt(0) : '·'
})

function go(to: string): void {
  emit('close')
  void router.push(to)
}
function onSignOut(): void {
  emit('close')
  auth.logout()
  void router.push({ name: 'login' })
}
</script>

<template>
  <aside class="sidebar" :class="{ 'sidebar--open': open }">
    <div class="sidebar__brand">
      <BloomMark :seed="'cstar-brand'" :size="28" variant="solid" />
      <span class="sidebar__brand-name">C-Star</span>
    </div>

    <ElButton
      class="sidebar__give"
      type="primary"
      @click="go('/give')"
    >
      <BloomMark :seed="'give-cta'" :size="14" variant="solid" />
      送出一朵红花
    </ElButton>

    <nav class="sidebar__nav" aria-label="主导航">
      <button
        v-for="item in navItems"
        :key="item.to"
        type="button"
        class="nav-item"
        :class="{ 'nav-item--active': activePath === item.to }"
        :style="{ '--item-accent': item.accent }"
        @click="go(item.to)"
      >
        <span class="nav-item__icon" aria-hidden="true">
          <svg v-if="item.icon === 'home'" viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M12 3 3 11h2v9h5v-6h4v6h5v-9h2z"/></svg>
          <svg v-else-if="item.icon === 'feed'" viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M4 6h16v2H4zm0 5h16v2H4zm0 5h10v2H4z"/></svg>
          <svg v-else-if="item.icon === 'history'" viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M7 7h2v6H7zm8 4h2v6h-2zM3 4h6v2H3zm12 0h6v2h-6z"/><path fill="currentColor" d="m9 17-4 1 1-4z"/></svg>
          <svg v-else viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M5 4h14v3a5 5 0 0 1-4 4.9V15a4 4 0 0 1 3 3.9V20H6v-1.1A4 4 0 0 1 9 15v-3.1A5 5 0 0 1 5 7z"/></svg>
        </span>
        <span class="nav-item__label">{{ item.label }}</span>
      </button>
    </nav>

    <div class="sidebar__foot">
      <QuotaWidget />
      <button type="button" class="me" @click="onSignOut">
        <span class="me__avatar" aria-hidden="true">{{ initial }}</span>
        <span class="me__body">
          <span class="me__name">{{ auth.displayName || '未登录' }}</span>
          <span class="me__out">退出登录</span>
        </span>
      </button>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: var(--cstar-sidebar-width);
  background: var(--cstar-surface);
  border-right: 1px solid var(--cstar-line);
  display: flex;
  flex-direction: column;
  padding: var(--cstar-space-6) var(--cstar-space-4) var(--cstar-space-4);
  gap: var(--cstar-space-4);
  z-index: 40;
  overflow-y: auto;
  transition: transform var(--cstar-dur) var(--cstar-ease);
}
.sidebar__brand {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0 var(--cstar-space-2) var(--cstar-space-3);
  border-bottom: 1px solid var(--cstar-line);
  font-family: var(--cstar-font-display);
  font-weight: 900;
  font-size: 1.35rem;
  letter-spacing: 0.01em;
  color: var(--cstar-ink);
}
.sidebar__brand-name {
  line-height: 1;
}
.sidebar__give {
  width: 100%;
  border-radius: var(--cstar-radius);
  font-weight: 600;
  letter-spacing: 0.02em;
}
.sidebar__give :deep(span) {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}
.sidebar__nav {
  display: flex;
  flex-direction: column;
  margin-top: var(--cstar-space-1);
  border-top: 1px solid var(--cstar-line);
}
.nav-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.65rem 0.7rem;
  border: none;
  border-bottom: 1px solid var(--cstar-line);
  background: transparent;
  border-radius: 0;
  color: var(--cstar-muted);
  font-family: var(--cstar-font-display);
  font-size: var(--cstar-fs-body);
  font-weight: 500;
  cursor: pointer;
  text-align: left;
  transition: color var(--cstar-dur-fast) var(--cstar-ease),
    background var(--cstar-dur-fast) var(--cstar-ease);
}
.nav-item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 2px;
  background: var(--item-accent);
  opacity: 0;
  transition: opacity var(--cstar-dur-fast) var(--cstar-ease);
}
.nav-item:hover {
  color: var(--cstar-ink);
  background: var(--cstar-paper-tint);
}
.nav-item--active {
  color: var(--cstar-ink);
  background: var(--cstar-paper-tint);
  font-weight: 700;
}
.nav-item--active::before {
  opacity: 1;
}
.nav-item__icon {
  display: inline-flex;
  width: 1.25rem;
  justify-content: center;
  opacity: 0.75;
}
.nav-item--active .nav-item__icon {
  opacity: 1;
  color: var(--item-accent);
}
.sidebar__foot {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: var(--cstar-space-3);
  padding-top: var(--cstar-space-4);
  border-top: 1px solid var(--cstar-line);
}
.me {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  width: 100%;
  padding: 0.4rem 0.3rem;
  border: none;
  background: transparent;
  border-radius: 0;
  cursor: pointer;
  transition: background var(--cstar-dur-fast) var(--cstar-ease);
}
.me:hover {
  background: var(--cstar-paper-tint);
}
.me__avatar {
  width: 1.85rem;
  height: 1.85rem;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--cstar-bloom);
  color: var(--cstar-surface);
  font-family: var(--cstar-font-mono);
  font-size: 0.8rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.me__body {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  line-height: 1.25;
  min-width: 0;
}
.me__name {
  font-size: var(--cstar-fs-small);
  font-weight: 600;
  color: var(--cstar-ink);
  max-width: 11ch;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.me__out {
  font-size: var(--cstar-fs-caption);
  color: var(--cstar-muted);
}

/* 窄屏：离屏抽屉 */
@media (max-width: 767px) {
  .sidebar {
    transform: translateX(-100%);
    box-shadow: var(--cstar-shadow-lg);
  }
  .sidebar--open {
    transform: translateX(0);
  }
}
</style>
