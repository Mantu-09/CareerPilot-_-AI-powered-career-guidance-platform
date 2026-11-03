/**
 * College Finder — Predictor Controller (Prompt 8)
 *
 * Provides:
 *   • GET /colleges/predictor/exams: returns exams, counselling bodies, and years present in cf_cutoffs
 *   • POST /colleges/predictor: calculates Safe, Target, and Reach programme probabilities,
 *     3-year trends, grounded counseling advice, and mandatory regulatory disclaimer
 */

import { Request, Response } from 'express';
import sequelize from '../../config/database';
import { selectRows } from '../../models/college-finder/db-helpers';
import {
  PredictorInput,
  RawCutoffRecord,
  groupAndBucketCutoffs,
} from '../../models/college-finder/predictor/bucketLogic';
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
        WHERE c.closing_rank IS NOT NULL AND c.closing_rank > 0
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

      return res.status(200).json({
        success: true,
        data: {
          exams,
          total_exams: exams.length,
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
   * Predicts Safe, Target, and Reach options based on rank and historical closing ranks.
   */
  static async predictColleges(req: Request, res: Response): Promise<Response> {
    try {
      const input: PredictorInput = {
        exam: req.body.exam,
        rank: Number(req.body.rank),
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

      // 1. Verify if any cutoff data exists for the requested exam (case-insensitive)
      const examCheckSql = `
        SELECT DISTINCT c.exam
        FROM cf_cutoffs c
        WHERE c.closing_rank IS NOT NULL AND c.closing_rank > 0
          AND (LOWER(TRIM(c.exam)) = LOWER(TRIM(:exam)) OR c.exam ILIKE :wildcard)
        LIMIT 1;
      `;

      const matchingExamRows = await selectRows<{ exam: string }>(sequelize, examCheckSql, {
        exam: input.exam,
        wildcard: `%${input.exam.trim()}%`,
      });

      // 2. If NO cutoffs exist for the requested exam, return a clear not_available response with available exams
      if (matchingExamRows.length === 0) {
        const availableExamsSql = `
          SELECT DISTINCT c.exam
          FROM cf_cutoffs c
          WHERE c.closing_rank IS NOT NULL AND c.closing_rank > 0
          ORDER BY c.exam ASC;
        `;
        const availableRows = await selectRows<{ exam: string }>(sequelize, availableExamsSql, {});
        const availableExams = availableRows.map((r) => r.exam);

        return res.status(200).json({
          success: true,
          status: 'not_available',
          message: `Cutoff data is not available for exam "${input.exam}".`,
          available_exams: availableExams,
          disclaimer: PREDICTOR_CONFIG.disclaimer,
        });
      }

      // 3. Query all cutoff records for the matched exam, joining college and programme facts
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
          col.nirf_category AS nirf_category,
          p.id AS program_id,
          COALESCE(p.name, c.program_name_raw) AS program_name,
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
          s.id AS source_id,
          s.name AS source_name,
          s.url AS source_url,
          c.verified_status AS verified_status
        FROM cf_cutoffs c
        JOIN cf_colleges col ON col.id = c.college_id
        LEFT JOIN cf_programs p ON p.id = c.program_id
        JOIN cf_sources s ON s.id = c.source_id
        WHERE c.closing_rank IS NOT NULL AND c.closing_rank > 0
          AND (LOWER(TRIM(c.exam)) = LOWER(TRIM(:exam)) OR c.exam ILIKE :wildcard)
          AND col.status != 'hidden'
        ORDER BY c.year DESC;
      `;

      const rawRows = await selectRows<RawCutoffRecord>(sequelize, recordsSql, {
        exam: input.exam,
        wildcard: `%${input.exam.trim()}%`,
      });

      // 4. Run pure grouping, multi-year resolution, trend calculation and probability bucketing
      const { items, summary } = groupAndBucketCutoffs(rawRows, input, PREDICTOR_CONFIG);

      // 5. Pagination
      const page = input.page || 1;
      const limit = input.limit || PREDICTOR_CONFIG.thresholds.defaultLimit;
      const totalItems = items.length;
      const totalPages = Math.ceil(totalItems / limit) || 1;
      const offset = (page - 1) * limit;
      const paginatedItems = items.slice(offset, offset + limit);

      // 6. Generate grounded AI choice-filling strategy & advice (with deterministic audit fallback)
      const adviceResult = await generatePredictorAdvice(input, summary, items.slice(0, 10));

      return res.status(200).json({
        success: true,
        status: 'available',
        input: {
          exam: input.exam,
          rank: input.rank,
          category: input.category,
          home_state: input.homeState,
          gender_pool: input.genderPool || 'Gender-Neutral',
          quota: input.quota || null,
        },
        disclaimer: PREDICTOR_CONFIG.disclaimer,
        summary,
        advice: adviceResult.advice,
        ai_metadata: {
          mode: adviceResult.ai_mode,
          latency_ms: adviceResult.latency_ms,
          hallucinations_neutralized: adviceResult.hallucinations_neutralized,
        },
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
      logger.error(`[Predictor Controller] Prediction computation error: ${err.message}`, {
        error: err.stack,
      });
      return res.status(500).json({
        success: false,
        message: 'An error occurred while calculating college predictions.',
      });
    }
  }
}
