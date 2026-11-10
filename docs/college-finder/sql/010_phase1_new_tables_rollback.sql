-- ============================================================
-- 010_phase1_new_tables_rollback.sql
-- Drops ONLY the 7 new Phase 1 tables (never touches existing cf_* tables).
-- ============================================================

DROP TABLE IF EXISTS cf_recognition_lists   CASCADE;
DROP TABLE IF EXISTS cf_fee_components      CASCADE;
DROP TABLE IF EXISTS cf_accreditations      CASCADE;
DROP TABLE IF EXISTS cf_counselling_events  CASCADE;
DROP TABLE IF EXISTS cf_exams               CASCADE;
DROP TABLE IF EXISTS cf_program_taxonomy    CASCADE;
DROP TABLE IF EXISTS cf_institute_codes     CASCADE;
