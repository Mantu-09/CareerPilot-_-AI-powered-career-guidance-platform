-- Rollback Migration 025: Launch Hardening and Growth
-- Drops additive cf_freshness_alerts table and reverts indexes/columns if needed

DROP TABLE IF EXISTS cf_freshness_alerts CASCADE;

DROP INDEX IF EXISTS idx_cf_sources_domain;
DROP INDEX IF EXISTS idx_cf_colleges_status_completeness;
DROP INDEX IF EXISTS idx_cf_cutoffs_exam_year_round;

ALTER TABLE cf_sources 
  DROP COLUMN IF EXISTS last_checked_at,
  DROP COLUMN IF EXISTS content_hash,
  DROP COLUMN IF EXISTS last_http_status,
  DROP COLUMN IF EXISTS last_modified_header,
  DROP COLUMN IF EXISTS etag_header,
  DROP COLUMN IF EXISTS domain;
