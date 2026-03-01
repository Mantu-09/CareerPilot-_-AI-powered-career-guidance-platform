const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const SUPABASE_CONFIG = {
  host: 'db.auvvadchtgnvgynctfwc.supabase.co',
  port: 5432,
  user: 'postgres',
  password: 'MantuCareerPilot2026',
  database: 'postgres',
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 30000,
  statement_timeout: 60000
};

async function runMigrations() {
  const c = new Client(SUPABASE_CONFIG);
  await c.connect();
  console.log('Connected to Supabase PostgreSQL!\n');

  // ========= PHASE 1: ENUM types from init.sql =========
  console.log('=== PHASE 1: Creating ENUM types (init.sql) ===');
  const enums = [
    "CREATE TYPE user_role AS ENUM ('student', 'parent', 'teacher', 'counselor', 'admin')",
    "CREATE TYPE user_status AS ENUM ('active', 'inactive', 'suspended', 'pending')",
    "CREATE TYPE gender_type AS ENUM ('male', 'female', 'other')",
    "CREATE TYPE teacher_type AS ENUM ('teacher', 'counselor')",
    "CREATE TYPE teaching_mode AS ENUM ('online', 'offline', 'both')",
    "CREATE TYPE college_type AS ENUM ('government', 'private', 'deemed', 'autonomous')",
    "CREATE TYPE college_category AS ENUM ('engineering', 'medical', 'law', 'management', 'arts', 'science', 'commerce', 'pharmacy', 'architecture', 'design', 'other')",
    "CREATE TYPE booking_status AS ENUM ('pending', 'confirmed', 'completed', 'cancelled', 'no_show')",
    "CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'refunded', 'failed')",
    "CREATE TYPE task_priority AS ENUM ('low', 'medium', 'high', 'urgent')",
    "CREATE TYPE task_status AS ENUM ('pending', 'in_progress', 'completed', 'skipped')",
    "CREATE TYPE contact_category AS ENUM ('general', 'technical', 'feedback', 'partnership', 'complaint', 'other')",
    "CREATE TYPE contact_status AS ENUM ('new', 'in_progress', 'resolved', 'closed')",
    "CREATE TYPE ticket_category AS ENUM ('account', 'payment', 'technical', 'content', 'feature_request', 'bug', 'other')",
    "CREATE TYPE ticket_status AS ENUM ('open', 'in_progress', 'pending_user', 'resolved', 'closed')",
    "CREATE TYPE sender_type AS ENUM ('user', 'support', 'system')",
  ];
  for (const sql of enums) {
    const typeName = sql.match(/CREATE TYPE (\S+)/)[1];
    try {
      await c.query(sql);
      console.log(`  [OK] ${typeName}`);
    } catch (e) {
      if (e.code === '42710') console.log(`  [--] ${typeName} (already exists)`);
      else console.log(`  [X]  ${typeName}: ${e.message.substring(0, 80)}`);
    }
  }

  // ========= PHASE 2: College ENUMs =========
  console.log('\n=== PHASE 2: College migration ENUMs ===');
  const collegeEnums = [
    `DO $$ BEGIN CREATE TYPE enum_colleges_v2_type AS ENUM ('university', 'college', 'iit', 'iim', 'nit', 'iiit', 'medical', 'law', 'arts', 'deemed', 'autonomous', 'private'); EXCEPTION WHEN duplicate_object THEN null; END $$`,
    `DO $$ BEGIN CREATE TYPE enum_colleges_v2_category AS ENUM ('engineering', 'medical', 'management', 'law', 'arts', 'science', 'commerce', 'pharmacy', 'architecture', 'design', 'hospitality', 'agriculture', 'education', 'other'); EXCEPTION WHEN duplicate_object THEN null; END $$`,
    `DO $$ BEGIN CREATE TYPE enum_college_courses_v2_level AS ENUM ('undergraduate', 'postgraduate', 'doctoral', 'diploma', 'certificate', 'integrated'); EXCEPTION WHEN duplicate_object THEN null; END $$`,
  ];
  for (const sql of collegeEnums) {
    const typeName = sql.match(/CREATE TYPE (\S+)/)[1];
    try {
      await c.query(sql);
      console.log(`  [OK] ${typeName}`);
    } catch (e) {
      console.log(`  [X]  ${typeName}: ${e.message.substring(0, 80)}`);
    }
  }

  // ========= PHASE 3: Accommodation ENUMs =========
  console.log('\n=== PHASE 3: Accommodation migration ENUMs ===');
  const accomEnums = [
    "DO $$ BEGIN CREATE TYPE property_type AS ENUM ('pg', 'hostel', 'flat', 'room', 'shared_room', 'apartment'); EXCEPTION WHEN duplicate_object THEN null; END $$",
    "DO $$ BEGIN CREATE TYPE gender_preference AS ENUM ('male', 'female', 'coed'); EXCEPTION WHEN duplicate_object THEN null; END $$",
    "DO $$ BEGIN CREATE TYPE occupancy_type AS ENUM ('single', 'sharing_2', 'sharing_3', 'sharing_4', 'dormitory'); EXCEPTION WHEN duplicate_object THEN null; END $$",
    "DO $$ BEGIN CREATE TYPE property_status AS ENUM ('active', 'inactive', 'under_review', 'suspended', 'draft'); EXCEPTION WHEN duplicate_object THEN null; END $$",
    "DO $$ BEGIN CREATE TYPE verification_status AS ENUM ('pending', 'verified', 'rejected', 'expired'); EXCEPTION WHEN duplicate_object THEN null; END $$",
    "DO $$ BEGIN CREATE TYPE accommodation_booking_status AS ENUM ('pending', 'confirmed', 'active', 'completed', 'cancelled', 'rejected'); EXCEPTION WHEN duplicate_object THEN null; END $$",
    "DO $$ BEGIN CREATE TYPE inquiry_type AS ENUM ('visit_request', 'booking', 'information', 'callback'); EXCEPTION WHEN duplicate_object THEN null; END $$",
    "DO $$ BEGIN CREATE TYPE inquiry_status AS ENUM ('pending', 'responded', 'scheduled', 'completed', 'cancelled'); EXCEPTION WHEN duplicate_object THEN null; END $$",
    "DO $$ BEGIN CREATE TYPE property_image_type AS ENUM ('exterior', 'room', 'bathroom', 'kitchen', 'common_area', 'entrance', 'terrace', 'other'); EXCEPTION WHEN duplicate_object THEN null; END $$",
    "DO $$ BEGIN CREATE TYPE amenity_category AS ENUM ('basic', 'comfort', 'security', 'food', 'study', 'entertainment', 'parking', 'other'); EXCEPTION WHEN duplicate_object THEN null; END $$",
    "DO $$ BEGIN CREATE TYPE food_type AS ENUM ('veg', 'non_veg', 'both', 'jain'); EXCEPTION WHEN duplicate_object THEN null; END $$",
  ];
  for (const sql of accomEnums) {
    const typeName = sql.match(/CREATE TYPE (\S+)/)[1];
    try {
      await c.query(sql);
      console.log(`  [OK] ${typeName}`);
    } catch (e) {
      console.log(`  [X]  ${typeName}: ${e.message.substring(0, 80)}`);
    }
  }

  // ========= PHASE 4: Job ENUMs =========
  console.log('\n=== PHASE 4: Job migration ENUMs ===');
  const jobEnums = [
    "DO $$ BEGIN CREATE TYPE job_type AS ENUM ('full-time', 'part-time', 'internship', 'contract', 'freelance'); EXCEPTION WHEN duplicate_object THEN null; END $$",
    "DO $$ BEGIN CREATE TYPE salary_type AS ENUM ('monthly', 'yearly', 'hourly', 'stipend'); EXCEPTION WHEN duplicate_object THEN null; END $$",
    "DO $$ BEGIN CREATE TYPE location_type AS ENUM ('remote', 'onsite', 'hybrid'); EXCEPTION WHEN duplicate_object THEN null; END $$",
    "DO $$ BEGIN CREATE TYPE job_status AS ENUM ('active', 'inactive', 'closed', 'draft', 'expired'); EXCEPTION WHEN duplicate_object THEN null; END $$",
    "DO $$ BEGIN CREATE TYPE application_status AS ENUM ('pending', 'reviewing', 'shortlisted', 'interviewed', 'offered', 'hired', 'rejected', 'withdrawn'); EXCEPTION WHEN duplicate_object THEN null; END $$",
  ];
  for (const sql of jobEnums) {
    const typeName = sql.match(/CREATE TYPE (\S+)/)[1];
    try {
      await c.query(sql);
      console.log(`  [OK] ${typeName}`);
    } catch (e) {
      console.log(`  [X]  ${typeName}: ${e.message.substring(0, 80)}`);
    }
  }

  // ========= PHASE 5: AI Vector migration =========
  console.log('\n=== PHASE 5: AI Vector Tables & Functions ===');
  const aiSql = fs.readFileSync(path.join(__dirname, 'database', 'ai-vector-migration.sql'), 'utf8');
  // Split by semicolons but skip comments, and execute each statement
  const statements = aiSql
    .replace(/--[^\n]*/g, '')  // Remove single-line comments
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 5);
  
  // We need to handle the PL/pgSQL blocks differently (they contain semicolons)
  // Let's just run the whole file at once instead
  try {
    await c.query(aiSql);
    console.log('  [OK] AI vector migration (all tables, indexes, functions, seed data)');
  } catch (e) {
    // If the whole file fails, try key parts individually
    console.log(`  [!]  Full SQL failed: ${e.message.substring(0, 80)}`);
    console.log('  Trying individual statements...');
    
    const parts = [
      { name: 'content_embeddings table', sql: `CREATE TABLE IF NOT EXISTS content_embeddings (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), entity_type VARCHAR(50) NOT NULL, entity_id VARCHAR(255) NOT NULL, content_text TEXT NOT NULL, content_title VARCHAR(500), content_summary TEXT, embedding vector(768) NOT NULL, metadata JSONB NOT NULL DEFAULT '{}', url_path VARCHAR(500), content_hash VARCHAR(64), last_synced_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(), created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(), updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(), UNIQUE(entity_type, entity_id))` },
      { name: 'HNSW index', sql: `CREATE INDEX IF NOT EXISTS idx_embeddings_vector_hnsw ON content_embeddings USING hnsw (embedding vector_cosine_ops) WITH (m = 16, ef_construction = 64)` },
      { name: 'entity_type index', sql: `CREATE INDEX IF NOT EXISTS idx_embeddings_entity_type ON content_embeddings(entity_type)` },
      { name: 'metadata index', sql: `CREATE INDEX IF NOT EXISTS idx_embeddings_metadata ON content_embeddings USING gin(metadata jsonb_path_ops)` },
      { name: 'last_synced index', sql: `CREATE INDEX IF NOT EXISTS idx_embeddings_last_synced ON content_embeddings(last_synced_at)` },
      { name: 'ai_chat_sessions table', sql: `CREATE TABLE IF NOT EXISTS ai_chat_sessions (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL, session_type VARCHAR(50) DEFAULT 'chat', title VARCHAR(255), messages JSONB NOT NULL DEFAULT '[]', rag_sources JSONB DEFAULT '[]', profile_context JSONB, total_messages INTEGER DEFAULT 0, total_tokens_used INTEGER DEFAULT 0, last_intent VARCHAR(50), created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(), updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(), expires_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() + INTERVAL '30 days')` },
      { name: 'chat_sessions indexes', sql: `CREATE INDEX IF NOT EXISTS idx_chat_sessions_user ON ai_chat_sessions(user_id); CREATE INDEX IF NOT EXISTS idx_chat_sessions_updated ON ai_chat_sessions(updated_at DESC)` },
      { name: 'ai_search_logs table', sql: `CREATE TABLE IF NOT EXISTS ai_search_logs (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID, query_text TEXT NOT NULL, query_embedding vector(768), entity_types_searched VARCHAR(50)[] DEFAULT '{}', filters_applied JSONB DEFAULT '{}', results_count INTEGER DEFAULT 0, top_results JSONB DEFAULT '[]', response_time_ms INTEGER, clicked_result_id VARCHAR(255), was_helpful BOOLEAN, created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW())` },
      { name: 'search_logs indexes', sql: `CREATE INDEX IF NOT EXISTS idx_search_logs_user ON ai_search_logs(user_id); CREATE INDEX IF NOT EXISTS idx_search_logs_created ON ai_search_logs(created_at DESC)` },
      { name: 'embedding_sync_status table', sql: `CREATE TABLE IF NOT EXISTS embedding_sync_status (entity_type VARCHAR(50) PRIMARY KEY, last_full_sync_at TIMESTAMP WITH TIME ZONE, last_incremental_sync_at TIMESTAMP WITH TIME ZONE, total_entities INTEGER DEFAULT 0, total_embedded INTEGER DEFAULT 0, sync_errors JSONB DEFAULT '[]', created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(), updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW())` },
      { name: 'fulltext index', sql: `CREATE INDEX IF NOT EXISTS idx_embeddings_fulltext ON content_embeddings USING gin(to_tsvector('english', content_text))` },
      { name: 'sync status seed', sql: `INSERT INTO embedding_sync_status (entity_type) VALUES ('college'),('coaching'),('career'),('job'),('paper'),('tutor'),('accommodation'),('counselor'),('faq'),('study_template') ON CONFLICT (entity_type) DO NOTHING` },
    ];
    
    for (const p of parts) {
      try {
        await c.query(p.sql);
        console.log(`  [OK] ${p.name}`);
      } catch (e2) {
        console.log(`  [X]  ${p.name}: ${e2.message.substring(0, 80)}`);
      }
    }
    
    // Run the PL/pgSQL functions separately from the file
    try {
      const semanticFn = aiSql.match(/CREATE OR REPLACE FUNCTION semantic_search[\s\S]*?\$\$ LANGUAGE plpgsql;/);
      if (semanticFn) {
        await c.query(semanticFn[0]);
        console.log('  [OK] semantic_search function');
      }
    } catch (e2) {
      console.log(`  [X]  semantic_search function: ${e2.message.substring(0, 80)}`);
    }
    
    try {
      const hybridFn = aiSql.match(/CREATE OR REPLACE FUNCTION hybrid_search[\s\S]*?\$\$ LANGUAGE plpgsql;/);
      if (hybridFn) {
        await c.query(hybridFn[0]);
        console.log('  [OK] hybrid_search function');
      }
    } catch (e2) {
      console.log(`  [X]  hybrid_search function: ${e2.message.substring(0, 80)}`);
    }
  }

  // ========= VERIFY =========
  console.log('\n=== VERIFICATION ===');
  const types = await c.query("SELECT typname FROM pg_type WHERE typtype = 'e' ORDER BY typname");
  console.log(`ENUM types: ${types.rows.length}`, types.rows.map(r => r.typname));
  
  const tables = await c.query("SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename");
  console.log(`Public tables: ${tables.rows.length}`, tables.rows.map(r => r.tablename));
  
  const indexes = await c.query("SELECT indexname FROM pg_indexes WHERE schemaname = 'public' AND indexname LIKE 'idx_%' ORDER BY indexname");
  console.log(`Custom indexes: ${indexes.rows.length}`, indexes.rows.map(r => r.indexname));
  
  const funcs = await c.query("SELECT proname FROM pg_proc WHERE pronamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'public') ORDER BY proname");
  console.log(`Functions: ${funcs.rows.length}`, funcs.rows.map(r => r.proname));

  await c.end();
  console.log('\n=== MIGRATIONS COMPLETE ===');
}

runMigrations().catch(e => {
  console.error('FATAL:', e.message);
  process.exit(1);
});
