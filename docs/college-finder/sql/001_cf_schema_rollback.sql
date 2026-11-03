-- ============================================================
-- College Finder Rollback — 001_cf_schema_rollback.sql
-- Drops ALL cf_* tables, indexes, and constraints.
-- Safe to run if tables don't exist.
-- ============================================================

-- Drop tables in reverse dependency order
DROP TABLE IF EXISTS cf_change_log CASCADE;
DROP TABLE IF EXISTS cf_user_shortlists CASCADE;
DROP TABLE IF EXISTS cf_match_candidates CASCADE;
DROP TABLE IF EXISTS cf_cutoffs CASCADE;
DROP TABLE IF EXISTS cf_placements CASCADE;
DROP TABLE IF EXISTS cf_fees CASCADE;
DROP TABLE IF EXISTS cf_rankings CASCADE;
DROP TABLE IF EXISTS cf_programs CASCADE;
DROP TABLE IF EXISTS cf_colleges CASCADE;
DROP TABLE IF EXISTS cf_import_runs CASCADE;
DROP TABLE IF EXISTS cf_sources CASCADE;

-- NOTE: We do NOT drop pg_trgm or unaccent extensions
-- as they may be used by other parts of the application.

-- ============================================================
-- Done. All cf_* objects removed.
-- ============================================================
