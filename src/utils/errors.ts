import { ApiError } from '@/api/client'
import { AppreciationErrorCode } from '@/types/api'

/**
 * 把后端错误码映射成平实、带指引的中文文案。
 * 按设计：错误要说明发生了什么、怎么修，用界面自己的口吻 ——
 * 不道歉、不含糊。主动语态。
 *
 * 错误码：cstar.core.AppreciationErrorCode（detail-design §3.5）。
 */
export function messageForAppreciationError(err: unknown): string {
  if (err instanceof ApiError && err.errorCode !== null) {
    switch (err.errorCode) {
      case AppreciationErrorCode.APPR_INVALID_RECEIVER:
        return '这位同事还没登录过 C-Star，或者你选了自己。换一位登录过一次的同事试试。'
      case AppreciationErrorCode.APPR_EMPTY_MESSAGE:
        return '写一句话吧 —— 说说你看到了 TA 做了什么。'
      case AppreciationErrorCode.APPR_INVALID_CATEGORY:
        return '从列表里选一个分类。'
      case AppreciationErrorCode.APPR_INSUFFICIENT_QUOTA:
        return '今天的红花用完啦。北京时间 0 点重置。'
      case AppreciationErrorCode.APPR_INVALID_FLOWER_COUNT:
        return '至少送 1 朵红花。'
      case AppreciationErrorCode.APPR_INTERNAL:
        return '没能送出，稍等一下再试。'
      default:
        return err.message
    }
  }
  if (err instanceof Error) return err.message
  return '出了点问题，稍等一下再试。'
}

/** 登录失败的文案（SsoLoginErrorCode）。 */
export function messageForLoginError(err: unknown): string {
  if (err instanceof ApiError && err.status === 401) {
    return '登录失败。SSO 会话可能已过期，再试一次。'
  }
  if (err instanceof Error) return err.message
  return '登录失败，稍等一下再试。'
}
