/**
 * Comprehensive Supabase + RAG + Vector Search Verification Script
 */
const { Client } = require('pg');

const DB_CONFIG = {
  host: 'db.auvvadchtgnvgynctfwc.supabase.co',
  port: 5432,
  database: 'postgres',
  user: 'postgres',
  password: 'MantuCareerPilot2026',
  ssl: { rejectUnauthorized: false }
};

async function run() {
  const c = new Client(DB_CONFIG);
  await c.connect();
  console.log('=== SUPABASE CONNECTION ===');
  const ver = await c.query('SELECT version()');
  console.log('DB:', ver.rows[0].version.split(',')[0]);

  // 1. Check extensions
  console.log('\n=== EXTENSIONS ===');
  const exts = await c.query("SELECT extname, extversion FROM pg_extension WHERE extname IN ('vector','pg_trgm','uuid-ossp') ORDER BY extname");
  exts.rows.forEach(r => console.log(` ${r.extname} v${r.extversion}`));

  // 2. Check AI/vector tables
  console.log('\n=== AI VECTOR TABLES ===');
  const aiTables = ['content_embeddings', 'ai_chat_sessions', 'ai_search_logs', 'embedding_sync_status'];
  for (const t of aiTables) {
    const cnt = await c.query(`SELECT count(*) as cnt FROM "${t}"`);
    const cols = await c.query(`SELECT column_name, data_type FROM information_schema.columns WHERE table_name = $1 ORDER BY ordinal_position`, [t]);
    console.log(` ${t}: ${cnt.rows[0].cnt} rows, ${cols.rows.length} columns`);
  }

  // 3. Check vector column exists
  console.log('\n=== VECTOR COLUMN CHECK ===');
  const vecCol = await c.query(`SELECT column_name, data_type, udt_name FROM information_schema.columns WHERE table_name = 'content_embeddings' AND column_name = 'embedding'`);
  if (vecCol.rows.length > 0) {
    console.log(` content_embeddings.embedding: type=${vecCol.rows[0].udt_name}`);
  } else {
    console.log(' WARNING: embedding column not found!');
  }

  // 4. Check indexes (especially HNSW vector index)
  console.log('\n=== VECTOR INDEXES ===');
  const idxs = await c.query(`SELECT indexname, indexdef FROM pg_indexes WHERE tablename IN ('content_embeddings','ai_chat_sessions','ai_search_logs','embedding_sync_status') ORDER BY indexname`);
  idxs.rows.forEach(r => {
    const short = r.indexdef.length > 100 ? r.indexdef.substring(0, 100) + '...' : r.indexdef;
    console.log(` ${r.indexname}: ${short}`);
  });

  // 5. Check functions (semantic_search & hybrid_search)
  console.log('\n=== SEARCH FUNCTIONS ===');
  const fns = await c.query(`SELECT routine_name, data_type FROM information_schema.routines WHERE routine_schema = 'public' AND routine_name IN ('semantic_search','hybrid_search')`);
  fns.rows.forEach(r => console.log(` ${r.routine_name} -> returns ${r.data_type}`));
  if (fns.rows.length === 0) console.log(' WARNING: Search functions not found!');

  // 6. Check embedding_sync_status entries
  console.log('\n=== EMBEDDING SYNC STATUS ===');
  const syncCols = await c.query(`SELECT column_name FROM information_schema.columns WHERE table_name='embedding_sync_status' ORDER BY ordinal_position`);
  console.log(' Columns:', syncCols.rows.map(r => r.column_name).join(', '));
  const sync = await c.query(`SELECT * FROM embedding_sync_status ORDER BY 1`);
  sync.rows.forEach(r => console.log(` ${JSON.stringify(r)}`));

  // 7. Check if content_embeddings has any data
  console.log('\n=== CONTENT EMBEDDINGS DATA ===');
  const emb = await c.query(`SELECT entity_type, count(*) as cnt FROM content_embeddings GROUP BY entity_type ORDER BY entity_type`);
  if (emb.rows.length > 0) {
    emb.rows.forEach(r => console.log(` ${r.entity_type}: ${r.cnt} embeddings`));
  } else {
    console.log(' No embeddings yet (tables are empty - need to run sync)');
  }

  // 8. Test vector operations work (insert a test vector and search)
  console.log('\n=== VECTOR OPERATIONS TEST ===');
  try {
    // Insert a test embedding
    await c.query(`
      INSERT INTO content_embeddings (id, entity_type, entity_id, content_title, content_text, embedding, metadata, content_hash, created_at, updated_at)
      VALUES (
        gen_random_uuid(), 'test', 'test-001', 'Test Vector Entry',
        'This is a test entry to verify vector operations work correctly on Supabase',
        $1::vector, '{"test": true}'::jsonb, 'testhash001', NOW(), NOW()
      )
    `, ['[' + Array(768).fill(0.01).join(',') + ']']);
    console.log(' INSERT test vector (768 dims): OK');

    // Query it back with cosine similarity
    const searchResult = await c.query(`
      SELECT content_title, content_text, 1 - (embedding <=> $1::vector) as similarity
      FROM content_embeddings
      WHERE entity_type = 'test'
      ORDER BY embedding <=> $1::vector
      LIMIT 1
    `, ['[' + Array(768).fill(0.01).join(',') + ']']);
    
    if (searchResult.rows.length > 0) {
      console.log(` VECTOR SEARCH: OK (similarity=${parseFloat(searchResult.rows[0].similarity).toFixed(4)}, title="${searchResult.rows[0].content_title}")`);
    } else {
      console.log(' VECTOR SEARCH: No results returned');
    }

    // Test semantic_search function
    try {
      const semResult = await c.query(`
        SELECT * FROM semantic_search($1::vector, 5, 0.0)
      `, ['[' + Array(768).fill(0.01).join(',') + ']']);
      console.log(` SEMANTIC_SEARCH function: OK (${semResult.rows.length} results)`);
    } catch (e) {
      console.log(` SEMANTIC_SEARCH function: ${e.message}`);
    }

    // Test hybrid_search function
    try {
      const hybResult = await c.query(`
        SELECT * FROM hybrid_search($1::vector, 'test vector', 5, 0.0)
      `, ['[' + Array(768).fill(0.01).join(',') + ']']);
      console.log(` HYBRID_SEARCH function: OK (${hybResult.rows.length} results)`);
    } catch (e) {
      console.log(` HYBRID_SEARCH function: ${e.message}`);
    }

    // Cleanup test data
    await c.query(`DELETE FROM content_embeddings WHERE entity_type = 'test'`);
    console.log(' Cleanup test data: OK');
  } catch (e) {
    console.log(` VECTOR OPS ERROR: ${e.message}`);
  }

  // 9. Total table count
  console.log('\n=== OVERALL DATABASE STATS ===');
  const tblCnt = await c.query(`SELECT count(*) as cnt FROM information_schema.tables WHERE table_schema = 'public'`);
  const enumCnt = await c.query(`SELECT count(*) as cnt FROM pg_type WHERE typtype = 'e'`);
  const idxCnt = await c.query(`SELECT count(*) as cnt FROM pg_indexes WHERE schemaname = 'public'`);
  console.log(` Tables: ${tblCnt.rows[0].cnt}`);
  console.log(` ENUM types: ${enumCnt.rows[0].cnt}`);
  console.log(` Indexes: ${idxCnt.rows[0].cnt}`);

  console.log('\n=== VERIFICATION COMPLETE ===');
  await c.end();
}

run().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
