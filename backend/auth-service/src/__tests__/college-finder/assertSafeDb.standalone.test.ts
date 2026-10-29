/**
 * Standalone assertSafeDb unit tests — runs without DB connection.
 * Tests only the assertSafeDb() semantics in isolation.
 */
import assert from 'node:assert/strict';

// Override env BEFORE importing testUtils so dotenv doesn't overwrite our test values
process.env.DB_HOST  = 'localhost';
process.env.NODE_ENV = 'development';

import { assertSafeDb } from './testUtils';

let passed = 0;
let failed = 0;

function test(label: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`  ✅ ${label}`);
  } catch (e: any) {
    failed++;
    console.error(`  ❌ ${label}: ${e.message}`);
  }
}

console.log('\n── assertSafeDb strict semantics ──\n');

test('throws: remote host + NODE_ENV=development', () => {
  const oh = process.env.DB_HOST; const oe = process.env.NODE_ENV;
  process.env.DB_HOST = 'remote.supabase.com'; process.env.NODE_ENV = 'development';
  try { assert.throws(() => assertSafeDb('t'), /REFUSED.*not local/); }
  finally { process.env.DB_HOST = oh!; process.env.NODE_ENV = oe!; }
});

test('throws: remote host + NODE_ENV=production', () => {
  const oh = process.env.DB_HOST; const oe = process.env.NODE_ENV;
  process.env.DB_HOST = 'remote.supabase.com'; process.env.NODE_ENV = 'production';
  try { assert.throws(() => assertSafeDb('t'), /REFUSED/); }
  finally { process.env.DB_HOST = oh!; process.env.NODE_ENV = oe!; }
});

test('throws: localhost + NODE_ENV=production', () => {
  const oh = process.env.DB_HOST; const oe = process.env.NODE_ENV;
  process.env.DB_HOST = 'localhost'; process.env.NODE_ENV = 'production';
  try { assert.throws(() => assertSafeDb('t'), /REFUSED.*production/); }
  finally { process.env.DB_HOST = oh!; process.env.NODE_ENV = oe!; }
});

test('passes: localhost + NODE_ENV=development', () => {
  const oh = process.env.DB_HOST; const oe = process.env.NODE_ENV;
  process.env.DB_HOST = 'localhost'; process.env.NODE_ENV = 'development';
  try { assert.doesNotThrow(() => assertSafeDb('t')); }
  finally { process.env.DB_HOST = oh!; process.env.NODE_ENV = oe!; }
});

test('passes: 127.0.0.1 + NODE_ENV=test', () => {
  const oh = process.env.DB_HOST; const oe = process.env.NODE_ENV;
  process.env.DB_HOST = '127.0.0.1'; process.env.NODE_ENV = 'test';
  try { assert.doesNotThrow(() => assertSafeDb('t')); }
  finally { process.env.DB_HOST = oh!; process.env.NODE_ENV = oe!; }
});

test('passes: DB_HOST unset defaults to localhost', () => {
  const oh = process.env.DB_HOST; const oe = process.env.NODE_ENV;
  delete process.env.DB_HOST; process.env.NODE_ENV = 'development';
  try { assert.doesNotThrow(() => assertSafeDb('t')); }
  finally { if (oh !== undefined) process.env.DB_HOST = oh; process.env.NODE_ENV = oe!; }
});

test('old _test DB name no longer exempt: remote + _test + dev → THROWS', () => {
  const oh = process.env.DB_HOST; const on = process.env.DB_NAME; const oe = process.env.NODE_ENV;
  process.env.DB_HOST = 'remote.supabase.com';
  process.env.DB_NAME = 'carrierpilot_test'; // previously exempt — now must throw
  process.env.NODE_ENV = 'development';
  try { assert.throws(() => assertSafeDb('t'), /REFUSED.*not local/); }
  finally {
    process.env.DB_HOST = oh!;
    if (on !== undefined) process.env.DB_NAME = on; else delete process.env.DB_NAME;
    process.env.NODE_ENV = oe!;
  }
});

console.log(`\n${'─'.repeat(42)}`);
console.log(`Results: ${passed} passed, ${failed} failed`);
console.log(`${'─'.repeat(42)}\n`);
if (failed > 0) process.exit(1);
