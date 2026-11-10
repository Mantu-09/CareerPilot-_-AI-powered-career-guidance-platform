-- Migration 021: Phase 9 State Exam Engines, Wave 1 (Adapter Schema, State Category Mappings & Score-vs-Rank)
-- Database: carrierpilot_dev

DO $$
BEGIN
  -- 1. Extend cf_cutoffs with score columns for score-based cutoff systems (e.g. TNEA out of 200)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'cf_cutoffs' AND column_name = 'opening_score'
  ) THEN
    ALTER TABLE cf_cutoffs ADD COLUMN opening_score NUMERIC(7,3) NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'cf_cutoffs' AND column_name = 'closing_score'
  ) THEN
    ALTER TABLE cf_cutoffs ADD COLUMN closing_score NUMERIC(7,3) NULL;
  END IF;

  -- 2. Expand rank_kind length to VARCHAR(50) if needed
  ALTER TABLE cf_cutoffs ALTER COLUMN rank_kind TYPE VARCHAR(50);

  -- 3. Fast indexes on cf_cutoffs for state counselling queries & score-vs-rank filtering
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE tablename = 'cf_cutoffs' AND indexname = 'idx_cf_cutoffs_counselling_year_round'
  ) THEN
    CREATE INDEX idx_cf_cutoffs_counselling_year_round 
    ON cf_cutoffs (counselling_body, year, round);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE tablename = 'cf_cutoffs' AND indexname = 'idx_cf_cutoffs_exam_score_year'
  ) THEN
    CREATE INDEX idx_cf_cutoffs_exam_score_year 
    ON cf_cutoffs (exam, rank_kind, year, closing_score);
  END IF;

  -- 4. Create cf_state_category_mappings table for cross-state category & quota mapping
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_name = 'cf_state_category_mappings'
  ) THEN
    CREATE TABLE cf_state_category_mappings (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      state VARCHAR(50) NOT NULL,
      counselling_body VARCHAR(100) NOT NULL,
      state_category_code VARCHAR(50) NOT NULL,
      canonical_category VARCHAR(30) NOT NULL,
      gender_pool VARCHAR(30) NOT NULL DEFAULT 'Gender-Neutral',
      quota_scope VARCHAR(50) NOT NULL DEFAULT 'State Level',
      sub_reservation VARCHAR(100) NULL,
      description TEXT NULL,
      citation_rule_ref TEXT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE UNIQUE INDEX idx_cf_state_cat_unique 
    ON cf_state_category_mappings (state, counselling_body, state_category_code);

    CREATE INDEX idx_cf_state_cat_canonical 
    ON cf_state_category_mappings (canonical_category);

    CREATE INDEX idx_cf_state_cat_lookup 
    ON cf_state_category_mappings (state, counselling_body);
  END IF;

END $$;
