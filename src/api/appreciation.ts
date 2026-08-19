import { http } from './client'
import { useMock } from './mock/env'
import { mockDelayFn } from './mock/delay'
import {
  mockFeed,
  mockReceived,
  mockSend,
  mockSent,
} from './mock/handlers'
import type {
  AppreciationView,
  PageRequest,
  PageResult,
  SendAppreciationRequest,
  SendAppreciationResult,
} from '@/types/api'

/**
 * PENDING BACKEND (待后端): the gateway does not yet expose REST for the
 * appreciation path. These endpoints mirror the gRPC contract in
 * detail-design 9527-01-send-appreciation.md §3.5 + HLD §3.1 #2/#3/#4/#5.
 *
 * Mock: when VITE_USE_MOCK !== 'false' (default), all four fns return mock
 * data from the in-memory store; sends validate against the backend Check
 * table and mutate the store so feed/sent/received/quota/leaderboard stay
 * consistent. See README "Run" to switch to the real backend.
 *
 * Proposed REST contract (to confirm with backend):
 *   POST   /api/v1/appreciations            -> send
 *   GET    /api/v1/appreciations/feed       -> company-wide public feed
 *   GET    /api/v1/appreciations/sent       -> my sent
 *   GET    /api/v1/appreciations/received   -> my received
 */

export async function sendAppreciation(
  body: SendAppreciationRequest,
): Promise<SendAppreciationResult> {
  if (useMock()) return mockDelayFn(() => mockSend(body))
  const { data } = await http.post<unknown>('/api/v1/appreciations', body)
  return normalizeSendResult(data)
}

export async function fetchFeed(
  page: PageRequest,
): Promise<PageResult<AppreciationView>> {
  if (useMock()) return mockDelayFn(() => mockFeed(page))
  const { data } = await http.get<unknown>('/api/v1/appreciations/feed', {
    params: page,
  })
  return normalizePage(data, normalizeAppreciation)
}

export async function fetchSent(
  page: PageRequest,
): Promise<PageResult<AppreciationView>> {
  if (useMock()) return mockDelayFn(() => mockSent(page))
  const { data } = await http.get<unknown>('/api/v1/appreciations/sent', {
    params: page,
  })
  return normalizePage(data, normalizeAppreciation)
}

export async function fetchReceived(
  page: PageRequest,
): Promise<PageResult<AppreciationView>> {
  if (useMock()) return mockDelayFn(() => mockReceived(page))
  const { data } = await http.get<unknown>('/api/v1/appreciations/received', {
    params: page,
  })
  return normalizePage(data, normalizeAppreciation)
}

/* ----------------------------- normalizers -------------------------------- */

type AnyRec = Record<string, unknown>

function num(o: AnyRec, k1: string, k2?: string): number {
  return Number(o[k1] ?? (k2 ? o[k2] : undefined) ?? 0)
}
function str(o: AnyRec, k1: string, k2?: string): string {
  return String(o[k1] ?? (k2 ? o[k2] : undefined) ?? '')
}

function normalizeSendResult(raw: unknown): SendAppreciationResult {
  const o = (raw ?? {}) as AnyRec
  return {
    appreciationId: num(o, 'appreciationId', 'appreciation_id'),
    remainingQuota: num(o, 'remainingQuota', 'remaining_quota'),
  }
}

function normalizePerson(raw: unknown) {
  const o = (raw ?? {}) as AnyRec
  return {
    employeeId: num(o, 'employeeId', 'employee_id'),
    displayName: str(o, 'displayName', 'display_name'),
  }
}

export function normalizeAppreciation(raw: unknown): AppreciationView {
  const o = (raw ?? {}) as AnyRec
  return {
    id: num(o, 'id'),
    giver: normalizePerson(o.giver),
    receiver: normalizePerson(o.receiver),
    categoryId: num(o, 'categoryId', 'category_id'),
    flowerCount: num(o, 'flowerCount', 'flower_count'),
    message: str(o, 'message'),
    sentAt: str(o, 'sentAt', 'sent_at'),
  }
}

function normalizePage<T>(
  raw: unknown,
  normItem: (raw: unknown) => T,
): PageResult<T> {
  const o = (raw ?? {}) as AnyRec
  const items = Array.isArray(o.items) ? o.items.map(normItem) : []
  return {
    items,
    page: num(o, 'page'),
    size: num(o, 'size'),
    total: num(o, 'total'),
  }
}
