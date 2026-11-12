/**
 * CI Check: Database Safety Gate Enforcement (Prompt Phase 0 Task A.2)
 *
 * Requirements:
 * 1. Fails the build/test suite if ANY importer, syncer, or DB-writing script in
 *    scripts/college-finder lacks assertAllowedDb().
 * 2. Proves that assertAllowedDb refuses execution when target is not on dev allowlist
 *    or is identified as a production database.
 * 3. 100% OFFLINE — pure static file inspection + in-memory guard assertions.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { assertAllowedDb, HARDCODED_DENIED_DB_USERS } from '../../models/college-finder/db-helpers';

describe('CI DB Safety Gate Verification', () => {
  const scriptsDir = path.resolve(__dirname, '../../../scripts/college-finder');

  // Scripts that write to database must be gated
  const DB_WRITING_SCRIPTS = [
    'importAishe.ts',
    'importAicte.ts',
    'importNirf.ts',
    'runAllNirfImports.ts',
    'syncEmbeddings.ts',
    'runFreshnessJob.ts',
    'seedSources.ts',
    'seedDevFixtures.ts',
    'bootstrap.ts',
    'recompute.ts',
  ];

  it('1. Every database-writing script MUST contain assertAllowedDb() call', () => {
    assert.ok(fs.existsSync(scriptsDir), `Scripts directory must exist: ${scriptsDir}`);

    const ungated: string[] = [];

    for (const scriptName of DB_WRITING_SCRIPTS) {
      const scriptPath = path.join(scriptsDir, scriptName);
      assert.ok(fs.existsSync(scriptPath), `Required script must exist: ${scriptName}`);

      const content = fs.readFileSync(scriptPath, 'utf8');
      const hasImport = content.includes('assertAllowedDb');
      const hasCall = /assertAllowedDb\s*\(/.test(content);

      if (!hasImport || !hasCall) {
        ungated.push(`${scriptName} (hasImport=${hasImport}, hasCall=${hasCall})`);
      }
    }

    assert.equal(
      ungated.length,
      0,
      `CI check failed: The following scripts write to DB but lack assertAllowedDb() gate:\n${ungated.join('\n')}`,
    );
  });

  it('2. Gate refuses when DB_HOST is remote and not on allowlist', async () => {
    const origHost = process.env.DB_HOST;
    const origAllowed = process.env.CF_ALLOWED_DB_HOSTS;
    const origUsers = process.env.CF_ALLOWED_DB_USERS;
    const origUser = process.env.DB_USER;

    try {
      process.env.DB_HOST = 'remote-unauthorized-db.example.com';
      process.env.CF_ALLOWED_DB_HOSTS = 'localhost,127.0.0.1';
      process.env.DB_USER = 'dev_user';
      process.env.CF_ALLOWED_DB_USERS = 'dev_user';

      await assert.rejects(
        async () => assertAllowedDb('CI-Test-RemoteHost', null),
        /CF_ALLOWED_DB_HOSTS rule fired.*is NOT listed in CF_ALLOWED_DB_HOSTS/,
      );
    } finally {
      process.env.DB_HOST = origHost;
      process.env.CF_ALLOWED_DB_HOSTS = origAllowed;
      process.env.CF_ALLOWED_DB_USERS = origUsers;
      process.env.DB_USER = origUser;
    }
  });

  it('3. Gate refuses hardcoded production credentials under all circumstances', async () => {
    const origUser = process.env.DB_USER;
    const origAllowed = process.env.CF_ALLOWED_DB_HOSTS;
    const origUsers = process.env.CF_ALLOWED_DB_USERS;

    try {
      for (const deniedUser of HARDCODED_DENIED_DB_USERS) {
        process.env.DB_HOST = 'localhost';
        process.env.CF_ALLOWED_DB_HOSTS = 'localhost';
        process.env.DB_USER = deniedUser;
        // Even if an operator puts the denied user in the allowlist:
        process.env.CF_ALLOWED_DB_USERS = deniedUser;

        await assert.rejects(
          async () => assertAllowedDb('CI-Test-DeniedUser', null),
          /Hard-coded denied DB user rule fired/,
        );
      }
    } finally {
      process.env.DB_USER = origUser;
      process.env.CF_ALLOWED_DB_HOSTS = origAllowed;
      process.env.CF_ALLOWED_DB_USERS = origUsers;
    }
  });

  it('4. Gate refuses when CF_ALLOWED_DB_HOSTS is not set', async () => {
    const origAllowed = process.env.CF_ALLOWED_DB_HOSTS;

    try {
      delete process.env.CF_ALLOWED_DB_HOSTS;
      await assert.rejects(
        async () => assertAllowedDb('CI-Test-EmptyAllowedHosts', null),
        /CF_ALLOWED_DB_HOSTS rule fired: Environment variable CF_ALLOWED_DB_HOSTS is not set or empty/,
      );
    } finally {
      process.env.CF_ALLOWED_DB_HOSTS = origAllowed;
    }
  });
});
