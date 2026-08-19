# C-Star Frontend

公司级员工赞赏平台 —— 给同事送一朵**红花**。公开、简单、刻意保持轻量。
Vue 3 + Vite + Element Plus SPA，位于 `c-star` mono repo，与
`c-star-core-service`、`c-star-api-gateway` 平级。界面全中文（品牌名 C-Star 保留英文）。

## Design direction（一句话）

像一份有身份的公报/档案纸 —— 衬线标题 + 细线（hairline）分隔 + 近零圆角，
把每一朵红花当成登在「公报」上的公开永久记录来排。左侧报头栏 + 右侧版面。

### Signature

**Bloom** —— 参数化的 5–8 瓣花朵（`BloomMark.vue`），现在读作一枚官方**印章**：
报头钤印 + 每条赞赏记录的角章。送出成功的瞬间花瓣**展开**（配「已送出，还剩 n 朵」
toast）；动态里每条赞赏带一朵小花，花瓣数/旋转/花蕊/卷曲由**赞赏 id 决定性派生**
—— 像一枚枚不同的钤印，而非一排一模一样的图标。

### Tokens

核心色板：

| Token | Hex | 角色 |
|---|---|---|
| `--cstar-ink` | `#1C1F26` | 深墨（印刷墨，faint blue-black） |
| `--cstar-paper` | `#F4F5F1` | 档案纸（冷中性纸，非奶油、非灰） |
| `--cstar-surface` | `#FBFBF8` | 版面/面板 |
| `--cstar-bloom` | `#B0241E` | 印章红 —— 红花正式化为官印深朱红 |
| `--cstar-bloom-soft` | `#F1DBDC` | 印章浅 tint |
| `--cstar-muted` | `#595D66` | 次要文本（暖灰墨） |

每页 accent 改为「印章红同族微变」（首页=印章正红 / 送花=赭红 / 动态=紫红 /
收发=墨青 / 榜单=墨蓝），由路由 `meta.accent` 经 `AppShell` 设到 `--page-accent`，
驱动 eyebrow、规线、角章——克制，不破坏公报单色感。

字体（3 角色）：思源宋体 Noto Serif SC + Spectral（衬线 display，公报标题体）/
Noto Sans SC（黑体 body）/ IBM Plex Mono（配额/排名/时间戳/编号，公报编号感）。

布局：左侧 248px 报头栏 + 右侧版面；圆角 2–3px（近零）；两级 elevation（默认无影、
平纸）；hover 仅淡底色 + 左侧 accent 规线，不抬升；条目入场 `cstar-rise` 仅淡入微 4px。

### Why not the AI defaults

brief 明确要 broadsheet hairline 作内核，但刻意不做成「默认灰大报」：纸是暖中性档案纸
`#F4F5F1`（非灰、非奶油 `#F4F1EA`），accent 是印章红深朱红 `#B0241E`（非 terracotta、
非亮 vermillion），记录是印章+日期规+入榜编号的登记录而非密集多栏，左报头+右版面是
公报排法而非报纸列。因此同时避开 #1（奶油+衬线+terracotta：纸冷中性、accent 深朱红）
与 #2（近黑+vermillion：浅纸、深朱红）。Element Plus 经 CSS 变量改主题
（`--el-color-primary` → 印章红、`--el-font-family` → Noto Sans SC、圆角 → 2px）。

## File structure

```
c-star-frontend/
├─ index.html                 # 字体加载、app shell（lang=zh-CN）
├─ vite.config.ts             # @ alias → src
├─ tsconfig.json              # strict
├─ public/favicon.svg         # the bloom
├─ .env                       # VITE_USE_MOCK=true（默认 mock）
└─ src/
   ├─ main.ts                 # 入口：pinia + router + ElementPlus + 401 接线
   ├─ App.vue                 # 组合面：恢复会话、预热 stores、shell
   ├─ router/index.ts         # 路由 + 鉴权守卫（/login 公开）+ 每页 accent 映射
   ├─ styles/
   │  ├─ tokens.css           # 设计 token（卡片轻快色板/多强调色）+ EP 变量覆盖
   │  └─ base.css             # reset、排版、.cstar-card/.cstar-rise 共享基元、reduced-motion
   ├─ types/api.ts            # API 契约类型 + 错误码 enum
   ├─ api/                    # 每资源模块：先 mock 分支，再真实 axios
   │  ├─ client.ts  auth.ts  appreciation.ts  quota.ts  leaderboard.ts  categories.ts
   │  ├─ categories-data.ts   # 5 个预设分类（兜底 + mock 共享）
   │  └─ mock/                # 内存 mock 层（VITE_USE_MOCK，默认开）
   │     ├─ env.ts            # useMock() 开关
   │     ├─ delay.ts          # 模拟延迟（120–260ms）
   │     ├─ data.ts           # 种子员工 + 13 条赞赏 + 辅助函数（全中文）
   │     └─ handlers.ts       # mock* 函数 + CK-02..CK-07 校验
   ├─ stores/                 # Pinia —— 跨特性共享状态
   │  ├─ auth.ts   # 身份 + 登录/登出（SSO）
   │  ├─ quota.ts  # 剩余/总额/已用（侧栏 + 首页 + 送花）
   │  └─ categories.ts
   ├─ composables/            # 特性内、视图作用域的有状态逻辑
   │  ├─ useAppreciations.ts  # 分页 feed/sent/received
   │  └─ useLeaderboard.ts
   ├─ utils/                  # 纯函数（非 composable）
   │  ├─ bloom.ts  errors.ts  format.ts  motion.ts
   ├─ components/
   │  ├─ layout/   AppShell.vue（组合侧栏+顶栏+抽屉+footer）  AppSidebar.vue  AppTopbar.vue  AppFooter.vue
   │  ├─ bloom/    BloomMark.vue  QuotaBloom.vue
   │  ├─ quota/    QuotaWidget.vue
   │  ├─ appreciation/ AppreciationFeed.vue（容器）AppreciationCard.vue（条目）
   │  │                AppreciationForm.vue（表单）AppreciationEmpty.vue（空态）
   │  └─ leaderboard/ LeaderboardList.vue（容器）LeaderboardRow.vue（条目）
   └─ views/
      ├─ LoginView.vue        # SSO 入口（跳转 / ?token= 回跳 / 开发 token）
      ├─ HomeView.vue         # 呼吸 bloom + 配额主张 + 最近动态 + 榜单引子
      ├─ GiveView.vue         # 送出一朵红花（bloom 展开 +「已送出」toast）
      ├─ FeedView.vue         # 全公司公开动态
      ├─ HistoryView.vue      # 标签页：我送出的 / 我收到的
      └─ LeaderboardView.vue  # 标签页：本期 / 全部时期
```

### Per-page responsibility（一句话）

| View | 职责 |
|---|---|
| `LoginView` | 拿到 ALDP JWT（SSO 跳转 / `?token=` 回跳 / 开发 token），POST `/api/v1/login`，建立会话。 |
| `HomeView` | 以剩余配额为主张 + 呼吸 bloom + 最近动态片段 + 榜单引子。 |
| `GiveView` | 送出一朵红花；播放 bloom 展开时刻 +「已送出，还剩 n 朵」toast。 |
| `FeedView` | 浏览全公司公开赞赏，分页。 |
| `HistoryView` | 在「我送出的」与「我收到的」之间切换。 |
| `LeaderboardView` | 在「本期榜」与「全部时期榜」之间切换。 |

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # vue-tsc --noEmit && vite build  (must pass with no type errors)
npm run preview
```

### Mock mode (no backend needed)

The app ships with a complete in-memory mock data layer so the whole UI runs
**without starting any backend**. It is on by default.

- **On:** `VITE_USE_MOCK=true` (or unset) — every `api/*.ts` call returns mock
  data, simulated latency 120–260ms so loading states show. Login accepts any
  token and signs you in as **Dev Demo**.
- **Off:** `VITE_USE_MOCK=false` + start `c-star-api-gateway` (:8080) and
  `c-star-core-service` — the same `api/*.ts` calls hit the real axios paths.

Switch via `.env` / `.env.local` / shell (`VITE_USE_MOCK=false npm run dev`).
Restart `npm run dev` after changing it (Vite injects env at build time).

What the mock covers (self-consistent — sends mutate one in-memory store):

| Call | Mock behaviour |
|---|---|
| `POST /api/v1/login` | any token → `Dev Demo` (`employeeId 1`, `isFirstLogin:false`) |
| `GET /api/v1/categories` | the 5 presets |
| `GET /api/v1/appreciations/feed` | 13 seeded public recognitions, newest first, paginated |
| `GET /api/v1/appreciations/sent` | subset where giver = Dev Demo |
| `GET /api/v1/appreciations/received` | subset where receiver = Dev Demo |
| `POST /api/v1/appreciations` | validates (CK-02..CK-07), then appends + decrements quota |
| `GET /api/v1/quota` | `default 10`, `remaining = 10 − flowers I gave today` |
| `GET /api/v1/leaderboards?scope=` | aggregates received flowers from the same list (period = today, all_time = ever) |

Seed data is designed so the two leaderboards differ (Bo Liang tops all-time,
Dev Demo tops today) and Dev Demo starts with `remaining = 7` (gave 3 today).

**Testing the Give flow in mock mode:** the Receiver field accepts an SSO id
*or* a display name (case-insensitive, mock-only leniency). Try `Hina Tanaka`,
`ivan.petrov`, or `Aria`. Type `Dev Demo` (or your own SSO id) to trigger the
self-give rejection; clear the message to trigger the empty-message rejection;
send more than the remaining quota to trigger the quota rejection.

Env (`.env` / `.env.local`, all optional):

| Var | Default | Purpose |
|---|---|---|
| `VITE_USE_MOCK` | `true` | mock switch — set `false` to use the real backend |
| `VITE_API_BASE_URL` | `http://localhost:8080` | gateway base (real mode only) |
| `VITE_SSO_LOGIN_URL` | — | ALDP SSO entry the "Continue with SSO" button hits |
| `VITE_DEV_JWT` | — | dev-only pre-signed JWT for the gateway mock mode |

## Backend API status

**Confirmed (implemented):** `POST /api/v1/login` — `Authorization: Bearer <ALDP JWT>`
→ `{ employeeId, displayName, isFirstLogin }`; errors → `{ error_code, error_message }`
with HTTP status. (c-star-api-gateway `LoginController`.)

**Pending backend (待后端):** the gateway does not yet expose REST for the
appreciation path. The frontend's `api/appreciation.ts`, `api/quota.ts`,
`api/leaderboard.ts`, `api/categories.ts` propose a contract that mirrors the
gRPC/proto shapes in `feature/detail-design/9527-01-send-appreciation.md` §3.5
and the HLD §3.1 interface list:

| Method | Path | Note |
|---|---|---|
| `POST` | `/api/v1/appreciations` | send; giver derived from JWT |
| `GET` | `/api/v1/appreciations/feed` | company feed (paginated) |
| `GET` | `/api/v1/appreciations/sent` | my sent |
| `GET` | `/api/v1/appreciations/received` | my received |
| `GET` | `/api/v1/quota` | current period remaining |
| `GET` | `/api/v1/leaderboards?scope=period\|all_time` | dual board |
| `GET` | `/api/v1/categories` | 5 presets (Phase 1 config) |

Gaps to confirm with backend once the REST endpoints land:

1. **Field casing.** The `LoginResponse` Java record emits camelCase
   (`employeeId`/`displayName`/`isFirstLogin`); the detail-design doc names
   them snake_case. The API modules read **both** defensively; tighten once
   confirmed.
2. **Appreciation error codes** (`AppreciationErrorCode`) are mapped to
   directive copy in `utils/errors.ts` — confirm the int values match proto.
3. **Employee search / typeahead** for the Receiver field does not exist yet;
   the form uses an SSO-id text input with a note. A `GET /api/v1/employees?q=`
   is the likely future endpoint.
4. **Pagination envelope** is assumed as `{ items, page, size, total }`.
5. **SSO callback shape** is assumed `?token=`; could be cookie/fragment —
   confirm with the SSO team.

Until those land, the app builds and runs; list/quota/leaderboard calls will
surface a "could not load" state and the Give form's send will fail with a
mapped message — both intentional, both honest. (With `VITE_USE_MOCK=true`,
the default, none of that matters — the mock layer stands in for the backend.)

## Switching to the real backend

When the gateway exposes the REST endpoints above, the only changes needed are:

1. Set `VITE_USE_MOCK=false` (`.env` / `.env.local`) and start the gateway +
   core-service. No code change — each `api/*.ts` fn already has the real
   axios path behind the `if (useMock())` guard.
2. Confirm field casing (gap #1) and tighten the normalizers if needed.
3. Confirm error-code ints (gap #2) — `utils/errors.ts` already maps them.
4. Add a real employee typeahead (gap #3) — the Give form's receiver input is
   the single place to upgrade; mock-only name matching in
   `api/mock/data.ts`'s `findEmployee` is not used in real mode.
5. The mock layer (`src/api/mock/`) can stay in-tree as a dev/test fixture;
   it is dead code when `VITE_USE_MOCK=false`.
