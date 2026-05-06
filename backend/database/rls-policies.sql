-- ============================================================================
-- CareerPilot — Row Level Security (RLS) Policies
-- ============================================================================
-- Run in Supabase SQL Editor AFTER verifying your tables exist.
-- These policies apply to the Supabase connection (PostgREST / Dashboard).
-- Your Sequelize backend connects as the DB_USER (usually 'postgres') which
-- bypasses RLS, so these policies primarily affect:
--   1. Supabase Dashboard visibility
--   2. Direct Supabase client SDK access (if you add it later)
--   3. PostgREST API access
-- ============================================================================

-- ─── Enable RLS on public.users ──────────────────────────────────────────────
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Drop existing policies (idempotent re-runs)
DROP POLICY IF EXISTS "Service role full access on users" ON public.users;
DROP POLICY IF EXISTS "Users can view own data" ON public.users;
DROP POLICY IF EXISTS "Users can update own data" ON public.users;
DROP POLICY IF EXISTS "Anon can view basic user info" ON public.users;

-- Service role (admin) can do everything
CREATE POLICY "Service role full access on users"
  ON public.users FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Authenticated users can read their own row
CREATE POLICY "Users can view own data"
  ON public.users FOR SELECT
  TO authenticated
  USING (auth.uid()::text = id::text);

-- Authenticated users can update their own row
CREATE POLICY "Users can update own data"
  ON public.users FOR UPDATE
  TO authenticated
  USING (auth.uid()::text = id::text)
  WITH CHECK (auth.uid()::text = id::text);

-- Public/anon can read basic fields (for profile pages)
-- Note: This allows SELECT but Supabase views will still show all columns.
-- Use PostgREST column selection to limit exposed fields.
CREATE POLICY "Anon can view basic user info"
  ON public.users FOR SELECT
  TO anon
  USING (true);

-- ─── Enable RLS on public.user_profiles ──────────────────────────────────────
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role full access on profiles" ON public.user_profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON public.user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.user_profiles;
DROP POLICY IF EXISTS "Anon can view basic profiles" ON public.user_profiles;

CREATE POLICY "Service role full access on profiles"
  ON public.user_profiles FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can view own profile"
  ON public.user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can update own profile"
  ON public.user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid()::text = user_id::text)
  WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Anon can view basic profiles"
  ON public.user_profiles FOR SELECT
  TO anon
  USING (true);

-- ─── IMPORTANT: Allow postgres role to bypass RLS ────────────────────────────
-- Your Sequelize backend connects as 'postgres' which already bypasses RLS.
-- But if you use a custom DB_USER, grant bypass:
-- ALTER ROLE your_db_user BYPASSRLS;

-- ─── Verify policies ────────────────────────────────────────────────────────
SELECT tablename, policyname, permissive, roles, cmd
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('users', 'user_profiles')
ORDER BY tablename, policyname;
