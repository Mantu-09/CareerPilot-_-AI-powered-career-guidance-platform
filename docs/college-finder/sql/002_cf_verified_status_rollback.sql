-- ============================================================
-- 002_cf_verified_status_rollback.sql
-- Rollback 4-state verified_status scheme to 3-state scheme
-- ============================================================

-- 1. Drop check constraint and column from cf_rankings
ALTER TABLE cf_rankings DROP CONSTRAINT IF EXISTS chk_cf_rankings_verified_status;
ALTER TABLE cf_rankings DROP COLUMN IF EXISTS verified_status;

-- 2. Restore 3-state CHECK constraints on fees, placements, and cutoffs
ALTER TABLE cf_fees DROP CONSTRAINT IF EXISTS chk_cf_fees_verified_status;
ALTER TABLE cf_fees ADD CONSTRAINT chk_cf_fees_verified_status
  CHECK (verified_status IN ('unverified', 'verified', 'disputed'));

ALTER TABLE cf_placements DROP CONSTRAINT IF EXISTS chk_cf_placements_verified_status;
ALTER TABLE cf_placements ADD CONSTRAINT chk_cf_placements_verified_status
  CHECK (verified_status IN ('unverified', 'verified', 'disputed'));

ALTER TABLE cf_cutoffs DROP CONSTRAINT IF EXISTS chk_cf_cutoffs_verified_status;
ALTER TABLE cf_cutoffs ADD CONSTRAINT chk_cf_cutoffs_verified_status
  CHECK (verified_status IN ('unverified', 'verified', 'disputed'));
