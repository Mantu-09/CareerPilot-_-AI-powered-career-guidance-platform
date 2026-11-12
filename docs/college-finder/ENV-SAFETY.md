# College Finder — Environment Safety Gate

**Version:** 2.1  **Updated:** 2026-11-05  **Phase:** 0 Stabilise & Fix-up

> [!CAUTION]
> Every script that writes to the database **must** call `assertAllowedDb()` **before** doing anything else.  
> No exceptions. No `--allow-production` overrides. No bypasses.

---

## How the Gate Works

`assertAllowedDb(context, seq?)` in [`db-helpers.ts`](../../backend/auth-service/src/models/college-finder/db-helpers.ts) enforces **five rules in order**:

| # | Rule | Env var(s) checked |
|---|------|--------------------|
| 1 | `DB_USER` must not be in `HARDCODED_DENIED_DB_USERS` (`postgres.REDACTED_PROJECT_REF`) | `DB_USER` |
| 2 | `DB_USER` must not be in `CF_DENIED_DB_USERS` | `DB_USER`, `CF_DENIED_DB_USERS` |
| 3 | `CF_ALLOWED_DB_HOSTS` must be set and match `DB_HOST` | `DB_HOST`, `CF_ALLOWED_DB_HOSTS` |
| 4 | `CF_ALLOWED_DB_USERS` must be set and match `DB_USER` | `DB_USER`, `CF_ALLOWED_DB_USERS` |
| 5 | `public.users` row count must be ≤ 20 (dev guard) | live DB query |

On **every run** the gate prints a banner:

```
╔══════════════════════════════════════════════════════╗
║           CF Database Safety Gate                    ║
╠══════════════════════════════════════════════════════╣
║  Context  : importAishe                              ║
║  Host     : localhost                                ║
║  Port     : 5432                                     ║
║  DB Name  : carrierpilot_dev                         ║
║  DB User  : postgres                                 ║
║  users    : 3                                        ║
╚══════════════════════════════════════════════════════╝
```

If any rule fails the process exits non-zero **before** touching any data.

---

## Scripts Covered by the Gate

| Script | Gate call | Write operations |
|--------|-----------|-----------------|
| `scripts/college-finder/importAishe.ts` | `assertAllowedDb('importAishe', null)` at line 1 | INSERT/UPDATE `cf_colleges`, `cf_import_runs` |
| `scripts/college-finder/importAicte.ts` | `assertAllowedDb('importAicte', null)` | INSERT/UPDATE `cf_programs`, `cf_match_candidates`, `cf_import_runs` |
| `scripts/college-finder/importNirf.ts` | `assertAllowedDb('importNirf', null)` | INSERT/UPDATE `cf_rankings`, `cf_colleges` (rank fields), `cf_import_runs` |
| `scripts/college-finder/runAllNirfImports.ts` | delegates to `importNirf.ts` | same |
| `scripts/college-finder/syncEmbeddings.ts` | `assertAllowedDb('syncEmbeddings', seq)` | INSERT/UPDATE `cf_college_embeddings` (v2 namespace) |
| `scripts/college-finder/bootstrap.ts` | `assertAllowedDb('bootstrap')` | DDL only — CREATE INDEX/CONSTRAINT |
| `scripts/college-finder/recompute.ts` | via `assertAllowedDb` in db-helpers | UPDATE `cf_colleges.data_completeness_score` |
| `scripts/college-finder/seedSources.ts` | `assertAllowedDb('seedSources', null)` | INSERT/UPDATE `cf_sources` |
| `scripts/college-finder/runFreshnessJob.ts` | `assertAllowedDb('runFreshnessJob', seq)` | UPDATE `cf_colleges`, INSERT `cf_change_log` |
| **Test setup** (`testUtils.ts`) | `assertSafeDb(context)` — localhost-only variant | gates integration suites |

---

## Safe Local Execution with `.env.dev`

For development and integration testing, configure a dedicated dev database in `.env.dev` (never pointing to production Supabase):

```env
# .env.dev template
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=carrierpilot_dev
DB_USER=dev_user
DB_PASSWORD=dev_password
DB_SSL=false
CF_ALLOWED_DB_HOSTS=localhost,127.0.0.1
CF_ALLOWED_DB_USERS=dev_user
```

Run commands against `.env.dev`:
```powershell
# In PowerShell:
Get-Content .env.dev | ForEach-Object { if ($_ -match "^([^#=]+)=(.*)$") { [System.Environment]::SetEnvironmentVariable($matches[1], $matches[2]) } }

# Then run bootstrap and seed:
npx tsx backend/auth-service/scripts/college-finder/bootstrap.ts
npx tsx backend/auth-service/scripts/college-finder/seedSources.ts
```

---

## CI Check (`ciDbGateCheck.test.ts`)

A dedicated automated test [`ciDbGateCheck.test.ts`](../../backend/auth-service/src/__tests__/college-finder/ciDbGateCheck.test.ts) runs in CI (`.github/workflows/security-scan.yml`):
1. **Static code analysis**: Inspects all 9 database-writing scripts in `scripts/college-finder/` and fails the build if any script lacks `assertAllowedDb()`.
2. **Runtime verification**: Confirms `assertAllowedDb()` rejects remote hosts not in `CF_ALLOWED_DB_HOSTS`.
3. **Blacklist verification**: Confirms `HARDCODED_DENIED_DB_USERS` (`postgres.REDACTED_PROJECT_REF`) is rejected even if added to `CF_ALLOWED_DB_USERS`.
4. **Mandatory env verification**: Confirms failure if `CF_ALLOWED_DB_HOSTS` is missing or empty.

---

## What Databases the Tests Touch

- **Unit tests (189+ tests in 22 files)**: 100% offline. Zero database connections.
- **Integration tests (`nirfMatcher.test.ts`, `collegeFinderApi.test.ts`)**: Connect to `DB_HOST` and call `assertSafeDb()` (must be localhost / 127.0.0.1). If pointed at production Supabase, execution is immediately halted with a REFUSED banner.
