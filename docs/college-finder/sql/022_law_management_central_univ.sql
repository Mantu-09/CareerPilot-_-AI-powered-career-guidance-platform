-- Migration 022: Phase 10 Law, Management and Central Universities
-- Database: carrierpilot_dev

DO $$
BEGIN
  -- 1. Extend cf_cutoffs with cutoff_method column
  -- Values: 'official' (published closing ranks/scores) or 'derived_from_allotment' (derived from allocation lists)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'cf_cutoffs' AND column_name = 'cutoff_method'
  ) THEN
    ALTER TABLE cf_cutoffs ADD COLUMN cutoff_method VARCHAR(50) NOT NULL DEFAULT 'official';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE tablename = 'cf_cutoffs' AND indexname = 'idx_cf_cutoffs_cutoff_method'
  ) THEN
    CREATE INDEX idx_cf_cutoffs_cutoff_method ON cf_cutoffs (cutoff_method);
  END IF;

  -- 2. Create cf_management_profiles table for published B-School shortlisting thresholds and class profiles
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_name = 'cf_management_profiles'
  ) THEN
    CREATE TABLE cf_management_profiles (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      college_id UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
      program_id UUID REFERENCES cf_programs(id) ON DELETE SET NULL,
      program_name VARCHAR(255) NOT NULL,
      academic_year VARCHAR(20) NOT NULL,
      exam_code VARCHAR(50) NOT NULL DEFAULT 'CAT',
      min_overall_percentile NUMERIC(5,2) NOT NULL,
      min_varc_percentile NUMERIC(5,2) NULL,
      min_dilr_percentile NUMERIC(5,2) NULL,
      min_qa_percentile NUMERIC(5,2) NULL,
      median_work_ex_months NUMERIC(4,1) NULL,
      work_ex_25th_percentile_months NUMERIC(4,1) NULL,
      work_ex_75th_percentile_months NUMERIC(4,1) NULL,
      gender_diversity_pct NUMERIC(5,2) NULL,
      academic_diversity_pct NUMERIC(5,2) NULL,
      median_ug_score_pct NUMERIC(5,2) NULL,
      batch_size INT NULL,
      threshold_notice TEXT NOT NULL DEFAULT 'shortlisting threshold, not an admission guarantee',
      selection_criteria_summary TEXT NULL,
      source_id UUID NOT NULL REFERENCES cf_sources(id) ON DELETE RESTRICT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE UNIQUE INDEX idx_cf_mgmt_profiles_unique 
    ON cf_management_profiles (college_id, academic_year, exam_code, program_name);

    CREATE INDEX idx_cf_mgmt_profiles_exam_percentile 
    ON cf_management_profiles (exam_code, min_overall_percentile);

    CREATE INDEX idx_cf_mgmt_profiles_college 
    ON cf_management_profiles (college_id);
  END IF;
END $$;
