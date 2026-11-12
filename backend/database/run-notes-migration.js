/**
 * run-notes-migration.js
 * ──────────────────────
 * Phase 1 · Handwritten Notes Module — Schema-only migration runner.
 *
 * SAFETY FIRST — dry-run by default:
 *   node run-notes-migration.js            ← shows verification only, no writes
 *   node run-notes-migration.js --run      ← applies the migration
 *
 * Connection: reads DATABASE_URL from environment or falls back to the
 * hardcoded Supabase pooler used by other runners in this project.
 *
 * Run from: backend/database/
 */

'use strict';

const { Pool } = require('pg');
const fs       = require('fs');
const path     = require('path');

// ─── Connection ──────────────────────────────────────────────────────────────

const pool = new Pool(
  process.env.DATABASE_URL
    ? {
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false },
        connectionTimeoutMillis: 30_000,
        query_timeout: 60_000,
      }
    : {
        host:     process.env.DB_HOST     || 'localhost',
        port:     parseInt(process.env.DB_PORT || '6543', 10),
        database: process.env.DB_NAME     || 'postgres',
        user:     process.env.DB_USER     || 'postgres',
        password: process.env.DB_PASSWORD || '',
        ssl: { rejectUnauthorized: false },
        connectionTimeoutMillis: 30_000,
        query_timeout: 60_000,
      }
);

// ─── Helpers ──────────────────────────────────────────────────────────────────

const NEW_TABLES   = ['streams', 'note_subjects', 'notes', 'note_purchases', 'app_settings'];
const NEW_ENUMS    = ['note_status', 'note_payment_status'];
const NEW_INDEXES  = [
  'idx_note_subjects_stream_id',
  'idx_notes_subject_id',
  'idx_notes_status',
  'idx_notes_subject_status',
  'idx_note_purchases_user_id',
  'idx_note_purchases_note_id',
  'idx_note_purchases_user_note_status',
];

async function tableExists(client, name) {
  const { rows } = await client.query(
    `SELECT 1 FROM information_schema.tables
     WHERE table_schema = 'public' AND table_name = $1`,
    [name]
  );
  return rows.length > 0;
}

async function enumExists(client, name) {
  const { rows } = await client.query(
    `SELECT 1 FROM pg_type WHERE typname = $1 AND typtype = 'e'`,
    [name]
  );
  return rows.length > 0;
}

async function indexExists(client, name) {
  const { rows } = await client.query(
    `SELECT 1 FROM pg_indexes WHERE indexname = $1`,
    [name]
  );
  return rows.length > 0;
}

// ─── Pre-flight check ─────────────────────────────────────────────────────────

async function preflight(client) {
  const divider = '─'.repeat(60);
  console.log('\n' + divider);
  console.log('🔍  PRE-FLIGHT CHECK');
  console.log(divider);

  let clean = true;

  // 1. Make sure we are NOT touching existing tables
  console.log('\n  Existing tables (must NOT be altered):');
  const existingPapersTables = ['papers', 'subjects', 'boards', 'paper_categories', 'exam_types'];
  for (const t of existingPapersTables) {
    const exists = await tableExists(client, t);
    console.log(`    ${exists ? '✅' : '➖'}  ${t.padEnd(30)} ${exists ? 'EXISTS (will not be touched)' : 'does not exist'}`);
  }

  // 2. New tables — should NOT exist yet (first run)
  console.log('\n  New tables (should not exist before migration):');
  for (const t of NEW_TABLES) {
    const exists = await tableExists(client, t);
    if (exists) {
      console.log(`    ⚠️   ${t.padEnd(30)} ALREADY EXISTS — migration is idempotent, safe to re-run`);
    } else {
      console.log(`    ➖  ${t.padEnd(30)} does not exist yet ✓`);
    }
  }

  // 3. ENUMs
  console.log('\n  New ENUMs:');
  for (const e of NEW_ENUMS) {
    const exists = await enumExists(client, e);
    console.log(`    ${exists ? '⚠️  ' : '➖ '} ${e.padEnd(30)} ${exists ? 'ALREADY EXISTS — will skip (idempotent)' : 'does not exist yet ✓'}`);
  }

  console.log('\n' + divider);
  return clean;
}

// ─── Post-flight verification ─────────────────────────────────────────────────

async function postflight(client) {
  const divider = '─'.repeat(60);
  console.log('\n' + divider);
  console.log('📋  POST-MIGRATION VERIFICATION');
  console.log(divider);

  let allOk = true;

  console.log('\n  Tables:');
  for (const t of NEW_TABLES) {
    const exists = await tableExists(client, t);
    const { rows } = exists
      ? await client.query(`SELECT COUNT(*) AS n FROM ${t}`)
      : [{ rows: [{ n: '—' }] }];
    const count = exists ? rows[0].n : '—';
    const mark = exists ? '✅' : '❌';
    if (!exists) allOk = false;
    console.log(`    ${mark}  ${t.padEnd(30)} ${exists ? `EXISTS (${count} rows)` : 'MISSING'}`);
  }

  console.log('\n  ENUMs:');
  for (const e of NEW_ENUMS) {
    const exists = await enumExists(client, e);
    const mark = exists ? '✅' : '❌';
    if (!exists) allOk = false;
    console.log(`    ${mark}  ${e.padEnd(30)} ${exists ? 'EXISTS' : 'MISSING'}`);
  }

  console.log('\n  Indexes:');
  for (const i of NEW_INDEXES) {
    const exists = await indexExists(client, i);
    const mark = exists ? '✅' : '❌';
    if (!exists) allOk = false;
    console.log(`    ${mark}  ${i.padEnd(45)} ${exists ? 'EXISTS' : 'MISSING'}`);
  }

  // Verify seed row
  console.log('\n  Seed data:');
  try {
    const { rows } = await client.query(
      `SELECT value FROM app_settings WHERE key = 'notes_download_price_paise'`
    );
    if (rows.length > 0) {
      console.log(`    ✅  notes_download_price_paise = ${rows[0].value} paise (₹${(parseInt(rows[0].value, 10) / 100).toFixed(0)})`);
    } else {
      console.log(`    ❌  notes_download_price_paise seed row MISSING`);
      allOk = false;
    }
  } catch (e) {
    console.log(`    ⚠️  Could not verify seed row: ${e.message}`);
  }

  console.log('\n' + divider);
  return allOk;
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  const DRY_RUN = !process.argv.includes('--run');
  const MIGRATION_FILE = path.join(__dirname, 'migrations', '021_handwritten_notes.sql');

  console.log('═'.repeat(60));
  console.log('🗒️   CareerPilot — Handwritten Notes Phase 1 Migration');
  console.log(`📅  ${new Date().toISOString()}`);
  console.log(`🔗  ${process.env.DATABASE_URL ? 'DATABASE_URL (env)' : 'REDACTED.pooler.supabase.com:6543'}`);
  console.log(DRY_RUN
    ? '🔒  DRY-RUN MODE — pass --run to apply the migration'
    : '🚀  LIVE MODE — migration WILL be applied'
  );
  console.log('═'.repeat(60));

  const client = await pool.connect();
  try {
    await preflight(client);

    if (DRY_RUN) {
      console.log('\n✋  Dry-run complete. No changes were made.');
      console.log('    Re-run with --run to apply: node run-notes-migration.js --run\n');
      return;
    }

    // ── Apply migration ──────────────────────────────────────────────────────
    console.log('\n' + '─'.repeat(60));
    console.log('▶  Applying: migrations/021_handwritten_notes.sql');
    console.log('─'.repeat(60));

    const sql = fs.readFileSync(MIGRATION_FILE, 'utf8');
    await client.query(sql);
    console.log('✅  Migration applied successfully\n');

    const allOk = await postflight(client);

    console.log('\n' + '═'.repeat(60));
    if (allOk) {
      console.log('🎉  PHASE 1 COMPLETE — all 5 tables verified');
    } else {
      console.error('⚠️  SOME CHECKS FAILED — review output above');
      process.exit(1);
    }
    console.log('═'.repeat(60) + '\n');

  } catch (err) {
    console.error('\n❌  Migration FAILED:', err.message);
    console.error(err.stack);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

main();
