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

-- Note: Authenticated users read strictly their own row; anonymous access disabled
-- for privacy & DPDP alignment.

DROP POLICY IF EXISTS "Anon can view basic user info" ON public.users;
DROP POLICY IF EXISTS "Anon can view basic profiles" ON public.user_profiles;

REVOKE ALL ON public.users FROM anon;
REVOKE ALL ON public.user_profiles FROM anon;
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.views
    WHERE table_schema = 'public' AND table_name = 'student_profile_completion'
  ) THEN
    REVOKE ALL ON public.student_profile_completion FROM anon;
  END IF;
END $$;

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
