-- 007_cf_sources_v2_rollback.sql
-- Removes only the new columns and indexes added by 007_cf_sources_v2.sql.
-- Never drops cf_sources itself or pre-existing columns.

DROP INDEX IF EXISTS idx_cf_sources_authority_role;
DROP INDEX IF EXISTS idx_cf_sources_authority_name;

ALTER TABLE cf_sources
  DROP COLUMN IF EXISTS authority_role,
  DROP COLUMN IF EXISTS authority_name,
  DROP COLUMN IF EXISTS base_url,
  DROP COLUMN IF EXISTS license,
  DROP COLUMN IF EXISTS terms_checked_at,
  DROP COLUMN IF EXISTS robots_allowed,
  DROP COLUMN IF EXISTS fetch_method,
  DROP COLUMN IF EXISTS refresh_cadence,
  DROP COLUMN IF EXISTS notes;

DROP TYPE IF EXISTS cf_authority_role;
DROP TYPE IF EXISTS cf_license;
DROP TYPE IF EXISTS cf_robots_allowed;
DROP TYPE IF EXISTS cf_fetch_method;
