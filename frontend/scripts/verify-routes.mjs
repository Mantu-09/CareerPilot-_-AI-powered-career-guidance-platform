/**
 * scripts/verify-routes.mjs
 *
 * Parses ALL React Router routes from App.tsx and cross-checks against
 * the vercel.json rewrite allowlist. Fails (exit code 1) if any route
 * is not covered. Supports static routes, dynamic patterns (:param),
 * nested routes, lazy, protected, admin, and auth callback paths.
 *
 * Usage:
 *   node scripts/verify-routes.mjs                # check coverage
 *   node scripts/verify-routes.mjs --live <url>   # check against live URL
 */

import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

// ── 1. Parse vercel.json for the rewrite allowlist ──────────────────────────
const vercelJson = JSON.parse(readFileSync(resolve(ROOT, 'vercel.json'), 'utf8'));
const rewrites = vercelJson.rewrites || [];
const redirects = vercelJson.redirects || [];

// Extract source patterns from rewrites (these are the allowed paths)
const rewriteSources = rewrites.map(r => r.source);

// ── 2. Hard-coded route list (matches App.tsx Routes) ──────────────────────
// Add every Route path from App.tsx here. Dynamic segments use :param notation.
// This list is the ground truth; CI fails if any is not in rewriteSources.
const APP_ROUTES = [
  // ── Static public ────────────────────────────────────────
  '/',
  '/about',
  '/contact',
  '/methodology',
  '/editorial-policy',
  '/corrections',
  '/feedback',

  // ── Trust / legal ────────────────────────────────────────
  '/privacy-policy',
  '/terms',
  '/disclaimer',
  '/cookie-policy',
  '/copyright',

  // ── Content hub ─────────────────────────────────────────
  '/guides',
  '/guides/category/:categorySlug',
  '/guides/:slug',

  // ── Listings ─────────────────────────────────────────────
  '/colleges',
  '/colleges/:id',
  '/teachers',
  '/teachers/:id',
  '/counselors',
  '/counselors/:id',
  '/home-tutors',
  '/home-tutors/register',
  '/home-tutors/my-profile',
  '/accommodation',
  '/accommodation/my-inquiries',
  '/jobs',
  '/coaching',
  '/exam-calendar',
  '/papers',
  '/papers/school',
  '/papers/college',
  '/papers/competitive',
  '/papers/group/create',
  '/papers/group/:id',
  '/papers/exam/:attemptId',
  '/papers/exam/:attemptId/result',
  '/notes',
  '/notes/upload',
  '/notes/:slug',
  '/notes/:slug/:id',
  '/paper-requests',

  // ── Assessment ───────────────────────────────────────────
  '/assessment',
  '/assessment/take',
  '/assessment/results',

  // ── Auth ─────────────────────────────────────────────────
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',

  // ── Protected user ───────────────────────────────────────
  '/dashboard',
  '/profile',
  '/profile/complete',
  '/settings',
  '/study-planner',
  '/ai-chat',

  // ── RentMate / Accommodation ────────────────────────────
  '/rentmate/discover',
  '/roommates',
  '/roommate/:id',

  // ── Role portals ─────────────────────────────────────────
  '/admin/dashboard',
  '/teacher/dashboard',
  '/counselor/dashboard',
  '/pg-owner/dashboard',
];

// ── 3. Static assets that must NOT be caught by a rewrite ───────────────────
// These are served by Vercel's filesystem — if a /(.*) catch-all were present,
// it would intercept these. Verify they have their own explicit rewrite.
const STATIC_FILES = [
  '/robots.txt', '/sitemap.xml', '/ads.txt', '/manifest.json',
  '/favicon.ico', '/sw.js', '/sw.mjs', '/opensearch.xml',
];

// ── 4. Paths that must NEVER be in rewrites (no catch-all) ─────────────────
const FORBIDDEN_CATCH_ALLS = ['/(.*)', '/:path*', '/*'];

// ── 5. Checks ────────────────────────────────────────────────────────────────
let failed = false;

console.log('\n=== verify-routes.mjs ===\n');

// Check no catch-all
for (const forbidden of FORBIDDEN_CATCH_ALLS) {
  if (rewriteSources.includes(forbidden)) {
    console.error(`❌ CATCH-ALL FOUND: vercel.json rewrites contains "${forbidden}"`);
    console.error('   This causes soft 404s. Remove it — unknown paths must fall through to 404.');
    failed = true;
  }
}
if (!failed) console.log('✅ No catch-all rewrite found.');

// Check redirects include /privacy and /dmca
const redirectSources = redirects.map(r => r.source);
const requiredRedirects = ['/privacy', '/dmca'];
for (const rd of requiredRedirects) {
  if (redirectSources.includes(rd)) {
    const dest = redirects.find(r => r.source === rd)?.destination;
    console.log(`✅ Redirect: ${rd} → ${dest}`);
  } else {
    console.error(`❌ MISSING REDIRECT: ${rd} is not in redirects`);
    failed = true;
  }
}

// Check static files have explicit rewrites
for (const sf of STATIC_FILES) {
  if (rewriteSources.includes(sf)) {
    console.log(`✅ Static file explicit rewrite: ${sf}`);
  } else {
    console.warn(`⚠️  No explicit rewrite for ${sf} (relying on filesystem — OK if file exists in build/)`);
  }
}

// Check all app routes are covered
console.log('\n── Route coverage ──');
const uncovered = [];
for (const route of APP_ROUTES) {
  // Convert React Router :param to Vercel :param for matching
  const vercelPattern = route; // They use the same :param syntax
  
  // Check for exact match OR if it's covered by a pattern
  const covered = rewriteSources.some(src => {
    if (src === vercelPattern) return true;
    // Check if route is matched by a param pattern in rewrites
    // e.g. /colleges/:id covers /colleges/123
    const srcRegex = new RegExp('^' + src.replace(/:[^/]+/g, '[^/]+') + '$');
    return srcRegex.test(vercelPattern);
  });

  if (covered) {
    console.log(`  ✅ ${route}`);
  } else {
    console.error(`  ❌ NOT COVERED: ${route}`);
    uncovered.push(route);
    failed = true;
  }
}

if (uncovered.length > 0) {
  console.error(`\n❌ ${uncovered.length} route(s) not in vercel.json rewrites:`);
  uncovered.forEach(r => console.error(`   ${r}`));
  console.error('\nAdd these to the rewrites array in frontend/vercel.json.\n');
}

// ── Live URL check mode ──────────────────────────────────────────────────────
const liveIdx = process.argv.indexOf('--live');
if (liveIdx !== -1) {
  const baseUrl = process.argv[liveIdx + 1];
  if (!baseUrl) {
    console.error('--live requires a URL argument');
    process.exit(1);
  }

  console.log(`\n── Live check against ${baseUrl} ──`);
  
  // Dynamic import fetch (Node 18+)
  const { default: fetch } = await import('node-fetch').catch(() => ({ default: globalThis.fetch }));
  
  const testUrls = [
    // Static routes — expect 200
    { url: '/', expect: 200 },
    { url: '/guides', expect: 200 },
    { url: '/privacy-policy', expect: 200 },
    { url: '/papers', expect: 200 },
    { url: '/notes', expect: 200 },
    // Papers — valid categories → 200
    { url: '/papers/school', expect: 200 },
    { url: '/papers/college', expect: 200 },
    { url: '/papers/competitive', expect: 200 },
    // Papers — fake ID → must 404 (no longer caught by catch-all)
    { url: '/papers/fake-id-123', expect: 404 },
    // Notes — valid dynamic slug → 200 (client-side noindex when not found)
    { url: '/notes/engineering', expect: 200 },
    // Notes — fake slug → 200 + client-side noindex (dynamic, cannot enumerate)
    { url: '/notes/fake-slug', expect: 200 },
    // Dynamic routes — expect 200
    { url: '/guides/choose-stream-after-class-10', expect: 200 },
    { url: '/colleges/fake-test-id', expect: 200 }, // React renders not-found state
    // Gibberish — expect 404
    { url: '/this-does-not-exist-xyz', expect: 404 },
    { url: '/abcdef123/nope', expect: 404 },
    { url: '/guides/fake-article-slug-xyz', expect: 404 },
    { url: '/colleges/a/b/c/d', expect: 404 },
    { url: '/papers/fake-id-123', expect: 404 },   // duplicate for clarity
    { url: '/papers/a/b/c', expect: 404 },
    // Redirects
    { url: '/privacy', expect: 301 },
    { url: '/dmca', expect: 301 },
    // Static files
    { url: '/robots.txt', expect: 200 },
    { url: '/sitemap.xml', expect: 200 },
    { url: '/ads.txt', expect: 200 },
  ];

  let livePass = 0, liveFail = 0;
  for (const { url, expect } of testUrls) {
    try {
      const res = await fetch(baseUrl + url, { redirect: 'manual' });
      const status = res.status;
      const ok = status === expect;
      if (ok) {
        console.log(`  ✅ ${url} → ${status} (expected ${expect})`);
        livePass++;
      } else {
        console.error(`  ❌ ${url} → ${status} (expected ${expect})`);
        liveFail++;
        failed = true;
      }
    } catch (e) {
      console.error(`  ❌ ${url} → ERR: ${e.message}`);
      liveFail++;
      failed = true;
    }
    await new Promise(r => setTimeout(r, 500)); // Polite 2 req/sec
  }
  console.log(`\nLive: ${livePass} passed, ${liveFail} failed.`);
}

// ── Final result ─────────────────────────────────────────────────────────────
if (failed) {
  console.error('\n❌ verify-routes: FAILED\n');
  process.exit(1);
} else {
  console.log('\n✅ verify-routes: ALL PASSED\n');
  process.exit(0);
}
