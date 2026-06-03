-- ============================================================
-- Shared Roadmaps Migration
-- CareerPilot — public shareable career roadmap links
-- Run: paste into Supabase SQL editor and execute
-- ============================================================

CREATE TABLE IF NOT EXISTS shared_roadmaps (
  id           VARCHAR(12)   PRIMARY KEY,                          -- short random ID e.g. "xK9mP2qR4nLz"
  user_id      UUID          REFERENCES users(id) ON DELETE SET NULL,
  title        VARCHAR(300)  NOT NULL,
  roadmap_data JSONB         NOT NULL,                             -- { title, steps, exam_date?, weeks? }
  view_count   INTEGER       DEFAULT 0,
  created_at   TIMESTAMP     DEFAULT NOW(),
  expires_at   TIMESTAMP     DEFAULT NOW() + INTERVAL '90 days'
);

CREATE INDEX IF NOT EXISTS idx_shared_roadmaps_user    ON shared_roadmaps(user_id);
CREATE INDEX IF NOT EXISTS idx_shared_roadmaps_expires ON shared_roadmaps(expires_at);

-- Optional: RLS — service role can do everything; no user-level row security needed
-- (public read is enforced at the application layer via expires_at check)
ALTER TABLE shared_roadmaps ENABLE ROW LEVEL SECURITY;

-- Guarded with DO block so re-running this migration is safe (no duplicate_object error)
DO $$ BEGIN
  CREATE POLICY "service_role_bypass_shared_roadmaps"
    ON shared_roadmaps
    USING (auth.role() = 'service_role');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
