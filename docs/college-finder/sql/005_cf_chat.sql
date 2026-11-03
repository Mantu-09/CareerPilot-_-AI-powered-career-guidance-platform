-- =============================================================================
-- Migration 005: College Advisor Chat Sessions & Messages (Prompt 9)
-- Idempotent DDL for streaming conversational advisor with tool-calling
-- =============================================================================

CREATE TABLE IF NOT EXISTS cf_advisor_conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL DEFAULT 'College Advisor Chat',
    college_slug VARCHAR(200),
    message_count INTEGER NOT NULL DEFAULT 0,
    last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cf_advisor_conversations_user_id 
    ON cf_advisor_conversations(user_id);

CREATE INDEX IF NOT EXISTS idx_cf_advisor_conversations_last_msg 
    ON cf_advisor_conversations(last_message_at DESC);

CREATE TABLE IF NOT EXISTS cf_advisor_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES cf_advisor_conversations(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL,
    content TEXT NOT NULL,
    tool_names TEXT[] DEFAULT ARRAY[]::TEXT[],
    college_cards JSONB,
    comparison_data JSONB,
    sources JSONB,
    follow_up_suggestions TEXT[] DEFAULT ARRAY[]::TEXT[],
    tokens_used INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cf_advisor_messages_conv_id 
    ON cf_advisor_messages(conversation_id, created_at ASC);

DO $$ BEGIN
    ALTER TABLE cf_advisor_messages
    ADD CONSTRAINT chk_cf_advisor_messages_role 
    CHECK (role IN ('user', 'assistant', 'system'));
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;
