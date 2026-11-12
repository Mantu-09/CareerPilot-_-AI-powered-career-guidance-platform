/**
 * College Finder — Test Utilities (shared across all CF test files)
 *
 * assertSafeDb():
 *   Refuses to run unless BOTH:
 *     1. DB host is localhost, 127.0.0.1, or ::1 (unset defaults to localhost — safe).
 *     2. NODE_ENV is NOT 'production'.
 *   A remote host ALWAYS throws, even when NODE_ENV=development.
 *   Every CF test or script that writes or deletes data must call this at startup.
 *
 * Prints host + DB + NODE_ENV at the start of every run for audit trail.
 *
 * O-8: uses selectRows / execStatement — never bare sequelize.query().
 */

import path from 'path';
import dotenv from 'dotenv';

// Load env in the standard CF test order
dotenv.config({ path: path.join(__dirname, '../../../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../.env') });

// Auto-load .env.dev when present for test safety
const fsMod = require('fs');
const testDevEnv = path.join(__dirname, '../../../.env.dev');
const testDevEnvRoot = path.join(__dirname, '../../../../../.env.dev');
if (fsMod.existsSync(testDevEnv)) {
  dotenv.config({ path: testDevEnv, override: true });
} else if (fsMod.existsSync(testDevEnvRoot)) {
  dotenv.config({ path: testDevEnvRoot, override: true });
}

const LOCAL_HOSTS = new Set([
  'localhost',
  '127.0.0.1',
  '::1',
]);

/**
 * Throws unless BOTH conditions are met:
 *   1. DB host is localhost / 127.0.0.1 / ::1  (default when unset = localhost = safe)
 *   2. NODE_ENV is not 'production'
 *
 * A remote host ALWAYS throws regardless of NODE_ENV.
 * There are NO exceptions (no _test DB name exception).
 *
 * @param context  Short label printed with the host/DB (e.g. 'importAishe.test')
 */
export function assertSafeDb(context: string = 'CF test'): void {
  const host    = (process.env.DB_HOST ?? 'localhost').trim();
  const dbName  = (process.env.DB_NAME ?? process.env.DB_DATABASE ?? 'carrierpilot').trim();
  const nodeEnv = (process.env.NODE_ENV ?? 'development').trim();

  // Always print for audit trail
  console.log(`\n[${context}] DB target:`);
  console.log(`  Host    : ${host}`);
  console.log(`  DB      : ${dbName}`);
  console.log(`  NODE_ENV: ${nodeEnv}\n`);

  const isLocal = LOCAL_HOSTS.has(host.toLowerCase());
  const isProd  = nodeEnv === 'production';

  if (!isLocal) {
    throw new Error(
      `[assertSafeDb] REFUSED: DB host "${host}" is not local. ` +
      `CF tests that write data must only run against localhost. ` +
      `Use DB_HOST=localhost or run against a local PostgreSQL instance.`
    );
  }
  if (isProd) {
    throw new Error(
      `[assertSafeDb] REFUSED: NODE_ENV="production". ` +
      `CF tests that write data must not run in production.`
    );
  }
}
