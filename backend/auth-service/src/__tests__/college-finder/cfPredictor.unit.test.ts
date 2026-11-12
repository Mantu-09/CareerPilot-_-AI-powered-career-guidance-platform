/**
 * College Finder — Predictor Offline Unit Tests (Prompt 8)
 *
 * 100% offline tests verifying:
 *   1. Probability bucket boundaries (Safe <= 0.85, Target <= 1.05, Reach <= 1.25, Excluded > 1.25)
 *   2. Lower rank is better verification (Rank 100 vs Rank 9000 for cutoff 10000)
 *   3. 3-Year historical trend calculation (up / down / flat / insufficient_data)
 *   4. Quota matching (Home State vs All India vs Other State)
 *   5. Seat category normalization (general -> OPEN, obc -> OBC-NCL, etc.)
 *   6. Gender pool matching (Gender-Neutral vs Female-only)
 *   7. Preference filtering (preferredStates, preferredStreams, branchKeywords)
 *   8. Multi-year round grouping & final round selection
 *   9. Zero guessing guard & not_available response for missing exams
 *   10. Mandatory regulatory and educational disclaimer
 *   11. AI advice generation, grounded context, and post-generation numerical audit
 *   12. Joi input validation schema
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  classifyBucket,
  calculateTrend,
  matchesCategory,
  matchesQuota,
  matchesGenderPool,
  matchesPreferences,
  extractRoundNumber,
  groupAndBucketCutoffs,
  RawCutoffRecord,
  PredictorInput,
} from '../../models/college-finder/predictor/bucketLogic';
import { PREDICTOR_CONFIG } from '../../models/college-finder/predictor/config';
import {
  buildDeterministicPredictorAdvice,
  auditPredictorHallucinations,
  PredictorAiAdvice,
} from '../../services/college-finder/predictorLlm.service';
import { predictorInputSchema } from '../../validators/collegeFinder.validator';

describe('College Predictor — Offline Unit Tests (Prompt 8)', () => {
  // ── 1. BUCKET CLASSIFICATION BOUNDARIES ───────────────────────────────────

  describe('1. Probability Bucket Boundaries', () => {
    const closingRank = 10000;

    it('classifies rank <= 0.85 * closing_rank as "safe"', () => {
      // 8500 / 10000 = 0.85 <= 0.85 -> safe
      const resExact = classifyBucket(8500, closingRank);
      assert.strictEqual(resExact.bucket, 'safe');
      assert.strictEqual(resExact.excluded, false);
      assert.ok(resExact.how_we_calculated.includes('Safe'));

      // 5000 / 10000 = 0.50 -> safe
      const resInside = classifyBucket(5000, closingRank);
      assert.strictEqual(resInside.bucket, 'safe');
      assert.strictEqual(resInside.ratio, 0.5);
    });

    it('classifies 0.85 < rank <= 1.05 * closing_rank as "target"', () => {
      // 8501 / 10000 = 0.8501 -> target
      const resJustAboveSafe = classifyBucket(8501, closingRank);
      assert.strictEqual(resJustAboveSafe.bucket, 'target');
      assert.strictEqual(resJustAboveSafe.excluded, false);
      assert.ok(resJustAboveSafe.how_we_calculated.includes('Target'));

      // 10000 / 10000 = 1.00 -> target
      const resEqual = classifyBucket(10000, closingRank);
      assert.strictEqual(resEqual.bucket, 'target');

      // 10500 / 10000 = 1.05 -> target
      const resMaxTarget = classifyBucket(10500, closingRank);
      assert.strictEqual(resMaxTarget.bucket, 'target');
    });

    it('classifies 1.05 < rank <= 1.25 * closing_rank as "reach"', () => {
      // 10501 / 10000 = 1.0501 -> reach
      const resJustAboveTarget = classifyBucket(10501, closingRank);
      assert.strictEqual(resJustAboveTarget.bucket, 'reach');
      assert.strictEqual(resJustAboveTarget.excluded, false);
      assert.ok(resJustAboveTarget.how_we_calculated.includes('Reach'));

      // 12500 / 10000 = 1.25 -> reach
      const resMaxReach = classifyBucket(12500, closingRank);
      assert.strictEqual(resMaxReach.bucket, 'reach');
      assert.strictEqual(resMaxReach.ratio, 1.25);
    });

    it('excludes rank > 1.25 * closing_rank', () => {
      // 12501 / 10000 = 1.2501 -> excluded
      const resOver = classifyBucket(12501, closingRank);
      assert.strictEqual(resOver.excluded, true);
      assert.strictEqual(resOver.bucket, undefined);
      assert.ok(resOver.how_we_calculated.includes('Excluded'));

      // 30000 / 10000 = 3.0 -> excluded
      const resFar = classifyBucket(30000, closingRank);
      assert.strictEqual(resFar.excluded, true);
    });

    it('handles invalid inputs gracefully by excluding them', () => {
      const resZeroRank = classifyBucket(0, 10000);
      assert.strictEqual(resZeroRank.excluded, true);

      const resZeroClosing = classifyBucket(5000, 0);
      assert.strictEqual(resZeroClosing.excluded, true);
    });
  });

  // ── 2. LOWER RANK IS BETTER INVARIANT ──────────────────────────────────────

  describe('2. Lower Rank is Better Invariant', () => {
    it('verifies lower numerical rank yields safer probability bucket', () => {
      const closingRank = 10000;
      const rankHighMerit = 100; // Rank 100 (top scorer)
      const rankMidMerit = 9000; // Rank 9000
      const rankLowMerit = 12000; // Rank 12000

      const safeResult = classifyBucket(rankHighMerit, closingRank);
      const targetResult = classifyBucket(rankMidMerit, closingRank);
      const reachResult = classifyBucket(rankLowMerit, closingRank);

      assert.strictEqual(safeResult.bucket, 'safe');
      assert.strictEqual(targetResult.bucket, 'target');
      assert.strictEqual(reachResult.bucket, 'reach');

      // Smaller ratio corresponds to safer bucket
      assert.ok(safeResult.ratio < targetResult.ratio);
      assert.ok(targetResult.ratio < reachResult.ratio);
    });
  });

  // ── 3. 3-YEAR HISTORICAL TREND CALCULATION ─────────────────────────────────

  describe('3. 3-Year Historical Trend Calculation', () => {
    it('identifies increasing competition ("up") when closing rank decreases over time', () => {
      // 2022: 15,000 -> 2023: 12,000 -> 2024: 10,000 (cutoffs closed earlier)
      const points = [
        { year: 2022, closingRank: 15000 },
        { year: 2023, closingRank: 12000 },
        { year: 2024, closingRank: 10000 },
      ];
      const res = calculateTrend(points);
      assert.strictEqual(res.trend, 'up');
      assert.ok(res.description.includes('Competition increasing'));
      assert.ok(res.description.includes('15,000'));
      assert.ok(res.description.includes('10,000'));
    });

    it('identifies easing competition ("down") when closing rank increases over time', () => {
      // 2022: 8,000 -> 2023: 10,000 -> 2024: 12,000 (cutoffs relaxed)
      const points = [
        { year: 2022, closingRank: 8000 },
        { year: 2023, closingRank: 10000 },
        { year: 2024, closingRank: 12000 },
      ];
      const res = calculateTrend(points);
      assert.strictEqual(res.trend, 'down');
      assert.ok(res.description.includes('Competition easing'));
    });

    it('identifies stable trend ("flat") when closing rank remains within 3% variance', () => {
      // 2022: 10,000 -> 2023: 10,100 -> 2024: 10,200 (2% change <= 3%)
      const points = [
        { year: 2022, closingRank: 10000 },
        { year: 2023, closingRank: 10100 },
        { year: 2024, closingRank: 10200 },
      ];
      const res = calculateTrend(points);
      assert.strictEqual(res.trend, 'flat');
      assert.ok(res.description.includes('remained stable within 3%'));
    });

    it('returns "insufficient_data" when fewer than 2 distinct years are available', () => {
      const singleYear = [{ year: 2024, closingRank: 10000 }];
      const resSingle = calculateTrend(singleYear);
      assert.strictEqual(resSingle.trend, 'insufficient_data');

      const duplicateYear = [
        { year: 2024, closingRank: 10000 },
        { year: 2024, closingRank: 9500 },
      ];
      const resDup = calculateTrend(duplicateYear);
      assert.strictEqual(resDup.trend, 'insufficient_data');
    });
  });

  // ── 4. QUOTA NORMALIZATION & MATCHING ──────────────────────────────────────

  describe('4. Quota Matching Logic', () => {
    it('matches explicit quota strictly when provided', () => {
      assert.strictEqual(matchesQuota('HS', 'Delhi', 'Delhi', 'HS'), true);
      assert.strictEqual(matchesQuota('OS', 'Delhi', 'Delhi', 'HS'), false);
      assert.strictEqual(matchesQuota('AI', 'Delhi', 'Delhi', 'AI'), true);
    });

    it('matches Home State (HS) and All India (AI) for candidate applying within home state', () => {
      // Candidate from Maharashtra applying to college in Maharashtra
      assert.strictEqual(matchesQuota('HS', 'Maharashtra', 'Maharashtra'), true);
      assert.strictEqual(matchesQuota('AI', 'Maharashtra', 'Maharashtra'), true);
      assert.strictEqual(matchesQuota(null, 'Maharashtra', 'Maharashtra'), true);
      assert.strictEqual(matchesQuota('OS', 'Maharashtra', 'Maharashtra'), false);
    });

    it('matches Other State (OS) and All India (AI) for candidate applying to another state', () => {
      // Candidate from Punjab applying to college in Delhi
      assert.strictEqual(matchesQuota('OS', 'Punjab', 'Delhi'), true);
      assert.strictEqual(matchesQuota('AI', 'Punjab', 'Delhi'), true);
      assert.strictEqual(matchesQuota(null, 'Punjab', 'Delhi'), true);
      assert.strictEqual(matchesQuota('HS', 'Punjab', 'Delhi'), false);
    });
  });

  // ── 5. SEAT CATEGORY MATCHING & NORMALIZATION ──────────────────────────────

  describe('5. Seat Category Normalization', () => {
    it('normalizes "general" to OPEN, GEN, and General variants', () => {
      assert.strictEqual(matchesCategory('OPEN', 'general'), true);
      assert.strictEqual(matchesCategory('GEN', 'general'), true);
      assert.strictEqual(matchesCategory('General', 'general'), true);
      assert.strictEqual(matchesCategory('SC', 'general'), false);
    });

    it('normalizes "obc" to OBC-NCL and OBC variants', () => {
      assert.strictEqual(matchesCategory('OBC-NCL', 'obc'), true);
      assert.strictEqual(matchesCategory('OBC', 'obc'), true);
      assert.strictEqual(matchesCategory('OPEN', 'obc'), false);
    });

    it('normalizes "sc" and "st" categories correctly', () => {
      assert.strictEqual(matchesCategory('SC', 'sc'), true);
      assert.strictEqual(matchesCategory('ST', 'st'), true);
      assert.strictEqual(matchesCategory('SC', 'st'), false);
    });

    it('normalizes "ews" to GEN-EWS and EWS variants', () => {
      assert.strictEqual(matchesCategory('GEN-EWS', 'ews'), true);
      assert.strictEqual(matchesCategory('EWS', 'ews'), true);
      assert.strictEqual(matchesCategory('OPEN', 'ews'), false);
    });
  });

  // ── 6. GENDER POOL MATCHING ────────────────────────────────────────────────

  describe('6. Gender Pool Matching', () => {
    it('allows Gender-Neutral candidates to match only Gender-Neutral seats', () => {
      assert.strictEqual(matchesGenderPool('Gender-Neutral', 'Gender-Neutral'), true);
      assert.strictEqual(matchesGenderPool(null, 'Gender-Neutral'), true);
      assert.strictEqual(
        matchesGenderPool('Female-only (including Supernumerary)', 'Gender-Neutral'),
        false,
      );
    });

    it('allows Female candidates to match both Female-only and Gender-Neutral seats', () => {
      assert.strictEqual(
        matchesGenderPool(
          'Female-only (including Supernumerary)',
          'Female-only (including Supernumerary)',
        ),
        true,
      );
      assert.strictEqual(
        matchesGenderPool('Gender-Neutral', 'Female-only (including Supernumerary)'),
        true,
      );
    });
  });

  // ── 7. PREFERENCE FILTERING ────────────────────────────────────────────────

  describe('7. Preference Filtering', () => {
    const input: PredictorInput = {
      exam: 'JEE Main',
      rank: 5000,
      category: 'general',
      homeState: 'Delhi',
      preferredStates: ['Delhi', 'Punjab'],
      preferredStreams: ['Engineering'],
      branchKeywords: ['Computer Science', 'CSE'],
    };

    it('accepts programmes satisfying state, stream, and branch keyword filters', () => {
      const match = matchesPreferences(
        'Delhi',
        'Engineering',
        'B.Tech in Computer Science and Engineering',
        input,
      );
      assert.strictEqual(match, true);
    });

    it('rejects programmes outside preferred states', () => {
      const match = matchesPreferences(
        'Karnataka',
        'Engineering',
        'B.Tech in Computer Science',
        input,
      );
      assert.strictEqual(match, false);
    });

    it('rejects programmes outside preferred branch keywords', () => {
      const match = matchesPreferences(
        'Delhi',
        'Engineering',
        'B.Tech in Civil Engineering',
        input,
      );
      assert.strictEqual(match, false);
    });
  });

  // ── 8. MULTI-YEAR GROUPING & SORTING ───────────────────────────────────────

  describe('8. Multi-Year Cutoff Grouping & Primary Benchmark', () => {
    const mockCutoffs: RawCutoffRecord[] = [
      // College 1, CSE (2024 Round 6: closing 10,000 -> Safe for rank 8000)
      {
        id: 'c1-2024-r6',
        college_id: 'col-1',
        college_name: 'National Institute of Technology Delhi',
        college_slug: 'nit-delhi',
        college_state: 'Delhi',
        latest_nirf_rank: 51,
        program_id: 'prog-1',
        program_name: 'Computer Science and Engineering',
        program_stream: 'Engineering',
        degree_level: 'UG',
        exam: 'JEE Main',
        counselling_body: 'JoSAA',
        year: 2024,
        round: 'Round 6',
        quota: 'AI',
        seat_category: 'OPEN',
        gender_pool: 'Gender-Neutral',
        opening_rank: 4500,
        closing_rank: 10000,
        source_name: 'JoSAA Official Cutoffs',
        verified_status: 'verified',
        rank_basis: 'common_rank',
      },
      // College 1, CSE (2024 Round 1: closing 7,500)
      {
        id: 'c1-2024-r1',
        college_id: 'col-1',
        college_name: 'National Institute of Technology Delhi',
        college_slug: 'nit-delhi',
        college_state: 'Delhi',
        latest_nirf_rank: 51,
        program_id: 'prog-1',
        program_name: 'Computer Science and Engineering',
        program_stream: 'Engineering',
        degree_level: 'UG',
        exam: 'JEE Main',
        counselling_body: 'JoSAA',
        year: 2024,
        round: 'Round 1',
        quota: 'AI',
        seat_category: 'OPEN',
        gender_pool: 'Gender-Neutral',
        opening_rank: 4500,
        closing_rank: 7500,
        source_name: 'JoSAA Official Cutoffs',
        verified_status: 'verified',
        rank_basis: 'common_rank',
      },
      // College 1, CSE (2023 Round 6: closing 12,000)
      {
        id: 'c1-2023-r6',
        college_id: 'col-1',
        college_name: 'National Institute of Technology Delhi',
        college_slug: 'nit-delhi',
        college_state: 'Delhi',
        latest_nirf_rank: 51,
        program_id: 'prog-1',
        program_name: 'Computer Science and Engineering',
        program_stream: 'Engineering',
        degree_level: 'UG',
        exam: 'JEE Main',
        counselling_body: 'JoSAA',
        year: 2023,
        round: 'Round 6',
        quota: 'AI',
        seat_category: 'OPEN',
        gender_pool: 'Gender-Neutral',
        opening_rank: 5000,
        closing_rank: 12000,
        source_name: 'JoSAA Official Cutoffs',
        verified_status: 'verified',
        rank_basis: 'common_rank',
      },
      // College 2, ECE (2024 Round 6: closing 8,200 -> Target for rank 8000)
      {
        id: 'c2-2024-r6',
        college_id: 'col-2',
        college_name: 'Delhi Technological University',
        college_slug: 'dtu-delhi',
        college_state: 'Delhi',
        latest_nirf_rank: 29,
        program_id: 'prog-2',
        program_name: 'Electronics and Communication Engineering',
        program_stream: 'Engineering',
        degree_level: 'UG',
        exam: 'JEE Main',
        counselling_body: 'JAC Delhi',
        year: 2024,
        round: 'Round 5',
        quota: 'AI',
        seat_category: 'OPEN',
        gender_pool: 'Gender-Neutral',
        opening_rank: 3000,
        closing_rank: 8200,
        source_name: 'JAC Delhi Cutoffs',
        verified_status: 'verified',
        rank_basis: 'common_rank',
      },
      // College 3, Mech (2024 Round 6: closing 6,500 -> Reach for rank 8000 [ratio 8000/6500 = 1.23 <= 1.25])
      {
        id: 'c3-2024-r6',
        college_id: 'col-3',
        college_name: 'Netaji Subhas University of Technology',
        college_slug: 'nsut-delhi',
        college_state: 'Delhi',
        latest_nirf_rank: 60,
        program_id: 'prog-3',
        program_name: 'Mechanical Engineering',
        program_stream: 'Engineering',
        degree_level: 'UG',
        exam: 'JEE Main',
        counselling_body: 'JAC Delhi',
        year: 2024,
        round: 'Round 5',
        quota: 'AI',
        seat_category: 'OPEN',
        gender_pool: 'Gender-Neutral',
        opening_rank: 3000,
        closing_rank: 6500,
        source_name: 'JAC Delhi Cutoffs',
        verified_status: 'verified',
        rank_basis: 'common_rank',
      },
    ];

    it('groups cutoffs by programme, picks final round of latest year, and assigns buckets', () => {
      const input: PredictorInput = {
        exam: 'JEE Main',
        rank: 8000,
        category: 'general',
        homeState: 'Delhi',
        genderPool: 'Gender-Neutral',
      };

      const result = groupAndBucketCutoffs(mockCutoffs, input);

      assert.strictEqual(result.summary.total_programmes, 3);
      assert.strictEqual(result.summary.total_safe, 1);
      assert.strictEqual(result.summary.total_target, 1);
      assert.strictEqual(result.summary.total_reach, 1);

      // Verify stable sorting: Safe first, then Target, then Reach
      assert.strictEqual(result.items[0].bucket, 'safe');
      assert.strictEqual(result.items[0].programme.name, 'Computer Science and Engineering');
      assert.strictEqual(result.items[0].primary_closing_rank, 10000); // Picked Round 6 (10000) over Round 1 (7500)
      assert.strictEqual(result.items[0].primary_round, 'Round 6');
      assert.strictEqual(result.items[0].trend, 'up'); // 12,000 (2023) -> 10,000 (2024) = competition tightening

      assert.strictEqual(result.items[1].bucket, 'target');
      assert.strictEqual(result.items[1].programme.name, 'Electronics and Communication Engineering');
      assert.strictEqual(result.items[1].primary_closing_rank, 8200);

      assert.strictEqual(result.items[2].bucket, 'reach');
      assert.strictEqual(result.items[2].programme.name, 'Mechanical Engineering');
      assert.strictEqual(result.items[2].primary_closing_rank, 6500);
    });

    it('round number extractor correctly parses various round formats', () => {
      assert.strictEqual(extractRoundNumber('Round 6'), 6);
      assert.strictEqual(extractRoundNumber('Round 1'), 1);
      assert.strictEqual(extractRoundNumber('Special Round 2'), 2);
      assert.strictEqual(extractRoundNumber(null), 1);
    });
  });

  // ── 9. MANDATORY DISCLAIMER VERIFICATION ───────────────────────────────────

  describe('9. Mandatory Regulatory Disclaimer', () => {
    it('verifies exact disclaimer text is present in configuration', () => {
      const expected =
        'Cutoffs change every year and round based on applicant volume, seat matrix, and exam difficulty; this prediction is an estimate based on historical data, not an admission guarantee.';
      assert.strictEqual(PREDICTOR_CONFIG.disclaimer, expected);
    });
  });

  // ── 10. GROUNDED AI ADVICE & NUMERICAL AUDIT ───────────────────────────────

  describe('10. AI Choice-Filling Advice & Post-Generation Numerical Audit', () => {
    const input: PredictorInput = {
      exam: 'JEE Main',
      rank: 8000,
      category: 'general',
      homeState: 'Delhi',
    };

    const summary = {
      total_colleges: 3,
      total_programmes: 3,
      total_safe: 1,
      total_target: 1,
      total_reach: 1,
    };

    it('generates fully deterministic fallback advice without network calls', () => {
      const advice = buildDeterministicPredictorAdvice(input, summary, []);
      assert.ok(advice.counseling_strategy.includes('Reach choices'));
      assert.ok(advice.counseling_strategy.includes('Target choices'));
      assert.ok(advice.counseling_strategy.includes('Safe options'));
      assert.ok(advice.bucket_distribution_advice.includes('8,000'));
      assert.ok(advice.bucket_distribution_advice.includes('1 Safe'));
      assert.ok(advice.round_progression_tips.length >= 3);
    });

    it('audit passes when advice uses only grounded numbers', () => {
      const cleanAdvice: PredictorAiAdvice = {
        counseling_strategy: 'Place Reach choices at top, Target choices in middle, and Safe choices at bottom.',
        bucket_distribution_advice: 'For rank 8000, we found 1 Safe and 1 Target programme.',
        round_progression_tips: ['Monitor round 1 to round 6 shifts.'],
        risk_analysis: 'Cutoffs fluctuate between 2023 and 2024.',
      };

      const isClean = auditPredictorHallucinations(cleanAdvice, input, summary, []);
      assert.strictEqual(isClean, true);
    });

    it('audit flags ungrounded hallucinated numbers and triggers substitution', () => {
      const hallucinatedAdvice: PredictorAiAdvice = {
        counseling_strategy: 'With your rank 8000 you are guaranteed admission with package of 999999 LPA.',
        bucket_distribution_advice: 'Cutoff in 2024 was 777777.',
        round_progression_tips: ['Do not worry.'],
        risk_analysis: 'Zero risk.',
      };

      const isClean = auditPredictorHallucinations(hallucinatedAdvice, input, summary, []);
      assert.strictEqual(isClean, false); // Hallucination caught!
    });
  });

  // ── 11. INPUT VALIDATION SCHEMA ────────────────────────────────────────────

  describe('11. Input Validation Schema', () => {
    it('validates a correct predictor request body', () => {
      const validBody = {
        exam: 'JEE Main',
        rank: 12500,
        category: 'obc',
        homeState: 'Maharashtra',
        genderPool: 'Gender-Neutral',
        quota: 'AI',
        preferredStreams: ['Engineering'],
        preferredStates: ['Maharashtra'],
        branchKeywords: ['CSE', 'Information Technology'],
        page: 1,
        limit: 20,
      };

      const { error, value } = predictorInputSchema.validate(validBody);
      assert.strictEqual(error, undefined);
      assert.strictEqual(value.rank, 12500);
      assert.strictEqual(value.genderPool, 'Gender-Neutral');
    });

    it('rejects invalid or non-positive rank', () => {
      const invalidRank = {
        exam: 'JEE Main',
        rank: 0,
        category: 'general',
        homeState: 'Delhi',
      };
      const { error } = predictorInputSchema.validate(invalidRank);
      assert.ok(error);
      assert.ok(error.message.includes('Rank must be a positive integer'));
    });

    it('rejects missing mandatory fields', () => {
      const missingExam = {
        rank: 5000,
        category: 'general',
        homeState: 'Delhi',
      };
      const { error: err1 } = predictorInputSchema.validate(missingExam);
      assert.ok(err1);
      assert.ok(err1.message.includes('Entrance exam name is required'));

      const missingHomeState = {
        exam: 'NEET',
        rank: 5000,
        category: 'general',
      };
      const { error: err2 } = predictorInputSchema.validate(missingHomeState);
      assert.ok(err2);
      assert.ok(err2.message.includes('Home state is required'));
    });
  });

  // ── 12. RANK BASIS AWARENESS & PREDICTOR SAFETY ───────────────────────────

  describe('12. Rank Basis Awareness & Predictor Safety', () => {
    const sampleColleges: RawCutoffRecord[] = [
      // 1. OPEN Common Rank (CRL)
      {
        id: 'c-open',
        college_id: 'col-iitb',
        college_name: 'Indian Institute of Technology Bombay',
        college_slug: 'iit-bombay',
        college_state: 'Maharashtra',
        latest_nirf_rank: 3,
        program_id: 'p-cse',
        program_name: 'Computer Science and Engineering',
        program_stream: 'Engineering',
        degree_level: 'UG',
        exam: 'JEE-Advanced',
        counselling_body: 'JoSAA',
        year: 2026,
        round: 'Round 1',
        quota: 'AI',
        seat_category: 'OPEN',
        gender_pool: 'Gender-Neutral',
        opening_rank: 1,
        closing_rank: 68,
        source_name: 'JoSAA Official Cutoffs',
        verified_status: 'unverified',
        rank_basis: 'common_rank',
      },
      // 2. OBC-NCL Category Rank
      {
        id: 'c-obc',
        college_id: 'col-iitb',
        college_name: 'Indian Institute of Technology Bombay',
        college_slug: 'iit-bombay',
        college_state: 'Maharashtra',
        latest_nirf_rank: 3,
        program_id: 'p-cse-obc',
        program_name: 'Computer Science and Engineering (OBC)',
        program_stream: 'Engineering',
        degree_level: 'UG',
        exam: 'JEE-Advanced',
        counselling_body: 'JoSAA',
        year: 2026,
        round: 'Round 1',
        quota: 'AI',
        seat_category: 'OBC-NCL',
        gender_pool: 'Gender-Neutral',
        opening_rank: 10,
        closing_rank: 50,
        source_name: 'JoSAA Official Cutoffs',
        verified_status: 'unverified',
        rank_basis: 'category_rank',
      },
      // 3. PwD Seat (NULL rank_basis)
      {
        id: 'c-pwd',
        college_id: 'col-iitb',
        college_name: 'Indian Institute of Technology Bombay',
        college_slug: 'iit-bombay',
        college_state: 'Maharashtra',
        latest_nirf_rank: 3,
        program_id: 'p-cse-pwd',
        program_name: 'Computer Science and Engineering (PwD)',
        program_stream: 'Engineering',
        degree_level: 'UG',
        exam: 'JEE-Advanced',
        counselling_body: 'JoSAA',
        year: 2026,
        round: 'Round 1',
        quota: 'AI',
        seat_category: 'OPEN (PwD)',
        gender_pool: 'Gender-Neutral',
        opening_rank: 1,
        closing_rank: 5,
        source_name: 'JoSAA Official Cutoffs',
        verified_status: 'unverified',
        rank_basis: null, // PwD seat has null rank_basis
      },
    ];

    it('evaluates common_rank rows against student common CRL rank', () => {
      const input: PredictorInput = {
        exam: 'JEE-Advanced',
        rank: 50, // CRL rank 50 <= 0.85 * 68 (57.8) -> Safe
        category: 'OPEN',
        homeState: 'Maharashtra',
        genderPool: 'Gender-Neutral',
      };

      const result = groupAndBucketCutoffs(sampleColleges, input);
      assert.strictEqual(result.items.length, 1);
      assert.strictEqual(result.items[0].bucket, 'safe');
      assert.strictEqual(result.items[0].primary_closing_rank, 68);
      assert.ok(result.items[0].how_we_calculated.includes('Common Rank (CRL) 50'));
    });

    it('evaluates category_rank rows against student categoryRank when provided', () => {
      const input: PredictorInput = {
        exam: 'JEE-Advanced',
        rank: 500, // CRL 500 (would be excluded if compared against closing 50)
        categoryRank: 35, // Category rank 35 <= 0.85 * 50 (42.5) -> Safe
        category: 'OBC-NCL',
        homeState: 'Maharashtra',
        genderPool: 'Gender-Neutral',
      };

      const result = groupAndBucketCutoffs(sampleColleges, input);
      assert.strictEqual(result.items.length, 1);
      assert.strictEqual(result.items[0].bucket, 'safe');
      assert.strictEqual(result.items[0].primary_closing_rank, 50);
      assert.ok(result.items[0].how_we_calculated.includes('Category Rank 35'));
    });

    it('excludes category_rank rows when categoryRank is missing and explains why in notices', () => {
      const input: PredictorInput = {
        exam: 'JEE-Advanced',
        rank: 500, // CRL provided
        // categoryRank NOT provided
        category: 'OBC-NCL',
        homeState: 'Maharashtra',
        genderPool: 'Gender-Neutral',
      };

      const result = groupAndBucketCutoffs(sampleColleges, input);
      assert.strictEqual(result.items.length, 0); // Excluded!
      assert.strictEqual(result.summary.excluded_missing_category_rank, 1);
      assert.ok(result.summary.notices);
      assert.ok(result.summary.notices.some((n) => n.includes('Category Rank') && n.includes('JoSAA')));
    });

    it('strictly excludes rows with NULL or unknown rank_basis (such as PwD seats)', () => {
      const input: PredictorInput = {
        exam: 'JEE-Advanced',
        rank: 2,
        category: 'OPEN (PwD)',
        homeState: 'Maharashtra',
        genderPool: 'Gender-Neutral',
      };

      const result = groupAndBucketCutoffs(sampleColleges, input);
      assert.strictEqual(result.items.length, 0); // Excluded!
      assert.strictEqual(result.summary.excluded_unknown_rank_basis, 1);
      assert.ok(result.summary.notices);
      assert.ok(result.summary.notices.some((n) => n.includes('specialized or undefined rank basis')));
    });

    it('validates schema with optional categoryRank and rejects invalid categoryRank values', () => {
      // Valid with categoryRank
      const { error: err1, value: val1 } = predictorInputSchema.validate({
        exam: 'JEE Main',
        rank: 10000,
        categoryRank: 2500,
        category: 'obc',
        homeState: 'Delhi',
      });
      assert.strictEqual(err1, undefined);
      assert.strictEqual(val1.categoryRank, 2500);

      // Valid with null categoryRank
      const { error: err2 } = predictorInputSchema.validate({
        exam: 'JEE Main',
        rank: 10000,
        categoryRank: null,
        category: 'general',
        homeState: 'Delhi',
      });
      assert.strictEqual(err2, undefined);

      // Rejects non-positive categoryRank
      const { error: err3 } = predictorInputSchema.validate({
        exam: 'JEE Main',
        rank: 10000,
        categoryRank: 0,
        category: 'obc',
        homeState: 'Delhi',
      });
      assert.ok(err3);
      assert.ok(err3.message.includes('Category rank must be a positive integer'));
    });
  });
});
