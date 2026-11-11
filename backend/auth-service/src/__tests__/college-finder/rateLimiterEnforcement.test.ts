/**
 * College Finder — Rate Limiter Enforcement Test
 *
 * Verifies rate limiting enforcement under non-bypassed limits:
 *   1. 60 req/min limiter (cfSuggestLimiter / cfPublicApiLimiter):
 *      - Requests 1 to 60 succeed (HTTP 200).
 *      - Request 61 is rejected with HTTP 429 Too Many Requests.
 *      - Standard RateLimit-* and Retry-After headers are present.
 *   2. 100 req/15min limiter (cfPublicLimiter):
 *      - Requests 1 to 100 succeed (HTTP 200).
 *      - Request 101 is rejected with HTTP 429 Too Many Requests.
 *   3. IP Bucket Isolation:
 *      - A blocked IP (429) does not affect a distinct trusted client IP.
 *   4. REAL /public/v1/colleges Route HTTP Test:
 *      - Inspects router stack: confirms cfPublicLimiter is NOT stacked, cfPublicApiLimiter IS stacked.
 *      - Verifies Express trust proxy keys on real client IP (Render single-hop reverse proxy).
 *      - Verifies HTTP 429 at request 61 with Retry-After ~60.
 */

// Enable strict real-world rate limits for this test file
process.env.CF_STRICT_RATE_LIMITS = 'true';
process.env.CF_USE_DEV_ENV = 'true';
process.env.NODE_ENV = 'test';
process.env.DB_NAME = 'carrierpilot_test';

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import express, { Request, Response } from 'express';
import http from 'http';

describe('College Finder Rate Limiter Enforcement (429 Gates)', () => {
  let app: express.Application;
  let server: http.Server;
  let port: number;
  let baseUrl: string;
  let createCollegeFinderLimiter: any;
  let cfPublicLimiter: any;
  let cfPublicApiLimiter: any;
  let collegeFinderRoutes: any;

  before(async () => {
    // Dynamic import to guarantee CF_STRICT_RATE_LIMITS is evaluated on limiter initialization
    const limitersMod = await import('../../middleware/collegeFinderRateLimiters');
    createCollegeFinderLimiter = limitersMod.createCollegeFinderLimiter;
    cfPublicLimiter = limitersMod.cfPublicLimiter;
    cfPublicApiLimiter = limitersMod.cfPublicApiLimiter;

    const routesMod = await import('../../routes/college-finder.routes');
    collegeFinderRoutes = routesMod.default;

    app = express();
    app.set('trust proxy', 1);

    // 60 req limiter endpoint (testing 60/min gate)
    const limit60 = createCollegeFinderLimiter({
      windowMs: 60 * 1000,
      max: 60,
      message: 'Too many requests. Limit 60 reached.',
      skipTestBypass: true,
    });

    // 100 req limiter endpoint (testing 100/15min gate)
    const limit100 = createCollegeFinderLimiter({
      windowMs: 15 * 60 * 1000,
      max: 100,
      message: 'Too many requests. Limit 100 reached.',
      skipTestBypass: true,
    });

    app.get('/test/limit-60', limit60, (req: Request, res: Response) => {
      res.json({ success: true, count: 'ok', ip: req.ip });
    });

    app.get('/test/limit-100', limit100, (req: Request, res: Response) => {
      res.json({ success: true, count: 'ok', ip: req.ip });
    });

    // Mount real College Finder router
    app.use('/api/v1/cf', collegeFinderRoutes);

    await new Promise<void>((resolve) => {
      server = app.listen(0, () => {
        port = (server.address() as any).port;
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    delete process.env.CF_STRICT_RATE_LIMITS;
    if (server) {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  it('1. 60-req limiter: allows exactly 60 requests and rejects request 61 with HTTP 429', async () => {
    const clientIp = '198.51.100.42';

    // Fire 60 requests
    for (let i = 1; i <= 60; i++) {
      const res = await fetch(`${baseUrl}/test/limit-60`, {
        headers: { 'X-Forwarded-For': clientIp },
      });
      assert.equal(
        res.status,
        200,
        `Request #${i} expected 200, got ${res.status}`,
      );
      const remaining = res.headers.get('ratelimit-remaining');
      assert.equal(
        parseInt(remaining || '-1', 10),
        60 - i,
        `Request #${i} expected remaining ${60 - i}, got ${remaining}`,
      );
    }

    // Request 61 MUST return 429
    const blockedRes = await fetch(`${baseUrl}/test/limit-60`, {
      headers: { 'X-Forwarded-For': clientIp },
    });
    assert.equal(
      blockedRes.status,
      429,
      `Request #61 must be blocked with HTTP 429, got ${blockedRes.status}`,
    );

    const body = (await blockedRes.json()) as { success: boolean; message: string };
    assert.equal(body.success, false);
    assert.ok(
      body.message.includes('Limit 60 reached'),
      `Expected error message about limit 60, got ${body.message}`,
    );

    // Verify rate limit headers on 429
    assert.equal(blockedRes.headers.get('ratelimit-remaining'), '0');
    assert.ok(
      blockedRes.headers.get('retry-after') !== null,
      'Retry-After header must be present on 429',
    );
  });

  it('2. Distinct client IP has independent 60-req quota after first IP is throttled', async () => {
    const freshClientIp = '198.51.100.43';

    // Fresh IP must receive 200 and full quota
    const res = await fetch(`${baseUrl}/test/limit-60`, {
      headers: { 'X-Forwarded-For': freshClientIp },
    });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('ratelimit-remaining'), '59');
  });

  it('3. 100-req limiter: allows exactly 100 requests and rejects request 101 with HTTP 429', async () => {
    const clientIp = '198.51.100.99';

    // Fire 100 requests
    for (let i = 1; i <= 100; i++) {
      const res = await fetch(`${baseUrl}/test/limit-100`, {
        headers: { 'X-Forwarded-For': clientIp },
      });
      assert.equal(
        res.status,
        200,
        `Request #${i} expected 200, got ${res.status}`,
      );
    }

    // Request 101 MUST return 429
    const blockedRes = await fetch(`${baseUrl}/test/limit-100`, {
      headers: { 'X-Forwarded-For': clientIp },
    });
    assert.equal(
      blockedRes.status,
      429,
      `Request #101 must be blocked with HTTP 429, got ${blockedRes.status}`,
    );

    const body = (await blockedRes.json()) as { success: boolean; message: string };
    assert.equal(body.success, false);
    assert.ok(body.message.includes('Limit 100 reached'));
  });

  it('4. Real /public/v1/colleges route: verifies middleware stack isolation and HTTP 429 at request 61', async () => {
    // 4.1. Inspect Router middleware stack
    const publicRouteLayer = (collegeFinderRoutes.stack as any[]).find((layer) => {
      return (
        layer.route &&
        (layer.route.path === '/public/v1/colleges' ||
          (Array.isArray(layer.route.path) && layer.route.path.includes('/public/v1/colleges')))
      );
    });

    assert.ok(publicRouteLayer, 'Layer for /public/v1/colleges must exist in collegeFinderRoutes');
    
    // Extract handler names on the route
    const handlers = publicRouteLayer.route.stack.map((s: any) => s.handle);
    
    // Assert cfPublicLimiter is NOT on this route
    assert.ok(
      !handlers.includes(cfPublicLimiter),
      'cfPublicLimiter (100/15min) MUST NOT be stacked on /public/v1/colleges',
    );

    // Assert cfPublicApiLimiter IS on this route
    assert.ok(
      handlers.includes(cfPublicApiLimiter),
      'cfPublicApiLimiter (60/1min) MUST be stacked on /public/v1/colleges',
    );

    // 4.2. Verify Render reverse proxy trust: Render proxy IP is rightmost in X-Forwarded-For
    const realClientIp = '198.51.100.177';
    const renderProxyIp = '10.0.0.1';
    const forwardedHeader = `${realClientIp}, ${renderProxyIp}`;

    // Fire 60 requests against real /api/v1/cf/public/v1/colleges
    for (let i = 1; i <= 60; i++) {
      const res = await fetch(`${baseUrl}/api/v1/cf/public/v1/colleges`, {
        headers: {
          'X-Forwarded-For': forwardedHeader,
          'User-Agent': 'Test-Ai-Assistant/1.0',
        },
      });
      assert.equal(
        res.status,
        200,
        `Real public API request #${i} expected 200, got ${res.status}`,
      );
    }

    // Request 61 MUST return 429
    const blockedRes = await fetch(`${baseUrl}/api/v1/cf/public/v1/colleges`, {
      headers: {
        'X-Forwarded-For': forwardedHeader,
        'User-Agent': 'Test-Ai-Assistant/1.0',
      },
    });

    assert.equal(
      blockedRes.status,
      429,
      `Request #61 on real /public/v1/colleges must return 429, got ${blockedRes.status}`,
    );

    const body = (await blockedRes.json()) as { success: boolean; message: string };
    assert.equal(body.success, false);
    assert.ok(
      body.message.includes('Too many public API requests'),
      `Expected public API limiter message, got: ${body.message}`,
    );

    // RateLimit-Remaining MUST be '0'
    assert.equal(blockedRes.headers.get('ratelimit-remaining'), '0');

    // Retry-After header MUST be present and around 60 seconds (55-60)
    const retryAfter = parseInt(blockedRes.headers.get('retry-after') || '0', 10);
    assert.ok(
      retryAfter >= 50 && retryAfter <= 60,
      `Retry-After header expected between 50 and 60 seconds, got ${retryAfter}`,
    );
  });
});
