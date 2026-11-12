# College Finder — Production Promotion Runbook (PROMOTE.md)

**Target Release:** College Finder v2.0 Production Promotion  
**Audience:** System Administrator / Database Operator / Engineering Lead  
**Execution Mode:** **MANUAL EXECUTION ONLY**. Automated agents and test runners MUST NOT run this runbook against production.

---

## 1. Executive Summary & Principles

This runbook defines the audited procedure for promoting the College Finder database tables (`cf_*`), static seeds, and feature flags from the development database (`carrierpilot_dev`) to the live production database (`postgres`).

### Hard Rules for Production Promotion:
1. **Never Drop Core Tables**: Only `cf_*` tables and objects are created, modified, or restored. Core application tables (`users`, `user_profiles`, `jobs`, `resumes`, etc.) are NEVER dropped, altered, or truncated.
2. **Preserve User Foreign Keys**: Never run `TRUNCATE cf_colleges CASCADE` in production. Institutions that already exist retain their production `id` and `slug` to preserve user shortlists (`cf_user_shortlists`) and SEO rankings.
3. **Filter Out Dev Fixtures**: Any institution with `is_fixture = true` (e.g. `C-NURSE-01`, `C-NURSE-02`, `S-8001`) MUST be excluded from production.
4. **Mandatory Backup & Checksums**: A full production database backup and SHA-256 verification must be completed before touching production.
5. **Zero Downtime Flag Staging**: The feature remains behind `CF_ENABLED=false` until post-promotion smoke tests pass.

---

## 2. Pre-Flight Checklist

Before beginning the promotion window, verify that every item on this checklist is marked **PASSED**:

- [ ] **Environment Gate**: Confirm that local environment variables point safely to the intended target:
  ```bash
  echo "PROD Host: $PROD_DB_HOST"
  echo "PROD User: $PROD_DB_USER"
  echo "DEV Host: $DEV_DB_HOST"
  ```
- [ ] **Disk Space & Headroom**: Check that the production database has at least **1.5 GB** of free disk headroom (the `cf_*` table data + indexes require ~220 MB total storage):
  ```sql
  SELECT pg_size_pretty(pg_database_size(current_database())) AS current_prod_db_size;
  ```
- [ ] **Active Connections & Lock Safety**: Verify no long-running transactions are blocking DDL:
  ```sql
  SELECT pid, now() - query_start AS duration, query, state 
  FROM pg_stat_activity 
  WHERE state != 'idle' AND query NOT ILIKE '%pg_stat_activity%'
  ORDER BY duration DESC;
  ```
- [ ] **Dev Database Check**: Run the public claims & manifest verification scripts on DEV to ensure all 41 `cf_*` base tables (plus 1 view `cf_data_freshness`) are reconciled and healthy:
  ```bash
  npx tsx backend/auth-service/scripts/college-finder/verifyPublicClaims.ts
  npx tsx backend/auth-service/scripts/college-finder/generateExportManifest.ts
  ```
- [ ] **All Automated Regression Tests Green**: Full test runner passes 100%:
  ```bash
  node backend/auth-service/test-runner.mjs
  ```

---

## 2.1 Production Database Connection Architecture: Supabase Connection Pooler (Supavisor)

> [!IMPORTANT]
> **Connection Mode Protocol:**
> 1. **DDL Migrations & Database Dumps/Restores (`pg_dump`, `pg_restore`, schema SQL):** MUST run over the **direct connection or session-mode pooler** (Port `5432`). Transaction-mode poolers do not support transactional DDL, session variables, or `pg_restore` locks.
> 2. **Application Web Traffic (Render Web Service):** MUST connect via the **Supavisor transaction pooler** (Port `6543`) with a small pool (`DB_POOL_MAX=10`, `DB_POOL_MIN=2`).

- **Pooler Host (App Traffic):** `<SUPABASE_POOLER_HOST>` (e.g. `aws-0-<region>.pooler.supabase.com`)
- **Direct Host (DDL / Migrations):** `<SUPABASE_DIRECT_HOST>` (e.g. `db.<PROJECT_REF>.supabase.co`)
- **Pooler Port:** `6543` (Transaction mode for Express runtime)
- **Direct / Session Port:** `5432` (For DDL, schema migrations, and backup/restore)
- **Database Name:** `<PROD_DB_NAME>` (e.g. `postgres`)
- **User:** `postgres.<PROJECT_REF>`
- **SSL:** Enforced (`ssl: { rejectUnauthorized: false }`)
- **Client Pool Sizing:** Configure `DB_POOL_MAX=10` (range: 5–10) and `DB_POOL_MIN=2` in Render environment settings.

**Rationale:**
1. Supabase direct connections (`db.<PROJECT_REF>.supabase.co:5432`) have a strict server-level connection limit (`max_connections` ~60 on standard tiers). Multiple Render autoscaling containers, background jobs, and operator sessions quickly cause connection starvation: `FATAL: remaining connection slots are reserved for non-replication superuser connections`.
2. The Supavisor transaction pooler multiplexes thousands of inbound web requests onto a small pool of warm PostgreSQL backend connections, keeping latency low and preventing pool exhaustion.
3. Keeping client pool size between 5 and 10 per Render container guarantees that even under traffic spikes or zero-downtime rolling redeploys, PostgreSQL connection headroom is never compromised.

---

## 3. Maintenance Window Plan

- **Recommended Window**: Off-peak traffic hours (**02:00 AM – 03:30 AM IST** / 20:30 – 22:00 UTC).
- **Scheduled Duration**: 45 minutes total (15 min active maintenance, 30 min verification & smoke testing).
- **User Impact**: 
  - Existing CareerPilot core functions (login, profile, mentorship) remain fully online.
  - If a user navigates to `/colleges` during the 15-minute table restore window, they see a clean maintenance banner: *"College Finder is updating with the latest 2026 government counselling datasets. Back in a few minutes."*
- **Rollback Trigger Criteria**:
  - Any failure to restore tables within 20 minutes.
  - Row count divergence $> 0.1\%$ on critical tables (`cf_colleges`, `cf_cutoffs`, `cf_sources`).
  - Any broken foreign key constraint or orphaned record in `cf_user_shortlists`.
  - Smoke test endpoint failure on production.

---

## 4. Phase-by-Phase Promotion Procedure

### Phase A: Full Production Backup (MANDATORY)

Execute a full, custom-format compressed backup of the live production database over the direct/session connection (port 5432):

```bash
# Set production credentials (use placeholders / environment secrets)
export PROD_DB_HOST="<SUPABASE_DIRECT_HOST>" # Direct host or session pooler (e.g. db.<PROJECT_REF>.supabase.co)
export PROD_DB_PORT="5432"
export PROD_DB_NAME="<PROD_DB_NAME>"
export PROD_DB_USER="postgres.<PROJECT_REF>"

# Set backup filename with timestamp
BACKUP_FILE="carrierpilot_prod_full_backup_$(date +%Y%m%d_%H%M%S).dump"

echo "Creating production backup: $BACKUP_FILE ..."
pg_dump -Fc -v \
  -h $PROD_DB_HOST \
  -p $PROD_DB_PORT \
  -U $PROD_DB_USER \
  -d $PROD_DB_NAME \
  -f "$BACKUP_FILE"

# Verify non-zero size and compute SHA-256
ls -lh "$BACKUP_FILE"
sha256sum "$BACKUP_FILE" > "${BACKUP_FILE}.sha256"
cat "${BACKUP_FILE}.sha256"
```

---

### Phase B: Export Reconciled `cf_*` Tables from DEV

Export exclusively the allowed `cf_*` tables from the `carrierpilot_dev` database (shipping `cf_import_runs` and `cf_import_raw_files` metadata/digests only, excluding fixture rows and schema-only user/operational tables):

```bash
# Set DEV credentials
export DEV_DB_HOST="localhost"
export DEV_DB_PORT="5432"
export DEV_DB_NAME="carrierpilot_dev"
export DEV_DB_USER="postgres"

DEV_EXPORT="cf_dev_export_$(date +%Y%m%d_%H%M%S).dump"

echo "Exporting cf_* tables from DEV..."
pg_dump -Fc -v \
  -h $DEV_DB_HOST \
  -p $DEV_DB_PORT \
  -U $DEV_DB_USER \
  -d $DEV_DB_NAME \
  -t 'cf_*' \
  -f "$DEV_EXPORT"

# Compute SHA-256 of the export
sha256sum "$DEV_EXPORT" > "${DEV_EXPORT}.sha256"
echo "DEV Export SHA-256:"
cat "${DEV_EXPORT}.sha256"
```

---

### Phase C: Selective Cleanup of Old Production `cf_*` Tables

If an older preview or partial schema exists in production, clean only `cf_*` tables using the idempotent rollback script:

```bash
psql -h $PROD_DB_HOST -p $PROD_DB_PORT -U $PROD_DB_USER -d $PROD_DB_NAME \
  -f docs/college-finder/sql/001_cf_schema_rollback.sql

# Verify that all 112 core application tables remain intact:
psql -h $PROD_DB_HOST -p $PROD_DB_PORT -U $PROD_DB_USER -d $PROD_DB_NAME -c "
  SELECT count(*) as core_tables_count 
  FROM information_schema.tables 
  WHERE table_schema = 'public' AND table_name NOT LIKE 'cf_%';
"
# Expected: matches baseline core table count (~112 tables).
```

---

### Phase D: Restore `cf_*` Tables into Production

Restore the checksummed DEV dump into production:

```bash
# Verify checksum prior to restore
sha256sum -c "${DEV_EXPORT}.sha256"

# Execute pg_restore
pg_restore -v --clean --if-exists \
  -h $PROD_DB_HOST \
  -p $PROD_DB_PORT \
  -U $PROD_DB_USER \
  -d $PROD_DB_NAME \
  "$DEV_EXPORT"
```

---

### Phase E: Clean Dev Fixtures from Production

Ensure any dev fixtures (used exclusively in local test environments) are purged from production:

```sql
-- Connect to Production:
DELETE FROM cf_colleges 
WHERE is_fixture = TRUE 
   OR aishe_code IN ('C-NURSE-01', 'C-NURSE-02', 'S-8001')
   OR aishe_code LIKE 'C-FAKE-%';

-- Verify 0 fixtures remain:
SELECT count(*) as fixture_count 
FROM cf_colleges 
WHERE is_fixture = TRUE;
-- Expected: 0
```

---

## 5. Row Count & Integrity Reconciliation

Execute the reconciliation query to compare DEV vs Production row counts:

```sql
SELECT 
  'cf_colleges' AS table_name, 
  (SELECT count(*) FROM cf_colleges WHERE is_fixture = FALSE) AS row_count,
  71024 AS expected_count
UNION ALL
SELECT 'cf_cutoffs', (SELECT count(*) FROM cf_cutoffs), 314350
UNION ALL
SELECT 'cf_cutoff_model_params', (SELECT count(*) FROM cf_cutoff_model_params), 32567
UNION ALL
SELECT 'cf_sources', (SELECT count(*) FROM cf_sources), 45
UNION ALL
SELECT 'cf_import_runs', (SELECT count(*) FROM cf_import_runs), 258
UNION ALL
SELECT 'cf_import_raw_files', (SELECT count(*) FROM cf_import_raw_files), 182
UNION ALL
SELECT 'cf_programs', (SELECT count(*) FROM cf_programs), 1173
UNION ALL
SELECT 'cf_program_intake_history', (SELECT count(*) FROM cf_program_intake_history), 997
UNION ALL
SELECT 'cf_college_embeddings', (SELECT count(*) FROM cf_college_embeddings), 328
UNION ALL
SELECT 'cf_rankings', (SELECT count(*) FROM cf_rankings), 707
UNION ALL
SELECT 'cf_placements', (SELECT count(*) FROM cf_placements), 150
UNION ALL
SELECT 'cf_accreditations', (SELECT count(*) FROM cf_accreditations), 45
UNION ALL
SELECT 'cf_recognition_lists', (SELECT count(*) FROM cf_recognition_lists), 37
UNION ALL
SELECT 'cf_management_profiles', (SELECT count(*) FROM cf_management_profiles), 8
UNION ALL
SELECT 'cf_fees', (SELECT count(*) FROM cf_fees), 16
UNION ALL
SELECT 'cf_fee_components', (SELECT count(*) FROM cf_fee_components), 68
UNION ALL
SELECT 'cf_official_links', (SELECT count(*) FROM cf_official_links), 8
UNION ALL
SELECT 'cf_campus_infrastructure', (SELECT count(*) FROM cf_campus_infrastructure), 2
UNION ALL
SELECT 'cf_application_deadlines', (SELECT count(*) FROM cf_application_deadlines), 3
ORDER BY table_name;
```

### Relational Integrity Invariants (MUST Return 0):
```sql
-- 1. Check for duplicate AISHE codes (must return 0)
SELECT aishe_code, count(*) 
FROM cf_colleges 
WHERE aishe_code IS NOT NULL 
GROUP BY aishe_code 
HAVING count(*) > 1;

-- 2. Check for duplicate URL slugs (must return 0)
SELECT slug, count(*) 
FROM cf_colleges 
GROUP BY slug 
HAVING count(*) > 1;

-- 3. Check for orphaned cutoffs (must return 0)
SELECT count(*) as orphaned_cutoffs 
FROM cf_cutoffs c
LEFT JOIN cf_colleges col ON c.college_id = col.id
WHERE col.id IS NULL;

-- 4. Check for orphaned user shortlists (must return 0)
SELECT count(*) as orphaned_shortlists 
FROM cf_user_shortlists s
LEFT JOIN cf_colleges col ON s.college_id = col.id
WHERE col.id IS NULL;
```

---

## 6. Smoke Test Battery (Production Endpoints)

Run non-mutating smoke tests against live production endpoints:

```bash
PROD_BASE_URL="https://api.careerpilot.in/api/v1"

# 1. Autocomplete Search
curl -s -f "$PROD_BASE_URL/colleges/search/suggest?q=iit" | grep -q "Indian Institute of Technology" && echo "✅ Search Suggest: PASS"

# 2. Detail Profile
curl -s -f "$PROD_BASE_URL/colleges/iit-bombay" | grep -q "U-0306" && echo "✅ Detail Profile: PASS"

# 3. Predictor Check
curl -s -f -X POST "$PROD_BASE_URL/colleges/predictor/predict" \
  -H "Content-Type: application/json" \
  -d '{"exam":"jee_advanced","rank":1200,"category":"general","homeState":"Maharashtra"}' | grep -q "recommendations" && echo "✅ Predictor: PASS"

# 4. Counselling Hubs
curl -s -f "$PROD_BASE_URL/colleges/counselling/hubs" | grep -q "josaa" && echo "✅ Counselling Hubs: PASS"

# 5. Transparency Page
curl -s -f "$PROD_BASE_URL/colleges/transparency" | grep -q "neutrality" && echo "✅ Transparency Page: PASS"

# 6. Recognition Verification
curl -s -f "$PROD_BASE_URL/colleges/iit-bombay/recognition" | grep -q "recognition" && echo "✅ Recognition: PASS"
```

---

## 7. Feature Flag Activation Ladder

Activate feature flags sequentially in the production configuration (e.g. Render / AWS environment variables), allowing 5 minutes between stages:

| Stage | Environment Variable | Value | Purpose |
|:---|:---|:---|:---|
| **0** | `CF_ENABLED` | `true` | Enables base College Finder router |
| **1** | `CF_DB_BOOTSTRAP` | `false` | **STRICTLY FALSE**: DDL bootstrap is never executed in production |
| **2** | `CF_CATALOG_ENABLED` | `true` | Enables public college search, filters, and detail pages |
| **3** | `CF_PREDICTOR_ENABLED` | `true` | Enables log-normal rank predictor and methodology pages |
| **4** | `CF_COPILOT_ENABLED` | `true` | Enables JoSAA/MCC guided choice-list builder |
| **5** | `CF_ROI_ENABLED`<br>`CF_INDEX_COLLEGES` *(Vercel)* | `true`<br>`true` | Enables fees, NIRF placement salaries, ROI calculator, and **Frontend Public SEO Indexing**. Set `CF_INDEX_COLLEGES=true` in Vercel Production Environment, trigger deployment, and execute Section 6.1 live Googlebot verification. |
| **6** | `CF_ACCREDITATION_ENABLED` | `true` | Enables NAAC, NBA, and Scam Shield checks |
| **7** | `CF_HUBS_ENABLED` | `true` | Enables 9 counselling hub portals and document checklists |
| **8** | `CF_AI_ENABLED` | `false` *(off until paid-key/quota decision)* | Enables conversational college advisor. **Kept OFF (`false`) by default until a paid Gemini API key / quota allocation decision is finalized.** |
| **9** | `CF_AGENT_V2` | `false` *(enable alongside Stage 8)* | Switches advisor to Phase 12 Agent v2 tool-using engine (activated with `CF_AI_ENABLED=true` once quota/paid-key decision is approved). |
| **10** | `CF_TRANSPARENCY_ENABLED` | `true` | Enables `/colleges/data-and-methods` transparency page |
| **11** | `CF_ROLLOUT_PERCENTAGE` | `5` &rarr; `50` &rarr; `100` | Staged traffic rollout (see Section 8) |

---

### 7.1 Stage 5 Live Vercel Googlebot Crawl Verification

When activating Stage 5, set `CF_INDEX_COLLEGES=true` in Vercel production environment variables and redeploy. Then repeat the raw Googlebot checks against the live Vercel deployment:

```bash
LIVE_URL="https://careerpilot.software"

# 1. Directory Hub (/colleges) — must return 200, index,follow, and Dataset JSON-LD
curl -s -i -A "Googlebot" "$LIVE_URL/colleges" | grep -E "HTTP\/|robots|Dataset"

# 2. Prerendered Indexable College (High-Completeness) — must return 200, index,follow, and CollegeOrUniversity JSON-LD
curl -s -i -A "Googlebot" "$LIVE_URL/colleges/indian-institute-of-technology-bombay" | grep -E "HTTP\/|robots|CollegeOrUniversity"

# 3. Non-Prerendered College (Low-Completeness) — must return 200, noindex,follow in RAW HTML via spa-noindex.html rewrite
curl -s -i -A "Googlebot" "$LIVE_URL/colleges/maa-pateswari-university" | grep -E "HTTP\/|robots"

# 4. Non-Prerendered State & State/Stream Routes — must return 200, noindex,follow in RAW HTML via spa-noindex.html rewrite
curl -s -i -A "Googlebot" "$LIVE_URL/colleges/state/maharashtra" | grep -E "HTTP\/|robots"
curl -s -i -A "Googlebot" "$LIVE_URL/colleges/state/karnataka/engineering" | grep -E "HTTP\/|robots"
```
Verify that:
- `/colleges` serves `<meta name="robots" content="index, follow" />` and contains `"@type": "Dataset"`.
- Prerendered indexable colleges (386 entries) serve `<meta name="robots" content="index, follow" />` and `"@type": "CollegeOrUniversity"`.
- Non-prerendered thin colleges (70,638 entries) and non-prerendered `/colleges/state/*` routes serve `<meta name="robots" content="noindex, follow" />` in raw server HTML without JavaScript execution.

---

## 8. Staged Rollout Schedule

1. **Canary 5% (`CF_ROLLOUT_PERCENTAGE=5`)**:
   - Duration: 24 hours.
   - Target: 5% of student traffic (evaluated via `userId` hash modulo 100).
   - Monitoring: Error rates, API response latencies, database connection pool saturation.
2. **Expansion 50% (`CF_ROLLOUT_PERCENTAGE=50`)**:
   - Duration: 24 hours.
   - Target: 50% of student traffic.
   - Monitoring: Gemini / Groq LLM token consumption and caching hit rate.
3. **General Availability 100% (`CF_ROLLOUT_PERCENTAGE=100`)**:
   - Feature fully un-gated for all users.

---

## 9. Emergency Rollback Procedures

### Scenario 1: Partial Issue (AI or Predictor Degraded)
If a single sub-system experiences issues (e.g. LLM API outage or third-party rate limit), toggle off only that feature without taking down the catalog:
```bash
# Revert to deterministic non-AI mode instantly:
CF_AGENT_V2=false
CF_AI_ENABLED=false
```

### Scenario 2: Complete Emergency Rollback (Instant Kill Switch)
If database errors or unexpected regression occurs:
```bash
# 1. Flip global kill switch (reverts UI instantly to safe placeholder)
CF_ENABLED=false
CF_CATALOG_ENABLED=false

# 2. If data corruption occurred, restore from the Phase A backup:
pg_restore -v --clean -h $PROD_DB_HOST -p $PROD_DB_PORT -U $PROD_DB_USER -d $PROD_DB_NAME "$BACKUP_FILE"
```

---

**Sign-off:**
- **Operator Name:** _____________________
- **Date Executed:** _____________________
- **Outcome:** `[ ] SUCCESS` / `[ ] ROLLED BACK`
- **Post-Promotion Backup ID:** _____________________
