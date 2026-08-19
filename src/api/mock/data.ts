import { PRESET_CATEGORIES } from '../categories-data'
import type { AppreciationView, Category, PersonView } from '@/types/api'

/**
 * 内存 mock 数据集 + 辅助函数。按构造方式自洽：
 *  - 林晓（id 1）=「我」。
 *  - 剩余配额 = DEFAULT_QUOTA -（我今天送出的红花数）。
 *  - 榜单从同一份列表聚合「收到的红花」。
 *  - 一次成功送出会 push 进 `appreciations`，于是动态 / 送出 / 收到 /
 *    配额 / 榜单 都同步更新，无需任何额外的 refetch 接线。
 *
 * `appreciations` 是模块级的可变数组 —— mock 的唯一有状态真相源。
 * 读取在调用时发生，所以改动立即可见。
 */

export interface MockEmployee extends PersonView {
  ssoId: string
}

export const ME_ID = 1
export const DEFAULT_QUOTA = 10

export const categories: Category[] = PRESET_CATEGORIES

export const employees: MockEmployee[] = [
  { employeeId: 1, displayName: '林晓', ssoId: 'lin.xiao' },
  { employeeId: 2, displayName: '陈雅', ssoId: 'chen.ya' },
  { employeeId: 3, displayName: '梁博', ssoId: 'liang.bo' },
  { employeeId: 4, displayName: '阮卡拉', ssoId: 'ruan.kala' },
  { employeeId: 5, displayName: '迭戈', ssoId: 'diego.santos' },
  { employeeId: 6, displayName: '朴恩智', ssoId: 'piao.enzhi' },
  { employeeId: 7, displayName: '法拉', ssoId: 'fala.idris' },
  { employeeId: 8, displayName: '加百列', ssoId: 'gabriel.okafor' },
  { employeeId: 9, displayName: '田中雏', ssoId: 'hina.tanaka' },
  { employeeId: 10, displayName: '伊万', ssoId: 'ivan.petrov' },
]

/** 构造一个 N 天前指定时分秒的 ISO 时间戳。 */
function atTime(daysAgo: number, hour: number, minute: number): string {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  d.setHours(hour, minute, 0, 0)
  return d.toISOString()
}

/** 种子赞赏（13 条）。id 1–9 为今天；10–13 为往日。 */
export const appreciations: AppreciationView[] = [
  seed(1, 2, 3, 1, 3, '陪我一起把上线卡点调通，全程耐心又冷静。', atTime(0, 9, 12)),
  seed(2, 4, 1, 2, 2, '你写的迁移手册今天替我省了一小时，谢谢。', atTime(0, 10, 30)),
  seed(3, 1, 9, 5, 1, '大家还没醒就接管了故障通报，从头跟到尾。', atTime(0, 11, 5)),
  seed(4, 5, 6, 3, 2, '那个缓存思路把 p95 砍了一半，早该这么做。', atTime(0, 12, 20)),
  seed(5, 7, 8, 4, 3, '没人安排就主动上了客户电话，把局面压了下来。', atTime(0, 13, 45)),
  seed(6, 1, 10, 1, 2, '一个挺大的 PR 你一小时内就看了，意见特别到位。', atTime(0, 14, 10)),
  seed(7, 9, 4, 2, 1, '测试用例重构后清爽多了，更好读也好维护。', atTime(0, 15, 0)),
  seed(8, 3, 1, 1, 3, '陪我一起理 Spanner 表结构，整件事一下就通了。', atTime(0, 15, 40)),
  seed(9, 6, 7, 3, 2, '你画的事件管线草图，是我这季度读过最清楚的设计。', atTime(0, 16, 15)),
  seed(10, 8, 2, 4, 1, '那个棘手的工单你接过去就解决了，没让它到我这里。', atTime(1, 17, 30)),
  seed(11, 10, 5, 2, 2, '你写的发布脚本在生产前抓到了配置漂移，好眼力。', atTime(2, 10, 0)),
  seed(12, 1, 2, 1, 3, '没人开口就主动带新人入职，给这一周定了调子。', atTime(3, 14, 0)),
  seed(13, 4, 3, 5, 4, '我请假那场复盘你一个人扛了下来，回来有清楚纪要。', atTime(4, 11, 20)),
]

function seed(
  id: number,
  giverId: number,
  receiverId: number,
  categoryId: number,
  flowerCount: number,
  message: string,
  sentAt: string,
): AppreciationView {
  return {
    id,
    giver: person(giverId),
    receiver: person(receiverId),
    categoryId,
    flowerCount,
    message,
    sentAt,
  }
}

/* ------------------------------- 辅助函数 --------------------------------- */

export function person(employeeId: number): PersonView {
  const e = employees.find((x) => x.employeeId === employeeId)
  return { employeeId, displayName: e?.displayName ?? '某位同事' }
}

export function me(): MockEmployee {
  return employees[0]
}

export function todayStr(): string {
  return new Date().toISOString().slice(0, 10)
}

export function isToday(iso: string): boolean {
  return iso.slice(0, 10) === todayStr()
}

export function validCategory(id: number): boolean {
  return categories.some((c) => c.id === id)
}

export function nextId(): number {
  return appreciations.reduce((m, a) => Math.max(m, a.id), 0) + 1
}

/**
 * 把接收人输入解析为 mock 员工。
 * 仅 mock 的宽松匹配，方便 Give 表单不背 sso id 也能测：
 * 按 sso id（精确、忽略大小写）或显示名（忽略大小写、前缀或包含）匹配。
 * 真实后端按 sso_id 严格匹配。
 */
export function findEmployee(input: string): MockEmployee | undefined {
  const q = input.trim().toLowerCase()
  if (!q) return undefined
  const bySso = employees.find((e) => e.ssoId.toLowerCase() === q)
  if (bySso) return bySso
  const byName = employees.find((e) => e.displayName.toLowerCase() === q)
  if (byName) return byName
  const byPrefix = employees.find((e) => e.displayName.toLowerCase().startsWith(q))
  if (byPrefix) return byPrefix
  return employees.find((e) => e.displayName.toLowerCase().includes(q))
}
