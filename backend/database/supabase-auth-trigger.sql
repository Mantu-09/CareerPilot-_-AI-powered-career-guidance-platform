-- ============================================================================
-- CareerPilot — Supabase Auth Trigger
-- ============================================================================
-- For future use if migrating to Supabase Auth.
-- Your current app uses Firebase + custom JWT + Sequelize (public.users).
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT UNIQUE,
  full_name   TEXT,
  avatar_url  TEXT,
  provider    TEXT DEFAULT 'email',
  role        TEXT DEFAULT 'student',
  is_verified BOOLEAN DEFAULT FALSE,
  is_active   BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  _full_name TEXT;
  _avatar_url TEXT;
  _provider TEXT;
BEGIN
  _full_name := TRIM(COALESCE(
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'name',
    CONCAT(COALESCE(NEW.raw_user_meta_data->>'first_name',''),' ',COALESCE(NEW.raw_user_meta_data->>'last_name','')),
    ''
  ));
  _avatar_url := COALESCE(NEW.raw_user_meta_data->>'avatar_url', NEW.raw_user_meta_data->>'picture', NULL);
  _provider := COALESCE(NEW.raw_app_meta_data->>'provider', 'email');

  INSERT INTO public.profiles (id, email, full_name, avatar_url, provider, role, is_verified, is_active, created_at, updated_at)
  VALUES (NEW.id, NEW.email, _full_name, _avatar_url, _provider, 'student',
    CASE WHEN NEW.confirmed_at IS NOT NULL THEN TRUE ELSE FALSE END, TRUE, NOW(), NOW())
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_auth_user();
