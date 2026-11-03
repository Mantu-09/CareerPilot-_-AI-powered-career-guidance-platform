-- ============================================================
-- College Finder AI Advisor Rollback — 003_cf_advisor_rollback.sql
-- Run: psql -d carrierpilot -f 003_cf_advisor_rollback.sql
-- Drops ONLY cf_* objects added in 003_cf_advisor.sql
-- ============================================================

DROP TABLE IF EXISTS cf_ai_usage CASCADE;
DROP TABLE IF EXISTS cf_student_preferences CASCADE;
