-- =============================================================================
-- Migration: Push Subscriptions Table
-- Run this once against your Supabase/PostgreSQL database.
-- =============================================================================

CREATE TABLE IF NOT EXISTS push_subscriptions (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subscription JSONB       NOT NULL,
  created_at   TIMESTAMP   NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMP   NOT NULL DEFAULT NOW(),

  -- One subscription per (user, endpoint) — prevents duplicates on re-subscribe
  UNIQUE (user_id, (subscription->>'endpoint'))
);

-- Index for fast per-user lookup (cron job fan-out)
CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user_id
  ON push_subscriptions (user_id);

-- Index for fast endpoint-based deletion (stale subscription cleanup)
CREATE INDEX IF NOT EXISTS idx_push_subscriptions_endpoint
  ON push_subscriptions ((subscription->>'endpoint'));

-- Auto-update updated_at on upsert
CREATE OR REPLACE FUNCTION update_push_subscriptions_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS push_subscriptions_updated_at ON push_subscriptions;
CREATE TRIGGER push_subscriptions_updated_at
  BEFORE UPDATE ON push_subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_push_subscriptions_updated_at();

COMMENT ON TABLE push_subscriptions IS
  'Stores Web Push subscriptions for PWA push notifications. '
  'One row per (user, browser endpoint). Stale subscriptions (410 Gone) are auto-deleted by the push service.';
