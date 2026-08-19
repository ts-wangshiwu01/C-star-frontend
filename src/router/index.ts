import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { getStoredToken } from '@/api/client'

/**
 * Page accent keys map to --cstar-accent-* tokens (see tokens.css).
 * AppShell resolves the key → CSS var and sets --page-accent on the shell,
 * so the topbar title, section eyebrows and card hover edges all follow
 * the current page's hue. Brand "C-Star" stays English; everything else 中文.
 */
export type AccentKey =
  | 'home'
  | 'give'
  | 'feed'
  | 'history'
  | 'leaderboard'
  | 'login'

export const ACCENT_VAR: Record<AccentKey, string> = {
  home: 'var(--cstar-accent-home)',
  give: 'var(--cstar-accent-give)',
  feed: 'var(--cstar-accent-feed)',
  history: 'var(--cstar-accent-history)',
  leaderboard: 'var(--cstar-accent-board)',
  login: 'var(--cstar-accent-home)',
}

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { public: true, title: '登录 · C-Star', accent: 'login' },
  },
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
    meta: { title: '首页 · C-Star', accent: 'home' },
  },
  {
    path: '/give',
    name: 'give',
    component: () => import('@/views/GiveView.vue'),
    meta: { title: '送出一朵红花 · C-Star', accent: 'give' },
  },
  {
    path: '/feed',
    name: 'feed',
    component: () => import('@/views/FeedView.vue'),
    meta: { title: '全公司动态 · C-Star', accent: 'feed' },
  },
  {
    path: '/history',
    name: 'history',
    component: () => import('@/views/HistoryView.vue'),
    meta: { title: '我送出与收到的 · C-Star', accent: 'history' },
  },
  {
    path: '/leaderboard',
    name: 'leaderboard',
    component: () => import('@/views/LeaderboardView.vue'),
    meta: { title: '红花榜 · C-Star', accent: 'leaderboard' },
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(_to, _from, saved) {
    return saved ?? { top: 0 }
  },
})

router.beforeEach((to) => {
  const isPublic = to.meta.public === true
  const hasToken = !!getStoredToken()
  if (!isPublic && !hasToken) {
    return { name: 'login', query: { next: to.fullPath } }
  }
  if (to.name === 'login' && hasToken) {
    return { name: 'home' }
  }
  return true
})

router.afterEach((to) => {
  const title = (to.meta.title as string | undefined) ?? 'C-Star'
  document.title = title
})

export default router
