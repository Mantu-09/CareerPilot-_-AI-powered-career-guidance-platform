/**
 * College Finder — Vector Store Service
 *
 * Implements Prompt 7 Step 2 & 5:
 *   • Manages semantic vector operations under namespace "college-finder-v1"
 *   • Embedding generation using Gemini embedding model (CF_EMBEDDING_MODEL || 'gemini-embedding-001', 768 dimensions)
 *   • Semantic similarity retrieval using PostgreSQL pgvector cosine distance (Override O-3)
 *   • Graceful degradation to empty array when vector store is down or CF_SEMANTIC_ENABLED=false
 */

import axios from 'axios';
import { Sequelize } from 'sequelize';
import { sequelize } from '../../config/database';
import { selectRows } from '../../models/college-finder/db-helpers';
import { logger } from '../../utils/logger';

/** Legacy namespace: gemini-embedding-001 (retired Jun 2026). Kept until re-embed completes. */
export const CF_VECTOR_NAMESPACE = 'college-finder-v1';
/** Current namespace: gemini-embedding-2 (768-dim via Matryoshka truncation, GA Nov 2026). */
export const CF_VECTOR_NAMESPACE_V2 = 'college-finder-v2';
export const CF_EMBEDDING_DIMENSIONS = 768;

export interface VectorSearchResult {
  college_id: string;
  similarity: number;
  metadata: {
    college_id: string;
    state?: string;
    streams?: string[];
    college_type?: string;
    is_nirf_ranked?: boolean;
    data_hash?: string;
  };
}

export interface VectorSearchFilters {
  state?: string | null;
  stream?: string | null;
  college_type?: string | null;
  is_nirf_ranked?: boolean | null;
}

/**
 * Generates 768-dimensional embedding vector via Google Gemini REST API.
 */
export async function generateQueryEmbedding(
  text: string,
  mockVector?: number[],
): Promise<number[]> {
  if (mockVector && Array.isArray(mockVector) && mockVector.length > 0) {
    return mockVector;
  }

  // In offline tests or when API key is missing, return a deterministic normalized vector
  if (process.env.NODE_ENV === 'test' || !process.env.GEMINI_API_KEY) {
    const dummy = new Array(CF_EMBEDDING_DIMENSIONS).fill(0.01);
    return dummy;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.CF_EMBED_MODEL || process.env.CF_EMBEDDING_MODEL || 'gemini-embedding-2';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:embedContent?key=${apiKey}`;

  const truncated = text.length > 2000 ? text.substring(0, 2000) : text;

  const response = await axios.post(
    url,
    {
      model: `models/${model}`,
      content: { role: 'user', parts: [{ text: truncated }] },
      outputDimensionality: CF_EMBEDDING_DIMENSIONS,
    },
    { timeout: 5000 },
  );

  const values = response.data?.embedding?.values;
  if (!Array.isArray(values) || values.length === 0) {
    throw new Error('Gemini embedding API returned empty vector');
  }

  return values;
}

/**
 * Queries the vector store for semantic matches with optional metadata filters.
 * Returns empty array on error or if CF_SEMANTIC_ENABLED=false.
 */
export async function queryVectorStore(params: {
  queryVector: number[];
  namespace?: string;
  limit?: number;
  threshold?: number;
  filters?: VectorSearchFilters;
  customSeq?: Sequelize;
}): Promise<VectorSearchResult[]> {
  const isSemanticEnabled = process.env.CF_SEMANTIC_ENABLED !== 'false';
  if (!isSemanticEnabled) {
    return [];
  }

  const ns = params.namespace || CF_VECTOR_NAMESPACE_V2;
  const limit = params.limit || 20;
  const threshold = params.threshold !== undefined && params.threshold !== null ? params.threshold : 0.25;
  const seq = params.customSeq || sequelize;

  const vectorStr = `[${params.queryVector.join(',')}]`;

  let sql = `
    SELECT 
      college_id,
      metadata,
      (1 - (embedding <=> :vectorStr::vector)) AS similarity
    FROM cf_college_embeddings
    WHERE namespace = :namespace
      AND (1 - (embedding <=> :vectorStr::vector)) >= :threshold
  `;

  const replacements: Record<string, any> = {
    vectorStr,
    namespace: ns,
    threshold,
    limit,
  };

  if (params.filters) {
    if (params.filters.state) {
      sql += ` AND metadata->>'state' = :filterState`;
      replacements.filterState = params.filters.state;
    }
    if (params.filters.college_type) {
      sql += ` AND metadata->>'college_type' = :filterCollegeType`;
      replacements.filterCollegeType = params.filters.college_type;
    }
    if (params.filters.is_nirf_ranked !== undefined && params.filters.is_nirf_ranked !== null) {
      sql += ` AND (metadata->>'is_nirf_ranked')::boolean = :filterNirf`;
      replacements.filterNirf = params.filters.is_nirf_ranked;
    }
  }

  sql += ` ORDER BY similarity DESC LIMIT :limit;`;

  try {
    const rows = await selectRows<{
      college_id: string;
      metadata: any;
      similarity: string | number;
    }>(seq, sql, replacements);

    return rows.map((r) => ({
      college_id: r.college_id,
      similarity: typeof r.similarity === 'number' ? r.similarity : parseFloat(r.similarity),
      metadata: typeof r.metadata === 'string' ? JSON.parse(r.metadata) : r.metadata,
    }));
  } catch (err: any) {
    logger.warn(`[VectorStore] Semantic query failed (falling back to SQL-only): ${err.message}`);
    return [];
  }
}
