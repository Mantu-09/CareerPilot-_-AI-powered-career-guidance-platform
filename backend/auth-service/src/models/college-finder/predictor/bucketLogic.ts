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
  rank?: number;
  score?: number;
  rankKind?: 'rank' | 'score' | 'percentile';
  categoryRank?: number | null;
  category: string;
  homeState: string;
  genderPool?: string;
  quota?: string | null;
  stateQuota?: string;
  homeUniversity?: string;
  subReservations?: string[];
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
  opening_score?: number | null;
  closing_score?: number | null;
  rank_kind?: string | null;
  source_id?: string;
  source_name: string;
  source_url?: string | null;
  verified_status: string;
  rank_basis?: 'common_rank' | 'category_rank' | null;
}

export interface YearlyCutoff {
  year: number;
  round: string | null;
  closing_rank: number;
  opening_rank?: number | null;
  opening_score?: number | null;
  closing_score?: number | null;
  rank_kind?: string | null;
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
  rank_basis?: 'common_rank' | 'category_rank';
}

export interface PredictionSummary {
  total_colleges: number;
  total_programmes: number;
  total_safe: number;
  total_target: number;
  total_reach: number;
  excluded_missing_category_rank?: number;
  excluded_unknown_rank_basis?: number;
  notices?: string[];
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
  rankBasisLabel: string = 'rank',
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
      how_we_calculated: `Your ${rankBasisLabel} ${formattedRank} is within 85% of closing rank ${formattedClosing} (cutoff ratio ${ratio.toFixed(2)}), classifying this programme as Safe.`,
      excluded: false,
    };
  }

  if (rank <= targetThreshold * closingRank) {
    return {
      bucket: 'target',
      ratio,
      how_we_calculated: `Your ${rankBasisLabel} ${formattedRank} is close to closing rank ${formattedClosing} (cutoff ratio ${ratio.toFixed(2)} <= 1.05), classifying this programme as Target.`,
      excluded: false,
    };
  }

  if (rank <= reachThreshold * closingRank) {
    return {
      bucket: 'reach',
      ratio,
      how_we_calculated: `Your ${rankBasisLabel} ${formattedRank} is slightly beyond closing rank ${formattedClosing} (cutoff ratio ${ratio.toFixed(2)} <= 1.25), classifying this programme as Reach (dependent on subsequent counseling rounds).`,
      excluded: false,
    };
  }

  return {
    ratio,
    how_we_calculated: `Your ${rankBasisLabel} ${formattedRank} exceeds 125% of closing rank ${formattedClosing} (cutoff ratio ${ratio.toFixed(2)} > 1.25). Excluded.`,
    excluded: true,
  };
}

/**
 * Classifies a score-based candidate programme (e.g. TNEA out of 200).
 * In score-based systems: higher score = better merit (e.g. 200 is best).
 */
export function classifyBucketScore(
  score: number,
  closingScore: number,
  scoreMax: number = 200,
): BucketClassification {
  if (closingScore === undefined || closingScore === null || score === undefined || score === null) {
    return {
      ratio: 0,
      how_we_calculated: 'Invalid score or closing score value.',
      excluded: true,
    };
  }

  const scoreDiff = score - closingScore;
  const formattedScore = score.toFixed(2);
  const formattedClosing = closingScore.toFixed(2);
  const ratio = closingScore > 0 ? Math.round((score / closingScore) * 100) / 100 : 1;

  if (scoreDiff >= 1.5) {
    return {
      bucket: 'safe',
      ratio,
      how_we_calculated: `Your aggregate score ${formattedScore} is comfortably above the cutoff mark ${formattedClosing} (+${scoreDiff.toFixed(2)} pts), classifying this programme as Safe.`,
      excluded: false,
    };
  }

  if (scoreDiff >= -1.0) {
    return {
      bucket: 'target',
      ratio,
      how_we_calculated: `Your aggregate score ${formattedScore} is competitive with the cutoff mark ${formattedClosing} (${scoreDiff >= 0 ? '+' : ''}${scoreDiff.toFixed(2)} pts), classifying this programme as Target.`,
      excluded: false,
    };
  }

  if (scoreDiff >= -3.5) {
    return {
      bucket: 'reach',
      ratio,
      how_we_calculated: `Your aggregate score ${formattedScore} is within reach of the cutoff mark ${formattedClosing} (${scoreDiff.toFixed(2)} pts), classifying this programme as Reach.`,
      excluded: false,
    };
  }

  return {
    ratio,
    how_we_calculated: `Your aggregate score ${formattedScore} is below the cutoff mark ${formattedClosing} by ${Math.abs(scoreDiff).toFixed(2)} pts. Excluded.`,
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
  // Group key: `${college_id}__${program_id || program_name.toLowerCase()}__${rank_basis}`
  const groups = new Map<string, RawCutoffRecord[]>();
  let excludedMissingCategoryRank = 0;
  let excludedUnknownRankBasis = 0;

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

    // Rank basis safety checks:
    // 1. Exclude rows with unknown / NULL rank_basis
    if (!r.rank_basis) {
      excludedUnknownRankBasis++;
      continue;
    }

    // 2. For category_rank rows, exclude if student did not supply a valid category rank
    if (r.rank_basis === 'category_rank' && (!input.categoryRank || input.categoryRank <= 0)) {
      excludedMissingCategoryRank++;
      continue;
    }

    const progKey = (r.program_id || r.program_name).trim().toLowerCase();
    const key = `${r.college_id}__${progKey}__${r.rank_basis}`;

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
    const isScore = primaryRecord.rank_kind === 'score';
    const primaryClosingRank = primaryRecord.closing_rank;
    const primaryClosingScore = primaryRecord.closing_score;

    const effectiveRank =
      primaryRecord.rank_basis === 'category_rank'
        ? Number(input.categoryRank)
        : Number(input.rank);
    const rankBasisLabel =
      primaryRecord.rank_basis === 'category_rank'
        ? 'Category Rank'
        : 'Common Rank (CRL)';

    // Classify into bucket
    const classification = isScore
      ? classifyBucketScore(Number(input.score ?? input.rank), Number(primaryClosingScore ?? primaryClosingRank))
      : classifyBucket(effectiveRank, primaryClosingRank, config, rankBasisLabel);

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
      rank_basis: primaryRecord.rank_basis || undefined,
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

  const notices: string[] = [];
  if (excludedMissingCategoryRank > 0) {
    notices.push(
      `Seat allocations for reserved categories (EWS, OBC-NCL, SC, ST) use Category Ranks according to official JoSAA rules. Provide your Category Rank to evaluate ${excludedMissingCategoryRank} category-specific cutoff records.`
    );
  }
  if (excludedUnknownRankBasis > 0) {
    notices.push(
      `${excludedUnknownRankBasis} cutoff records with specialized or undefined rank basis (such as PwD sub-category ranks) were excluded to maintain prediction safety.`
    );
  }

  return {
    items: predictions,
    summary: {
      total_colleges: uniqueColleges.size,
      total_programmes: predictions.length,
      total_safe: totalSafe,
      total_target: totalTarget,
      total_reach: totalReach,
      excluded_missing_category_rank: excludedMissingCategoryRank,
      excluded_unknown_rank_basis: excludedUnknownRankBasis,
      notices,
    },
  };
}
