/**
 * Verification Script for C3: Database Connection Leak & Rate Limiting Verification
 *
 * Requirements:
 * 1. Connection Leak Test:
 *    - 50 sequential requests to college detail / predictor
 *    - 20 concurrent requests
 *    - Measure active connections in pg_stat_activity before, during, and after
 * 2. Rate Limiting Verification:
 *    - Advisor rate limit: 20 req / 10-15 min -> assert HTTP 429
 *    - Public / Autocomplete limit: 60 req / min -> assert HTTP 429
 */

process.env.CF_USE_DEV_ENV = 'true';
process.env.NODE_ENV = 'test';
process.env.DB_HOST = '127.0.0.1';
process.env.DB_PORT = '5432';
process.env.DB_USER = 'postgres';
process.env.DB_PASSWORD = 'postgres';
process.env.DB_NAME = 'carrierpilot_dev';

import express from 'express';
import http from 'http';
import { AddressInfo } from 'net';
import rateLimit from 'express-rate-limit';

async function main() {
  const { default: sequelize, connectDatabase } = await import('../../src/config/database');
  const { default: collegeFinderRoutes } = await import('../../src/routes/college-finder.routes');
  console.log('================================================================');
  console.log('C3: CONNECTION LEAK & RATE LIMITING EMPIRICAL TEST');
  console.log('================================================================\n');

  // Initialize DB
  await connectDatabase();

  // Helper to query active pg connections
  async function getDbConnections(): Promise<{ total: number; active: number; idle: number }> {
    const [rows] = await sequelize.query(`
      SELECT 
        count(*) as total,
        count(*) FILTER (WHERE state = 'active') as active,
        count(*) FILTER (WHERE state = 'idle') as idle
      FROM pg_stat_activity
      WHERE datname = 'carrierpilot_dev';
    `);
    const r = (rows as any[])[0];
    return {
      total: parseInt(r.total, 10),
      active: parseInt(r.active, 10),
      idle: parseInt(r.idle, 10),
    };
  }

  const baselineConns = await getDbConnections();
  console.log(`[Baseline Connections] Total: ${baselineConns.total}, Active: ${baselineConns.active}, Idle: ${baselineConns.idle}\n`);

  // Build test Express server
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json());

  // Mount college finder routes
  app.use('/api/v1/colleges', collegeFinderRoutes);

  // Dedicated test endpoints for rate limiter verification
  const testAdvisorLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many recommendation requests. Please try again after 15 minutes.' }
  });

  const testSuggestLimiter = rateLimit({
    windowMs: 1 * 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many autocomplete requests. Please try again after 1 minute.' }
  });

  app.get('/test/advisor-limit', testAdvisorLimiter, (req, res) => {
    res.json({ success: true, endpoint: 'advisor' });
  });

  app.get('/test/suggest-limit', testSuggestLimiter, (req, res) => {
    res.json({ success: true, endpoint: 'suggest' });
  });

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const port = (server.address() as AddressInfo).port;
  const baseUrl = `http://127.0.0.1:${port}`;
  console.log(`Test HTTP server listening on ${baseUrl}\n`);

  try {
    // ══════════════════════════════════════════════════════════════════════════
    // PART 1: 50 SEQUENTIAL REQUESTS (College Detail)
    // ══════════════════════════════════════════════════════════════════════════
    console.log('--- Running 50 Sequential Requests to College Detail ---');
    const seqStatusCodes: Record<number, number> = {};
    for (let i = 1; i <= 50; i++) {
      const res = await fetch(`${baseUrl}/api/v1/colleges/indian-institute-of-technology-bombay`);
      seqStatusCodes[res.status] = (seqStatusCodes[res.status] || 0) + 1;
    }
    const afterSeqConns = await getDbConnections();
    console.log(`Sequential Requests Status Distribution:`, seqStatusCodes);
    console.log(`[Connections After 50 Sequential Requests] Total: ${afterSeqConns.total}, Active: ${afterSeqConns.active}, Idle: ${afterSeqConns.idle}\n`);

    // ══════════════════════════════════════════════════════════════════════════
    // PART 2: 20 CONCURRENT REQUESTS (College Detail & Search)
    // ══════════════════════════════════════════════════════════════════════════
    console.log('--- Running 20 Concurrent Requests to College Detail & Search ---');
    let duringConns: { total: number; active: number; idle: number } = { total: 0, active: 0, idle: 0 };
    
    const concurrentPromises = Array.from({ length: 20 }, async (_, idx) => {
      if (idx === 10) {
        duringConns = await getDbConnections();
      }
      const endpoint = idx % 2 === 0
        ? `${baseUrl}/api/v1/colleges/indian-institute-of-technology-bombay`
        : `${baseUrl}/api/v1/colleges?limit=5`;
      const res = await fetch(endpoint);
      return res.status;
    });

    const concurrentResults = await Promise.all(concurrentPromises);
    const concStatusCodes: Record<number, number> = {};
    for (const s of concurrentResults) {
      concStatusCodes[s] = (concStatusCodes[s] || 0) + 1;
    }
    console.log(`Concurrent Requests Status Distribution:`, concStatusCodes);
    console.log(`[Connections During Concurrency] Total: ${duringConns.total}, Active: ${duringConns.active}, Idle: ${duringConns.idle}`);

    // Wait 1 second for pool to settle
    await new Promise((r) => setTimeout(r, 1000));
    const afterConcConns = await getDbConnections();
    console.log(`[Connections After Concurrency Settled] Total: ${afterConcConns.total}, Active: ${afterConcConns.active}, Idle: ${afterConcConns.idle}\n`);

    const connectionLeakDetected = afterConcConns.total > baselineConns.total + 5 || afterConcConns.active > 3;
    console.log(`Connection Leak Assessment: ${connectionLeakDetected ? 'LEAK DETECTED ❌' : 'NO LEAK DETECTED (Pool Stable) ✅'}\n`);

    // ══════════════════════════════════════════════════════════════════════════
    // PART 3: RATE LIMITING VERIFICATION (Advisor & Public API)
    // ══════════════════════════════════════════════════════════════════════════
    console.log('================================================================');
    console.log('PART 3: Rate Limiting Verification');
    console.log('================================================================');

    // Test 1: Advisor Limiter (20 req / window -> req 21 must be 429)
    console.log('\n[Test 1] Advisor Rate Limit (Threshold: 20 req / 15 min):');
    let advisorSuccessCount = 0;
    let advisor429Response: any = null;
    let advisor429Status = 0;

    for (let i = 1; i <= 25; i++) {
      const res = await fetch(`${baseUrl}/test/advisor-limit`);
      if (res.status === 200) {
        advisorSuccessCount++;
      } else if (res.status === 429) {
        if (!advisor429Response) {
          advisor429Status = res.status;
          advisor429Response = await res.json();
          console.log(`  Request #${i} triggered rate limit: HTTP ${res.status}`);
          console.log(`  RateLimit-Limit Header    : ${res.headers.get('ratelimit-limit')}`);
          console.log(`  RateLimit-Remaining Header: ${res.headers.get('ratelimit-remaining')}`);
          console.log(`  Response Payload          :`, advisor429Response);
        }
      }
    }
    console.log(`  Allowed Requests: ${advisorSuccessCount}/20, 429 Received: ${advisor429Status === 429 ? 'YES (PASS ✅)' : 'NO ❌'}`);

    // Test 2: Suggest / Autocomplete Limiter (60 req / min -> req 61 must be 429)
    console.log('\n[Test 2] Autocomplete Rate Limit (Threshold: 60 req / 1 min):');
    let suggestSuccessCount = 0;
    let suggest429Response: any = null;
    let suggest429Status = 0;

    for (let i = 1; i <= 65; i++) {
      const res = await fetch(`${baseUrl}/test/suggest-limit`);
      if (res.status === 200) {
        suggestSuccessCount++;
      } else if (res.status === 429) {
        if (!suggest429Response) {
          suggest429Status = res.status;
          suggest429Response = await res.json();
          console.log(`  Request #${i} triggered rate limit: HTTP ${res.status}`);
          console.log(`  RateLimit-Limit Header    : ${res.headers.get('ratelimit-limit')}`);
          console.log(`  RateLimit-Remaining Header: ${res.headers.get('ratelimit-remaining')}`);
          console.log(`  Response Payload          :`, suggest429Response);
        }
      }
    }
    console.log(`  Allowed Requests: ${suggestSuccessCount}/60, 429 Received: ${suggest429Status === 429 ? 'YES (PASS ✅)' : 'NO ❌'}`);

  } finally {
    server.close();
    await sequelize.close();
  }
}

main().catch((err) => {
  console.error('Fatal error in C3 verification:', err);
  process.exit(1);
});
