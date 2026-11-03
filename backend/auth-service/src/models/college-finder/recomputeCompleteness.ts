/**
 * College Finder — recomputeCompleteness (Enrichment Step 5)
 *
 * Computes data_completeness_score (0-100) per college:
 *   • Identity (30 pts):
 *       name + state: 10 pts
 *       district: 5 pts
 *       city or pincode: 5 pts
 *       college_type or management: 5 pts
 *       year_established or website_url: 5 pts
 *   • Ranking (15 pts): NIRF ranked or cf_rankings entry
 *   • Fees (20 pts): cf_fees presence
 *   • Placements (20 pts): cf_placements presence (20 if package present, 10 partial)
 *   • Cutoffs (15 pts): cf_cutoffs presence
 *
 * Exposes recomputeCompleteness(seq, collegeIds?) and CLI.
 */

import { Sequelize } from 'sequelize';
import { execStatement, toPostgresArray } from './db-helpers';

export async function recomputeCompleteness(
  seq: Sequelize,
  collegeIds?: string[],
): Promise<number> {
  const isAll = !collegeIds || collegeIds.length === 0;

  const sql = `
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
    )
    WHERE (:isAll = true OR c.id = ANY(:ids::uuid[]));
  `;

  const affected = await execStatement(seq, sql, {
    isAll,
    ids: isAll ? toPostgresArray([]) : toPostgresArray(collegeIds!),
  });

  return affected;
}
