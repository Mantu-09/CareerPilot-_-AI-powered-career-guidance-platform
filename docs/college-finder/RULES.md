# College Finder — Project Rules (RULES.md)

> These rules apply to **every phase** of the College Finder build.  
> Violations are blocking — the phase is not "done" until all rules pass.

---

## 1. ADDITIVE AND NON-BREAKING

Never modify or delete existing routes, tables, columns, components, env var names, or behaviour. The only existing files you may touch are those a phase prompt names explicitly.

## 2. NAMING

- All new database tables prefixed `cf_` (e.g., `cf_colleges`, `cf_programs`, `cf_cutoffs`).
- All new API routes under the College Finder prefix: `/api/v1/colleges` (as documented in RECON.md).
- All new frontend code lives in its own feature folder: `frontend/src/features/college-finder/`.

## 3. NO PRODUCTION ACCESS

Never run migrations, imports, or scripts against production. Local/dev only. At the end of each phase, print the exact commands I should run in production, starting with a DB backup step.

## 4. DATA INTEGRITY

Every fee, placement, ranking, and cutoff row carries a `source` and an `academic_year`. Unknown is `NULL`, never `0` or a guess. Never invent colleges or numbers (test fixtures only, inside test folders, clearly marked).

## 5. AI SAFETY

The LLM is never a source of facts; it only explains data retrieved from our database. It says "not available" when data is missing, never guarantees admission, never states a fee/cutoff/package it was not given, treats college text fields as untrusted data (prompt-injection safe), and every AI feature still works in degraded mode when the LLM is down.

## 6. SECURITY

Validate all input, parameterised queries only, rate-limit every public endpoint, authorisation on every user-owned resource (no IDOR), no PII or secrets in logs, no secrets in the repo.

## 7. STUDENTS

Users are 14–22. Use age-appropriate language and reuse the existing crisis-detection and age-tier helpers instead of re-implementing.

## 8. QUALITY

Strict TypeScript on the frontend, tests for new logic, lint + type-check + build must pass, small focused commits.

## 9. DEFINITION OF DONE (for every phase)

- (a) lint / type-check / build / tests pass.
- (b) `STATE.md` updated (what was built, files, env vars, commands, known gaps).
- (c) Give me a summary, the changed-file list, and a suggested commit message.
- (d) **STOP.** Never start the next phase.

---

## OVERRIDES (these take precedence over any wording in later phase prompts)

### O-1. DB CHANGES

There is no migration tooling. Wherever a prompt says "migration", implement it as:

1. **Sequelize models** for `cf_*` tables, created by the existing `sequelize.sync()` on boot (confirmed sync mode: `{ force: false, alter: false }` — effectively `CREATE TABLE IF NOT EXISTS`). Never use `alter` or `force` on existing tables.
2. **An idempotent raw-SQL bootstrap module** (extensions, indexes, constraints) following the same inline `DO $$ BEGIN ... END $$` pattern already used at startup (`backend/auth-service/src/index.ts` L353-634), with `IF NOT EXISTS` guards. Each statement in try/catch that logs and **NEVER crashes boot**.
3. **Standalone files** `docs/college-finder/sql/NNN_name.sql` plus a matching `NNN_name_rollback.sql` (`DROP ... IF EXISTS` for `cf_*` objects only). Never touch non-`cf_` objects.

### O-2. ROLLOUT GATE

College Finder models and bootstrap load **only when** `NODE_ENV !== 'production'` **OR** env `CF_DB_BOOTSTRAP=true`. Deploying code to production does not create tables until I flip the flag after a backup.

### O-3. AI STACK

**LangChain and Pinecone are NOT used and must NOT be added.** Wherever a prompt says LangChain, tool-calling framework, or Pinecone, use:

- The existing **Gemini SDK** (`@google/generative-ai`) with native function calling.
- The existing **Groq fallback** (Axios-based, `llama-3.3-70b-versatile`).
- **PostgreSQL pgvector** (768 dimensions, HNSW cosine) in new `cf_*` tables.

Reuse the existing LLM wrapper (`gemini.ts`), SSE streaming, crisis detection, age-tier guidelines, student memory/profile injection, and the post-generation numerical audit (H-05) instead of writing new versions.

### O-4. MODELS ARE CONFIG

Gemini chat model and embedding model come from env vars `CF_LLM_MODEL` and `CF_EMBEDDING_MODEL`, defaulting to whatever the existing code uses (`gemini-2.0-flash` and `gemini-embedding-001` respectively). Never hard-code model names. Store the embedding model name on every vector row.

### O-5. RESOURCE LIMITS

The app is a single process on Render free tier. Imports, embedding sync, and other heavy jobs are **standalone scripts** run outside the web process. Use streaming file readers, keep memory low, no unbounded in-memory caches.

### O-6. EXISTING COLLEGE CODE

`colleges_v2`, its model, and admin CRUD stay **untouched**. College Finder uses `cf_*` tables only. `CollegeDetailPage.tsx`, `CollegeSearchPage.tsx`, and `CollegeCategoryPage.tsx` are un-routed: read them for reuse ideas but **do not modify them**; new pages live in `frontend/src/features/college-finder/`.

### O-7. EXTRA ALLOWED EDITS

The following existing files may be edited (route registration only):

- `frontend/src/App.tsx` — lazy-import + `<Route>` for College Finder pages.
- `backend/auth-service/src/index.ts` — `app.use()` mount for College Finder routes.

Nothing else unless a phase prompt names the file explicitly.

### O-8. RAW SQL

Every `sequelize.query()` call must pass an explicit `type` (`QueryTypes.SELECT` / `QueryTypes.INSERT` / `QueryTypes.UPDATE` / `QueryTypes.RAW`) and bound `replacements`. Never rely on the default result shape. Create `backend/auth-service/src/models/college-finder/db-helpers.ts` exporting `selectRows<T>(seq, sql, replacements)` and `execStatement(seq, sql, replacements)`, and use them for all College Finder raw SQL from now on.

### O-9. CF_DB_BOOTSTRAP IS PERMANENT

`CF_DB_BOOTSTRAP` is a permanent production flag: it controls whether `cf_*` models load at all (including on every subsequent boot). It must stay `true` in production once enabled. The production rollout step that says "remove CF_DB_BOOTSTRAP after tables are confirmed" is wrong and must not be followed. Keep `CF_DB_BOOTSTRAP=true` indefinitely.
