-- ============================================================================
-- CareerPilot Production Data Remediation Script (R3 — 2026-12-01)
-- STATUS: OWNER-CONFIRMED FINAL VERSION (GROUPS 1-6, VARIANT A) — RUN BY OWNER ONLY
--
-- EXECUTION TIMING & INVOCATION RULE:
--   Run manually by owner against production Postgres AFTER taking a backup:
--     psql "$PROD_DATABASE_URL" -v ON_ERROR_STOP=1 -f docs/adsense/data-fixes/2026-12-01.sql
--
-- Preconditions:
--   1. Take a fresh production PostgreSQL backup (pg_dump) BEFORE executing.
--   2. Requires PR #14 + PR #20 deployed on https://careerpilot-apii.onrender.com
--      and PR #21 live on https://careerpilot.software (Variant A clears
--      orimi.com PDF URLs to NULL so cards render conducting-body official links).
--   3. Strictly non-destructive: reversible UPDATEs on status/visibility or
--      placeholder PDF URLs inside one transaction. Zero row/table removal.
--   4. Rollback compatibility: logs all changes into adsense_fix_log with
--      fix_batch = '2026-12-01' for 1-to-1 reversal via ROLLBACK.sql.
-- ============================================================================

-- 1. Create persistent audit log table (idempotent)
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

-- Pre-check: print is_nullable for papers.language_en_url & papers.solution_en_url and abort if NOT NULL
DO $$
DECLARE
  v_lang_nullable TEXT;
  v_sol_nullable  TEXT;
BEGIN
  SELECT is_nullable INTO v_lang_nullable
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'papers' AND column_name = 'language_en_url';

  SELECT is_nullable INTO v_sol_nullable
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'papers' AND column_name = 'solution_en_url';

  RAISE NOTICE '[Pre-check] papers.language_en_url is_nullable=%, papers.solution_en_url is_nullable=%',
    COALESCE(v_lang_nullable, '<MISSING>'),
    COALESCE(v_sol_nullable, '<MISSING>');

  IF v_lang_nullable IS DISTINCT FROM 'YES' OR v_sol_nullable IS DISTINCT FROM 'YES' THEN
    RAISE EXCEPTION 'Pre-check FAILED: papers.language_en_url (%) and papers.solution_en_url (%) must both be nullable (YES) before running Variant A.',
      COALESCE(v_lang_nullable, '<MISSING>'),
      COALESCE(v_sol_nullable, '<MISSING>');
  END IF;
END $$;

DO $$
DECLARE
  v_logged  INTEGER := 0;
  v_updated INTEGER := 0;
BEGIN
  -- ==========================================================================
  -- GROUP 1: 6 Incomplete / Broken Jobs -> status = 'draft' (guarded active)
  -- ==========================================================================
  INSERT INTO adsense_fix_log (fix_batch, table_name, row_id, column_name, old_value, new_value, reason)
  SELECT '2026-12-01', 'jobs', j.id, 'status', j.status::text, 'draft', t.reason
  FROM jobs j
  JOIN (
    VALUES
      ('8c6db05e-2266-4506-b36a-0f83d6dc9f7f'::uuid, 'Associate Consultant — missing company name (empty)'), -- [x] OWNER CONFIRMED
      ('be9ae055-2cd8-4907-b4b5-0448a88f0321'::uuid, 'Randstad India — bare-homepage apply_link (https://seeker.dmp.randstad.in/)'), -- [x] OWNER CONFIRMED
      ('45318866-b59b-46bb-9dc9-d0f7e5e2d255'::uuid, 'AI Engineer Internship at Bridge-it — empty description (0 chars)'), -- [x] OWNER CONFIRMED
      ('134ca39d-4c42-432a-a297-e173ff8ab4a9'::uuid, 'Fresher Software Engineer (ZINFI) — empty description (0 chars)'), -- [x] OWNER CONFIRMED
      ('a71a15de-4210-4810-a7ea-651810a45a7d'::uuid, 'IN_Intern_Java Developer_SAP_Advisory_Gurgaon (pwc) — empty description (0 chars)'), -- [x] OWNER CONFIRMED
      ('f065220d-92d1-40bb-9176-fdfbf9ae1d5c'::uuid, 'Graduate Engineer Trainee 87119510 (Jio) — empty description (0 chars)') -- [x] OWNER CONFIRMED
  ) AS t(id, reason) ON t.id = j.id
  WHERE j.status = 'active'
    AND NOT EXISTS (
      SELECT 1 FROM adsense_fix_log l
      WHERE l.fix_batch = '2026-12-01'
        AND l.table_name = 'jobs'
        AND l.row_id = j.id
        AND l.column_name = 'status'
        AND l.rolled_back_at IS NULL
    );
  GET DIAGNOSTICS v_logged = ROW_COUNT;

  UPDATE jobs j
  SET status = 'draft'
  WHERE j.id IN (
    '8c6db05e-2266-4506-b36a-0f83d6dc9f7f'::uuid, -- [x] OWNER CONFIRMED
    'be9ae055-2cd8-4907-b4b5-0448a88f0321'::uuid, -- [x] OWNER CONFIRMED
    '45318866-b59b-46bb-9dc9-d0f7e5e2d255'::uuid, -- [x] OWNER CONFIRMED
    '134ca39d-4c42-432a-a297-e173ff8ab4a9'::uuid, -- [x] OWNER CONFIRMED
    'a71a15de-4210-4810-a7ea-651810a45a7d'::uuid, -- [x] OWNER CONFIRMED
    'f065220d-92d1-40bb-9176-fdfbf9ae1d5c'::uuid -- [x] OWNER CONFIRMED
  )
    AND j.status = 'active';
  GET DIAGNOSTICS v_updated = ROW_COUNT;
  IF v_logged <> v_updated THEN
    RAISE EXCEPTION 'Log/update mismatch on jobs.status: logged %, updated %', v_logged, v_updated;
  END IF;
  RAISE NOTICE '[jobs.status -> draft] logged=%, updated=%', v_logged, v_updated;

  -- ==========================================================================
  -- GROUP 2: QA Test Paper -> is_active = FALSE (guarded is_active = TRUE)
  -- ==========================================================================
  INSERT INTO adsense_fix_log (fix_batch, table_name, row_id, column_name, old_value, new_value, reason)
  SELECT '2026-12-01', 'papers', p.id, 'is_active', p.is_active::text, 'false', t.reason
  FROM papers p
  JOIN (
    VALUES
      ('9823435f-f19c-4faa-b944-159e74725410'::uuid, 'QA Test Chemistry 2024 — QA test row with w3.org sample PDF URL') -- [x] OWNER CONFIRMED
  ) AS t(id, reason) ON t.id = p.id
  WHERE p.is_active = TRUE
    AND NOT EXISTS (
      SELECT 1 FROM adsense_fix_log l
      WHERE l.fix_batch = '2026-12-01'
        AND l.table_name = 'papers'
        AND l.row_id = p.id
        AND l.column_name = 'is_active'
        AND l.rolled_back_at IS NULL
    );
  GET DIAGNOSTICS v_logged = ROW_COUNT;

  UPDATE papers p
  SET is_active = FALSE
  WHERE p.id IN (
    '9823435f-f19c-4faa-b944-159e74725410'::uuid -- [x] OWNER CONFIRMED
  )
    AND p.is_active = TRUE;
  GET DIAGNOSTICS v_updated = ROW_COUNT;
  IF v_logged <> v_updated THEN
    RAISE EXCEPTION 'Log/update mismatch on papers.is_active (QA test): logged %, updated %', v_logged, v_updated;
  END IF;
  RAISE NOTICE '[papers.is_active (QA test) -> FALSE] logged=%, updated=%', v_logged, v_updated;

  -- ==========================================================================
  -- GROUP 3 (VARIANT A CONFIRMED): 9 orimi.com seeded papers ->
  --   Clear language_en_url & solution_en_url to NULL so cards fall back to
  --   official conducting-body source links while keeping rows active.
  -- ==========================================================================
  INSERT INTO adsense_fix_log (fix_batch, table_name, row_id, column_name, old_value, new_value, reason)
  SELECT '2026-12-01', 'papers', p.id, 'language_en_url', p.language_en_url, NULL, t.reason
  FROM papers p
  JOIN (
    VALUES
      ('37e4a56b-9455-493c-8fcd-837bba4e32db'::uuid, 'CBSE Class 12 Chemistry 2024 (Digital) — clear orimi.com placeholder PDF URL'), -- [x] OWNER CONFIRMED
      ('21de23d3-dfb0-4122-a58f-1a2772cb3e54'::uuid, 'CBSE Class 12 Physics 2024 (Digital) — clear orimi.com placeholder PDF URL'), -- [x] OWNER CONFIRMED
      ('94cb3830-3c94-424f-b8c1-54065e7a0780'::uuid, 'CBSE Class 10 Science 2024 (Digital) — clear orimi.com placeholder PDF URL'), -- [x] OWNER CONFIRMED
      ('dd42d803-15a8-4bcc-bdf5-e0c3c7143d8e'::uuid, 'NEET UG 2024 (Digital) — clear orimi.com placeholder PDF URL'), -- [x] OWNER CONFIRMED
      ('70c99413-d24a-4bf0-a010-d87b30d4d6e3'::uuid, 'SSC CGL 2024 Tier-1 (Digital) — clear orimi.com placeholder PDF URL'), -- [x] OWNER CONFIRMED
      ('af37a156-0358-4fdd-ba7c-8036f8a902b8'::uuid, 'AKTU B.Tech CSE Sem 3 2024 (Digital) — clear orimi.com placeholder PDF URL'), -- [x] OWNER CONFIRMED
      ('27ade8c5-d5f8-4e51-ac41-eb27341bcff6'::uuid, 'CBSE Class 12 English 2024 (Digital) — clear orimi.com placeholder PDF URL'), -- [x] OWNER CONFIRMED
      ('3ff0c907-afa5-4c9b-aafb-cc72ba323f17'::uuid, 'CBSE Class 10 Mathematics 2024 (Digital) — clear orimi.com placeholder PDF URL'), -- [x] OWNER CONFIRMED
      ('e7ecca17-e8cf-47f5-a53b-813f09384574'::uuid, 'JEE Main 2024 April Shift-2 (Digital) — clear orimi.com placeholder PDF URL') -- [x] OWNER CONFIRMED
  ) AS t(id, reason) ON t.id = p.id
  WHERE p.language_en_url = 'https://www.orimi.com/pdf-test.pdf'
    AND NOT EXISTS (
      SELECT 1 FROM adsense_fix_log l
      WHERE l.fix_batch = '2026-12-01'
        AND l.table_name = 'papers'
        AND l.row_id = p.id
        AND l.column_name = 'language_en_url'
        AND l.rolled_back_at IS NULL
    );
  GET DIAGNOSTICS v_logged = ROW_COUNT;

  UPDATE papers p
  SET language_en_url = NULL
  WHERE p.id IN (
    '37e4a56b-9455-493c-8fcd-837bba4e32db'::uuid, -- [x] OWNER CONFIRMED
    '21de23d3-dfb0-4122-a58f-1a2772cb3e54'::uuid, -- [x] OWNER CONFIRMED
    '94cb3830-3c94-424f-b8c1-54065e7a0780'::uuid, -- [x] OWNER CONFIRMED
    'dd42d803-15a8-4bcc-bdf5-e0c3c7143d8e'::uuid, -- [x] OWNER CONFIRMED
    '70c99413-d24a-4bf0-a010-d87b30d4d6e3'::uuid, -- [x] OWNER CONFIRMED
    'af37a156-0358-4fdd-ba7c-8036f8a902b8'::uuid, -- [x] OWNER CONFIRMED
    '27ade8c5-d5f8-4e51-ac41-eb27341bcff6'::uuid, -- [x] OWNER CONFIRMED
    '3ff0c907-afa5-4c9b-aafb-cc72ba323f17'::uuid, -- [x] OWNER CONFIRMED
    'e7ecca17-e8cf-47f5-a53b-813f09384574'::uuid -- [x] OWNER CONFIRMED
  )
    AND p.language_en_url = 'https://www.orimi.com/pdf-test.pdf';
  GET DIAGNOSTICS v_updated = ROW_COUNT;
  IF v_logged <> v_updated THEN
    RAISE EXCEPTION 'Log/update mismatch on papers.language_en_url: logged %, updated %', v_logged, v_updated;
  END IF;
  RAISE NOTICE '[papers.language_en_url -> NULL (Variant A)] logged=%, updated=%', v_logged, v_updated;

  INSERT INTO adsense_fix_log (fix_batch, table_name, row_id, column_name, old_value, new_value, reason)
  SELECT '2026-12-01', 'papers', p.id, 'solution_en_url', p.solution_en_url, NULL, t.reason
  FROM papers p
  JOIN (
    VALUES
      ('37e4a56b-9455-493c-8fcd-837bba4e32db'::uuid, 'CBSE Class 12 Chemistry 2024 (Digital) — clear orimi.com placeholder solution URL'), -- [x] OWNER CONFIRMED
      ('21de23d3-dfb0-4122-a58f-1a2772cb3e54'::uuid, 'CBSE Class 12 Physics 2024 (Digital) — clear orimi.com placeholder solution URL'), -- [x] OWNER CONFIRMED
      ('94cb3830-3c94-424f-b8c1-54065e7a0780'::uuid, 'CBSE Class 10 Science 2024 (Digital) — clear orimi.com placeholder solution URL'), -- [x] OWNER CONFIRMED
      ('dd42d803-15a8-4bcc-bdf5-e0c3c7143d8e'::uuid, 'NEET UG 2024 (Digital) — clear orimi.com placeholder solution URL'), -- [x] OWNER CONFIRMED
      ('70c99413-d24a-4bf0-a010-d87b30d4d6e3'::uuid, 'SSC CGL 2024 Tier-1 (Digital) — clear orimi.com placeholder solution URL'), -- [x] OWNER CONFIRMED
      ('af37a156-0358-4fdd-ba7c-8036f8a902b8'::uuid, 'AKTU B.Tech CSE Sem 3 2024 (Digital) — clear orimi.com placeholder solution URL'), -- [x] OWNER CONFIRMED
      ('27ade8c5-d5f8-4e51-ac41-eb27341bcff6'::uuid, 'CBSE Class 12 English 2024 (Digital) — clear orimi.com placeholder solution URL'), -- [x] OWNER CONFIRMED
      ('3ff0c907-afa5-4c9b-aafb-cc72ba323f17'::uuid, 'CBSE Class 10 Mathematics 2024 (Digital) — clear orimi.com placeholder solution URL'), -- [x] OWNER CONFIRMED
      ('e7ecca17-e8cf-47f5-a53b-813f09384574'::uuid, 'JEE Main 2024 April Shift-2 (Digital) — clear orimi.com placeholder solution URL') -- [x] OWNER CONFIRMED
  ) AS t(id, reason) ON t.id = p.id
  WHERE p.solution_en_url = 'https://www.orimi.com/pdf-test.pdf'
    AND NOT EXISTS (
      SELECT 1 FROM adsense_fix_log l
      WHERE l.fix_batch = '2026-12-01'
        AND l.table_name = 'papers'
        AND l.row_id = p.id
        AND l.column_name = 'solution_en_url'
        AND l.rolled_back_at IS NULL
    );
  GET DIAGNOSTICS v_logged = ROW_COUNT;

  UPDATE papers p
  SET solution_en_url = NULL
  WHERE p.id IN (
    '37e4a56b-9455-493c-8fcd-837bba4e32db'::uuid, -- [x] OWNER CONFIRMED
    '21de23d3-dfb0-4122-a58f-1a2772cb3e54'::uuid, -- [x] OWNER CONFIRMED
    '94cb3830-3c94-424f-b8c1-54065e7a0780'::uuid, -- [x] OWNER CONFIRMED
    'dd42d803-15a8-4bcc-bdf5-e0c3c7143d8e'::uuid, -- [x] OWNER CONFIRMED
    '70c99413-d24a-4bf0-a010-d87b30d4d6e3'::uuid, -- [x] OWNER CONFIRMED
    'af37a156-0358-4fdd-ba7c-8036f8a902b8'::uuid, -- [x] OWNER CONFIRMED
    '27ade8c5-d5f8-4e51-ac41-eb27341bcff6'::uuid, -- [x] OWNER CONFIRMED
    '3ff0c907-afa5-4c9b-aafb-cc72ba323f17'::uuid, -- [x] OWNER CONFIRMED
    'e7ecca17-e8cf-47f5-a53b-813f09384574'::uuid -- [x] OWNER CONFIRMED
  )
    AND p.solution_en_url = 'https://www.orimi.com/pdf-test.pdf';
  GET DIAGNOSTICS v_updated = ROW_COUNT;
  IF v_logged <> v_updated THEN
    RAISE EXCEPTION 'Log/update mismatch on papers.solution_en_url: logged %, updated %', v_logged, v_updated;
  END IF;
  RAISE NOTICE '[papers.solution_en_url -> NULL (Variant A)] logged=%, updated=%', v_logged, v_updated;

  -- ==========================================================================
  -- GROUP 4: 2 Demo/Test PG Properties -> status = 'inactive' (guarded active)
  -- ==========================================================================
  INSERT INTO adsense_fix_log (fix_batch, table_name, row_id, column_name, old_value, new_value, reason)
  SELECT '2026-12-01', 'properties', prop.id, 'status', prop.status::text, 'inactive', t.reason
  FROM properties prop
  JOIN (
    VALUES
      ('291aed22-3da5-43f5-8854-4f82f461a0bc'::uuid, 'Lucky Pg2 (Hardaspur, Punjab) — short placeholder title/description'), -- [x] OWNER CONFIRMED
      ('aef36795-7885-4c70-b3e9-fba05fd9df06'::uuid, 'Lucky Pg (Phagwara, Punjab) — short placeholder title/description') -- [x] OWNER CONFIRMED
  ) AS t(id, reason) ON t.id = prop.id
  WHERE prop.status = 'active'
    AND NOT EXISTS (
      SELECT 1 FROM adsense_fix_log l
      WHERE l.fix_batch = '2026-12-01'
        AND l.table_name = 'properties'
        AND l.row_id = prop.id
        AND l.column_name = 'status'
        AND l.rolled_back_at IS NULL
    );
  GET DIAGNOSTICS v_logged = ROW_COUNT;

  UPDATE properties prop
  SET status = 'inactive'
  WHERE prop.id IN (
    '291aed22-3da5-43f5-8854-4f82f461a0bc'::uuid, -- [x] OWNER CONFIRMED
    'aef36795-7885-4c70-b3e9-fba05fd9df06'::uuid -- [x] OWNER CONFIRMED
  )
    AND prop.status = 'active';
  GET DIAGNOSTICS v_updated = ROW_COUNT;
  IF v_logged <> v_updated THEN
    RAISE EXCEPTION 'Log/update mismatch on properties.status: logged %, updated %', v_logged, v_updated;
  END IF;
  RAISE NOTICE '[properties.status -> inactive] logged=%, updated=%', v_logged, v_updated;

  -- ==========================================================================
  -- GROUP 5: 2 Property Reviews on Demo PGs -> is_approved = FALSE (guarded TRUE)
  -- ==========================================================================
  INSERT INTO adsense_fix_log (fix_batch, table_name, row_id, column_name, old_value, new_value, reason)
  SELECT '2026-12-01', 'property_reviews', r.id, 'is_approved', r.is_approved::text, 'false', t.reason
  FROM property_reviews r
  JOIN (
    VALUES
      ('89832a4b-e835-42dd-ab81-0330cd8134b5'::uuid, 'Review attached to test PG Lucky Pg2 (291aed22)'), -- [x] OWNER CONFIRMED
      ('231316ac-0ca8-4116-916f-4d9335fdba82'::uuid, 'Review attached to test PG Lucky Pg2 (291aed22)') -- [x] OWNER CONFIRMED
  ) AS t(id, reason) ON t.id = r.id
  WHERE r.is_approved = TRUE
    AND NOT EXISTS (
      SELECT 1 FROM adsense_fix_log l
      WHERE l.fix_batch = '2026-12-01'
        AND l.table_name = 'property_reviews'
        AND l.row_id = r.id
        AND l.column_name = 'is_approved'
        AND l.rolled_back_at IS NULL
    );
  GET DIAGNOSTICS v_logged = ROW_COUNT;

  UPDATE property_reviews r
  SET is_approved = FALSE
  WHERE r.id IN (
    '89832a4b-e835-42dd-ab81-0330cd8134b5'::uuid, -- [x] OWNER CONFIRMED
    '231316ac-0ca8-4116-916f-4d9335fdba82'::uuid -- [x] OWNER CONFIRMED
  )
    AND r.is_approved = TRUE;
  GET DIAGNOSTICS v_updated = ROW_COUNT;
  IF v_logged <> v_updated THEN
    RAISE EXCEPTION 'Log/update mismatch on property_reviews.is_approved: logged %, updated %', v_logged, v_updated;
  END IF;
  RAISE NOTICE '[property_reviews.is_approved -> FALSE] logged=%, updated=%', v_logged, v_updated;

  -- ==========================================================================
  -- GROUP 6: 1 Test/Gibberish Home Tutor -> is_active = FALSE (guarded TRUE)
  -- ==========================================================================
  INSERT INTO adsense_fix_log (fix_batch, table_name, row_id, column_name, old_value, new_value, reason)
  SELECT '2026-12-01', 'home_tutors', ht.id, 'is_active', ht.is_active::text, 'false', t.reason
  FROM home_tutors ht
  JOIN (
    VALUES
      ('85fb7888-c0df-47e5-b8b7-b78a13f67992'::uuid, 'Home tutor profile containing gibberish test text ("dfghjklk ertyui")') -- [x] OWNER CONFIRMED
  ) AS t(id, reason) ON t.id = ht.id
  WHERE ht.is_active = TRUE
    AND NOT EXISTS (
      SELECT 1 FROM adsense_fix_log l
      WHERE l.fix_batch = '2026-12-01'
        AND l.table_name = 'home_tutors'
        AND l.row_id = ht.id
        AND l.column_name = 'is_active'
        AND l.rolled_back_at IS NULL
    );
  GET DIAGNOSTICS v_logged = ROW_COUNT;

  UPDATE home_tutors ht
  SET is_active = FALSE
  WHERE ht.id IN (
    '85fb7888-c0df-47e5-b8b7-b78a13f67992'::uuid -- [x] OWNER CONFIRMED
  )
    AND ht.is_active = TRUE;
  GET DIAGNOSTICS v_updated = ROW_COUNT;
  IF v_logged <> v_updated THEN
    RAISE EXCEPTION 'Log/update mismatch on home_tutors.is_active: logged %, updated %', v_logged, v_updated;
  END IF;
  RAISE NOTICE '[home_tutors.is_active -> FALSE] logged=%, updated=%', v_logged, v_updated;
END $$;

-- Verification summary inside transaction before commit
SELECT table_name, column_name, new_value, COUNT(*) AS logged_rows
FROM adsense_fix_log
WHERE fix_batch = '2026-12-01'
  AND rolled_back_at IS NULL
GROUP BY table_name, column_name, new_value
ORDER BY table_name, column_name;

COMMIT;
