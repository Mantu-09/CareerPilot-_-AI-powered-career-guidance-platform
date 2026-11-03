-- ============================================================
-- College Finder Schema — 001_cf_schema.sql
-- Run: psql -d carrierpilot -f 001_cf_schema.sql
-- Idempotent: safe to run multiple times.
-- ============================================================

-- Extensions (may require superuser on some hosts)
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;

-- ──────────────────────────────────────────────
-- 1. cf_sources
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cf_sources (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_name     VARCHAR(255) NOT NULL,
  source_url      TEXT,
  document_type   VARCHAR(100),
  academic_year   VARCHAR(20),
  retrieved_at    TIMESTAMPTZ,
  license_note    TEXT,
  file_checksum   VARCHAR(128),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ──────────────────────────────────────────────
-- 2. cf_import_runs
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cf_import_runs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_type     VARCHAR(30) NOT NULL,
  file_name       VARCHAR(500) NOT NULL,
  status          VARCHAR(20) NOT NULL DEFAULT 'running',
  dry_run         BOOLEAN NOT NULL DEFAULT FALSE,
  rows_read       INTEGER NOT NULL DEFAULT 0,
  inserted        INTEGER NOT NULL DEFAULT 0,
  updated         INTEGER NOT NULL DEFAULT 0,
  skipped         INTEGER NOT NULL DEFAULT 0,
  errors          JSONB,
  started_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DO $$ BEGIN
  ALTER TABLE cf_import_runs ADD CONSTRAINT chk_cf_import_runs_source_type
    CHECK (source_type IN ('aishe','nirf','aicte','csv_fees','csv_placements','csv_cutoffs','csv_programs'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE cf_import_runs ADD CONSTRAINT chk_cf_import_runs_status
    CHECK (status IN ('running','completed','failed'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ──────────────────────────────────────────────
-- 3. cf_colleges
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cf_colleges (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aishe_code                  VARCHAR(50) UNIQUE,
  slug                        VARCHAR(500) NOT NULL UNIQUE,
  name                        VARCHAR(500) NOT NULL,
  name_normalized             VARCHAR(500) NOT NULL,
  state                       VARCHAR(100) NOT NULL,
  district                    VARCHAR(100) NOT NULL,
  city                        VARCHAR(100),
  pincode                     VARCHAR(10),
  latitude                    DECIMAL(10,7),
  longitude                   DECIMAL(10,7),
  year_established            INTEGER,
  institution_category        VARCHAR(30) NOT NULL DEFAULT 'college',
  college_type                VARCHAR(100),
  management                  VARCHAR(100),
  affiliated_university_name  VARCHAR(500),
  affiliated_university_type  VARCHAR(100),
  website_url                 VARCHAR(500),
  streams                     TEXT[] NOT NULL DEFAULT '{}',
  streams_source              VARCHAR(30),
  aicte_id                    VARCHAR(50),
  aicte_approved              BOOLEAN,
  aicte_approval_year         INTEGER,
  ugc_recognised              BOOLEAN,
  latest_nirf_rank            INTEGER,
  latest_nirf_band            VARCHAR(20),
  latest_nirf_year            INTEGER,
  is_nirf_ranked              BOOLEAN NOT NULL DEFAULT FALSE,
  data_completeness_score     SMALLINT NOT NULL DEFAULT 0,
  status                      VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DO $$ BEGIN
  ALTER TABLE cf_colleges ADD CONSTRAINT chk_cf_colleges_institution_category
    CHECK (institution_category IN ('college','university','standalone'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE cf_colleges ADD CONSTRAINT chk_cf_colleges_status
    CHECK (status IN ('active','hidden'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE cf_colleges ADD CONSTRAINT chk_cf_colleges_streams_source
    CHECK (streams_source IS NULL OR streams_source IN ('verified','inferred_from_name'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ──────────────────────────────────────────────
-- 4. cf_programs
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cf_programs (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  college_id        UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
  program_name      VARCHAR(500) NOT NULL,
  degree_level      VARCHAR(20) NOT NULL,
  stream            VARCHAR(50),
  specialization    VARCHAR(300),
  duration_years    DECIMAL(3,1),
  intake            INTEGER,
  entrance_exams    TEXT[] NOT NULL DEFAULT '{}',
  eligibility_text  TEXT,
  source_id         UUID REFERENCES cf_sources(id) ON DELETE SET NULL,
  academic_year     VARCHAR(20),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DO $$ BEGIN
  ALTER TABLE cf_programs ADD CONSTRAINT chk_cf_programs_degree_level
    CHECK (degree_level IN ('diploma','ug','pg','phd'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ──────────────────────────────────────────────
-- 5. cf_rankings
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cf_rankings (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  college_id      UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
  ranking_body    VARCHAR(50) NOT NULL DEFAULT 'NIRF',
  year            INTEGER NOT NULL,
  category        VARCHAR(100) NOT NULL,
  rank            INTEGER,
  rank_band       VARCHAR(50),
  score           DECIMAL(6,2),
  source_id       UUID REFERENCES cf_sources(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_cf_rankings_unique
  ON cf_rankings(college_id, ranking_body, year, category);

-- ──────────────────────────────────────────────
-- 6. cf_fees
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cf_fees (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  college_id        UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
  program_id        UUID REFERENCES cf_programs(id) ON DELETE SET NULL,
  academic_year     VARCHAR(20) NOT NULL,
  fee_type          VARCHAR(30) NOT NULL,
  amount_inr        BIGINT NOT NULL,
  student_category  VARCHAR(20) NOT NULL DEFAULT 'all',
  source_id         UUID NOT NULL REFERENCES cf_sources(id) ON DELETE RESTRICT,
  verified_status   VARCHAR(20) NOT NULL DEFAULT 'unverified',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DO $$ BEGIN
  ALTER TABLE cf_fees ADD CONSTRAINT chk_cf_fees_fee_type
    CHECK (fee_type IN ('tuition','total_course','hostel','other'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE cf_fees ADD CONSTRAINT chk_cf_fees_student_category
    CHECK (student_category IN ('all','general','obc','sc','st','ews'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE cf_fees ADD CONSTRAINT chk_cf_fees_verified_status
    CHECK (verified_status IN ('unverified','verified','disputed'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ──────────────────────────────────────────────
-- 7. cf_placements
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cf_placements (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  college_id           UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
  program_id           UUID REFERENCES cf_programs(id) ON DELETE SET NULL,
  academic_year        VARCHAR(20) NOT NULL,
  median_package_inr   BIGINT,
  average_package_inr  BIGINT,
  highest_package_inr  BIGINT,
  placement_rate_pct   DECIMAL(5,2),
  students_placed      INTEGER,
  students_graduated   INTEGER,
  source_id            UUID NOT NULL REFERENCES cf_sources(id) ON DELETE RESTRICT,
  verified_status      VARCHAR(20) NOT NULL DEFAULT 'unverified',
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DO $$ BEGIN
  ALTER TABLE cf_placements ADD CONSTRAINT chk_cf_placements_verified_status
    CHECK (verified_status IN ('unverified','verified','disputed'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ──────────────────────────────────────────────
-- 8. cf_cutoffs
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cf_cutoffs (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  college_id        UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
  program_id        UUID REFERENCES cf_programs(id) ON DELETE SET NULL,
  program_name_raw  VARCHAR(500) NOT NULL,
  exam              VARCHAR(100) NOT NULL,
  counselling_body  VARCHAR(100),
  year              INTEGER NOT NULL,
  round             VARCHAR(30),
  quota             VARCHAR(50),
  seat_category     VARCHAR(50),
  gender_pool       VARCHAR(30),
  opening_rank      INTEGER,
  closing_rank      INTEGER,
  source_id         UUID NOT NULL REFERENCES cf_sources(id) ON DELETE RESTRICT,
  verified_status   VARCHAR(20) NOT NULL DEFAULT 'unverified',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DO $$ BEGIN
  ALTER TABLE cf_cutoffs ADD CONSTRAINT chk_cf_cutoffs_verified_status
    CHECK (verified_status IN ('unverified','verified','disputed'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ──────────────────────────────────────────────
-- 9. cf_match_candidates
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cf_match_candidates (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  incoming_name         VARCHAR(500) NOT NULL,
  incoming_state        VARCHAR(100),
  incoming_district     VARCHAR(100),
  incoming_source       VARCHAR(50) NOT NULL,
  incoming_payload      JSONB,
  suggested_college_id  UUID REFERENCES cf_colleges(id) ON DELETE SET NULL,
  similarity            DECIMAL(5,4),
  status                VARCHAR(20) NOT NULL DEFAULT 'pending',
  reviewed_by           UUID,
  reviewed_at           TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DO $$ BEGIN
  ALTER TABLE cf_match_candidates ADD CONSTRAINT chk_cf_match_candidates_status
    CHECK (status IN ('pending','approved','rejected'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ──────────────────────────────────────────────
-- 10. cf_user_shortlists
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cf_user_shortlists (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL,
  college_id    UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
  note          TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_cf_user_shortlists_unique
  ON cf_user_shortlists(user_id, college_id);

-- ──────────────────────────────────────────────
-- 11. cf_change_log
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cf_change_log (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type   VARCHAR(50) NOT NULL,
  entity_id     UUID NOT NULL,
  action        VARCHAR(20) NOT NULL,
  old_value     JSONB,
  new_value     JSONB,
  changed_by    UUID,
  changed_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DO $$ BEGIN
  ALTER TABLE cf_change_log ADD CONSTRAINT chk_cf_change_log_action
    CHECK (action IN ('create','update','delete','import','merge'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ──────────────────────────────────────────────
-- Indexes
-- ──────────────────────────────────────────────

-- cf_colleges
CREATE INDEX IF NOT EXISTS idx_cf_colleges_name_trgm ON cf_colleges USING gin (name_normalized gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_cf_colleges_state ON cf_colleges(state);
CREATE INDEX IF NOT EXISTS idx_cf_colleges_district ON cf_colleges(district);
CREATE INDEX IF NOT EXISTS idx_cf_colleges_college_type ON cf_colleges(college_type);
CREATE INDEX IF NOT EXISTS idx_cf_colleges_management ON cf_colleges(management);
CREATE INDEX IF NOT EXISTS idx_cf_colleges_nirf_rank ON cf_colleges(latest_nirf_rank);
CREATE INDEX IF NOT EXISTS idx_cf_colleges_status ON cf_colleges(status);
CREATE INDEX IF NOT EXISTS idx_cf_colleges_institution_category ON cf_colleges(institution_category);
CREATE INDEX IF NOT EXISTS idx_cf_colleges_upper_aishe ON cf_colleges(UPPER(aishe_code));
CREATE INDEX IF NOT EXISTS idx_cf_colleges_streams ON cf_colleges USING gin (streams);

-- cf_programs
CREATE INDEX IF NOT EXISTS idx_cf_programs_college_id ON cf_programs(college_id);
CREATE INDEX IF NOT EXISTS idx_cf_programs_source_id ON cf_programs(source_id);

-- cf_rankings
CREATE INDEX IF NOT EXISTS idx_cf_rankings_college_id ON cf_rankings(college_id);
CREATE INDEX IF NOT EXISTS idx_cf_rankings_source_id ON cf_rankings(source_id);

-- cf_fees
CREATE INDEX IF NOT EXISTS idx_cf_fees_college_id ON cf_fees(college_id);
CREATE INDEX IF NOT EXISTS idx_cf_fees_program_id ON cf_fees(program_id);
CREATE INDEX IF NOT EXISTS idx_cf_fees_source_id ON cf_fees(source_id);
CREATE INDEX IF NOT EXISTS idx_cf_fees_college_year ON cf_fees(college_id, academic_year);

-- cf_placements
CREATE INDEX IF NOT EXISTS idx_cf_placements_college_id ON cf_placements(college_id);
CREATE INDEX IF NOT EXISTS idx_cf_placements_program_id ON cf_placements(program_id);
CREATE INDEX IF NOT EXISTS idx_cf_placements_source_id ON cf_placements(source_id);
CREATE INDEX IF NOT EXISTS idx_cf_placements_college_year ON cf_placements(college_id, academic_year);

-- cf_cutoffs
CREATE INDEX IF NOT EXISTS idx_cf_cutoffs_college_id ON cf_cutoffs(college_id);
CREATE INDEX IF NOT EXISTS idx_cf_cutoffs_program_id ON cf_cutoffs(program_id);
CREATE INDEX IF NOT EXISTS idx_cf_cutoffs_source_id ON cf_cutoffs(source_id);
CREATE INDEX IF NOT EXISTS idx_cf_cutoffs_exam_year_rank ON cf_cutoffs(exam, year, closing_rank);

-- cf_match_candidates
CREATE INDEX IF NOT EXISTS idx_cf_match_candidates_suggested ON cf_match_candidates(suggested_college_id);
CREATE INDEX IF NOT EXISTS idx_cf_match_candidates_status ON cf_match_candidates(status);

-- cf_user_shortlists
CREATE INDEX IF NOT EXISTS idx_cf_user_shortlists_user_id ON cf_user_shortlists(user_id);
CREATE INDEX IF NOT EXISTS idx_cf_user_shortlists_college_id ON cf_user_shortlists(college_id);

-- cf_change_log
CREATE INDEX IF NOT EXISTS idx_cf_change_log_entity ON cf_change_log(entity_type, entity_id);

-- ============================================================
-- Done. All statements are idempotent.
-- ============================================================
