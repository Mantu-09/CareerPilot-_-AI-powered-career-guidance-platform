/**
 * College Finder — Statistical Model (Predictor v2)
 *
 * Implements calibrated log-normal probability modelling for counselling cutoffs:
 *   • Location mu: exponentially weighted recent-year level + shrunk linear trend on ln(rank)
 *   • Scale sigma: historical residual variance with empirical Bayes shrinkage for sparse series (< 3 years)
 *   • Strictly monotonic CDF: better rank NEVER lowers probability
 *   • Discrete calibrated probability bands:
 *       - Very likely: >= 85%
 *       - Likely: 60% <= P < 85%
 *       - Borderline: 35% <= P < 60%
 *       - Unlikely: 15% <= P < 35%
 *       - Long shot: < 15%
 *       - If < 2 years data: 'insufficient_data'
 */

export const CURRENT_MODEL_VERSION = 'v2.0-lognormal-2026';

export type ProbabilityBand = 'very_likely' | 'likely' | 'borderline' | 'unlikely' | 'long_shot' | 'insufficient_data';
export type ConfidenceLevel = 'high' | 'medium' | 'low' | 'insufficient_data';

export interface HistoricalDataPoint {
  year: number;
  closingRank: number;
  intakeSeats?: number | null;
}

export interface ModelFitParameters {
  muLog: number;
  sigmaLog: number;
  trendLog: number;
  isShrunk: boolean;
  dataPointsCount: number;
  yearMin: number;
  yearMax: number;
  confidenceScore: number;
  confidenceLevel: ConfidenceLevel;
  lastYearClosingRank: number;
  intakeSeats?: number | null;
}

export interface AdmissionProbability {
  probability: number; // 0.0 to 1.0 (or null if insufficient data)
  probabilityPercent: number | null; // e.g. 75
  probabilityBand: ProbabilityBand;
  bandLabel: string;
  confidenceLevel: ConfidenceLevel;
  confidenceScore: number;
  howWeCalculated: string;
  isSufficientData: boolean;
}

// ── 1. High-precision Standard Normal CDF ─────────────────────────────────────

/**
 * Abramowitz & Stegun (7.1.26) approximation for error function erf(x).
 * Error |e(x)| < 1.5e-7. Fast, non-allocating, zero external dependencies.
 */
export function erf(x: number): number {
  if (x === 0) return 0;
  const sign = x >= 0 ? 1 : -1;
  const absX = Math.abs(x);

  const p = 0.3275911;
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;

  const t = 1.0 / (1.0 + p * absX);
  const poly = ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t;
  const y = 1.0 - poly * Math.exp(-absX * absX);

  return sign * y;
}

/**
 * Cumulative Distribution Function of Standard Normal distribution Phi(z).
 * Phi(z) = 0.5 * (1 + erf(z / sqrt(2)))
 */
export function normalCdf(z: number): number {
  if (z > 6) return 1.0;
  if (z < -6) return 0.0;
  return 0.5 * (1.0 + erf(z / Math.SQRT2));
}

// ── 2. Branch Group and Tier Priors ───────────────────────────────────────────

export type BranchGroup = 'CSE' | 'ECE' | 'MECH' | 'CIVIL' | 'CHEM' | 'OTHER';
export type InstituteTier = 'TIER_1' | 'TIER_2' | 'TIER_3';

export function classifyBranchGroup(programName: string): BranchGroup {
  const p = (programName || '').toUpperCase();
  if (/\b(COMPUTER|DATA SCIENCE|ARTIFICIAL INTELLIGENCE|AI|MACHINE LEARNING|INFORMATION TECH|SOFTWARE)\b/.test(p)) {
    return 'CSE';
  }
  if (/\b(ELECTRONICS|ELECTRICAL|COMMUNICATION|TELECOMMUNICATION|INSTRUMENTATION|VLSI)\b/.test(p)) {
    return 'ECE';
  }
  if (/\b(MECHANICAL|PRODUCTION|AUTOMOBILE|AEROSPACE|MECHATRONICS|MANUFACTURING)\b/.test(p)) {
    return 'MECH';
  }
  if (/\b(CIVIL|STRUCTURAL|ENVIRONMENTAL|ARCHITECTURE|BUILDING)\b/.test(p)) {
    return 'CIVIL';
  }
  if (/\b(CHEMICAL|MATERIALS|METALLURG|BIOTECH|BIOENGINEERING|PETROCHEMICAL)\b/.test(p)) {
    return 'CHEM';
  }
  return 'OTHER';
}

export function classifyInstituteTier(collegeName: string, instituteType?: string): InstituteTier {
  const name = (collegeName || '').toUpperCase();
  const type = (instituteType || '').toUpperCase();

  if (type === 'IIT' || /\bIIT\b|\bINDIAN INSTITUTE OF TECHNOLOGY\b/.test(name)) {
    return 'TIER_1';
  }
  if (
    /\b(NIT TRICHY|NIT SURATHKAL|NIT WARANGAL|NIT ROURKELA|NIT CALICUT|MNIT JAIPUR|VNIT NAGPUR)\b/.test(name) ||
    /\b(BITS PILANI|IIIT HYDERABAD|IIIT BANGALORE)\b/.test(name)
  ) {
    return 'TIER_1';
  }
  if (type === 'NIT' || type === 'IIIT' || /\b(NIT|NATIONAL INSTITUTE OF TECHNOLOGY|IIIT)\b/.test(name)) {
    return 'TIER_2';
  }
  return 'TIER_3';
}

/**
 * Prior standard deviation for residuals on ln(rank) by branch and tier.
 * Derived empirically from historical multi-year JoSAA cutoffs.
 */
export function getBranchTierPriorSigma(branch: BranchGroup, tier: InstituteTier): number {
  // CSE and Tier 1 programs have tighter cutoffs (lower volatility)
  if (tier === 'TIER_1') {
    return branch === 'CSE' ? 0.12 : 0.15;
  }
  if (tier === 'TIER_2') {
    return branch === 'CSE' ? 0.16 : 0.20;
  }
  return branch === 'CSE' ? 0.22 : 0.26;
}

// ── 3. Fitting Log-Normal Parameters with Shrinkage ───────────────────────────

/**
 * Fits log-normal parameters mu and sigma with empirical Bayes shrinkage.
 *
 * @param series Array of historical points sorted or unsorted.
 * @param targetYear The year to project for (defaults to max(series.year) + 1).
 * @param branch Branch classification for shrinkage prior.
 * @param tier Institute tier classification for shrinkage prior.
 */
export function fitCutoffModel(
  series: HistoricalDataPoint[],
  targetYear?: number,
  branch: BranchGroup = 'OTHER',
  tier: InstituteTier = 'TIER_2',
): ModelFitParameters {
  const valid = series.filter((d) => d.closingRank > 0 && Number.isFinite(d.closingRank));
  valid.sort((a, b) => a.year - b.year);

  const n = valid.length;
  if (n === 0) {
    return {
      muLog: 0,
      sigmaLog: 0.25,
      trendLog: 0,
      isShrunk: true,
      dataPointsCount: 0,
      yearMin: 0,
      yearMax: 0,
      confidenceScore: 0,
      confidenceLevel: 'insufficient_data',
      lastYearClosingRank: 0,
    };
  }

  const latestPoint = valid[valid.length - 1];
  const yearMin = valid[0].year;
  const yearMax = latestPoint.year;
  const projYear = targetYear ?? yearMax + 1;

  // Single data point: insufficient for trend or residual variance
  if (n === 1) {
    const priorSigma = getBranchTierPriorSigma(branch, tier);
    return {
      muLog: Math.log(latestPoint.closingRank),
      sigmaLog: priorSigma,
      trendLog: 0,
      isShrunk: true,
      dataPointsCount: 1,
      yearMin,
      yearMax,
      confidenceScore: 0.25,
      confidenceLevel: 'insufficient_data',
      lastYearClosingRank: latestPoint.closingRank,
      intakeSeats: latestPoint.intakeSeats,
    };
  }

  // Multi-point fitting: exponential weighting towards recent years
  // Weights: w_t = 0.8^(yearMax - year)
  let sumW = 0;
  let sumWY = 0;
  let sumWT = 0;

  const points = valid.map((p) => {
    const y = Math.log(p.closingRank);
    const w = Math.pow(0.8, yearMax - p.year);
    sumW += w;
    sumWY += w * y;
    sumWT += w * p.year;
    return { year: p.year, y, w, rank: p.closingRank, intake: p.intakeSeats };
  });

  const meanY = sumWY / sumW;
  const meanT = sumWT / sumW;

  // Weighted linear trend on ln(rank)
  let numTrend = 0;
  let denTrend = 0;
  for (const pt of points) {
    const dt = pt.year - meanT;
    numTrend += pt.w * dt * (pt.y - meanY);
    denTrend += pt.w * dt * dt;
  }

  const rawTrend = denTrend > 0.0001 ? numTrend / denTrend : 0;

  // Bayesian shrinkage of trend: shrink towards 0 with ridge penalty lambda = 2.0
  // Short series shouldn't make drastic trend extrapolations
  const shrinkFactor = n / (n + 2.0);
  const shrunkTrend = rawTrend * shrinkFactor;

  // Project location parameter mu for projYear
  const deltaT = projYear - meanT;
  let mu = meanY + shrunkTrend * deltaT;

  // Seat intake expansion adjustment (if available):
  // If intake increased by factor rho = new_intake / old_intake, marginal rank expands
  if (points.length >= 2) {
    const prevIntake = points[points.length - 2].intake;
    const curIntake = latestPoint.intakeSeats;
    if (prevIntake && curIntake && prevIntake > 0 && curIntake > 0) {
      const intakeRatio = curIntake / prevIntake;
      if (intakeRatio > 1.05 && intakeRatio < 2.5) {
        // Expand projected closing rank in proportion to square-root intake factor
        mu += Math.log(Math.sqrt(intakeRatio));
      }
    }
  }

  // Calculate sample residual variance
  let sumSqErr = 0;
  for (const pt of points) {
    const fitted = meanY + shrunkTrend * (pt.year - meanT);
    const err = pt.y - fitted;
    sumSqErr += err * err;
  }

  const sampleVariance = sumSqErr / Math.max(1, n - 1);
  const sampleSigma = Math.sqrt(sampleVariance);

  // Hierarchical shrinkage for sigma:
  // When n < 3, shrink sample variance toward branch/tier prior variance
  const priorSigma = getBranchTierPriorSigma(branch, tier);
  const priorVariance = priorSigma * priorSigma;
  const priorWeight = 2.5; // degrees of freedom of prior

  let finalVariance = sampleVariance;
  let isShrunk = false;

  if (n < 3) {
    finalVariance = ((n - 1) * sampleVariance + priorWeight * priorVariance) / (n - 1 + priorWeight);
    isShrunk = true;
  }

  // Impose safe floor on sigma to avoid overfitting / zero variance
  const floorSigma = 0.08;
  const finalSigma = Math.max(floorSigma, Math.sqrt(finalVariance));

  // Determine confidence level
  let confidenceLevel: ConfidenceLevel = 'high';
  let confidenceScore = 0.95;

  if (n < 2) {
    confidenceLevel = 'insufficient_data';
    confidenceScore = 0.2;
  } else if (n === 2) {
    confidenceLevel = 'low';
    confidenceScore = 0.5;
  } else if (n === 3) {
    confidenceLevel = 'medium';
    confidenceScore = 0.75;
  } else {
    confidenceLevel = 'high';
    confidenceScore = 0.95;
    if (finalSigma > 0.35) {
      confidenceLevel = 'medium';
      confidenceScore = 0.75;
    }
  }

  return {
    muLog: Math.round(mu * 10000) / 10000,
    sigmaLog: Math.round(finalSigma * 10000) / 10000,
    trendLog: Math.round(shrunkTrend * 10000) / 10000,
    isShrunk,
    dataPointsCount: n,
    yearMin,
    yearMax,
    confidenceScore,
    confidenceLevel,
    lastYearClosingRank: latestPoint.closingRank,
    intakeSeats: latestPoint.intakeSeats,
  };
}

// ── 4. Admission Probability Calculation & Band Assignment ────────────────────

/**
 * Calculates admission probability for a candidate with rank R.
 *
 * P(admit) = P(R <= R_close)
 *          = P(ln(R_close) >= ln(R))
 *          = 1 - Phi((ln(R) - mu) / sigma)
 */
export function calculateAdmissionProbability(
  rank: number,
  params: ModelFitParameters,
  rankLabel: string = 'Rank',
): AdmissionProbability {
  if (params.dataPointsCount < 2 || params.confidenceLevel === 'insufficient_data') {
    return {
      probability: 0,
      probabilityPercent: null,
      probabilityBand: 'insufficient_data',
      bandLabel: 'Insufficient Historical Data',
      confidenceLevel: 'insufficient_data',
      confidenceScore: params.confidenceScore,
      howWeCalculated: 'Fewer than 2 counselling cycles available. Official regulatory rules require withholding automated predictions when data is insufficient.',
      isSufficientData: false,
    };
  }

  if (!rank || rank <= 0) {
    return {
      probability: 0,
      probabilityPercent: null,
      probabilityBand: 'long_shot',
      bandLabel: 'Long shot (< 15%)',
      confidenceLevel: params.confidenceLevel,
      confidenceScore: params.confidenceScore,
      howWeCalculated: 'Invalid rank provided.',
      isSufficientData: true,
    };
  }

  const logRank = Math.log(rank);
  const z = (logRank - params.muLog) / params.sigmaLog;
  const p = 1.0 - normalCdf(z);

  // Clamp probability to [0.001, 0.999] for numerical hygiene
  const clampedP = Math.max(0.001, Math.min(0.999, p));
  const roundedPercent = Math.round(clampedP * 100);

  // Band classification
  let probabilityBand: ProbabilityBand;
  let bandLabel: string;

  if (clampedP >= 0.85) {
    probabilityBand = 'very_likely';
    bandLabel = 'Very likely (>= 85%)';
  } else if (clampedP >= 0.60) {
    probabilityBand = 'likely';
    bandLabel = 'Likely (60-84%)';
  } else if (clampedP >= 0.35) {
    probabilityBand = 'borderline';
    bandLabel = 'Borderline (35-59%)';
  } else if (clampedP >= 0.15) {
    probabilityBand = 'unlikely';
    bandLabel = 'Unlikely (15-34%)';
  } else {
    probabilityBand = 'long_shot';
    bandLabel = 'Long shot (< 15%)';
  }

  const medianProjected = Math.round(Math.exp(params.muLog));
  const formattedRank = rank.toLocaleString('en-IN');
  const formattedMedian = medianProjected.toLocaleString('en-IN');

  const howWeCalculated = `Your ${rankLabel} ${formattedRank} is evaluated against a projected median closing rank of ${formattedMedian} (log-normal volatility sigma ${params.sigmaLog.toFixed(2)}, trend ${(params.trendLog * 100).toFixed(1)}%/yr over ${params.dataPointsCount} cycles), yielding an estimated admission probability of ${roundedPercent}%.`;

  return {
    probability: clampedP,
    probabilityPercent: roundedPercent,
    probabilityBand,
    bandLabel,
    confidenceLevel: params.confidenceLevel,
    confidenceScore: params.confidenceScore,
    howWeCalculated,
    isSufficientData: true,
  };
}

// ── 5. What-If Scenario Deltas ────────────────────────────────────────────────

export interface WhatIfScenario {
  scenarioType: 'rank_delta' | 'category_change' | 'domicile_change';
  description: string;
  rankDelta?: number;
  newRank?: number;
  newProbability: number;
  newProbabilityPercent: number;
  newBand: ProbabilityBand;
  bandLabel: string;
  probabilityDelta: number; // e.g. +0.15
}

/**
 * Calculates what-if scenarios for rank changes (+10%, -10%, +500 ranks, etc.)
 */
export function calculateRankDeltas(
  currentRank: number,
  params: ModelFitParameters,
  steps: number[] = [-1000, -500, +500, +1000],
): WhatIfScenario[] {
  if (params.dataPointsCount < 2) return [];

  const baseProb = calculateAdmissionProbability(currentRank, params).probability;
  const scenarios: WhatIfScenario[] = [];

  for (const delta of steps) {
    const candidateRank = Math.max(1, currentRank + delta);
    if (candidateRank === currentRank) continue;

    const probRes = calculateAdmissionProbability(candidateRank, params);
    const pDelta = probRes.probability - baseProb;

    const sign = delta > 0 ? '+' : '';
    scenarios.push({
      scenarioType: 'rank_delta',
      description: `If rank shifts by ${sign}${delta} to ${candidateRank.toLocaleString('en-IN')}`,
      rankDelta: delta,
      newRank: candidateRank,
      newProbability: probRes.probability,
      newProbabilityPercent: probRes.probabilityPercent || 0,
      newBand: probRes.probabilityBand,
      bandLabel: probRes.bandLabel,
      probabilityDelta: Math.round(pDelta * 100) / 100,
    });
  }

  return scenarios;
}
