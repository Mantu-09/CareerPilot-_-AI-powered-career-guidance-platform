/**
 * College Finder — AI Advisor Pure Scoring & Filtering Functions
 *
 * Deterministic pipeline:
 *   1. hardFilters: stream, preferred states, budget (only when fee is known; unknown fee = kept but flagged).
 *   2. scoreCollege: 0-100 weighted score across ranking, placement, affordability, location, brand.
 *      Excludes unknown dimensions and renormalises remaining weights.
 *      confidence = share of weight backed by real verified data.
 *      finalScore = score * (0.6 + 0.4 * confidence).
 *   3. buildDeterministicExplanation: fallback template explanations.
 *   4. auditHallucinations: post-generation numerical audit of LLM explanations.
 */

import { ADVISOR_CONFIG, PriorityWeights } from './config';
import { normalizeStateName } from '../constants';

export interface StudentProfile {
  stream?: string;
  course?: string;
  entrance_exam?: string;
  exam_score?: number;
  exam_percentile?: number;
  exam_rank?: number;
  category?: 'general' | 'obc' | 'sc' | 'st' | 'ews' | string;
  home_state?: string;
  preferred_states?: string[];
  max_budget_inr?: number;
  hostel_needed?: boolean;
  priority_weights?: Partial<PriorityWeights>;
  career_goals?: string;
  prefill_opt_in?: boolean;
}

export interface CollegeCandidate {
  id: string;
  name: string;
  slug: string;
  state: string;
  district?: string | null;
  city?: string | null;
  college_type?: string | null;
  management?: string | null;
  institution_category?: string | null;
  streams?: string[] | null;
  latest_nirf_rank?: number | null;
  nirf_category?: string | null;
  nirf_rank_band?: string | null;
  nirf_score?: number | null;
  aicte_approved?: boolean | null;
  completeness_score?: number | null;
  annual_fee?: number | null;
  fee_source?: string | null;
  fee_year?: string | null;
  fee_verified?: string | null;
  median_salary?: number | null;
  placement_source?: string | null;
  placement_year?: string | null;
  placement_verified?: string | null;
  programs?: Array<{ name: string; stream?: string; degree_level?: string; intake?: number }> | null;
  unknown_fee?: boolean;
}

export interface DimensionScore {
  score: number;      // 0-100
  weight: number;     // 0-5
  known: boolean;
  value?: any;
}

export interface ScoreBreakdown {
  ranking: DimensionScore;
  placements: DimensionScore;
  affordability: DimensionScore;
  location: DimensionScore;
  brand: DimensionScore;
}

export interface ScoreResult {
  raw_score: number;
  confidence: number;
  final_score: number;
  breakdown: ScoreBreakdown;
  unknown_fields: string[];
}

export interface GroundedFact {
  value: any;
  year?: string | number | null;
  source?: string | null;
  verified?: string | null;
}

export interface GroundedCollegeContext {
  id: string;
  slug: string;
  name: string;
  state: string;
  district?: string | null;
  city?: string | null;
  type?: string | null;
  management?: string | null;
  ranking?: GroundedFact | null;
  placement?: GroundedFact | null;
  fee?: GroundedFact | null;
  programs?: Array<{ name: string; degree_level?: string; intake?: number }>;
  score_metrics?: {
    match_score: number;
    confidence: number;
    unknown_fields: string[];
  };
}

export interface LlmCollegeRecommendation {
  college_slug: string;
  match_reasons: string[];
  tradeoffs: string[];
  unknowns: string[];
  sources?: string[];
}

// ── 1. HARD FILTERS ──────────────────────────────────────────────────────────

/**
 * Applies deterministic hard exclusion filters to the candidate pool.
 * Core rule: "Unknown never means fail."
 * Budget filter only eliminates when fee is known and exceeds budget;
 * if fee is unknown, the college is kept and flagged with unknown_fee: true.
 */
export function hardFilters(
  colleges: CollegeCandidate[],
  profile: StudentProfile,
): { passed: CollegeCandidate[]; rejectedCount: number } {
  const targetStream = profile.stream ? profile.stream.trim().toLowerCase() : null;
  const targetCourse = profile.course ? profile.course.trim().toLowerCase() : null;

  const preferredStates: string[] = [];
  for (const s of profile.preferred_states || []) {
    const norm = normalizeStateName(s);
    if (norm) preferredStates.push(norm);
  }

  const isAllIndia =
    preferredStates.length === 0 ||
    preferredStates.some((s) => s.toLowerCase().includes('all') || s.toLowerCase() === 'any');

  const passed: CollegeCandidate[] = [];
  let rejectedCount = 0;

  for (const college of colleges) {
    // 0. Minimum data sanity: must have ID and name
    if (!college.id || !college.name || college.name.trim().length === 0) {
      rejectedCount++;
      continue;
    }

    // 1. Stream filter: check if college offers the stream
    if (targetStream) {
      const collegeStreams = Array.isArray(college.streams)
        ? college.streams.map((s) => s.toLowerCase())
        : [];

      // If college has streams defined and non-empty
      if (collegeStreams.length > 0) {
        const streamMatches = collegeStreams.some(
          (cs) => cs === targetStream || cs.includes(targetStream) || targetStream.includes(cs),
        );

        let programMatches = false;
        if (Array.isArray(college.programs) && college.programs.length > 0) {
          programMatches = college.programs.some((p) => {
            const progStream = p.stream ? p.stream.toLowerCase() : '';
            const progName = p.name ? p.name.toLowerCase() : '';
            return (
              progStream.includes(targetStream) ||
              (targetCourse && progName.includes(targetCourse))
            );
          });
        }

        if (!streamMatches && !programMatches) {
          rejectedCount++;
          continue; // Rejected by stream
        }
      }
      // If streams is null/empty: keep (unknown never means fail)
    }

    // 2. State preference filter
    if (!isAllIndia && preferredStates.length > 0) {
      if (college.state && college.state.trim().length > 0) {
        const normCollegeState = normalizeStateName(college.state);
        const stateMatches = normCollegeState
          ? preferredStates.includes(normCollegeState)
          : false;

        if (!stateMatches) {
          rejectedCount++;
          continue; // Rejected by state preference
        }
      }
      // If college state is unknown/empty: keep (unknown never means fail)
    }

    // 3. Budget filter
    // Only eliminate when fee is known (> 0) and exceeds max_budget_inr.
    // If fee is null, undefined, or 0, keep college and flag unknown_fee = true.
    const collegeCopy = { ...college };
    if (
      profile.max_budget_inr !== undefined &&
      profile.max_budget_inr !== null &&
      profile.max_budget_inr > 0
    ) {
      const feeKnown =
        typeof college.annual_fee === 'number' &&
        !isNaN(college.annual_fee) &&
        college.annual_fee > 0;

      if (feeKnown) {
        if (college.annual_fee! > profile.max_budget_inr) {
          rejectedCount++;
          continue; // Exceeds budget
        }
        collegeCopy.unknown_fee = false;
      } else {
        collegeCopy.unknown_fee = true;
      }
    } else {
      collegeCopy.unknown_fee =
        typeof college.annual_fee !== 'number' ||
        isNaN(college.annual_fee) ||
        college.annual_fee <= 0;
    }

    passed.push(collegeCopy);
  }

  return { passed, rejectedCount };
}

// ── 2. SCORE COLLEGE ─────────────────────────────────────────────────────────

/**
 * Scores an individual college 0-100 using weighted components:
 *   • ranking
 *   • placements
 *   • affordability
 *   • location
 *   • brand
 *
 * Components with unknown data are EXCLUDED from scoring and remaining weights renormalised.
 * confidence = share of weight backed by real verified data.
 * finalScore = rawScore * (0.6 + 0.4 * confidence).
 */
export function scoreCollege(
  college: CollegeCandidate,
  profile: StudentProfile,
  config = ADVISOR_CONFIG,
): ScoreResult {
  const userWeights = profile.priority_weights || {};

  const weights: PriorityWeights = {
    ranking:
      typeof userWeights.ranking === 'number'
        ? Math.min(config.weightMax, Math.max(config.weightMin, userWeights.ranking))
        : config.defaultWeights.ranking,
    placements:
      typeof userWeights.placements === 'number'
        ? Math.min(config.weightMax, Math.max(config.weightMin, userWeights.placements))
        : config.defaultWeights.placements,
    affordability:
      typeof userWeights.affordability === 'number'
        ? Math.min(config.weightMax, Math.max(config.weightMin, userWeights.affordability))
        : config.defaultWeights.affordability,
    location:
      typeof userWeights.location === 'number'
        ? Math.min(config.weightMax, Math.max(config.weightMin, userWeights.location))
        : config.defaultWeights.location,
    brand:
      typeof userWeights.brand === 'number'
        ? Math.min(config.weightMax, Math.max(config.weightMin, userWeights.brand))
        : config.defaultWeights.brand,
  };

  const unknownFields: string[] = [];

  // ── Dimension 1: Ranking ────────────────────────────────────
  let rankKnown = false;
  let rankScore = 0;
  let rankVal: any = null;

  if (typeof college.latest_nirf_rank === 'number' && college.latest_nirf_rank > 0) {
    rankKnown = true;
    rankVal = college.latest_nirf_rank;
    const r = college.latest_nirf_rank;
    if (r <= 10) {
      rankScore = Math.max(85, 100 - (r - 1) * 1.5);
    } else if (r <= 50) {
      rankScore = Math.max(65, 85 - (r - 10) * 0.5);
    } else if (r <= 100) {
      rankScore = Math.max(50, 65 - (r - 50) * 0.3);
    } else if (r <= 200) {
      rankScore = 45;
    } else {
      rankScore = 30;
    }
  } else if (college.nirf_rank_band && college.nirf_rank_band.trim().length > 0) {
    rankKnown = true;
    rankVal = college.nirf_rank_band;
    if (college.nirf_rank_band.includes('101-150')) rankScore = 45;
    else if (college.nirf_rank_band.includes('151-200')) rankScore = 40;
    else rankScore = 35;
  } else {
    unknownFields.push('ranking');
  }

  // ── Dimension 2: Placements ─────────────────────────────────
  let placementKnown = false;
  let placementScore = 0;
  let placementVal: any = null;

  if (typeof college.median_salary === 'number' && college.median_salary > 0) {
    placementKnown = true;
    placementVal = college.median_salary;
    const lpa = college.median_salary > 100000 ? college.median_salary / 100000 : college.median_salary;
    // Scale relative to benchmark LPA (e.g. 20 LPA = 100 pts)
    const ratio = lpa / config.benchmarkSalaryLpa;
    placementScore = Math.min(100, Math.max(20, Math.round(ratio * 100)));
  } else {
    unknownFields.push('placement_median');
  }

  // ── Dimension 3: Affordability ──────────────────────────────
  let affordabilityKnown = false;
  let affordabilityScore = 0;
  let feeVal: any = null;

  const isFeeKnown =
    typeof college.annual_fee === 'number' &&
    !isNaN(college.annual_fee) &&
    college.annual_fee > 0 &&
    !college.unknown_fee;

  if (isFeeKnown) {
    affordabilityKnown = true;
    feeVal = college.annual_fee;
    const budget =
      profile.max_budget_inr && profile.max_budget_inr > 0
        ? profile.max_budget_inr
        : config.defaultMaxBudgetInr;

    const ratio = college.annual_fee! / budget;
    if (ratio <= 0.5) {
      affordabilityScore = 100;
    } else if (ratio <= 1.0) {
      affordabilityScore = Math.round(100 - (ratio - 0.5) * 80); // 100 down to 60
    } else {
      affordabilityScore = Math.max(10, Math.round(60 - (ratio - 1.0) * 50));
    }
  } else {
    unknownFields.push('annual_fee');
  }

  // ── Dimension 4: Location Fit ───────────────────────────────
  let locationKnown = false;
  let locationScore = 0;
  let locationVal: any = null;

  if (college.state && college.state.trim().length > 0) {
    locationKnown = true;
    locationVal = college.state;
    const collegeStateNorm = normalizeStateName(college.state);
    const homeStateNorm = profile.home_state ? normalizeStateName(profile.home_state) : null;
    const preferredNorms: string[] = [];
    for (const s of profile.preferred_states || []) {
      const norm = normalizeStateName(s);
      if (norm) preferredNorms.push(norm);
    }

    if (homeStateNorm && collegeStateNorm === homeStateNorm) {
      locationScore = 100;
    } else if (preferredNorms.length > 0 && collegeStateNorm && preferredNorms.includes(collegeStateNorm)) {
      locationScore = 85;
    } else if (preferredNorms.length === 0) {
      locationScore = 70; // Neutral fit if no preferred states specified
    } else {
      locationScore = 40;
    }
  } else {
    unknownFields.push('state');
  }

  // ── Dimension 5: Brand / Institutional Standing ──────────────
  let brandKnown = true; // Brand can be evaluated from accreditation, type, or completeness
  let brandScore = 40;
  let brandVal = 'standard';

  if (college.latest_nirf_rank && college.latest_nirf_rank <= 100) {
    brandScore += 30;
    brandVal = 'nirf_top100';
  } else if (college.latest_nirf_rank) {
    brandScore += 20;
    brandVal = 'nirf_ranked';
  }

  if (college.aicte_approved) {
    brandScore += 15;
  }

  if (college.institution_category === 'university') {
    brandScore += 15;
  }

  const completeness = college.completeness_score || 0;
  brandScore += Math.round(completeness * 0.1);
  brandScore = Math.min(100, brandScore);

  // ── Renormalisation of Weights ──────────────────────────────
  const breakdown: ScoreBreakdown = {
    ranking: { score: rankScore, weight: weights.ranking, known: rankKnown, value: rankVal },
    placements: { score: placementScore, weight: weights.placements, known: placementKnown, value: placementVal },
    affordability: { score: affordabilityScore, weight: weights.affordability, known: affordabilityKnown, value: feeVal },
    location: { score: locationScore, weight: weights.location, known: locationKnown, value: locationVal },
    brand: { score: brandScore, weight: weights.brand, known: brandKnown, value: brandVal },
  };

  const dimensions: Array<keyof PriorityWeights> = [
    'ranking',
    'placements',
    'affordability',
    'location',
    'brand',
  ];

  let totalAssignedWeight = 0;
  let activeWeight = 0;
  let weightedSum = 0;

  for (const dim of dimensions) {
    const assigned = weights[dim];
    totalAssignedWeight += assigned;

    if (breakdown[dim].known && assigned > 0) {
      activeWeight += assigned;
    }
  }

  // Guard against all weights being 0
  if (totalAssignedWeight === 0) {
    totalAssignedWeight = Object.values(config.defaultWeights).reduce((a, b) => a + b, 0);
  }

  let rawScore = 50;
  let confidence = 0;

  if (activeWeight > 0) {
    for (const dim of dimensions) {
      if (breakdown[dim].known && weights[dim] > 0) {
        const normalizedWeight = weights[dim] / activeWeight;
        weightedSum += breakdown[dim].score * normalizedWeight;
      }
    }
    rawScore = Math.round(weightedSum * 100) / 100;
    confidence = Math.round((activeWeight / totalAssignedWeight) * 100) / 100;
  } else {
    confidence = 0;
  }

  const finalScore = Math.round(
    (rawScore * (config.confidenceAlpha + config.confidenceBeta * confidence)) * 100,
  ) / 100;

  return {
    raw_score: rawScore,
    confidence,
    final_score: finalScore,
    breakdown,
    unknown_fields: unknownFields,
  };
}

// ── 3. DETERMINISTIC EXPLANATION TEMPLATES (FALLBACK / AUDIT REPLACEMENT) ────

function formatInr(val?: number | null): string {
  if (!val || isNaN(val)) return 'N/A';
  if (val >= 10000000) return `${(val / 10000000).toFixed(1)} Cr`;
  if (val >= 100000) return `${(val / 100000).toFixed(1)} LPA`;
  return val.toLocaleString('en-IN');
}

export function buildDeterministicExplanation(
  college: CollegeCandidate,
  scoreResult: ScoreResult,
  profile: StudentProfile,
): LlmCollegeRecommendation {
  const matchReasons: string[] = [];
  const tradeoffs: string[] = [];
  const unknowns: string[] = [...scoreResult.unknown_fields];
  const sources: string[] = [];

  // Match reasons from known strong dimensions
  if (scoreResult.breakdown.ranking.known && college.latest_nirf_rank) {
    matchReasons.push(
      `Recognized NIRF Rank #${college.latest_nirf_rank} in ${college.nirf_category || 'Overall'}`,
    );
    if (college.fee_source) sources.push('NIRF Rankings');
  } else if (college.nirf_rank_band) {
    matchReasons.push(`NIRF Rank Band ${college.nirf_rank_band}`);
    sources.push('NIRF Rankings');
  }

  if (scoreResult.breakdown.placements.known && college.median_salary) {
    matchReasons.push(`Reported median placement salary of ₹${formatInr(college.median_salary)}`);
    if (college.placement_source) sources.push(college.placement_source);
  }

  if (scoreResult.breakdown.location.known && college.state) {
    const isHome =
      profile.home_state &&
      normalizeStateName(college.state) === normalizeStateName(profile.home_state);
    if (isHome) {
      matchReasons.push(`Located in home state (${college.state})`);
    } else {
      matchReasons.push(`Located in preferred region (${college.state})`);
    }
  }

  if (scoreResult.breakdown.affordability.known && college.annual_fee) {
    matchReasons.push(`Annual fee of ₹${formatInr(college.annual_fee)} aligns with your budget`);
    if (college.fee_source) sources.push(college.fee_source);
  }

  if (college.aicte_approved) {
    matchReasons.push('AICTE approved institution with verified regulatory standing');
    sources.push('AICTE Approval Directory');
  }

  if (matchReasons.length === 0) {
    matchReasons.push(`Matches preferred academic stream (${profile.stream || 'General'})`);
  }

  // Tradeoffs
  if (!scoreResult.breakdown.affordability.known || college.unknown_fee) {
    tradeoffs.push('Official fee structure is unverified; confirm tuition and hostel fees before applying');
  } else if (profile.max_budget_inr && college.annual_fee && college.annual_fee > profile.max_budget_inr * 0.8) {
    tradeoffs.push('Annual fee is at the higher end of your specified budget');
  }

  if (!scoreResult.breakdown.ranking.known) {
    tradeoffs.push('Institution is not ranked in the top NIRF published bands');
  }

  if (
    profile.home_state &&
    college.state &&
    normalizeStateName(college.state) !== normalizeStateName(profile.home_state)
  ) {
    tradeoffs.push(`Out-of-state institution in ${college.state}; hostel/accommodation needed`);
  }

  if (tradeoffs.length === 0) {
    tradeoffs.push('Admission competitive; check latest cutoff closing ranks');
  }

  const uniqueSources = Array.from(new Set(sources));
  if (uniqueSources.length === 0) {
    uniqueSources.push('AISHE Institution Registry');
  }

  return {
    college_slug: college.slug,
    match_reasons: matchReasons,
    tradeoffs,
    unknowns,
    sources: uniqueSources,
  };
}

// ── 4. HALLUCINATION GUARD (POST-GENERATION NUMERICAL AUDIT) ──────────────────

/**
 * Normalises extracted numbers/currencies from text:
 * Examples:
 *   "₹15,00,000" -> 1500000
 *   "15 LPA" -> [15, 1500000]
 *   "18" -> 18
 */
function extractNumbersFromText(text: string): number[] {
  const numbers: number[] = [];
  if (!text) return numbers;

  // 1. Look for LPA / Lakh patterns: e.g. "12.5 LPA", "15 lakh", "₹ 20 lakhs"
  const lpaRegex = /(?:₹\s*)?(\d+(?:\.\d+)?)\s*(?:lpa|lakhs?|lac)/gi;
  let match: RegExpExecArray | null;
  while ((match = lpaRegex.exec(text)) !== null) {
    const val = parseFloat(match[1]);
    if (!isNaN(val)) {
      numbers.push(val); // 12.5
      numbers.push(Math.round(val * 100000)); // 1250000
    }
  }

  // 2. Look for Crore patterns: e.g. "1.2 Cr", "2 crore"
  const crRegex = /(?:₹\s*)?(\d+(?:\.\d+)?)\s*(?:cr|crores?)/gi;
  while ((match = crRegex.exec(text)) !== null) {
    const val = parseFloat(match[1]);
    if (!isNaN(val)) {
      numbers.push(val);
      numbers.push(Math.round(val * 10000000));
    }
  }

  // 3. Look for standard currency or digit sequences (e.g. "2,50,000", "45", "2024")
  const standardNumRegex = /\b\d+(?:,\d+)*(?:\.\d+)?\b/g;
  while ((match = standardNumRegex.exec(text)) !== null) {
    const cleanStr = match[0].replace(/,/g, '');
    const val = parseFloat(cleanStr);
    if (!isNaN(val)) {
      numbers.push(val);
    }
  }

  return Array.from(new Set(numbers));
}

/**
 * Collects all allowed numbers from the grounded college context.
 */
function collectGroundedNumbers(context: GroundedCollegeContext): Set<number> {
  const grounded = new Set<number>();

  // Invariant standard numbers permitted in educational text
  const allowedInvariants = [
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 20, 24, 25, 50, 60, 100,
    2020, 2021, 2022, 2023, 2024, 2025, 2026,
  ];
  allowedInvariants.forEach((n) => grounded.add(n));

  // NIRF Rank
  if (context.ranking && typeof context.ranking.value === 'number') {
    grounded.add(context.ranking.value);
  } else if (context.ranking && typeof context.ranking.value === 'string') {
    extractNumbersFromText(context.ranking.value).forEach((n) => grounded.add(n));
  }

  // Placement Median & Max
  if (context.placement && typeof context.placement.value === 'number') {
    const val = context.placement.value;
    grounded.add(val);
    if (val >= 100000) {
      const lpa = parseFloat((val / 100000).toFixed(1));
      grounded.add(lpa);
      grounded.add(Math.round(lpa));
      grounded.add(Math.floor(lpa));
    }
  }

  // Fees
  if (context.fee && typeof context.fee.value === 'number') {
    const val = context.fee.value;
    grounded.add(val);
    if (val >= 100000) {
      const lpa = parseFloat((val / 100000).toFixed(1));
      grounded.add(lpa);
      grounded.add(Math.round(lpa));
    }
  }

  // Scores & Confidence
  if (context.score_metrics) {
    grounded.add(Math.round(context.score_metrics.match_score));
    grounded.add(Math.round(context.score_metrics.confidence * 100));
  }

  // Programs intake
  if (Array.isArray(context.programs)) {
    for (const prog of context.programs) {
      if (prog.intake) grounded.add(prog.intake);
    }
  }

  return grounded;
}

export interface AuditResult {
  passed: boolean;
  hallucinatedNumbers: number[];
  reason?: string;
}

/**
 * Strict post-generation numerical audit:
 * Extracts every number, currency amount, and rank from LLM text and verifies
 * that each exists in the grounded database context.
 */
export function auditHallucinations(
  rec: LlmCollegeRecommendation,
  groundedContext: GroundedCollegeContext,
): AuditResult {
  const combinedText = [
    ...(rec.match_reasons || []),
    ...(rec.tradeoffs || []),
    ...(rec.unknowns || []),
  ].join(' ');

  const extractedNumbers = extractNumbersFromText(combinedText);
  const groundedNumbers = collectGroundedNumbers(groundedContext);

  const hallucinated: number[] = [];

  for (const num of extractedNumbers) {
    // Check if number is grounded
    if (!groundedNumbers.has(num)) {
      // Check approximate float match for LPA values (e.g. 14.5 vs 15 or rounded variants)
      let foundApprox = false;
      for (const gn of Array.from(groundedNumbers)) {
        if (Math.abs(gn - num) < 0.1) {
          foundApprox = true;
          break;
        }
      }
      if (!foundApprox) {
        hallucinated.push(num);
      }
    }
  }

  if (hallucinated.length > 0) {
    return {
      passed: false,
      hallucinatedNumbers: hallucinated,
      reason: `Ungrounded numerical claims detected: ${hallucinated.join(', ')}`,
    };
  }

  return {
    passed: true,
    hallucinatedNumbers: [],
  };
}
