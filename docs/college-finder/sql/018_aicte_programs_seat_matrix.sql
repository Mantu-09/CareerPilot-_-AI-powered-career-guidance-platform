-- ══════════════════════════════════════════════════════════════════════
-- Phase 6: AICTE Programmes, Intake History & Claim Submissions
-- ══════════════════════════════════════════════════════════════════════

-- 1. Enhance cf_programs with canonical fields, intake comparison & flags
ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS canonical_program_id UUID REFERENCES cf_program_taxonomy(id) ON DELETE SET NULL;
ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS canonical_name VARCHAR(300);
ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS intake_current INTEGER;
ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS intake_previous INTEGER;
ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS affiliating_body VARCHAR(500);
ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'approved';
ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS flags JSONB DEFAULT '{}'::jsonb;
ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS aicte_permanent_id VARCHAR(100);
ALTER TABLE cf_programs ADD COLUMN IF NOT EXISTS aicte_application_id VARCHAR(100);

-- Update check constraint on degree_level to include integrated and fellowship
ALTER TABLE cf_programs DROP CONSTRAINT IF EXISTS chk_cf_programs_degree_level;
ALTER TABLE cf_programs ADD CONSTRAINT chk_cf_programs_degree_level 
  CHECK (LOWER(degree_level) IN ('diploma', 'ug', 'pg', 'phd', 'integrated', 'fellowship'));

CREATE INDEX IF NOT EXISTS idx_cf_programs_canonical ON cf_programs(canonical_program_id);
CREATE INDEX IF NOT EXISTS idx_cf_programs_status ON cf_programs(status);
CREATE INDEX IF NOT EXISTS idx_cf_programs_aicte_perm_id ON cf_programs(aicte_permanent_id);

-- 2. Create cf_program_intake_history for seat trend and shrinkage tracking
CREATE TABLE IF NOT EXISTS cf_program_intake_history (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    program_id          UUID NOT NULL REFERENCES cf_programs(id) ON DELETE CASCADE,
    college_id          UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
    academic_year       VARCHAR(20) NOT NULL,
    intake              INTEGER NOT NULL,
    intake_previous     INTEGER,
    status              VARCHAR(50) NOT NULL DEFAULT 'approved',
    flags               JSONB DEFAULT '{}'::jsonb,
    source_id           UUID REFERENCES cf_sources(id) ON DELETE SET NULL,
    doc_hash            VARCHAR(64),
    method              VARCHAR(50) DEFAULT 'aicte_eoa',
    verified_status     VARCHAR(30) DEFAULT 'unverified',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_cf_intake_hist_prog_year ON cf_program_intake_history(program_id, academic_year);
CREATE INDEX IF NOT EXISTS idx_cf_intake_hist_college ON cf_program_intake_history(college_id);

-- 3. Create cf_college_claims for Claim-Your-College submissions
CREATE TABLE IF NOT EXISTS cf_college_claims (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    college_id              UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
    submitter_name          VARCHAR(200) NOT NULL,
    submitter_email         VARCHAR(200) NOT NULL,
    submitter_designation   VARCHAR(200) NOT NULL,
    submitter_phone         VARCHAR(50),
    official_domain         VARCHAR(200) NOT NULL,
    eoa_document_url        VARCHAR(1000) NOT NULL,
    eoa_doc_hash            VARCHAR(64) NOT NULL,
    academic_year           VARCHAR(20) NOT NULL,
    extracted_data          JSONB,
    verification_status     VARCHAR(30) NOT NULL DEFAULT 'pending',
    verified_by             UUID REFERENCES users(id) ON DELETE SET NULL,
    verified_at             TIMESTAMPTZ,
    rejection_reason        TEXT,
    provenance_label        VARCHAR(150) NOT NULL DEFAULT 'institute-submitted, matched to AICTE letter',
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cf_claims_college ON cf_college_claims(college_id);
CREATE INDEX IF NOT EXISTS idx_cf_claims_status ON cf_college_claims(verification_status);
CREATE INDEX IF NOT EXISTS idx_cf_claims_domain ON cf_college_claims(official_domain);
