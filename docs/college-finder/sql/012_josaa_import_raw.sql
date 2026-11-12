-- Migration 012: JoSAA Import Raw Files Archive
-- Phase 2 Task 1: Store every raw input file with SHA-256 before parsing
-- Additive only (Override O-1). Idempotent (Override O-9).

CREATE TABLE IF NOT EXISTS cf_import_raw_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  import_run_id UUID REFERENCES cf_import_runs(id) ON DELETE CASCADE,
  source_id UUID REFERENCES cf_sources(id) ON DELETE SET NULL,
  file_path TEXT NOT NULL,
  sha256 VARCHAR(64) NOT NULL,
  year INTEGER NOT NULL,
  round INTEGER,
  file_format VARCHAR(20),
  byte_size BIGINT,
  archived_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  parsed_at TIMESTAMPTZ,
  row_count INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cf_import_raw_files_import_run_id ON cf_import_raw_files(import_run_id);
CREATE INDEX IF NOT EXISTS idx_cf_import_raw_files_sha256 ON cf_import_raw_files(sha256);
CREATE INDEX IF NOT EXISTS idx_cf_import_raw_files_year_round ON cf_import_raw_files(year, round);

-- Phase 2 Task 2: Preparatory rank flag
ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS is_preparatory BOOLEAN DEFAULT false;
CREATE INDEX IF NOT EXISTS idx_cf_cutoffs_is_preparatory ON cf_cutoffs(is_preparatory) WHERE is_preparatory = true;
