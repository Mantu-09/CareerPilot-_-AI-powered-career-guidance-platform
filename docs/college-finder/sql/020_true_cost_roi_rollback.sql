-- Rollback Migration 020: Phase 8 True Cost and ROI
-- Database: carrierpilot_dev

DO $$
BEGIN
  -- 1. Drop cf_fee_submissions table if exists
  DROP TABLE IF EXISTS cf_fee_submissions CASCADE;

  -- 2. Drop index if exists
  DROP INDEX IF EXISTS idx_cf_placements_college_level_batch;

  -- 3. Drop added columns from cf_placements
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'cf_placements' AND column_name = 'intake'
  ) THEN
    ALTER TABLE cf_placements DROP COLUMN intake;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'cf_placements' AND column_name = 'lateral_entry'
  ) THEN
    ALTER TABLE cf_placements DROP COLUMN lateral_entry;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'cf_placements' AND column_name = 'amount_in_words'
  ) THEN
    ALTER TABLE cf_placements DROP COLUMN amount_in_words;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'cf_placements' AND column_name = 'salary_words_matched'
  ) THEN
    ALTER TABLE cf_placements DROP COLUMN salary_words_matched;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'cf_placements' AND column_name = 'review_needed'
  ) THEN
    ALTER TABLE cf_placements DROP COLUMN review_needed;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'cf_placements' AND column_name = 'review_reason'
  ) THEN
    ALTER TABLE cf_placements DROP COLUMN review_reason;
  END IF;

END $$;
