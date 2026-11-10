-- ============================================================
-- 010_phase1_new_tables.sql  (Phase 1 – Task 2)
-- Creates all 7 new cf_* tables with idempotent CREATE TABLE IF NOT EXISTS.
-- Run: psql -d carrierpilot_dev -f 010_phase1_new_tables.sql
-- ============================================================

-- ── cf_institute_codes ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cf_institute_codes (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  college_id      UUID        NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
  scheme          VARCHAR(20) NOT NULL,   -- JOSAA, MCC, AICTE, NAAC, NIRF, AISHE, NMC, UGC
  code            VARCHAR(100) NOT NULL,
  name_in_source  TEXT,
  match_method    VARCHAR(50),
  match_confidence DECIMAL(4,3),
  reviewed_by     TEXT,
  reviewed_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_cf_institute_codes_scheme_code UNIQUE (scheme, code)
);

CREATE INDEX IF NOT EXISTS idx_cf_institute_codes_college_id
  ON cf_institute_codes (college_id);
CREATE INDEX IF NOT EXISTS idx_cf_institute_codes_scheme
  ON cf_institute_codes (scheme);

-- ── cf_program_taxonomy ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS cf_program_taxonomy (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  level            VARCHAR(20) NOT NULL,  -- diploma, UG, PG, doctoral
  degree           VARCHAR(100) NOT NULL,
  discipline       VARCHAR(100),
  branch_canonical VARCHAR(200) NOT NULL,
  aliases          TEXT[]      NOT NULL DEFAULT '{}',
  parent_id        UUID        REFERENCES cf_program_taxonomy(id) ON DELETE SET NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_cf_program_taxonomy_level_branch UNIQUE (level, branch_canonical)
);

CREATE INDEX IF NOT EXISTS idx_cf_program_taxonomy_level
  ON cf_program_taxonomy (level);
CREATE INDEX IF NOT EXISTS idx_cf_program_taxonomy_aliases
  ON cf_program_taxonomy USING GIN (aliases);

DO $$ BEGIN
  ALTER TABLE cf_program_taxonomy ADD CONSTRAINT chk_cf_program_taxonomy_level
    CHECK (level IN ('diploma','UG','PG','doctoral'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ── cf_exams ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cf_exams (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_code       VARCHAR(50) NOT NULL,
  name            TEXT        NOT NULL,
  conducting_body TEXT,
  rank_kind       VARCHAR(30),  -- AIR, CRL, state_rank, percentile, score
  active          BOOLEAN     NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_cf_exams_exam_code UNIQUE (exam_code)
);

DO $$ BEGIN
  ALTER TABLE cf_exams ADD CONSTRAINT chk_cf_exams_rank_kind
    CHECK (rank_kind IN ('AIR','CRL','state_rank','percentile','score'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ── cf_counselling_events ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS cf_counselling_events (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_code  VARCHAR(50) NOT NULL REFERENCES cf_exams(exam_code) ON DELETE CASCADE,
  year       INTEGER     NOT NULL,
  round      VARCHAR(30),
  event_type VARCHAR(30) NOT NULL,  -- registration, choice_filling, allotment, reporting, last_date
  starts_at  TIMESTAMPTZ,
  ends_at    TIMESTAMPTZ,
  source_id  UUID        REFERENCES cf_sources(id) ON DELETE SET NULL,
  url        TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DO $$ BEGIN
  ALTER TABLE cf_counselling_events ADD CONSTRAINT chk_cf_counselling_events_event_type
    CHECK (event_type IN ('registration','choice_filling','allotment','reporting','last_date'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS idx_cf_counselling_events_exam_year
  ON cf_counselling_events (exam_code, year);

-- ── cf_accreditations ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cf_accreditations (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  college_id   UUID        NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
  program_id   UUID        REFERENCES cf_programs(id) ON DELETE SET NULL,
  body         VARCHAR(10) NOT NULL,   -- NAAC, NBA, NMC, DCI, BCI, PCI, COA, INC
  framework    VARCHAR(20),            -- naac_legacy, naac_binary, naac_mbgl, nba
  grade        VARCHAR(10),
  cgpa         DECIMAL(4,2),
  status       VARCHAR(20) NOT NULL DEFAULT 'awaiting',
  mbgl_level   INTEGER,
  cycle        INTEGER,
  valid_from   DATE,
  valid_to     DATE,
  -- provenance (all nullable per O-1)
  source_id       UUID        REFERENCES cf_sources(id) ON DELETE SET NULL,
  import_run_id   UUID        REFERENCES cf_import_runs(id) ON DELETE SET NULL,
  retrieved_at    TIMESTAMPTZ,
  doc_hash        VARCHAR(64),
  source_ref      TEXT,
  method          VARCHAR(50),
  confidence      DECIMAL(4,3),
  verified_status VARCHAR(20) DEFAULT 'unverified',
  superseded_by   UUID,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DO $$ BEGIN
  ALTER TABLE cf_accreditations ADD CONSTRAINT chk_cf_accreditations_body
    CHECK (body IN ('NAAC','NBA','NMC','DCI','BCI','PCI','COA','INC'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE cf_accreditations ADD CONSTRAINT chk_cf_accreditations_status
    CHECK (status IN ('accredited','not_accredited','awaiting'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE cf_accreditations ADD CONSTRAINT chk_cf_accreditations_method
    CHECK (method IN ('official_table','derived_from_allotment','llm_extracted','manual_admin','partner'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS idx_cf_accreditations_college_id
  ON cf_accreditations (college_id);
CREATE INDEX IF NOT EXISTS idx_cf_accreditations_body
  ON cf_accreditations (body);

-- ── cf_fee_components ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cf_fee_components (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  college_id      UUID        NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
  program_id      UUID        REFERENCES cf_programs(id) ON DELETE SET NULL,
  academic_year   VARCHAR(20) NOT NULL,
  component       VARCHAR(30) NOT NULL,  -- tuition, admission_one_time, hostel, mess, exam, caution_deposit, other
  amount_inr      BIGINT      NOT NULL,
  period          VARCHAR(20) NOT NULL,  -- year, semester, one_time
  category_rule   VARCHAR(30) DEFAULT 'general',
  quota           VARCHAR(50),
  -- provenance
  source_id       UUID        REFERENCES cf_sources(id) ON DELETE SET NULL,
  import_run_id   UUID        REFERENCES cf_import_runs(id) ON DELETE SET NULL,
  retrieved_at    TIMESTAMPTZ,
  doc_hash        VARCHAR(64),
  source_ref      TEXT,
  method          VARCHAR(50),
  confidence      DECIMAL(4,3),
  verified_status VARCHAR(20) DEFAULT 'unverified',
  valid_from      DATE,
  valid_to        DATE,
  superseded_by   UUID,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DO $$ BEGIN
  ALTER TABLE cf_fee_components ADD CONSTRAINT chk_cf_fee_components_component
    CHECK (component IN ('tuition','admission_one_time','hostel','mess','exam','caution_deposit','other'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE cf_fee_components ADD CONSTRAINT chk_cf_fee_components_period
    CHECK (period IN ('year','semester','one_time'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE cf_fee_components ADD CONSTRAINT chk_cf_fee_components_category
    CHECK (category_rule IN ('general','sc_st','ews','tfws','nri','management_quota'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE cf_fee_components ADD CONSTRAINT chk_cf_fee_components_method
    CHECK (method IN ('official_table','derived_from_allotment','llm_extracted','manual_admin','partner'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS idx_cf_fee_components_college_id
  ON cf_fee_components (college_id);
CREATE INDEX IF NOT EXISTS idx_cf_fee_components_academic_year
  ON cf_fee_components (academic_year);

-- ── cf_recognition_lists ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS cf_recognition_lists (
  id                 UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  list_type          VARCHAR(30) NOT NULL,   -- fake_university, unapproved_institute, derecognised
  name_in_list       TEXT        NOT NULL,
  state              VARCHAR(100),
  list_source_id     UUID        REFERENCES cf_sources(id) ON DELETE SET NULL,
  listed_on          DATE,
  matched_college_id UUID        REFERENCES cf_colleges(id) ON DELETE SET NULL,
  match_confidence   DECIMAL(4,3),
  -- provenance
  source_id          UUID        REFERENCES cf_sources(id) ON DELETE SET NULL,
  retrieved_at       TIMESTAMPTZ,
  verified_status    VARCHAR(20) DEFAULT 'unverified',
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DO $$ BEGIN
  ALTER TABLE cf_recognition_lists ADD CONSTRAINT chk_cf_recognition_lists_type
    CHECK (list_type IN ('fake_university','unapproved_institute','derecognised'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS idx_cf_recognition_lists_list_type
  ON cf_recognition_lists (list_type);
CREATE INDEX IF NOT EXISTS idx_cf_recognition_lists_matched_college_id
  ON cf_recognition_lists (matched_college_id) WHERE matched_college_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_cf_recognition_lists_name
  ON cf_recognition_lists (list_type, name_in_list);
