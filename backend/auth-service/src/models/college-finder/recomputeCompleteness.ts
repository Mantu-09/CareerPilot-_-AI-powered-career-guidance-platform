/**
 * College Finder — recomputeCompleteness (Phase 1 v2)
 *
 * Computes BOTH the legacy data_completeness_score (0-100) AND the new
 * per-domain scores + weighted score_overall_v2 columns.
 *
 * Legacy scoring (unchanged):
 *   • Identity 30 pts, Ranking 15 pts, Fees 20 pts, Placements 20 pts, Cutoffs 15 pts
 *
 * v2 per-domain (0-100 each), weighted overall:
 *   • identity 20 %, ranking 15 %, fees 20 %, placements 20 %, cutoffs 15 %, accreditation 10 %
 *   • Only counts rows where retrieved_at IS NULL (legacy) or retrieved_at > NOW() - 24 months
 *
 * Exposes recomputeCompleteness(seq, collegeIds?) and CLI.
 */

import { Sequelize } from 'sequelize';
import { execStatement, toPostgresArray } from './db-helpers';
import { CF_COMPLETENESS_WEIGHTS } from '../../config/completenessWeights';

export async function recomputeCompleteness(
  seq: Sequelize,
  collegeIds?: string[],
): Promise<number> {
  const isAll = !collegeIds || collegeIds.length === 0;

  // ── Legacy scoring (preserved, unchanged) ──────────────────────────────
  const legacySql = `
    UPDATE cf_colleges c
    SET data_completeness_score = (
      -- Identity: up to 30 points
      10
      + (CASE WHEN district IS NOT NULL AND district != '' THEN 5 ELSE 0 END)
      + (CASE WHEN (city IS NOT NULL AND city != '') OR (pincode IS NOT NULL AND pincode != '') THEN 5 ELSE 0 END)
      + (CASE WHEN (college_type IS NOT NULL AND college_type != '') OR (management IS NOT NULL AND management != '') THEN 5 ELSE 0 END)
      + (CASE WHEN year_established IS NOT NULL OR (website_url IS NOT NULL AND website_url != '') THEN 5 ELSE 0 END)

      -- Ranking: up to 15 points
      + (CASE WHEN is_nirf_ranked = true OR latest_nirf_rank IS NOT NULL OR EXISTS (SELECT 1 FROM cf_rankings r WHERE r.college_id = c.id) THEN 15 ELSE 0 END)

      -- Fees: up to 20 points
      + (CASE WHEN EXISTS (SELECT 1 FROM cf_fees f WHERE f.college_id = c.id) THEN 20 ELSE 0 END)

      -- Placements: up to 20 points
      + (CASE
          WHEN EXISTS (SELECT 1 FROM cf_placements p WHERE p.college_id = c.id AND (p.median_package_inr IS NOT NULL OR p.average_package_inr IS NOT NULL)) THEN 20
          WHEN EXISTS (SELECT 1 FROM cf_placements p WHERE p.college_id = c.id) THEN 10
          ELSE 0
        END)

      -- Cutoffs: up to 15 points
      + (CASE WHEN EXISTS (SELECT 1 FROM cf_cutoffs cut WHERE cut.college_id = c.id) THEN 15 ELSE 0 END)

      -- Programmes & Seat Matrix: up to 5 points (Phase 6)
      + (CASE WHEN EXISTS (SELECT 1 FROM cf_programs prog WHERE prog.college_id = c.id AND prog.status != 'closed' AND (prog.intake_current > 0 OR prog.intake > 0)) THEN 5 ELSE 0 END)

      -- Verified Official Links & Campus Infrastructure: up to 5 points (Phase 11)
      + (CASE WHEN EXISTS (SELECT 1 FROM cf_official_links ol WHERE ol.college_id = c.id AND ol.status = 'verified') THEN 3 ELSE 0 END)
      + (CASE WHEN EXISTS (SELECT 1 FROM cf_campus_infrastructure ci WHERE ci.college_id = c.id AND ci.verification_state = 'verified') THEN 2 ELSE 0 END)
    )
    WHERE (:isAll = true OR c.id = ANY(:ids::uuid[]));
  `;

  const affected = await execStatement(seq, legacySql, {
    isAll,
    ids: isAll ? toPostgresArray([]) : toPostgresArray(collegeIds!),
  });

  // ── v2 per-domain scores ────────────────────────────────────────────────
  // Weights as integers (sum = 100)
  const W = {
    identity: Math.round(CF_COMPLETENESS_WEIGHTS.identity * 100),
    ranking: Math.round(CF_COMPLETENESS_WEIGHTS.ranking * 100),
    fees: Math.round(CF_COMPLETENESS_WEIGHTS.fees * 100),
    placements: Math.round(CF_COMPLETENESS_WEIGHTS.placements * 100),
    cutoffs: Math.round(CF_COMPLETENESS_WEIGHTS.cutoffs * 100),
    accreditation: Math.round(CF_COMPLETENESS_WEIGHTS.accreditation * 100),
  };

  // "Fresh or legacy" condition: retrieved_at IS NULL OR retrieved_at > NOW() - 24 months
  const freshWindow = `(retrieved_at IS NULL OR retrieved_at > NOW() - INTERVAL '24 months')`;

  const v2Sql = `
    UPDATE cf_colleges c
    SET
      -- Identity score (0-100): same sub-fields as legacy, normalised
      score_identity = LEAST(100,
        (CASE WHEN c.name IS NOT NULL AND c.state IS NOT NULL THEN 34 ELSE 0 END)
        + (CASE WHEN c.district IS NOT NULL AND c.district != '' THEN 17 ELSE 0 END)
        + (CASE WHEN (c.city IS NOT NULL AND c.city != '') OR (c.pincode IS NOT NULL AND c.pincode != '') THEN 17 ELSE 0 END)
        + (CASE WHEN (c.college_type IS NOT NULL AND c.college_type != '') OR (c.management IS NOT NULL AND c.management != '') THEN 17 ELSE 0 END)
        + (CASE WHEN c.year_established IS NOT NULL OR (c.website_url IS NOT NULL AND c.website_url != '') THEN 15 ELSE 0 END)
        + (CASE WHEN EXISTS (SELECT 1 FROM cf_programs prog WHERE prog.college_id = c.id AND prog.status != 'closed' AND (prog.intake_current > 0 OR prog.intake > 0)) THEN 15 ELSE 0 END)
        + (CASE WHEN EXISTS (SELECT 1 FROM cf_official_links ol WHERE ol.college_id = c.id AND ol.status = 'verified') THEN 5 ELSE 0 END)
        + (CASE WHEN EXISTS (SELECT 1 FROM cf_campus_infrastructure ci WHERE ci.college_id = c.id AND ci.verification_state = 'verified') THEN 5 ELSE 0 END)
      ),

      -- Ranking score (0-100)
      score_ranking = CASE
        WHEN c.is_nirf_ranked = true OR c.latest_nirf_rank IS NOT NULL THEN 100
        WHEN EXISTS (SELECT 1 FROM cf_rankings r WHERE r.college_id = c.id AND ${freshWindow.replace('retrieved_at', 'r.retrieved_at')}) THEN 80
        WHEN EXISTS (SELECT 1 FROM cf_rankings r WHERE r.college_id = c.id) THEN 40
        ELSE 0
      END,

      -- Fees score (0-100)
      score_fees = CASE
        WHEN EXISTS (SELECT 1 FROM cf_fees f WHERE f.college_id = c.id AND ${freshWindow.replace('retrieved_at', 'f.retrieved_at')}) THEN 100
        WHEN EXISTS (SELECT 1 FROM cf_fees f WHERE f.college_id = c.id) THEN 50
        ELSE 0
      END,

      -- Placements score (0-100)
      score_placements = CASE
        WHEN EXISTS (SELECT 1 FROM cf_placements p WHERE p.college_id = c.id AND ${freshWindow.replace('retrieved_at', 'p.retrieved_at')} AND (p.median_package_inr IS NOT NULL OR p.average_package_inr IS NOT NULL)) THEN 100
        WHEN EXISTS (SELECT 1 FROM cf_placements p WHERE p.college_id = c.id AND ${freshWindow.replace('retrieved_at', 'p.retrieved_at')}) THEN 60
        WHEN EXISTS (SELECT 1 FROM cf_placements p WHERE p.college_id = c.id AND (p.median_package_inr IS NOT NULL OR p.average_package_inr IS NOT NULL)) THEN 40
        WHEN EXISTS (SELECT 1 FROM cf_placements p WHERE p.college_id = c.id) THEN 20
        ELSE 0
      END,

      -- Cutoffs score (0-100)
      score_cutoffs = CASE
        WHEN EXISTS (SELECT 1 FROM cf_cutoffs cut WHERE cut.college_id = c.id AND ${freshWindow.replace('retrieved_at', 'cut.retrieved_at')}) THEN 100
        WHEN EXISTS (SELECT 1 FROM cf_cutoffs cut WHERE cut.college_id = c.id) THEN 50
        ELSE 0
      END,

      -- Accreditation score (0-100)
      score_accreditation = CASE
        WHEN EXISTS (SELECT 1 FROM cf_accreditations a WHERE a.college_id = c.id AND ${freshWindow.replace('retrieved_at', 'a.retrieved_at')} AND a.status = 'accredited') THEN 100
        WHEN EXISTS (SELECT 1 FROM cf_accreditations a WHERE a.college_id = c.id AND a.status = 'accredited') THEN 60
        WHEN EXISTS (SELECT 1 FROM cf_accreditations a WHERE a.college_id = c.id) THEN 20
        ELSE 0
      END,

      -- Weighted overall v2 (integer 0-100)
      score_overall_v2 = NULL  -- computed below in separate pass

    WHERE (:isAll = true OR c.id = ANY(:ids::uuid[]));
  `;

  await execStatement(seq, v2Sql, {
    isAll,
    ids: isAll ? toPostgresArray([]) : toPostgresArray(collegeIds!),
  });

  // Second pass: compute weighted overall from the per-domain columns just written
  const overallSql = `
    UPDATE cf_colleges c
    SET score_overall_v2 = LEAST(100, (
      COALESCE(score_identity, 0)      * ${W.identity}
      + COALESCE(score_ranking, 0)     * ${W.ranking}
      + COALESCE(score_fees, 0)        * ${W.fees}
      + COALESCE(score_placements, 0)  * ${W.placements}
      + COALESCE(score_cutoffs, 0)     * ${W.cutoffs}
      + COALESCE(score_accreditation, 0) * ${W.accreditation}
    ) / 100)
    WHERE (:isAll = true OR c.id = ANY(:ids::uuid[]));
  `;

  await execStatement(seq, overallSql, {
    isAll,
    ids: isAll ? toPostgresArray([]) : toPostgresArray(collegeIds!),
  });

  return affected;
}
