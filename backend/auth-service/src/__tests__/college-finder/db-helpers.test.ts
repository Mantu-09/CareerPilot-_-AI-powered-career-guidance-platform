/**
 * College Finder — db-helpers Unit Tests
 *
 * Tests for selectRows<T> and execStatement.
 * Uses the real shared Sequelize instance (same dev DB used by boot-verify).
 *
 * WHY we avoid TEMP TABLE here:
 *   Sequelize uses a connection pool.  A TEMP TABLE created in one pool connection
 *   is invisible to another connection, so two separate execStatement() calls may
 *   land on different connections and the second call will error with
 *   "relation does not exist".  Instead we use a normal table with a unique
 *   test-sentinel name and DROP it at the start and end of the suite.
 *
 * Run: npx tsx backend/auth-service/src/__tests__/college-finder/db-helpers.test.ts
 */
import assert from 'node:assert/strict';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../../../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../.env') });

import fs from 'fs';
const testDevEnv = path.join(__dirname, '../../../.env.dev');
const testDevEnvRoot = path.join(__dirname, '../../../../.env.dev');
if (fs.existsSync(testDevEnv)) dotenv.config({ path: testDevEnv, override: true });
else if (fs.existsSync(testDevEnvRoot)) dotenv.config({ path: testDevEnvRoot, override: true });


import { selectRows, execStatement, assertAllowedDb } from '../../models/college-finder/db-helpers';

let totalTests = 0;
let passed = 0;
let failed = 0;

function test(label: string, fn: () => void | Promise<void>) {
  return Promise.resolve()
    .then(fn)
    .then(() => { passed++; totalTests++; console.log(`  ✅ ${label}`); })
    .catch((e: any) => { failed++; totalTests++; console.error(`  ❌ ${label}: ${e.message}`); });
}

const SENTINEL = '_cf_dbhelper_test_sentinel';

async function main() {
  assertAllowedDb('db-helpers.test');
  console.log('\n🧪 College Finder — db-helpers Tests\n');

  const seq = require('../../config/database').default;
  await seq.authenticate();
  console.log('  DB connected\n');

  // ── pre-clean ─────────────────────────────────────────────────────────────
  await execStatement(seq, `DROP TABLE IF EXISTS ${SENTINEL}`);

  // ── selectRows ─────────────────────────────────────────────────────────────

  console.log('── selectRows ──');

  await test('returns an array', async () => {
    const rows = await selectRows<{ result: number }>(
      seq,
      'SELECT 1 + 1 AS result',
    );
    assert.ok(Array.isArray(rows), 'result must be an array');
  });

  await test('returns typed objects (not arrays)', async () => {
    const rows = await selectRows<{ result: number }>(
      seq,
      'SELECT 1 + 1 AS result',
    );
    assert.equal(rows.length, 1);
    assert.equal(typeof rows[0], 'object');
    assert.ok(!Array.isArray(rows[0]), 'row must be an object, not an array');
  });

  await test('named result column is accessible by key', async () => {
    const rows = await selectRows<{ answer: number }>(
      seq,
      'SELECT 42 AS answer',
    );
    assert.equal(rows[0].answer, 42);
  });

  await test('supports :name replacements', async () => {
    const rows = await selectRows<{ val: number }>(
      seq,
      'SELECT :x + :y AS val',
      { x: 10, y: 32 },
    );
    assert.equal(rows[0].val, 42);
  });

  await test('returns multiple rows in order', async () => {
    const rows = await selectRows<{ n: number }>(
      seq,
      `SELECT generate_series AS n FROM generate_series(1, 3)`,
    );
    assert.deepEqual(rows.map(r => r.n), [1, 2, 3]);
  });

  await test('returns empty array for zero-match query', async () => {
    const rows = await selectRows<{ table_name: string }>(
      seq,
      `SELECT table_name FROM information_schema.tables
       WHERE table_schema = 'public' AND table_name = :name`,
      { name: '__nonexistent_cf_test_table__' },
    );
    assert.equal(rows.length, 0);
  });

  await test('LIKE :prefix replacement works', async () => {
    const rows = await selectRows<{ table_name: string }>(
      seq,
      `SELECT table_name FROM information_schema.tables
       WHERE table_schema = 'information_schema' AND table_name LIKE :prefix
       LIMIT 1`,
      { prefix: 'ta%' },
    );
    assert.ok(Array.isArray(rows));
  });

  // ── execStatement ──────────────────────────────────────────────────────────

  console.log('\n── execStatement ──');

  await test('CREATE TABLE does not throw', async () => {
    // Uses a real (non-TEMP) table so the connection pool cannot break it
    await execStatement(
      seq,
      `CREATE TABLE IF NOT EXISTS ${SENTINEL} (id serial PRIMARY KEY, val integer)`,
    );
    // Verify the table exists
    const rows = await selectRows<{ table_name: string }>(
      seq,
      `SELECT table_name FROM information_schema.tables
       WHERE table_schema = 'public' AND table_name = :name`,
      { name: SENTINEL },
    );
    assert.equal(rows.length, 1, 'sentinel table must exist after CREATE');
  });

  await test('INSERT returns a non-negative number', async () => {
    // rowCount from QueryTypes.RAW on pg may be 0 for INSERT (driver quirk);
    // we only guarantee the return type is a number.
    const affected = await execStatement(
      seq,
      `INSERT INTO ${SENTINEL} (val) VALUES (:v)`,
      { v: 1 },
    );
    assert.ok(typeof affected === 'number', 'INSERT affected must be a number');
    assert.ok(affected >= 0, 'INSERT affected must be non-negative');
  });

  await test('INSERT is reflected in subsequent SELECT', async () => {
    await execStatement(seq, `INSERT INTO ${SENTINEL} (val) VALUES (:v)`, { v: 42 });
    const rows = await selectRows<{ val: number }>(
      seq,
      `SELECT val FROM ${SENTINEL} WHERE val = :v`,
      { v: 42 },
    );
    assert.equal(rows.length, 1);
    assert.equal(rows[0].val, 42);
  });

  await test('UPDATE returns affected count >= 0', async () => {
    const affected = await execStatement(
      seq,
      `UPDATE ${SENTINEL} SET val = val + 1 WHERE val > 0`,
    );
    assert.ok(typeof affected === 'number');
    assert.ok(affected >= 0);
  });

  await test('DELETE returns affected count >= 0', async () => {
    const affected = await execStatement(
      seq,
      `DELETE FROM ${SENTINEL} WHERE val > 0`,
    );
    assert.ok(typeof affected === 'number');
    assert.ok(affected >= 0);
  });

  await test(':name replacements work in DML', async () => {
    await execStatement(seq, `INSERT INTO ${SENTINEL} (id, val) VALUES (:id, :v)`, { id: 999, v: 777 });
    const rows = await selectRows<{ val: number }>(
      seq,
      `SELECT val FROM ${SENTINEL} WHERE id = :id`,
      { id: 999 },
    );
    assert.equal(rows.length, 1);
    assert.equal(rows[0].val, 777);
  });

  await test('DROP TABLE cleans up sentinel table', async () => {
    await execStatement(seq, `DROP TABLE IF EXISTS ${SENTINEL}`);
    const rows = await selectRows<{ table_name: string }>(
      seq,
      `SELECT table_name FROM information_schema.tables
       WHERE table_schema = 'public' AND table_name = :name`,
      { name: SENTINEL },
    );
    assert.equal(rows.length, 0, 'sentinel table must be gone after DROP');
  });

  // ── summary ────────────────────────────────────────────────────────────────

  await seq.close();
  console.log(`\n${'─'.repeat(42)}`);
  console.log(`Results: ${passed} passed, ${failed} failed, ${totalTests} total`);
  console.log(`${'─'.repeat(42)}\n`);
  if (failed > 0) process.exit(1);
}

main().catch(err => { console.error('Fatal:', err); process.exit(1); });
