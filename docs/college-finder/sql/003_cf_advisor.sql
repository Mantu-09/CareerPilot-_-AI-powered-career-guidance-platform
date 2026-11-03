-- ============================================================
-- College Finder AI Advisor — 003_cf_advisor.sql
-- Run: psql -d carrierpilot -f 003_cf_advisor.sql
-- Idempotent: safe to run multiple times.
-- ============================================================

-- ──────────────────────────────────────────────
-- 1. cf_student_preferences
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cf_student_preferences (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL UNIQUE,
  stream            VARCHAR(100),
  course            VARCHAR(150),
  entrance_exam     VARCHAR(100),
  exam_score        DECIMAL(10, 2),
  exam_percentile   DECIMAL(6, 3),
  exam_rank         INTEGER,
  category          VARCHAR(20) NOT NULL DEFAULT 'general',
  home_state        VARCHAR(100),
  preferred_states  TEXT[],
  max_budget_inr    BIGINT,
  hostel_needed     BOOLEAN NOT NULL DEFAULT FALSE,
  priority_weights  JSONB,
  career_goals      VARCHAR(500),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_cf_student_preferences_user_id
  ON cf_student_preferences(user_id);

DO $$ BEGIN
  ALTER TABLE cf_student_preferences ADD CONSTRAINT chk_cf_student_preferences_category
    CHECK (category IN ('general','obc','sc','st','ews'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ──────────────────────────────────────────────
-- 2. cf_ai_usage
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cf_ai_usage (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID,
  endpoint          VARCHAR(100) NOT NULL,
  prompt_tokens     INTEGER NOT NULL DEFAULT 0,
  completion_tokens INTEGER NOT NULL DEFAULT 0,
  total_tokens      INTEGER NOT NULL DEFAULT 0,
  latency_ms        INTEGER NOT NULL DEFAULT 0,
  ai_mode           VARCHAR(30) NOT NULL DEFAULT 'fallback',
  status            VARCHAR(30) NOT NULL DEFAULT 'success',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cf_ai_usage_user_id
  ON cf_ai_usage(user_id);

CREATE INDEX IF NOT EXISTS idx_cf_ai_usage_created_at
  ON cf_ai_usage(created_at);

CREATE INDEX IF NOT EXISTS idx_cf_ai_usage_endpoint
  ON cf_ai_usage(endpoint);

DO $$ BEGIN
  ALTER TABLE cf_ai_usage ADD CONSTRAINT chk_cf_ai_usage_ai_mode
    CHECK (ai_mode IN ('gemini','groq','fallback'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE cf_ai_usage ADD CONSTRAINT chk_cf_ai_usage_status
    CHECK (status IN ('success','hallucination_fallback','error','rate_limited'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
