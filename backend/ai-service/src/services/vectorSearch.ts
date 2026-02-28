import { query } from '../config/database';
import { generateEmbedding } from './gemini';
import { config } from '../config';

export interface SearchResult {
  id: string;
  entityType: string;
  entityId: string;
  title: string;
  summary: string;
  urlPath: string;
  metadata: Record<string, any>;
  similarity: number;
}

export interface SearchOptions {
  entityTypes?: string[];
  metadataFilters?: Record<string, any>;
  limit?: number;
  threshold?: number;
  textQuery?: string; // For hybrid search
}

/**
 * Semantic search across all platform content using pgvector
 * This is the core "Grok-like" search engine
 */
export async function semanticSearch(
  queryText: string,
  options: SearchOptions = {}
): Promise<SearchResult[]> {
  const {
    entityTypes,
    metadataFilters,
    limit = config.search.defaultLimit,
    threshold = config.search.similarityThreshold,
    textQuery,
  } = options;

  // Generate embedding for the search query
  const queryEmbedding = await generateEmbedding(queryText);
  const embeddingStr = `[${queryEmbedding.join(',')}]`;

  // Use hybrid search if text query is provided, otherwise pure semantic
  if (textQuery) {
    return hybridSearch(embeddingStr, textQuery, entityTypes, metadataFilters, limit);
  }

  // Build the query dynamically
  let sql = `
    SELECT 
      id,
      entity_type,
      entity_id,
      content_title,
      content_summary,
      url_path,
      metadata,
      (1 - (embedding <=> $1::vector)) AS similarity
    FROM content_embeddings
    WHERE (1 - (embedding <=> $1::vector)) >= $2
  `;
  const params: any[] = [embeddingStr, threshold];
  let paramIdx = 3;

  if (entityTypes && entityTypes.length > 0) {
    sql += ` AND entity_type = ANY($${paramIdx})`;
    params.push(entityTypes);
    paramIdx++;
  }

  if (metadataFilters && Object.keys(metadataFilters).length > 0) {
    sql += ` AND metadata @> $${paramIdx}::jsonb`;
    params.push(JSON.stringify(metadataFilters));
    paramIdx++;
  }

  sql += ` ORDER BY embedding <=> $1::vector LIMIT $${paramIdx}`;
  params.push(limit);

  const result = await query(sql, params);

  return result.rows.map((row: any) => ({
    id: row.id,
    entityType: row.entity_type,
    entityId: row.entity_id,
    title: row.content_title,
    summary: row.content_summary,
    urlPath: row.url_path,
    metadata: row.metadata,
    similarity: parseFloat(row.similarity),
  }));
}

/**
 * Hybrid search combining vector similarity + full-text search
 */
async function hybridSearch(
  embeddingStr: string,
  textQuery: string,
  entityTypes?: string[],
  metadataFilters?: Record<string, any>,
  limit: number = 10
): Promise<SearchResult[]> {
  let sql = `
    SELECT 
      id,
      entity_type,
      entity_id,
      content_title,
      content_summary,
      url_path,
      metadata,
      (
        0.7 * (1 - (embedding <=> $1::vector)) +
        0.3 * COALESCE(ts_rank(to_tsvector('english', content_text), plainto_tsquery('english', $2)), 0)
      ) AS similarity
    FROM content_embeddings
    WHERE 1=1
  `;
  const params: any[] = [embeddingStr, textQuery];
  let paramIdx = 3;

  if (entityTypes && entityTypes.length > 0) {
    sql += ` AND entity_type = ANY($${paramIdx})`;
    params.push(entityTypes);
    paramIdx++;
  }

  if (metadataFilters && Object.keys(metadataFilters).length > 0) {
    sql += ` AND metadata @> $${paramIdx}::jsonb`;
    params.push(JSON.stringify(metadataFilters));
    paramIdx++;
  }

  sql += ` ORDER BY similarity DESC LIMIT $${paramIdx}`;
  params.push(limit);

  const result = await query(sql, params);

  return result.rows.map((row: any) => ({
    id: row.id,
    entityType: row.entity_type,
    entityId: row.entity_id,
    title: row.content_title,
    summary: row.content_summary,
    urlPath: row.url_path,
    metadata: row.metadata,
    similarity: parseFloat(row.similarity),
  }));
}

/**
 * Get similar entities (for "More like this" features)
 */
export async function findSimilar(
  entityType: string,
  entityId: string,
  limit: number = 5
): Promise<SearchResult[]> {
  const sql = `
    SELECT 
      b.id,
      b.entity_type,
      b.entity_id,
      b.content_title,
      b.content_summary,
      b.url_path,
      b.metadata,
      (1 - (b.embedding <=> a.embedding)) AS similarity
    FROM content_embeddings a
    JOIN content_embeddings b ON a.id != b.id
    WHERE a.entity_type = $1 AND a.entity_id = $2
      AND b.entity_type = $1
    ORDER BY b.embedding <=> a.embedding
    LIMIT $3
  `;

  const result = await query(sql, [entityType, entityId, limit]);

  return result.rows.map((row: any) => ({
    id: row.id,
    entityType: row.entity_type,
    entityId: row.entity_id,
    title: row.content_title,
    summary: row.content_summary,
    urlPath: row.url_path,
    metadata: row.metadata,
    similarity: parseFloat(row.similarity),
  }));
}

/**
 * Log search for analytics
 */
export async function logSearch(
  userId: string | null,
  queryText: string,
  entityTypes: string[],
  results: SearchResult[],
  responseTimeMs: number
): Promise<void> {
  try {
    const topResults = results.slice(0, 5).map(r => ({
      entity_type: r.entityType,
      entity_id: r.entityId,
      score: r.similarity,
    }));

    await query(
      `INSERT INTO ai_search_logs (user_id, query_text, entity_types_searched, results_count, top_results, response_time_ms)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [userId, queryText, entityTypes, results.length, JSON.stringify(topResults), responseTimeMs]
    );
  } catch (error) {
    // Don't fail the search if logging fails
    console.error('Search logging error:', error);
  }
}
