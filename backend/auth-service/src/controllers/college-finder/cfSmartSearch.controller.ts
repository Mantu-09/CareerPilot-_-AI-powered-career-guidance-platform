/**
 * College Finder — Smart Search & Semantic Retrieval Controller
 *
 * Implements Prompt 7 Step 6 & 7:
 *   • GET /colleges/smart-search?q= (and /cf/smart-search?q=)
 *   • Natural language query parsing into structured filters
 *   • Hybrid retrieval merging SQL candidates and vector embeddings via Reciprocal Rank Fusion
 *   • Returns interpretation object enabling editable UI chips ("I understood: ...")
 *   • Gracefully falls back to SQL-only search when vector retrieval is unavailable
 */

import { Request, Response } from 'express';
import { parseCollegeQuery, ParsedCollegeQuery } from '../../services/college-finder/parseCollegeQuery';
import { executeHybridSearch } from '../../services/college-finder/hybridSearch';
import { selectRows } from '../../models/college-finder/db-helpers';
import { sequelize } from '../../config/database';
import { observability } from '../../services/college-finder/observability.service';
import { logger } from '../../utils/logger';

export interface SmartSearchResultItem {
  id: string;
  name: string;
  slug: string;
  state: string;
  district?: string | null;
  city?: string | null;
  college_type?: string | null;
  management?: string | null;
  streams?: string[];
  latest_nirf_rank?: number | null;
  nirf_category?: string | null;
  aicte_approved?: boolean | null;
  completeness_score?: number | null;
  annual_fee?: number | null;
  median_salary?: number | null;
  data_quality?: {
    completeness: number;
    has_fees: boolean;
    has_placements: boolean;
    has_cutoffs: boolean;
  };
  search_metrics: {
    rrf_score: number;
    sql_rank: number | null;
    semantic_rank: number | null;
  };
}

export async function smartSearchColleges(req: Request, res: Response): Promise<Response> {
  const startTime = Date.now();
  try {
    const rawQuery = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const limit = Math.min(30, Math.max(1, parseInt(req.query.limit as string, 10) || 20));

    if (!rawQuery) {
      return res.status(400).json({
        success: false,
        message: 'Search query parameter "q" is required.',
      });
    }

    observability.increment('smart_searches_total');

    // 1. Parse query into structured filters (English/Hinglish)
    const { parsed: interpretation, ai_mode } = await parseCollegeQuery(rawQuery);

    // 2. Execute Hybrid Search (SQL + Semantic pgvector)
    const { mode, collegeIds, mergedRanks } = await executeHybridSearch(rawQuery, interpretation, { limit });

    if (collegeIds.length === 0) {
      return res.json({
        success: true,
        query: rawQuery,
        interpretation,
        mode,
        ai_mode,
        count: 0,
        results: [],
      });
    }

    // 3. Hydrate colleges with rich details in rank order
    const hydrationSql = `
      SELECT 
        c.id,
        c.name,
        c.slug,
        c.state,
        c.district,
        c.city,
        c.college_type,
        c.management,
        c.streams,
        c.latest_nirf_rank,
        c.nirf_category,
        c.aicte_approved,
        c.completeness_score,
        f.annual_fee,
        p.median_salary,
        EXISTS(SELECT 1 FROM cf_cutoffs WHERE college_id = c.id) as has_cutoffs
      FROM cf_colleges c
      LEFT JOIN LATERAL (
        SELECT amount as annual_fee FROM cf_fees
        WHERE college_id = c.id AND fee_type IN ('tuition', 'total_course')
        ORDER BY academic_year DESC LIMIT 1
      ) f ON true
      LEFT JOIN LATERAL (
        SELECT median_salary FROM cf_placements
        WHERE college_id = c.id ORDER BY academic_year DESC LIMIT 1
      ) p ON true
      WHERE c.id = ANY(ARRAY[:collegeIds]::uuid[]) AND c.status = 'active';
    `;

    const rawRows = await selectRows<any>(sequelize, hydrationSql, { collegeIds });

    const rankMap = new Map(mergedRanks.map((m) => [m.college_id, m]));
    const rowMap = new Map(rawRows.map((r) => [r.id, r]));

    const results: SmartSearchResultItem[] = [];
    for (const cid of collegeIds) {
      const row = rowMap.get(cid);
      const rankInfo = rankMap.get(cid);
      if (row && rankInfo) {
        results.push({
          id: row.id,
          name: row.name,
          slug: row.slug,
          state: row.state,
          district: row.district,
          city: row.city,
          college_type: row.college_type,
          management: row.management,
          streams: row.streams || [],
          latest_nirf_rank: row.latest_nirf_rank,
          nirf_category: row.nirf_category,
          aicte_approved: Boolean(row.aicte_approved),
          completeness_score: row.completeness_score,
          annual_fee: row.annual_fee ? parseFloat(row.annual_fee) : null,
          median_salary: row.median_salary ? parseFloat(row.median_salary) : null,
          data_quality: {
            completeness: row.completeness_score || 0,
            has_fees: row.annual_fee !== null && row.annual_fee !== undefined,
            has_placements: row.median_salary !== null && row.median_salary !== undefined,
            has_cutoffs: Boolean(row.has_cutoffs),
          },
          search_metrics: {
            rrf_score: rankInfo.rrf_score,
            sql_rank: rankInfo.sql_rank,
            semantic_rank: rankInfo.semantic_rank,
          },
        });
      }
    }

    const durationMs = Date.now() - startTime;
    observability.recordLatency(durationMs);
    if (mode === 'sql_only' || ai_mode === 'fallback') {
      observability.increment('fallback_total');
    }

    return res.json({
      success: true,
      query: rawQuery,
      interpretation,
      mode,
      ai_mode,
      latency_ms: durationMs,
      count: results.length,
      results,
    });
  } catch (err: any) {
    observability.increment('llm_errors_total');
    logger.error('[SmartSearchController] Error in smartSearchColleges:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to process smart search query.',
    });
  }
}
