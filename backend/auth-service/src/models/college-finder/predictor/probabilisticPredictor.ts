/**
 * College Finder — Probabilistic Predictor Engine (Predictor v2)
 *
 * Implements calibrated log-normal probability prediction using precomputed
 * parameters from cf_cutoff_model_params, backed by the pure eligibility engine.
 *
 * Latency target: p95 < 400ms via indexed precomputed parameters table.
 */

import { Sequelize } from 'sequelize';
import sequelize from '../../../config/database';
import { selectRows } from '../db-helpers';
import {
  StudentProfile,
  isCandidateEligible,
  getEligibleCombinations,
  normalizeCategory,
  normalizeGender,
} from './eligibilityEngine';
import {
  ProbabilityBand,
  ConfidenceLevel,
  ModelSpecSignature,
  CURRENT_MODEL_SPEC,
  ModelVersionMismatchError,
  computeModelParamsChecksum,
  calculateAdmissionProbability,
  calculateRankDeltas,
  getFrequencyDescription,
  WhatIfScenario,
  ModelFitParameters,
  CURRENT_MODEL_VERSION,
} from './statisticalModel';

export interface ExamCoveragePolicyResult {
  supported: boolean;
  normalizedExam?: 'JEE-Main' | 'JEE-Advanced';
  reason?: 'insufficient_data';
  message?: string;
}

const INCOMPLETE_COUNSELLING_BODIES = new Set([
  'uptac',
  'kea-neet',
  'kea',
  'maha-neet',
  'tndme-neet',
  'tndme',
  'mcc',
  'mht-cet',
  'kcet',
  'tnea',
  'wbjee',
  'clat',
  'ailet',
  'cuet',
  'du csas',
  'csas',
  'csab',
  'jac',
]);

/**
 * Only full multi-year JoSAA cycles (JEE-Main & JEE-Advanced) support probabilistic odds.
 * Sample-only state/law/CUET boards and single-cycle NEET-UG/MCC boards are strictly refused.
 */
export function assessExamCoveragePolicy(
  exam: string,
  counsellingBody?: string | null,
): ExamCoveragePolicyResult {
  const rawExam = (exam || '').trim().toLowerCase();
  const rawBody = (counsellingBody || '').trim().toLowerCase();

  if (
    rawBody &&
    (INCOMPLETE_COUNSELLING_BODIES.has(rawBody) ||
      Array.from(INCOMPLETE_COUNSELLING_BODIES).some((b) => rawBody.includes(b)))
  ) {
    return {
      supported: false,
      reason: 'insufficient_data',
      message: `Not enough full multi-year historical data for ${counsellingBody}: sample or single-cycle coverage cannot support statistical admission odds. Automated admission probabilities and percentages are refused rather than guessed.`,
    };
  }

  if (
    rawExam === 'jee-advanced' ||
    rawExam === 'jee advanced' ||
    rawExam === 'jee_advanced' ||
    rawExam === 'jeeadvanced' ||
    rawExam === 'jee-adv'
  ) {
    return { supported: true, normalizedExam: 'JEE-Advanced' };
  }

  if (
    rawExam === 'jee-main' ||
    rawExam === 'jee main' ||
    rawExam === 'jee_main' ||
    rawExam === 'jeemain' ||
    rawExam === 'josaa'
  ) {
    return { supported: true, normalizedExam: 'JEE-Main' };
  }

  return {
    supported: false,
    reason: 'insufficient_data',
    message: `Not enough full multi-year historical data for "${exam || 'unknown exam'}": only JoSAA multi-year JEE archives support probabilistic modeling; sample or single-cycle boards (including NEET-UG, KEA-NEET, MAHA-NEET, TNDME-NEET, CLAT, AILET, CUET, KCET, MHT-CET, TNEA, WBJEE, UPTAC) are refused automated percentages.`,
  };
}

const PREDICTOR_CONSISTENCY_TTL_MS = 10 * 60 * 1000;
const consistencyCacheBySeq = new WeakMap<Sequelize, Map<string, number>>();
const inFlightConsistencyBySeq = new WeakMap<Sequelize, Map<string, Promise<void>>>();
let cacheGeneration = 0;

export function clearPredictorConsistencyCache(): void {
  // WeakMap cannot be cleared wholesale, so bump generation counter
  cacheGeneration++;
}

/**
 * Runtime integrity gate: guarantees cf_cutoff_model_params rows in DB exactly match
 * compiled code constants (modelVersion, VARIANCE_INFLATION_FACTOR, CALIBRATION_KNOTS checksum).
 * Checks against DB at most once per 10 minutes per Sequelize instance & spec checksum,
 * coalescing concurrent callers so cache misses/TTL expiries never stampede DB.
 */
export async function verifyPredictorModelConsistency(
  seq: Sequelize = sequelize,
  expectedSpec: ModelSpecSignature = CURRENT_MODEL_SPEC,
  options: { bypassCache?: boolean } = {},
): Promise<void> {
  const expectedChecksum = computeModelParamsChecksum(expectedSpec);
  const cacheKey = `${cacheGeneration}:${expectedSpec.modelVersion}:${expectedSpec.varianceInflationFactor}:${expectedChecksum}`;
  if (!options.bypassCache) {
    const seqMap = consistencyCacheBySeq.get(seq);
    const expiresAt = seqMap?.get(cacheKey);
    if (expiresAt !== undefined && Date.now() < expiresAt) {
      return;
    }
    const existingFlight = inFlightConsistencyBySeq.get(seq)?.get(cacheKey);
    if (existingFlight) {
      return existingFlight;
    }
  }

  const runCheck = async () => {
    const rows = await selectRows<{
      model_version: string;
      variance_inflation_factor: number | null;
      calibration_checksum: string | null;
    }>(
      seq,
      `SELECT DISTINCT model_version, variance_inflation_factor, calibration_checksum
       FROM cf_cutoff_model_params;`,
      {},
    );

    if (rows.length === 0) {
      throw new ModelVersionMismatchError(
        'Predictor model parameters table (cf_cutoff_model_params) is empty; refusing to serve odds.',
      );
    }

    if (rows.length > 1) {
      throw new ModelVersionMismatchError(
        `Multiple or inconsistent model versions present in cf_cutoff_model_params (${rows.map((r) => r.model_version).join(', ')}); refusing to serve odds.`,
      );
    }

    const dbRow = rows[0];
    const dbVif = dbRow.variance_inflation_factor !== null && dbRow.variance_inflation_factor !== undefined
      ? Number(dbRow.variance_inflation_factor)
      : NaN;

    if (
      dbRow.model_version !== expectedSpec.modelVersion ||
      !Number.isFinite(dbVif) ||
      Math.abs(dbVif - expectedSpec.varianceInflationFactor) > 1e-9 ||
      dbRow.calibration_checksum !== expectedChecksum
    ) {
      throw new ModelVersionMismatchError(
        `Model version / calibration parameter mismatch between code (${expectedSpec.modelVersion}, k=${expectedSpec.varianceInflationFactor}, sig=${expectedChecksum.slice(0, 12)}) and DB (${dbRow.model_version}, k=${dbRow.variance_inflation_factor}, sig=${String(dbRow.calibration_checksum || 'null').slice(0, 12)}); refusing to serve odds.`,
      );
    }

    let seqMap = consistencyCacheBySeq.get(seq);
    if (!seqMap) {
      seqMap = new Map<string, number>();
      consistencyCacheBySeq.set(seq, seqMap);
    }
    seqMap.set(cacheKey, Date.now() + PREDICTOR_CONSISTENCY_TTL_MS);
  };

  if (options.bypassCache) {
    return runCheck();
  }

  let flightMap = inFlightConsistencyBySeq.get(seq);
  if (!flightMap) {
    flightMap = new Map<string, Promise<void>>();
    inFlightConsistencyBySeq.set(seq, flightMap);
  }
  const promise = runCheck().finally(() => {
    flightMap?.delete(cacheKey);
  });
  flightMap.set(cacheKey, promise);
  return promise;
}

export interface PredictorV2Input {
  exam: string;
  counsellingBody?: string | null;
  collegeId?: string | null;
  rank: number;
  categoryRank?: number | null;
  category: string;
  gender?: string;
  homeState: string;
  genderPool?: string;
  quota?: string | null;
  round?: string; // 'final' (default) or '1', etc.
  preferredStreams?: string[];
  preferredStates?: string[];
  branchKeywords?: string[];
  page?: number;
  limit?: number;
  sortBy?: 'chance' | 'nirf' | 'rank';
  sortOrder?: 'asc' | 'desc';
}

export interface ProgrammePredictionV2 {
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
  seat: {
    quota: string;
    seat_type: string;
    gender_pool: string;
    round: string;
    rank_basis: 'common_rank' | 'category_rank';
  };
  probability: {
    value: number; // 0.0 to 1.0
    percent: number | null; // e.g. 78 (null when insufficient_data)
    band: ProbabilityBand;
    band_label: string;
    frequency_text: string;
    confidence_level: ConfidenceLevel;
    confidence_score: number;
    how_we_calculated: string;
    is_sufficient_data: boolean;
  };
  model_params: {
    mu_log: number;
    sigma_log: number;
    trend_log: number;
    projected_median_rank: number;
    last_year_closing_rank: number;
    data_points_count: number;
    years_range: string;
    is_shrunk: boolean;
  };
  scenarios: WhatIfScenario[];
  trust_receipt: {
    source: string;
    model_version: string;
    governance_notice: string;
  };
}

export interface PredictorV2Summary {
  total_eligible: number;
  total_colleges: number;
  safe_count: number;
  very_likely_count: number;
  likely_count: number;
  borderline_count: number;
  unlikely_count: number;
  long_shot_count: number;
  insufficient_data_count: number;
  missing_category_rank_notice?: string;
  execution_time_ms: number;
}

export interface PredictorV2Result {
  status?: 'available' | 'insufficient_data';
  refused?: boolean;
  message?: string;
  items: ProgrammePredictionV2[];
  summary: PredictorV2Summary;
  pagination: {
    page: number;
    limit: number;
    total_pages: number;
    total_items: number;
  };
}

interface RawParamJoinedRow {
  param_id: string;
  model_version: string;
  college_id: string;
  college_name: string;
  college_slug: string;
  college_state: string;
  college_district: string | null;
  college_city: string | null;
  college_type: string | null;
  management: string | null;
  latest_nirf_rank: number | null;
  latest_nirf_band: string | null;
  program_id: string | null;
  program_name: string;
  program_stream: string | null;
  degree_level: string | null;
  program_name_raw: string;
  exam_code: string;
  quota: string;
  seat_type: string;
  gender_pool: string;
  round: string;
  data_points_count: number;
  year_min: number;
  year_max: number;
  mu_log: number;
  sigma_log: number;
  trend_log: number;
  is_shrunk: boolean;
  confidence_score: number;
  confidence_level: string;
  last_year_closing_rank: number;
  intake_seats: number | null;
}

export async function predictCollegesV2(
  input: PredictorV2Input,
  seq: Sequelize = sequelize,
  modelVersion: string = CURRENT_MODEL_VERSION,
  expectedSpec: ModelSpecSignature = CURRENT_MODEL_SPEC,
): Promise<PredictorV2Result> {
  const startTime = Date.now();

  if (modelVersion !== expectedSpec.modelVersion) {
    throw new ModelVersionMismatchError(
      `Requested model version "${modelVersion}" does not match compiled code model version "${expectedSpec.modelVersion}".`,
    );
  }

  // Runtime check: code constants (modelVersion, VARIANCE_INFLATION_FACTOR, CALIBRATION_KNOTS) must match DB
  await verifyPredictorModelConsistency(seq, expectedSpec);

  const page = Math.max(1, input.page || 1);
  const limit = Math.min(100, Math.max(1, input.limit || 20));

  // Enforce multi-year full coverage gate BEFORE querying/scoring any series
  const coveragePolicy = assessExamCoveragePolicy(input.exam, input.counsellingBody);
  if (!coveragePolicy.supported || !coveragePolicy.normalizedExam) {
    return {
      status: 'insufficient_data',
      refused: true,
      message: coveragePolicy.message,
      items: [],
      summary: {
        total_eligible: 0,
        total_colleges: 0,
        safe_count: 0,
        very_likely_count: 0,
        likely_count: 0,
        borderline_count: 0,
        unlikely_count: 0,
        long_shot_count: 0,
        insufficient_data_count: 0,
        execution_time_ms: Date.now() - startTime,
      },
      pagination: {
        page: 1,
        limit,
        total_pages: 1,
        total_items: 0,
      },
    };
  }

  const normalizedExam = coveragePolicy.normalizedExam;

  const profile: StudentProfile = {
    exam: input.exam,
    rank: Number(input.rank),
    categoryRank: input.categoryRank ? Number(input.categoryRank) : null,
    category: input.category,
    gender: input.gender || 'male',
    domicileState: input.homeState,
    isPwD: input.category?.toUpperCase().includes('PWD') || false,
  };

  const targetRound = input.round || 'final';

  // Determine eligible seat types and gender pools to filter at query time
  const normCat = normalizeCategory(profile.category);
  const eligibleSeatTypes: string[] = ['OPEN', 'Open'];
  if (profile.isPwD) {
    eligibleSeatTypes.push('OPEN (PwD)', 'Open PwD');
  }
  if (normCat !== 'OPEN' && profile.categoryRank && profile.categoryRank > 0) {
    const catStr = normCat === 'GEN-EWS' ? 'EWS' : normCat;
    eligibleSeatTypes.push(catStr, normCat);
    if (normCat === 'GEN-EWS') eligibleSeatTypes.push('GEN-EWS');
    if (profile.isPwD) {
      eligibleSeatTypes.push(`${catStr} (PwD)`, `${normCat} (PwD)`, `${catStr} PwD`);
    }
  }

  const normGen = normalizeGender(profile.gender);
  const eligibleGenderPools: string[] = ['Gender-Neutral'];
  if (normGen === 'female') {
    eligibleGenderPools.push('Female-only (including Supernumerary)', 'Female-only');
  }

  // 1. Query precomputed parameters for this exam, round, and eligible pools
  const sql = `
    SELECT
      p.id AS param_id,
      p.model_version,
      p.college_id,
      c.name AS college_name,
      c.slug AS college_slug,
      c.state AS college_state,
      c.district AS college_district,
      c.city AS college_city,
      c.college_type,
      c.management,
      c.latest_nirf_rank,
      c.latest_nirf_band,
      NULL AS program_id,
      p.program_name_raw AS program_name,
      NULL AS program_stream,
      NULL AS degree_level,
      p.program_name_raw,
      p.exam_code,
      p.quota,
      p.seat_type,
      p.gender_pool,
      p.round,
      p.data_points_count,
      p.year_min,
      p.year_max,
      p.mu_log,
      p.sigma_log,
      p.trend_log,
      p.is_shrunk,
      p.confidence_score,
      p.confidence_level,
      p.last_year_closing_rank,
      p.intake_seats
    FROM cf_cutoff_model_params p
    JOIN cf_colleges c ON c.id = p.college_id
    WHERE p.model_version = :modelVersion
      AND p.exam_code = :normalizedExam
      AND p.round = :round
      AND p.seat_type IN (:eligibleSeatTypes)
      AND p.gender_pool IN (:eligibleGenderPools)
      ${input.collegeId ? 'AND p.college_id = :collegeId' : ''}
      ${input.quota ? 'AND UPPER(p.quota) = UPPER(:quota)' : ''}
      AND c.status != 'hidden';
  `;

  const rows = await selectRows<RawParamJoinedRow>(seq, sql, {
    modelVersion,
    normalizedExam,
    round: targetRound,
    eligibleSeatTypes,
    eligibleGenderPools,
    ...(input.collegeId ? { collegeId: input.collegeId } : {}),
    ...(input.quota ? { quota: input.quota } : {}),
  });

  // 2. Evaluate eligibility and probabilities
  const matchedItems: ProgrammePredictionV2[] = [];
  let veryLikelyCount = 0;
  let likelyCount = 0;
  let borderlineCount = 0;
  let unlikelyCount = 0;
  let longShotCount = 0;
  let insufficientDataCount = 0;
  const collegesSet = new Set<string>();

  for (const r of rows) {
    // State filters
    if (input.preferredStates && input.preferredStates.length > 0) {
      const matchState = input.preferredStates.some(
        (st) => st.trim().toLowerCase() === (r.college_state || '').trim().toLowerCase(),
      );
      if (!matchState) continue;
    }

    // Branch / Keyword filters
    if (input.branchKeywords && input.branchKeywords.length > 0) {
      const pName = (r.program_name || '').toLowerCase();
      const matchKeyword = input.branchKeywords.some((kw) => pName.includes(kw.trim().toLowerCase()));
      if (!matchKeyword) continue;
    }

    // Eligibility check
    const elig = isCandidateEligible(profile, {
      collegeName: r.college_name,
      collegeState: r.college_state,
      instituteType: r.college_type || undefined,
      quota: r.quota,
      seatType: r.seat_type,
      genderPool: r.gender_pool,
    });

    if (!elig.eligible || elig.effectiveRank === null || elig.effectiveRank === undefined) {
      continue;
    }

    collegesSet.add(r.college_id);

    // Compute probability
    const fitParams: ModelFitParameters = {
      muLog: r.mu_log,
      sigmaLog: r.sigma_log,
      trendLog: r.trend_log,
      isShrunk: r.is_shrunk,
      dataPointsCount: r.data_points_count,
      yearMin: r.year_min,
      yearMax: r.year_max,
      confidenceScore: r.confidence_score,
      confidenceLevel: r.confidence_level as ConfidenceLevel,
      lastYearClosingRank: r.last_year_closing_rank,
      intakeSeats: r.intake_seats,
    };

    const rankBasisLabel = elig.rankBasisUsed === 'category_rank' ? 'Category Rank' : 'Common Rank (CRL)';
    const probRes = calculateAdmissionProbability(elig.effectiveRank, fitParams, rankBasisLabel);

    // Aggregate counts
    if (probRes.probabilityBand === 'very_likely') veryLikelyCount++;
    else if (probRes.probabilityBand === 'likely') likelyCount++;
    else if (probRes.probabilityBand === 'borderline') borderlineCount++;
    else if (probRes.probabilityBand === 'unlikely') unlikelyCount++;
    else if (probRes.probabilityBand === 'long_shot') longShotCount++;
    else if (probRes.probabilityBand === 'insufficient_data') insufficientDataCount++;

    // Compute what-if rank deltas (+/- 500, +/- 1000)
    const scenarios = calculateRankDeltas(elig.effectiveRank, fitParams, [-1000, -500, +500, +1000]);

    matchedItems.push({
      college: {
        id: r.college_id,
        name: r.college_name,
        slug: r.college_slug,
        state: r.college_state,
        district: r.college_district,
        city: r.college_city,
        college_type: r.college_type,
        management: r.management,
        latest_nirf_rank: r.latest_nirf_rank,
        nirf_category: r.latest_nirf_band,
      },
      programme: {
        id: r.program_id,
        name: r.program_name,
        stream: r.program_stream,
        degree_level: r.degree_level,
      },
      seat: {
        quota: r.quota,
        seat_type: r.seat_type,
        gender_pool: r.gender_pool,
        round: r.round,
        rank_basis: elig.rankBasisUsed || 'common_rank',
      },
      probability: {
        value: probRes.probability,
        percent: probRes.probabilityPercent,
        band: probRes.probabilityBand,
        band_label: probRes.bandLabel,
        frequency_text: probRes.frequencyText || getFrequencyDescription(probRes.probabilityBand),
        confidence_level: probRes.confidenceLevel,
        confidence_score: probRes.confidenceScore,
        how_we_calculated: probRes.howWeCalculated,
        is_sufficient_data: probRes.isSufficientData,
      },
      model_params: {
        mu_log: r.mu_log,
        sigma_log: r.sigma_log,
        trend_log: r.trend_log,
        projected_median_rank: Math.round(Math.exp(r.mu_log)),
        last_year_closing_rank: r.last_year_closing_rank,
        data_points_count: r.data_points_count,
        years_range: `${r.year_min}-${r.year_max}`,
        is_shrunk: r.is_shrunk,
      },
      scenarios,
      trust_receipt: {
        source: 'Official JoSAA Counseling Archives (2022-2026)',
        model_version: r.model_version,
        governance_notice:
          'Calibrated admission likelihood from log-normal historical closing ranks and PAV empirical calibration. Does not guarantee admission.',
      },
    });
  }

  // If every matched series in the query has < 2 historical years (insufficient_data),
  // refuse returning percentages or ranked odds cleanly.
  if (matchedItems.length > 0 && insufficientDataCount === matchedItems.length) {
    return {
      status: 'insufficient_data',
      refused: true,
      message:
        'Not enough historical data (fewer than 2 counselling cycles) for the selected programme series. Automated admission probabilities and percentages are refused rather than guessed.',
      items: [],
      summary: {
        total_eligible: matchedItems.length,
        total_colleges: collegesSet.size,
        safe_count: 0,
        very_likely_count: 0,
        likely_count: 0,
        borderline_count: 0,
        unlikely_count: 0,
        long_shot_count: 0,
        insufficient_data_count: insufficientDataCount,
        execution_time_ms: Date.now() - startTime,
      },
      pagination: {
        page: 1,
        limit,
        total_pages: 1,
        total_items: 0,
      },
    };
  }

  // Filter out individual insufficient_data series so scored listings NEVER carry insufficient items;
  // insufficient_data series are refused when queried directly and withheld from scored cards.
  const scoredItems = matchedItems.filter((it) => it.probability.is_sufficient_data);

  // 3. Sorting
  const sortBy = input.sortBy || 'chance';
  const sortOrder = input.sortOrder || 'desc';

  scoredItems.sort((a, b) => {
    if (sortBy === 'chance') {
      const diff = b.probability.value - a.probability.value;
      if (Math.abs(diff) > 0.001) return sortOrder === 'desc' ? diff : -diff;
      // Secondary: NIRF rank
      const nirfA = a.college.latest_nirf_rank ?? 99999;
      const nirfB = b.college.latest_nirf_rank ?? 99999;
      return nirfA - nirfB;
    }
    if (sortBy === 'nirf') {
      const nirfA = a.college.latest_nirf_rank ?? 99999;
      const nirfB = b.college.latest_nirf_rank ?? 99999;
      return sortOrder === 'asc' ? nirfA - nirfB : nirfB - nirfA;
    }
    if (sortBy === 'rank') {
      const rankA = a.model_params.projected_median_rank;
      const rankB = b.model_params.projected_median_rank;
      return sortOrder === 'asc' ? rankA - rankB : rankB - rankA;
    }
    return 0;
  });

  // 4. Pagination
  const totalItems = scoredItems.length;
  const totalPages = Math.ceil(totalItems / limit) || 1;
  const offset = (page - 1) * limit;
  const paginatedItems = scoredItems.slice(offset, offset + limit);

  // Missing category rank notice
  let missingCategoryRankNotice: string | undefined;
  const userCat = normalizeCategory(input.category);
  if (userCat !== 'OPEN' && (!input.categoryRank || input.categoryRank <= 0)) {
    missingCategoryRankNotice = `You entered category "${input.category}" without specifying your Category Rank. Only OPEN category seats (which use CRL rank) were evaluated. Enter your Category Rank to unlock ${userCat}-reserved seat evaluations.`;
  }

  const executionTimeMs = Date.now() - startTime;

  return {
    status: 'available',
    refused: false,
    items: paginatedItems,
    summary: {
      total_eligible: matchedItems.length,
      total_colleges: collegesSet.size,
      safe_count: veryLikelyCount,
      very_likely_count: veryLikelyCount,
      likely_count: likelyCount,
      borderline_count: borderlineCount,
      unlikely_count: unlikelyCount,
      long_shot_count: longShotCount,
      insufficient_data_count: insufficientDataCount,
      missing_category_rank_notice: missingCategoryRankNotice,
      execution_time_ms: executionTimeMs,
    },
    pagination: {
      page,
      limit,
      total_pages: totalPages,
      total_items: totalItems,
    },
  };
}
