/**
 * College Finder — Predictor Configuration & Thresholds (Prompt 8)
 *
 * Configurable thresholds for:
 *   • Safe, Target, and Reach probability buckets (lower rank = better)
 *   • 3-Year historical trend variance thresholds (up / down / flat)
 *   • Category & Quota normalization rules
 *   • Mandatory regulatory and educational disclaimer
 */

export interface PredictorThresholds {
  safeThreshold: number; // rank <= 0.85 * closing_rank
  targetThreshold: number; // rank <= 1.05 * closing_rank
  reachThreshold: number; // rank <= 1.25 * closing_rank
  trendVarianceThreshold: number; // 0.03 (3% relative change)
  maxHistoricalYears: number; // 3 years of latest cutoff history
  defaultPage: number;
  defaultLimit: number;
  maxLimit: number;
}

export interface PredictorConfig {
  thresholds: PredictorThresholds;
  disclaimer: string;
}

export const PREDICTOR_CONFIG: PredictorConfig = {
  thresholds: {
    safeThreshold: 0.85,
    targetThreshold: 1.05,
    reachThreshold: 1.25,
    trendVarianceThreshold: 0.03,
    maxHistoricalYears: 3,
    defaultPage: 1,
    defaultLimit: 20,
    maxLimit: 50,
  },
  disclaimer:
    'Cutoffs change every year and round based on applicant volume, seat matrix, and exam difficulty; this prediction is an estimate based on historical data, not an admission guarantee.',
};

/**
 * Normalises common student categories to matching database seat categories in JoSAA/CSAB and state counselings.
 */
export const CATEGORY_VARIANTS_MAP: Record<string, string[]> = {
  general: ['OPEN', 'GEN', 'General', 'OPEN (PwD)'],
  open: ['OPEN', 'GEN', 'General', 'OPEN (PwD)'],
  gen: ['OPEN', 'GEN', 'General', 'OPEN (PwD)'],
  obc: ['OBC-NCL', 'OBC', 'OBC-NCL (PwD)'],
  'obc-ncl': ['OBC-NCL', 'OBC', 'OBC-NCL (PwD)'],
  sc: ['SC', 'SC (PwD)'],
  st: ['ST', 'ST (PwD)'],
  ews: ['GEN-EWS', 'EWS', 'GEN-EWS (PwD)'],
  'gen-ews': ['GEN-EWS', 'EWS', 'GEN-EWS (PwD)'],
};
