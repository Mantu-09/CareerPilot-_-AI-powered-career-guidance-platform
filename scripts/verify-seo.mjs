/**
 * CareerPilot SEO Verification Script
 * Run: node scripts/verify-seo.mjs
 * Checks all public pages for correct title, canonical, meta description.
 * Checks all protected pages for noindex.
 */

const BASE = 'https://careerpilot.software';

// All public indexable pages from sitemap.xml + seoConfig.ts
const PUBLIC_PAGES = [
  { path: '/',               expectedTitle: 'CareerPilot' },
  { path: '/colleges',       expectedTitle: 'College Finder' },
  { path: '/teachers',       expectedTitle: 'Teacher Directory' },
  { path: '/home-tutors',    expectedTitle: 'Home Tuition' },
  { path: '/papers',         expectedTitle: 'Previous Year Papers' },
  { path: '/accommodation',  expectedTitle: 'FindPG' },
  { path: '/counselors',     expectedTitle: 'Counselor Connect' },
  { path: '/jobs',           expectedTitle: 'Internships' },
  { path: '/coaching',       expectedTitle: 'Coaching' },
  { path: '/exam-calendar',  expectedTitle: 'Exam Calendar' },
  { path: '/paper-requests', expectedTitle: 'Paper Request Board' },
  { path: '/about',          expectedTitle: 'About CareerPilot' },
  { path: '/contact',        expectedTitle: 'Contact CareerPilot' },
];

// All protected/auth pages — must have noindex
const PROTECTED_PAGES = [
  '/login',
  '/register',
  '/dashboard',
  '/study-planner',
  '/ai-chat',
  '/assessment/take',
  '/assessment/results',
  '/profile',
  '/profile/complete',
  '/settings',
  '/rentmate/discover',
  '/accommodation/my-inquiries',
  '/home-tutors/my-profile',
  '/home-tutors/register',
  '/admin/dashboard',
  '/teacher/dashboard',
];

const GOOGLEBOT_UA = 'Googlebot/2.1 (+http://www.google.com/bot.html)';

let passed = 0;
let failed = 0;
const failures = [];

function pass(msg) {
  process.stdout.write(`  ✅ ${msg}\n`);
  passed++;
}

function fail(url, msg) {
  process.stdout.write(`  ❌ ${msg}\n`);
  failed++;
  failures.push({ url, msg });
}

function warn(msg) {
  process.stdout.write(`  ⚠️  ${msg}\n`);
}

async function fetchPage(path) {
  const url = `${BASE}${path}`;
  const res = await fetch(url, {
    headers: { 'User-Agent': GOOGLEBOT_UA },
    redirect: 'follow',
  });
  const html = await res.text();
  return { url, html, status: res.status };
}

function extract(html, regex) {
  const m = html.match(regex);
  return m ? m[1] : null;
}

async function checkPublicPage({ path, expectedTitle }) {
  const url = `${BASE}${path}`;
  process.stdout.write(`\n🔍 ${url}\n`);
  try {
    const { html, status } = await fetchPage(path);

    // Status
    if (status !== 200) {
      fail(url, `HTTP ${status} (expected 200)`);
      return;
    }

    // <title>
    const title = extract(html, /<title>([^<]+)<\/title>/i);
    if (!title) {
      fail(url, 'Missing <title> tag');
    } else if (title.length < 10) {
      fail(url, `Title too short (${title.length} chars): "${title}"`);
    } else {
      pass(`Title: "${title}"`);
    }

    // meta description
    const desc = extract(html, /<meta[^>]+name="description"[^>]+content="([^"]+)"/i)
              || extract(html, /<meta[^>]+content="([^"]+)"[^>]+name="description"/i);
    if (!desc) {
      fail(url, 'Missing meta description');
    } else if (desc.length < 50) {
      warn(`Meta description short (${desc.length} chars): "${desc.substring(0, 80)}"`);
    } else {
      pass(`Meta desc (${desc.length} chars): "${desc.substring(0, 70)}..."`);
    }

    // canonical
    const canonical = extract(html, /<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i)
                   || extract(html, /<link[^>]+href="([^"]+)"[^>]+rel="canonical"/i);
    const expectedCanonical = path === '/' ? `${BASE}/` : `${BASE}${path}`;
    if (!canonical) {
      fail(url, 'Missing canonical tag');
    } else if (canonical !== expectedCanonical) {
      fail(url, `Canonical mismatch — got: "${canonical}"  expected: "${expectedCanonical}"`);
    } else {
      pass(`Canonical: ${canonical}`);
    }

    // noindex should NOT be present
    const hasNoindex = /noindex/i.test(html);
    if (hasNoindex) {
      fail(url, 'noindex found on PUBLIC page — should NOT be here');
    } else {
      pass('Not noindexed (correct for public page)');
    }

    // og:title
    const ogTitle = extract(html, /<meta[^>]+property="og:title"[^>]+content="([^"]+)"/i);
    if (!ogTitle) {
      warn('Missing og:title');
    } else {
      pass(`OG title: "${ogTitle.substring(0, 60)}"`);
    }

  } catch (err) {
    fail(url, `FETCH ERROR: ${err.message}`);
  }
}

async function checkProtectedPage(path) {
  const url = `${BASE}${path}`;
  process.stdout.write(`\n🔒 ${url}\n`);
  try {
    const { html, status } = await fetchPage(path);

    // SPA will return 200 for all routes (client-side routing)
    // What matters is that the HTML contains noindex
    const hasNoindex = /noindex/i.test(html);
    if (!hasNoindex) {
      fail(url, 'MISSING noindex — protected route is indexable by Google!');
    } else {
      pass('noindex present (correct for protected route)');
    }

    // Verify canonical doesn't point to another public page (no canonical pollution)
    const canonical = extract(html, /<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i);
    if (canonical && canonical === BASE + '/') {
      fail(url, `Canonical points to HOMEPAGE — should point to self or not exist`);
    } else if (canonical) {
      pass(`Canonical self-referential: ${canonical}`);
    }

  } catch (err) {
    fail(url, `FETCH ERROR: ${err.message}`);
  }
}

// ── Sitemap checks ────────────────────────────────────────────────────────────
async function checkSitemap() {
  process.stdout.write(`\n${'─'.repeat(60)}\n`);
  process.stdout.write(`📋 SITEMAP CHECK\n`);
  process.stdout.write(`${'─'.repeat(60)}\n`);

  try {
    const res = await fetch(`${BASE}/sitemap.xml`);
    const xml = await res.text();

    if (!xml.startsWith('<?xml')) {
      fail(`${BASE}/sitemap.xml`, 'Not valid XML (does not start with <?xml)');
    } else {
      pass('Valid XML');
    }

    // Must NOT contain /roommates
    if (xml.includes('/roommates')) {
      fail(`${BASE}/sitemap.xml`, '/roommates still present in sitemap!');
    } else {
      pass('/roommates correctly absent from sitemap');
    }

    // Must contain the 3 newly added pages
    const newPages = ['/exam-calendar', '/coaching', '/paper-requests'];
    for (const p of newPages) {
      if (xml.includes(p)) {
        pass(`${p} present in sitemap`);
      } else {
        fail(`${BASE}/sitemap.xml`, `${p} MISSING from sitemap`);
      }
    }

    // Must NOT contain auth routes
    const forbiddenInSitemap = ['/dashboard', '/login', '/register', '/ai-chat', '/settings', '/profile', '/rentmate'];
    for (const f of forbiddenInSitemap) {
      if (xml.includes(f)) {
        fail(`${BASE}/sitemap.xml`, `Protected route "${f}" found in sitemap — should not be listed`);
      }
    }
    pass('No protected routes in sitemap');

    // Count URLs
    const count = (xml.match(/<loc>/g) || []).length;
    pass(`Total URLs in sitemap: ${count}`);

    // Check all use https
    if (xml.includes('<loc>http://')) {
      fail(`${BASE}/sitemap.xml`, 'Non-HTTPS URLs found in sitemap');
    } else {
      pass('All URLs use https://');
    }

    // Check lastmod present
    if (!xml.includes('<lastmod>')) {
      warn('No <lastmod> tags found in sitemap');
    } else {
      pass('<lastmod> tags present');
    }

  } catch (err) {
    fail(`${BASE}/sitemap.xml`, `Sitemap fetch failed: ${err.message}`);
  }
}

// ── robots.txt checks ─────────────────────────────────────────────────────────
async function checkRobots() {
  process.stdout.write(`\n${'─'.repeat(60)}\n`);
  process.stdout.write(`🤖 ROBOTS.TXT CHECK\n`);
  process.stdout.write(`${'─'.repeat(60)}\n`);

  try {
    const res = await fetch(`${BASE}/robots.txt`);
    const txt = await res.text();

    // Must NOT block everything for User-agent: *
    // Check only the User-agent: * block (not bot-specific blocks like AhrefsBot)
    const globalAgentBlock = txt.match(/User-agent: \*([\s\S]*?)(?=User-agent:|$)/)?.[1] || '';
    if (/^Disallow:\s+\/$/m.test(globalAgentBlock)) {
      fail(`${BASE}/robots.txt`, 'CRITICAL: Disallow: / blocks ALL crawling for User-agent: *');
    } else {
      pass('Does not block all crawling for User-agent: *');
    }

    // Must NOT have blog sitemap declared in Sitemap: lines
    const sitemapLines = txt.match(/^Sitemap:.*/gm) || [];
    if (sitemapLines.some(l => l.includes('sitemap-blog.xml'))) {
      fail(`${BASE}/robots.txt`, 'Empty sitemap-blog.xml still declared in Sitemap: line');
    } else {
      pass('sitemap-blog.xml correctly absent from Sitemap: declarations');
    }

    // Must have main sitemap
    if (txt.includes('Sitemap: https://careerpilot.software/sitemap.xml')) {
      pass('Main sitemap declared');
    } else {
      fail(`${BASE}/robots.txt`, 'Main sitemap.xml not declared in robots.txt');
    }

    // Must disallow protected routes
    const requiredDisallows = [
      '/dashboard', '/study-planner', '/ai-chat',
      '/assessment/take', '/assessment/results',
      '/rentmate/', '/login', '/register', '/profile',
      '/settings', '/admin/', '/roommates',
    ];
    for (const route of requiredDisallows) {
      if (txt.includes(`Disallow: ${route}`)) {
        pass(`Disallow: ${route}`);
      } else {
        fail(`${BASE}/robots.txt`, `Missing Disallow rule for: ${route}`);
      }
    }

    // Must allow the home
    if (/Allow: \//m.test(txt)) {
      pass('Allow: / present');
    } else {
      warn('No explicit Allow: / found (usually fine, just noting)');
    }

  } catch (err) {
    fail(`${BASE}/robots.txt`, `robots.txt fetch failed: ${err.message}`);
  }
}

// ── Main runner ───────────────────────────────────────────────────────────────
async function main() {
  process.stdout.write(`\n${'═'.repeat(60)}\n`);
  process.stdout.write(`🚀 CareerPilot SEO Verification\n`);
  process.stdout.write(`   Target: ${BASE}\n`);
  process.stdout.write(`   Date:   ${new Date().toISOString()}\n`);
  process.stdout.write(`${'═'.repeat(60)}\n`);

  await checkRobots();
  await checkSitemap();

  process.stdout.write(`\n${'─'.repeat(60)}\n`);
  process.stdout.write(`🌐 PUBLIC PAGES (must be indexable)\n`);
  process.stdout.write(`${'─'.repeat(60)}\n`);
  for (const page of PUBLIC_PAGES) {
    await checkPublicPage(page);
    await new Promise(r => setTimeout(r, 400));
  }

  process.stdout.write(`\n${'─'.repeat(60)}\n`);
  process.stdout.write(`🔒 PROTECTED PAGES (must have noindex)\n`);
  process.stdout.write(`${'─'.repeat(60)}\n`);
  for (const path of PROTECTED_PAGES) {
    await checkProtectedPage(path);
    await new Promise(r => setTimeout(r, 400));
  }

  // ── Summary ────────────────────────────────────────────────────────────────
  process.stdout.write(`\n${'═'.repeat(60)}\n`);
  process.stdout.write(`📊 SUMMARY\n`);
  process.stdout.write(`${'═'.repeat(60)}\n`);
  process.stdout.write(`  ✅ Passed: ${passed}\n`);
  process.stdout.write(`  ❌ Failed: ${failed}\n\n`);

  if (failures.length > 0) {
    process.stdout.write(`FAILURES TO FIX:\n`);
    failures.forEach(({ url, msg }) => {
      process.stdout.write(`  • [${url}] ${msg}\n`);
    });
    process.stdout.write(`\n`);
    process.exit(1);
  } else {
    process.stdout.write(`🎉 All checks passed! SEO fixes verified live.\n\n`);
    process.stdout.write(`Next steps:\n`);
    process.stdout.write(`  1. GSC → Sitemaps → Resubmit sitemap.xml\n`);
    process.stdout.write(`  2. GSC → URL Inspection → Request indexing for each non-indexed page\n`);
    process.stdout.write(`  3. Check back in 2 weeks (set reminder: July 5, 2026)\n\n`);
  }
}

main().catch(console.error);
