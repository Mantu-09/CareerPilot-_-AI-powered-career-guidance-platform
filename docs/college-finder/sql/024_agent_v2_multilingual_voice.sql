-- Migration 024: Agent v2, Multilingual and Voice Support
-- Additive columns to support claim-level grounding and multi-language sessions in cf_advisor_messages

ALTER TABLE cf_advisor_messages 
  ADD COLUMN IF NOT EXISTS structured_claims JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS grounded_facts JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS language VARCHAR(20) DEFAULT 'en',
  ADD COLUMN IF NOT EXISTS agent_version VARCHAR(20) DEFAULT 'v2';

CREATE INDEX IF NOT EXISTS idx_cf_advisor_messages_agent_version 
  ON cf_advisor_messages(agent_version);
