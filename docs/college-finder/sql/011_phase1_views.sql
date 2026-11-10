-- ============================================================
-- 011_phase1_views.sql  (Phase 1 – Task 5)
-- Creates cf_data_freshness view for per-college, per-domain staleness.
-- Uses CREATE OR REPLACE VIEW — idempotent.
-- ============================================================

CREATE OR REPLACE VIEW cf_data_freshness AS

SELECT
  c.id   AS college_id,
  c.name AS college_name,
  'cutoffs'::TEXT AS domain,
  MAX(cut.retrieved_at) AS latest_retrieved_at,
  CASE
    WHEN MAX(cut.retrieved_at) IS NULL                                THEN 'missing'
    WHEN MAX(cut.retrieved_at) > NOW() - INTERVAL '12 months'        THEN 'fresh'
    WHEN MAX(cut.retrieved_at) > NOW() - INTERVAL '24 months'        THEN 'ageing'
    ELSE 'stale'
  END AS staleness_band,
  COUNT(cut.id)::INT AS row_count
FROM cf_colleges c
LEFT JOIN cf_cutoffs cut ON cut.college_id = c.id
GROUP BY c.id, c.name

UNION ALL

SELECT
  c.id   AS college_id,
  c.name AS college_name,
  'fees'::TEXT AS domain,
  MAX(f.retrieved_at) AS latest_retrieved_at,
  CASE
    WHEN MAX(f.retrieved_at) IS NULL                                  THEN 'missing'
    WHEN MAX(f.retrieved_at) > NOW() - INTERVAL '12 months'          THEN 'fresh'
    WHEN MAX(f.retrieved_at) > NOW() - INTERVAL '24 months'          THEN 'ageing'
    ELSE 'stale'
  END AS staleness_band,
  COUNT(f.id)::INT AS row_count
FROM cf_colleges c
LEFT JOIN cf_fees f ON f.college_id = c.id
GROUP BY c.id, c.name

UNION ALL

SELECT
  c.id   AS college_id,
  c.name AS college_name,
  'placements'::TEXT AS domain,
  MAX(p.retrieved_at) AS latest_retrieved_at,
  CASE
    WHEN MAX(p.retrieved_at) IS NULL                                  THEN 'missing'
    WHEN MAX(p.retrieved_at) > NOW() - INTERVAL '12 months'          THEN 'fresh'
    WHEN MAX(p.retrieved_at) > NOW() - INTERVAL '24 months'          THEN 'ageing'
    ELSE 'stale'
  END AS staleness_band,
  COUNT(p.id)::INT AS row_count
FROM cf_colleges c
LEFT JOIN cf_placements p ON p.college_id = c.id
GROUP BY c.id, c.name

UNION ALL

SELECT
  c.id   AS college_id,
  c.name AS college_name,
  'accreditation'::TEXT AS domain,
  MAX(a.retrieved_at) AS latest_retrieved_at,
  CASE
    WHEN MAX(a.retrieved_at) IS NULL                                  THEN 'missing'
    WHEN MAX(a.retrieved_at) > NOW() - INTERVAL '12 months'          THEN 'fresh'
    WHEN MAX(a.retrieved_at) > NOW() - INTERVAL '24 months'          THEN 'ageing'
    ELSE 'stale'
  END AS staleness_band,
  COUNT(a.id)::INT AS row_count
FROM cf_colleges c
LEFT JOIN cf_accreditations a ON a.college_id = c.id
GROUP BY c.id, c.name

UNION ALL

SELECT
  c.id   AS college_id,
  c.name AS college_name,
  'programmes'::TEXT AS domain,
  MAX(pr.retrieved_at) AS latest_retrieved_at,
  CASE
    WHEN MAX(pr.retrieved_at) IS NULL                                 THEN 'missing'
    WHEN MAX(pr.retrieved_at) > NOW() - INTERVAL '12 months'         THEN 'fresh'
    WHEN MAX(pr.retrieved_at) > NOW() - INTERVAL '24 months'         THEN 'ageing'
    ELSE 'stale'
  END AS staleness_band,
  COUNT(pr.id)::INT AS row_count
FROM cf_colleges c
LEFT JOIN cf_programs pr ON pr.college_id = c.id
GROUP BY c.id, c.name;
