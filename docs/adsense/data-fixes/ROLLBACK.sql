-- ============================================================================
-- CareerPilot Production Data Remediation ROLLBACK Script (R3 — 2026-12-01)
-- STATUS: DRAFT REVERSAL SCRIPT — DO NOT EXECUTE WITHOUT OWNER REVIEW
--
-- Restores original column values recorded in adsense_fix_log for fix_batch =
-- '2026-12-01' (where rolled_back_at IS NULL) inside a single transaction,
-- prints affected row counts via RAISE NOTICE, and marks log rows with
-- rolled_back_at = NOW(). Zero row removal, zero table removal, zero truncation.
-- ============================================================================

BEGIN;

DO $$
DECLARE
  rec                     RECORD;
  v_jobs_restored         INTEGER := 0;
  v_papers_active_rest    INTEGER := 0;
  v_papers_lang_rest      INTEGER := 0;
  v_papers_sol_rest       INTEGER := 0;
  v_props_restored        INTEGER := 0;
  v_reviews_restored      INTEGER := 0;
  v_tutors_restored       INTEGER := 0;
  v_logs_marked           INTEGER := 0;
  v_row_count             INTEGER := 0;
BEGIN
  -- Lock un-rolled-back audit entries for batch 2026-12-01
  FOR rec IN
    SELECT log_id, table_name, row_id, column_name, old_value, new_value
    FROM adsense_fix_log
    WHERE fix_batch = '2026-12-01'
      AND rolled_back_at IS NULL
    ORDER BY log_id DESC
    FOR UPDATE
  LOOP
    v_row_count := 0;

    -- 1. Restore jobs.status (safe ENUM literal assignments without hardcoding enum type name)
    IF rec.table_name = 'jobs' AND rec.column_name = 'status' THEN
      IF rec.old_value = 'active' THEN
        UPDATE jobs SET status = 'active' WHERE id = rec.row_id AND status::text = COALESCE(rec.new_value, '');
      ELSIF rec.old_value = 'inactive' THEN
        UPDATE jobs SET status = 'inactive' WHERE id = rec.row_id AND status::text = COALESCE(rec.new_value, '');
      ELSIF rec.old_value = 'closed' THEN
        UPDATE jobs SET status = 'closed' WHERE id = rec.row_id AND status::text = COALESCE(rec.new_value, '');
      ELSIF rec.old_value = 'draft' THEN
        UPDATE jobs SET status = 'draft' WHERE id = rec.row_id AND status::text = COALESCE(rec.new_value, '');
      ELSIF rec.old_value = 'expired' THEN
        UPDATE jobs SET status = 'expired' WHERE id = rec.row_id AND status::text = COALESCE(rec.new_value, '');
      ELSE
        RAISE EXCEPTION 'Unsupported jobs.status old_value "%" for log_id %', rec.old_value, rec.log_id;
      END IF;
      GET DIAGNOSTICS v_row_count = ROW_COUNT;
      v_jobs_restored := v_jobs_restored + v_row_count;

    -- 2. Restore papers.is_active (QA test row or Variant B rows)
    ELSIF rec.table_name = 'papers' AND rec.column_name = 'is_active' THEN
      UPDATE papers
      SET is_active = rec.old_value::boolean
      WHERE id = rec.row_id
        AND is_active = rec.new_value::boolean;
      GET DIAGNOSTICS v_row_count = ROW_COUNT;
      v_papers_active_rest := v_papers_active_rest + v_row_count;

    -- 3. Restore papers.language_en_url (Variant A rows)
    ELSIF rec.table_name = 'papers' AND rec.column_name = 'language_en_url' THEN
      UPDATE papers
      SET language_en_url = rec.old_value
      WHERE id = rec.row_id
        AND language_en_url IS NOT DISTINCT FROM rec.new_value;
      GET DIAGNOSTICS v_row_count = ROW_COUNT;
      v_papers_lang_rest := v_papers_lang_rest + v_row_count;

    -- 4. Restore papers.solution_en_url (Variant A rows)
    ELSIF rec.table_name = 'papers' AND rec.column_name = 'solution_en_url' THEN
      UPDATE papers
      SET solution_en_url = rec.old_value
      WHERE id = rec.row_id
        AND solution_en_url IS NOT DISTINCT FROM rec.new_value;
      GET DIAGNOSTICS v_row_count = ROW_COUNT;
      v_papers_sol_rest := v_papers_sol_rest + v_row_count;

    -- 5. Restore properties.status (safe ENUM literal assignments)
    ELSIF rec.table_name = 'properties' AND rec.column_name = 'status' THEN
      IF rec.old_value = 'active' THEN
        UPDATE properties SET status = 'active' WHERE id = rec.row_id AND status::text = COALESCE(rec.new_value, '');
      ELSIF rec.old_value = 'inactive' THEN
        UPDATE properties SET status = 'inactive' WHERE id = rec.row_id AND status::text = COALESCE(rec.new_value, '');
      ELSIF rec.old_value = 'under_review' THEN
        UPDATE properties SET status = 'under_review' WHERE id = rec.row_id AND status::text = COALESCE(rec.new_value, '');
      ELSIF rec.old_value = 'suspended' THEN
        UPDATE properties SET status = 'suspended' WHERE id = rec.row_id AND status::text = COALESCE(rec.new_value, '');
      ELSIF rec.old_value = 'draft' THEN
        UPDATE properties SET status = 'draft' WHERE id = rec.row_id AND status::text = COALESCE(rec.new_value, '');
      ELSE
        RAISE EXCEPTION 'Unsupported properties.status old_value "%" for log_id %', rec.old_value, rec.log_id;
      END IF;
      GET DIAGNOSTICS v_row_count = ROW_COUNT;
      v_props_restored := v_props_restored + v_row_count;

    -- 6. Restore property_reviews.is_approved
    ELSIF rec.table_name = 'property_reviews' AND rec.column_name = 'is_approved' THEN
      UPDATE property_reviews
      SET is_approved = rec.old_value::boolean
      WHERE id = rec.row_id
        AND is_approved = rec.new_value::boolean;
      GET DIAGNOSTICS v_row_count = ROW_COUNT;
      v_reviews_restored := v_reviews_restored + v_row_count;

    -- 7. Restore home_tutors.is_active
    ELSIF rec.table_name = 'home_tutors' AND rec.column_name = 'is_active' THEN
      UPDATE home_tutors
      SET is_active = rec.old_value::boolean
      WHERE id = rec.row_id
        AND is_active = rec.new_value::boolean;
      GET DIAGNOSTICS v_row_count = ROW_COUNT;
      v_tutors_restored := v_tutors_restored + v_row_count;

    ELSE
      RAISE EXCEPTION 'Unhandled adsense_fix_log entry log_id=% (%.%)', rec.log_id, rec.table_name, rec.column_name;
    END IF;

    IF v_row_count = 1 THEN
      UPDATE adsense_fix_log
      SET rolled_back_at = NOW()
      WHERE log_id = rec.log_id
        AND rolled_back_at IS NULL;
      v_logs_marked := v_logs_marked + 1;
    ELSE
      RAISE WARNING 'Skipped marking rolled_back_at for log_id=% (%.% row_id=%): target row current value no longer matches expected new_value="%"',
        rec.log_id, rec.table_name, rec.column_name, rec.row_id, rec.new_value;
    END IF;
  END LOOP;

  RAISE NOTICE '[ROLLBACK 2026-12-01] jobs.status=%, papers.is_active=%, papers.language_en_url=%, papers.solution_en_url=%, properties.status=%, property_reviews.is_approved=%, home_tutors.is_active=%, total_log_rows_marked=%',
    v_jobs_restored,
    v_papers_active_rest,
    v_papers_lang_rest,
    v_papers_sol_rest,
    v_props_restored,
    v_reviews_restored,
    v_tutors_restored,
    v_logs_marked;
END $$;

COMMIT;
