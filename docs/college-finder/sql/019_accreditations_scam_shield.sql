-- ============================================================================
-- 019_accreditations_scam_shield.sql
-- College Finder — Phase 7: Accreditation and Scam Shield
--
-- Extends cf_accreditations, cf_recognition_lists and adds cf_correction_requests.
-- Idempotent: Uses IF NOT EXISTS, DO $$ BEGIN ... END $$
-- Parameterized / Safe.
-- ============================================================================

-- 1. Ensure indexes on cf_accreditations
CREATE INDEX IF NOT EXISTS idx_cf_accreditations_college_id ON cf_accreditations(college_id);
CREATE INDEX IF NOT EXISTS idx_cf_accreditations_body ON cf_accreditations(body);
CREATE INDEX IF NOT EXISTS idx_cf_accreditations_program_id ON cf_accreditations(program_id);
CREATE INDEX IF NOT EXISTS idx_cf_accreditations_valid_to ON cf_accreditations(valid_to);

-- 2. Ensure indexes on cf_recognition_lists
CREATE INDEX IF NOT EXISTS idx_cf_recog_list_type ON cf_recognition_lists(list_type);
CREATE INDEX IF NOT EXISTS idx_cf_recog_name ON cf_recognition_lists(name_in_list);
CREATE INDEX IF NOT EXISTS idx_cf_recog_matched_college ON cf_recognition_lists(matched_college_id);

-- 3. Create cf_correction_requests table for correction submissions and SLA tracking
CREATE TABLE IF NOT EXISTS cf_correction_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  college_id UUID REFERENCES cf_colleges(id) ON DELETE SET NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id UUID,
  reporter_name VARCHAR(255) NOT NULL,
  reporter_email VARCHAR(255) NOT NULL,
  reporter_role VARCHAR(100) DEFAULT 'student',
  subject VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  evidence_url TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'pending',
  admin_notes TEXT,
  response_sla_hours INTEGER NOT NULL DEFAULT 48,
  sla_due_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ,
  resolved_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cf_corrections_status ON cf_correction_requests(status);
CREATE INDEX IF NOT EXISTS idx_cf_corrections_college ON cf_correction_requests(college_id);
CREATE INDEX IF NOT EXISTS idx_cf_corrections_sla_due ON cf_correction_requests(sla_due_at);
