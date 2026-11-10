-- ============================================================
-- 013_sources_cleanup.sql
-- Consolidates ad-hoc cf_sources rows into canonical registry sources.
--
-- 1. Re-links cf_rankings.source_id to canonical NIRF source (6f928312-9c06-4a0c-88fa-42f4bd34f930).
-- 2. Populates cf_rankings.source_ref with discipline and file reference.
-- 3. Deletes 17 ad-hoc NIRF and 6 ad-hoc AISHE source rows.
-- Target: exactly 25 canonical sources remaining in cf_sources.
-- ============================================================

BEGIN;

-- 1. Update cf_rankings to point to canonical NIRF source and preserve category in source_ref
UPDATE cf_rankings
SET
  source_id = '6f928312-9c06-4a0c-88fa-42f4bd34f930'::uuid,
  source_ref = COALESCE(source_ref, 'discipline=' || category || ';file=nirf_2025_' || LOWER(category) || '.csv'),
  method = COALESCE(method, 'official_table'),
  confidence = COALESCE(confidence, 1.000),
  verified_status = 'official_source',
  updated_at = NOW()
WHERE source_id IS NULL OR source_id IN (
  SELECT id FROM cf_sources WHERE authority_role IS NULL AND source_name LIKE 'NIRF India Rankings%'
);

-- 2. Delete the 17 ad-hoc NIRF source rows
DELETE FROM cf_sources
WHERE authority_role IS NULL AND source_name LIKE 'NIRF India Rankings%';

-- 3. Delete the 6 ad-hoc AISHE source rows
DELETE FROM cf_sources
WHERE authority_role IS NULL AND source_name LIKE 'AISHE % import — %';

COMMIT;
