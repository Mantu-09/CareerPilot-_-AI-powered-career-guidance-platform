-- Rollback for Migration 022: Phase 10 Law, Management and Central Universities
-- Database: carrierpilot_dev

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_name = 'cf_management_profiles'
  ) THEN
    DROP TABLE cf_management_profiles CASCADE;
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE tablename = 'cf_cutoffs' AND indexname = 'idx_cf_cutoffs_cutoff_method'
  ) THEN
    DROP INDEX idx_cf_cutoffs_cutoff_method;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'cf_cutoffs' AND column_name = 'cutoff_method'
  ) THEN
    ALTER TABLE cf_cutoffs DROP COLUMN cutoff_method;
  END IF;
END $$;
