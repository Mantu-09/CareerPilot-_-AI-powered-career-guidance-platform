# College Finder — Phase 0 Reconnaissance (RECON.md)

> Generated: 2026-10-19 | Status: **Complete** | Phase: 0 (read-only)

---

## 1. SERVICES

### Architecture Summary

All backend microservices run as a **single unified Node.js process** on Render (free tier). The entry point is `backend/auth-service/src/index.ts`, which boots Express, mounts its own routes, then `require()`s the **compiled dist/** of every other service (notes, accommodation, ai, papers, study-groups) and mounts their routers inline.

| Service | Purpose | Entry file | Port | Mount path | How mounted |
|---|---|---|---|---|---|
| **auth-service** | Core: users, auth, profiles, colleges, jobs, coaching, tutors, feedback, dashboard, roommate | `backend/auth-service/src/index.ts` | 3001 (PORT) | `/api/v1/*` | Express entry point |
| **notes-service** | Handwritten notes marketplace (PDF, payments) | `backend/notes-service/src/` | — embedded | `/api/notes/*`, `/api/payments/razorpay/*` | `require('./notes-service/...')` after postbuild copy |
| **accommodation-service** | PG/hostel discovery, bookings, roommate matching | `backend/accommodation-service/src/` | — embedded | `/api/v1/accommodation/*` | `require('./accommodation-service/...')` |
| **ai-service** | AI chat (Gemini), RAG search, embeddings, cron | `backend/ai-service/src/index.ts` | 3013 (standalone) | `/api/v1/ai/*` | `require('./ai-service/...')` |
| **study-groups-service** | Study group creation/joining | `backend/study-groups-service/src/` | — embedded | `/api/groups/*` | Inline import via `groups/routes.ts` |
| **papers (inline)** | Previous year papers, categories | `backend/auth-service/src/papers/` | — embedded | `/api/papers/*` | Direct import |
| **shared** | Security middleware, logger, types | `backend/shared/src/` | — library | N/A | `@careerpilot/shared` npm link |
| **database** | SQL migration files (no runtime) | `backend/database/` | N/A | N/A | Run manually |

### Inter-service Communication

- **No HTTP proxy / message queue / event bus** between services. All run in one process.
- AI-service fetches user profile via HTTP GET to `${AUTH_SERVICE_URL}/api/v1/profile/ai-context` (localhost in prod since same process, configurable via env).
- Profile cache invalidation: auth-service fires POST to `/api/v1/ai/internal/invalidate-profile` when profile is updated.
- Socket.io is attached to the same `httpServer` for real-time accommodation notifications.
- All services share the **same PostgreSQL database** (Supabase-hosted).

### Deployment

- **Frontend**: Vercel (`frontend/vercel.json`) at `careerpilot.software`
- **Backend**: Render (`render.yaml`) as `careerpilot-apii.onrender.com`
- Build command chains: notes → accommodation → ai → shared → auth-service

---

## 2. AUTH

### Authentication Flow

- **JWT-based** (access token + refresh token).
- Access token passed via `Authorization: Bearer <token>` header.
- Refresh token stored in **HttpOnly cookie** (`cookieParser()` is used).
- Firebase is used for **Google OAuth** (phone verification) on the frontend, not for session management.

### Auth Middleware

| Symbol | File | Purpose |
|---|---|---|
| `authenticate` | `backend/auth-service/src/middleware/auth.middleware.ts` | Verifies JWT, checks `sessionVersion` match, attaches `req.user` |
| `authorize(...roles)` | Same file | Role-based authorization, checks `req.user.role ∈ roles` |
| `requireAuth` | `backend/ai-service/src/middleware/auth.ts` | Stateless JWT verify for AI service (decodes `userId`) |
| `optionalAuth` | Same file | Allows unauthenticated, attaches `userId` if token present |
| `requireAdmin` | Same file | JWT + admin role check |
| `isAdminRole(role)` | `backend/auth-service/src/types/index.ts` L255-264 | Helper: checks if role ∈ [SUPER_ADMIN, PLATFORM_ADMIN, DEVELOPER, SUPPORT, CONTENT_MANAGER, MODERATOR, ADMIN] |

### Admin-Role Middleware

There is no single `isAdmin` middleware. Admin protection is done via:
```ts
authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.CONTENT_MANAGER)
```
Used on all college admin routes (`backend/auth-service/src/routes/college.routes.ts`).

### User ID Type

- **UUID** (`DataTypes.UUID` / `DataTypes.UUIDV4`) — `backend/auth-service/src/models/User.model.ts` L101-104.
- Table: `users`, column: `id` (UUID primary key).

### AuthRequest Interface

```ts
interface AuthRequest extends Request {
  user?: { userId: string; role: UserRole; email: string; };
}
```

---

## 3. DATABASE

### Sequelize Setup

- **Config file**: `backend/auth-service/src/config/database.ts`
- Exports: `sequelize` (Sequelize instance), `connectDatabase()`, `ensureConnection()`
- Env loading: `dotenv.config({ path: '../../../.env' })` then `dotenv.config()` (local)
- Dialect: `postgres` (with SQLite fallback via `USE_SQLITE=true` for local dev)
- DB default name: `carrierpilot`
- `define`: `{ timestamps: true, underscored: true, freezeTableName: true }`

### How Migrations Run

**There is NO sequelize-cli or umzug.** Migrations are:

1. **Inline raw SQL** in `backend/auth-service/src/index.ts` startup (L353-634) — large `DO $$ BEGIN ... END $$` blocks with `IF NOT EXISTS` guards.
2. **Manual SQL files** in `backend/database/` — run by hand via `psql` or the `run-migrations.js` script.
3. **`sequelize.sync()`** on every startup (L637) with `{ force: false, alter: false }`.
4. Each embedded service has its own DB init (accommodation: `connectAccomDatabase()`, AI: `initAiDatabase()`).

### Migrations Folder & Naming Convention

- `backend/database/` — flat SQL files, named descriptively (e.g., `ai-vector-migration.sql`, `college-migration.sql`, `student-memory-migration.sql`)
- `backend/database/migrations/` — numbered prefix (`020_push_subscriptions.sql`, `021_handwritten_notes.sql`)
- **AI-service** uses raw `pg` Pool (not Sequelize) for vector operations.

### DB Config / Env Vars

| Env Var | Default | Notes |
|---|---|---|
| `DB_HOST` | `localhost` | Supabase in prod |
| `DB_PORT` | `5432` | |
| `DB_NAME` | `carrierpilot` | |
| `DB_USER` | `postgres` | |
| `DB_PASSWORD` | (empty) | Required in prod |
| `DB_SSL` | `true` in prod | SSL with `rejectUnauthorized: false` for Supabase |

### pg_trgm and unaccent Extensions

- **Unknown** — the codebase already uses `pgvector` extension (`CREATE EXTENSION IF NOT EXISTS vector`). Supabase allows enabling extensions, so `pg_trgm` and `unaccent` should be available. The `ai-vector-migration.sql` already demonstrates `CREATE EXTENSION IF NOT EXISTS`. Needs verification on the Supabase dashboard.

### Existing College Tables

| Table | Model file | Notes |
|---|---|---|
| `colleges_v2` | `backend/auth-service/src/models/College.model.ts` | Full model with ~100 columns |
| `college_courses_v2` | Same file, L826-937 | FK → `colleges_v2.id` |
| `college_reviews_v2` | Same file, L998-1109 | FK → `colleges_v2.id`, `users.id` |
| `saved_colleges_v2` | Same file, L1137-1176 | Wishlist, unique on (user_id, college_id) |

---

## 4. EXISTING COLLEGE CODE

### Frontend Pages

| File | Route | Routed in App.tsx? |
|---|---|---|
| `frontend/src/pages/CollegesPage.tsx` | `/colleges` | ✅ Yes (L219, L112) |
| `frontend/src/pages/CollegeDetailPage.tsx` | — | ❌ Not routed |
| `frontend/src/pages/CollegeSearchPage.tsx` | — | ❌ Not routed |
| `frontend/src/pages/CollegeCategoryPage.tsx` | — | ❌ Not routed |
| `frontend/src/pages/admin/CollegeManagement.tsx` | (admin panel) | Via admin layout |

### Empty State Bug

**File**: `frontend/src/pages/CollegesPage.tsx` **Line 268**
```tsx
<h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">We\'re adding verified listings soon</h2>
```
The escaped backslash `\'` renders as a **literal stray backslash** in the browser: `We\'re adding verified listings soon`. This is a JSX string (not a JS string), so the escape is incorrect.

### Navbar "Colleges" Dropdown

**File**: `frontend/src/components/layout/Navbar.tsx` L90-115

```
Colleges dropdown mega-menu structure:
├── EXPLORE COLLEGES
│   ├── Engineering   → /colleges?type=engineering
│   ├── Medical       → /colleges?type=medical
│   ├── Management    → /colleges?type=management
│   └── Arts & Science → /colleges?type=arts
├── TOP CITIES
│   ├── Delhi NCR     → /colleges?city=delhi
│   ├── Bangalore     → /colleges?city=bangalore
│   ├── Mumbai        → /colleges?city=mumbai
│   └── Pune          → /colleges?city=pune
└── ADMISSION HELP
    ├── Admission Counseling → /counselors
    └── College Predictor    → /assessment
```

The main nav also includes `{ to: '/colleges', label: 'College Search' }` at L41.

### Backend College Routes

**File**: `backend/auth-service/src/routes/college.routes.ts`
Mounted at `/api/v1/colleges` (auth-service index.ts L231).

**Public**: `/public`, `/featured`, `/top`, `/filters`, `/compare`, `/public/:id`
**Authenticated**: `/:collegeId/save`, `/:collegeId/save` (DELETE), `/my-wishlist`, `/:collegeId/review`
**Admin**: `/admin/all`, `/admin/stats`, `/admin/reviews`, `/admin/:id`, CRUD, `/admin/:id/featured`, `/admin/:id/verify`, courses, review management.

---

## 5. AI LAYER

### Key Finding: LangChain and Pinecone are NOT used

- **LangChain**: Not installed. All LLM orchestration is native using `@google/generative-ai`.
- **Pinecone**: Not installed. Vector storage is **PostgreSQL pgvector** (`content_embeddings` table with HNSW index).

### LLM Providers

| Provider | SDK | Model | Role | File |
|---|---|---|---|---|
| **Google Gemini** | `@google/generative-ai` v0.21.0 | `gemini-2.0-flash` | Primary chat/streaming | `backend/ai-service/src/services/gemini.ts` |
| **Groq** | Raw Axios REST | `llama-3.3-70b-versatile` | Automatic fallback | Same file, L212-252 |

### Embedding Configuration

- **Model**: `gemini-embedding-001`
- **Dimensions**: 768 (forced via `outputDimensionality: 768`)
- **Config**: `backend/ai-service/src/config/index.ts` L23-29
- Max output tokens: 2048, Temperature: 0.7

### Vector Store (pgvector, NOT Pinecone)

- **Table**: `content_embeddings` — `embedding vector(768)` column
- **Index**: HNSW with cosine ops (`m=16, ef_construction=64`)
- **Distance**: Cosine (`<=>` operator). Similarity = `1 - (embedding <=> query::vector)`
- **Default threshold**: 0.3

### Entity Types (namespaces)

`college`, `coaching`, `career`, `job`, `paper`, `tutor`, `accommodation`, `counselor`, `faq`, `study_template`, plus seed namespaces `knowledge_college`, `knowledge_exam`, `knowledge_career`, `knowledge_scenario`.

### Streaming

- **Protocol**: Server-Sent Events (SSE)
- **Endpoint**: `POST /api/v1/ai/chat/stream`
- **Event types**: `sources`, `chunk`, `done`, `error`, keepalive comment (`: keepalive\n\n` every 15s)
- **Frontend client**: `fetch()` + `ReadableStreamDefaultReader` in `frontend/src/services/aiApi.ts` L127-343

### Prompt Templates

- **Master system prompt**: `backend/ai-service/src/config/systemPrompt.ts` — `AI_SYSTEM_PROMPT` (464 lines, 13 sections)
- **Dynamic builder**: `buildFullPrompt({ ragContext, studentProfile, studentMemories, conversationHistory, searchSources })`
- **Specialized prompts**: Interview mode (L315-335), session title (L822), memory extraction (L903-915), marksheet vision analysis (L1385-1398)

### Student Profile/Memory Injection

1. **Profile**: Fetched via `GET /api/v1/profile/ai-context` → `UserProfile.getAIContext()` method (returns name, education, subjects, goals, Holland code, budget, etc.)
2. **Profile cache**: In-memory `ResponseCache<string>` with 5-min TTL, max 1000 entries. Invalidated via POST to `/api/v1/ai/internal/invalidate-profile`.
3. **Student memories**: `student_memories` table (user_id, memory_text, memory_type enum, max 50/user). Last 5 injected into prompt. Auto-extracted from conversations via Gemini.

### Crisis Detection

- **Server-side regex**: `backend/ai-service/src/controllers/ai.controller.ts` L295 — multilingual (English + Hindi/Hinglish) crisis phrases
- **Safety prompt override**: L420-432 — prepends urgent empathy-only directive + iCall India helpline (9152987821)
- **Prompt Section 11**: Never-do list, always-escalate protocol

### Age-Tier Language Helpers

- **Prompt Section 6** (`systemPrompt.ts` L159-189): Age 14-16 (simple, exploratory), 16-18 (exam-aware), 18-22 (data-driven). Not extracted into separate functions — embedded in the system prompt text.

### Cron Jobs

- `deadlineAlertJob`: Daily 09:00 IST — exam deadline notifications
- `reEngagementJob`: Daily 10:00 IST — nudge inactive students
- `cleanupJob`: Daily 02:00 IST — clean old notifications and push endpoints
- Library: `node-cron` v4.2.1

---

## 6. CROSS-CUTTING

| Concern | Implementation | Location |
|---|---|---|
| **Validation** | **Joi** | `backend/auth-service/src/validators/auth.validators.ts`; also ad-hoc `typeof` checks in controllers |
| **Rate limiter** | `express-rate-limit` | `backend/shared/src/middleware/security.ts` — `globalRateLimiter`, `authRateLimiter`, `loginRateLimiter`, `registerRateLimiter`, `passwordResetRateLimiter`, `uploadRateLimiter`; AI: 20 req/min in prod (inline in index.ts L258-264) |
| **Cache** | **In-memory only** (no Redis) | `backend/ai-service/src/services/responseCache.ts` — generic TTL LRU cache; also profile cache (5-min TTL) and search cache (30s TTL) |
| **Logger** | **Winston** | `backend/auth-service/src/utils/logger.ts`, `backend/shared/src/utils/logger.ts` |
| **Error format** | `{ success: false, message: string }` | All controllers, plus `errorHandler` in `backend/auth-service/src/middleware/error.middleware.ts` |
| **API versioning** | `/api/v1/*` prefix | Most routes; papers/groups use `/api/papers`, `/api/groups` (no version) |
| **OpenAPI/Swagger** | **None** | Not present in the codebase |
| **Env var pattern** | `dotenv` loading from service dir + parent `.env` | Each service's `config/` or `config/database.ts` |
| **Feature flags** | **None** | No feature flag system found |
| **Cron/scheduled** | `node-cron` | `backend/ai-service/src/jobs/deadlineAlerts.ts` |
| **Security middleware** | `helmet`, `cors`, `compression`, `hpp`, input sanitization, request ID, security logging | `backend/shared/src/middleware/security.ts` — `applySecurityMiddleware()` |
| **Graceful shutdown** | `setupGracefulShutdown(httpServer, name)` | Shared middleware |

---

## 7. FRONTEND

| Concern | Implementation | Location |
|---|---|---|
| **Router** | `react-router-dom` v7.18.2 (`BrowserRouter`) | `frontend/src/App.tsx` |
| **Data fetching** | **Axios** (v1.13.2) — no React Query/SWR | `frontend/src/services/*.ts`; AI streaming uses raw `fetch()` |
| **State management** | **React Context** (no Redux/Zustand) | `frontend/src/context/AuthContext.tsx`, `ThemeContext.tsx` |
| **UI kit** | **Tailwind CSS** v3.4.18, **Headless UI** v2.2.9, **Lucide React** icons, **Framer Motion** | `frontend/tailwind.config.js` |
| **Design tokens** | Tailwind config | `frontend/tailwind.config.js` |
| **Dark mode** | `ThemeContext` — `localStorage('carrierpilot-theme')` + system preference, toggles `'dark'` class on `<html>` | `frontend/src/context/ThemeContext.tsx`, `frontend/src/components/common/ThemeToggle.tsx` |
| **SEO/meta** | `react-helmet-async`, custom `SEORouter`, `SEOHead`, `useSEO`, `seoConfig.ts`, JSON-LD schema generators | `frontend/src/seo/` |
| **Lazy loading** | Every page/layout component is `React.lazy()` + `<Suspense>` | `frontend/src/App.tsx` L12-90 |
| **Admin panel** | Folder `frontend/src/pages/admin/` with `AdminLayout.tsx` and 20+ management pages incl. `CollegeManagement.tsx` | Admin routes in App.tsx |
| **Voice input** | Built into `ComposerBar.tsx` (chat page) — uses browser `SpeechRecognition` API | `frontend/src/components/chat/ComposerBar.tsx` |
| **Build tool** | **Vite** (v6.3.5) + `@vitejs/plugin-react`, `vite-plugin-pwa` | `frontend/vite.config.ts` |
| **TypeScript** | TS 5.4.5, `tsconfig.json` with `strict: true` (implied by `tsc --noEmit` in build) | `frontend/tsconfig.json` |
| **Lint/type-check/build** | `"build": "tsc --noEmit && vite build && node postbuild.js"` | `frontend/package.json` |
| **Test** | **Vitest** (unit, `npm test`), **Playwright** (e2e, `npm run test:e2e`) | `frontend/package.json` L62-66 |
| **PWA** | Service worker, workbox, PWA install prompts | `frontend/src/service-worker.ts`, `vite-plugin-pwa` |

---

## 8. TESTS

| Package | Framework | Run command | Notes |
|---|---|---|---|
| `frontend/` | **Vitest** (unit), **Playwright** (e2e) | `cd frontend && npm test` / `npm run test:e2e` | Playwright config: `frontend/playwright.config.ts`. One e2e test: `frontend/tests/e2e/auth-smoke.spec.ts`. One unit test: `frontend/src/utils/sanitizeHtml.test.ts` |
| `backend/auth-service` | **None found** | — | No test directory or test scripts in package.json |
| `backend/ai-service` | **None found** | — | No test directory or test scripts |
| `backend/shared` | **None found** | — | No test directory |
| `perf/k6/` | **k6** load testing | `k6 run perf/k6/load-10k-users.js` | Production evidence tests, upload spikes |

---

## Proposed Placement

### Recommendation: Add College Finder routes to the **existing auth-service** (same unified process)

**Rationale:**
1. The `colleges_v2` table and Sequelize `College` model already live in auth-service.
2. College routes (`/api/v1/colleges/*`) are already mounted in auth-service.
3. All other features (jobs, coaching, tutors, accommodation) follow the same pattern: routes + controllers + models inside auth-service.
4. Creating a separate service would add build/deploy complexity with zero isolation benefit (everything runs in one process on Render free tier anyway).
5. Lowest production risk: no new service to deploy, no new port, no render.yaml changes.

### Proposed Paths

| Area | Path |
|---|---|
| **Backend new tables** | Prefixed `cf_` (e.g., `cf_colleges`, `cf_programs`, `cf_rankings`, `cf_cutoffs`, `cf_placements`, `cf_fees`) |
| **Backend migration files** | `backend/database/college-finder/` |
| **Backend models** | `backend/auth-service/src/models/college-finder/` |
| **Backend controllers** | `backend/auth-service/src/controllers/college-finder/` |
| **Backend routes** | `backend/auth-service/src/routes/college-finder.routes.ts` |
| **API prefix** | `/api/v1/colleges` (existing mount point; new CF routes added alongside existing routes) |
| **Frontend feature folder** | `frontend/src/features/college-finder/` (pages, components, hooks, services, types) |
| **AI embeddings** | Entity type `cf_college` in `content_embeddings` |

### Assumptions & Unknowns

| # | Item | Status |
|---|---|---|
| A1 | Supabase allows `CREATE EXTENSION IF NOT EXISTS pg_trgm` and `unaccent` | **Unknown** — needs dashboard check |
| A2 | The existing `colleges_v2` table has no production data (only created by `sequelize.sync()`) | **Unknown** — assume empty or test data only |
| A3 | No existing frontend routes use `/colleges/:slug` or `/colleges/category/:cat` paths | **Confirmed** — only `/colleges` is routed |
| A4 | The existing College model columns (fees, rankings, placements) have no `source` or `academic_year` attribution — we will NOT modify them (additive: new `cf_*` tables only) | **Confirmed** |
| A5 | No Redis or external cache is available — all caching must be in-memory | **Confirmed** |
| A6 | No test infrastructure exists for backend; we will add tests in new folders | **Confirmed** |
| A7 | `sequelize.sync()` will auto-create new model tables if they use the same `sequelize` instance | **Confirmed** — this is how all existing tables are created |
| A8 | AISHE/NIRF/AICTE data import scripts will run **locally only**, never against production directly | **Rule** |
| A9 | The Groq fallback model works for college advisor prompts (no vision needed for text chat) | **Assumed** |
| A10 | The frontend `build` command (`tsc --noEmit && vite build && node postbuild.js`) must pass with no new TS errors | **Rule** |


---

## Open Questions

### Gemini Chat Model

- **Env var**: `GEMINI_MODEL`
- **Default in code**: `gemini-2.0-flash` (`backend/ai-service/src/config/index.ts` L25)
- **Google deprecation status**: **Unknown** — `gemini-2.0-flash` is a current-generation model as of early 2025. Check the [Google AI model lifecycle page](https://ai.google.dev/gemini-api/docs/models) for any announced deprecation dates. The College Finder override `CF_LLM_MODEL` defaults to this value so it can be swapped without a code change.

### Gemini Embedding Model

- **Env var**: `GEMINI_EMBEDDING_MODEL`
- **Default in code**: `gemini-embedding-001` (`backend/ai-service/src/config/index.ts` L26)
- **Google deprecation status**: **Unknown** — `gemini-embedding-001` replaced the older `text-embedding-004` line. Verify current status on the Google AI docs. The College Finder override `CF_EMBEDDING_MODEL` defaults to this value.

### Existing Embedding Dimension

- **Column definition**: `embedding vector(768)` in `content_embeddings` table (`backend/database/ai-vector-migration.sql` L25)
- **Code config**: `embeddingDimensions: 768` with `outputDimensionality: 768` forced at generation time (`backend/ai-service/src/config/index.ts` L27, `gemini.ts` L29)
- **No `model` column** exists on `content_embeddings` — the embedding model name is not stored per row today. College Finder `cf_*` vector tables will include a `model` column per Override O-4.
