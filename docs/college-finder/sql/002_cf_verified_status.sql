-- ============================================================
-- 002_cf_verified_status.sql
-- Apply 4-state verified_status scheme across cf_* fact tables
-- States: 'official_source', 'verified', 'unverified', 'disputed'
-- Idempotent: safe to run multiple times.
-- DO NOT EXECUTE WITHOUT BACKUP.
-- ============================================================

-- 1. Add verified_status column to cf_rankings (default 'official_source')
ALTER TABLE cf_rankings ADD COLUMN IF NOT EXISTS verified_status VARCHAR(20) NOT NULL DEFAULT 'official_source';

-- 2. Update CHECK constraints idempotently (DROP CONSTRAINT IF EXISTS / ADD CONSTRAINT)
ALTER TABLE cf_rankings DROP CONSTRAINT IF EXISTS chk_cf_rankings_verified_status;
ALTER TABLE cf_rankings ADD CONSTRAINT chk_cf_rankings_verified_status
  CHECK (verified_status IN ('official_source', 'verified', 'unverified', 'disputed'));

ALTER TABLE cf_fees DROP CONSTRAINT IF EXISTS chk_cf_fees_verified_status;
ALTER TABLE cf_fees ADD CONSTRAINT chk_cf_fees_verified_status
  CHECK (verified_status IN ('official_source', 'verified', 'unverified', 'disputed'));

ALTER TABLE cf_placements DROP CONSTRAINT IF EXISTS chk_cf_placements_verified_status;
ALTER TABLE cf_placements ADD CONSTRAINT chk_cf_placements_verified_status
  CHECK (verified_status IN ('official_source', 'verified', 'unverified', 'disputed'));

ALTER TABLE cf_cutoffs DROP CONSTRAINT IF EXISTS chk_cf_cutoffs_verified_status;
ALTER TABLE cf_cutoffs ADD CONSTRAINT chk_cf_cutoffs_verified_status
  CHECK (verified_status IN ('official_source', 'verified', 'unverified', 'disputed'));
