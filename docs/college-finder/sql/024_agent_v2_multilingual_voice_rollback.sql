-- Rollback 024: Agent v2, Multilingual and Voice Support
-- Drops additive columns from cf_advisor_messages safely

DROP INDEX IF EXISTS idx_cf_advisor_messages_agent_version;

ALTER TABLE cf_advisor_messages 
  DROP COLUMN IF EXISTS structured_claims,
  DROP COLUMN IF EXISTS grounded_facts,
  DROP COLUMN IF EXISTS language,
  DROP COLUMN IF EXISTS agent_version;
