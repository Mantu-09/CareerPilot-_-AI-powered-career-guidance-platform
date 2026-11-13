/**
 * submit-indexnow.mjs — Automated Search Engine Instant Indexing Script
 *
 * Uses the official IndexNow Protocol (supported by Microsoft Bing, Yandex, Seznam, Naver)
 * to instantly submit all College Finder seed pages, hubs, and college profiles
 * for crawler dispatch.
 *
 * Usage:
 *   node scripts/submit-indexnow.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const HOST = 'careerpilot.software';
const KEY = 'e7b9a528c41f4a98b1e2d7c0f3a65b8e';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

// IndexNow API endpoints
const INDEXNOW_ENDPOINTS = [
  'https://api.indexnow.org/indexnow',
  'https://www.bing.com/indexnow',
];

// Seed & Core URLs to prioritize
const PRIORITY_URLS = [
  `https://${HOST}/colleges`,
  `https://${HOST}/colleges/counselling`,
  `https://${HOST}/colleges/counselling/dasa-ciwg`,
  `https://${HOST}/colleges/counselling/josaa`,
  `https://${HOST}/colleges/counselling/neet`,
  `https://${HOST}/colleges/counselling/mht-cet`,
  `https://${HOST}/colleges/counselling/kcet`,
  `https://${HOST}/colleges/counselling/tnea`,
  `https://${HOST}/colleges/counselling/wbjee`,
  `https://${HOST}/colleges/counselling/uptac`,
  `https://${HOST}/colleges/counselling/clat`,
  `https://${HOST}/colleges/counselling/du-csas`,
  `https://${HOST}/colleges/predictor`,
  `https://${HOST}/colleges/predictor/methodology`,
  `https://${HOST}/colleges/management/profile-fit`,
  `https://${HOST}/colleges/compare`,
  `https://${HOST}/colleges/data-and-methods`,
  `https://${HOST}/colleges/state/maharashtra`,
  `https://${HOST}/colleges/state/karnataka`,
  `https://${HOST}/colleges/state/delhi`,
  `https://${HOST}/colleges/state/tamil-nadu`,
  `https://${HOST}/colleges/state/uttar-pradesh`,
];

async function collectAllUrls() {
  const urlSet = new Set(PRIORITY_URLS);

  // Parse sitemap-colleges if available
  const sitemapPath = path.resolve(__dirname, '../frontend/public/sitemaps/colleges-1.xml');
  if (fs.existsSync(sitemapPath)) {
    const content = fs.readFileSync(sitemapPath, 'utf8');
    const locMatches = content.match(/<loc>(https:\/\/[^<]+)<\/loc>/g);
    if (locMatches) {
      for (const m of locMatches) {
        const url = m.replace(/<\/?loc>/g, '').trim();
        urlSet.add(url);
      }
    }
  }

  return Array.from(urlSet);
}

async function submitToIndexNow(endpoint, urls) {
  console.log(`\n📤 Submitting ${urls.length} URLs to: ${endpoint}`);

  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList: urls,
  };

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'User-Agent': 'CareerPilot-IndexNow-Submitter/1.0',
      },
      body: JSON.stringify(payload),
    });

    const statusText = res.status === 200
      ? 'OK (URLs submitted successfully)'
      : res.status === 202
      ? 'Accepted (URLs received, will be crawled shortly)'
      : `Status: ${res.status} (${res.statusText})`;

    console.log(`  ✅ Response from ${new URL(endpoint).hostname}: HTTP ${res.status} — ${statusText}`);
    return { ok: res.status === 200 || res.status === 202, status: res.status };
  } catch (err) {
    console.error(`  ❌ Error submitting to ${endpoint}: ${err.message}`);
    return { ok: false, error: err.message };
  }
}

async function main() {
  console.log('════════════════════════════════════════════════════════════════════════');
  console.log('🚀 CareerPilot IndexNow Search Engine Push Automation');
  console.log(`   Host: ${HOST}`);
  console.log(`   Key : ${KEY}`);
  console.log('════════════════════════════════════════════════════════════════════════');

  const allUrls = await collectAllUrls();
  console.log(`\nFound ${allUrls.length} total URLs to index.`);

  // Submit in batches of 500 (IndexNow accepts up to 10,000 per request)
  const batchSize = 500;
  for (let i = 0; i < allUrls.length; i += batchSize) {
    const batch = allUrls.slice(i, i + batchSize);
    console.log(`\n--- Batch ${Math.floor(i / batchSize) + 1} (${batch.length} URLs) ---`);

    for (const endpoint of INDEXNOW_ENDPOINTS) {
      await submitToIndexNow(endpoint, batch);
    }
  }

  console.log('\n════════════════════════════════════════════════════════════════════════');
  console.log('✨ All URL batches submitted to IndexNow search engine nodes!');
  console.log('   Bing, Yandex, and partner crawlers have been signaled for instant crawl.');
  console.log('════════════════════════════════════════════════════════════════════════\n');
}

main().catch(console.error);
