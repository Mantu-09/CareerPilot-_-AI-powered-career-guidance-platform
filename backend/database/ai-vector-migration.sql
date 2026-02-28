-- ==========================================================
-- CareerPilot: pgvector Extension & AI Content Embeddings
-- Run this AFTER all other migrations
-- Requires PostgreSQL 15+ with pgvector extension installed
-- ==========================================================

-- Step 1: Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Step 2: Content Embeddings Table (central vector store)
-- This stores embeddings for ALL searchable content across the platform
CREATE TABLE IF NOT EXISTS content_embeddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- What this embedding represents
    entity_type VARCHAR(50) NOT NULL,           -- 'college', 'coaching', 'career', 'job', 'paper', 'tutor', 'accommodation', 'counselor', 'faq', 'study_template'
    entity_id VARCHAR(255) NOT NULL,            -- ID in the source table (UUID or integer as string)
    
    -- The text that was embedded
    content_text TEXT NOT NULL,                  -- Combined searchable text
    content_title VARCHAR(500),                 -- Display title
    content_summary TEXT,                       -- Short summary for AI context
    
    -- The vector embedding (768 dimensions for Google text-embedding-004)
    embedding vector(768) NOT NULL,
    
    -- Structured metadata for hybrid search (vector + SQL filters)
    metadata JSONB NOT NULL DEFAULT '{}',       -- Flexible metadata: city, state, category, fees, rating, etc.
    
    -- Navigation
    url_path VARCHAR(500),                      -- Frontend route: /colleges/iit-delhi, /coaching/allen-kota
    
    -- Freshness tracking
    content_hash VARCHAR(64),                   -- SHA-256 of content_text to detect changes
    last_synced_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Uniqueness: one embedding per entity
    UNIQUE(entity_type, entity_id)
);

-- Step 3: Indexes for fast hybrid search

-- HNSW index for approximate nearest neighbor search (fastest for <1M vectors)
CREATE INDEX IF NOT EXISTS idx_embeddings_vector_hnsw 
ON content_embeddings 
USING hnsw (embedding vector_cosine_ops)
WITH (m = 16, ef_construction = 64);

-- Filter indexes for hybrid search
CREATE INDEX IF NOT EXISTS idx_embeddings_entity_type ON content_embeddings(entity_type);
CREATE INDEX IF NOT EXISTS idx_embeddings_metadata ON content_embeddings USING gin(metadata jsonb_path_ops);
CREATE INDEX IF NOT EXISTS idx_embeddings_last_synced ON content_embeddings(last_synced_at);

-- Step 4: AI Chat Sessions (for conversation memory)
CREATE TABLE IF NOT EXISTS ai_chat_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    session_type VARCHAR(50) DEFAULT 'chat',    -- 'chat', 'search', 'recommendation'
    title VARCHAR(255),                         -- Auto-generated session title
    
    -- Conversation messages stored as JSONB array
    messages JSONB NOT NULL DEFAULT '[]',
    
    -- RAG context used in this session
    rag_sources JSONB DEFAULT '[]',             -- [{entity_type, entity_id, url_path, relevance_score}]
    
    -- User profile snapshot at time of chat
    profile_context JSONB,
    
    -- Session metadata
    total_messages INTEGER DEFAULT 0,
    total_tokens_used INTEGER DEFAULT 0,
    last_intent VARCHAR(50),
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() + INTERVAL '30 days'
);

CREATE INDEX IF NOT EXISTS idx_chat_sessions_user ON ai_chat_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_updated ON ai_chat_sessions(updated_at DESC);

-- Step 5: AI Search Analytics (track what users search for)
CREATE TABLE IF NOT EXISTS ai_search_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID,                               -- NULL for anonymous searches
    query_text TEXT NOT NULL,
    query_embedding vector(768),                -- Cache the query embedding
    
    -- Search parameters
    entity_types_searched VARCHAR(50)[] DEFAULT '{}',
    filters_applied JSONB DEFAULT '{}',
    
    -- Results
    results_count INTEGER DEFAULT 0,
    top_results JSONB DEFAULT '[]',             -- [{entity_type, entity_id, score}]
    response_time_ms INTEGER,
    
    -- User feedback
    clicked_result_id VARCHAR(255),
    was_helpful BOOLEAN,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_search_logs_user ON ai_search_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_search_logs_created ON ai_search_logs(created_at DESC);

-- Step 6: Embedding Sync Status (track what's been indexed)
CREATE TABLE IF NOT EXISTS embedding_sync_status (
    entity_type VARCHAR(50) PRIMARY KEY,
    last_full_sync_at TIMESTAMP WITH TIME ZONE,
    last_incremental_sync_at TIMESTAMP WITH TIME ZONE,
    total_entities INTEGER DEFAULT 0,
    total_embedded INTEGER DEFAULT 0,
    sync_errors JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Step 7: Helper function for semantic search
CREATE OR REPLACE FUNCTION semantic_search(
    query_embedding vector(768),
    search_entity_types TEXT[] DEFAULT NULL,
    metadata_filters JSONB DEFAULT NULL,
    match_limit INTEGER DEFAULT 10,
    similarity_threshold FLOAT DEFAULT 0.3
)
RETURNS TABLE (
    id UUID,
    entity_type VARCHAR(50),
    entity_id VARCHAR(255),
    content_title VARCHAR(500),
    content_summary TEXT,
    url_path VARCHAR(500),
    metadata JSONB,
    similarity FLOAT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ce.id,
        ce.entity_type,
        ce.entity_id,
        ce.content_title,
        ce.content_summary,
        ce.url_path,
        ce.metadata,
        (1 - (ce.embedding <=> query_embedding))::FLOAT AS similarity
    FROM content_embeddings ce
    WHERE 
        -- Entity type filter
        (search_entity_types IS NULL OR ce.entity_type = ANY(search_entity_types))
        -- Metadata filter (e.g., {"city": "Delhi", "type": "engineering"})
        AND (metadata_filters IS NULL OR ce.metadata @> metadata_filters)
        -- Similarity threshold
        AND (1 - (ce.embedding <=> query_embedding)) >= similarity_threshold
    ORDER BY ce.embedding <=> query_embedding
    LIMIT match_limit;
END;
$$ LANGUAGE plpgsql;

-- Step 8: Helper function for hybrid search (vector + full-text)
CREATE OR REPLACE FUNCTION hybrid_search(
    query_embedding vector(768),
    text_query TEXT DEFAULT NULL,
    search_entity_types TEXT[] DEFAULT NULL,
    metadata_filters JSONB DEFAULT NULL,
    match_limit INTEGER DEFAULT 10,
    vector_weight FLOAT DEFAULT 0.7,
    text_weight FLOAT DEFAULT 0.3
)
RETURNS TABLE (
    id UUID,
    entity_type VARCHAR(50),
    entity_id VARCHAR(255),
    content_title VARCHAR(500),
    content_summary TEXT,
    content_text TEXT,
    url_path VARCHAR(500),
    metadata JSONB,
    vector_score FLOAT,
    text_score FLOAT,
    combined_score FLOAT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ce.id,
        ce.entity_type,
        ce.entity_id,
        ce.content_title,
        ce.content_summary,
        ce.content_text,
        ce.url_path,
        ce.metadata,
        (1 - (ce.embedding <=> query_embedding))::FLOAT AS vector_score,
        CASE 
            WHEN text_query IS NOT NULL AND text_query != '' THEN
                ts_rank(to_tsvector('english', ce.content_text), plainto_tsquery('english', text_query))::FLOAT
            ELSE 0.0
        END AS text_score,
        (
            vector_weight * (1 - (ce.embedding <=> query_embedding))::FLOAT +
            text_weight * CASE 
                WHEN text_query IS NOT NULL AND text_query != '' THEN
                    ts_rank(to_tsvector('english', ce.content_text), plainto_tsquery('english', text_query))::FLOAT
                ELSE 0.0
            END
        )::FLOAT AS combined_score
    FROM content_embeddings ce
    WHERE 
        (search_entity_types IS NULL OR ce.entity_type = ANY(search_entity_types))
        AND (metadata_filters IS NULL OR ce.metadata @> metadata_filters)
    ORDER BY combined_score DESC
    LIMIT match_limit;
END;
$$ LANGUAGE plpgsql;

-- Step 9: Full-text search index on content
CREATE INDEX IF NOT EXISTS idx_embeddings_fulltext 
ON content_embeddings 
USING gin(to_tsvector('english', content_text));

-- Step 10: Insert initial sync status records
INSERT INTO embedding_sync_status (entity_type) VALUES
    ('college'),
    ('coaching'),
    ('career'),
    ('job'),
    ('paper'),
    ('tutor'),
    ('accommodation'),
    ('counselor'),
    ('faq'),
    ('study_template')
ON CONFLICT (entity_type) DO NOTHING;

-- Done!
-- Next steps:
-- 1. Run the embedding pipeline (ai-service) to populate content_embeddings
-- 2. The ai-service will generate embeddings using Google text-embedding-004
-- 3. Search queries will use the semantic_search() or hybrid_search() functions
