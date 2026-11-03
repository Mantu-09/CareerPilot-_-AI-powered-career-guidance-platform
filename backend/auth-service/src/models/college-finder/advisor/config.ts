/**
 * College Finder — AI Advisor Configuration
 *
 * Configurable weights, scoring scales, thresholds, and execution limits
 * for the personalized recommendation engine.
 */

export interface PriorityWeights {
  placements: number;    // 0-5
  ranking: number;       // 0-5
  affordability: number; // 0-5
  location: number;      // 0-5
  brand: number;         // 0-5
}

export const DEFAULT_PRIORITY_WEIGHTS: PriorityWeights = {
  placements: 4,
  ranking: 3,
  affordability: 3,
  location: 2,
  brand: 3,
};

export const ADVISOR_CONFIG = {
  defaultWeights: DEFAULT_PRIORITY_WEIGHTS,
  weightMin: 0,
  weightMax: 5,
  maxRecommendations: 12,
  benchmarkSalaryLpa: 20,       // 20 LPA considered top tier (100 pts)
  minSalaryLpa: 2.5,            // Baseline median salary
  defaultMaxBudgetInr: 500000,  // 5 LPA fallback budget if unspecified
  confidenceAlpha: 0.6,         // finalScore = rawScore * (0.6 + 0.4 * confidence)
  confidenceBeta: 0.4,
  defaultLlmTimeoutMs: 10000,   // 10s timeout
  maxLlmRetries: 1,             // 1 retry before fallback
  dailyUserCap: 25,             // Max recommendations per user per 24 hours
};
