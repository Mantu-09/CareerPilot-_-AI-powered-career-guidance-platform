-- Migration 020: Phase 8 True Cost and ROI (NIRF DCS Placements & Fee Verification Pipeline)
-- Database: carrierpilot_dev

DO $$
BEGIN
  -- 1. Extend cf_placements with intake, lateral entry, amount in words, and validation flags
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'cf_placements' AND column_name = 'intake'
  ) THEN
    ALTER TABLE cf_placements ADD COLUMN intake INTEGER NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'cf_placements' AND column_name = 'lateral_entry'
  ) THEN
    ALTER TABLE cf_placements ADD COLUMN lateral_entry INTEGER NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'cf_placements' AND column_name = 'amount_in_words'
  ) THEN
    ALTER TABLE cf_placements ADD COLUMN amount_in_words VARCHAR(255) NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'cf_placements' AND column_name = 'salary_words_matched'
  ) THEN
    ALTER TABLE cf_placements ADD COLUMN salary_words_matched BOOLEAN DEFAULT TRUE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'cf_placements' AND column_name = 'review_needed'
  ) THEN
    ALTER TABLE cf_placements ADD COLUMN review_needed BOOLEAN DEFAULT FALSE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'cf_placements' AND column_name = 'review_reason'
  ) THEN
    ALTER TABLE cf_placements ADD COLUMN review_reason TEXT NULL;
  END IF;

  -- 2. Index for fast placement retrieval by college, programme level, and batch year
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE tablename = 'cf_placements' AND indexname = 'idx_cf_placements_college_level_batch'
  ) THEN
    CREATE INDEX idx_cf_placements_college_level_batch 
    ON cf_placements (college_id, level, graduating_batch_year);
  END IF;

  -- 3. Create cf_fee_submissions for admin fee upload, extraction, and human review queue
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_name = 'cf_fee_submissions'
  ) THEN
    CREATE TABLE cf_fee_submissions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      college_id UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
      program_id UUID REFERENCES cf_programs(id) ON DELETE SET NULL,
      academic_year VARCHAR(20) NOT NULL,
      source_type VARCHAR(50) NOT NULL,
      source_url TEXT NULL,
      doc_hash VARCHAR(64) NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
      stated_total_inr BIGINT NULL,
      calculated_total_inr BIGINT NULL,
      discrepancy_pct NUMERIC(5,2) NULL,
      components_json JSONB NOT NULL DEFAULT '[]'::jsonb,
      waiver_rules_json JSONB NOT NULL DEFAULT '[]'::jsonb,
      reviewer_id UUID REFERENCES users(id) ON DELETE SET NULL,
      reviewer_notes TEXT NULL,
      reviewed_at TIMESTAMP WITH TIME ZONE NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

    CREATE INDEX idx_cf_fee_submissions_college_status ON cf_fee_submissions (college_id, status);
    CREATE INDEX idx_cf_fee_submissions_status ON cf_fee_submissions (status);
  END IF;

END $$;
