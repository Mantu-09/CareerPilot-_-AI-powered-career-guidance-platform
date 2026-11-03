/**
 * Standalone assertAllowedDb unit tests — runs without DB connection.
 * Tests hardened assertAllowedDb() semantics per requirements:
 *   1. right host + wrong user throws
 *   2. wrong host + right user throws
 *   3. both missing throws
 *   4. both correct passes
 *   5. missing or empty CF_ALLOWED_DB_USERS throws
 *   6. comma-separated lists, whitespace, and case-insensitivity for DB_USER
 *   7. piped stdin / --allow-production CLI flags cannot override or bypass it
 */
import assert from 'node:assert/strict';

// Set test environment
process.env.NODE_ENV = 'test';
process.env.DB_HOST = 'localhost';
process.env.CF_ALLOWED_DB_HOSTS = 'localhost';
process.env.DB_USER = 'test_user';
process.env.CF_ALLOWED_DB_USERS = 'test_user';

import { assertAllowedDb } from '../../models/college-finder/db-helpers';

let passed = 0;
let failed = 0;

function test(label: string, fn: () => void | Promise<void>) {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      passed++;
      console.log(`  ✅ ${label}`);
    })
    .catch((e: any) => {
      failed++;
      console.error(`  ❌ ${label}: ${e.message}`);
    });
}

async function runTests() {
  console.log('\n── assertAllowedDb hardened safety guard tests ──\n');

  // 1. Right host + wrong user throws
  await test('right host + wrong user throws', async () => {
    const oAllowedHosts = process.env.CF_ALLOWED_DB_HOSTS;
    const oAllowedUsers = process.env.CF_ALLOWED_DB_USERS;
    const oHost = process.env.DB_HOST;
    const oUser = process.env.DB_USER;

    process.env.DB_HOST = 'REDACTED.pooler.supabase.com';
    process.env.CF_ALLOWED_DB_HOSTS = 'REDACTED.pooler.supabase.com';
    process.env.DB_USER = 'postgres.wrong_ref';
    process.env.CF_ALLOWED_DB_USERS = 'postgres.dev_ref';

    try {
      await assert.rejects(
        async () => assertAllowedDb('test', null),
        /DB user "postgres.wrong_ref" is NOT listed in CF_ALLOWED_DB_USERS/
      );
    } finally {
      process.env.CF_ALLOWED_DB_HOSTS = oAllowedHosts!;
      process.env.CF_ALLOWED_DB_USERS = oAllowedUsers!;
      process.env.DB_HOST = oHost!;
      process.env.DB_USER = oUser!;
    }
  });

  // 2. Wrong host + right user throws
  await test('wrong host + right user throws', async () => {
    const oAllowedHosts = process.env.CF_ALLOWED_DB_HOSTS;
    const oAllowedUsers = process.env.CF_ALLOWED_DB_USERS;
    const oHost = process.env.DB_HOST;
    const oUser = process.env.DB_USER;

    process.env.DB_HOST = 'aws-prod.pooler.supabase.com';
    process.env.CF_ALLOWED_DB_HOSTS = 'aws-dev.pooler.supabase.com';
    process.env.DB_USER = 'postgres.dev_ref';
    process.env.CF_ALLOWED_DB_USERS = 'postgres.dev_ref';

    try {
      await assert.rejects(
        async () => assertAllowedDb('test', null),
        /DB host "aws-prod.pooler.supabase.com" is NOT listed in CF_ALLOWED_DB_HOSTS/
      );
    } finally {
      process.env.CF_ALLOWED_DB_HOSTS = oAllowedHosts!;
      process.env.CF_ALLOWED_DB_USERS = oAllowedUsers!;
      process.env.DB_HOST = oHost!;
      process.env.DB_USER = oUser!;
    }
  });

  // 3. Both missing throws
  await test('both missing throws (missing CF_ALLOWED_DB_HOSTS and CF_ALLOWED_DB_USERS)', async () => {
    const oAllowedHosts = process.env.CF_ALLOWED_DB_HOSTS;
    const oAllowedUsers = process.env.CF_ALLOWED_DB_USERS;
    delete process.env.CF_ALLOWED_DB_HOSTS;
    delete process.env.CF_ALLOWED_DB_USERS;

    try {
      await assert.rejects(
        async () => assertAllowedDb('test', null),
        /CF_ALLOWED_DB_HOSTS is not set or empty/
      );
    } finally {
      process.env.CF_ALLOWED_DB_HOSTS = oAllowedHosts!;
      process.env.CF_ALLOWED_DB_USERS = oAllowedUsers!;
    }
  });

  // 4. Missing CF_ALLOWED_DB_USERS throws
  await test('missing CF_ALLOWED_DB_USERS throws when host is allowed', async () => {
    const oAllowedUsers = process.env.CF_ALLOWED_DB_USERS;
    delete process.env.CF_ALLOWED_DB_USERS;

    try {
      await assert.rejects(
        async () => assertAllowedDb('test', null),
        /CF_ALLOWED_DB_USERS is not set or empty/
      );
    } finally {
      process.env.CF_ALLOWED_DB_USERS = oAllowedUsers!;
    }
  });

  // 5. Empty or whitespace CF_ALLOWED_DB_USERS throws
  await test('empty or whitespace CF_ALLOWED_DB_USERS throws', async () => {
    const oAllowedUsers = process.env.CF_ALLOWED_DB_USERS;
    process.env.CF_ALLOWED_DB_USERS = '   ';

    try {
      await assert.rejects(
        async () => assertAllowedDb('test', null),
        /CF_ALLOWED_DB_USERS is not set or empty/
      );
    } finally {
      process.env.CF_ALLOWED_DB_USERS = oAllowedUsers!;
    }
  });

  // 6. Both correct passes
  await test('both correct passes (exact match on host and user)', async () => {
    const oAllowedHosts = process.env.CF_ALLOWED_DB_HOSTS;
    const oAllowedUsers = process.env.CF_ALLOWED_DB_USERS;
    const oHost = process.env.DB_HOST;
    const oUser = process.env.DB_USER;

    process.env.DB_HOST = 'aws-dev.pooler.supabase.com';
    process.env.CF_ALLOWED_DB_HOSTS = 'aws-dev.pooler.supabase.com';
    process.env.DB_USER = 'postgres.dev_ref';
    process.env.CF_ALLOWED_DB_USERS = 'postgres.dev_ref';

    try {
      await assertAllowedDb('test', null);
      assert.ok(true);
    } finally {
      process.env.CF_ALLOWED_DB_HOSTS = oAllowedHosts!;
      process.env.CF_ALLOWED_DB_USERS = oAllowedUsers!;
      process.env.DB_HOST = oHost!;
      process.env.DB_USER = oUser!;
    }
  });

  // 7. Case-insensitivity, trimming, and comma-separated lists for user
  await test('passes with multiple comma-separated users, whitespace, and case-insensitivity', async () => {
    const oAllowedHosts = process.env.CF_ALLOWED_DB_HOSTS;
    const oAllowedUsers = process.env.CF_ALLOWED_DB_USERS;
    const oHost = process.env.DB_HOST;
    const oUser = process.env.DB_USER;

    process.env.DB_HOST = 'aws-dev.pooler.supabase.com';
    process.env.CF_ALLOWED_DB_HOSTS = 'aws-dev.pooler.supabase.com';
    process.env.DB_USER = 'postgres.DEV_REF';
    process.env.CF_ALLOWED_DB_USERS = ' postgres.other_ref , postgres.dev_ref , postgres.staging_ref ';

    try {
      await assertAllowedDb('test', null);
      assert.ok(true);
    } finally {
      process.env.CF_ALLOWED_DB_HOSTS = oAllowedHosts!;
      process.env.CF_ALLOWED_DB_USERS = oAllowedUsers!;
      process.env.DB_HOST = oHost!;
      process.env.DB_USER = oUser!;
    }
  });

  // 8. Piped stdin / --allow-production CLI flag cannot override or bypass guard
  await test('piped stdin / --allow-production CLI flag cannot override or bypass guard', async () => {
    const oAllowedUsers = process.env.CF_ALLOWED_DB_USERS;
    const oArgv = [...process.argv];
    process.env.CF_ALLOWED_DB_USERS = 'postgres.dev_ref';
    process.env.DB_USER = 'postgres.prod_ref';
    process.argv.push('--allow-production');

    try {
      await assert.rejects(
        async () => assertAllowedDb('test', null),
        /DB user "postgres.prod_ref" is NOT listed in CF_ALLOWED_DB_USERS/
      );
    } finally {
      process.argv = oArgv;
      process.env.CF_ALLOWED_DB_USERS = oAllowedUsers!;
    }
  });

  console.log(`\n${'─'.repeat(42)}`);
  console.log(`Results: ${passed} passed, ${failed} failed`);
  console.log(`${'─'.repeat(42)}\n`);
  if (failed > 0) process.exit(1);
}

runTests();
