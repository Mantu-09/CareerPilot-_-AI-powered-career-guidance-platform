-- Rollback for Migration 023: Phase 11 Actionability and Verified Voices
-- Database: carrierpilot_dev

DROP TABLE IF EXISTS cf_application_deadlines CASCADE;
DROP TABLE IF EXISTS cf_student_insights CASCADE;
DROP TABLE IF EXISTS cf_campus_infrastructure CASCADE;
DROP TABLE IF EXISTS cf_official_links CASCADE;
