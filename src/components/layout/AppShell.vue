<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { useRoute } from 'vue-router'
import AppSidebar from './AppSidebar.vue'
import AppTopbar from './AppTopbar.vue'
import AppFooter from './AppFooter.vue'
import { ACCENT_VAR, type AccentKey } from '@/router'

/**
 * App shell — composition surface.
 * Left sidebar (fixed on desktop, drawer on mobile) + a main column with a
 * lightweight top bar, the routed view, and the footer. Login is chromeless.
 *
 * Owns: the mobile drawer open state + the per-route `--page-accent` so every
 * child (topbar title, eyebrows, card hover edges) follows the current hue.
 */
const route = useRoute()
const isChromeless = computed(() => route.meta.public === true)

const drawerOpen = shallowRef(false)
function openDrawer(): void {
  drawerOpen.value = true
}
function closeDrawer(): void {
  drawerOpen.value = false
}

const accentVar = computed(() => {
  const key = (route.meta.accent as AccentKey | undefined) ?? 'home'
  return ACCENT_VAR[key] ?? ACCENT_VAR.home
})
const pageTitle = computed(() => {
  const t = route.meta.title as string | undefined
  // titles look like "首页 · C-Star" — keep just the leading Chinese part
  return t ? t.split(' · ')[0] : 'C-Star'
})
const accentStyle = computed(() => ({
  '--page-accent': accentVar.value,
}))
</script>

<template>
  <div class="shell" :style="accentStyle">
    <template v-if="isChromeless">
      <main class="shell__content">
        <slot />
      </main>
    </template>

    <template v-else>
      <transition name="cstar-fade">
        <div v-if="drawerOpen" class="shell__backdrop" @click="closeDrawer" />
      </transition>

      <AppSidebar :open="drawerOpen" @close="closeDrawer" />

      <div class="shell__main">
        <AppTopbar :title="pageTitle" @menu="openDrawer" />
        <main class="shell__content">
          <slot />
        </main>
        <AppFooter />
      </div>
    </template>
  </div>
</template>

<style scoped>
.shell {
  min-height: 100%;
}
.shell__main {
  margin-left: var(--cstar-sidebar-width);
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}
.shell__content {
  flex: 1 1 auto;
}
.shell__backdrop {
  position: fixed;
  inset: 0;
  background: rgba(28, 31, 38, 0.42);
  z-index: 35;
}
.cstar-fade-enter-active,
.cstar-fade-leave-active {
  transition: opacity var(--cstar-dur) var(--cstar-ease);
}
.cstar-fade-enter-from,
.cstar-fade-leave-to {
  opacity: 0;
}
@media (max-width: 767px) {
  .shell__main {
    margin-left: 0;
  }
}
</style>
