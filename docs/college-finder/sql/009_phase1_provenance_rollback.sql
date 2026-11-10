-- ============================================================
-- 009_phase1_provenance_rollback.sql
-- NOTE (O-1): columns are NEVER dropped — additive only.
-- This rollback only removes the unique index added in this migration.
-- ============================================================

-- Remove the new natural-key unique index (safe — does not drop data)
DROP INDEX IF EXISTS idx_cf_cutoffs_natural_key;

-- To fully undo, a DBA must manually DROP COLUMN with downtime — document only.
-- DO NOT run DROP COLUMN in automated rollback; it violates O-1.
