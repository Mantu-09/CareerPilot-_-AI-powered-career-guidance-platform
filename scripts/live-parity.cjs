#!/usr/bin/env node
'use strict';

/**
 * Live HTTP User-Agent parity and cloaking detector.
 * Fetches 10 canonical routes from a given base URL using Chrome plus five
 * search/AI crawler User-Agents and compares HTTP status, <title>, <h1>,
 * and visible word count (tolerance <= 5%).
 */

const DEFAULT_ROUTES = [
  '/',
  '/colleges',
  '/exam-calendar',
  '/exams/jee-main',
  '/careers/software-engineer',
  '/guides/choose-stream-after-class-10',
  '/papers/jee-main-2024',
  '/tools/rank-predictor',
  '/about',
  '/privacy-policy',
];

const USER_AGENTS = [
  {
    name: 'Chrome',
    ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  },
  {
    name: 'Googlebot',
    ua: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
  },
  {
    name: 'bingbot',
    ua: 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
  },
  {
    name: 'OAI-SearchBot',
    ua: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot',
  },
  {
    name: 'PerplexityBot',
    ua: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)',
  },
  {
    name: 'Claude-SearchBot',
    ua: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Claude-SearchBot/1.0; +https://www.anthropic.com)',
  },
];

function decodeHtmlEntities(str) {
  return String(str)
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;|&#x0*27;/gi, "'")
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)));
}

function stripTags(html) {
  return decodeHtmlEntities(String(html).replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function extractPageMetrics(html) {
  const source = String(html || '');
  const titleMatch = source.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? stripTags(titleMatch[1]) : '';

  const h1s = [...source.matchAll(/<h1(?:\s[^>]*)?>([\s\S]*?)<\/h1>/gi)]
    .map(m => stripTags(m[1]))
    .filter(Boolean);

  const bodyMatch = source.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const bodySource = bodyMatch ? bodyMatch[1] : source;
  const cleanedBody = bodySource
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|svg|template)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ');
  const words = stripTags(cleanedBody).split(/\s+/).filter(Boolean).length;

  return {
    title,
    h1: h1s.join(' | '),
    h1Count: h1s.length,
    words,
  };
}

function compareRouteResults(route, results) {
  const baseline = results[0];
  const failures = [];

  if (baseline.error) {
    failures.push(`${baseline.uaName} request error: ${baseline.error}`);
  } else if (baseline.status !== 200) {
    failures.push(`${baseline.uaName} returned HTTP ${baseline.status} (expected 200)`);
  }

  let maxWordDiffPct = 0;

  for (const res of results.slice(1)) {
    if (res.error) {
      failures.push(`${res.uaName} request error: ${res.error}`);
      continue;
    }
    if (res.status !== baseline.status) {
      failures.push(`${res.uaName} status=${res.status} !== ${baseline.uaName} status=${baseline.status}`);
    }
    if (res.title !== baseline.title) {
      failures.push(`${res.uaName} title="${res.title}" !== ${baseline.uaName} title="${baseline.title}"`);
    }
    if (res.h1 !== baseline.h1 || res.h1Count !== baseline.h1Count) {
      failures.push(`${res.uaName} h1="${res.h1}" (${res.h1Count}) !== ${baseline.uaName} h1="${baseline.h1}" (${baseline.h1Count})`);
    }
    if (!baseline.error && baseline.words > 0) {
      const diffPct = (Math.abs(res.words - baseline.words) / baseline.words) * 100;
      if (diffPct > maxWordDiffPct) maxWordDiffPct = diffPct;
      if (diffPct > 5.0) {
        failures.push(`${res.uaName} wordCount=${res.words} vs ${baseline.uaName}=${baseline.words} (${diffPct.toFixed(2)}% > 5.00%)`);
      }
    } else if (res.words !== baseline.words) {
      maxWordDiffPct = 100;
      failures.push(`${res.uaName} wordCount=${res.words} vs ${baseline.uaName}=${baseline.words}`);
    }
  }

  return {
    route,
    pass: failures.length === 0,
    maxWordDiffPct,
    baselineStatus: baseline.status,
    baselineWords: baseline.words,
    failures,
  };
}

async function fetchWithUa(url, uaEntry, timeoutMs = 15000) {
  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      headers: {
        'User-Agent': uaEntry.ua,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      signal: AbortSignal.timeout(timeoutMs),
    });
    const body = await response.text();
    const metrics = extractPageMetrics(body);
    return {
      uaName: uaEntry.name,
      status: response.status,
      finalUrl: response.url,
      ...metrics,
    };
  } catch (err) {
    return {
      uaName: uaEntry.name,
      status: 0,
      title: '',
      h1: '',
      h1Count: 0,
      words: 0,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

function printUsage(exitCode) {
  const out = exitCode === 0 ? console.log : console.error;
  out('Usage: node scripts/live-parity.cjs <baseUrl>');
  out('Example: node scripts/live-parity.cjs https://preview-url.vercel.app');
  out(`Checks ${DEFAULT_ROUTES.length} routes across ${USER_AGENTS.map(u => u.name).join(', ')} (5% word-count tolerance).`);
  process.exit(exitCode);
}

async function runLiveParity(baseUrl, routes = DEFAULT_ROUTES) {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  console.log(`Live UA Parity Check against ${cleanBase}`);
  console.log(`User-Agents (${USER_AGENTS.length}): ${USER_AGENTS.map(u => u.name).join(', ')}\n`);

  const summaries = [];
  for (const route of routes) {
    const targetUrl = `${cleanBase}${route}`;
    const results = [];
    for (const uaEntry of USER_AGENTS) {
      results.push(await fetchWithUa(targetUrl, uaEntry));
    }
    const comparison = compareRouteResults(route, results);
    summaries.push(comparison);

    const statusLabel = comparison.pass ? 'PASS' : 'FAIL';
    console.log(
      `[${statusLabel}] ${route.padEnd(36)} | HTTP ${comparison.baselineStatus} | baselineWords=${String(comparison.baselineWords).padStart(4)} | maxWordDiff=${comparison.maxWordDiffPct.toFixed(2)}%`
    );
    for (const err of comparison.failures) {
      console.log(`       - ${err}`);
    }
  }

  const passed = summaries.filter(s => s.pass).length;
  console.log(`\nSummary: ${passed}/${summaries.length} routes passed 6-UA live parity checks.`);
  if (passed !== summaries.length) {
    process.exitCode = 1;
  }
  return summaries;
}

if (require.main === module) {
  const arg = process.argv[2];
  if (arg === '--help' || arg === '-h') printUsage(0);
  if (!arg || !/^https?:\/\//i.test(arg)) printUsage(1);
  runLiveParity(arg).catch(err => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = {
  DEFAULT_ROUTES,
  USER_AGENTS,
  extractPageMetrics,
  compareRouteResults,
  runLiveParity,
};
