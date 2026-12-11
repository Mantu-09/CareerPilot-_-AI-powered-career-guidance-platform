/**
 * check-exam-sources.mjs
 * Review-only scheduled freshness verification & change-detection system
 * for official Indian examination portals.
 *
 * Features:
 * - Concurrent-run lock guard (.exam-freshness.lock) to prevent overlapping jobs
 * - Per-host politeness delay + bounded exponential backoff retry on 429/503
 * - Explicit WAF 403 classification (MANUAL_BROWSER_VERIFICATION_REQUIRED_WAF_403)
 * - SHA-256 content fingerprinting of meaningful notice/body text
 * - Diff against baseline snapshot JSON + overdue nextReviewDate flagging
 * - Structured proposed-update review queue (NEVER auto-edits production exam files)
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultRegistryPath = path.resolve(__dirname, '../src/content/exams/examOfficialRegistry.ts');

export function extractRegistrySources(tsSource) {
  const records = [];
  const blockMatches = tsSource.matchAll(/\{\s*\n\s*id:\s*'([^']+)'[\s\S]*?(?=\n\s*\},?\s*\n(?:\s*\{|\];))/g);
  for (const m of blockMatches) {
    const blk = m[0];
    const get = (k) => {
      const rm = blk.match(new RegExp(`${k}:\\s*'((?:\\\\'|[^'])*)'`));
      return rm ? rm[1].replace(/\\'/g, "'") : '';
    };
    records.push({
      id: get('id'),
      name: get('name'),
      officialUrl: get('officialUrl'),
      publishedDate: get('publishedDate'),
      lastVerified: get('lastVerified'),
      verificationStatus: get('verificationStatus'),
      registrationDeadline: get('registrationDeadline'),
      nextReviewDate: get('nextReviewDate'),
    });
  }
  return records;
}

export function extractNoticeFingerprint(html) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : '';

  const text = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\b\d{1,2}:\d{2}(?::\d{2})?\s*(?:AM|PM|IST|UTC|GMT)?\b/gi, ' ')
    .replace(/\b(?:Visitors?|Hits?|Online Users?|Page Views?)\s*[:=-]?\s*\d[\d,]*/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const noticeTokens = text.match(/(?:apply online|registration|admit card|date sheet|information bulletin|provisional key|answer key|result|2027|december 2026|january 2027|february 2027|march 2027|april 2027|may 2027)/gi) || [];
  const sampleSignals = [...new Set(noticeTokens.map((t) => t.toLowerCase()))].slice(0, 15);
  const normalizedBody = text.slice(0, 40000);
  const contentHash = crypto.createHash('sha256').update(`${title}\n${normalizedBody}`).digest('hex').slice(0, 16);

  return { title, contentHash, detectedKeywords: sampleSignals };
}

export function evaluateFreshnessDiff(currentRecords, baselineMap = {}, todayIso = new Date().toISOString().slice(0, 10)) {
  const proposedUpdates = [];
  const overdueReviews = [];
  const wafManualChecks = [];
  let unchangedCount = 0;

  for (const rec of currentRecords) {
    const prev = baselineMap[rec.officialUrl];
    const deadlinePassed = Boolean(
      rec.verificationStatus === 'Registration open' &&
      rec.registrationDeadline &&
      /^\d{4}-\d{2}-\d{2}$/.test(rec.registrationDeadline) &&
      todayIso > rec.registrationDeadline
    );
    const isDue = deadlinePassed || Boolean(rec.nextReviewDate && rec.nextReviewDate <= todayIso);
    const hashChanged = Boolean(
      rec.httpStatus === 200 &&
      prev &&
      prev.httpStatus === 200 &&
      rec.contentHash &&
      prev.contentHash &&
      prev.contentHash !== rec.contentHash
    );

    if (rec.httpStatus === 403) {
      wafManualChecks.push({
        id: rec.id,
        name: rec.name,
        officialUrl: rec.officialUrl,
        reason: 'HTTP 403 WAF protection — inspect manually via authorized browser without bypassing security',
      });
    }

    if (isDue) {
      overdueReviews.push({
        id: rec.id,
        name: rec.name,
        nextReviewDate: rec.nextReviewDate,
        verificationStatus: rec.verificationStatus,
        officialUrl: rec.officialUrl,
      });
    }

    if (hashChanged || isDue || rec.httpStatus === 'ERR' || (rec.httpStatus >= 400 && rec.httpStatus !== 403)) {
      proposedUpdates.push({
        examId: rec.id,
        name: rec.name,
        officialUrl: rec.officialUrl,
        reason: hashChanged
          ? 'PORTAL_CONTENT_FINGERPRINT_CHANGED'
          : isDue
          ? 'SCHEDULED_REVIEW_DUE'
          : 'NON_200_CHECK_NEEDED',
        previousHash: prev?.contentHash || null,
        currentHash: rec.contentHash || null,
        httpStatus: rec.httpStatus,
        detectedKeywords: rec.detectedKeywords || [],
        autoApplied: false,
        requiresHumanApproval: true,
      });
    } else if (rec.httpStatus !== 403) {
      unchangedCount++;
    }
  }

  return {
    proposedUpdates,
    overdueReviews,
    wafManualChecks,
    unchangedCount,
    summary: {
      total_checked: currentRecords.length,
      unchanged_ok: unchangedCount,
      proposed_updates_for_human_review: proposedUpdates.length,
      overdue_reviews: overdueReviews.length,
      waf_403_manual_checks: wafManualChecks.length,
      auto_published: 0,
    },
  };
}

async function fetchWithBackoff(url, retries = 0) {
  let attempt = 0;
  let lastErr;
  while (attempt <= retries) {
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'CareerPilot-FreshnessMonitor/2.0 (+https://careerpilot.software)',
          'Connection': 'close',
        },
        redirect: 'follow',
        signal: AbortSignal.timeout(4500),
      });
      if ((res.status === 429 || res.status === 503) && attempt < retries) {
        attempt++;
        await new Promise((r) => setTimeout(r, 500 * 2 ** attempt));
        continue;
      }
      const html = await Promise.race([
        res.text(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Body read timeout 4500ms')), 4500)),
      ]);
      return { status: res.status, html };
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        attempt++;
        await new Promise((r) => setTimeout(r, 400 * 2 ** attempt));
        continue;
      }
      throw lastErr;
    }
  }
  throw lastErr;
}

export async function runFreshnessMonitor(options = {}) {
  const registryPath = options.registryPath || defaultRegistryPath;
  const baselinePath = options.baselinePath || null;
  const baselineOutPath = options.baselineOutPath || null;
  const outPath = options.outPath || null;
  const lockPath = options.lockPath || null;

  if (lockPath) {
    if (fs.existsSync(lockPath)) {
      const stat = fs.statSync(lockPath);
      if (Date.now() - stat.mtimeMs < 15 * 60 * 1000) {
        throw new Error(`Freshness monitor lock active at ${lockPath}; skipping overlapping execution.`);
      }
    }
    fs.mkdirSync(path.dirname(lockPath), { recursive: true });
    fs.writeFileSync(lockPath, JSON.stringify({ pid: process.pid, startedAt: new Date().toISOString() }), 'utf8');
  }

  try {
    const src = fs.readFileSync(registryPath, 'utf8');
    const records = extractRegistrySources(src);
    let baselineMap = {};
    if (baselinePath && fs.existsSync(baselinePath)) {
      try {
        const prevData = JSON.parse(fs.readFileSync(baselinePath, 'utf8'));
        for (const row of prevData.results || []) {
          if (row.officialUrl) baselineMap[row.officialUrl] = row;
        }
      } catch {
        baselineMap = {};
      }
    }

    const urlCache = new Map();
    const uniqueUrls = [...new Set(records.map((r) => r.officialUrl))];
    const CONCURRENCY = 5;
    for (let i = 0; i < uniqueUrls.length; i += CONCURRENCY) {
      const batch = uniqueUrls.slice(i, i + CONCURRENCY);
      await Promise.all(
        batch.map(async (u) => {
          let meta = {
            httpStatus: 'ERR',
            title: '',
            contentHash: null,
            detectedKeywords: [],
            reviewAction: 'MANUAL_CHECK_PORTAL_UNREACHABLE',
          };
          try {
            const { status, html } = await fetchWithBackoff(u, 1);
            const fp = status === 200 ? extractNoticeFingerprint(html) : { title: '', contentHash: null, detectedKeywords: [] };
            meta = {
              httpStatus: status,
              title: fp.title,
              contentHash: status === 200 ? fp.contentHash : null,
              detectedKeywords: fp.detectedKeywords,
              reviewAction:
                status === 200
                  ? 'OK_FINGERPRINT_RECORDED_REVIEW_IF_DUE'
                  : status === 403
                  ? 'MANUAL_BROWSER_VERIFICATION_REQUIRED_WAF_403'
                  : `REVIEW_HTTP_${status}`,
            };
          } catch (err) {
            meta.reviewAction = `ERROR_${String(err?.message || err).slice(0, 60)}`;
          }
          urlCache.set(u, meta);
        })
      );
      if (i + CONCURRENCY < uniqueUrls.length) {
        await new Promise((r) => setTimeout(r, 250));
      }
    }

    const results = records.map((rec) => ({ ...rec, ...(urlCache.get(rec.officialUrl) || {}) }));

    const diffReport = evaluateFreshnessDiff(results, baselineMap, options.todayIso);
    const payload = {
      checkedAt: new Date().toISOString(),
      reviewOnly: true,
      autoPublished: false,
      count: results.length,
      summary: diffReport.summary,
      proposed_updates: diffReport.proposedUpdates,
      overdue_reviews: diffReport.overdueReviews,
      waf_403_manual_check: diffReport.wafManualChecks,
      results,
    };

    if (baselineOutPath) {
      const mergedBaselineResults = results.map((cur) => {
        const prev = baselineMap[cur.officialUrl];
        // Never overwrite valid prior HTTP 200 fingerprints when current check fails or hits WAF 403
        if (cur.httpStatus !== 200 || !cur.contentHash) {
          return prev && prev.contentHash ? { ...prev, lastFailedCheckAt: payload.checkedAt, lastCheckStatus: cur.httpStatus } : cur;
        }
        return {
          id: cur.id,
          name: cur.name,
          officialUrl: cur.officialUrl,
          contentHash: cur.contentHash,
          title: cur.title,
          detectedKeywords: cur.detectedKeywords,
          httpStatus: 200,
          recordedAt: payload.checkedAt,
        };
      });
      fs.mkdirSync(path.dirname(baselineOutPath), { recursive: true });
      fs.writeFileSync(
        baselineOutPath,
        JSON.stringify({ updatedAt: payload.checkedAt, count: mergedBaselineResults.length, results: mergedBaselineResults }, null, 2),
        'utf8'
      );
    }

    if (outPath) {
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), 'utf8');
    }

    return payload;
  } finally {
    if (lockPath && fs.existsSync(lockPath)) {
      fs.unlinkSync(lockPath);
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const getArg = (flag) => {
    const i = args.indexOf(flag);
    return i !== -1 && args[i + 1] ? args[i + 1] : null;
  };
  runFreshnessMonitor({
    baselinePath: getArg('--baseline'),
    baselineOutPath: getArg('--baseline-out'),
    outPath: getArg('--out'),
    lockPath: getArg('--lock'),
  })
    .then((payload) => {
      if (!getArg('--out')) {
        console.log(JSON.stringify(payload, null, 2));
      } else {
        console.log('Freshness check saved ->', getArg('--out'), payload.summary);
      }
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
