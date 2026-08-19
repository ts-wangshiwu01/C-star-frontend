/** 纯格式化工具函数（不是 composable）。 */

/** 「刚刚」/「n 分钟前」/「n 小时前」/「昨天」/「M月D日」 —— 近用相对，远用绝对。 */
export function formatRelative(iso: string): string {
  const then = Date.parse(iso)
  if (Number.isNaN(then)) return ''
  const diffSec = Math.round((Date.now() - then) / 1000)
  if (diffSec < 45) return '刚刚'
  if (diffSec < 90) return '1 分钟前'
  if (diffSec < 3600) return `${Math.round(diffSec / 60)} 分钟前`
  if (diffSec < 7200) return '1 小时前'
  if (diffSec < 86400) return `${Math.round(diffSec / 3600)} 小时前`
  if (diffSec < 172800) return '昨天'
  return new Date(then).toLocaleDateString('zh-CN', {
    month: 'long',
    day: 'numeric',
  })
}

/** 「1 朵」/「3 朵」 —— 量词一致。 */
export function formatFlowers(count: number): string {
  return `${count} 朵`
}

/** 账本风数字分组（mono 场景）。 */
export function formatCount(count: number): string {
  return new Intl.NumberFormat('zh-CN').format(count)
}
