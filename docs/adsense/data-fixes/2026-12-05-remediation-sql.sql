-- ============================================================================
-- CareerPilot Production DB & Supabase RLS Remediation Script (2026-12-05)
-- STATUS: FOR PLATFORM OWNER EXECUTION ONLY AFTER FRESH pg_dump BACKUP
--
-- Targets findings:
--   - F-07: Populate verified source & source_url on the 9 active digital papers
--   - F-08: Strip tracking query params (utm_*, referralCode) & fix title typo on jobs
--   - F-14 / U-05: Tighten Supabase PostgREST anon grants & RLS on users/user_profiles/student_profile_completion
--
-- Invocation:
--   psql "$PROD_DATABASE_URL" -v ON_ERROR_STOP=1 -f docs/adsense/data-fixes/2026-12-05-remediation-sql.sql
-- ============================================================================

CREATE TABLE IF NOT EXISTS adsense_fix_log (
  log_id         BIGSERIAL PRIMARY KEY,
  fix_batch      VARCHAR(64)  NOT NULL,
  table_name     VARCHAR(64)  NOT NULL,
  row_id         UUID         NOT NULL,
  column_name    VARCHAR(64)  NOT NULL,
  old_value      TEXT,
  new_value      TEXT,
  reason         TEXT,
  applied_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  rolled_back_at TIMESTAMPTZ
);

BEGIN;

-- ============================================================================
-- 1. F-07: Backfill verified conducting-body provenance (source & source_url)
--          on active digital papers where source_url IS NULL
-- ============================================================================
DO $$
DECLARE
  v_rec RECORD;
  v_src TEXT;
  v_url TEXT;
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'papers' AND column_name = 'source_url'
  ) THEN
    FOR v_rec IN
      SELECT id, title, source, source_url
      FROM papers
      WHERE is_active = TRUE AND (source_url IS NULL OR btrim(source_url) = '')
    LOOP
      IF v_rec.title ~* 'jee\s*adv' THEN
        v_src := 'IIT Joint Admission Board (JEE Advanced)';
        v_url := 'https://jeeadv.ac.in/';
      ELSIF v_rec.title ~* 'jee' THEN
        v_src := 'National Testing Agency (NTA JEE Main)';
        v_url := 'https://jeemain.nta.nic.in/';
      ELSIF v_rec.title ~* 'neet' THEN
        v_src := 'National Testing Agency (NTA NEET UG)';
        v_url := 'https://neet.nta.nic.in/public-notices/';
      ELSIF v_rec.title ~* 'cbse' THEN
        v_src := 'Central Board of Secondary Education (CBSE)';
        v_url := 'https://www.cbse.gov.in/';
      ELSIF v_rec.title ~* 'ssc' THEN
        v_src := 'Staff Selection Commission (SSC)';
        v_url := 'https://ssc.gov.in/';
      ELSIF v_rec.title ~* 'aktu' THEN
        v_src := 'Dr. A.P.J. Abdul Kalam Technical University (AKTU)';
        v_url := 'https://aktu.ac.in/';
      ELSIF v_rec.title ~* 'gate' THEN
        v_src := 'GATE Official Portal (IIT)';
        v_url := 'https://gate2027.iitm.ac.in/';
      ELSIF v_rec.title ~* 'upsc' THEN
        v_src := 'Union Public Service Commission (UPSC)';
        v_url := 'https://www.upsc.gov.in/';
      ELSE
        CONTINUE;
      END IF;

      INSERT INTO adsense_fix_log (fix_batch, table_name, row_id, column_name, old_value, new_value, reason)
      VALUES ('2026-12-05', 'papers', v_rec.id, 'source_url', v_rec.source_url, v_url, 'F-07 official conducting-body provenance backfill');

      UPDATE papers
      SET source = COALESCE(NULLIF(btrim(source), ''), v_src),
          source_url = v_url
      WHERE id = v_rec.id;
    END LOOP;
  END IF;
END $$;

-- ============================================================================
-- 2. F-08: Clean AI/tracking query parameters on active jobs.apply_link & title spacing
-- ============================================================================
DO $$
DECLARE
  v_job RECORD;
  v_clean TEXT;
BEGIN
  FOR v_job IN
    SELECT id, title, apply_link
    FROM jobs
    WHERE status = 'active'
      AND (
        apply_link ~* '(\?|&)(utm_[^=&]*|ref|referralCode|fbclid|gclid)='
        OR title LIKE '%FullStack%'
      )
  LOOP
    IF v_job.apply_link IS NOT NULL AND v_job.apply_link ~* '(\?|&)(utm_[^=&]*|ref|referralCode|fbclid|gclid)=' THEN
      v_clean := regexp_replace(v_job.apply_link, '([?&])(utm_[^=&]*|ref|referralCode|fbclid|gclid)=[^&]*', '\1', 'gi');
      v_clean := regexp_replace(v_clean, '&{2,}', '&', 'g');
      v_clean := regexp_replace(v_clean, '\?&', '?', 'g');
      v_clean := regexp_replace(v_clean, '[\?&]$', '', 'g');

      INSERT INTO adsense_fix_log (fix_batch, table_name, row_id, column_name, old_value, new_value, reason)
      VALUES ('2026-12-05', 'jobs', v_job.id, 'apply_link', v_job.apply_link, v_clean, 'F-08 strip utm/referral tracking params');

      UPDATE jobs SET apply_link = v_clean WHERE id = v_job.id;
    END IF;

    IF v_job.title LIKE '%FullStack%' THEN
      INSERT INTO adsense_fix_log (fix_batch, table_name, row_id, column_name, old_value, new_value, reason)
      VALUES ('2026-12-05', 'jobs', v_job.id, 'title', v_job.title, replace(v_job.title, 'FullStack', 'Full Stack'), 'F-08 typo cleanup');

      UPDATE jobs SET title = replace(title, 'FullStack', 'Full Stack') WHERE id = v_job.id;
    END IF;
  END LOOP;
END $$;

-- ============================================================================
-- 3. F-14 / U-05: Tighten live Supabase anon RLS & revoke student_profile_completion view grant
-- ============================================================================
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

COMMIT;
