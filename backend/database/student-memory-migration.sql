-- =====================================================
-- Student Memory System Migration
-- Stores AI-extracted insights about student conversations
-- =====================================================

-- Memory type enum
DO $$ BEGIN
  CREATE TYPE memory_type AS ENUM ('goal', 'score', 'concern', 'decision', 'preference');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Student memories table
CREATE TABLE IF NOT EXISTS student_memories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    memory_text VARCHAR(300) NOT NULL,
    memory_type memory_type NOT NULL DEFAULT 'preference',
    session_id VARCHAR(100),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for fast retrieval (last N memories per user)
CREATE INDEX IF NOT EXISTS idx_student_memories_user_created
    ON student_memories(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_student_memories_user_type
    ON student_memories(user_id, memory_type);

-- Limit to 50 memories per user (cleanup old ones periodically)
-- This is enforced at application level, not DB level
COMMENT ON TABLE student_memories IS 'AI-extracted career-relevant insights from chat conversations. Max 50 per user, enforced by application.';
