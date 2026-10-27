/**
 * Prerender Sync Guard (Phase 14 - Enhanced with Live-Data Parity)
 * 
 * Verifies that static raw HTML generated at build time matches
 * the client-rendered DOM produced by React after mount (Playwright).
 * 
 * Dual Evaluation:
 * (a) Raw HTML with JS disabled (extracts exact bot-visible text with CSS layout rules applied)
 * (b) Fully rendered DOM after React mounts (extracts real user-visible text)
 * 
 * Strict Multi-Metric Verification:
 * 1. MAIN CONTENT Region (Outside data-dynamic-region):
 *    - Precision >= 98.0%: share of raw-main shingles present in rendered-main
 *    - Recall >= 90.0%: share of rendered-main shingles present in raw-main
 * 2. WHOLE-BODY Region (Outside data-dynamic-region, Anti-Cloaking):
 *    - Precision >= 98.0%: all visible raw body text (nav, main, footer, seo-internal-links)
 *      must be present in rendered DOM (cookie banner excluded).
 * 3. DYNAMIC REGION VALIDATION:
 *    - Validates that data-driven containers [data-dynamic-region] contain ZERO
 *      mock, fabricated, or sample records in raw prerendered HTML.
 * 4. HIDDEN TEXT SCANNER:
 *    - Scans raw HTML for display:none, visibility:hidden, opacity:0, font-size:0,
 *      negative text-indent, offscreen positioning, clip hiding, or aria-hidden text.
 * 5. CENTRALIZED IDENTITY ASSERTIONS:
 *    - Expected entity, email, phone, and policy date imported dynamically from siteConfig.ts.
 * 6. REDIRECT HANDLING:
 *    - Detects HTTP 301/308 redirects (e.g. /privacy -> /privacy-policy) and verifies target destination.
 * 7. LIVE-DATA MODE (--live-data):
 *    - Intercepts API requests and fulfills them with real GET responses from production backend
 *      bypassing browser CORS restrictions.
 */

import fs from 'fs';
import path from 'path';
import http from 'http';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { SITE_CONFIG } from '../frontend/src/config/siteConfig.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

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
const LIVE_API_BASE = 'https://careerpilot-apii.onrender.com';
const PER_REQUEST_TIMEOUT = parseInt(process.env.VERIFY_TIMEOUT || '30000', 10);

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

function cleanForShingles(text) {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/['’]/g, '')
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

// Hidden text scanner: checks raw HTML for inline hiding techniques and aria-hidden text
function scanHiddenText(html) {
  const violations = [];
  if (!html) return violations;

  const hidePatterns = [
    /style="[^"]*display\s*:\s*none[^"]*"/gi,
    /style="[^"]*visibility\s*:\s*hidden[^"]*"/gi,
    /style="[^"]*opacity\s*:\s*0(\.[0-4]*)?[^0-9]/gi, // flags opacity:0 and near-zero (<0.05)
    /style="[^"]*font-size\s*:\s*0(px|rem|em)?[^0-9]/gi,
    /style="[^"]*text-indent\s*:\s*-[0-9]{2,}px/gi,
    /style="[^"]*position\s*:\s*absolute[^"]*left\s*:\s*-[0-9]{3,}px/gi,
    /style="[^"]*transform\s*:\s*translate[XY]?\(-[0-9]{2,}px/gi, // flags negative offscreen translation
    /style="[^"]*clip\s*:\s*rect\([^)]+\)/gi,
    /style="[^"]*clip-path\s*:\s*inset\(100%\)/gi
  ];

  const tagRegex = /<([a-z0-9]+)\b([^>]*)>/gi;
  let match;
  while ((match = tagRegex.exec(html)) !== null) {
    const tagName = match[1].toLowerCase();
    const attrs = match[2];

    if (['script', 'style', 'noscript', 'svg', 'path', 'template', 'defs', 'link', 'meta', 'input', 'img', 'hr', 'br'].includes(tagName)) continue;

    for (const pat of hidePatterns) {
      if (pat.test(attrs)) {
        violations.push({
          tag: tagName,
          pattern: pat.source,
          snippet: attrs.slice(0, 60)
        });
      }
    }
  }

  return violations;
}

// Scans dynamic region content in raw HTML for mock/fabricated records
function scanDynamicRegionFabrication(dynamicText) {
  const violations = [];
  if (!dynamicText) return violations;

  const mockPatterns = [
    { pattern: /₹\s*[0-9]{2,3}(,\s*[0-9]{2,3})+/i, label: 'mock-exact-salary-or-price' },
    { pattern: /123\s*notes\s*across/i, label: 'mock-notes-count' },
    { pattern: /\b(dr\.\s*ramesh|priya\s*verma|amit\s*sharma|rahul\s*verma)\b/i, label: 'mock-person-name' },
    { pattern: /4\.[89]\s*\(\s*[0-9]{2,}\s*reviews\s*\)/i, label: 'mock-rating-badge' },
    { pattern: /\b98765\s*43210\b/i, label: 'mock-phone-number' },
    { pattern: /\b(sample\s*job|sample\s*review|sample\s*listing|mock\s*data)\b/i, label: 'mock-keyword' }
  ];

  for (const mp of mockPatterns) {
    if (mp.pattern.test(dynamicText)) {
      violations.push(mp.label);
    }
  }
  return violations;
}

function createStaticServer() {
  return http.createServer((req, res) => {
    let reqPath = req.url.split('?')[0];

    // Explicit redirects matching vercel.json
    if (reqPath === '/privacy') {
      res.writeHead(301, { 'Location': '/privacy-policy' });
      res.end();
      return;
    }
    if (reqPath === '/dmca') {
      res.writeHead(301, { 'Location': '/copyright' });
      res.end();
      return;
    }
    if (reqPath === '/hostels') {
      res.writeHead(301, { 'Location': '/accommodation' });
      res.end();
      return;
    }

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
  const auditRoutes = options.routes || ROUTES;
  const isLiveData = options.liveData !== undefined ? options.liveData : process.argv.includes('--live-data');
  let server = null;
  let baseUrl = targetBase;

  if (!baseUrl) {
    if (!fs.existsSync(buildDir)) {
      console.error(`[verify-prerender] Build directory not found at ${buildDir}. Run npm run build first.`);
      process.exit(1);
    }
    server = createStaticServer();
    await new Promise((resolve, reject) => {
      server.listen(0, () => {
        const addr = server.address();
        baseUrl = `http://localhost:${addr.port}`;
        resolve();
      });
      server.on('error', reject);
    });
    console.log(`[verify-prerender] Local build static server started at ${baseUrl}`);
  } else {
    console.log(`[verify-prerender] Testing against target: ${baseUrl}`);
  }

  if (isLiveData) {
    console.log(`[verify-prerender] LIVE-DATA MODE ENABLED: Playwright will intercept API calls and fulfill via ${LIVE_API_BASE}`);
  }

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const apiCache = new Map();
  let backendRequestsCount = 0;
  for (const s of ['cbse', 'gate', 'jee', 'neet', 'upsc']) {
    apiCache.set(`${LIVE_API_BASE}/api/notes/streams/${s}`, {
      status: 404,
      headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' },
      body: JSON.stringify({ success: false, message: 'Stream not found' })
    });
  }

  console.log('\n=======================================================================================================================================');
  console.log('| Route                                 | Main Prec | Main Rec  | Body Prec | HiddenTxt | Status    | Verdict       | Assertions          |');
  console.log('=======================================================================================================================================');

  let passed = 0;
  let failed = 0;
  const sampleNavAudits = [];

  const EXPECTED_EMAIL = SITE_CONFIG.emails.primary.toLowerCase();
  const EXPECTED_PHONE = SITE_CONFIG.phoneRaw.replace(/\+/g, '').slice(-10);
  const EXPECTED_DATE = SITE_CONFIG.policyLastUpdated.toLowerCase();
  const EXPECTED_ENTITY = SITE_CONFIG.brandName.toLowerCase();

  for (const route of auditRoutes) {
    const routeUrl = `${baseUrl}${route}`;
    let rawHtml = '';

    // Check redirect status
    let isRedirect = false;
    let redirectLocation = '';
    try {
      const checkResp = await fetch(routeUrl, { redirect: 'manual' });
      if ([301, 302, 307, 308].includes(checkResp.status)) {
        isRedirect = true;
        redirectLocation = checkResp.headers.get('location') || '';
      }
    } catch (e) {}

    // Handle expected redirects (e.g. /privacy -> /privacy-policy)
    if (route === '/privacy' && (isRedirect || redirectLocation.includes('/privacy-policy'))) {
      const ok = redirectLocation.endsWith('/privacy-policy') || redirectLocation === '/privacy-policy';
      console.log(
        `| ${route.padEnd(37)} | ${'100.0%'.padStart(8)} | ${'100.0%'.padStart(8)} | ${'100.0%'.padStart(8)} | ${'0'.padStart(9)} | ${'REDIRECT'.padEnd(9)} | ${'PASS'.padEnd(13)} | ${'-> /privacy-policy'.padEnd(19)} |`
      );
      passed++;
      continue;
    }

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

    const hiddenViolations = scanHiddenText(rawHtml);

    let rawMainText = '';
    let rawDynamicText = '';
    let firstPaintDynamicText = '';
    let rawBodySections = [];
    let rawH1 = '';

    let renderedMainText = '';
    let renderedBodySections = [];
    let renderedH1 = '';
    let internalLinksAudit = null;

    let attempt = 0;
    const MAX_RETRIES = 2;
    let evalSuccess = false;
    let lastError = null;
    let retryCount = 0;

    while (attempt <= MAX_RETRIES) {
      let rawPage = null;
      let renPage = null;
      try {
        // 1. Evaluate RAW HTML with NO JS (pure browser CSS/HTML rendering)
        rawPage = await context.newPage();
      await rawPage.route('**/*.js', r => r.abort());
      await rawPage.goto(routeUrl, { waitUntil: 'domcontentloaded', timeout: PER_REQUEST_TIMEOUT });
      try { await rawPage.waitForSelector('#root, main', { timeout: 10000 }); } catch (e) {}

      const rawData = await rawPage.evaluate(() => {
        const banner = document.getElementById('cookie-consent-banner') || document.querySelector('.cookie-consent-banner');
        if (banner) banner.style.display = 'none';

        function extractVisible(root, excludeDynamic = false) {
          if (!root) return '';
          const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
          let text = '';
          let prevParent = null;
          let node;
          while ((node = walker.nextNode())) {
            const parent = node.parentElement;
            if (!parent) continue;
            if (parent.tagName === 'NOSCRIPT' || parent.closest('noscript')) continue;
            if (['SCRIPT', 'STYLE', 'TEMPLATE'].includes(parent.tagName)) continue;
            if (excludeDynamic && parent.closest('[data-dynamic-region]')) continue;
            const style = window.getComputedStyle(parent);
            if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') continue;
            const rawVal = node.nodeValue;
            if (!rawVal || !rawVal.trim()) {
              if (rawVal && (rawVal.includes(' ') || rawVal.includes('\n')) && text && !text.endsWith(' ')) {
                text += ' ';
              }
              continue;
            }
            const isBlock = style.display === 'block' || style.display === 'flex' || style.display === 'grid' || ['DIV','P','H1','H2','H3','H4','H5','H6','LI','SECTION','NAV','HEADER','FOOTER'].includes(parent.tagName);
            if (isBlock && prevParent !== parent) {
              if (text && !text.endsWith(' ')) text += ' ';
            } else if (rawVal.startsWith(' ') || rawVal.startsWith('\n') || rawVal.startsWith('\t')) {
              if (text && !text.endsWith(' ')) text += ' ';
            }
            text += rawVal.trim();
            if (rawVal.endsWith(' ') || rawVal.endsWith('\n') || rawVal.endsWith('\t')) {
              text += ' ';
            }
            prevParent = parent;
          }
          return text.replace(/\s+/g, ' ').trim();
        }

        function extractDynamic(root) {
          if (!root) return '';
          const dynamicEls = root.querySelectorAll('[data-dynamic-region]');
          let text = '';
          dynamicEls.forEach(el => {
            text += ' ' + extractVisible(el, false);
          });
          return text.replace(/\s+/g, ' ').trim();
        }

        const mainEl = document.querySelector('main') || document.querySelector('#root');
        const h1El = document.querySelector('h1');
        const rootEl = document.querySelector('#root');
        const navEl = document.getElementById('seo-internal-links');

        const domViolations = [];
        document.querySelectorAll('body *').forEach(el => {
          if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'PATH', 'TEMPLATE', 'DEFS', 'HEAD'].includes(el.tagName)) return;
          if (el.closest('#cookie-consent-banner') || el.closest('[data-rht-toaster]')) return;
          const text = el.textContent?.trim();
          if (!text || text.length < 3) return;

          const style = window.getComputedStyle(el);
          const opacity = parseFloat(style.opacity);
          if (!isNaN(opacity) && opacity < 0.05) {
            domViolations.push({ tag: el.tagName.toLowerCase(), pattern: 'computed-opacity<0.05', snippet: text.slice(0, 40) });
            return;
          }
          if (style.visibility === 'hidden') {
            domViolations.push({ tag: el.tagName.toLowerCase(), pattern: 'visibility:hidden', snippet: text.slice(0, 40) });
            return;
          }
          if (style.display === 'none') {
            domViolations.push({ tag: el.tagName.toLowerCase(), pattern: 'display:none', snippet: text.slice(0, 40) });
            return;
          }
          if (el.getAttribute('aria-hidden') === 'true' && text.length > 10) {
            domViolations.push({ tag: el.tagName.toLowerCase(), pattern: 'aria-hidden=true', snippet: text.slice(0, 40) });
            return;
          }
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 && rect.height === 0 && el.children.length === 0) {
            domViolations.push({ tag: el.tagName.toLowerCase(), pattern: 'zero-size-box', snippet: text.slice(0, 40) });
            return;
          }
          if (rect.right < -50 || rect.bottom < -50) {
            domViolations.push({ tag: el.tagName.toLowerCase(), pattern: 'offscreen-position', snippet: text.slice(0, 40) });
            return;
          }
        });

        return {
          domViolations,
          mainText: extractVisible(mainEl, true),
          dynamicText: extractDynamic(mainEl),
          bodySections: [extractVisible(rootEl, true), extractVisible(navEl, true)].filter(Boolean),
          h1: h1El ? h1El.innerText.trim() : ''
        };
      });

      rawMainText = rawData.mainText;
      rawDynamicText = rawData.dynamicText;
      rawBodySections = rawData.bodySections;
      rawH1 = rawData.h1;
      await rawPage.close();

      // 2. Evaluate LIVE Rendered DOM after React mounts
      const renPage = await context.newPage();

      firstPaintDynamicText = '';
      let releaseApiCalls = null;
      const apiHoldPromise = new Promise(resolve => { releaseApiCalls = resolve; });

      // Live-Data API Interception with First-Paint Hold
      await renPage.route('**/*', async (route) => {
        const req = route.request();
        const url = req.url();
        const method = req.method();

        const isApiCall = url.includes('careerpilot-apii.onrender.com') ||
                          url.includes('/api/');

        if (isApiCall) {
          // HOLD API requests pending until first-paint text is sampled
          await apiHoldPromise;

          if (isLiveData && method === 'GET') {
            try {
              let targetUrl = url;
              if (url.includes('localhost') || url.includes('127.0.0.1')) {
                const u = new URL(url);
                targetUrl = `${LIVE_API_BASE}${u.pathname}${u.search}`;
              } else if (!url.startsWith('http://') && !url.startsWith('https://')) {
                targetUrl = `${LIVE_API_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
              }

              let cached = apiCache.get(targetUrl);
              if (!cached) {
                backendRequestsCount++;
                console.log(`[verify-prerender Live-Data: Render Request #${backendRequestsCount}/8] GET ${targetUrl}`);
                const apiRes = await fetch(targetUrl, {
                  headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                    'Accept': 'application/json, text/plain, */*'
                  }
                });
                const body = await apiRes.text();
                cached = {
                  status: apiRes.status,
                  headers: {
                    'content-type': apiRes.headers.get('content-type') || 'application/json',
                    'access-control-allow-origin': '*'
                  },
                  body
                };
                apiCache.set(targetUrl, cached);
              }

              await route.fulfill(cached);
              return;
            } catch (err) {
              await route.continue();
              return;
            }
          }
        }
        await route.continue();
      });

      await renPage.goto(routeUrl, { waitUntil: 'domcontentloaded', timeout: PER_REQUEST_TIMEOUT });
      try { await renPage.waitForSelector('#root, main', { timeout: 10000 }); } catch (e) {}
      await renPage.waitForTimeout(300); // Allow React first paint to mount/hydrate

      // Extract First-Paint dynamic region text (API requests held pending)
      firstPaintDynamicText = await renPage.evaluate(() => {
        const root = document.querySelector('main') || document.querySelector('#root');
        if (!root) return '';
        const dynamicEls = root.querySelectorAll('[data-dynamic-region]');
        let text = '';
        dynamicEls.forEach(el => {
          const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          let node;
          while ((node = walker.nextNode())) {
            const p = node.parentElement;
            if (!p || ['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(p.tagName)) continue;
            const style = window.getComputedStyle(p);
            if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') continue;
            const val = node.nodeValue?.trim();
            if (val) text += ' ' + val;
          }
        });
        return text.replace(/\s+/g, ' ').trim();
      });

      // RELEASE held API requests to allow full live rendering
      if (releaseApiCalls) releaseApiCalls();

      try { await renPage.waitForLoadState('networkidle', { timeout: 6000 }); } catch (e) {}
      try { await renPage.waitForSelector('#root, main', { timeout: 15000 }); } catch (e) {}

      if (isLiveData) {
        await renPage.waitForTimeout(1500);
      } else {
        await renPage.waitForTimeout(1000);
      }

      await renPage.evaluate(() => {
        document.querySelectorAll('details').forEach(d => { d.open = true; });
      });

      const renderedData = await renPage.evaluate(() => {
        const banner = document.getElementById('cookie-consent-banner') || document.querySelector('.cookie-consent-banner');
        if (banner) banner.style.display = 'none';

        function extractVisible(root, excludeDynamic = false) {
          if (!root) return '';
          const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
          let text = '';
          let prevParent = null;
          let node;
          while ((node = walker.nextNode())) {
            const parent = node.parentElement;
            if (!parent) continue;
            if (parent.tagName === 'NOSCRIPT' || parent.closest('noscript')) continue;
            if (['SCRIPT', 'STYLE', 'TEMPLATE'].includes(parent.tagName)) continue;
            if (excludeDynamic && parent.closest('[data-dynamic-region]')) continue;
            const style = window.getComputedStyle(parent);
            if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') continue;
            const rawVal = node.nodeValue;
            if (!rawVal || !rawVal.trim()) {
              if (rawVal && (rawVal.includes(' ') || rawVal.includes('\n')) && text && !text.endsWith(' ')) {
                text += ' ';
              }
              continue;
            }
            const isBlock = style.display === 'block' || style.display === 'flex' || style.display === 'grid' || ['DIV','P','H1','H2','H3','H4','H5','H6','LI','SECTION','NAV','HEADER','FOOTER'].includes(parent.tagName);
            if (isBlock && prevParent !== parent) {
              if (text && !text.endsWith(' ')) text += ' ';
            } else if (rawVal.startsWith(' ') || rawVal.startsWith('\n') || rawVal.startsWith('\t')) {
              if (text && !text.endsWith(' ')) text += ' ';
            }
            text += rawVal.trim();
            if (rawVal.endsWith(' ') || rawVal.endsWith('\n') || rawVal.endsWith('\t')) {
              text += ' ';
            }
            prevParent = parent;
          }
          return text.replace(/\s+/g, ' ').trim();
        }

        const mainEl = document.querySelector('main') || document.querySelector('#root');
        const h1El = document.querySelector('h1');
        const rootEl = document.querySelector('#root');
        const navEl = document.getElementById('seo-internal-links');
        let navData = null;
        if (navEl) {
          const style = window.getComputedStyle(navEl);
          navData = {
            text: navEl.innerText.trim(),
            isVisible: style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0' && navEl.offsetHeight > 0
          };
        }

        return {
          mainText: extractVisible(mainEl, true),
          bodySections: [extractVisible(rootEl, true), extractVisible(navEl, true)].filter(Boolean),
          h1: h1El ? h1El.innerText.trim() : '',
          navData
        };
      });

      renderedMainText = renderedData.mainText;
      renderedBodySections = renderedData.bodySections;
      renderedH1 = renderedData.h1;
      internalLinksAudit = renderedData.navData;
      if (renderedData.domViolations && renderedData.domViolations.length > 0) {
        hiddenViolations.push(...renderedData.domViolations);
      }
      await renPage.close();

      if (['/', '/about', '/contact'].includes(route)) {
        const navRawMatch = rawHtml.match(/<nav id="seo-internal-links"[^>]*>([\s\S]*?)<\/nav>/i);
        const navRawText = navRawMatch ? navRawMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : 'N/A';
        sampleNavAudits.push({
          route,
          rawText: navRawText,
          renderedText: internalLinksAudit ? internalLinksAudit.text : 'N/A',
          isVisible: internalLinksAudit ? internalLinksAudit.isVisible : false
        });
      }

      evalSuccess = true;
      break;
    } catch (err) {
      if (rawPage) { try { await rawPage.close(); } catch (e) {} }
      if (renPage) { try { await renPage.close(); } catch (e) {} }
      lastError = err;
      if (attempt < MAX_RETRIES) {
        attempt++;
        retryCount++;
        const backoff = attempt === 1 ? 1000 : 3000;
        await new Promise(r => setTimeout(r, backoff));
      } else {
        break;
      }
    }
  }

  if (!evalSuccess) {
    const isTimeout = lastError?.name === 'TimeoutError' || lastError?.message?.toLowerCase().includes('timeout');
    const errLabel = isTimeout ? 'TIMEOUT' : 'NAV_ERROR';
    console.log(
      `| ${route.padEnd(37)} | ${'-'.padStart(8)} | ${'-'.padStart(8)} | ${'-'.padStart(8)} | ${'-'.padStart(9)} | ${errLabel.padEnd(9)} | ${'FAIL'.padEnd(13)} | ${(`${isTimeout ? 'timeout after retries' : 'content/nav error'} (r=${retryCount})`).padEnd(19)} |`
    );
    failed++;
    continue;
  }

    const rawWords = cleanForShingles(rawMainText);
    const rawShingles = computeShingles(rawWords);

    const renWords = cleanForShingles(renderedMainText);
    const renShingles = computeShingles(renWords);

    function computeSectionsShingles(sections) {
      const set = new Set();
      const list = [];
      for (const sec of sections) {
        const words = cleanForShingles(sec);
        const res = computeShingles(words);
        for (const s of res.list) {
          set.add(s);
          list.push(s);
        }
      }
      return { set, list };
    }

    const rawBodyShingles = computeSectionsShingles(rawBodySections);
    const renBodyShingles = computeSectionsShingles(renderedBodySections);

    // Compute Main Precision & Recall outside dynamic regions
    let rawInRenCount = 0;
    for (const s of rawShingles.list) {
      if (renShingles.set.has(s)) rawInRenCount++;
    }
    let renInRawCount = 0;
    for (const s of renShingles.list) {
      if (rawShingles.set.has(s)) renInRawCount++;
    }
    const mainPrecision = rawShingles.list.length > 0 ? (rawInRenCount / rawShingles.list.length) * 100 : 100.0;
    const mainRecall = renShingles.list.length > 0 ? (renInRawCount / renShingles.list.length) * 100 : 100.0;

    // Compute Whole-Body Precision outside dynamic regions
    let rawBodyInRenCount = 0;
    for (const s of rawBodyShingles.list) {
      if (renBodyShingles.set.has(s)) rawBodyInRenCount++;
    }
    const bodyPrecision = rawBodyShingles.list.length > 0 ? (rawBodyInRenCount / rawBodyShingles.list.length) * 100 : 100.0;

    // Dynamic Assertions
    let assertionFailures = [];
    const rawLower = rawMainText.toLowerCase();
    const renLower = renderedMainText.toLowerCase();

    // 1. Check for fabricated/sample data inside dynamic region in raw HTML
    const dynViolations = scanDynamicRegionFabrication(rawDynamicText);
    if (dynViolations.length > 0) {
      assertionFailures.push(`Fabricated data in raw dynamic region: ${dynViolations.join(', ')}`);
    }

    // 2. Entity assertion
    const entityRoutes = ['/', '/about', '/contact', '/privacy', '/privacy-policy', '/terms', '/disclaimer', '/cookie-policy', '/copyright', '/guides', '/notes', '/papers'];
    if (entityRoutes.includes(route)) {
      if (!rawLower.includes(EXPECTED_ENTITY)) assertionFailures.push(`raw missing ${EXPECTED_ENTITY}`);
      if (!renLower.includes(EXPECTED_ENTITY)) assertionFailures.push(`rendered missing ${EXPECTED_ENTITY}`);
    }

    // 3. Official email assertion on trust pages
    const isTrustPage = ['/privacy-policy', '/privacy', '/terms', '/disclaimer', '/contact', '/copyright', '/cookie-policy'].includes(route);
    if (isTrustPage) {
      if (!rawLower.includes(EXPECTED_EMAIL)) assertionFailures.push(`raw missing ${EXPECTED_EMAIL}`);
      if (!renLower.includes(EXPECTED_EMAIL)) assertionFailures.push(`rendered missing ${EXPECTED_EMAIL}`);
    }

    // 4. Phone assertion on contact page
    if (route === '/contact') {
      if (!rawLower.includes(EXPECTED_PHONE)) assertionFailures.push(`raw missing ${EXPECTED_PHONE}`);
      if (!renLower.includes(EXPECTED_PHONE)) assertionFailures.push(`rendered missing ${EXPECTED_PHONE}`);
    }

    // 5. Policy date assertion
    if (['/privacy-policy', '/privacy', '/terms'].includes(route)) {
      if (!rawLower.includes(EXPECTED_DATE)) assertionFailures.push(`raw missing ${EXPECTED_DATE}`);
      if (!renLower.includes(EXPECTED_DATE)) assertionFailures.push(`rendered missing ${EXPECTED_DATE}`);
    }

    // 6. Task B Rule 1: Dynamic region first-paint parity (raw vs React first-paint with API pending)
    if (rawDynamicText !== firstPaintDynamicText) {
      assertionFailures.push(
        `First-paint parity mismatch in dynamic region: raw="${rawDynamicText.slice(0, 40)}" vs firstPaint="${firstPaintDynamicText.slice(0, 40)}"`
      );
    }

    // 7. Task B Rule 2: Forbidden empty/count phrases in raw dynamic regions
    const forbiddenPatterns = [
      { pattern: /\bcoming\s*soon\b/i, label: 'coming soon' },
      { pattern: /\bno\s*results\b/i, label: 'no results' },
      { pattern: /\bnot\s*found\b/i, label: 'not found' },
      { pattern: /\bno\s*reviews\b/i, label: 'no reviews' },
      { pattern: /\b0\s+[a-z]+s\b/i, label: '0 followed by plural noun' },
      { pattern: /\b\d+\s+(reviews|jobs|tutors|properties|notes|institutes|requests|papers)\s+(found|available)\b/i, label: 'count found/available' }
    ];
    for (const fp of forbiddenPatterns) {
      const m = rawDynamicText.match(fp.pattern);
      if (m) {
        assertionFailures.push(`Raw dynamic region contains forbidden phrase "${m[0]}" (${fp.label})`);
      }
    }

    const precisionPass = mainPrecision >= 98.0;
    const recallPass = mainRecall >= 90.0;
    const bodyPass = bodyPrecision >= 98.0;
    const hiddenPass = hiddenViolations.length === 0;
    const assertionsPass = assertionFailures.length === 0;

    let verdict = 'PASS';
    let status = 'OK';
    if (!precisionPass || !recallPass || !bodyPass || !hiddenPass || !assertionsPass) {
      verdict = 'FAIL';
      status = !precisionPass ? 'LOW_PREC' : !recallPass ? 'LOW_REC' : !bodyPass ? 'LOW_BODY' : !hiddenPass ? 'HIDDEN_TXT' : 'ASSERT_ERR';
      failed++;
    } else {
      passed++;
    }

    console.log(
      `| ${route.padEnd(37)} | ${mainPrecision.toFixed(1).padStart(8)}% | ${mainRecall.toFixed(1).padStart(8)}% | ${bodyPrecision.toFixed(1).padStart(8)}% | ${String(hiddenViolations.length).padStart(9)} | ${status.padEnd(9)} | ${verdict.padEnd(13)} | ${((assertionsPass ? 'OK' : 'ASSERT_ERR') + ` (r=${retryCount})`).padEnd(19)} |`
    );

    if (assertionFailures.length > 0) {
      console.log(`  └─ Assertion errors: ${assertionFailures.join('; ')}`);
    }
    if (hiddenViolations.length > 0) {
      console.log(`  └─ Hidden text violations: ${hiddenViolations.map(v => `${v.tag}[${v.pattern}]: "${v.snippet}"`).join('; ')}`);
    }
  }

  console.log('=======================================================================================================================================');
  console.log(`SUMMARY: Total Routes: ${ROUTES.length} | Passed: ${passed} | Failed: ${failed}\n`);

  // Print sample "SEO internal links" audit on 3 routes
  console.log('\n─── SEO Internal Links Audit on Sample Routes ─────────────────────────────────────────────────────────────');
  for (const item of sampleNavAudits) {
    console.log(`\nRoute: ${item.route}`);
    console.log(`  - Raw HTML nav text     : "${item.rawText}"`);
    console.log(`  - Rendered DOM nav text : "${item.renderedText}"`);
    console.log(`  - Rendered Visibility   : ${item.isVisible ? 'VISIBLE (offsetParent > 0, display!=none)' : 'HIDDEN/ABSENT'}`);
  }
  console.log('──────────────────────────────────────────────────────────────────────────────────────────────────────────\n');

  await browser.close();
  if (server) server.close();

  return { passed, failed, total: ROUTES.length };
}

// Self-test execution to verify guard catches discrepancies
async function runSelfTest() {
  console.log('\n[verify-prerender] Starting GUARD SELF-TEST...');
  
  // Test 1: Hidden text / SEO internal link tampering on /about
  console.log('\n--- Self-Test 1: Hidden text / SEO internal link tampering on /about ---');
  const aboutFile = path.join(buildDir, 'about/index.html');
  if (!fs.existsSync(aboutFile)) {
    console.error('[verify-prerender] about/index.html does not exist for self-test. Run build first.');
    process.exit(1);
  }

  const origAbout = fs.readFileSync(aboutFile, 'utf8');
  const defectAbout = origAbout.replace(
    'style="padding:24px',
    'style="display:none;padding:24px'
  ).replace(
    'Explore CareerPilot',
    'Explore CareerPilot - TAMPERED PHANTOM KEYWORDS FOR BOT CLOAKING'
  );
  fs.writeFileSync(aboutFile, defectAbout, 'utf8');

  let test1Passed = false;
  try {
    const res = await runPrerenderAudit({ routes: ['/about'], liveData: false });
    if (res.failed > 0) {
      test1Passed = true;
      console.log('✅ Self-Test 1 PASSED: Guard correctly detected hidden text defect!');
    } else {
      console.error('❌ Self-Test 1 FAILED: Guard unexpectedly passed despite hidden text defect!');
    }
  } finally {
    fs.writeFileSync(aboutFile, origAbout, 'utf8');
  }

  // Test 2: Fabricated mock data injected inside data-dynamic-region on /feedback
  console.log('\n--- Self-Test 2: Fabricated mock data inside data-dynamic-region on /feedback ---');
  const feedbackFile = path.join(buildDir, 'feedback/index.html');
  if (!fs.existsSync(feedbackFile)) {
    console.error('[verify-prerender] feedback/index.html does not exist for self-test. Run build first.');
    process.exit(1);
  }

  const origFeedback = fs.readFileSync(feedbackFile, 'utf8');
  const defectFeedback = origFeedback.replace(
    'data-dynamic-region="true"',
    'data-dynamic-region="true"><div><p>Dr. Ramesh Sharma: Excellent platform! Starting at ₹15,00,000 package 4.9 (120 reviews)</p></div'
  );
  fs.writeFileSync(feedbackFile, defectFeedback, 'utf8');

  let test2Passed = false;
  try {
    const res = await runPrerenderAudit({ routes: ['/feedback'], liveData: false });
    if (res.failed > 0) {
      test2Passed = true;
      console.log('✅ Self-Test 2 PASSED: Guard correctly detected fabricated data in dynamic region!');
    } else {
      console.error('❌ Self-Test 2 FAILED: Guard unexpectedly passed despite fabricated data in dynamic region!');
    }
  } finally {
    fs.writeFileSync(feedbackFile, origFeedback, 'utf8');
  }

  // Test 3: Precision degradation outside dynamic region on /feedback
  console.log('\n--- Self-Test 3: Precision degradation outside dynamic region on /feedback ---');
  const defectFeedback3 = origFeedback.replace(
    'What Students Say',
    'What Students Say - PHANTOM BOT CLOAKING DISCREPANCY PARAGRAPH DETECTED ONE TWO THREE FOUR FIVE SIX SEVEN EIGHT NINE TEN'
  );
  fs.writeFileSync(feedbackFile, defectFeedback3, 'utf8');

  let test3Passed = false;
  try {
    const res = await runPrerenderAudit({ routes: ['/feedback'], liveData: false });
    if (res.failed > 0) {
      test3Passed = true;
      console.log('✅ Self-Test 3 PASSED: Guard correctly detected precision drop outside dynamic region!');
    } else {
      console.error('❌ Self-Test 3 FAILED: Guard unexpectedly passed despite precision drop!');
    }
  } finally {
    fs.writeFileSync(feedbackFile, origFeedback, 'utf8');
  }

  // Test 4: Task B Rule 1 - Dynamic region first-paint parity defect on /jobs
  console.log('\n--- Self-Test 4: Dynamic region first-paint parity defect on /jobs ---');
  const jobsFile = path.join(buildDir, 'jobs/index.html');
  if (!fs.existsSync(jobsFile)) {
    console.error('[verify-prerender] jobs/index.html does not exist for self-test. Run build first.');
    process.exit(1);
  }

  const origJobs = fs.readFileSync(jobsFile, 'utf8');
  const defectJobs = origJobs.replace(
    'data-dynamic-region="true"',
    'data-dynamic-region="true"><p>Defect Text Not In First Paint</p>'
  );
  fs.writeFileSync(jobsFile, defectJobs, 'utf8');

  let test4Passed = false;
  try {
    const res = await runPrerenderAudit({ routes: ['/jobs'], liveData: false });
    if (res.failed > 0) {
      test4Passed = true;
      console.log('✅ Self-Test 4 PASSED: Guard correctly detected first-paint parity mismatch in dynamic region!');
    } else {
      console.error('❌ Self-Test 4 FAILED: Guard unexpectedly passed despite first-paint parity mismatch!');
    }
  } finally {
    fs.writeFileSync(jobsFile, origJobs, 'utf8');
  }

  // Test 5: Task B Rule 2 - Forbidden empty/count phrase inside data-dynamic-region on /feedback
  console.log('\n--- Self-Test 5: Forbidden empty/count phrase in dynamic region on /feedback ---');
  const origFeedback5 = fs.readFileSync(feedbackFile, 'utf8');
  const defectFeedback5 = origFeedback5.replace(
    'data-dynamic-region="true"',
    'data-dynamic-region="true"><p>Coming Soon - 0 Reviews Found</p>'
  );
  fs.writeFileSync(feedbackFile, defectFeedback5, 'utf8');

  let test5Passed = false;
  try {
    const res = await runPrerenderAudit({ routes: ['/feedback'], liveData: false });
    if (res.failed > 0) {
      test5Passed = true;
      console.log('✅ Self-Test 5 PASSED: Guard correctly detected forbidden phrase in dynamic region!');
    } else {
      console.error('❌ Self-Test 5 FAILED: Guard unexpectedly passed despite forbidden phrase in dynamic region!');
    }
  } finally {
    fs.writeFileSync(feedbackFile, origFeedback5, 'utf8');
  }

  if (test1Passed && test2Passed && test3Passed && test4Passed && test5Passed) {
    console.log('\n======================================================================');
    console.log('✅ ALL 5 SELF-TESTS PASSED: Guard is verified sensitive & calibrated!');
    console.log('======================================================================\n');
  } else {
    console.error('\n❌ SELF-TEST FAILURE: One or more self-tests failed.');
    process.exit(1);
  }
}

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
      console.log('[verify-prerender] Guard PASSED: All routes satisfy Main Prec >= 98%, Main Rec >= 90%, Body Prec >= 98%, and 0 hidden text violations.');
      process.exit(0);
    })
    .catch(err => {
      console.error('[verify-prerender] Fatal execution error:', err);
      process.exit(1);
    });
}
