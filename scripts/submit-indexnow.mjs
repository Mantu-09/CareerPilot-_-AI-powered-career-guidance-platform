#!/usr/bin/env node
/**
 * IndexNow Submission Script for CareerPilot
 * Submits ONLY canonical indexable URLs verified from frontend/build/sitemap.xml
 * (never noindex URLs like /colleges/predictor or gated tools).
 *
 * Usage:
 *   node scripts/submit-indexnow.mjs --dry-run
 *   node scripts/submit-indexnow.mjs --since-ref HEAD~1 --dry-run
 *   node scripts/submit-indexnow.mjs --since-ref HEAD~1
 *   node scripts/submit-indexnow.mjs --all
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const FRONTEND_DIR = path.join(ROOT, 'frontend');
const BUILD_DIR = path.join(FRONTEND_DIR, 'build');
const PUBLIC_DIR = path.join(FRONTEND_DIR, 'public');

const INDEXNOW_HOST = 'careerpilot.software';
const KEY_FILENAME = 'e7b9a528c41f4a98b1e2d7c0f3a65b8e.txt';
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

function parseArgs(argv) {
  const opts = { dryRun: false, all: false, sinceRef: null, explicitUrls: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--all') opts.all = true;
    else if (a === '--since-ref' && argv[i + 1]) opts.sinceRef = argv[++i];
    else if (a === '--urls' && argv[i + 1]) {
      opts.explicitUrls = argv[++i].split(',').map(s => s.trim()).filter(Boolean);
    }
  }
  return opts;
}

function readIndexNowKey() {
  const buildKeyPath = path.join(BUILD_DIR, KEY_FILENAME);
  const pubKeyPath = path.join(PUBLIC_DIR, KEY_FILENAME);
  const filePath = fs.existsSync(buildKeyPath) ? buildKeyPath : pubKeyPath;
  if (!fs.existsSync(filePath)) {
    throw new Error(`IndexNow key verification file not found at ${filePath}`);
  }
  return fs.readFileSync(filePath, 'utf8').trim();
}

function parseSitemapXml(xmlText) {
  const entries = new Map();
  const re = /<url>\s*<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]*)<\/lastmod>)?\s*<\/url>/gi;
  for (const m of xmlText.matchAll(re)) {
    entries.set(m[1].trim(), (m[2] || '').trim());
  }
  return entries;
}

function loadIndexableSitemapUrls() {
  const sitemapPath = path.join(BUILD_DIR, 'sitemap.xml');
  if (!fs.existsSync(sitemapPath)) {
    throw new Error(`Missing ${sitemapPath}. Run frontend build before IndexNow submission.`);
  }
  const primary = parseSitemapXml(fs.readFileSync(sitemapPath, 'utf8'));

  const collegeChild = path.join(BUILD_DIR, 'sitemaps', 'colleges-1.xml');
  if (fs.existsSync(collegeChild)) {
    for (const [loc, lastmod] of parseSitemapXml(fs.readFileSync(collegeChild, 'utf8'))) {
      primary.set(loc, lastmod);
    }
  }

  // Strictly enforce NO noindex URL ever leaves this script
  const verified = new Map();
  for (const [loc, lastmod] of primary.entries()) {
    const pathname = new URL(loc).pathname;
    const htmlPath = path.join(BUILD_DIR, pathname === '/' ? 'index.html' : path.join(pathname.slice(1), 'index.html'));
    if (!fs.existsSync(htmlPath)) {
      throw new Error(`Skipping/aborting: built HTML missing for sitemap URL ${loc}`);
    }
    const html = fs.readFileSync(htmlPath, 'utf8');
    if (/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html)) {
      throw new Error(`Blocked noindex URL detected in candidate IndexNow list: ${loc}`);
    }
    verified.set(loc, lastmod);
  }
  return verified;
}

function loadRefSitemapEntries(gitRef) {
  try {
    const content = execFileSync('git', ['show', `${gitRef}:frontend/public/sitemap.xml`], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return parseSitemapXml(content);
  } catch {
    return new Map();
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const key = readIndexNowKey();
  const keyLocation = `https://${INDEXNOW_HOST}/${KEY_FILENAME}`;
  const currentEntries = loadIndexableSitemapUrls();

  let targetUrls = [];
  let mode = 'all';

  if (opts.explicitUrls.length > 0) {
    mode = 'explicit';
    for (const u of opts.explicitUrls) {
      const full = u.startsWith('http') ? u : `https://${INDEXNOW_HOST}${u.startsWith('/') ? u : '/' + u}`;
      if (!currentEntries.has(full)) {
        throw new Error(`Refusing non-sitemap / potentially noindex URL: ${full}`);
      }
      targetUrls.push(full);
    }
  } else if (opts.sinceRef && !opts.all) {
    mode = `changed-since(${opts.sinceRef})`;
    const prior = loadRefSitemapEntries(opts.sinceRef);
    for (const [loc, lastmod] of currentEntries.entries()) {
      if (!prior.has(loc) || prior.get(loc) !== lastmod) {
        targetUrls.push(loc);
      }
    }
  } else {
    targetUrls = [...currentEntries.keys()];
  }

  targetUrls = [...new Set(targetUrls)].sort();

  const summary = {
    mode,
    dryRun: opts.dryRun,
    endpoint: INDEXNOW_ENDPOINT,
    host: INDEXNOW_HOST,
    keyLocation,
    totalIndexableSitemapUrls: currentEntries.size,
    urlCount: targetUrls.length,
    urlList: targetUrls,
  };

  if (targetUrls.length === 0) {
    console.log(JSON.stringify({ ...summary, status: 'NO_CHANGED_URLS' }, null, 2));
    return;
  }

  if (opts.dryRun) {
    console.log(JSON.stringify({ ...summary, status: 'DRY_RUN_ONLY' }, null, 2));
    return;
  }

  const chunkSize = 10000;
  for (let i = 0; i < targetUrls.length; i += chunkSize) {
    const batch = targetUrls.slice(i, i + chunkSize);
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
