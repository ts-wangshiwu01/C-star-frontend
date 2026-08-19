<script setup lang="ts">
import { onMounted, shallowRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElButton, ElInput } from 'element-plus'
import BloomMark from '@/components/bloom/BloomMark.vue'
import { useAuthStore } from '@/stores/auth'
import { messageForLoginError } from '@/utils/errors'

/**
 * 登录 —— SSO 是唯一入口（无注册 / 无找回密码）。
 *
 * 流程：ALDP IdP 带 JWT 跳回这里（约定 ?token=…；待 SSO 团队确认回跳形状，
 * 可能是 cookie/fragment）。我们 POST 到 /api/v1/login 懒同步员工记录
 * （ADR-0004）并保存会话。开发态提供「粘贴 token」路径，便于对网关 mock
 * 模式本地测试（VITE_DEV_JWT 或手动签名的 token）。
 */
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const submitting = shallowRef(false)
const error = shallowRef<string | null>(null)
const pasted = shallowRef('')

const ssoUrl = import.meta.env.VITE_SSO_LOGIN_URL || ''
const devJwt = import.meta.env.VITE_DEV_JWT || ''

onMounted(() => {
  const t = route.query.token
  if (typeof t === 'string' && t.length > 0) {
    void doLogin(t)
  }
})

async function doLogin(jwt: string): Promise<void> {
  submitting.value = true
  error.value = null
  try {
    await auth.login(jwt)
    const next = typeof route.query.next === 'string' ? route.query.next : '/'
    await router.push(next)
  } catch (e) {
    error.value = messageForLoginError(e)
  } finally {
    submitting.value = false
  }
}

function continueWithSso(): void {
  if (ssoUrl) {
    window.location.href = ssoUrl
    return
  }
  error.value = 'SSO 入口未配置。请设置 VITE_SSO_LOGIN_URL，或在下面粘贴开发 token。'
}

function useDevToken(): void {
  if (devJwt) void doLogin(devJwt)
}
</script>

<template>
  <div class="login">
    <div class="login__inner">
      <div class="login__masthead">
        <span class="cstar-eyebrow">员工红花公报</span>
        <BloomMark class="login__seal" :seed="'login'" :size="36" variant="solid" />
      </div>
      <div class="cstar-rule-double" />
      <div class="login__card">
        <BloomMark class="login__bloom" :seed="'login'" :size="64" variant="solid" breathing />
        <h1 class="login__title">C-Star</h1>
        <p class="login__tag">
          用一朵红花认可一位同事。全公司公开，刻意保持轻量。
        </p>

        <ElButton
          class="login__sso"
          type="primary"
          size="large"
          :loading="submitting"
          @click="continueWithSso"
        >
          使用 SSO 登录
        </ElButton>

        <p v-if="error" class="login__error">{{ error }}</p>

        <details class="login__dev">
          <summary>使用开发 token</summary>
          <ElInput
            v-model="pasted"
            type="textarea"
            :rows="3"
            placeholder="粘贴一个用网关 mock 密钥签名的 ALDP JWT"
          />
          <div class="login__dev-actions">
            <ElButton :disabled="!pasted" @click="doLogin(pasted)">用这个 token</ElButton>
            <ElButton v-if="devJwt" link type="primary" @click="useDevToken">
              用 VITE_DEV_JWT
            </ElButton>
          </div>
        </details>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login {
  min-height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--cstar-space-6);
  background: var(--cstar-paper);
}
.login__inner {
  width: 100%;
  max-width: 26rem;
}
.login__masthead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 0 var(--cstar-space-3);
}
.login__seal {
  opacity: 0.9;
}
.login__card {
  margin-top: var(--cstar-space-5);
  background: var(--cstar-surface);
  border: 1px solid var(--cstar-line);
  border-radius: var(--cstar-radius);
  padding: var(--cstar-space-7) var(--cstar-space-6);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--cstar-space-3);
}
.login__bloom {
  filter: drop-shadow(0 6px 16px rgba(176, 36, 30, 0.2));
}
.login__title {
  font-size: var(--cstar-fs-display);
  font-weight: 900;
  letter-spacing: 0.01em;
}
.login__tag {
  margin: 0 0 var(--cstar-space-4);
  color: var(--cstar-muted);
  max-width: 26ch;
}
.login__sso {
  width: 100%;
}
.login__error {
  margin: var(--cstar-space-2) 0 0;
  padding-left: var(--cstar-space-3);
  border-left: 2px solid var(--cstar-bloom);
  color: var(--cstar-bloom);
  font-size: var(--cstar-fs-small);
  text-align: left;
}
.login__dev {
  width: 100%;
  margin-top: var(--cstar-space-5);
  text-align: left;
  font-size: var(--cstar-fs-small);
}
.login__dev summary {
  cursor: pointer;
  color: var(--cstar-muted);
  margin-bottom: var(--cstar-space-2);
}
.login__dev-actions {
  display: flex;
  align-items: center;
  gap: var(--cstar-space-3);
  margin-top: var(--cstar-space-2);
}
</style>
