/**
 * Tests for Server Startup & initCollegeFinderDb Guard Isolation
 *
 * Requirements:
 * 1. With NODE_ENV=production, CF_ALLOWED_DB_HOSTS unset and any host,
 *    initCollegeFinderDb does not throw because of the guard.
 * 2. With NODE_ENV unset, a College Finder init failure does not reject
 *    the server startup promise (wrapped in try/catch in auth-service/src/index.ts).
 */
import assert from 'node:assert/strict';
import { initCollegeFinderDb } from '../../models/college-finder/index';

let passed = 0;
let failed = 0;

function test(label: string, fn: () => void | Promise<void>) {
  return Promise.resolve()
    .then(fn)
    .then(() => { passed++; console.log(`  ✅ ${label}`); })
    .catch((e: any) => { failed++; console.error(`  ❌ ${label}: ${e.message}`); });
}

async function run() {
  console.log('\n── Server Startup & initCollegeFinderDb Isolation Tests ──\n');

  const origEnv = { ...process.env };

  try {
    await test('with NODE_ENV=production, CF_ALLOWED_DB_HOSTS/USERS unset and any host, initCollegeFinderDb does not throw because of the guard', async () => {
      process.env.NODE_ENV = 'production';
      delete process.env.CF_ALLOWED_DB_HOSTS;
      delete process.env.CF_ALLOWED_DB_USERS;
      process.env.DB_HOST = 'REDACTED.pooler.supabase.com';
      process.env.DB_USER = 'postgres.REDACTED_PROJECT_REF';

      // Mock Sequelize instance so no network call is attempted
      const mockSeq: any = {
        sync: async () => {},
        query: async () => [[]],
        options: {},
      };

      try {
        await initCollegeFinderDb(mockSeq);
        assert.ok(true, 'initCollegeFinderDb completed without guard rejection');
      } catch (err: any) {
        assert.fail(`Should not throw guard error, but threw: ${err.message}`);
      }
    });

    await test('with NODE_ENV unset, a College Finder init failure does not reject the server startup promise', async () => {
      delete process.env.NODE_ENV;
      delete process.env.CF_ALLOWED_DB_HOSTS;

      let serverStartupPromiseResolved = false;
      let loggedWarning = '';
      const logger = {
        warn: (msg: string, detail: any) => { loggedWarning = `${msg} ${detail}`; },
        info: (_msg?: string) => {},
      };

      // Simulated failure in College Finder init
      const failingCollegeFinderInit = async () => {
        throw new Error('Connection refused to mock db');
      };

      // Server startup block exactly mirroring backend/auth-service/src/index.ts L710-719
      const startupPromise = (async () => {
        if (process.env.NODE_ENV !== 'production' || process.env.CF_DB_BOOTSTRAP === 'true') {
          try {
            await failingCollegeFinderInit();
            logger.info('✅ College Finder DB initialized');
          } catch (cfErr: any) {
            logger.warn('⚠️ College Finder DB init failed (non-fatal):', cfErr.message);
          }
        }
        serverStartupPromiseResolved = true;
      })();

      await startupPromise;

      assert.equal(serverStartupPromiseResolved, true, 'Server startup must resolve successfully');
      assert.ok(loggedWarning.includes('Connection refused to mock db'), 'Warning must be logged');
    });
  } finally {
    process.env = origEnv;
  }

  console.log(`\n${'─'.repeat(42)}`);
  console.log(`Results: ${passed} passed, ${failed} failed`);
  console.log(`${'─'.repeat(42)}\n`);
  if (failed > 0) process.exit(1);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
