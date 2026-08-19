<script setup lang="ts">
/**
 * Lightweight top bar — NOT primary navigation (that lives in the sidebar).
 * Shows the current page title (tinted by the page accent) and, on mobile,
 * a hamburger that opens the sidebar drawer.
 */
defineProps<{ title: string }>()
const emit = defineEmits<{ menu: [] }>()
</script>

<template>
  <header class="topbar">
    <button
      class="topbar__menu"
      type="button"
      aria-label="打开导航"
      @click="emit('menu')"
    >
      <svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"/></svg>
    </button>
    <h1 class="topbar__title">{{ title }}</h1>
  </header>
</template>

<style scoped>
.topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: baseline;
  gap: var(--cstar-space-3);
  padding: var(--cstar-space-4) var(--cstar-space-6) var(--cstar-space-3);
  background: var(--cstar-paper);
  border-bottom: 1px solid var(--cstar-line);
}
.topbar__menu {
  display: none;
  border: 1px solid var(--cstar-line);
  background: var(--cstar-surface);
  border-radius: var(--cstar-radius);
  width: 2.2rem;
  height: 2.2rem;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--cstar-ink);
}
.topbar__title {
  font-family: var(--cstar-font-display);
  font-size: var(--cstar-fs-h2);
  font-weight: 700;
  color: var(--cstar-ink);
  letter-spacing: 0.01em;
}
.topbar__title::before {
  content: '';
  display: inline-block;
  width: 0.5rem;
  height: 1rem;
  margin-right: 0.5rem;
  vertical-align: -0.1em;
  background: var(--page-accent);
}
@media (max-width: 767px) {
  .topbar__menu {
    display: inline-flex;
  }
}
</style>
