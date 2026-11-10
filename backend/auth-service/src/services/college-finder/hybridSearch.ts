/**
 * College Finder — Hybrid Retrieval & Reciprocal Rank Fusion (RRF)
 *
 * Implements Prompt 7 Step 5:
 *   • Combines SQL lexical candidates (hard filters + ILIKE/trigram)
 *     with Semantic candidates (pgvector/Pinecone metadata-filtered by state/stream).
 *   • Merges candidates using standard Reciprocal Rank Fusion (RRF, k=60).
 *   • Automatically falls back to SQL-only search if vector retrieval fails,
 *     times out, or CF_SEMANTIC_ENABLED=false.
 */

import { ParsedCollegeQuery } from './parseCollegeQuery';
import { generateQueryEmbedding, queryVectorStore } from './vectorStore.service';
import { selectRows } from '../../models/college-finder/db-helpers';
import { sequelize } from '../../config/database';
import { logger } from '../../utils/logger';

export interface RankedCandidate {
  college_id: string;
  score?: number;
  [key: string]: any;
}

export interface MergedSearchResult {
  college_id: string;
  rrf_score: number;
  sql_rank: number | null;
  semantic_rank: number | null;
}

/**
 * Standard Reciprocal Rank Fusion (RRF) algorithm:
 * RRF_score(d) = sum_{m in models} 1 / (k + rank_m(d))
 * Default k = 60 (standard IR benchmark constant).
 */
export function reciprocalRankFusion(
  sqlCandidates: RankedCandidate[],
  semanticCandidates: RankedCandidate[],
  k = 60,
): MergedSearchResult[] {
  const scoreMap = new Map<
    string,
    { rrf_score: number; sql_rank: number | null; semantic_rank: number | null }
  >();

  // 1. Process SQL Ranked Candidates (1-based ranks)
  sqlCandidates.forEach((item, index) => {
    const rank = index + 1;
    const current = scoreMap.get(item.college_id) || {
      rrf_score: 0,
      sql_rank: null,
      semantic_rank: null,
    };
    current.sql_rank = rank;
    current.rrf_score += 1 / (k + rank);
    scoreMap.set(item.college_id, current);
  });

  // 2. Process Semantic Ranked Candidates (1-based ranks)
  semanticCandidates.forEach((item, index) => {
    const rank = index + 1;
    const current = scoreMap.get(item.college_id) || {
      rrf_score: 0,
      sql_rank: null,
      semantic_rank: null,
    };
    current.semantic_rank = rank;
    current.rrf_score += 1 / (k + rank);
    scoreMap.set(item.college_id, current);
  });

  // 3. Convert to array and sort by RRF score descending
  const merged: MergedSearchResult[] = Array.from(scoreMap.entries()).map(([college_id, data]) => ({
    college_id,
    rrf_score: parseFloat(data.rrf_score.toFixed(6)),
    sql_rank: data.sql_rank,
    semantic_rank: data.semantic_rank,
  }));

  merged.sort((a, b) => b.rrf_score - a.rrf_score);
  return merged;
}

export interface HybridSearchOptions {
  limit?: number;
  mockVectorCandidates?: RankedCandidate[];
  mockSqlCandidates?: RankedCandidate[];
}

/**
 * Executes hybrid search combining SQL query and Semantic Vector search.
 */
export async function executeHybridSearch(
  rawQuery: string,
  filters: ParsedCollegeQuery,
  options: HybridSearchOptions = {},
): Promise<{
  mode: 'hybrid' | 'sql_only';
  collegeIds: string[];
  mergedRanks: MergedSearchResult[];
}> {
  const limit = options.limit || 20;

  // ── 1. Fetch SQL Candidates ───────────────────────────────────
  let sqlCandidates: RankedCandidate[] = [];

  if (options.mockSqlCandidates) {
    sqlCandidates = options.mockSqlCandidates;
  } else {
    try {
      let sql = `
        SELECT 
          c.id as college_id,
          c.name,
          c.state,
          c.latest_nirf_rank,
          c.data_completeness_score as completeness_score
        FROM cf_colleges c
        WHERE c.status = 'active'
      `;
      const replacements: Record<string, any> = { limit: limit * 2 };

      // State filter
      if (filters.states && filters.states.length > 0) {
        sql += ` AND c.state = ANY(ARRAY[:states])`;
        replacements.states = filters.states;
      }

      // Stream filter
      if (filters.stream) {
        sql += ` AND (:streamLower = ANY(SELECT LOWER(unnest(c.streams))))`;
        replacements.streamLower = filters.stream.toLowerCase();
      }

      // College type
      if (filters.collegeType) {
        sql += ` AND LOWER(c.college_type) = LOWER(:collegeType)`;
        replacements.collegeType = filters.collegeType;
      }

      // Branch / Specialisation & Seat capacity filter (Phase 6)
      if (filters.branch || filters.maxSeats || filters.minSeats) {
        let progClause = `EXISTS (SELECT 1 FROM cf_programs p WHERE p.college_id = c.id AND p.status != 'closed'`;
        if (filters.branch) {
          progClause += ` AND (p.program_name ILIKE :branchPattern OR p.canonical_name ILIKE :branchPattern)`;
          replacements.branchPattern = `%${filters.branch}%`;
        }
        if (filters.maxSeats) {
          progClause += ` AND p.intake <= :maxSeats`;
          replacements.maxSeats = filters.maxSeats;
        }
        if (filters.minSeats) {
          progClause += ` AND p.intake >= :minSeats`;
          replacements.minSeats = filters.minSeats;
        }
        progClause += `)`;
        sql += ` AND ${progClause}`;
      }

      // Keyword / Name match
      if (filters.keywords && filters.keywords.length > 0) {
        const kwClause = filters.keywords
          .map((_, i) => `c.name ILIKE :kw_${i}`)
          .join(' OR ');
        sql += ` AND (${kwClause})`;
        filters.keywords.forEach((kw, i) => {
          replacements[`kw_${i}`] = `%${kw}%`;
        });
      } else if (rawQuery.trim().length > 0) {
        sql += ` AND c.name ILIKE :rawQuery`;
        replacements.rawQuery = `%${rawQuery.trim()}%`;
      }

      sql += ` ORDER BY c.latest_nirf_rank ASC NULLS LAST, c.data_completeness_score DESC LIMIT :limit;`;

      sqlCandidates = await selectRows<RankedCandidate>(sequelize, sql, replacements);
    } catch (err: any) {
      logger.warn(`[HybridSearch] SQL search error: ${err.message}`);
      sqlCandidates = [];
    }
  }

  // ── 2. Fetch Semantic Candidates ──────────────────────────────
  let semanticCandidates: RankedCandidate[] = [];
  const semanticEnabled = process.env.CF_SEMANTIC_ENABLED !== 'false';

  if (!semanticEnabled) {
    logger.info('[HybridSearch] CF_SEMANTIC_ENABLED=false; skipping vector retrieval.');
  } else if (options.mockVectorCandidates) {
    semanticCandidates = options.mockVectorCandidates;
  } else {
    try {
      const queryVector = await generateQueryEmbedding(rawQuery);
      const vectorResults = await queryVectorStore({
        queryVector,
        limit: limit * 2,
        filters: {
          state: filters.states.length > 0 ? filters.states[0] : null,
          college_type: filters.collegeType || null,
        },
      });

      semanticCandidates = vectorResults.map((vr) => ({
        college_id: vr.college_id,
        score: vr.similarity,
      }));
    } catch (err: any) {
      logger.warn(`[HybridSearch] Semantic search failed: ${err.message}`);
      semanticCandidates = [];
    }
  }

  // ── 3. Merge or Fallback ──────────────────────────────────────
  if (semanticCandidates.length > 0) {
    const merged = reciprocalRankFusion(sqlCandidates, semanticCandidates, 60);
    const topIds = merged.slice(0, limit).map((m) => m.college_id);
    return {
      mode: 'hybrid',
      collegeIds: topIds,
      mergedRanks: merged.slice(0, limit),
    };
  }

  // Fallback to SQL-only
  const sqlOnlyRanks: MergedSearchResult[] = sqlCandidates.slice(0, limit).map((item, idx) => ({
    college_id: item.college_id,
    rrf_score: parseFloat((1 / (60 + idx + 1)).toFixed(6)),
    sql_rank: idx + 1,
    semantic_rank: null,
  }));

  return {
    mode: 'sql_only',
    collegeIds: sqlOnlyRanks.map((r) => r.college_id),
    mergedRanks: sqlOnlyRanks,
  };
}
