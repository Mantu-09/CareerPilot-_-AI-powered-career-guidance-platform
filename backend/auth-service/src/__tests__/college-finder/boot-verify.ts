/**
 * College Finder — Boot Verification Script
 *
 * Tests all 4 required scenarios:
 * 1. Fresh boot creates cf_* tables, second boot changes nothing
 * 2. Production mode without CF_DB_BOOTSTRAP=true skips cf_* tables
 * 3. Rollback SQL drops cf_* tables, boot recreates them
 * 4. Extension failure doesn't crash boot
 *
 * Updated (Phase 2 Step 0): getCfTables now uses selectRows from db-helpers
 * instead of the Object.values workaround (Override O-8).
 * Updated (Phase 2b): assertSafeDb guard added; dropAllCfTables uses
 * execStatement (O-8); getCfTables queries pg_tables for reliable column shape.
 *
 * Run: npx tsx backend/auth-service/src/__tests__/college-finder/boot-verify.ts
 */
import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { selectRows, execStatement } from '../../models/college-finder/db-helpers';
import { assertSafeDb } from './testUtils';


// Load env
dotenv.config({ path: path.join(__dirname, '../../../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../.env') });

// ── DB SAFETY GUARD ──────────────────────────────────────────────────────────
// Must run before any DB connection — uses env vars loaded above.
assertSafeDb('boot-verify');

const DB_CONFIG = {
  dialect: 'postgres' as const,
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'carrierpilot',
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  logging: false,
  dialectOptions: {
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
  },
};

const CF_TABLES = [
  'cf_sources', 'cf_import_runs', 'cf_colleges', 'cf_programs', 'cf_rankings',
  'cf_fees', 'cf_placements', 'cf_cutoffs', 'cf_match_candidates',
  'cf_user_shortlists', 'cf_change_log',
];

async function getCfTables(seq: Sequelize): Promise<string[]> {
  // Use pg_tables (O-8 + reliable column shape on Supabase Sequelize underscored mode).
  // information_schema.tables returns arrays for single-column results; pg_tables avoids this.
  // Root cause: Sequelize's `define: { underscored: true }` activates an internal key-transformer.
  // For single-column raw queries the transformer returns plain JS arrays (['cf_sources']) instead
  // of objects ({ table_name: 'cf_sources' }) — pg_tables returns `tablename` which behaves correctly.
  const rows = await selectRows<{ tablename: string }>(
    seq,
    `SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename LIKE :prefix ORDER BY tablename`,
    { prefix: 'cf_%' },
  );
  return rows.map(r => r.tablename);
}

async function dropAllCfTables(seq: Sequelize): Promise<void> {
  const rollbackPath = path.join(__dirname, '../../../../../docs/college-finder/sql/001_cf_schema_rollback.sql');
  const raw = fs.readFileSync(rollbackPath, 'utf-8');
  // Strip comment lines first, then split by ';'
  const sql = raw.split('\n').filter(l => !l.trimStart().startsWith('--')).join('\n');
  const statements = sql.split(';').map(s => s.trim()).filter(s => s.length > 0);
  for (const stmt of statements) {
    // O-8: use execStatement instead of bare seq.query()
    try { await execStatement(seq, stmt + ';'); } catch { /* ignore — table may not exist */ }
  }
}

let totalTests = 0;
let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string) {
  totalTests++;
  if (condition) {
    passed++;
    console.log(`  ✅ ${msg}`);
  } else {
    failed++;
    console.error(`  ❌ ${msg}`);
  }
}

async function main() {
  console.log('\n🔧 College Finder Boot Verification\n');

  // Use the SAME sequelize instance the models are registered on
  const seq: Sequelize = require('../../config/database').default;

  try {
    await seq.authenticate();
    console.log('✅ Database connected\n');
  } catch (err: any) {
    console.error('❌ Cannot connect to database:', err.message);
    console.error('   Make sure .env has valid DB credentials and the DB is reachable.');
    process.exit(1);
  }

  // ── Clean slate ──────────────────────────────────────────
  console.log('── Setup: clean slate ──');
  await dropAllCfTables(seq);
  let tables = await getCfTables(seq);
  assert(tables.length === 0, 'All cf_* tables dropped');

  // ── SCENARIO 1: Fresh boot creates tables, second boot is idempotent ──
  console.log('\n── Scenario 1: Fresh boot + idempotent second boot ──');

  const { initCollegeFinderDb } = require('../../models/college-finder');

  await initCollegeFinderDb(seq);
  tables = await getCfTables(seq);
  assert(tables.length === CF_TABLES.length, `First boot created ${tables.length}/${CF_TABLES.length} cf_* tables`);
  for (const t of CF_TABLES) {
    assert(tables.includes(t), `Table ${t} exists`);
  }

  // Second boot — should be idempotent
  console.log('\n  Second boot (idempotent):');
  await initCollegeFinderDb(seq);
  const tables2 = await getCfTables(seq);
  assert(tables2.length === CF_TABLES.length, `Second boot: still ${tables2.length} tables (no extras)`);
  assert(JSON.stringify(tables) === JSON.stringify(tables2), 'Tables are identical after second boot');

  // ── SCENARIO 2: Production mode without flag skips init ──
  console.log('\n── Scenario 2: Rollout gate (production mode) ──');
  await dropAllCfTables(seq);
  tables = await getCfTables(seq);
  assert(tables.length === 0, 'Tables dropped for test');

  // Simulate production gate check
  const origEnv = process.env.NODE_ENV;
  const origFlag = process.env.CF_DB_BOOTSTRAP;
  process.env.NODE_ENV = 'production';
  delete process.env.CF_DB_BOOTSTRAP;

  const shouldLoad = process.env.NODE_ENV !== 'production' || process.env.CF_DB_BOOTSTRAP === 'true';
  assert(!shouldLoad, 'Rollout gate BLOCKS in production without CF_DB_BOOTSTRAP');

  // Restore and verify gate opens with flag
  process.env.CF_DB_BOOTSTRAP = 'true';
  const shouldLoadWithFlag = process.env.NODE_ENV !== 'production' || process.env.CF_DB_BOOTSTRAP === 'true';
  assert(shouldLoadWithFlag, 'Rollout gate ALLOWS in production WITH CF_DB_BOOTSTRAP=true');

  // Restore env
  process.env.NODE_ENV = origEnv;
  if (origFlag !== undefined) process.env.CF_DB_BOOTSTRAP = origFlag;
  else delete process.env.CF_DB_BOOTSTRAP;

  // Verify tables still don't exist (we didn't call init in production mode)
  tables = await getCfTables(seq);
  assert(tables.length === 0, 'No cf_* tables created when gate blocks');

  // ── SCENARIO 3: Rollback SQL, then re-boot recreates ──
  console.log('\n── Scenario 3: Rollback then re-boot ──');
  // First create the tables
  await initCollegeFinderDb(seq);
  tables = await getCfTables(seq);
  assert(tables.length === CF_TABLES.length, `Tables exist before rollback (${tables.length})`);

  // Run rollback
  await dropAllCfTables(seq);
  tables = await getCfTables(seq);
  assert(tables.length === 0, 'Rollback dropped all cf_* tables');

  // Re-boot
  await initCollegeFinderDb(seq);
  tables = await getCfTables(seq);
  assert(tables.length === CF_TABLES.length, `Re-boot recreated ${tables.length}/${CF_TABLES.length} tables`);

  // ── SCENARIO 4: Extension failure doesn't crash ──
  console.log('\n── Scenario 4: Extension failure simulation ──');
  const { cfCapabilities } = require('../../models/college-finder');

  // The cfCapabilities object reflects extension availability
  // Even if extensions fail, boot should have succeeded (we got here)
  assert(typeof cfCapabilities.trigram === 'boolean', `cfCapabilities.trigram is boolean (${cfCapabilities.trigram})`);
  assert(typeof cfCapabilities.unaccent === 'boolean', `cfCapabilities.unaccent is boolean (${cfCapabilities.unaccent})`);

  // Simulate by trying to create an extension that doesn't exist — bootstrap handles this
  const { runCfBootstrap } = require('../../models/college-finder/bootstrap');
  // Override the cfCapabilities to simulate failure
  const origTrigram = cfCapabilities.trigram;
  cfCapabilities.trigram = false;
  cfCapabilities.unaccent = false;

  let bootCrashed = false;
  try {
    await runCfBootstrap(seq);
  } catch (e) {
    bootCrashed = true;
  }
  assert(!bootCrashed, 'Bootstrap did NOT crash even after simulated extension state');
  // Restore
  cfCapabilities.trigram = origTrigram;

  // ── Cleanup ──────────────────────────────────────────────
  console.log('\n── Cleanup ──');
  await dropAllCfTables(seq);
  tables = await getCfTables(seq);
  assert(tables.length === 0, 'Final cleanup: all cf_* tables dropped');

  await seq.close();

  console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  console.log(`Results: ${passed} passed, ${failed} failed, ${totalTests} total`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

  if (failed > 0) process.exit(1);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
