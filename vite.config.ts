import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// C-Star frontend dev/build config.
// Backend base URL is configurable via VITE_API_BASE_URL (defaults to http://localhost:8080,
// matching c-star-api-gateway application.yml server.port).
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    // The browser talks to the gateway directly (CORS handled by the gateway in dev).
    // No proxy here on purpose: the ALDP JWT is sent as a Bearer header, and keeping
    // the absolute baseURL makes the production deployment path identical to dev.
  },
})
