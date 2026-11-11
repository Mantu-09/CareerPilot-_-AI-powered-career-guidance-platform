/**
 * College Finder — Predictor Controller (Prompt 8 & Phase 4 Predictor v2)
 *
 * Provides:
 *   • GET /colleges/predictor/exams: returns exams, counselling bodies, and years present in cf_cutoffs
 *   • POST /colleges/predictor: calculates calibrated log-normal admission probabilities (Predictor v2)
 *     or falls back to legacy Safe/Target/Reach buckets when CF_PREDICTOR_V2_ENABLED=false
 *   • POST /colleges/predictor/scenarios: scenario delta simulator for rank, category, and state shifts
 */

import { Request, Response } from 'express';
import sequelize from '../../config/database';
import { selectRows } from '../../models/college-finder/db-helpers';
import {
  PredictorInput,
  RawCutoffRecord,
  groupAndBucketCutoffs,
} from '../../models/college-finder/predictor/bucketLogic';
import {
  predictCollegesV2,
  PredictorV2Input,
  assessExamCoveragePolicy,
  verifyPredictorModelConsistency,
} from '../../models/college-finder/predictor/probabilisticPredictor';
import {
  calculateAdmissionProbability,
  calculateRankDeltas,
  ModelFitParameters,
  ConfidenceLevel,
  CURRENT_MODEL_VERSION,
  ModelVersionMismatchError,
} from '../../models/college-finder/predictor/statisticalModel';
import {
  isCandidateEligible,
  StudentProfile,
} from '../../models/college-finder/predictor/eligibilityEngine';
import { PREDICTOR_CONFIG } from '../../models/college-finder/predictor/config';
import { generatePredictorAdvice } from '../../services/college-finder/predictorLlm.service';
import { logger } from '../../utils/logger';

export class CfPredictorController {
  /**
   * GET /colleges/predictor/exams
   * Returns exams, counselling bodies, and years actually present in cf_cutoffs.
   */
  static async getAvailableExams(req: Request, res: Response): Promise<Response> {
    try {
      const sql = `
        SELECT
          c.exam AS exam,
          array_agg(DISTINCT c.counselling_body) FILTER (WHERE c.counselling_body IS NOT NULL) AS counselling_bodies,
          array_agg(DISTINCT c.year ORDER BY c.year DESC) AS years,
          count(*)::int AS total_records
        FROM cf_cutoffs c
        WHERE (c.closing_rank IS NOT NULL AND c.closing_rank > 0)
           OR (c.closing_score IS NOT NULL AND c.closing_score >= 0)
        GROUP BY c.exam
        ORDER BY c.exam ASC;
      `;

      const rows = await selectRows<{
        exam: string;
        counselling_bodies: string[] | null;
        years: number[] | null;
        total_records: number;
      }>(sequelize, sql, {});

      const exams = rows.map((r) => ({
        exam: r.exam,
        counselling_bodies: r.counselling_bodies || [],
        years: r.years || [],
        total_records: Number(r.total_records) || 0,
      }));

      // Dynamic JoSAA metadata for predictor banner
      const metaSql = `
        SELECT 
          array_agg(DISTINCT c.year ORDER BY c.year DESC) AS josaa_years,
          to_char(MAX(c.retrieved_at), 'YYYY-MM-DD') AS latest_retrieval_date
        FROM cf_cutoffs c
        WHERE c.exam IN ('JEE-Main', 'JEE-Advanced', 'JOSAA');
      `;
      const metaRows = await selectRows<{
        josaa_years: number[] | null;
        latest_retrieval_date: string | null;
      }>(sequelize, metaSql, {});

      const josaaMetadata = {
        years: metaRows[0]?.josaa_years || [],
        retrieval_date: metaRows[0]?.latest_retrieval_date || new Date().toISOString().slice(0, 10),
      };

      return res.status(200).json({
        success: true,
        data: {
          exams,
          total_exams: exams.length,
          josaa_metadata: josaaMetadata,
        },
      });
    } catch (err: any) {
      logger.error(`[Predictor Controller] Failed to fetch available exams: ${err.message}`, {
        error: err.stack,
      });
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve available predictor exams.',
      });
    }
  }

  /**
   * POST /colleges/predictor
   * Predicts college admission options using Predictor v2 (calibrated probability)
   * or falls back to Predictor v1 behind feature flag CF_PREDICTOR_V2_ENABLED.
   */
  static async predictColleges(req: Request, res: Response): Promise<Response> {
    try {
      const rawExamLower = (req.body.exam || '').trim().toLowerCase();
      const rawStreamLower = (req.body.stream || '').trim().toLowerCase();
      if (rawExamLower === 'cat' || rawExamLower === 'xat' || rawStreamLower === 'management') {
        return res.status(200).json({
          success: true,
          status: 'profile_fit_only',
          message: 'MBA admissions at IIMs and premier B-schools use composite scoring (CAT/XAT score + 10th/12th/UG marks + work experience + gender and academic diversity + interview/WAT). Rank-based admission probabilities are misleading. Please use the Management Profile-Fit Analyzer.',
          redirect: '/colleges/management/profile-fit',
        });
      }

      const earlyCoverage = assessExamCoveragePolicy(req.body.exam, req.body.counsellingBody);
      if (!earlyCoverage.supported) {
        return res.status(200).json({
          success: true,
          status: 'insufficient_data',
          refused: true,
          reason: 'insufficient_data',
          predictor_version: 'v2',
          model_version: CURRENT_MODEL_VERSION,
          minimum_cycles_required: 2,
          message: earlyCoverage.message,
          input: {
            exam: req.body.exam,
            rank: Number(req.body.rank),
            category_rank: req.body.categoryRank ? Number(req.body.categoryRank) : null,
            category: req.body.category,
            home_state: req.body.homeState,
            gender_pool: req.body.genderPool || 'Gender-Neutral',
            quota: req.body.quota || null,
          },
          disclaimer: PREDICTOR_CONFIG.disclaimer,
          summary: {
            total_viable: 0,
            total_eligible: 0,
            total_colleges: 0,
            safe_count: 0,
            likely_count: 0,
            target_count: 0,
            reach_count: 0,
            very_likely_count: 0,
            borderline_count: 0,
            unlikely_count: 0,
            long_shot_count: 0,
            insufficient_data_count: 0,
          },
          data: [],
          items_v2: [],
          pagination: {
            page: 1,
            limit: req.body.limit ? Math.min(100, Math.max(1, Number(req.body.limit))) : 20,
            total_items: 0,
            total_pages: 1,
            has_next: false,
            has_prev: false,
          },
        });
      }

      const isV2Enabled = process.env.CF_PREDICTOR_V2_ENABLED !== 'false';

      // ── PREDICTOR V2 (Calibrated Log-Normal Probabilities) ────────────────
      if (isV2Enabled) {
        const inputV2: PredictorV2Input = {
          exam: req.body.exam,
          counsellingBody: req.body.counsellingBody || null,
          collegeId: req.body.collegeId || null,
          rank: Number(req.body.rank),
          categoryRank: req.body.categoryRank ? Number(req.body.categoryRank) : null,
          category: req.body.category,
          gender: req.body.gender || (req.body.genderPool?.includes('Female') ? 'female' : 'male'),
          homeState: req.body.homeState,
          genderPool: req.body.genderPool || 'Gender-Neutral',
          quota: req.body.quota || null,
          preferredStreams: req.body.preferredStreams || [],
          preferredStates: req.body.preferredStates || [],
          branchKeywords: req.body.branchKeywords || [],
          page: req.body.page ? Math.max(1, Number(req.body.page)) : 1,
          limit: req.body.limit ? Math.min(100, Math.max(1, Number(req.body.limit))) : 20,
          sortBy: req.body.sortBy || 'chance',
          sortOrder: req.body.sortOrder || 'desc',
        };

        const v2Result = await predictCollegesV2(inputV2, sequelize);

        const allInsufficientV2 =
          v2Result.status === 'insufficient_data' ||
          v2Result.refused === true ||
          (v2Result.summary.total_eligible > 0 &&
            v2Result.summary.insufficient_data_count === v2Result.summary.total_eligible);

        // If exam lacks multi-year full coverage (e.g., NEET-UG, KEA-NEET, MAHA-NEET, TNDME-NEET, CLAT, AILET,
        // CUET, KCET, MHT-CET, TNEA, WBJEE, UPTAC) or all matched series are insufficient_data (< 2 cycles),
        // refuse automated percentages cleanly (never emit percentages).
        if (allInsufficientV2) {
          return res.status(200).json({
            success: true,
            status: 'insufficient_data',
            refused: true,
            reason: 'insufficient_data',
            predictor_version: 'v2',
            model_version: CURRENT_MODEL_VERSION,
            minimum_cycles_required: 2,
            message:
              v2Result.message ||
              `Not enough historical data for ${inputV2.exam || 'this exam'}: fewer than 2 full counselling cycles are available. Automated admission probabilities and percentages are refused rather than guessed.`,
            input: {
              exam: inputV2.exam,
              rank: inputV2.rank,
              category_rank: inputV2.categoryRank || null,
              category: inputV2.category,
              home_state: inputV2.homeState,
              gender_pool: inputV2.genderPool || 'Gender-Neutral',
              quota: inputV2.quota || null,
            },
            disclaimer: PREDICTOR_CONFIG.disclaimer,
            summary: {
              total_viable: 0,
              total_eligible: 0,
              total_colleges: 0,
              safe_count: 0,
              likely_count: 0,
              target_count: 0,
              reach_count: 0,
              very_likely_count: 0,
              borderline_count: 0,
              unlikely_count: 0,
              long_shot_count: 0,
              insufficient_data_count: v2Result.summary.insufficient_data_count,
            },
            data: [],
            items_v2: [],
            pagination: {
              page: 1,
              limit: inputV2.limit || 20,
              total_items: 0,
              total_pages: 1,
              has_next: false,
              has_prev: false,
            },
          });
        }

        // Map items for backwards-compatibility with V1 UI consumers
        const legacyCompatibleData = v2Result.items.map((item) => ({
          ...item,
          bucket:
            item.probability.band === 'insufficient_data'
              ? 'insufficient_data'
              : item.probability.band === 'very_likely'
                ? 'safe'
                : item.probability.band === 'likely'
                  ? 'likely'
                  : item.probability.band === 'borderline'
                    ? 'target'
                    : 'reach',
          primary_closing_rank: item.model_params.last_year_closing_rank,
          primary_year: 2026,
          cutoff_ratio:
            item.model_params.projected_median_rank > 0
              ? Math.round((inputV2.rank / item.model_params.projected_median_rank) * 100) / 100
              : 1.0,
          trend: 'down',
          how_we_calculated: item.probability.how_we_calculated,
        }));

        const safeCount = v2Result.summary.very_likely_count;
        const likelyCount = v2Result.summary.likely_count;
        const targetCount = v2Result.summary.borderline_count;
        const reachCount = v2Result.summary.unlikely_count + v2Result.summary.long_shot_count;

        return res.status(200).json({
          success: true,
          status: 'available',
          predictor_version: 'v2',
          model_version: CURRENT_MODEL_VERSION,
          input: {
            exam: inputV2.exam,
            rank: inputV2.rank,
            category_rank: inputV2.categoryRank || null,
            category: inputV2.category,
            home_state: inputV2.homeState,
            gender_pool: inputV2.genderPool || 'Gender-Neutral',
            quota: inputV2.quota || null,
          },
          disclaimer: PREDICTOR_CONFIG.disclaimer,
          summary: {
            ...v2Result.summary,
            total_colleges: v2Result.summary.total_colleges,
            total_programmes: v2Result.summary.total_eligible,
            safe_count: safeCount,
            likely_count: likelyCount,
            target_count: targetCount,
            reach_count: reachCount,
            total_safe: safeCount,
            total_likely: likelyCount,
            total_target: targetCount,
            total_reach: reachCount,
          },
          data: legacyCompatibleData,
          items_v2: v2Result.items,
          pagination: {
            page: v2Result.pagination.page,
            limit: v2Result.pagination.limit,
            total_items: v2Result.pagination.total_items,
            total_pages: v2Result.pagination.total_pages,
            has_next: v2Result.pagination.page < v2Result.pagination.total_pages,
            has_prev: v2Result.pagination.page > 1,
          },
        });
      }

      // ── PREDICTOR V1 (Legacy 15% Rule-of-Thumb) ─────────────────────────
      const input: PredictorInput = {
        exam: req.body.exam,
        rank: Number(req.body.rank),
        categoryRank: req.body.categoryRank ? Number(req.body.categoryRank) : null,
        category: req.body.category,
        homeState: req.body.homeState,
        genderPool: req.body.genderPool || 'Gender-Neutral',
        quota: req.body.quota || null,
        preferredStreams: req.body.preferredStreams || [],
        preferredStates: req.body.preferredStates || [],
        branchKeywords: req.body.branchKeywords || [],
        page: req.body.page ? Math.max(1, Number(req.body.page)) : PREDICTOR_CONFIG.thresholds.defaultPage,
        limit: req.body.limit
          ? Math.min(PREDICTOR_CONFIG.thresholds.maxLimit, Math.max(1, Number(req.body.limit)))
          : PREDICTOR_CONFIG.thresholds.defaultLimit,
      };

      const examCheckSql = `
        SELECT DISTINCT c.exam
        FROM cf_cutoffs c
        WHERE ((c.closing_rank IS NOT NULL AND c.closing_rank > 0) OR (c.closing_score IS NOT NULL AND c.closing_score >= 0))
          AND (LOWER(TRIM(c.exam)) = LOWER(TRIM(:exam)) OR c.exam ILIKE :wildcard)
        LIMIT 1;
      `;

      const matchingExamRows = await selectRows<{ exam: string }>(sequelize, examCheckSql, {
        exam: input.exam,
        wildcard: `%${input.exam.trim()}%`,
      });

      if (matchingExamRows.length === 0) {
        return res.status(200).json({
          success: true,
          status: 'not_available',
          message: `Cutoff data is not available for exam "${input.exam}".`,
          disclaimer: PREDICTOR_CONFIG.disclaimer,
        });
      }

      const recordsSql = `
        SELECT
          c.id AS id,
          col.id AS college_id,
          col.name AS college_name,
          col.slug AS college_slug,
          col.state AS college_state,
          col.district AS college_district,
          col.city AS college_city,
          col.college_type AS college_type,
          col.management AS management,
          col.latest_nirf_rank AS latest_nirf_rank,
          col.latest_nirf_band AS nirf_category,
          p.id AS program_id,
          COALESCE(p.program_name, c.program_name_raw) AS program_name,
          p.stream AS program_stream,
          p.degree_level AS degree_level,
          c.exam AS exam,
          c.counselling_body AS counselling_body,
          c.year AS year,
          c.round AS round,
          c.quota AS quota,
          c.seat_category AS seat_category,
          c.gender_pool AS gender_pool,
          c.opening_rank AS opening_rank,
          c.closing_rank AS closing_rank,
          c.opening_score AS opening_score,
          c.closing_score AS closing_score,
          c.rank_kind AS rank_kind,
          c.rank_basis AS rank_basis,
          s.id AS source_id,
          s.source_name AS source_name,
          s.source_url AS source_url,
          c.verified_status AS verified_status
        FROM cf_cutoffs c
        JOIN cf_colleges col ON col.id = c.college_id
        LEFT JOIN cf_programs p ON p.id = c.program_id
        JOIN cf_sources s ON s.id = c.source_id
        WHERE ((c.closing_rank IS NOT NULL AND c.closing_rank > 0) OR (c.closing_score IS NOT NULL AND c.closing_score >= 0))
          AND (LOWER(TRIM(c.exam)) = LOWER(TRIM(:exam)) OR c.exam ILIKE :wildcard)
          AND col.status != 'hidden'
        ORDER BY c.year DESC;
      `;

      const rawRows = await selectRows<RawCutoffRecord>(sequelize, recordsSql, {
        exam: input.exam,
        wildcard: `%${input.exam.trim()}%`,
      });

      const { items, summary } = groupAndBucketCutoffs(rawRows, input, PREDICTOR_CONFIG);

      const page = input.page || 1;
      const limit = input.limit || PREDICTOR_CONFIG.thresholds.defaultLimit;
      const totalItems = items.length;
      const totalPages = Math.ceil(totalItems / limit) || 1;
      const offset = (page - 1) * limit;
      const paginatedItems = items.slice(offset, offset + limit);

      const adviceResult = await generatePredictorAdvice(input, summary, items.slice(0, 10));

      return res.status(200).json({
        success: true,
        status: 'available',
        predictor_version: 'v1',
        input: {
          exam: input.exam,
          rank: input.rank,
          category_rank: input.categoryRank || null,
          category: input.category,
          home_state: input.homeState,
          gender_pool: input.genderPool || 'Gender-Neutral',
          quota: input.quota || null,
        },
        disclaimer: PREDICTOR_CONFIG.disclaimer,
        summary,
        advice: adviceResult.advice,
        data: paginatedItems,
        pagination: {
          page,
          limit,
          total_items: totalItems,
          total_pages: totalPages,
          has_next: page < totalPages,
          has_prev: page > 1,
        },
      });
    } catch (err: any) {
      if (err instanceof ModelVersionMismatchError) {
        logger.error(`[Predictor Controller] Model version mismatch refused: ${err.message}`);
        return res.status(503).json({
          success: false,
          status: 'model_version_mismatch',
          refused: true,
          message: err.message,
          data: [],
          items_v2: [],
        });
      }
      logger.error(`[Predictor Controller] Prediction error: ${err.message}`, {
        error: err.stack,
      });
      return res.status(500).json({
        success: false,
        message: 'An error occurred while calculating college predictions.',
      });
    }
  }

  /**
   * POST /colleges/predictor/scenarios
   * Dedicated what-if scenario testing endpoint.
   * Simulates rank shifts (+/- N), category changes, and state quota changes.
   */
  static async simulateScenarios(req: Request, res: Response): Promise<Response> {
    try {
      const {
        exam,
        counsellingBody = null,
        rank,
        categoryRank,
        category,
        homeState,
        genderPool = 'Gender-Neutral',
        collegeId,
        programNameRaw,
        quota = null,
        seatType = null,
        round = 'final',
        deltas = [-2000, -1000, -500, +500, +1000, +2000],
        alternativeCategories = ['OPEN', 'OBC-NCL', 'EWS'],
        alternativeStates = [],
      } = req.body;

      await verifyPredictorModelConsistency(sequelize);

      const coveragePolicy = assessExamCoveragePolicy(exam, counsellingBody);
      if (!coveragePolicy.supported || !coveragePolicy.normalizedExam) {
        return res.status(200).json({
          success: true,
          status: 'insufficient_data',
          refused: true,
          message: coveragePolicy.message,
          data: null,
        });
      }

      // 1. Fetch precomputed parameter for target program (matching exam_code, quota, seat_type, gender_pool)
      const paramSql = `
        SELECT
          p.*,
          c.name AS college_name,
          c.state AS college_state,
          c.college_type
        FROM cf_cutoff_model_params p
        JOIN cf_colleges c ON c.id = p.college_id
        WHERE p.model_version = :modelVersion
          AND p.exam_code = :examCode
          AND p.college_id = :collegeId
          AND (p.program_name_raw ILIKE :programName OR :programName ILIKE p.program_name_raw)
          AND p.round = :round
        ORDER BY
          CASE WHEN :quota IS NOT NULL AND UPPER(p.quota) = UPPER(:quota) THEN 0 ELSE 1 END,
          CASE WHEN :seatType IS NOT NULL AND UPPER(p.seat_type) = UPPER(:seatType) THEN 0 ELSE 1 END,
          CASE WHEN UPPER(p.gender_pool) = UPPER(:genderPool) THEN 0 ELSE 1 END
        LIMIT 10;
      `;

      const paramRows = await selectRows<any>(sequelize, paramSql, {
        modelVersion: CURRENT_MODEL_VERSION,
        examCode: coveragePolicy.normalizedExam,
        collegeId,
        programName: `%${programNameRaw.trim()}%`,
        round,
        quota,
        seatType,
        genderPool,
      });

      if (paramRows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Target college and program cutoff parameters not found.',
        });
      }

      // Pick best matching param row
      const targetParam = paramRows[0];
      const fitParams: ModelFitParameters = {
        muLog: targetParam.mu_log,
        sigmaLog: targetParam.sigma_log,
        trendLog: targetParam.trend_log,
        isShrunk: targetParam.is_shrunk,
        dataPointsCount: targetParam.data_points_count,
        yearMin: targetParam.year_min,
        yearMax: targetParam.year_max,
        confidenceScore: targetParam.confidence_score,
        confidenceLevel: targetParam.confidence_level as ConfidenceLevel,
        lastYearClosingRank: targetParam.last_year_closing_rank,
        intakeSeats: targetParam.intake_seats,
      };

      // 2. Base evaluation
      const baseProb = calculateAdmissionProbability(Number(rank), fitParams);
      if (!baseProb.isSufficientData || baseProb.probabilityBand === 'insufficient_data') {
        return res.status(200).json({
          success: true,
          status: 'insufficient_data',
          refused: true,
          message: 'Not enough historical data (fewer than 2 counselling cycles). Automated probability percentages and scenario deltas are refused.',
          data: null,
        });
      }

      // 3. Rank Shift Scenarios
      const rankDeltas = calculateRankDeltas(Number(rank), fitParams, deltas);

      // 4. Alternative Category Scenarios (if params exist for those seat types)
      const categoryScenarios: any[] = [];
      for (const altCat of alternativeCategories) {
        const altRow = paramRows.find(
          (r: any) => r.seat_type.toUpperCase() === altCat.toUpperCase(),
        );
        if (altRow) {
          const altFit: ModelFitParameters = {
            muLog: altRow.mu_log,
            sigmaLog: altRow.sigma_log,
            trendLog: altRow.trend_log,
            isShrunk: altRow.is_shrunk,
            dataPointsCount: altRow.data_points_count,
            yearMin: altRow.year_min,
            yearMax: altRow.year_max,
            confidenceScore: altRow.confidence_score,
            confidenceLevel: altRow.confidence_level as ConfidenceLevel,
            lastYearClosingRank: altRow.last_year_closing_rank,
            intakeSeats: altRow.intake_seats,
          };
          const altProb = calculateAdmissionProbability(Number(categoryRank || rank), altFit);
          categoryScenarios.push({
            category: altCat,
            seatType: altRow.seat_type,
            probability: altProb.probability,
            probabilityPercent: altProb.probabilityPercent,
            band: altProb.probabilityBand,
            bandLabel: altProb.bandLabel,
            projectedMedianRank: Math.round(Math.exp(altRow.mu_log)),
          });
        }
      }

      // 5. State / Quota Impact Scenarios (HS vs OS)
      const hsRow = paramRows.find((r: any) => r.quota === 'HS');
      const osRow = paramRows.find((r: any) => r.quota === 'OS');
      const stateQuotaScenarios = {
        homeStateQuotaAvailable: Boolean(hsRow),
        otherStateQuotaAvailable: Boolean(osRow),
        homeStateMedianRank: hsRow ? Math.round(Math.exp(hsRow.mu_log)) : null,
        otherStateMedianRank: osRow ? Math.round(Math.exp(osRow.mu_log)) : null,
        homeStateAdvantageRanks:
          hsRow && osRow ? Math.round(Math.exp(hsRow.mu_log) - Math.exp(osRow.mu_log)) : null,
      };

      return res.status(200).json({
        success: true,
        data: {
          target: {
            collegeName: targetParam.college_name,
            collegeState: targetParam.college_state,
            programName: targetParam.program_name_raw,
            exam: targetParam.exam_code,
            quota: targetParam.quota,
            seatType: targetParam.seat_type,
          },
          base: {
            rank: Number(rank),
            probability: baseProb.probability,
            probabilityPercent: baseProb.probabilityPercent,
            band: baseProb.probabilityBand,
            bandLabel: baseProb.bandLabel,
            projectedMedianRank: Math.round(Math.exp(targetParam.mu_log)),
            lastYearClosingRank: targetParam.last_year_closing_rank,
            confidence: baseProb.confidenceLevel,
          },
          rankShiftScenarios: rankDeltas,
          categoryScenarios,
          stateQuotaScenarios,
        },
      });
    } catch (err: any) {
      if (err instanceof ModelVersionMismatchError) {
        logger.error(`[Predictor Controller] Scenario model version mismatch refused: ${err.message}`);
        return res.status(503).json({
          success: false,
          status: 'model_version_mismatch',
          refused: true,
          message: err.message,
          data: null,
        });
      }
      logger.error(`[Predictor Controller] Scenario error: ${err.message}`, {
        error: err.stack,
      });
      return res.status(500).json({
        success: false,
        message: 'An error occurred while simulating what-if scenarios.',
      });
    }
  }
}
