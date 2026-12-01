# Gate B Deployment Plan & Verification Runbook (Written Plan Only)

> **DO NOT EXECUTE UNTIL THE OWNER EXPLICITLY CONFIRMS:**
> 1. `BACKUP DONE` (production PostgreSQL backup taken and verified), **AND**
> 2. `GO GATE B`
>
> This runbook governs deploying:
> - **PR #14** (`adsense/backend-ugc-provenance-2026-11`) — Migration `022`, UGC profanity/spam moderation filters, 5 `/report` endpoints & rate limiters
> - **PR #20** (`adsense/backend-routes-pii-2026-12`) — Root-cause fixes for R1 500 routes and public-safe PII response whitelisting *(requested as R1/PR #19; GitHub assigned #20 because Dependabot occupied #19)*
>
> **Strict Constraints During Gate B:**
> - **Apply migration `022` BEFORE merging PR #14.** Render auto-deploys `careerpilot-apii` on every merge to `main`. Because PR #14 adds `source`, `source_url`, `license`, `copyright_holder`, and `uploader_attestation` to Sequelize models (`Note` and `Paper`), deploying PR #14 against a database without those columns will trigger immediate 500s on `SELECT` queries.
> - **Do NOT enable `ADS_ENABLED` / `VITE_ADS_ENABLED` and do NOT resubmit to AdSense** during Gate B.
> - **R3 SQL (`docs/adsense/data-fixes/2026-12-01.sql`) is separate** and is executed ONLY after the owner completes checkbox review and says `"GO R3 SCRIPT REVIEW"`.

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

## Step 6: Merge & Deploy PR #20 (`adsense/backend-routes-pii-2026-12`)

*(PR #20 implements all R1 tasks; requested as PR #19 in remediation spec, numbered #20 on GitHub.)*

1. Resolve/review PR #20 CI status, mark ready, and merge cleanly on top of updated `main`:

```bash
# Optional: verify PR #20 merges cleanly with main after PR #14
gh pr update-branch 20 || true
gh pr checks 20 --watch
gh pr ready 20
gh pr merge 20 --squash
```

2. Wait for Render (`careerpilot-apii`) auto-deploy to finish and confirm `/health` returns `200`:

```bash
curl -fsS -w "\nHTTP %{http_code} in %{time_total}s\n" https://careerpilot-apii.onrender.com/health
```

---

## Step 7: Post-Deploy Live Verification (PR #14 + PR #20)

Run read-only / non-destructive verification commands against `https://careerpilot-apii.onrender.com`:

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

# Direct PG owner contact must reject unauthenticated callers with HTTP 401 (only inquiries/owner/admin may fetch):
curl -sS -w "\nHTTP %{http_code}\n" "https://careerpilot-apii.onrender.com/api/v1/accommodation/properties/00000000-0000-0000-0000-000000000000/contact"
echo ""
```

### 7.2 Verify R1 Public PII Whitelists (Unauthenticated Requests Omit Private Fields)

```bash
# Home tutors public search must omit phone, email, date_of_birth, full_address, user_id, etc.
curl -fsS "https://careerpilot-apii.onrender.com/api/v1/home-tutors/search?limit=3" | \
  node -e 'const d=JSON.parse(require("fs").readFileSync(0,"utf8")); console.log("Tutor keys:", Object.keys((d.data?.tutors||d.tutors||[])[0]||{}));'

# Jobs public list must omit contactEmail, contactPhone, createdById, createdByName
curl -fsS "https://careerpilot-apii.onrender.com/api/v1/jobs/public?limit=3" | \
  node -e 'const d=JSON.parse(require("fs").readFileSync(0,"utf8")); console.log("Job keys:", Object.keys((d.data?.jobs||d.jobs||[])[0]||{}));'

# Accommodation search & featured properties must omit owner.email, owner.phone, owner.aadhar_number, owner.pan_number, owner_id
curl -fsS "https://careerpilot-apii.onrender.com/api/v1/accommodation/search?limit=3" | \
  node -e 'const d=JSON.parse(require("fs").readFileSync(0,"utf8")); const p=(d.data?.properties||[])[0]||{}; console.log("Prop keys:", Object.keys(p), "Owner keys:", Object.keys(p.owner||{}));'
```

### 7.3 Verify `POST /report` Endpoints, Keyword Filter Validation Messages & Rate Limits (PR #14)

Use safe non-destructive requests (either against an invalid/nonexistent UUID for `404` or against a known review/paper ID with **abusive test payload** so the `400` keyword validator rejects BEFORE persisting or mutating anything, and check `RateLimit-*` response headers):

```bash
# 1. Verify exact profanity/spam keyword error messages (expect HTTP 400 on clean 4xx validation BEFORE DB writes)
# Exact message expected from validateUgcText:
#   "report details contains disallowed or abusive language."
#   "report details appears to contain repetitive spam characters."
#   "report details contains too many external links."

PAPER_ID=$(curl -fsS "https://careerpilot-apii.onrender.com/api/papers/search?limit=1" | node -e 'const d=JSON.parse(require("fs").readFileSync(0,"utf8")); console.log(d.data?.papers?.[0]?.id||"")')
FEEDBACK_ID=$(curl -fsS "https://careerpilot-apii.onrender.com/api/v1/feedback?limit=1" | node -e 'const d=JSON.parse(require("fs").readFileSync(0,"utf8")); console.log(d.data?.feedback?.[0]?.id||d.feedback?.[0]?.id||"")')
TUTOR_ID=$(curl -fsS "https://careerpilot-apii.onrender.com/api/v1/home-tutors/search?limit=1" | node -e 'const d=JSON.parse(require("fs").readFileSync(0,"utf8")); console.log(d.data?.tutors?.[0]?.id||d.tutors?.[0]?.id||"")')
REV_ID="00000000-0000-0000-0000-000000000000"

# Paper report route: keyword guard + RateLimit headers (max 15/hour)
curl -i -sS -X POST "https://careerpilot-apii.onrender.com/api/papers/${PAPER_ID}/report" \
  -H "Content-Type: application/json" \
  -d '{"reason":"spam","details":"This is a crypto giveaway free followers scam"}'

# Repeated character flood guard (expect 400 "report details appears to contain repetitive spam characters.")
curl -sS -w "\nHTTP %{http_code}\n" -X POST "https://careerpilot-apii.onrender.com/api/papers/${PAPER_ID}/report" \
  -H "Content-Type: application/json" \
  -d '{"reason":"spam","details":"aaaaaaaaaaa spam text"}'

# Excessive URLs guard (maxUrls: 1 for report details; expect 400 "report details contains too many external links.")
curl -sS -w "\nHTTP %{http_code}\n" -X POST "https://careerpilot-apii.onrender.com/api/papers/${PAPER_ID}/report" \
  -H "Content-Type: application/json" \
  -d '{"reason":"spam","details":"Check https://a.example https://b.example"}'

# Clean report payload verification across the 5 moderation endpoints:
#   1) POST /api/v1/feedback/:id/report              (202 -> "Report received for moderation review. Thank you for helping keep student reviews safe.")
#   2) POST /api/v1/home-tutors/:tutorId/reviews/report (202 -> "Tutor review report submitted for editorial moderation.")
#   3) POST /api/papers/:id/report                   (202 -> "Copyright or accuracy report received for review.")
#   4) POST /api/papers/requests/:id/report          (404 -> "Request not found" when UUID absent, 202 when present)
#   5) POST /api/v1/accommodation/reviews/:id/report (404 -> "Review not found" when UUID absent, 202 when present)
curl -i -sS -X POST "https://careerpilot-apii.onrender.com/api/v1/feedback/${FEEDBACK_ID}/report" \
  -H "Content-Type: application/json" \
  -d '{"reason":"inaccurate","details":"Post-deploy Gate B verification check."}'

curl -sS -w "\nHTTP %{http_code}\n" -X POST "https://careerpilot-apii.onrender.com/api/v1/home-tutors/${TUTOR_ID}/reviews/report" \
  -H "Content-Type: application/json" \
  -d '{"reason":"inaccurate","details":"Post-deploy Gate B verification check."}'

curl -sS -w "\nHTTP %{http_code}\n" -X POST "https://careerpilot-apii.onrender.com/api/papers/requests/${REV_ID}/report" \
  -H "Content-Type: application/json" \
  -d '{"reason":"other"}'

curl -sS -w "\nHTTP %{http_code}\n" -X POST "https://careerpilot-apii.onrender.com/api/v1/accommodation/reviews/${REV_ID}/report" \
  -H "Content-Type: application/json" \
  -d '{"reason":"other"}'
```

### 7.4 Verify Rate-Limit Enforcement (`429`) Safely

Each `/report` route configures `express-rate-limit` with `windowMs: 60 * 60 * 1000`, `max: 15`, `standardHeaders: true`. Inspect `RateLimit-Limit: 15` and `RateLimit-Remaining` decrementing on consecutive calls against a single nonexistent UUID (`$REV_ID`, which returns `404` without logging spurious moderation events, or hits `429` at request #16):

```bash
for i in $(seq 1 16); do
  CODE=$(curl -sS -o /tmp/rl_body.json -w "%{http_code}" -X POST \
    "https://careerpilot-apii.onrender.com/api/papers/requests/${REV_ID}/report" \
    -H "Content-Type: application/json" -d '{"reason":"other"}')
  echo "Attempt $i -> HTTP $CODE $(cat /tmp/rl_body.json)"
done
# Note: Only run the 16-request loop from a disposable test IP / wait 1 hour afterward before using report endpoints from the same IP.
```

### 7.5 Verify Existing Published Content Counts Are Unchanged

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
