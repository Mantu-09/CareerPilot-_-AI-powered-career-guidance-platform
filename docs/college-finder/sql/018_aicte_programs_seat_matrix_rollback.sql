-- ══════════════════════════════════════════════════════════════════════
-- Rollback for Phase 6 Migration (018_aicte_programs_seat_matrix)
-- ══════════════════════════════════════════════════════════════════════

DROP TABLE IF EXISTS cf_college_claims CASCADE;
DROP TABLE IF EXISTS cf_program_intake_history CASCADE;

ALTER TABLE cf_programs DROP COLUMN IF EXISTS canonical_program_id;
ALTER TABLE cf_programs DROP COLUMN IF EXISTS canonical_name;
ALTER TABLE cf_programs DROP COLUMN IF EXISTS intake_current;
ALTER TABLE cf_programs DROP COLUMN IF EXISTS intake_previous;
ALTER TABLE cf_programs DROP COLUMN IF EXISTS affiliating_body;
ALTER TABLE cf_programs DROP COLUMN IF EXISTS status;
ALTER TABLE cf_programs DROP COLUMN IF EXISTS flags;
ALTER TABLE cf_programs DROP COLUMN IF EXISTS aicte_permanent_id;
ALTER TABLE cf_programs DROP COLUMN IF EXISTS aicte_application_id;
