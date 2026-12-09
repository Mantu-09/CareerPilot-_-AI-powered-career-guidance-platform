/**
 * check-exam-sources.mjs
 * Respectful scheduled freshness verification script for official Indian examination portals.
 *
 * Strictly review-only: fetches official portals listed in examOfficialRegistry.ts,
 * compares HTTP status & page <title> / notice indicators, and writes a review queue report
 * without modifying public exam content automatically.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const registryPath = path.resolve(__dirname, '../src/content/exams/examOfficialRegistry.ts');

function extractRegistrySources(tsSource) {
  const records = [];
  const blockRe = /id:\s*'([^']+)'[\s\S]*?name:\s*'([^']+)'[\s\S]*?officialUrl:\s*'([^']+)'[\s\S]*?verificationStatus:\s*'([^']+)'[\s\S]*?nextReviewDate:\s*'([^']+)'/g;
  for (const m of tsSource.matchAll(blockRe)) {
    records.push({
      id: m[1],
      name: m[2],
      officialUrl: m[3],
      verificationStatus: m[4],
      nextReviewDate: m[5],
    });
  }
  return records;
}

async function main() {
  const src = fs.readFileSync(registryPath, 'utf8');
  const records = extractRegistrySources(src);
  const seenUrls = new Map();
  const reviewQueue = [];

  for (const rec of records) {
    if (seenUrls.has(rec.officialUrl)) {
      const prev = seenUrls.get(rec.officialUrl);
      reviewQueue.push({ ...rec, httpStatus: prev.httpStatus, title: prev.title, reviewAction: prev.reviewAction });
      continue;
    }

    let httpStatus = 'ERR';
    let title = '';
    let reviewAction = 'MANUAL_CHECK_PORTAL_UNREACHABLE';
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 12000);
      const res = await fetch(rec.officialUrl, {
        headers: { 'User-Agent': 'CareerPilot-FreshnessMonitor/1.0 (+https://careerpilot.software)' },
        redirect: 'follow',
        signal: ctrl.signal,
      });
      clearTimeout(t);
      httpStatus = res.status;
      const html = await res.text();
      const tm = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      title = tm ? tm[1].replace(/\s+/g, ' ').trim() : '';
      reviewAction = httpStatus === 200 ? 'OK_NO_AUTO_PUBLISH_REVIEW_IF_DUE' : 'REVIEW_NON_200_STATUS';
    } catch (err) {
      reviewAction = `ERROR_${String(err?.message || err).slice(0, 60)}`;
    }
    seenUrls.set(rec.officialUrl, { httpStatus, title, reviewAction });
    reviewQueue.push({ ...rec, httpStatus, title, reviewAction });
    await new Promise(r => setTimeout(r, 350));
  }

  console.log(JSON.stringify({ checkedAt: new Date().toISOString(), count: reviewQueue.length, results: reviewQueue }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
