-- ============================================================================
-- 019_accreditations_scam_shield_rollback.sql
-- Rollback for Phase 7: Accreditation and Scam Shield
-- ============================================================================

DROP TABLE IF EXISTS cf_correction_requests CASCADE;
DROP INDEX IF EXISTS idx_cf_recog_matched_college;
DROP INDEX IF EXISTS idx_cf_recog_name;
DROP INDEX IF EXISTS idx_cf_recog_list_type;
DROP INDEX IF EXISTS idx_cf_accreditations_valid_to;
DROP INDEX IF EXISTS idx_cf_accreditations_program_id;
DROP INDEX IF EXISTS idx_cf_accreditations_body;
DROP INDEX IF EXISTS idx_cf_accreditations_college_id;
