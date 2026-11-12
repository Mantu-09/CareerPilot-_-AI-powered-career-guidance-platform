/**
 * Completeness Score v2 — weight configuration (Phase 1 Task 6)
 *
 * Weights must sum to 1.0.  Adjust here without touching recomputeCompleteness.ts.
 * Feature flag CF_COMPLETENESS_V2: when 'false', SEO threshold falls back to
 * the legacy data_completeness_score column. Default: enabled.
 */
export const CF_COMPLETENESS_WEIGHTS = {
  identity: 0.20,       // 20 %
  ranking: 0.15,        // 15 %
  fees: 0.20,           // 20 %
  placements: 0.20,     // 20 %
  cutoffs: 0.15,        // 15 %
  accreditation: 0.10,  // 10 %
} as const;

/** When false, isCollegeIndexable() uses the old data_completeness_score. */
export const CF_COMPLETENESS_V2_ENABLED =
  process.env.CF_COMPLETENESS_V2 !== 'false'; // default true

/** Weights as [0..100] int multipliers — avoids float multiplication at call sites. */
export type CompletenessWeightKey = keyof typeof CF_COMPLETENESS_WEIGHTS;
