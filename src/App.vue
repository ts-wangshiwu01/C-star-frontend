<script setup lang="ts">
import { onMounted } from 'vue'
import AppShell from '@/components/layout/AppShell.vue'
import router from '@/router'
import { getStoredToken } from '@/api/client'
import { useAuthStore } from '@/stores/auth'
import { useQuotaStore } from '@/stores/quota'
import { useCategoriesStore } from '@/stores/categories'

// App root is a composition surface: wire global stores, render the shell.
// No feature logic lives here.
const auth = useAuthStore()
const quota = useQuotaStore()
const categories = useCategoriesStore()

onMounted(async () => {
  const token = getStoredToken()
  // Rehydrate identity after a refresh: a stored token without an in-memory
  // user means we POST /login again (idempotent — core returns the existing
  // employee with is_first_login=false). On 401 the client redirects to login.
  if (token && !auth.user) {
    try {
      await auth.login(token)
    } catch {
      void router.push({ name: 'login' })
      return
    }
  }
  void categories.load()
  if (auth.isAuthenticated) void quota.load()
})
</script>

<template>
  <AppShell>
    <router-view v-slot="{ Component }">
      <transition name="cstar-fade" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
  </AppShell>
</template>

<style scoped>
.cstar-fade-enter-active,
.cstar-fade-leave-active {
  transition: opacity var(--cstar-dur-fast) var(--cstar-ease);
}
.cstar-fade-enter-from,
.cstar-fade-leave-to {
  opacity: 0;
}
</style>
