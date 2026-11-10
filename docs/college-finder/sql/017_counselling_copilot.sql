-- College Finder Phase 5: Counselling Copilot Schema
-- Idempotent DDL for counselling profiles, choice lists, items, round allotments, and alert subscriptions.

CREATE TABLE IF NOT EXISTS cf_counselling_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  counselling_authority VARCHAR(30) NOT NULL, -- 'JoSAA', 'MCC', 'STATE'
  exam_code VARCHAR(50) NOT NULL, -- 'JEE-Main', 'JEE-Advanced', 'NEET-UG'
  category VARCHAR(50) NOT NULL,
  gender VARCHAR(20) NOT NULL,
  home_state VARCHAR(100) NOT NULL,
  is_pwd BOOLEAN NOT NULL DEFAULT FALSE,
  rank INT NOT NULL,
  category_rank INT,
  preference_weights JSONB NOT NULL DEFAULT '{"branch":0.35,"prestige":0.25,"location":0.15,"fees":0.10,"placement":0.15}'::jsonb,
  branch_weights JSONB NOT NULL DEFAULT '{}'::jsonb,
  excluded_states JSONB NOT NULL DEFAULT '[]'::jsonb,
  excluded_branches JSONB NOT NULL DEFAULT '[]'::jsonb,
  min_budget_inr INT,
  max_budget_inr INT,
  dpdp_consent JSONB NOT NULL DEFAULT '{"consented":true,"purpose":"counselling_guidance"}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_cf_counselling_profiles_user_auth_exam
ON cf_counselling_profiles (user_id, counselling_authority, exam_code);

CREATE TABLE IF NOT EXISTS cf_choice_lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  counselling_profile_id UUID REFERENCES cf_counselling_profiles(id) ON DELETE SET NULL,
  title VARCHAR(200) NOT NULL DEFAULT 'My Choice List',
  counselling_authority VARCHAR(30) NOT NULL, -- 'JoSAA', 'MCC'
  exam_code VARCHAR(50) NOT NULL,
  year INT NOT NULL DEFAULT 2026,
  total_choices INT NOT NULL DEFAULT 0,
  simulation_summary JSONB,
  status VARCHAR(30) NOT NULL DEFAULT 'draft', -- 'draft', 'locked', 'submitted'
  version INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cf_choice_lists_user
ON cf_choice_lists (user_id, counselling_authority, exam_code);

CREATE TABLE IF NOT EXISTS cf_choice_list_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  choice_list_id UUID NOT NULL REFERENCES cf_choice_lists(id) ON DELETE CASCADE,
  position INT NOT NULL,
  college_id UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
  college_name VARCHAR(300) NOT NULL,
  institute_code VARCHAR(100),
  program_name VARCHAR(300) NOT NULL,
  program_code VARCHAR(100),
  quota VARCHAR(50) NOT NULL,
  seat_type VARCHAR(50) NOT NULL,
  gender_pool VARCHAR(50) NOT NULL,
  rank_basis VARCHAR(30),
  admission_probability DOUBLE PRECISION NOT NULL DEFAULT 0.0,
  marginal_probability DOUBLE PRECISION NOT NULL DEFAULT 0.0,
  probability_band VARCHAR(30) NOT NULL DEFAULT 'borderline',
  is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
  user_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_cf_choice_list_items_pos
ON cf_choice_list_items (choice_list_id, position);

CREATE INDEX IF NOT EXISTS idx_cf_choice_list_items_college
ON cf_choice_list_items (choice_list_id, college_id);

CREATE TABLE IF NOT EXISTS cf_counselling_allotments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  choice_list_id UUID REFERENCES cf_choice_lists(id) ON DELETE CASCADE,
  round INT NOT NULL,
  allotted_choice_position INT,
  allotted_college_id UUID REFERENCES cf_colleges(id) ON DELETE SET NULL,
  allotted_program_name VARCHAR(300),
  allotted_quota VARCHAR(50),
  allotted_seat_type VARCHAR(50),
  decision_option VARCHAR(30) NOT NULL DEFAULT 'none', -- 'freeze', 'float', 'slide', 'free_exit', 'upgrade', 'none'
  reporting_status VARCHAR(30) NOT NULL DEFAULT 'pending', -- 'pending', 'reported', 'withdrawn'
  fee_paid BOOLEAN NOT NULL DEFAULT FALSE,
  upgrade_probability DOUBLE PRECISION,
  advice_notes JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cf_counselling_allotments_user_round
ON cf_counselling_allotments (user_id, choice_list_id, round);

CREATE TABLE IF NOT EXISTS cf_counselling_alert_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  counselling_event_id UUID REFERENCES cf_counselling_events(id) ON DELETE CASCADE,
  exam_code VARCHAR(50) NOT NULL,
  channel VARCHAR(20) NOT NULL DEFAULT 'email', -- 'email', 'web_push', 'both'
  alert_offset VARCHAR(20) NOT NULL, -- '3_days', '1_day', '3_hours'
  scheduled_for TIMESTAMPTZ NOT NULL,
  is_delivered BOOLEAN NOT NULL DEFAULT FALSE,
  delivered_at TIMESTAMPTZ,
  dpdp_consent BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cf_alert_subs_user_event
ON cf_counselling_alert_subscriptions (user_id, counselling_event_id, alert_offset);

CREATE INDEX IF NOT EXISTS idx_cf_alert_subs_schedule
ON cf_counselling_alert_subscriptions (scheduled_for, is_delivered);
