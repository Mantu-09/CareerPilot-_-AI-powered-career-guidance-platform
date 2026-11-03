/**
 * Offline Hardening Unit Test Suite (NO DATABASE REQUIRED)
 *
 * Verifies:
 *   1. assertAllowedDb() safety guards:
 *      • Hardcoded denied user throws even if in CF_ALLOWED_DB_USERS
 *      • CF_DENIED_DB_USERS throws even if in CF_ALLOWED_DB_USERS
 *      • Users count 21 throws rule-specific error
 *      • Users count 5 with allowed user passes
 *      • Missing or unlisted host/user throws rule-specific error
 *   2. Rate Limiting Key:
 *      • In-process Express app with trust proxy: 1
 *      • Requests with spoofed X-Forwarded-For from same socket share ONE bucket
 *      • Requests with different client IPs get separate buckets
 *      • IPv6 /56 subnet masking
 *   3. Verified Status 4-State Scheme:
 *      • Constants include 'official_source', 'verified', 'unverified', 'disputed'
 *      • CfRanking model includes verifiedStatus with default 'official_source'
 *      • importNirf sets 'official_source' (never 'source_verified')
 *      • controller selects r.verified_status from DB
 *      • Standalone SQL files exist with idempotent DDL and rollback
 */

import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import express, { Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import fs from 'node:fs';
import path from 'node:path';

import {
  assertAllowedDb,
  HARDCODED_DENIED_DB_USERS,
} from '../../models/college-finder/db-helpers';
import { CF_VERIFIED_STATUSES } from '../../models/college-finder/constants';
import { CfRanking } from '../../models/college-finder/CfRanking.model';
import { safeIpKeyGenerator } from '../../middleware/collegeFinderRateLimiters';

describe('Offline Hardening Unit Tests (Zero Database Network Connections)', () => {
  // Preserve original environment variables
  const origEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...origEnv };
  });

  afterEach(() => {
    process.env = { ...origEnv };
  });

  // ══════════════════════════════════════════════════════════════════════════════
  // Part 1: assertAllowedDb() Hardening Checks
  // ══════════════════════════════════════════════════════════════════════════════

  describe('1. assertAllowedDb() Guards', () => {
    it('1.1. Hardcoded denied DB user (postgres.REDACTED_PROJECT_REF) THROWS even if in CF_ALLOWED_DB_USERS', async () => {
      process.env.DB_HOST = '127.0.0.1';
      process.env.CF_ALLOWED_DB_HOSTS = '127.0.0.1,localhost';
      process.env.DB_USER = 'postgres.REDACTED_PROJECT_REF';
      process.env.CF_ALLOWED_DB_USERS = 'postgres.REDACTED_PROJECT_REF,dev_user';

      await assert.rejects(
        async () => {
          await assertAllowedDb('UnitTest-HardcodedDenied', null);
        },
        (err: Error) => {
          assert.match(
            err.message,
            /Hard-coded denied DB user rule fired: DB_USER "postgres\.REDACTED_PROJECT_REF" is forbidden \(production user\)/,
          );
          return true;
        },
      );
    });

    it('1.2. CF_DENIED_DB_USERS THROWS even if DB_USER is also in CF_ALLOWED_DB_USERS', async () => {
      process.env.DB_HOST = '127.0.0.1';
      process.env.CF_ALLOWED_DB_HOSTS = '127.0.0.1';
      process.env.DB_USER = 'accidental_prod_user';
      process.env.CF_ALLOWED_DB_USERS = 'accidental_prod_user,dev_user';
      process.env.CF_DENIED_DB_USERS = 'accidental_prod_user,some_other_user';

      await assert.rejects(
        async () => {
          await assertAllowedDb('UnitTest-DeniedList', null);
        },
        (err: Error) => {
          assert.match(
            err.message,
            /CF_DENIED_DB_USERS rule fired: DB_USER "accidental_prod_user" is listed in CF_DENIED_DB_USERS/,
          );
          return true;
        },
      );
    });

    it('1.3. Mock connection with users count = 21 THROWS row count limit rule', async () => {
      process.env.DB_HOST = '127.0.0.1';
      process.env.CF_ALLOWED_DB_HOSTS = '127.0.0.1';
      process.env.DB_USER = 'valid_dev_user';
      process.env.CF_ALLOWED_DB_USERS = 'valid_dev_user';
      delete process.env.CF_DENIED_DB_USERS;

      // Mock Sequelize instance returning 21 users
      const mockSeq: any = {
        query: async () => [{ count: 21 }],
      };

      await assert.rejects(
        async () => {
          await assertAllowedDb('UnitTest-Count21', mockSeq);
        },
        (err: Error) => {
          assert.match(
            err.message,
            /Users row count limit rule fired: public\.users has 21 rows \(max allowed for development is 20\)/,
          );
          return true;
        },
      );
    });

    it('1.4. Mock connection with users count = 5 and allowed dev user PASSES cleanly', async () => {
      process.env.DB_HOST = '127.0.0.1';
      process.env.CF_ALLOWED_DB_HOSTS = '127.0.0.1';
      process.env.DB_USER = 'valid_dev_user';
      process.env.CF_ALLOWED_DB_USERS = 'valid_dev_user';
      delete process.env.CF_DENIED_DB_USERS;

      // Mock Sequelize instance returning 5 users
      const mockSeq: any = {
        query: async () => [{ count: 5 }],
      };

      // Should not throw
      await assert.doesNotReject(async () => {
        await assertAllowedDb('UnitTest-Count5', mockSeq);
      });
    });

    it('1.5. Unlisted host THROWS CF_ALLOWED_DB_HOSTS rule', async () => {
      process.env.DB_HOST = 'unauthorized-remote-host.supabase.co';
      process.env.CF_ALLOWED_DB_HOSTS = 'localhost,127.0.0.1';
      process.env.DB_USER = 'valid_dev_user';
      process.env.CF_ALLOWED_DB_USERS = 'valid_dev_user';

      await assert.rejects(
        async () => {
          await assertAllowedDb('UnitTest-HostCheck', null);
        },
        (err: Error) => {
          assert.match(err.message, /CF_ALLOWED_DB_HOSTS rule fired/);
          return true;
        },
      );
    });

    it('1.6. Unlisted user THROWS CF_ALLOWED_DB_USERS rule', async () => {
      process.env.DB_HOST = '127.0.0.1';
      process.env.CF_ALLOWED_DB_HOSTS = '127.0.0.1';
      process.env.DB_USER = 'unknown_db_user';
      process.env.CF_ALLOWED_DB_USERS = 'dev_user_1,dev_user_2';

      await assert.rejects(
        async () => {
          await assertAllowedDb('UnitTest-UserCheck', null);
        },
        (err: Error) => {
          assert.match(err.message, /CF_ALLOWED_DB_USERS rule fired/);
          return true;
        },
      );
    });
  });

  // ══════════════════════════════════════════════════════════════════════════════
  // Part 2: Rate Limiting Key & Spoofing Resistance
  // ══════════════════════════════════════════════════════════════════════════════

  describe('2. Rate Limiting Key & Express Trust Proxy', () => {
    it('2.1. In-process Express app: requests with different spoofed X-Forwarded-For share ONE bucket', async () => {
      const app = express();
      app.set('trust proxy', 1);

      const testLimiter = rateLimit({
        windowMs: 60 * 1000,
        max: 10,
        standardHeaders: true,
        legacyHeaders: false,
        keyGenerator: (req: Request) => safeIpKeyGenerator(req.ip || '127.0.0.1'),
      });

      app.get('/test-rate-limit', testLimiter, (_req: Request, res: Response) => {
        res.json({ success: true, ip: _req.ip });
      });

      const server = app.listen(0);
      try {
        const port = (server.address() as any).port;
        const testUrl = `http://127.0.0.1:${port}/test-rate-limit`;

        const trustedProxyIp = '203.0.113.50';

        // 1st request with spoofed leftmost IP "1.1.1.1" prepended before trusted IP
        const res1 = await fetch(testUrl, {
          headers: { 'X-Forwarded-For': `1.1.1.1, ${trustedProxyIp}` },
        });
        assert.equal(res1.status, 200);
        const rem1 = parseInt(res1.headers.get('ratelimit-remaining') || '0', 10);

        // 2nd request with different spoofed leftmost IP "2.2.2.2" from same client socket
        const res2 = await fetch(testUrl, {
          headers: { 'X-Forwarded-For': `2.2.2.2, ${trustedProxyIp}` },
        });
        assert.equal(res2.status, 200);
        const rem2 = parseInt(res2.headers.get('ratelimit-remaining') || '0', 10);

        // Both requests MUST resolve to req.ip = trustedProxyIp and share ONE bucket
        assert.equal(
          rem2,
          rem1 - 1,
          `Expected remaining count to decrement by 1 (shared bucket), got rem1=${rem1}, rem2=${rem2}`,
        );
      } finally {
        await new Promise<void>((resolve) => server.close(() => resolve()));
      }
    });

    it('2.2. In-process Express app: distinct trusted client IPs receive distinct rate limit buckets', async () => {
      const app = express();
      app.set('trust proxy', 1);

      const testLimiter = rateLimit({
        windowMs: 60 * 1000,
        max: 10,
        standardHeaders: true,
        legacyHeaders: false,
        keyGenerator: (req: Request) => safeIpKeyGenerator(req.ip || '127.0.0.1'),
      });

      app.get('/test-buckets', testLimiter, (_req: Request, res: Response) => {
        res.json({ success: true, ip: _req.ip });
      });

      const server = app.listen(0);
      try {
        const port = (server.address() as any).port;
        const testUrl = `http://127.0.0.1:${port}/test-buckets`;

        // Request from Client A
        const resA = await fetch(testUrl, {
          headers: { 'X-Forwarded-For': '203.0.113.10' },
        });
        assert.equal(resA.status, 200);
        const remA = parseInt(resA.headers.get('ratelimit-remaining') || '0', 10);

        // Second request from Client A
        const resA2 = await fetch(testUrl, {
          headers: { 'X-Forwarded-For': '203.0.113.10' },
        });
        assert.equal(resA2.status, 200);
        const remA2 = parseInt(resA2.headers.get('ratelimit-remaining') || '0', 10);
        assert.equal(remA2, remA - 1);

        // Request from Client B (different IP)
        const resB = await fetch(testUrl, {
          headers: { 'X-Forwarded-For': '198.51.100.20' },
        });
        assert.equal(resB.status, 200);
        const remB = parseInt(resB.headers.get('ratelimit-remaining') || '0', 10);

        // Client B's bucket is fresh (remB should equal initial limit - 1, which is > remA2)
        assert.ok(remB > remA2, 'Client B should have a separate rate limit bucket');
      } finally {
        await new Promise<void>((resolve) => server.close(() => resolve()));
      }
    });

    it('2.3. IPv6 subnet normalization with safeIpKeyGenerator', () => {
      // Two distinct IPv6 addresses within the same /56 prefix
      const ip1 = '2001:0db8:85a3:0000:0000:8a2e:0370:7334';
      const ip2 = '2001:0db8:85a3:00ff:ffff:8a2e:0370:7335';

      const key1 = safeIpKeyGenerator(ip1);
      const key2 = safeIpKeyGenerator(ip2);

      assert.equal(key1, key2, 'IPs within the same /56 subnet must produce the same rate limit key');
      assert.ok(key1.includes('/56'), 'Key must contain subnet mask /56');
    });
  });

  // ══════════════════════════════════════════════════════════════════════════════
  // Part 3: Verified Status 4-State Scheme
  // ══════════════════════════════════════════════════════════════════════════════

  describe('3. Verified Status 4-State Scheme in Code', () => {
    it('3.1. CF_VERIFIED_STATUSES includes official_source, verified, unverified, disputed', () => {
      assert.deepEqual(CF_VERIFIED_STATUSES, [
        'official_source',
        'verified',
        'unverified',
        'disputed',
      ]);
    });

    it('3.2. CfRanking model definition includes verifiedStatus field defaulting to official_source', () => {
      const attributes = (CfRanking as any).rawAttributes;
      assert.ok(attributes.verifiedStatus, 'CfRanking must have verifiedStatus attribute');
      assert.equal(attributes.verifiedStatus.defaultValue, 'official_source');
      assert.equal(attributes.verifiedStatus.allowNull, false);
    });

    it('3.3. importNirf.ts sets official_source and never source_verified', () => {
      const nirfPath = path.resolve(process.cwd(), 'backend/auth-service/scripts/college-finder/importNirf.ts');
      const content = fs.readFileSync(nirfPath, 'utf8');

      assert.ok(
        !content.includes('source_verified'),
        'importNirf.ts must NOT contain legacy "source_verified"',
      );
      assert.ok(
        content.includes("verifiedStatus: 'official_source'"),
        'importNirf.ts must set verifiedStatus: "official_source"',
      );
    });

    it('3.4. collegeFinder.controller.ts selects r.verified_status from database', () => {
      const ctrlPath = path.resolve(process.cwd(), 'backend/auth-service/src/controllers/college-finder/collegeFinder.controller.ts');
      const content = fs.readFileSync(ctrlPath, 'utf8');

      // Must NOT contain hard-coded 'verified' AS "verified_status"
      assert.ok(
        !content.includes("'verified' AS \"verified_status\""),
        'Controller must not return hard-coded \'verified\' AS "verified_status"',
      );

      // Must select r.verified_status
      assert.ok(
        content.includes('r.verified_status AS "verified_status"'),
        'Controller must select stored r.verified_status AS "verified_status"',
      );
    });

    it('3.5. Standalone SQL files exist with idempotent DDL and rollback', () => {
      const ddlPath = path.resolve(process.cwd(), 'docs/college-finder/sql/002_cf_verified_status.sql');
      const rollbackPath = path.resolve(process.cwd(), 'docs/college-finder/sql/002_cf_verified_status_rollback.sql');

      assert.ok(fs.existsSync(ddlPath), '002_cf_verified_status.sql must exist');
      assert.ok(fs.existsSync(rollbackPath), '002_cf_verified_status_rollback.sql must exist');

      const ddl = fs.readFileSync(ddlPath, 'utf8');
      assert.ok(ddl.includes('chk_cf_rankings_verified_status'));
      assert.ok(ddl.includes("'official_source', 'verified', 'unverified', 'disputed'"));

      const rollback = fs.readFileSync(rollbackPath, 'utf8');
      assert.ok(rollback.includes('DROP CONSTRAINT IF EXISTS chk_cf_rankings_verified_status'));
      assert.ok(rollback.includes('DROP COLUMN IF EXISTS verified_status'));
    });
  });
});
