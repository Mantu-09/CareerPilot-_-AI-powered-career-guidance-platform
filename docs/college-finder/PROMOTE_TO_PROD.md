# College Finder — Production Promotion Runbook (PROMOTE_TO_PROD.md)

> **IMPORTANT:**  
> These steps are executed **MANUALLY by the database administrator / operator**.  
> Automated agent scripts and test runners must **NEVER** run migrations, drops, or restores against the production database.

---

## Promotion Sequence & Order of Operations

### Step 1: Full Production Database Backup (MANDATORY)

Before touching anything in production, create a complete, compressed custom-format backup of the live database:

```bash
# Set credentials for live production
export PROD_DB_HOST="REDACTED.pooler.supabase.com"
export PROD_DB_PORT="6543"
export PROD_DB_NAME="postgres"
export PROD_DB_USER="postgres.REDACTED_PROJECT_REF"

# Run full pg_dump
pg_dump -Fc -v \
  -h $PROD_DB_HOST \
  -p $PROD_DB_PORT \
  -U $PROD_DB_USER \
  -d $PROD_DB_NAME \
  -f "carrierpilot_prod_full_backup_$(date +%Y%m%d_%H%M%S).dump"
```

Verify that the generated dump file size is non-zero and stored in a secure location.

---

### Step 2: Check Database & Disk Size Headroom

Run a read-only query on production to confirm sufficient disk space and storage quota:

```sql
SELECT 
  pg_size_pretty(pg_database_size('postgres')) AS current_prod_db_size;
```

Ensure the database instance has at least 500 MB of free disk headroom for the restored `cf_*` tables and indexes (~150 MB total table + index footprint).

---

### Step 3: Clean Production `cf_*` Objects (Selective Rollback)

Execute the idempotent `cf_*` rollback SQL against production. This drops **ONLY** `cf_*` tables and types in reverse dependency order, leaving all 112 core application tables (`users`, `user_profiles`, `jobs`, etc.) completely untouched:

```bash
psql -h $PROD_DB_HOST -p $PROD_DB_PORT -U $PROD_DB_USER -d $PROD_DB_NAME \
  -f docs/college-finder/sql/001_cf_schema_rollback.sql
```

Verify that only `cf_*` tables were removed:
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' AND table_name LIKE 'cf_%';
-- Expected: 0 rows
```

---

### Step 4: Export `cf_*` Tables from DEV and Restore to Production

Export the verified, deduplicated `cf_*` tables from the verified DEV environment:

```bash
# 1. Export only cf_* tables from DEV
pg_dump -Fc -v \
  -h $DEV_DB_HOST \
  -p $DEV_DB_PORT \
  -U $DEV_DB_USER \
  -d $DEV_DB_NAME \
  -t 'cf_*' \
  -f "carrierpilot_cf_dev_export_$(date +%Y%m%d_%H%M%S).dump"

# 2. Restore cf_* tables into Production
pg_restore -v --clean --if-exists \
  -h $PROD_DB_HOST \
  -p $PROD_DB_PORT \
  -U $PROD_DB_USER \
  -d $PROD_DB_NAME \
  "carrierpilot_cf_dev_export_$(date +%Y%m%d_%H%M%S).dump"
```

---

### Step 5: Post-Promotion Verification SELECTs

Run these verification queries directly on production:

```sql
-- 1. Total counts by category (must equal 71,024 total)
SELECT institution_category, COUNT(*) 
FROM cf_colleges 
GROUP BY institution_category 
ORDER BY institution_category;
-- Expected:
--   college    : 52,509
--   standalone : 17,077
--   university :  1,438
--   TOTAL      : 71,024

-- 2. Verify non-cf tables were NOT harmed
SELECT COUNT(*) FROM users;            -- Expected: >= 149
SELECT COUNT(*) FROM user_profiles;   -- Expected: >= 95
SELECT COUNT(*) FROM jobs;            -- Expected: >= 50

-- 3. Verify zero duplicate slugs
SELECT slug, COUNT(*) 
FROM cf_colleges 
GROUP BY slug 
HAVING COUNT(*) > 1;
-- Expected: 0 rows

-- 4. Verify zero null/empty critical fields
SELECT COUNT(*) 
FROM cf_colleges 
WHERE name IS NULL OR TRIM(name) = '' 
   OR state IS NULL OR TRIM(state) = '' 
   OR aishe_code IS NULL;
-- Expected: 0

-- 5. Benchmark institutions check
SELECT aishe_code, name, state, institution_category, slug 
FROM cf_colleges 
WHERE aishe_code IN ('U-0109', 'U-0053', 'U-0108', 'U-0143', 'U-0428')
ORDER BY name;
```

---

### Step 6: Rollback Procedure (Emergency Only)

If any unexpected error occurs during promotion:

```bash
# 1. Drop partial cf_* tables
psql -h $PROD_DB_HOST -p $PROD_DB_PORT -U $PROD_DB_USER -d $PROD_DB_NAME \
  -f docs/college-finder/sql/001_cf_schema_rollback.sql

# 2. If core tables were somehow impacted, restore the full pre-promotion backup from Step 1:
pg_restore -v --clean --if-exists \
  -h $PROD_DB_HOST \
  -p $PROD_DB_PORT \
  -U $PROD_DB_USER \
  -d $PROD_DB_NAME \
  "carrierpilot_prod_full_backup_*.dump"
```
