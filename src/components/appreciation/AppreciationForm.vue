<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { ElMessage } from 'element-plus'
import {
  ElButton,
  ElFormItem,
  ElInput,
  ElInputNumber,
  ElOption,
  ElSelect,
} from 'element-plus'
import BloomMark from '@/components/bloom/BloomMark.vue'
import { sendAppreciation } from '@/api/appreciation'
import { useCategoriesStore } from '@/stores/categories'
import { useQuotaStore } from '@/stores/quota'
import { messageForAppreciationError } from '@/utils/errors'
import type { SendAppreciationResult } from '@/types/api'

/**
 * AppreciationForm —— 送花流程。
 *
 * Props 下发 / Events 上报：表单持有字段状态 + 提交；成功后 emit `given`
 * 带上服务端结果，父级可据此刷新列表/路由。签名时刻 —— 花瓣展开成 bloom ——
 * 在表单内播放；toast 读作「已送出，还剩 n 朵」（动作名贯穿全程：
 * 按钮「送出…」→ toast「已送出」）。
 *
 * 客户端校验镜像后端 Check 表（detail-design 9527-01 §3.2 CK-02..CK-07），
 * 服务端仍是权威。
 */
const emit = defineEmits<{
  given: [result: SendAppreciationResult]
}>()

const categories = useCategoriesStore()
const quota = useQuotaStore()

const receiverSsoId = shallowRef('')
const categoryId = shallowRef<number | null>(null)
const flowerCount = shallowRef(1)
const message = shallowRef('')
const submitting = shallowRef(false)
const errorText = shallowRef<string | null>(null)
const showBloom = shallowRef(false)

const remaining = computed(() => quota.remaining)
const messageLen = computed(() => message.value.length)
const trimmedMessage = computed(() => message.value.trim())

const receiverValid = computed(() => receiverSsoId.value.trim().length > 0)
const categoryValid = computed(() => categoryId.value !== null)
const countValid = computed(
  () => flowerCount.value >= 1 && flowerCount.value <= remaining.value,
)
const messageValid = computed(
  () => trimmedMessage.value.length > 0 && messageLen.value <= 500,
)
const canSubmit = computed(
  () =>
    !submitting.value &&
    receiverValid.value &&
    categoryValid.value &&
    countValid.value &&
    messageValid.value,
)

const submitLabel = computed(() => `送出 ${flowerCount.value} 朵红花`)

async function onSubmit() {
  errorText.value = null
  if (!canSubmit.value) return
  submitting.value = true
  try {
    const result = await sendAppreciation({
      receiverSsoId: receiverSsoId.value.trim(),
      flowerCount: flowerCount.value,
      categoryId: Number(categoryId.value),
      message: trimmedMessage.value,
    })
    // 签名时刻：花开了。
    showBloom.value = true
    ElMessage({
      message: `已送出，还剩 ${result.remainingQuota} 朵`,
      type: 'success',
      duration: 1800,
    })
    quota.applyRemaining(result.remainingQuota)
    emit('given', result)
    window.setTimeout(() => {
      showBloom.value = false
      reset()
    }, 1300)
  } catch (e) {
    errorText.value = messageForAppreciationError(e)
  } finally {
    submitting.value = false
  }
}

function reset(): void {
  receiverSsoId.value = ''
  categoryId.value = null
  flowerCount.value = 1
  message.value = ''
}
</script>

<template>
  <form class="form" @submit.prevent="onSubmit">
    <div v-if="remaining === 0" class="form__depleted">
      今天的红花用完啦。北京时间 0 点重置。
    </div>

    <ElFormItem label="送给谁" class="form__item">
      <!-- 待后端: 有员工搜索接口后换成 typeahead。按 ADR-0004 接收人需登录过一次。 -->
      <ElInput
        v-model="receiverSsoId"
        placeholder="同事的 SSO 账号或姓名"
        :disabled="remaining === 0"
      />
      <span class="form__hint">TA 需要登录过 C-Star 一次。</span>
    </ElFormItem>

    <ElFormItem label="分类" class="form__item">
      <ElSelect
        v-model="categoryId"
        placeholder="选一个分类"
        :disabled="remaining === 0"
      >
        <ElOption
          v-for="c in categories.items"
          :key="c.id"
          :label="c.name"
          :value="c.id"
        >
          <span class="form__opt-name">{{ c.name }}</span>
          <span class="form__opt-desc">{{ c.description }}</span>
        </ElOption>
      </ElSelect>
    </ElFormItem>

    <ElFormItem label="几朵" class="form__item">
      <ElInputNumber
        v-model="flowerCount"
        :min="1"
        :max="Math.max(1, remaining)"
        :disabled="remaining === 0"
      />
      <span class="form__hint cstar-mono">今日剩余 {{ remaining }} 朵</span>
    </ElFormItem>

    <ElFormItem label="想说点什么" class="form__item">
      <ElInput
        v-model="message"
        type="textarea"
        :rows="3"
        :maxlength="500"
        show-word-limit
        placeholder="写一句具体的 —— TA 做了什么，为什么重要。"
        :disabled="remaining === 0"
      />
    </ElFormItem>

    <p v-if="errorText" class="form__error">{{ errorText }}</p>

    <div class="form__actions">
      <ElButton
        type="primary"
        size="large"
        :disabled="!canSubmit"
        :loading="submitting"
        native-type="submit"
      >
        {{ submitLabel }}
      </ElButton>
    </div>

    <transition name="cstar-bloom-overlay">
      <div v-if="showBloom" class="form__bloom" aria-live="polite">
        <BloomMark :seed="'given'" :size="160" variant="solid" unfolding />
        <p class="form__bloom-text">已送出</p>
      </div>
    </transition>
  </form>
</template>

<style scoped>
.form {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--cstar-space-2);
}
.form__item {
  margin-bottom: var(--cstar-space-4);
}
.form__hint {
  display: block;
  margin-top: var(--cstar-space-1);
  font-size: var(--cstar-fs-caption);
  color: var(--cstar-muted);
}
.form__opt-name {
  font-weight: 600;
}
.form__opt-desc {
  display: block;
  font-size: var(--cstar-fs-caption);
  color: var(--cstar-muted);
}
.form__depleted {
  padding: var(--cstar-space-3) var(--cstar-space-4);
  border-left: 2px solid var(--cstar-bloom);
  background: var(--cstar-bloom-tint);
  color: var(--cstar-bloom-ink);
  font-size: var(--cstar-fs-small);
  margin-bottom: var(--cstar-space-3);
}
.form__error {
  margin: 0 0 var(--cstar-space-3);
  padding-left: var(--cstar-space-3);
  border-left: 2px solid var(--cstar-bloom);
  color: var(--cstar-bloom);
  font-size: var(--cstar-fs-small);
}
.form__actions {
  display: flex;
  justify-content: flex-end;
  padding-top: var(--cstar-space-3);
  border-top: 1px solid var(--cstar-line);
}
.form__bloom {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--cstar-space-3);
  background: rgba(251, 251, 248, 0.92);
  backdrop-filter: blur(2px);
  border-radius: var(--cstar-radius);
}
.form__bloom-text {
  margin: 0;
  font-family: var(--cstar-font-display);
  font-size: var(--cstar-fs-h1);
  font-weight: 700;
  color: var(--cstar-bloom);
  letter-spacing: 0.04em;
}

.cstar-bloom-overlay-enter-active,
.cstar-bloom-overlay-leave-active {
  transition: opacity var(--cstar-dur) var(--cstar-ease);
}
.cstar-bloom-overlay-enter-from,
.cstar-bloom-overlay-leave-to {
  opacity: 0;
}
</style>
