import { ApiError } from '../client'
import {
  DEFAULT_QUOTA,
  ME_ID,
  appreciations,
  categories,
  findEmployee,
  isToday,
  me,
  nextId,
  person,
  todayStr,
  validCategory,
} from './data'
import type {
  AppreciationView,
  Category,
  LeaderboardEntry,
  LeaderboardScope,
  LoginSuccess,
  PageRequest,
  PageResult,
  QuotaView,
  SendAppreciationRequest,
  SendAppreciationResult,
} from '@/types/api'
import { AppreciationErrorCode } from '@/types/api'

/**
 * Mock handlers — one per real API fn. Each is a pure-ish read/write against
 * the in-memory store in `./data`. The api/*.ts modules call these when
 * `useMock()` is true, wrapped in `mockDelayFn` for simulated latency.
 *
 * Validation mirrors the backend Check table
 * (detail-design 9527-01-send-appreciation.md §3.2), so the frontend's error
 * copy in `utils/errors.ts` exercises the real error codes.
 */

/* --------------------------------- auth ---------------------------------- */

export function mockLogin(_jwt: string): LoginSuccess {
  const e = me()
  return {
    employeeId: e.employeeId,
    displayName: e.displayName,
    isFirstLogin: false,
  }
}

/* ------------------------------ categories ------------------------------- */

export function mockCategories(): Category[] {
  return categories
}

/* -------------------------------- quota ---------------------------------- */

export function mockQuota(): QuotaView {
  const consumed = appreciations
    .filter((a) => a.giver.employeeId === ME_ID && isToday(a.sentAt))
    .reduce((sum, a) => sum + a.flowerCount, 0)
  return {
    remaining: Math.max(0, DEFAULT_QUOTA - consumed),
    default: DEFAULT_QUOTA,
    consumed,
    periodDate: todayStr(),
  }
}

/* ----------------------------- appreciations ----------------------------- */

/** Company-wide public feed, newest first. */
export function mockFeed(page: PageRequest): PageResult<AppreciationView> {
  return paginate(allSorted(), page)
}

/** Recognitions I gave. */
export function mockSent(page: PageRequest): PageResult<AppreciationView> {
  return paginate(
    allSorted().filter((a) => a.giver.employeeId === ME_ID),
    page,
  )
}

/** Recognitions I received. */
export function mockReceived(page: PageRequest): PageResult<AppreciationView> {
  return paginate(
    allSorted().filter((a) => a.receiver.employeeId === ME_ID),
    page,
  )
}

/**
 * Send a red flower. Validates against the backend Check table, then mutates
 * the in-memory store so every read (feed/sent/received/quota/leaderboard)
 * reflects it without extra wiring.
 */
export function mockSend(body: SendAppreciationRequest): SendAppreciationResult {
  // CK-02 / CK-03: receiver exists and is not the giver (self-give rejected).
  const receiver = findEmployee(body.receiverSsoId)
  if (!receiver || receiver.employeeId === ME_ID) {
    throw apiError(AppreciationErrorCode.APPR_INVALID_RECEIVER)
  }
  // CK-04: message non-empty, not whitespace-only, ≤500 (form enforces len).
  if (body.message.trim() === '') {
    throw apiError(AppreciationErrorCode.APPR_EMPTY_MESSAGE)
  }
  // CK-05: flowerCount lower bound.
  if (body.flowerCount < 1) {
    throw apiError(AppreciationErrorCode.APPR_INVALID_FLOWER_COUNT)
  }
  // CK-06: must not exceed remaining quota.
  if (body.flowerCount > mockQuota().remaining) {
    throw apiError(AppreciationErrorCode.APPR_INSUFFICIENT_QUOTA)
  }
  // CK-07: category must be active.
  if (!validCategory(body.categoryId)) {
    throw apiError(AppreciationErrorCode.APPR_INVALID_CATEGORY)
  }

  const id = nextId()
  const entry: AppreciationView = {
    id,
    giver: person(ME_ID),
    receiver: { employeeId: receiver.employeeId, displayName: receiver.displayName },
    categoryId: body.categoryId,
    flowerCount: body.flowerCount,
    message: body.message.trim(),
    sentAt: new Date().toISOString(),
  }
  appreciations.unshift(entry)

  return {
    appreciationId: id,
    remainingQuota: mockQuota().remaining,
  }
}

/* ------------------------------ leaderboard ------------------------------ */

/** Aggregate received flowers per employee; period = today, all_time = ever. */
export function mockLeaderboard(scope: LeaderboardScope): LeaderboardEntry[] {
  const list = appreciations.filter((a) =>
    scope === 'period' ? isToday(a.sentAt) : true,
  )
  const totals = new Map<number, number>()
  for (const a of list) {
    totals.set(
      a.receiver.employeeId,
      (totals.get(a.receiver.employeeId) ?? 0) + a.flowerCount,
    )
  }
  const rows = [...totals.entries()].map(([employeeId, total]) => ({
    employeeId,
    displayName: person(employeeId).displayName,
    total,
  }))
  rows.sort((a, b) => b.total - a.total)
  return rows.map((r, i) => ({ ...r, rank: i + 1 }))
}

/* ------------------------------- internals ------------------------------- */

function allSorted(): AppreciationView[] {
  return [...appreciations].sort((a, b) => b.sentAt.localeCompare(a.sentAt))
}

function paginate(list: AppreciationView[], page: PageRequest): PageResult<AppreciationView> {
  const start = (page.page - 1) * page.size
  return {
    items: list.slice(start, start + page.size),
    page: page.page,
    size: page.size,
    total: list.length,
  }
}

function apiError(code: AppreciationErrorCode): ApiError {
  // Message is a fallback only; the form maps user copy by errorCode.
  return new ApiError(`mock:${code}`, 400, code)
}
