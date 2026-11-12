-- Migration 021 Rollback: State Exam Engines, Wave 1
-- Database: carrierpilot_dev

DO $$
BEGIN
  -- 1. Drop cf_state_category_mappings table
  DROP TABLE IF EXISTS cf_state_category_mappings CASCADE;

  -- 2. Drop indexes on cf_cutoffs
  DROP INDEX IF EXISTS idx_cf_cutoffs_counselling_year_round;
  DROP INDEX IF EXISTS idx_cf_cutoffs_exam_score_year;

  -- 3. Drop constraint on rank_kind
  ALTER TABLE cf_cutoffs DROP CONSTRAINT IF EXISTS chk_cf_cutoffs_rank_kind;

  -- 4. Drop score columns
  ALTER TABLE cf_cutoffs DROP COLUMN IF EXISTS opening_score;
  ALTER TABLE cf_cutoffs DROP COLUMN IF EXISTS closing_score;
END $$;
