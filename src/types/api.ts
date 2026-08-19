/**
 * C-Star API contract types.
 *
 * CONFIRMED (backend implemented):
 *   - POST /api/v1/login  (c-star-api-gateway LoginController)
 *
 * PENDING BACKEND (待后端): the send / list / feed / leaderboard / quota /
 * categories REST endpoints are NOT yet exposed by the gateway. The shapes
 * below mirror the gRPC/proto contract in
 *   feature/detail-design/9527-01-send-appreciation.md (§3.5)
 * and the HLD interface list (§3.1). When the gateway lands these as REST,
 * confirm field casing (the Java records may emit camelCase; proto uses
 * snake_case) and adjust the normalizers in `api/client.ts` if needed.
 *
 * Error envelope (confirmed): non-2xx responses carry
 *   { error_code: number, error_message: string }
 * Success bodies carry NO error fields (per detail-design §3.6).
 */

/* ----------------------------- Auth (confirmed) ---------------------------- */

/** POST /api/v1/login success body. */
export interface LoginSuccess {
  employeeId: number
  displayName: string
  isFirstLogin: boolean
}

/** SSO error codes — cstar.sso.SsoLoginErrorCode (proto). */
export const SsoErrorCode = {
  SSO_OK: 0,
  SSO_INVALID_JWT: 1,
  SSO_INTERNAL: 2,
} as const
export type SsoErrorCode = (typeof SsoErrorCode)[keyof typeof SsoErrorCode]

/* ----------------------- Appreciation (pending backend) ------------------- */

/** 5 preset categories (GLOSSARY). Phase 1: config-driven; Phase 2: admin-service. */
export interface Category {
  id: number
  name: string
  /** Short helper shown under the category in the picker. */
  description?: string
}

/** A person as the frontend sees them in a record (name resolved by backend). */
export interface PersonView {
  employeeId: number
  displayName: string
}

/** One public appreciation record (feed / sent / received lists). */
export interface AppreciationView {
  id: number
  giver: PersonView
  receiver: PersonView
  categoryId: number
  flowerCount: number
  message: string
  /** ISO timestamp; backend stores UTC with Beijing-time semantics (ADR-0005). */
  sentAt: string
}

/** POST /api/v1/appreciations request — giver is derived from the JWT, not sent. */
export interface SendAppreciationRequest {
  receiverSsoId: string
  flowerCount: number
  categoryId: number
  message: string
}

/** POST /api/v1/appreciations success body (proto SendAppreciationResponse). */
export interface SendAppreciationResult {
  appreciationId: number
  remainingQuota: number
}

/** Appreciation error codes — cstar.core.AppreciationErrorCode (proto). */
export const AppreciationErrorCode = {
  APPR_OK: 0,
  APPR_INVALID_RECEIVER: 1,
  APPR_EMPTY_MESSAGE: 2,
  APPR_INVALID_CATEGORY: 3,
  APPR_INSUFFICIENT_QUOTA: 4,
  APPR_INTERNAL: 5,
  APPR_INVALID_FLOWER_COUNT: 7,
} as const
export type AppreciationErrorCode =
  (typeof AppreciationErrorCode)[keyof typeof AppreciationErrorCode]

/* ------------------------------- Quota (pending) ------------------------- */

/** GET /api/v1/quota — current period remaining quota. */
export interface QuotaView {
  /** Remaining red flowers the current user can give this period. */
  remaining: number
  /** Period default quota (deployment config). */
  default: number
  /** Already consumed this period. */
  consumed: number
  /** Period start date (Beijing time, ISO date). */
  periodDate: string
}

/* ----------------------------- Leaderboard (pending) --------------------- */

export type LeaderboardScope = 'period' | 'all_time'

export interface LeaderboardEntry {
  employeeId: number
  displayName: number | string
  total: number
  rank: number
}

/* ------------------------------- Pagination ------------------------------ */

export interface PageRequest {
  page: number
  size: number
}

export interface PageResult<T> {
  items: T[]
  page: number
  size: number
  total: number
}

/* ------------------------------- Error envelope -------------------------- */

export interface ApiErrorBody {
  /** snake_case, matching c-star-api-gateway LoginController.error(). */
  error_code: number
  error_message: string
}
