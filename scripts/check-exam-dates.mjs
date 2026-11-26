#!/usr/bin/env node
/**
 * Check official exam portals for schedule/notice changes across the 10 exam hubs.
 *
 * IMPORTANT:
 * - This script is strictly a change-detection aid for monthly operator review.
 * - It NEVER auto-edits hub source files (examHubData.ts, ExamHubPage.tsx, etc.).
 * - Recommended invocation: `node --use-system-ca scripts/check-exam-dates.mjs`
 *
 * Options:
 *   --update-baseline   Save current normalized fingerprints to docs/seo/exam-dates-baseline.json
 *   --strict            Exit with code 2 if any exam target shows CHANGED or ERROR
 *   --exam=<slug>       Check a single exam slug (e.g., --exam=jee-main)
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const BASELINE_PATH = path.join(REPO_ROOT, 'docs', 'seo', 'exam-dates-baseline.json');

const REQUEST_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
};

const TARGETS = [
  {
    slug: 'jee-main',
    name: 'JEE Main',
    urls: ['https://jeemain.nta.nic.in/', 'https://jeemain.nta.nic.in/public-notices/'],
    mode: 'fetch',
  },
  {
    slug: 'neet-ug',
    name: 'NEET UG',
    urls: ['https://neet.nta.nic.in/', 'https://neet.nta.nic.in/public-notices/'],
    mode: 'fetch',
  },
  {
    slug: 'gate',
    name: 'GATE',
    urls: ['https://gate2027.iitm.ac.in/important_dates', 'https://gate.iitr.ac.in/'],
    mode: 'fetch',
  },
  {
    slug: 'cat',
    name: 'CAT',
    urls: ['https://iimcat.ac.in/'],
    mode: 'playwright-preferred',
  },
  {
    slug: 'upsc-cse',
    name: 'UPSC CSE',
    urls: ['https://www.upsc.gov.in/examination-calendar/', 'https://www.upsc.gov.in/active-examinations/'],
    mode: 'fetch',
  },
  {
    slug: 'jee-advanced',
    name: 'JEE Advanced',
    urls: ['https://jeeadv.ac.in/', 'https://jeeadv.ac.in/eligibility.html'],
    mode: 'fetch',
  },
  {
    slug: 'cuet-ug',
    name: 'CUET UG',
    urls: ['https://cuet.nta.nic.in/'],
    mode: 'fetch',
  },
  {
    slug: 'clat',
    name: 'CLAT',
    urls: ['https://consortiumofnlus.ac.in/clat-2027/'],
    mode: 'playwright-preferred',
  },
  {
    slug: 'bitsat',
    name: 'BITSAT',
    urls: ['https://www.bits-pilani.ac.in/admissions/', 'https://admissions.bits-pilani.ac.in/FD/FD.html'],
    mode: 'fetch',
  },
  {
    slug: 'wbjee',
    name: 'WBJEE',
    urls: ['https://wbjeeb.nic.in/wbjee/', 'https://wbjeeb.nic.in/'],
    mode: 'fetch',
  },
];

const RELEVANT_LINE_RE =
  /\b(jan|january|feb|february|mar|march|apr|april|may|jun|june|jul|july|aug|august|sep|sept|september|oct|october|nov|november|dec|december|2025|2026|2027|2028|registration|application|admit\s*card|hall\s*ticket|exam|test\s*date|result|notice|notification|schedule|bulletin|calendar|extended|revised|corrigendum|tba|tentative)\b/i;

function sha256(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function normalizeHtmlToRelevantSignals(html, pageUrl) {
  // Remove volatile markup (scripts except JSON data, styles, nonces, CSRF tokens)
  const nextDataMatches = [...html.matchAll(/<script[^>]+id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/gi)].map(
    (m) => m[1]
  );

  const cleanedHtml = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');

  const links = [];
  for (const match of cleanedHtml.matchAll(/href\s*=\s*["']([^"']+\.(?:pdf|html?)|[^"']*(?:notice|calendar|bulletin|important|date|schedule|clat|media)[^"']*)["']/gi)) {
    try {
      links.push(new URL(match[1], pageUrl).toString());
    } catch {
      // Ignore malformed relative href
    }
  }
  for (const nd of nextDataMatches) {
    for (const match of nd.matchAll(/https?:\/\/[^"'\s]+\.pdf|\/uploads\/[^"'\s]+\.pdf/gi)) {
      try {
        links.push(new URL(match[0], pageUrl).toString());
      } catch {
        // Ignore
      }
    }
  }

  const plainText = (cleanedHtml + '\n' + nextDataMatches.join('\n'))
    .replace(/<[^>]+>/g, '\n')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line.length >= 6 && RELEVANT_LINE_RE.test(line));

  const uniqueLines = [...new Set(plainText)].sort();
  const uniqueLinks = [...new Set(links)].sort();

  return {
    relevantLineCount: uniqueLines.length,
    linkCount: uniqueLinks.length,
    sampleLines: uniqueLines.slice(0, 8),
    sampleLinks: uniqueLinks.slice(0, 8),
    fingerprint: sha256(JSON.stringify({ lines: uniqueLines, links: uniqueLinks })),
  };
}

function normalizeRenderedTextSignals(visibleText, hrefs) {
  const uniqueLines = [
    ...new Set(
      visibleText
        .split(/\r?\n/)
        .map((line) => line.replace(/\s+/g, ' ').trim())
        .filter((line) => line.length >= 6 && RELEVANT_LINE_RE.test(line))
    ),
  ].sort();
  const uniqueLinks = [...new Set(hrefs.filter((h) => /\.(?:pdf)|notice|release|bulletin|calendar/i.test(h)))].sort();

  return {
    relevantLineCount: uniqueLines.length,
    linkCount: uniqueLinks.length,
    sampleLines: uniqueLines.slice(0, 8),
    sampleLinks: uniqueLinks.slice(0, 8),
    fingerprint: sha256(JSON.stringify({ lines: uniqueLines, links: uniqueLinks })),
  };
}

async function tryLoadPlaywright() {
  const candidates = [
    path.join(REPO_ROOT, 'frontend', 'node_modules', 'playwright', 'index.mjs'),
    path.join(REPO_ROOT, 'node_modules', 'playwright', 'index.mjs'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      try {
        return await import(pathToFileURL(candidate).href);
      } catch {
        // Continue trying
      }
    }
  }
  try {
    return await import('playwright');
  } catch {
    return null;
  }
}

async function fetchWithHttp(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);
  try {
    const res = await fetch(url, {
      headers: REQUEST_HEADERS,
      redirect: 'follow',
      signal: controller.signal,
    });
    const body = await res.text();
    return {
      ok: res.ok,
      status: res.status,
      finalUrl: res.url,
      method: 'fetch',
      signals: normalizeHtmlToRelevantSignals(body, res.url || url),
      error: res.ok ? null : `HTTP ${res.status}`,
    };
  } catch (err) {
    const code = err?.cause?.code || err?.code || '';
    const hint =
      code === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE'
        ? 'TLS chain incomplete under default Node CA; retry with `node --use-system-ca scripts/check-exam-dates.mjs`'
        : '';
    return {
      ok: false,
      status: 0,
      finalUrl: url,
      method: 'fetch',
      signals: null,
      error: [err.message, code, hint].filter(Boolean).join(' | '),
    };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchWithPlaywright(browser, url) {
  const page = await browser.newPage({
    userAgent: REQUEST_HEADERS['User-Agent'],
    viewport: { width: 1280, height: 800 },
  });
  try {
    const res = await page.goto(url, { waitUntil: 'networkidle', timeout: 35000 });
    const status = res ? res.status() : 0;
    const finalUrl = page.url();
    await page.waitForTimeout(1000);
    const extracted = await page.evaluate(() => ({
      text: document.body ? document.body.innerText : '',
      hrefs: Array.from(document.querySelectorAll('a[href]')).map((a) => a.href),
    }));
    const ok = status >= 200 && status < 400;
    return {
      ok,
      status,
      finalUrl,
      method: 'playwright',
      signals: normalizeRenderedTextSignals(extracted.text, extracted.hrefs),
      error: ok ? null : `HTTP ${status}`,
    };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      finalUrl: url,
      method: 'playwright',
      signals: null,
      error: err.message,
    };
  } finally {
    await page.close();
  }
}

async function main() {
  const args = process.argv.slice(2);
  const updateBaseline = args.includes('--update-baseline');
  const strict = args.includes('--strict');
  const examArg = args.find((a) => a.startsWith('--exam='));
  const filterSlug = examArg ? examArg.slice('--exam='.length).trim().toLowerCase() : null;

  const selectedTargets = filterSlug ? TARGETS.filter((t) => t.slug === filterSlug) : TARGETS;
  if (selectedTargets.length === 0) {
    console.error(`Unknown exam slug "${filterSlug}".`);
    process.exit(1);
  }

  let baseline = { checkedAt: null, exams: {} };
  if (fs.existsSync(BASELINE_PATH)) {
    baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8'));
  }

  const needsPlaywright = selectedTargets.some((t) => t.mode === 'playwright-preferred');
  let browser = null;
  if (needsPlaywright) {
    const pw = await tryLoadPlaywright();
    if (pw?.chromium) {
      try {
        browser = await pw.chromium.launch({ headless: true });
      } catch (err) {
        console.warn(`Warning: Chromium launch unavailable (${err.message}); falling back to fetch for SPA portals.`);
      }
    }
  }

  const results = {};
  let hasChanged = false;
  let hasError = false;

  console.log(`Checking official exam portals (${new Date().toISOString()})...\n`);
  console.log('Exam          | Status              | Method     | URL(s)');
  console.log('--------------|---------------------|------------|----------------------------------------------');

  try {
    for (const target of selectedTargets) {
      const urlResults = [];
      for (const url of target.urls) {
        let r;
        if (target.mode === 'playwright-preferred' && browser) {
          r = await fetchWithPlaywright(browser, url);
        } else {
          r = await fetchWithHttp(url);
        }
        urlResults.push({ url, ...r });
      }

      const anyError = urlResults.some((r) => !r.ok);
      const combinedFingerprint = anyError
        ? null
        : sha256(urlResults.map((r) => `${r.url}:${r.signals.fingerprint}`).join('|'));

      const prev = baseline.exams?.[target.slug];
      let reviewStatus;
      if (anyError) {
        reviewStatus = 'FETCH ERROR';
        hasError = true;
      } else if (!prev?.combinedFingerprint) {
        reviewStatus = updateBaseline ? 'BASELINE SAVED' : 'NEW (NO BASELINE)';
      } else if (prev.combinedFingerprint === combinedFingerprint) {
        reviewStatus = 'UNCHANGED';
      } else {
        reviewStatus = 'CHANGED (REVIEW)';
        hasChanged = true;
      }

      const methods = [...new Set(urlResults.map((r) => r.method))].join('+');
      console.log(
        `${target.slug.padEnd(13)} | ${reviewStatus.padEnd(19)} | ${methods.padEnd(10)} | ${target.urls.join(', ')}`
      );

      for (const r of urlResults) {
        if (!r.ok) {
          console.log(`  -> ERROR on ${r.url}: ${r.error}`);
        } else if (reviewStatus === 'CHANGED (REVIEW)') {
          console.log(`  -> CHANGED signal on ${r.url} (HTTP ${r.status}, ${r.signals.relevantLineCount} date/notice lines, ${r.signals.linkCount} relevant links)`);
        }
      }

      results[target.slug] = {
        name: target.name,
        checkedAt: new Date().toISOString(),
        combinedFingerprint,
        urls: urlResults.map((r) => ({
          url: r.url,
          finalUrl: r.finalUrl,
          httpStatus: r.status,
          method: r.method,
          ok: r.ok,
          error: r.error,
          fingerprint: r.signals?.fingerprint ?? null,
          relevantLineCount: r.signals?.relevantLineCount ?? 0,
          linkCount: r.signals?.linkCount ?? 0,
        })),
      };
    }
  } finally {
    if (browser) await browser.close();
  }

  if (updateBaseline) {
    const merged = {
      checkedAt: new Date().toISOString(),
      note: 'Generated by scripts/check-exam-dates.mjs --update-baseline after operator review. Never triggers automatic content edits.',
      exams: { ...(baseline.exams || {}) },
    };
    for (const [slug, data] of Object.entries(results)) {
      if (data.combinedFingerprint) {
        merged.exams[slug] = data;
      }
    }
    fs.writeFileSync(BASELINE_PATH, JSON.stringify(merged, null, 2) + '\n', 'utf8');
    console.log(`\nSaved baseline snapshots to ${path.relative(REPO_ROOT, BASELINE_PATH)}.`);
  }

  if (hasChanged) {
    console.log('\nAction required: one or more official portals changed. Review docs/seo/DATES-REFRESH.md before editing hub content.');
  } else if (!hasError) {
    console.log('\nNo changes detected across verified official portals.');
  }

  if (strict && (hasChanged || hasError)) {
    process.exit(2);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
