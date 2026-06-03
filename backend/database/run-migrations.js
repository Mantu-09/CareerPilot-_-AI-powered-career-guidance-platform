/**
 * run-migrations.js
 * Executes all AI Chat feature migrations against production Supabase
 * in the correct order. Safe to re-run (all migrations are idempotent).
 */
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
  host: 'aws-1-ap-south-1.pooler.supabase.com',
  port: 6543,
  database: 'postgres',
  user: 'postgres.auvvadchtgnvgynctfwc',
  password: 'MantuCareerPilot2026',
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 30000,
  query_timeout: 60000,
});

const MIGRATIONS = [
  'ai-vector-migration.sql',
  'student-memory-migration.sql',
  'shared-roadmaps-migration.sql',
  'notifications-migration.sql',
  'student-profile-migration.sql',
];

async function runMigration(filename) {
  const filePath = path.join(__dirname, filename);
  const sql = fs.readFileSync(filePath, 'utf8');
  console.log(`\n${'='.repeat(60)}`);
  console.log(`▶  Running: ${filename}`);
  console.log('='.repeat(60));
  try {
    await pool.query(sql);
    console.log(`✅  ${filename} — SUCCESS`);
    return true;
  } catch (err) {
    console.error(`❌  ${filename} — FAILED: ${err.message}`);
    return false;
  }
}

async function verifyTables() {
  console.log('\n' + '='.repeat(60));
  console.log('📋  POST-MIGRATION TABLE VERIFICATION');
  console.log('='.repeat(60));
  
  const tables = [
    'content_embeddings',
    'ai_chat_sessions',
    'ai_search_logs',
    'embedding_sync_status',
    'student_memories',
    'shared_roadmaps',
    'user_notifications',
    'exam_deadlines',
    'student_assessment_history',
    'ai_guidance_sessions',
    'student_activity_log',
  ];

  for (const table of tables) {
    try {
      const r = await pool.query(
        `SELECT COUNT(*) as cnt FROM information_schema.tables 
         WHERE table_schema = 'public' AND table_name = $1`,
        [table]
      );
      const exists = r.rows[0].cnt > 0;
      if (exists) {
        const countR = await pool.query(`SELECT COUNT(*) as n FROM ${table}`);
        console.log(`  ✅  ${table.padEnd(35)} — EXISTS (${countR.rows[0].n} rows)`);
      } else {
        console.log(`  ❌  ${table.padEnd(35)} — MISSING`);
      }
    } catch (e) {
      console.log(`  ⚠️   ${table.padEnd(35)} — ERROR: ${e.message}`);
    }
  }
}

async function main() {
  console.log('🚀  CareerPilot — Production Database Migration Runner');
  console.log(`📅  ${new Date().toISOString()}`);
  console.log(`🔗  Host: aws-1-ap-south-1.pooler.supabase.com:6543\n`);

  let allPassed = true;
  for (const migration of MIGRATIONS) {
    const ok = await runMigration(migration);
    if (!ok) allPassed = false;
  }

  await verifyTables();

  console.log('\n' + '='.repeat(60));
  if (allPassed) {
    console.log('🎉  ALL MIGRATIONS COMPLETED SUCCESSFULLY');
  } else {
    console.log('⚠️   SOME MIGRATIONS FAILED — review errors above');
    process.exit(1);
  }
  console.log('='.repeat(60));

  await pool.end();
}

main().catch(async (err) => {
  console.error('Fatal error:', err.message);
  await pool.end();
  process.exit(1);
});
