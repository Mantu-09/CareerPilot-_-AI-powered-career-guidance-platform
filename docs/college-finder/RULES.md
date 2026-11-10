# College Finder — Project Rules v2

**Version:** 2.0  **Updated:** 2026-11-05  **Supersedes:** RULES.md v1

> [!IMPORTANT]
> These rules apply to **every phase** of the College Finder build.  
> Violations are blocking — the phase is not "done" until all rules pass.

---

## 1. ADDITIVE AND NON-BREAKING (O-1)

Never modify or delete existing routes, tables, columns, components, env var names, or behaviour. The only existing files you may touch are those a phase prompt names explicitly.

## 2. NAMING

- All new database tables prefixed `cf_` (e.g. `cf_colleges`, `cf_programs`, `cf_cutoffs`).
- All new API routes under: `/api/v1/cf/` (new standard) or `/api/v1/colleges/` (existing mount).
- All new frontend code lives in its own feature folder: `frontend/src/features/college-finder/`.

## 3. NO PRODUCTION ACCESS

Never run migrations, imports, or scripts against production. Local/dev only.  
At the end of each phase, print the exact commands to run in production, starting with a DB backup step.

## 4. DATA INTEGRITY

Every fee, placement, ranking, and cutoff row carries a `source_id` and an `academic_year`.  
Unknown is `NULL`, never `0` or a guess. Never invent colleges or numbers (test fixtures only, inside test folders, clearly marked).

## 5. AI SAFETY

The LLM is **never a source of facts**; it only explains data retrieved from our database. It says "not available" when data is missing, never guarantees admission, never states a fee/cutoff/package it was not given, treats college text fields as untrusted data (prompt-injection safe), and every AI feature still works in degraded mode when the LLM is down.

## 6. SECURITY

Validate all input, parameterised queries only (O-8), rate-limit every public endpoint, authorisation on every user-owned resource (no IDOR), no PII or secrets in logs, no secrets in the repo.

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

1. **Sequelize models** for `cf_*` tables, created by the existing `sequelize.sync()` on boot (`{ force: false, alter: false }` — effectively `CREATE TABLE IF NOT EXISTS`). Never use `alter` or `force` on existing tables.
2. **An idempotent raw-SQL bootstrap module** (extensions, indexes, constraints) following the same inline `DO $$ BEGIN ... END $$` pattern already used at startup, with `IF NOT EXISTS` guards. Each statement in try/catch that logs and **NEVER crashes boot**.
3. **Standalone files** `docs/college-finder/sql/NNN_name.sql` plus a matching `NNN_name_rollback.sql` (`DROP ... IF EXISTS` for `cf_*` objects only). Never touch non-`cf_` objects.

### O-2. ROLLOUT GATE

College Finder models and bootstrap load **only when** `NODE_ENV !== 'production'` **OR** env `CF_DB_BOOTSTRAP=true`. Deploying code to production does not create tables until the flag is flipped after a backup.

### O-3. AI STACK

**LangChain and Pinecone are NOT used and must NOT be added.** Use:
- The existing **Gemini SDK** (`@google/generative-ai`) with native function calling.
- The existing **Groq fallback** (Axios-based, `llama-3.3-70b-versatile`).
- **PostgreSQL pgvector** (768 dimensions, HNSW cosine) in new `cf_*` tables.

Reuse the existing LLM wrapper (`gemini.ts`), SSE streaming, crisis detection, age-tier guidelines, student memory/profile injection, and the post-generation numerical audit (H-05).

### O-4. MODELS ARE CONFIG

Gemini chat model and embedding model come from env vars. **Never hard-code model names.**  
Store the embedding model name on every vector row.

| Variable | Purpose | Default (Phase 0) |
|----------|---------|-------------------|
| `CF_LLM_MODEL` | Primary chat / advisor / predictor | `gemini-3.6-flash` |
| `CF_LLM_FAST_MODEL` | NLQ parser / cheap tasks | `gemini-3.5-flash-lite` |
| `CF_EMBED_MODEL` | Embedding model | `gemini-embedding-2` |
| `CF_EMBED_DIM` | Embedding output dimensions | `768` |

Boot validator (`cfModelValidator.ts`) throws if a shut-down model ID is configured.

### O-5. RESOURCE LIMITS

The app is a single process on Render free tier. Imports, embedding sync, and other heavy jobs are **standalone scripts** run outside the web process. Use streaming file readers, keep memory low, no unbounded in-memory caches.

### O-6. EXISTING COLLEGE CODE

`colleges_v2`, its model, and admin CRUD stay **untouched**. College Finder uses `cf_*` tables exclusively.

### O-7. TEST ISOLATION

All CF tests that touch a database use `assertSafeDb()` (localhost only) or `assertAllowedDb()` (allowlist). Tests that mock Sequelize pass both guards automatically (mock returns `localhost`).

### O-8. PARAMETERISED SQL ONLY

Every raw SQL call goes through `selectRows()` or `execStatement()` from `db-helpers.ts`. No string interpolation. No bare `sequelize.query()` with user-controlled strings.

### O-9. IDEMPOTENT BOOTSTRAP

Every DDL statement in `bootstrap.ts` uses `IF NOT EXISTS`, `DO $$ BEGIN ... EXCEPTION WHEN duplicate_object THEN NULL; END $$;`, or `DROP CONSTRAINT IF EXISTS; ADD CONSTRAINT`. Running bootstrap twice must be safe.

---

## DATA RULES (Phase 0 additions — now mandatory)

### D-1. FACT-LEVEL PROVENANCE IS MANDATORY

Every fact displayed in the UI that is numeric (fee, rank, cutoff, salary) **must** trace to a `cf_sources` row via `source_id`. Facts without a source are displayed with a "source unknown" badge, never without attribution.

### D-2. DERIVED VALUES MUST BE LABELLED

If a value is computed from raw data (e.g. a closing rank derived from an allotment list), it **must** be stored with a `derived: true` flag and labelled "Estimated from [source]" in the UI. Never present a derived value as an authoritative published figure.

### D-3. LLM-EXTRACTED VALUES CARRY CONFIDENCE AND DOUBLE-CHECK

Any value extracted by an LLM from a document (e.g. fee from a PDF) must:
- Be stored with `extraction_method: 'llm'`
- Carry a `confidence` score (0.0–1.0)
- Be double-checked against a secondary source before `verified_status = 'verified'`
- Default to `verified_status = 'unverified'` until confirmed

### D-4. SELF-DECLARED DATA MUST NOT BE DESCRIBED AS AUDITED

NIRF placement data, NAAC grades (before accreditation cycle), and college-submitted fee data are self-declared. The UI must label them "Self-reported by institution" or "Per institution submission". Never describe them as "verified" or "audited" without an external audit source.

### D-5. DATA AGE MUST BE SHOWN

Every UI number that can go stale (fees, ranks, cutoffs, placements) must show the `academic_year` or `retrieved_at` date. Facts older than 12 months are flagged as potentially stale. The freshness job runs weekly to flag old data.

### D-6. NO INVENTED DATA

Test fixtures are the only exception to real-data-only. Fixtures must:
- Live in `__tests__/college-finder/fixtures/`
- Use names that are clearly fictional (e.g. "Fake IIT Bombay", "Fake NIT Trichy")
- Never be imported into production tables
