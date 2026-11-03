-- =============================================================================
-- Migration 005 Rollback: College Advisor Chat Sessions & Messages (Prompt 9)
-- =============================================================================

DROP TABLE IF EXISTS cf_advisor_messages CASCADE;
DROP TABLE IF EXISTS cf_advisor_conversations CASCADE;
