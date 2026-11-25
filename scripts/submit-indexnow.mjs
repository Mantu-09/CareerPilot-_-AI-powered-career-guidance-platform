#!/usr/bin/env node
/**
 * IndexNow Submission Script for CareerPilot
 * Fetches live sitemap.xml (plus any child sitemaps), verifies every candidate URL
 * live via HTTP (status 200, no noindex, canonical === self), and submits only verified URLs.
 *
 * Usage:
 *   node scripts/submit-indexnow.mjs --dry-run
 *   node scripts/submit-indexnow.mjs --all --dry-run
 *   node scripts/submit-indexnow.mjs --all --dry-run --base-url http://127.0.0.1:4173
 *   node scripts/submit-indexnow.mjs --since-ref HEAD~1 --dry-run
 *   node scripts/submit-indexnow.mjs --urls /,/exams/jee-main --dry-run
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'frontend', 'public');

const INDEXNOW_HOST = 'careerpilot.software';
const PRODUCTION_ORIGIN = `https://${INDEXNOW_HOST}`;
const KEY_FILENAME = 'e7b9a528c41f4a98b1e2d7c0f3a65b8e.txt';
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
const FETCH_CONCURRENCY = 8;

function parseArgs(argv) {
  const opts = {
    dryRun: false,
    all: false,
    sinceRef: null,
    explicitUrls: [],
    baseUrl: process.env.INDEXNOW_BASE_URL || PRODUCTION_ORIGIN,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--all') opts.all = true;
    else if (a === '--since-ref' && argv[i + 1]) opts.sinceRef = argv[++i];
    else if (a === '--base-url' && argv[i + 1]) opts.baseUrl = argv[++i];
    else if (a === '--urls' && argv[i + 1]) {
      opts.explicitUrls = argv[++i].split(',').map((s) => s.trim()).filter(Boolean);
    }
  }
  opts.baseUrl = opts.baseUrl.replace(/\/+$/, '');
  return opts;
}

function normalizeUrlForCompare(rawUrl) {
  const u = new URL(rawUrl, PRODUCTION_ORIGIN);
  const cleanPath = u.pathname === '/' ? '/' : u.pathname.replace(/\/+$/, '');
  return `${u.origin.toLowerCase()}${cleanPath}`;
}

function mapToBaseUrl(loc, baseUrl) {
  if (baseUrl === PRODUCTION_ORIGIN) return loc;
  if (loc.startsWith(PRODUCTION_ORIGIN)) {
    return `${baseUrl}${loc.slice(PRODUCTION_ORIGIN.length)}`;
  }
  const u = new URL(loc);
  return `${baseUrl}${u.pathname}${u.search}`;
}

function extractAttrValue(tag, attrName) {
  const re = new RegExp(`\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i');
  const m = tag.match(re);
  return m ? (m[1] ?? m[2] ?? '').trim() : '';
}

function checkNoNoindexInMeta(html) {
  const metaTags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of metaTags) {
    const name = extractAttrValue(tag, 'name').toLowerCase();
    if (name === 'robots' || name === 'googlebot') {
      const content = extractAttrValue(tag, 'content');
      if (/\bnoindex\b/i.test(content)) {
        return content;
      }
    }
  }
  return null;
}

function extractCanonicalHref(html) {
  const linkTags = html.match(/<link\b[^>]*>/gi) || [];
  for (const tag of linkTags) {
    const rel = extractAttrValue(tag, 'rel').toLowerCase().split(/\s+/);
    if (rel.includes('canonical')) {
      return extractAttrValue(tag, 'href');
    }
  }
  return '';
}

async function fetchAndVerifyKey(baseUrl) {
  const pubKeyPath = path.join(PUBLIC_DIR, KEY_FILENAME);
  const localKey = fs.existsSync(pubKeyPath) ? fs.readFileSync(pubKeyPath, 'utf8').trim() : null;

  const keyUrl = `${baseUrl}/${KEY_FILENAME}`;
  const res = await fetch(keyUrl, { redirect: 'manual', cache: 'no-store' });
  if (res.status !== 200) {
    throw new Error(`Live IndexNow key file returned HTTP ${res.status} at ${keyUrl}`);
  }
  const liveKey = (await res.text()).trim();
  if (!liveKey) {
    throw new Error(`Live IndexNow key file is empty at ${keyUrl}`);
  }
  if (localKey && liveKey !== localKey) {
    throw new Error(`IndexNow key mismatch between ${pubKeyPath} and ${keyUrl}`);
  }
  return liveKey;
}

function parseSitemapUrls(xmlText) {
  const entries = new Map();
  const blockRe = /<url>\s*([\s\S]*?)\s*<\/url>/gi;
  for (const b of xmlText.matchAll(blockRe)) {
    const inner = b[1];
    const locMatch = inner.match(/<loc>\s*([^<\s]+)\s*<\/loc>/i);
    if (!locMatch) continue;
    const modMatch = inner.match(/<lastmod>\s*([^<\s]+)\s*<\/lastmod>/i);
    entries.set(locMatch[1].trim(), modMatch ? modMatch[1].trim() : '');
  }
  return entries;
}

function parseSitemapIndexChildren(xmlText) {
  const children = [];
  const blockRe = /<sitemap>\s*([\s\S]*?)\s*<\/sitemap>/gi;
  for (const b of xmlText.matchAll(blockRe)) {
    const locMatch = b[1].match(/<loc>\s*([^<\s]+)\s*<\/loc>/i);
    if (locMatch) children.push(locMatch[1].trim());
  }
  return children;
}

async function fetchLiveSitemapEntries(baseUrl) {
  const entries = new Map();
  const visitedSitemaps = new Set();
  const queue = [`${baseUrl}/sitemap.xml`];
  let fetchedSitemapsCount = 0;

  while (queue.length > 0) {
    const sitemapUrl = queue.shift();
    if (visitedSitemaps.has(sitemapUrl)) continue;
    visitedSitemaps.add(sitemapUrl);

    const res = await fetch(sitemapUrl, { redirect: 'manual', cache: 'no-store' });
    if (res.status !== 200) {
      throw new Error(`Failed to fetch sitemap ${sitemapUrl}: HTTP ${res.status}`);
    }
    const xmlText = await res.text();
    fetchedSitemapsCount += 1;

    for (const childLoc of parseSitemapIndexChildren(xmlText)) {
      queue.push(mapToBaseUrl(childLoc, baseUrl));
    }
    for (const [loc, lastmod] of parseSitemapUrls(xmlText)) {
      entries.set(loc, lastmod);
    }
  }

  return { entries, fetchedSitemapsCount };
}

async function verifyCandidateLive(loc, baseUrl) {
  const fetchUrl = mapToBaseUrl(loc, baseUrl);
  const res = await fetch(fetchUrl, { redirect: 'manual', cache: 'no-store' });
  if (res.status !== 200) {
    throw new Error(`Candidate URL returned HTTP ${res.status} (expected 200): ${fetchUrl}`);
  }

  const xRobots = (res.headers.get('x-robots-tag') || '').trim();
  const isVercelPreviewHost =
    baseUrl !== PRODUCTION_ORIGIN && /\.vercel\.app$/i.test(new URL(baseUrl).hostname);
  if (/\bnoindex\b/i.test(xRobots) && !isVercelPreviewHost) {
    throw new Error(`Blocked X-Robots-Tag "${xRobots}" on ${fetchUrl}`);
  }

  const html = await res.text();
  const metaNoindex = checkNoNoindexInMeta(html);
  if (metaNoindex) {
    throw new Error(`Blocked <meta name="robots" content="${metaNoindex}"> on ${fetchUrl}`);
  }

  const canonical = extractCanonicalHref(html);
  if (!canonical) {
    throw new Error(`Missing <link rel="canonical"> on ${fetchUrl}`);
  }
  const normalizedCanonical = normalizeUrlForCompare(canonical);
  const normalizedSelf = normalizeUrlForCompare(loc);
  if (normalizedCanonical !== normalizedSelf) {
    throw new Error(
      `Canonical mismatch on ${fetchUrl}: got "${normalizedCanonical}", expected "${normalizedSelf}"`
    );
  }

  return {
    loc,
    fetchUrl,
    status: res.status,
    xRobotsTag: xRobots || 'none',
    canonical,
  };
}

async function verifyAllCandidatesLive(locs, baseUrl) {
  const results = new Array(locs.length);
  let cursor = 0;

  async function worker() {
    while (true) {
      const idx = cursor++;
      if (idx >= locs.length) return;
      results[idx] = await verifyCandidateLive(locs[idx], baseUrl);
    }
  }

  const workers = Array.from({ length: Math.min(FETCH_CONCURRENCY, Math.max(1, locs.length)) }, worker);
  await Promise.all(workers);
  return results;
}

function loadRefSitemapEntries(gitRef) {
  try {
    const content = execFileSync('git', ['show', `${gitRef}:frontend/public/sitemap.xml`], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return parseSitemapUrls(content);
  } catch {
    return new Map();
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const key = await fetchAndVerifyKey(opts.baseUrl);
  const keyLocation = `${PRODUCTION_ORIGIN}/${KEY_FILENAME}`;

  const { entries: sitemapEntries, fetchedSitemapsCount } = await fetchLiveSitemapEntries(opts.baseUrl);
  if (sitemapEntries.size === 0) {
    throw new Error(`Zero URLs parsed from live sitemap at ${opts.baseUrl}/sitemap.xml`);
  }

  let candidateUrls = [];
  let mode = 'all';

  if (opts.explicitUrls.length > 0) {
    mode = 'explicit';
    for (const u of opts.explicitUrls) {
      const full = u.startsWith('http') ? u : `${PRODUCTION_ORIGIN}${u.startsWith('/') ? u : '/' + u}`;
      if (!sitemapEntries.has(full)) {
        throw new Error(`Refusing non-sitemap / potentially noindex URL: ${full}`);
      }
      candidateUrls.push(full);
    }
  } else if (opts.sinceRef && !opts.all) {
    mode = `changed-since(${opts.sinceRef})`;
    const prior = loadRefSitemapEntries(opts.sinceRef);
    for (const [loc, lastmod] of sitemapEntries.entries()) {
      if (!prior.has(loc) || prior.get(loc) !== lastmod) {
        candidateUrls.push(loc);
      }
    }
  } else {
    candidateUrls = [...sitemapEntries.keys()];
  }

  candidateUrls = [...new Set(candidateUrls)].sort();

  const verifiedChecks =
    candidateUrls.length > 0 ? await verifyAllCandidatesLive(candidateUrls, opts.baseUrl) : [];

  const summary = {
    mode,
    dryRun: opts.dryRun,
    baseUrl: opts.baseUrl,
    fetchedSitemapsCount,
    endpoint: INDEXNOW_ENDPOINT,
    host: INDEXNOW_HOST,
    keyLocation,
    totalSitemapUrls: sitemapEntries.size,
    verifiedLiveCount: verifiedChecks.length,
    urlCount: candidateUrls.length,
    urlList: candidateUrls,
    sampleVerification: verifiedChecks.slice(0, 5),
  };

  if (candidateUrls.length === 0) {
    console.log(JSON.stringify({ ...summary, status: 'NO_CHANGED_URLS' }, null, 2));
    return;
  }

  if (opts.dryRun) {
    console.log(JSON.stringify({ ...summary, status: 'DRY_RUN_ONLY' }, null, 2));
    return;
  }

  const chunkSize = 10000;
  for (let i = 0; i < candidateUrls.length; i += chunkSize) {
    const batch = candidateUrls.slice(i, i + chunkSize);
    const res = await fetch(INDEXNOW_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: INDEXNOW_HOST,
        key,
        keyLocation,
        urlList: batch,
      }),
    });
    const text = await res.text();
    console.log(`Batch ${Math.floor(i / chunkSize) + 1}: HTTP ${res.status} (${batch.length} URLs) ${text.slice(0, 120)}`);
    if (res.status !== 200 && res.status !== 202) {
      throw new Error(`IndexNow submission failed with status ${res.status}: ${text}`);
    }
  }
}

main().catch((err) => {
  console.error('❌ IndexNow error:', err.message);
  process.exit(1);
});
