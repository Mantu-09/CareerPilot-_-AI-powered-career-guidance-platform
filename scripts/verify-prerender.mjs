/**
 * Prerender Sync Guard (Phase 8)
 * 
 * Verifies that static raw HTML generated at build time matches
 * the client-rendered DOM produced by React after mount (Playwright).
 * 
 * Metrics:
 * - MAIN CONTENT region visible text comparison (excludes header/nav/footer/cookie banner chrome)
 * - 5-word shingles:
 *   PRECISION >= 98%: share of raw-main shingles present in rendered-main
 *   RECALL >= 90%: share of rendered-main shingles present in raw-main
 * - Assertions: <h1>, entity name ("CareerPilot"), official email ("mantukumar.in18@gmail.com"),
 *   phone ("7366832058"), last-updated date ("October 1, 2026").
 * - Self-test: --self-test flag simulates a defect, proves non-zero failure, then restores.
 */

import fs from 'fs';
import path from 'path';
import http from 'http';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

// Dynamically load Playwright from d:/audit-tools or local node_modules
let chromium;
try {
  ({ chromium } = require('d:/audit-tools/node_modules/playwright'));
} catch (e) {
  try {
    ({ chromium } = require('playwright'));
  } catch (err) {
    console.error('[verify-prerender] Playwright could not be loaded from d:/audit-tools or locally.');
    process.exit(1);
  }
}

const buildDir = path.resolve(__dirname, '../frontend/build');
const PORT = 3847;

const ROUTES = [
  '/',
  '/about',
  '/contact',
  '/privacy',
  '/privacy-policy',
  '/terms',
  '/disclaimer',
  '/cookie-policy',
  '/copyright',
  '/feedback',
  '/exam-calendar',
  '/jobs',
  '/coaching',
  '/home-tutors',
  '/paper-requests',
  '/accommodation',
  '/guides',
  '/guides/choose-stream-after-class-10',
  '/guides/pcm-vs-pcb-vs-pcmb',
  '/guides/commerce-careers-after-12th',
  '/guides/how-to-choose-college-india',
  '/guides/understanding-nirf-rankings',
  '/guides/college-placement-statistics-reality',
  '/guides/fresher-resume-guide-india',
  '/guides/campus-placement-preparation-plan',
  '/guides/linkedin-profile-guide-students',
  '/guides/getting-first-internship',
  '/papers',
  '/papers/cat',
  '/papers/clat',
  '/papers/cuet',
  '/papers/gate',
  '/papers/jee',
  '/papers/neet',
  '/papers/ssc',
  '/papers/upsc',
  '/notes',
  '/notes/cbse',
  '/notes/gate',
  '/notes/jee',
  '/notes/neet',
  '/notes/upsc'
];

// Clean text for shingling
function cleanForShingles(text) {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/['’]/g, '') // Normalize contractions (e.g. "it's" -> "its", "google's" -> "googles")
    .replace(/[^a-z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function computeShingles(words, n = 5) {
  const shingles = new Set();
  const list = [];
  if (words.length < n) {
    if (words.length > 0) {
      const single = words.join(' ');
      shingles.add(single);
      list.push(single);
    }
    return { set: shingles, list };
  }
  for (let i = 0; i <= words.length - n; i++) {
    const s = words.slice(i, i + n).join(' ');
    shingles.add(s);
    list.push(s);
  }
  return { set: shingles, list };
}

// Extract raw main content from static HTML
function extractRawMain(html) {
  if (!html) return { text: '', h1: '' };

  // Extract h1
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  let h1 = '';
  if (h1Match) {
    h1 = h1Match[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  // Extract content inside <div id="root">
  let rootHtml = html;
  const rootStart = html.indexOf('<div id="root">');
  if (rootStart !== -1) {
    const contentStart = rootStart + '<div id="root">'.length;
    const jsonLdIdx = html.indexOf('<!-- JSON-LD', contentStart);
    const scriptIdx = html.indexOf('<script', contentStart);
    const navIdx = html.indexOf('<nav id="seo-internal-links"', contentStart);
    const candidates = [jsonLdIdx, scriptIdx, navIdx].filter(x => x > contentStart);
    const contentEnd = candidates.length > 0 ? Math.min(...candidates) : html.length;
    rootHtml = html.substring(contentStart, contentEnd);
    rootHtml = rootHtml.replace(/<\/div>\s*$/, '');
  }

  // Remove elements that are mobile-only (e.g. xl:hidden, lg:hidden, md:hidden) so raw matches desktop rendered DOM
  rootHtml = rootHtml.replace(/<(div|button|span|p|a)[^>]*class="[^"]*\b(xl:hidden|lg:hidden|md:hidden|sm:hidden)\b[^"]*"[\s\S]*?<\/\1>/gi, ' ');

  // Remove any static header/footer/nav or internal-links if inside rootHtml
  rootHtml = rootHtml
    .replace(/<header[\s\S]*?<\/header>/gi, ' ')
    .replace(/<nav id="seo-internal-links"[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');

  // 1. Strip HTML tags first
  const stripped = rootHtml.replace(/<[^>]+>/g, ' ');

  // 2. Decode HTML entities second (preserves mathematical/comparison entities like < 5k)
  const decoded = stripped
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&middot;/g, '·')
    .replace(/&bull;/g, '•')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&nbsp;/g, ' ');

  const text = decoded
    .replace(/\s+/g, ' ')
    .trim();

  return { text, h1 };
}

// Simple static server for frontend/build
function createStaticServer() {
  return http.createServer((req, res) => {
    let reqPath = req.url.split('?')[0];
    let filePath = path.join(buildDir, reqPath);

    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    } else if (!fs.existsSync(filePath)) {
      if (fs.existsSync(filePath + '.html')) {
        filePath = filePath + '.html';
      } else if (fs.existsSync(path.join(filePath, 'index.html'))) {
        filePath = path.join(filePath, 'index.html');
      } else {
        filePath = path.join(buildDir, 'index.html');
      }
    }

    if (fs.existsSync(filePath)) {
      const ext = path.extname(filePath);
      const mimeTypes = {
        '.html': 'text/html; charset=utf-8',
        '.js': 'application/javascript',
        '.css': 'text/css',
        '.json': 'application/json',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.svg': 'image/svg+xml',
        '.ico': 'image/x-icon',
      };
      res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
      res.end(fs.readFileSync(filePath));
    } else {
      res.writeHead(404);
      res.end('Not Found');
    }
  });
}

export async function runPrerenderAudit(options = {}) {
  const targetBase = options.targetBase || null;
  let server = null;
  let baseUrl = targetBase;

  if (!baseUrl) {
    if (!fs.existsSync(buildDir)) {
      console.error(`[verify-prerender] Build directory not found at ${buildDir}. Run npm run build first.`);
      process.exit(1);
    }
    server = createStaticServer();
    await new Promise(resolve => server.listen(PORT, resolve));
    baseUrl = `http://localhost:${PORT}`;
    console.log(`[verify-prerender] Local build static server started at ${baseUrl}`);
  } else {
    console.log(`[verify-prerender] Testing against target: ${baseUrl}`);
  }

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  console.log('\n===================================================================================================================');
  console.log('| Route                                 | Raw Words | Ren Words | Precision | Recall    | Status    | Verdict       |');
  console.log('===================================================================================================================');

  let passed = 0;
  let failed = 0;
  const discrepancies = {};

  for (const route of ROUTES) {
    const routeUrl = `${baseUrl}${route}`;
    let rawHtml = '';

    // Get raw HTML from disk if testing local build, otherwise via HTTP
    if (!targetBase) {
      let localFile = path.join(buildDir, route === '/' ? 'index.html' : path.join(route, 'index.html'));
      if (fs.existsSync(localFile)) {
        rawHtml = fs.readFileSync(localFile, 'utf8');
      }
    }

    if (!rawHtml) {
      try {
        const resp = await fetch(routeUrl);
        rawHtml = await resp.text();
      } catch (err) {
        rawHtml = '';
      }
    }

    const rawExtracted = extractRawMain(rawHtml);
    const rawWords = cleanForShingles(rawExtracted.text);
    const rawShingles = computeShingles(rawWords);

    let renderedText = '';
    let renderedH1 = '';

    try {
      await page.goto(routeUrl, { waitUntil: 'networkidle', timeout: 20000 });
      // Open all details tags (e.g. FAQs on contact page) so their innerText is accessible
      await page.evaluate(() => {
        document.querySelectorAll('details').forEach(d => { d.open = true; });
      });

      // Extract main content from rendered DOM
      const renderedData = await page.evaluate(() => {
        const mainEl = document.querySelector('main') || document.querySelector('#root');
        const h1El = document.querySelector('h1');
        return {
          text: mainEl ? mainEl.innerText : '',
          h1: h1El ? h1El.innerText.trim() : ''
        };
      });

      renderedText = renderedData.text;
      renderedH1 = renderedData.h1;
    } catch (err) {
      console.log(`| ${route.padEnd(37)} | ERROR: ${err.message.slice(0, 45).padEnd(45)} | FAIL          |`);
      failed++;
      continue;
    }

    const renWords = cleanForShingles(renderedText);
    const renShingles = computeShingles(renWords);

    // Compute Precision: share of raw shingles present in rendered
    let rawInRenCount = 0;
    const rawMissingFromRen = [];
    for (const s of rawShingles.list) {
      if (renShingles.set.has(s)) {
        rawInRenCount++;
      } else {
        if (rawMissingFromRen.length < 40) rawMissingFromRen.push(s);
      }
    }

    // Compute Recall: share of rendered shingles present in raw
    let renInRawCount = 0;
    const renMissingFromRaw = [];
    for (const s of renShingles.list) {
      if (rawShingles.set.has(s)) {
        renInRawCount++;
      } else {
        if (renMissingFromRaw.length < 40) renMissingFromRaw.push(s);
      }
    }

    const precision = rawShingles.list.length > 0 ? (rawInRenCount / rawShingles.list.length) * 100 : 100.0;
    const recall = renShingles.list.length > 0 ? (renInRawCount / renShingles.list.length) * 100 : 100.0;

    // Route-specific assertions
    let assertionFailures = [];

    // Entity name assertion: "careerpilot" must appear in both on primary hub and trust pages
    const entityRoutes = ['/', '/about', '/contact', '/privacy', '/privacy-policy', '/terms', '/disclaimer', '/cookie-policy', '/copyright', '/guides', '/notes', '/papers'];
    const rawLower = rawExtracted.text.toLowerCase();
    const renLower = renderedText.toLowerCase();
    if (entityRoutes.includes(route)) {
      if (!rawLower.includes('careerpilot')) assertionFailures.push('raw missing CareerPilot');
      if (!renLower.includes('careerpilot')) assertionFailures.push('rendered missing CareerPilot');
    }

    // Official email check on trust pages
    const isTrustPage = ['/privacy-policy', '/privacy', '/terms', '/disclaimer', '/contact', '/copyright', '/cookie-policy'].includes(route);
    if (isTrustPage) {
      if (!rawLower.includes('mantukumar.in18@gmail.com')) assertionFailures.push('raw missing mantukumar.in18@gmail.com');
      if (!renLower.includes('mantukumar.in18@gmail.com')) assertionFailures.push('rendered missing mantukumar.in18@gmail.com');
    }

    // Phone check on contact page
    if (route === '/contact') {
      if (!rawLower.includes('7366832058')) assertionFailures.push('raw missing 7366832058');
      if (!renLower.includes('7366832058')) assertionFailures.push('rendered missing 7366832058');
    }

    // Last-updated date check on privacy and terms
    if (['/privacy-policy', '/privacy', '/terms'].includes(route)) {
      if (!rawLower.includes('october 1, 2026')) assertionFailures.push('raw missing October 1, 2026');
      if (!renLower.includes('october 1, 2026')) assertionFailures.push('rendered missing October 1, 2026');
    }

    // Threshold evaluation: PRECISION >= 98%, RECALL >= 90%
    const precisionPass = precision >= 98.0;
    const recallPass = recall >= 90.0;
    const assertionsPass = assertionFailures.length === 0;

    let verdict = 'PASS';
    let status = 'OK';
    if (!precisionPass || !recallPass || !assertionsPass) {
      verdict = 'FAIL';
      status = !precisionPass ? 'LOW_PREC' : !recallPass ? 'LOW_REC' : 'ASSERT_ERR';
      failed++;
    } else {
      passed++;
    }

    console.log(
      `| ${route.padEnd(37)} | ${String(rawWords.length).padStart(9)} | ${String(renWords.length).padStart(9)} | ${precision.toFixed(1).padStart(8)}% | ${recall.toFixed(1).padStart(8)}% | ${status.padEnd(9)} | ${verdict.padEnd(13)} |`
    );

    if (assertionFailures.length > 0) {
      console.log(`  └─ Assertion errors: ${assertionFailures.join('; ')}`);
    }

    // Collect discrepancy phrases for designated routes
    if (['/', '/privacy-policy', '/terms', '/disclaimer'].includes(route)) {
      discrepancies[route] = {
        rawMissingFromRen,
        renMissingFromRaw
      };
    }
  }

  console.log('===================================================================================================================');
  console.log(`SUMMARY: Total Routes: ${ROUTES.length} | Passed: ${passed} | Failed: ${failed}\n`);

  // Print discrepancies for key pages
  for (const [r, diff] of Object.entries(discrepancies)) {
    console.log(`\n── Discrepancy Sample for ${r} ──`);
    console.log(`Raw phrases missing from rendered (up to 40): ${diff.rawMissingFromRen.length}`);
    if (diff.rawMissingFromRen.length > 0) {
      diff.rawMissingFromRen.slice(0, 15).forEach((p, i) => console.log(`   ${i + 1}. [RAW-ONLY] "${p}"`));
    }
    console.log(`Rendered phrases missing from raw (up to 40): ${diff.renMissingFromRaw.length}`);
    if (diff.renMissingFromRaw.length > 0) {
      diff.renMissingFromRaw.slice(0, 15).forEach((p, i) => console.log(`   ${i + 1}. [REN-ONLY] "${p}"`));
    }
  }

  await browser.close();
  if (server) server.close();

  return { passed, failed, total: ROUTES.length };
}

// Self-test execution to verify guard catches discrepancies
async function runSelfTest() {
  console.log('\n[verify-prerender] Starting GUARD SELF-TEST...');
  const testFile = path.join(buildDir, 'terms/index.html');
  if (!fs.existsSync(testFile)) {
    console.error('[verify-prerender] terms/index.html does not exist for self-test. Run build first.');
    process.exit(1);
  }

  const originalContent = fs.readFileSync(testFile, 'utf8');

  // Inject intentional alteration that breaks recall/precision and assertions
  console.log('[verify-prerender] Injecting intentional defect into terms/index.html...');
  const defectContent = originalContent
    .replaceAll('mantukumar.in18@gmail.com', 'tampered-email@unauthorized-domain.com')
    .replaceAll('October 1, 2026', 'January 1, 1999')
    .replace('Terms of Service', 'Terms of Service - TAMPERED DEFECT')
    .replace('id="root">', 'id="root"><div class="unauthorized-injected-block">This is unauthorized injected content that does not exist in React component and should immediately trigger prerender guard failure across shingles and assertions.</div>');

  fs.writeFileSync(testFile, defectContent, 'utf8');

  let failedAsExpected = false;
  try {
    const result = await runPrerenderAudit();
    if (result.failed > 0) {
      failedAsExpected = true;
      console.log('\n[verify-prerender] SUCCESS: Guard correctly detected defect and flagged failure!');
    } else {
      console.error('\n[verify-prerender] FAILURE: Guard unexpectedly passed despite defect!');
    }
  } catch (e) {
    failedAsExpected = true;
    console.log('\n[verify-prerender] SUCCESS: Guard threw error as expected on defect:', e.message);
  } finally {
    // Restore file
    fs.writeFileSync(testFile, originalContent, 'utf8');
    console.log('[verify-prerender] Restored original terms/index.html cleanly.\n');
  }

  if (!failedAsExpected) {
    console.error('[verify-prerender] Self-test failed: Guard did not catch the alteration.');
    process.exit(1);
  }

  console.log('[verify-prerender] Self-test completed successfully.');
}

// Main CLI dispatch
const isSelfTest = process.argv.includes('--self-test');
const targetArg = process.argv.find(arg => arg && (arg.startsWith('http://') || arg.startsWith('https://')));

if (isSelfTest) {
  runSelfTest()
    .then(() => process.exit(0))
    .catch(err => {
      console.error('[verify-prerender] Self-test error:', err);
      process.exit(1);
    });
} else {
  runPrerenderAudit({ targetBase: targetArg })
    .then(result => {
      if (result.failed > 0) {
        console.error(`[verify-prerender] Guard FAILED: ${result.failed} route(s) failed thresholds.`);
        process.exit(1);
      }
      console.log('[verify-prerender] Guard PASSED: All routes satisfy Precision >= 98% and Recall >= 90%.');
      process.exit(0);
    })
    .catch(err => {
      console.error('[verify-prerender] Fatal execution error:', err);
      process.exit(1);
    });
}
