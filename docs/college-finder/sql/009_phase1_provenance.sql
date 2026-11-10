-- ============================================================
-- 009_phase1_provenance.sql  (Phase 1 – Task 1)
-- Additive provenance columns on all fact-bearing cf_* tables.
-- Idempotent: uses ADD COLUMN IF NOT EXISTS throughout.
-- Run: psql -d carrierpilot_dev -f 009_phase1_provenance.sql
-- ============================================================

-- ── cf_programs ───────────────────────────────────────────────
ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS import_run_id UUID REFERENCES cf_import_runs(id) ON DELETE SET NULL;
ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS retrieved_at  TIMESTAMPTZ;
ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS doc_hash      VARCHAR(64);
ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS source_ref    TEXT;
ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS method        VARCHAR(50);
ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS confidence    DECIMAL(4,3);
ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS valid_from    DATE;
ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS valid_to      DATE;
ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS superseded_by UUID;
ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS verified_status VARCHAR(20) DEFAULT 'unverified';

DO $$ BEGIN
  ALTER TABLE cf_programs ADD CONSTRAINT chk_cf_programs_method
    CHECK (method IN ('official_table','derived_from_allotment','llm_extracted','manual_admin','partner'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ── cf_fees ───────────────────────────────────────────────────
ALTER TABLE cf_fees ADD COLUMN IF NOT EXISTS import_run_id UUID REFERENCES cf_import_runs(id) ON DELETE SET NULL;
ALTER TABLE cf_fees ADD COLUMN IF NOT EXISTS retrieved_at  TIMESTAMPTZ;
ALTER TABLE cf_fees ADD COLUMN IF NOT EXISTS doc_hash      VARCHAR(64);
ALTER TABLE cf_fees ADD COLUMN IF NOT EXISTS source_ref    TEXT;
ALTER TABLE cf_fees ADD COLUMN IF NOT EXISTS method        VARCHAR(50);
ALTER TABLE cf_fees ADD COLUMN IF NOT EXISTS confidence    DECIMAL(4,3);
ALTER TABLE cf_fees ADD COLUMN IF NOT EXISTS valid_from    DATE;
ALTER TABLE cf_fees ADD COLUMN IF NOT EXISTS valid_to      DATE;
ALTER TABLE cf_fees ADD COLUMN IF NOT EXISTS superseded_by UUID;

DO $$ BEGIN
  ALTER TABLE cf_fees ADD CONSTRAINT chk_cf_fees_method
    CHECK (method IN ('official_table','derived_from_allotment','llm_extracted','manual_admin','partner'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ── cf_placements ─────────────────────────────────────────────
ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS import_run_id UUID REFERENCES cf_import_runs(id) ON DELETE SET NULL;
ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS retrieved_at  TIMESTAMPTZ;
ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS doc_hash      VARCHAR(64);
ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS source_ref    TEXT;
ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS method        VARCHAR(50);
ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS confidence    DECIMAL(4,3);
ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS valid_from    DATE;
ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS valid_to      DATE;
ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS superseded_by UUID;

DO $$ BEGIN
  ALTER TABLE cf_placements ADD CONSTRAINT chk_cf_placements_method
    CHECK (method IN ('official_table','derived_from_allotment','llm_extracted','manual_admin','partner'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- New additive columns for cf_placements (Task 3)
ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS level                 VARCHAR(20);
ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS scope                 VARCHAR(20);
ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS graduating_batch_year INTEGER;
ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS graduates             INTEGER;
ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS placed                INTEGER;
ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS median_salary_inr     BIGINT;
ALTER TABLE cf_placements ADD COLUMN IF NOT EXISTS higher_studies        INTEGER;

DO $$ BEGIN
  ALTER TABLE cf_placements ADD CONSTRAINT chk_cf_placements_level
    CHECK (level IN ('UG4','UG3','UG5','PG2','PG_integrated'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE cf_placements ADD CONSTRAINT chk_cf_placements_scope
    CHECK (scope IN ('institution','programme','branch'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ── cf_rankings ───────────────────────────────────────────────
ALTER TABLE cf_rankings ADD COLUMN IF NOT EXISTS import_run_id UUID REFERENCES cf_import_runs(id) ON DELETE SET NULL;
ALTER TABLE cf_rankings ADD COLUMN IF NOT EXISTS retrieved_at  TIMESTAMPTZ;
ALTER TABLE cf_rankings ADD COLUMN IF NOT EXISTS doc_hash      VARCHAR(64);
ALTER TABLE cf_rankings ADD COLUMN IF NOT EXISTS source_ref    TEXT;
ALTER TABLE cf_rankings ADD COLUMN IF NOT EXISTS method        VARCHAR(50);
ALTER TABLE cf_rankings ADD COLUMN IF NOT EXISTS confidence    DECIMAL(4,3);
ALTER TABLE cf_rankings ADD COLUMN IF NOT EXISTS valid_from    DATE;
ALTER TABLE cf_rankings ADD COLUMN IF NOT EXISTS valid_to      DATE;
ALTER TABLE cf_rankings ADD COLUMN IF NOT EXISTS superseded_by UUID;

DO $$ BEGIN
  ALTER TABLE cf_rankings ADD CONSTRAINT chk_cf_rankings_method
    CHECK (method IN ('official_table','derived_from_allotment','llm_extracted','manual_admin','partner'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ── cf_cutoffs ────────────────────────────────────────────────
ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS import_run_id UUID REFERENCES cf_import_runs(id) ON DELETE SET NULL;
ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS retrieved_at  TIMESTAMPTZ;
ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS doc_hash      VARCHAR(64);
ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS source_ref    TEXT;
ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS method        VARCHAR(50);
ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS confidence    DECIMAL(4,3);
ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS valid_from    DATE;
ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS valid_to      DATE;
ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS superseded_by UUID;

DO $$ BEGIN
  ALTER TABLE cf_cutoffs ADD CONSTRAINT chk_cf_cutoffs_method
    CHECK (method IN ('official_table','derived_from_allotment','llm_extracted','manual_admin','partner'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- New additive columns for cf_cutoffs (Task 3)
ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS exam_code      VARCHAR(50);
ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS seat_type      VARCHAR(50);
ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS domicile_rule  VARCHAR(50);
ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS rank_kind      VARCHAR(20);
ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS seats_allotted INTEGER;
ALTER TABLE cf_cutoffs ADD COLUMN IF NOT EXISTS cutoff_method  VARCHAR(50);
-- Note: year, round, quota, gender_pool, opening_rank, closing_rank already exist

-- Natural-key unique index (NULLs handled via COALESCE)
CREATE UNIQUE INDEX IF NOT EXISTS idx_cf_cutoffs_natural_key
  ON cf_cutoffs (
    college_id,
    COALESCE(program_id, '00000000-0000-0000-0000-000000000000'::uuid),
    COALESCE(exam_code, ''),
    COALESCE(year::text, ''),
    COALESCE(round, ''),
    COALESCE(quota, ''),
    COALESCE(seat_type, ''),
    COALESCE(gender_pool, '')
  );

-- ── cf_colleges score columns (Task 6) ───────────────────────
ALTER TABLE cf_colleges ADD COLUMN IF NOT EXISTS score_identity     SMALLINT;
ALTER TABLE cf_colleges ADD COLUMN IF NOT EXISTS score_ranking      SMALLINT;
ALTER TABLE cf_colleges ADD COLUMN IF NOT EXISTS score_fees         SMALLINT;
ALTER TABLE cf_colleges ADD COLUMN IF NOT EXISTS score_placements   SMALLINT;
ALTER TABLE cf_colleges ADD COLUMN IF NOT EXISTS score_cutoffs      SMALLINT;
ALTER TABLE cf_colleges ADD COLUMN IF NOT EXISTS score_accreditation SMALLINT;
ALTER TABLE cf_colleges ADD COLUMN IF NOT EXISTS score_overall_v2   SMALLINT;
