/**
 * College Finder — Predictor Bucket Logic & Filtering (Prompt 8)
 *
 * Pure, unit-tested functions implementing:
 *   • Safe, Target, and Reach probability bucket assignment
 *   • 3-Year historical trend calculation from available years only
 *   • Quota, Seat Category, and Gender Pool normalization & matching
 *   • Multi-year round grouping and sorting by cutoff ratio
 */

import { normalizeStateName } from '../constants';
import { PREDICTOR_CONFIG, PredictorConfig, CATEGORY_VARIANTS_MAP } from './config';

export type PredictionBucket = 'safe' | 'target' | 'reach';
export type TrendDirection = 'up' | 'down' | 'flat' | 'insufficient_data';

export interface PredictorInput {
  exam: string;
  rank: number;
  category: string;
  homeState: string;
  genderPool?: string;
  quota?: string | null;
  preferredStreams?: string[];
  preferredStates?: string[];
  branchKeywords?: string[];
  page?: number;
  limit?: number;
}

export interface RawCutoffRecord {
  id: string;
  college_id: string;
  college_name: string;
  college_slug: string;
  college_state: string;
  college_district?: string | null;
  college_city?: string | null;
  college_type?: string | null;
  management?: string | null;
  latest_nirf_rank?: number | null;
  nirf_category?: string | null;
  program_id?: string | null;
  program_name: string;
  program_stream?: string | null;
  degree_level?: string | null;
  exam: string;
  counselling_body?: string | null;
  year: number;
  round?: string | null;
  quota?: string | null;
  seat_category?: string | null;
  gender_pool?: string | null;
  opening_rank?: number | null;
  closing_rank: number;
  source_id?: string;
  source_name: string;
  source_url?: string | null;
  verified_status: string;
}

export interface YearlyCutoff {
  year: number;
  round: string | null;
  closing_rank: number;
  opening_rank?: number | null;
  quota?: string | null;
  seat_category?: string | null;
  gender_pool?: string | null;
  source_name: string;
  source_url?: string | null;
  verified_status: string;
}

export interface ProgrammePrediction {
  college: {
    id: string;
    name: string;
    slug: string;
    state: string;
    district?: string | null;
    city?: string | null;
    college_type?: string | null;
    management?: string | null;
    latest_nirf_rank?: number | null;
    nirf_category?: string | null;
  };
  programme: {
    id: string | null;
    name: string;
    stream?: string | null;
    degree_level?: string | null;
  };
  bucket: PredictionBucket;
  primary_closing_rank: number;
  primary_year: number;
  primary_round?: string | null;
  cutoff_ratio: number;
  trend: TrendDirection;
  trend_description: string;
  how_we_calculated: string;
  closing_ranks: YearlyCutoff[];
}

export interface PredictionSummary {
  total_colleges: number;
  total_programmes: number;
  total_safe: number;
  total_target: number;
  total_reach: number;
}

export interface GroupedPredictionResult {
  items: ProgrammePrediction[];
  summary: PredictionSummary;
}

// ── 1. BUCKET CLASSIFICATION ──────────────────────────────────────────────────

export interface BucketClassification {
  bucket?: PredictionBucket;
  ratio: number;
  how_we_calculated: string;
  excluded: boolean;
}

/**
 * Classifies a candidate programme into Safe, Target, or Reach bucket.
 * In Indian entrance exams: lower rank = better performance (Rank 1 is best).
 *
 * Thresholds:
 *   • Safe:   rank <= 0.85 * closing_rank (ratio <= 0.85)
 *   • Target: rank <= 1.05 * closing_rank (0.85 < ratio <= 1.05)
 *   • Reach:  rank <= 1.25 * closing_rank (1.05 < ratio <= 1.25)
 *   • Excluded: rank > 1.25 * closing_rank (ratio > 1.25)
 */
export function classifyBucket(
  rank: number,
  closingRank: number,
  config: PredictorConfig = PREDICTOR_CONFIG,
): BucketClassification {
  if (!closingRank || closingRank <= 0 || !rank || rank <= 0) {
    return {
      ratio: 0,
      how_we_calculated: 'Invalid rank or closing rank value.',
      excluded: true,
    };
  }

  const ratio = Math.round((rank / closingRank) * 100) / 100;
  const { safeThreshold, targetThreshold, reachThreshold } = config.thresholds;

  const formattedRank = rank.toLocaleString('en-IN');
  const formattedClosing = closingRank.toLocaleString('en-IN');

  if (rank <= safeThreshold * closingRank) {
    return {
      bucket: 'safe',
      ratio,
      how_we_calculated: `Your rank ${formattedRank} is within 85% of closing rank ${formattedClosing} (cutoff ratio ${ratio.toFixed(2)}), classifying this programme as Safe.`,
      excluded: false,
    };
  }

  if (rank <= targetThreshold * closingRank) {
    return {
      bucket: 'target',
      ratio,
      how_we_calculated: `Your rank ${formattedRank} is close to closing rank ${formattedClosing} (cutoff ratio ${ratio.toFixed(2)} <= 1.05), classifying this programme as Target.`,
      excluded: false,
    };
  }

  if (rank <= reachThreshold * closingRank) {
    return {
      bucket: 'reach',
      ratio,
      how_we_calculated: `Your rank ${formattedRank} is slightly beyond closing rank ${formattedClosing} (cutoff ratio ${ratio.toFixed(2)} <= 1.25), classifying this programme as Reach (dependent on subsequent counseling rounds).`,
      excluded: false,
    };
  }

  return {
    ratio,
    how_we_calculated: `Your rank ${formattedRank} exceeds 125% of closing rank ${formattedClosing} (cutoff ratio ${ratio.toFixed(2)} > 1.25). Excluded.`,
    excluded: true,
  };
}

// ── 2. 3-YEAR HISTORICAL TREND CALCULATION ─────────────────────────────────────

export interface TrendResult {
  trend: TrendDirection;
  description: string;
}

/**
 * Calculates 3-year historical cutoff trend using available distinct years only.
 * Orders years chronologically.
 *
 * Exam Competition Mechanics:
 *   • Closing rank decreasing (e.g. 15,000 -> 10,000) = Competition Increasing ('up')
 *   • Closing rank increasing (e.g. 10,000 -> 15,000) = Competition Easing ('down')
 *   • Change within variance threshold (+/- 3%) = Stable ('flat')
 *   • Fewer than 2 distinct years = ('insufficient_data')
 */
export function calculateTrend(
  yearlyPoints: Array<{ year: number; closingRank: number }>,
  config: PredictorConfig = PREDICTOR_CONFIG,
): TrendResult {
  if (!yearlyPoints || yearlyPoints.length < 2) {
    return {
      trend: 'insufficient_data',
      description: 'Insufficient historical years to calculate 3-year cutoff trend.',
    };
  }

  // Deduplicate by year (take the final closing rank of each year) and sort ascending
  const yearMap = new Map<number, number>();
  for (const p of yearlyPoints) {
    if (p.year && p.closingRank > 0) {
      yearMap.set(p.year, p.closingRank);
    }
  }

  const sortedYears = Array.from(yearMap.keys()).sort((a, b) => a - b);
  if (sortedYears.length < 2) {
    return {
      trend: 'insufficient_data',
      description: 'Insufficient historical years to calculate 3-year cutoff trend.',
    };
  }

  // Take up to latest 3 available years
  const selectedYears = sortedYears.slice(-config.thresholds.maxHistoricalYears);
  const earliestYear = selectedYears[0];
  const latestYear = selectedYears[selectedYears.length - 1];

  const earliestRank = yearMap.get(earliestYear)!;
  const latestRank = yearMap.get(latestYear)!;

  const relativeDiff = (latestRank - earliestRank) / earliestRank;
  const varianceThreshold = config.thresholds.trendVarianceThreshold;

  const formattedEarliest = earliestRank.toLocaleString('en-IN');
  const formattedLatest = latestRank.toLocaleString('en-IN');

  if (Math.abs(relativeDiff) <= varianceThreshold) {
    return {
      trend: 'flat',
      description: `Cutoff closing ranks remained stable within 3% between ${earliestYear} (${formattedEarliest}) and ${latestYear} (${formattedLatest}).`,
    };
  }

  if (latestRank < earliestRank) {
    return {
      trend: 'up',
      description: `Competition increasing: cutoff closed earlier from ${formattedEarliest} (${earliestYear}) to ${formattedLatest} (${latestYear}).`,
    };
  }

  return {
    trend: 'down',
    description: `Competition easing: closing rank relaxed from ${formattedEarliest} (${earliestYear}) to ${formattedLatest} (${latestYear}).`,
  };
}

// ── 3. CATEGORY, QUOTA & GENDER MATCHING ───────────────────────────────────────

/**
 * Matches candidate cutoff seat category with requested category.
 */
export function matchesCategory(
  recordCategory: string | null | undefined,
  requestedCategory: string,
): boolean {
  if (!recordCategory || !requestedCategory) return true;

  const cleanReq = requestedCategory.trim().toLowerCase();
  const cleanRec = recordCategory.trim().toUpperCase();

  // 1. Direct case-insensitive match
  if (cleanReq === cleanRec.toLowerCase()) return true;

  // 2. Check mapped variants (e.g. general -> OPEN, GEN; obc -> OBC-NCL)
  const variants = CATEGORY_VARIANTS_MAP[cleanReq];
  if (variants) {
    return variants.some((v) => cleanRec === v.toUpperCase());
  }

  // 3. Substring matching for PwD or composite categories
  return cleanRec.includes(cleanReq.toUpperCase());
}

/**
 * Matches candidate cutoff quota with student home state vs college state.
 *
 * Rules:
 *   • Explicit quota provided: matches exactly (e.g. "HS", "OS", "AI").
 *   • No quota provided:
 *       - Same state: accepts "HS" (Home State), "AI" (All India), null/unspecified.
 *       - Different state: accepts "OS" (Other State), "AI" (All India), null/unspecified.
 */
export function matchesQuota(
  recordQuota: string | null | undefined,
  studentHomeState: string,
  collegeState: string,
  requestedQuota?: string | null,
): boolean {
  if (requestedQuota && requestedQuota.trim()) {
    const cleanReq = requestedQuota.trim().toUpperCase();
    return !recordQuota || recordQuota.trim().toUpperCase() === cleanReq;
  }

  if (!recordQuota) return true; // unspecified quota applies broadly

  const cleanRec = recordQuota.trim().toUpperCase();
  if (cleanRec === 'AI' || cleanRec === 'ALL INDIA') return true;

  const isSameState =
    normalizeStateName(studentHomeState) === normalizeStateName(collegeState);

  if (isSameState) {
    return cleanRec === 'HS' || cleanRec === 'HOME STATE';
  } else {
    return cleanRec === 'OS' || cleanRec === 'OTHER STATE';
  }
}

/**
 * Matches gender pool:
 *   • Female candidates match "Female-only (including Supernumerary)" and "Gender-Neutral".
 *   • Gender-Neutral candidates match "Gender-Neutral" and null/unspecified.
 */
export function matchesGenderPool(
  recordGenderPool: string | null | undefined,
  requestedGenderPool?: string,
): boolean {
  if (!recordGenderPool) return true;

  const cleanReq = (requestedGenderPool || 'Gender-Neutral').trim().toLowerCase();
  const cleanRec = recordGenderPool.trim().toLowerCase();

  const isFemale = cleanReq.includes('female');

  if (isFemale) {
    // Female applicants are eligible for both Gender-Neutral and Female-Only seats
    return true;
  }

  // Non-female / gender-neutral applicants can only match Gender-Neutral seats
  return cleanRec.includes('neutral') || !cleanRec.includes('female');
}

/**
 * Checks optional student preference filters:
 *   • preferredStates: college state must match one of the preferred states.
 *   • preferredStreams: program stream must match one of the preferred streams.
 *   • branchKeywords: program name must contain at least one branch keyword.
 */
export function matchesPreferences(
  collegeState: string,
  programStream: string | null | undefined,
  programName: string,
  input: PredictorInput,
): boolean {
  // 1. Preferred States
  if (input.preferredStates && input.preferredStates.length > 0) {
    const normCollegeState = normalizeStateName(collegeState);
    const matchesState = input.preferredStates.some(
      (s) => normalizeStateName(s) === normCollegeState,
    );
    if (!matchesState) return false;
  }

  // 2. Preferred Streams
  if (input.preferredStreams && input.preferredStreams.length > 0 && programStream) {
    const normStream = programStream.trim().toLowerCase();
    const matchesStream = input.preferredStreams.some(
      (st) => st.trim().toLowerCase() === normStream,
    );
    if (!matchesStream) return false;
  }

  // 3. Branch Keywords
  if (input.branchKeywords && input.branchKeywords.length > 0) {
    const normProgName = programName.trim().toLowerCase();
    const matchesKeyword = input.branchKeywords.some((kw) =>
      normProgName.includes(kw.trim().toLowerCase()),
    );
    if (!matchesKeyword) return false;
  }

  return true;
}

// ── 4. AGGREGATION & BUCKETING PIPELINE ────────────────────────────────────────

/**
 * Parses numeric round index from round string (e.g. "Round 6" -> 6, "Round 1" -> 1).
 */
export function extractRoundNumber(roundStr?: string | null): number {
  if (!roundStr) return 1;
  const match = roundStr.match(/\d+/);
  return match ? parseInt(match[0], 10) : 1;
}

/**
 * Groups raw cutoff records by college and programme, resolves multi-year cutoffs,
 * calculates Safe/Target/Reach buckets and 3-year historical trends.
 */
export function groupAndBucketCutoffs(
  records: RawCutoffRecord[],
  input: PredictorInput,
  config: PredictorConfig = PREDICTOR_CONFIG,
): GroupedPredictionResult {
  // Group key: `${college_id}__${program_id || program_name.toLowerCase()}`
  const groups = new Map<string, RawCutoffRecord[]>();

  for (const r of records) {
    if (!r.closing_rank || r.closing_rank <= 0) continue;

    // Filter by category
    if (!matchesCategory(r.seat_category, input.category)) continue;

    // Filter by quota
    if (!matchesQuota(r.quota, input.homeState, r.college_state, input.quota)) continue;

    // Filter by gender pool
    if (!matchesGenderPool(r.gender_pool, input.genderPool)) continue;

    // Filter by preferences
    if (!matchesPreferences(r.college_state, r.program_stream, r.program_name, input)) continue;

    const progKey = (r.program_id || r.program_name).trim().toLowerCase();
    const key = `${r.college_id}__${progKey}`;

    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key)!.push(r);
  }

  const predictions: ProgrammePrediction[] = [];
  let totalSafe = 0;
  let totalTarget = 0;
  let totalReach = 0;
  const uniqueColleges = new Set<string>();

  for (const [, rows] of groups) {
    if (rows.length === 0) continue;

    const first = rows[0];

    // Find the latest year present in the group
    const yearsPresent = Array.from(new Set(rows.map((row) => row.year))).sort((a, b) => b - a);
    const latestYear = yearsPresent[0];

    // Among records of the latest year, find the one with the highest round (final counseling round)
    const latestYearRows = rows.filter((row) => row.year === latestYear);
    latestYearRows.sort((a, b) => extractRoundNumber(b.round) - extractRoundNumber(a.round));
    const primaryRecord = latestYearRows[0];
    const primaryClosingRank = primaryRecord.closing_rank;

    // Classify into bucket
    const classification = classifyBucket(input.rank, primaryClosingRank, config);
    if (classification.excluded || !classification.bucket) {
      continue;
    }

    // Historical points for trend (up to latest 3 available years)
    const historicalPoints: Array<{ year: number; closingRank: number }> = [];
    for (const yr of yearsPresent.slice(0, config.thresholds.maxHistoricalYears)) {
      const yrRows = rows.filter((row) => row.year === yr);
      yrRows.sort((a, b) => extractRoundNumber(b.round) - extractRoundNumber(a.round));
      if (yrRows[0]) {
        historicalPoints.push({ year: yr, closingRank: yrRows[0].closing_rank });
      }
    }

    const trendResult = calculateTrend(historicalPoints, config);

    // Format all available historical closing ranks
    const closingRanksSummary: YearlyCutoff[] = rows
      .sort((a, b) => {
        if (b.year !== a.year) return b.year - a.year;
        return extractRoundNumber(b.round) - extractRoundNumber(a.round);
      })
      .map((row) => ({
        year: row.year,
        round: row.round || null,
        closing_rank: row.closing_rank,
        opening_rank: row.opening_rank || null,
        quota: row.quota || null,
        seat_category: row.seat_category || null,
        gender_pool: row.gender_pool || null,
        source_name: row.source_name,
        source_url: row.source_url || null,
        verified_status: row.verified_status,
      }));

    if (classification.bucket === 'safe') totalSafe++;
    else if (classification.bucket === 'target') totalTarget++;
    else if (classification.bucket === 'reach') totalReach++;

    uniqueColleges.add(first.college_id);

    predictions.push({
      college: {
        id: first.college_id,
        name: first.college_name,
        slug: first.college_slug,
        state: first.college_state,
        district: first.college_district || null,
        city: first.college_city || null,
        college_type: first.college_type || null,
        management: first.management || null,
        latest_nirf_rank: first.latest_nirf_rank || null,
        nirf_category: first.nirf_category || null,
      },
      programme: {
        id: first.program_id || null,
        name: first.program_name,
        stream: first.program_stream || null,
        degree_level: first.degree_level || null,
      },
      bucket: classification.bucket,
      primary_closing_rank: primaryClosingRank,
      primary_year: latestYear,
      primary_round: primaryRecord.round || null,
      cutoff_ratio: classification.ratio,
      trend: trendResult.trend,
      trend_description: trendResult.description,
      how_we_calculated: classification.how_we_calculated,
      closing_ranks: closingRanksSummary,
    });
  }

  // Stable ordering:
  // 1. Bucket priority: safe (1) -> target (2) -> reach (3)
  // 2. Cutoff ratio ascending (within same bucket, smaller ratio = safer)
  // 3. College latest NIRF rank (ranked before unranked)
  // 4. College name alphabetical
  const bucketOrder: Record<PredictionBucket, number> = { safe: 1, target: 2, reach: 3 };

  predictions.sort((a, b) => {
    if (bucketOrder[a.bucket] !== bucketOrder[b.bucket]) {
      return bucketOrder[a.bucket] - bucketOrder[b.bucket];
    }
    if (Math.abs(a.cutoff_ratio - b.cutoff_ratio) > 0.001) {
      return a.cutoff_ratio - b.cutoff_ratio;
    }
    const aRank = a.college.latest_nirf_rank ?? 999999;
    const bRank = b.college.latest_nirf_rank ?? 999999;
    if (aRank !== bRank) {
      return aRank - bRank;
    }
    return a.college.name.localeCompare(b.college.name);
  });

  return {
    items: predictions,
    summary: {
      total_colleges: uniqueColleges.size,
      total_programmes: predictions.length,
      total_safe: totalSafe,
      total_target: totalTarget,
      total_reach: totalReach,
    },
  };
}
