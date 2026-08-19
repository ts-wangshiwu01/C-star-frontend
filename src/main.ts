import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

import App from './App.vue'
import router from './router'
import { registerUnauthorizedHandler } from './api/client'

import './styles/tokens.css'
import './styles/base.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(ElementPlus)

for (const [name, comp] of Object.entries(ElementPlusIconsVue)) {
  app.component(name, comp)
}

// Wire the API client's 401 path to the router so it can redirect to login
// without importing the router inside the client module.
registerUnauthorizedHandler(() => {
  if (router.currentRoute.value.name !== 'login') {
    void router.push({
      name: 'login',
      query: { next: router.currentRoute.value.fullPath },
    })
  }
})

app.mount('#app')
