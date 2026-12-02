# Gate B Deployment Plan & Verification Runbook (Written Plan Only)

> **DO NOT EXECUTE UNTIL THE OWNER EXPLICITLY CONFIRMS:**
> 1. `BACKUP DONE` (production PostgreSQL backup taken and verified), **AND**
> 2. `GO GATE B`
>
> This runbook governs deploying:
> - **PR #14** (`adsense/backend-ugc-provenance-2026-11`) — Migration `022`, UGC profanity/spam moderation filters, 5 `/report` endpoints & rate limiters
> - **PR #20** (`adsense/backend-routes-pii-2026-12`) — Root-cause fixes for R1 500 routes and public-safe PII response whitelisting *(requested as R1/PR #19; GitHub assigned #20 because Dependabot occupied #19)*
> - **PR #21** (`adsense/live-data-polish-2026-12`) — Frontend live-data polish, college hydration fix, conducting-body official source fallback, auth-gated job HR & tutor Call UI (`"Log in to view contact details"` when logged out)
>
> **Strict Constraints & Deployment Coupling:**
> - **Apply migration `022` BEFORE merging PR #14.** Render auto-deploys `careerpilot-apii` on every merge to `main`. Because PR #14 adds `source`, `source_url`, `license`, `copyright_holder`, and `uploader_attestation` to Sequelize models (`Note` and `Paper`), deploying PR #14 against a database without those columns will trigger immediate 500s on `SELECT` queries.
> - **PR #20 (backend) and PR #21 (frontend) MUST be merged back-to-back:** merge and deploy **PR #20 first**, wait for `GET https://careerpilot-apii.onrender.com/health` to confirm `200 OK` on the new backend build, then merge and deploy **PR #21 within minutes**. PR #21 sends `Authorization: Bearer <token>` on `/api/v1/jobs/public` & `/api/v1/home-tutors/search` and shows `"Log in to view contact details"` to anonymous visitors; deploying PR #20 without PR #21 hides HR/tutor contacts from logged-in UI users until PR #21 lands, and deploying PR #21 first would briefly prompt users to log in before the backend stops stripping contacts for authenticated callers.
> - **Do NOT enable `ADS_ENABLED` / `VITE_ADS_ENABLED` and do NOT resubmit to AdSense** during Gate B.
> - **R3 SQL (`docs/adsense/data-fixes/2026-12-01.sql`) is separate** and MUST be executed with `psql -v ON_ERROR_STOP=1` **ONLY AFTER PR #21 is live on production** and the owner completes checkbox review and says `"GO R3 SCRIPT REVIEW"`.

---

## Architecture Reference (Verified from `render.yaml`)

- **Production Backend Service:** `careerpilot-apii` on Render (`https://careerpilot-apii.onrender.com`)
- **Process Model:** Unified Node.js process (`node backend/auth-service/dist/index.js`) hosting `auth`, `papers`, `study-groups`, `notes`, `accommodation`, and `ai`
- **Database:** Shared PostgreSQL instance (env vars: `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, or connection URI in `$PROD_DATABASE_URL`)
- **Health Check:** `GET https://careerpilot-apii.onrender.com/health`

---

## Step 1: Dev / Staging DB Dry Run of Migration `022`

Run migration `022` against your local or dev database (`$DEV_DATABASE_URL`) first, verify all 10 columns exist in `information_schema.columns`, and verify idempotency by running it twice:

```bash
# Set dev connection string in current shell session only (never commit credentials)
export DEV_DATABASE_URL="postgresql://<DEV_USER>:<DEV_PASSWORD>@<DEV_HOST>:5432/<DEV_DB>?sslmode=require"

# Extract migration from PR #14 branch without checking it out onto main
git show origin/adsense/backend-ugc-provenance-2026-11:backend/database/migrations/022_ugc_provenance_and_reports.sql > /tmp/022_ugc_provenance_and_reports.sql

# First dry-run inside an explicit transaction
psql "$DEV_DATABASE_URL" -v ON_ERROR_STOP=1 -f /tmp/022_ugc_provenance_and_reports.sql

# Second dry-run to prove idempotency (IF NOT EXISTS / IF EXISTS guards)
psql "$DEV_DATABASE_URL" -v ON_ERROR_STOP=1 -f /tmp/022_ugc_provenance_and_reports.sql

# Verify columns actually exist in public schema (expect exactly 10 rows: 5 notes + 5 papers)
psql "$DEV_DATABASE_URL" -c "
  SELECT table_schema, table_name, column_name, data_type, character_maximum_length, is_nullable
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name IN ('notes', 'papers')
    AND column_name IN ('source', 'source_url', 'license', 'copyright_holder', 'uploader_attestation')
  ORDER BY table_name, column_name;
"
```

*(PowerShell equivalent uses `git show ... | Out-File -Encoding utf8 $env:TEMP\022.sql` and `$env:DEV_DATABASE_URL`.)*

---

## Step 2: Production PostgreSQL Backup & Pre-Deploy Baseline Snapshot

Take a full custom-format backup **before** touching production schema or merging PRs, verify archive integrity, and capture baseline published content counts:

```bash
export PROD_DATABASE_URL="postgresql://<PROD_USER>:<PROD_PASSWORD>@<PROD_HOST>:<PORT>/<PROD_DB>?sslmode=require"
mkdir -p ~/backups/careerpilot
BACKUP_FILE=~/backups/careerpilot/prod_pre_gate_b_$(date -u +%Y%m%dT%H%M%SZ).dump

# 1. Take verified logical backup
pg_dump "$PROD_DATABASE_URL" \
  --format=custom \
  --no-owner \
  --no-acl \
  --file="$BACKUP_FILE"

# 2. Verify backup archive is readable and contains expected tables
pg_restore --list "$BACKUP_FILE" | grep -E "TABLE DATA public (jobs|papers|notes|properties|property_reviews|home_tutors|platform_feedback)"
ls -lh "$BACKUP_FILE"

# 3. Capture read-only baseline published counts (to re-check in Step 7)
psql "$PROD_DATABASE_URL" -c "
  SELECT 'jobs_active' AS metric, COUNT(*) FROM jobs WHERE status = 'active'
  UNION ALL
  SELECT 'papers_active', COUNT(*) FROM papers WHERE is_active = TRUE
  UNION ALL
  SELECT 'notes_published', COUNT(*) FROM notes WHERE status = 'published'
  UNION ALL
  SELECT 'properties_active', COUNT(*) FROM properties WHERE status = 'active'
  UNION ALL
  SELECT 'property_reviews_approved', COUNT(*) FROM property_reviews WHERE is_approved = TRUE
  UNION ALL
  SELECT 'home_tutors_active', COUNT(*) FROM home_tutors WHERE is_active = TRUE
  UNION ALL
  SELECT 'platform_feedback_total', COUNT(*) FROM platform_feedback;
"
```

Also inspect exact table names in production BEFORE running migration `022`:

```bash
psql "$PROD_DATABASE_URL" -c "
  SELECT table_schema, table_name
  FROM information_schema.tables
  WHERE table_name IN ('notes', 'papers')
  ORDER BY table_schema, table_name;
"
```

---

## Step 3: Apply Migration `022` on Production BEFORE Merging PR #14

Run migration `022` inside a single explicit transaction against production before PR #14 is merged:

```bash
{
  echo "BEGIN;"
  cat /tmp/022_ugc_provenance_and_reports.sql
  echo "COMMIT;"
} | psql "$PROD_DATABASE_URL" -v ON_ERROR_STOP=1
```

---

## Step 4: Verify Columns Exist via `information_schema.columns`

**Mandatory check:** `ALTER TABLE IF EXISTS ...` in PostgreSQL silently succeeds with a `NOTICE` and zero modifications if a table name differs, lives in another schema, or does not exist yet. Confirm all **10 columns** exist in `information_schema.columns` before merging PR #14:

```bash
psql "$PROD_DATABASE_URL" -v ON_ERROR_STOP=1 -c "
  DO \$\$
  DECLARE
    v_col_count INTEGER;
  BEGIN
    SELECT COUNT(*) INTO v_col_count
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND (
        (table_name = 'notes'  AND column_name IN ('source', 'source_url', 'license', 'copyright_holder', 'uploader_attestation'))
        OR
        (table_name = 'papers' AND column_name IN ('source', 'source_url', 'license', 'copyright_holder', 'uploader_attestation'))
      );
    IF v_col_count <> 10 THEN
      RAISE EXCEPTION 'Migration 022 verification FAILED: expected 10 columns across notes+papers, found %', v_col_count;
    END IF;
    RAISE NOTICE 'Migration 022 verification PASSED: all 10 columns present on public.notes and public.papers.';
  END \$\$;
"
```

Also list the exact columns and types for audit trail:

```bash
psql "$PROD_DATABASE_URL" -c "
  SELECT table_name, column_name, data_type, character_maximum_length, is_nullable
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name IN ('notes', 'papers')
    AND column_name IN ('source', 'source_url', 'license', 'copyright_holder', 'uploader_attestation')
  ORDER BY table_name, column_name;
"
```

---

## Step 5: Merge & Deploy PR #14 (`adsense/backend-ugc-provenance-2026-11`)

1. Mark PR #14 ready for review and merge via GitHub CLI (only after Step 4 passes):

```bash
gh pr ready 14
gh pr merge 14 --squash
```

2. Wait for Render (`careerpilot-apii`) auto-deploy triggered by the push to `main` and verify `/health` and existing `papers` / `notes` endpoints return `200`:

```bash
# Poll Render health endpoint until deploy completes with commit SHA / 200 OK
curl -fsS -w "\nHTTP %{http_code} in %{time_total}s\n" https://careerpilot-apii.onrender.com/health

# Smoke test newly column-mapped papers & notes GETs immediately
curl -fsS "https://careerpilot-apii.onrender.com/api/papers/search?limit=2" | head -c 400
echo ""
curl -fsS "https://careerpilot-apii.onrender.com/api/notes/streams" | head -c 400
echo ""
```

---

## Step 6: Back-to-Back Coupling — Merge & Deploy PR #20 (Backend) then PR #21 (Frontend)

*(PR #20 implements all R1 tasks; PR #21 implements R2 + authenticated contact header forwarding and logged-out prompts.)*

**Coupling Rule:** PR #20 and PR #21 **must be merged back-to-back** — **backend PR #20 first**, verify `/health` returns `200` on the new Render deploy, **then frontend PR #21 within minutes**. Do not leave PR #20 deployed without PR #21 (or vice versa) across an extended window.

1. Sync PR #20 with `main` (after PR #14 lands, resolve the 4 known import-header overlaps cleanly in `backend/accommodation-service/src/controllers/inquiry.controller.ts`, `backend/auth-service/src/controllers/home-tutor.controller.ts`, `backend/auth-service/src/papers/routes.ts`, and `backend/auth-service/src/routes/home-tutor.routes.ts` by keeping **both** PR #14 and PR #20 imports), verify checks, mark ready, merge PR #20, and wait for Render (`careerpilot-apii`) `/health`:

```bash
git checkout adsense/backend-routes-pii-2026-12 && git merge origin/main
# If Git flags the 4 import headers above, keep both PR #14 + PR #20 import lines, commit, and push.
gh pr checks 20 --watch
gh pr ready 20
gh pr merge 20 --merge
# Wait until Render finishes deploying PR #20 before merging PR #21:
curl -fsS -w "\nHTTP %{http_code} in %{time_total}s\n" https://careerpilot-apii.onrender.com/health
```

2. Immediately after `/health` confirms PR #20 is live, merge PR #21 (`adsense/live-data-polish-2026-12`) and wait for Vercel (`https://careerpilot.software/build-info.json`) to reflect the PR #21 commit SHA:

```bash
gh pr checks 21 --watch
gh pr ready 21
gh pr merge 21 --merge
curl -fsS https://careerpilot.software/build-info.json
```

---

## Step 7: Post-Deploy Live Verification (PR #14 + PR #20 + PR #21)

Run read-only / non-destructive verification commands against `https://careerpilot-apii.onrender.com` and `https://careerpilot.software`:

### 7.1 Verify All R1 Fixed Routes & Contact Gating

```bash
# Routes returning HTTP 200 with preserved shapes:
for path in \
  "/api/v1/coaching/public?page=1&limit=5" \
  "/api/v1/coaching/featured" \
  "/api/v1/coaching/filters" \
  "/api/papers/stats" \
  "/api/v1/accommodation/properties/featured"
do
  echo "=== GET $path ==="
  curl -sS -w "\nHTTP %{http_code}\n" "https://careerpilot-apii.onrender.com$path" | head -c 500
  echo ""
done

# GET /api/groups intentionally returns clean 404 (no unused root list endpoint; must never 500 via papers/:id):
curl -sS -w "\nHTTP %{http_code}\n" "https://careerpilot-apii.onrender.com/api/groups"
echo ""

# Direct PG owner contact must reject unauthenticated callers with HTTP 401 (only inquirers/owner/admin -> 200):
curl -sS -w "\nHTTP %{http_code}\n" "https://careerpilot-apii.onrender.com/api/v1/accommodation/properties/00000000-0000-0000-0000-000000000000/contact"
echo ""
```

### 7.2 Verify R1 Public PII Whitelists (Anonymous vs Authenticated)

```bash
# Anonymous home tutors search must omit phone, email, date_of_birth, full_address, user_id, etc.
curl -fsS "https://careerpilot-apii.onrender.com/api/v1/home-tutors/search?limit=3" | \
  node -e 'const d=JSON.parse(require("fs").readFileSync(0,"utf8")); console.log("Anon Tutor keys:", Object.keys((d.data?.tutors||d.tutors||[])[0]||{}));'

# Anonymous jobs list must omit contactEmail, contactPhone, createdById, createdByName
curl -fsS "https://careerpilot-apii.onrender.com/api/v1/jobs/public?limit=3" | \
  node -e 'const d=JSON.parse(require("fs").readFileSync(0,"utf8")); console.log("Anon Job keys:", Object.keys((d.data?.jobs||d.jobs||[])[0]||{}));'

# Accommodation search & featured properties must omit owner.email, owner.phone, owner.aadhar_number, owner.pan_number, owner_id (while keeping owner_type)
curl -fsS "https://careerpilot-apii.onrender.com/api/v1/accommodation/search?limit=3" | \
  node -e 'const d=JSON.parse(require("fs").readFileSync(0,"utf8")); const p=(d.data?.properties||[])[0]||{}; console.log("Prop keys:", Object.keys(p), "Owner keys:", Object.keys(p.owner||{}));'

# Optional with valid test JWT ($TEST_USER_JWT): verify authenticated callers receive tutor.phone & job.contactEmail/contactPhone (still no DOB/address/proofs/createdById)
curl -fsS -H "Authorization: Bearer $TEST_USER_JWT" "https://careerpilot-apii.onrender.com/api/v1/home-tutors/search?limit=1" | \
  node -e 'const d=JSON.parse(require("fs").readFileSync(0,"utf8")); const t=(d.data?.tutors||[])[0]||{}; console.log("Auth Tutor has phone:", "phone" in t, "has email:", "email" in t, "has dob:", "date_of_birth" in t);'
curl -fsS -H "Authorization: Bearer $TEST_USER_JWT" "https://careerpilot-apii.onrender.com/api/v1/jobs/public?limit=1" | \
  node -e 'const d=JSON.parse(require("fs").readFileSync(0,"utf8")); const j=(d.data?.jobs||[])[0]||{}; console.log("Auth Job has contactEmail:", "contactEmail" in j, "has createdById:", "createdById" in j);'
```

### 7.3 Verify `POST /report` Validation (`400`), `404` & `RateLimit-*` Headers (Zero DB Writes)

All `POST /report` verification calls in this section use **ONLY the all-zero UUID (`00000000-0000-0000-0000-000000000000`)** — **never** a real feedback, paper, tutor, review, or paper-request UUID:
- **Zero persistence guarantee:** Profanity/spam/link checks (`validateUgcText`) reject invalid payloads with **`HTTP 400`** in middleware/controller validation **before** any database query; clean-payload requests against the all-zero UUID perform a primary-key lookup and exit with **`HTTP 404`** **before** any `INSERT` or `UPDATE`. **Nothing is persisted** in any table or moderation log.

```bash
ZERO_UUID="00000000-0000-0000-0000-000000000000"

# 1. Profanity/scam keyword guard -> expect HTTP 400 ("report details contains disallowed or abusive language.") + RateLimit-* headers (nothing persisted)
curl -i -sS -X POST "https://careerpilot-apii.onrender.com/api/papers/${ZERO_UUID}/report" \
  -H "Content-Type: application/json" \
  -d '{"reason":"spam","details":"This is a crypto giveaway free followers scam"}'

# 2. Repeated character flood guard -> expect HTTP 400 ("report details appears to contain repetitive spam characters.") + RateLimit-* headers (nothing persisted)
curl -i -sS -X POST "https://careerpilot-apii.onrender.com/api/v1/feedback/${ZERO_UUID}/report" \
  -H "Content-Type: application/json" \
  -d '{"reason":"spam","details":"aaaaaaaaaaa spam text"}'

# 3. Excessive URLs guard (maxUrls: 1 for report details) -> expect HTTP 400 ("report details contains too many external links.") + RateLimit-* headers (nothing persisted)
curl -i -sS -X POST "https://careerpilot-apii.onrender.com/api/v1/home-tutors/${ZERO_UUID}/reviews/report" \
  -H "Content-Type: application/json" \
  -d '{"reason":"spam","details":"Check https://a.example https://b.example"}'

# 4. Nonexistent-record 404 + RateLimit-* header verification across all 5 /report routes (nothing persisted):
for route in \
  "/api/v1/feedback/${ZERO_UUID}/report" \
  "/api/v1/home-tutors/${ZERO_UUID}/reviews/report" \
  "/api/papers/${ZERO_UUID}/report" \
  "/api/papers/requests/${ZERO_UUID}/report" \
  "/api/v1/accommodation/reviews/${ZERO_UUID}/report"
do
  echo "=== POST $route (ZERO_UUID -> expect 404) ==="
  curl -i -sS -X POST "https://careerpilot-apii.onrender.com${route}" \
    -H "Content-Type: application/json" \
    -d '{"reason":"other","details":"Gate B zero-UUID dry-run check."}' | grep -iE "^(HTTP/|RateLimit-|Content-Type:|\{)"
done
```

### 7.4 Verify Rate-Limit Enforcement (`429`) Safely

Each `/report` route configures `express-rate-limit` with `windowMs: 60 * 60 * 1000`, `max: 15`, `standardHeaders: true`. Inspect `RateLimit-Limit: 15` and `RateLimit-Remaining` decrementing on consecutive calls against the all-zero UUID (`$ZERO_UUID`, which returns `404` with nothing persisted until request #16 returns `429`):

```bash
ZERO_UUID="00000000-0000-0000-0000-000000000000"
for i in $(seq 1 16); do
  CODE=$(curl -sS -o /tmp/rl_body.json -w "%{http_code}" -X POST \
    "https://careerpilot-apii.onrender.com/api/papers/requests/${ZERO_UUID}/report" \
    -H "Content-Type: application/json" -d '{"reason":"other"}')
  echo "Attempt $i -> HTTP $CODE $(cat /tmp/rl_body.json)"
done
# Note: Only run the 16-request loop from a disposable test IP / wait 1 hour afterward before using report endpoints from the same IP.
```

### 7.5 Post-Deploy UI & Feature Smoke Checklist (After PR #20 + PR #21 Live)

Run right after PR #21 finishes deploying to `https://careerpilot.software`:
- [ ] **PG Detail Contact (`GET /api/v1/accommodation/properties/:id/contact` & `/accommodation` modal):**
  - Anonymous request -> `401 Unauthorized`; UI hides direct owner phone/email behind inquiry gate.
  - Logged-in user **without** an inquiry (`$OTHER_USER_JWT`) -> `403 Forbidden`.
  - Logged-in **inquirer** (after inquiry), property **owner**, or **admin** -> `200 OK` with unlocked `owner_contact` (`phone` / `email` / `alternate_phone`) displayed in UI.
- [ ] **Home Tutor Contact (`/home-tutors` cards & detail modal + `/api/v1/home-tutors/{search,profile/:id}`):**
  - Anonymous visitor -> `phone` omitted in API; card and modal show `"Log in to view contact details"` button linking to `/login` (no `tel:` Call button).
  - Logged-in user / owner / admin -> `Authorization: Bearer` sent; `phone` returned in API (all non-public PII still omitted for non-owner/non-admin) and **Call** / **Call Tutor** `tel:` button renders cleanly.
- [ ] **Jobs Contact (`/jobs` detail panel + `/api/v1/jobs/{public,public/:id}`):**
  - Anonymous visitor -> `contactEmail`/`contactPhone` omitted in API; detail panel shows `"Log in to view contact details"` prompt linking to `/login`.
  - Logged-in user / owner / admin -> `Authorization: Bearer` sent; HR box renders `mailto:` & `tel:` (`createdById`/`createdByName` still omitted for non-admins).
- [ ] **Papers Cards (`/papers`, `/papers/competitive`, `/papers/school`, `/papers/college`):**
  - Zero links pointing to `orimi.com`, `w3.org`, `example.com`, or placeholder domains.
  - Seeded/digital papers render conducting-body `"Official source"` link + exam/year/pattern metadata cleanly.
- [ ] **Colleges Directory & Detail Slugs (`/colleges`, sample `/colleges/:slug` desktop + mobile):**
  - Directory returns live data (`200`), zero `"coming soon"` fallback copy, zero console errors, zero React hydration warnings across desktop and mobile.

### 7.6 Verify Existing Published Content Counts Are Unchanged

Re-run the Step 2 baseline query and compare row-for-row against the pre-Gate-B snapshot:

```bash
psql "$PROD_DATABASE_URL" -c "
  SELECT 'jobs_active' AS metric, COUNT(*) FROM jobs WHERE status = 'active'
  UNION ALL
  SELECT 'papers_active', COUNT(*) FROM papers WHERE is_active = TRUE
  UNION ALL
  SELECT 'notes_published', COUNT(*) FROM notes WHERE status = 'published'
  UNION ALL
  SELECT 'properties_active', COUNT(*) FROM properties WHERE status = 'active'
  UNION ALL
  SELECT 'property_reviews_approved', COUNT(*) FROM property_reviews WHERE is_approved = TRUE
  UNION ALL
  SELECT 'home_tutors_active', COUNT(*) FROM home_tutors WHERE is_active = TRUE
  UNION ALL
  SELECT 'platform_feedback_total', COUNT(*) FROM platform_feedback;
"
```

Expected result: **every count matches Step 2 identically** (Gate B changes code & adds empty nullable provenance columns; actual row moderation happens only later during owner-approved R3).

---

## Rollback Plan (If Needed)

- **Revert PR #20 (code-only):** `git revert -m 1 <PR20_MERGE_COMMIT_SHA> && git push origin main` (or trigger Render rollback to prior deploy in Render dashboard). Safe because PR #20 introduces zero schema changes.
- **Revert PR #14 (code-only):** `git revert -m 1 <PR14_MERGE_COMMIT_SHA> && git push origin main`. Safe to leave the 5 nullable columns per table in place in PostgreSQL while reverted.
- **Emergency Schema Revert (Migration `022`):** Only after PR #14 is already reverted and deployed, run the commented rollback section at the bottom of `backend/database/migrations/022_ugc_provenance_and_reports.sql` (or restore `$BACKUP_FILE` via `pg_restore` if needed).
