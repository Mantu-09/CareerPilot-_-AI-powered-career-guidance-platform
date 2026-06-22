/**
 * Post-build script for CRA performance optimization + SEO prerendering.
 *
 * Step 1 — Performance: CRA automatically injects CSS as render-blocking
 *   <link rel="stylesheet">. This converts it to non-blocking loading.
 *
 * Step 2 — SEO Prerendering: Generates static per-route index.html files
 *   with correct <title>, <meta name="description">, <link rel="canonical">
 *   and og: tags baked in. Googlebot reads these without executing JS.
 *   Each public route gets: build/<route>/index.html
 */
const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://careerpilot.software';
const buildDir = path.join(__dirname, 'build');
const indexPath = path.join(buildDir, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

console.log('🔧 Post-build: Optimizing index.html for mobile performance...');

// 1. Convert blocking CSS to async loading pattern
const cssLinkRegex = /<link href="(\/static\/css\/[^"]+)" rel="stylesheet">/g;
let cssMatches = html.match(cssLinkRegex);
if (cssMatches) {
  cssMatches.forEach(match => {
    const hrefMatch = match.match(/href="([^"]+)"/);
    if (hrefMatch) {
      const href = hrefMatch[1];
      const asyncCss = `<link rel="preload" href="${href}" as="style" onload="this.onload=null;this.rel='stylesheet'"><noscript><link rel="stylesheet" href="${href}"></noscript>`;
      html = html.replace(match, asyncCss);
      console.log(`  ✅ Made CSS non-blocking: ${href}`);
    }
  });
}

// 2. Remove any GA4 script tags that CRA might inject in <head>
const ga4ScriptRegex = /<script defer="defer" src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=[^"]+"><\/script>/g;
let ga4Matches = html.match(ga4ScriptRegex);
if (ga4Matches) {
  ga4Matches.forEach(match => {
    html = html.replace(match, '');
    console.log('  ✅ Removed GA4 defer script from head (handled in body)');
  });
}

// 3. Remove Google Fonts preload/stylesheet links if they sneak back in
const fontLinkRegex = /<link[^>]*href="https:\/\/fonts\.googleapis\.com[^>]*>/g;
let fontMatches = html.match(fontLinkRegex);
if (fontMatches) {
  fontMatches.forEach(match => {
    html = html.replace(match, '');
    console.log('  ✅ Removed Google Fonts link from head');
  });
}

// 4. Remove <noscript> Google Fonts fallback
const noscriptFontRegex = /<noscript><link[^>]*href="https:\/\/fonts\.googleapis\.com[^>]*><\/noscript>/g;
let noscriptMatches = html.match(noscriptFontRegex);
if (noscriptMatches) {
  noscriptMatches.forEach(match => {
    html = html.replace(match, '');
    console.log('  ✅ Removed noscript Google Fonts fallback');
  });
}

// 5. Remove dns-prefetch for fonts.googleapis (not needed anymore)
const dnsPrefetchRegex = /<link rel="dns-prefetch" href="https:\/\/fonts\.google[^>]*>/g;
let dnsMatches = html.match(dnsPrefetchRegex);
if (dnsMatches) {
  dnsMatches.forEach(match => {
    html = html.replace(match, '');
    console.log('  ✅ Removed dns-prefetch for Google Fonts');
  });
}

// 6. Remove preconnect for fonts.googleapis (not needed anymore)
const preconnectFontRegex = /<link rel="preconnect" href="https:\/\/fonts\.google[^>]*>/g;
let preconnectMatches = html.match(preconnectFontRegex);
if (preconnectMatches) {
  preconnectMatches.forEach(match => {
    html = html.replace(match, '');
    console.log('  ✅ Removed preconnect for Google Fonts');
  });
}

fs.writeFileSync(indexPath, html);
console.log('✅ Post-build optimization complete!');

// ─────────────────────────────────────────────────────────────────────────────
// STEP 2 — SEO PRERENDERING
// Generate static per-route index.html files with route-specific meta tags.
// Googlebot reads these directly without needing to execute JavaScript.
// ─────────────────────────────────────────────────────────────────────────────

console.log('\n🔍 Post-build: Generating static SEO files for each public route...');

const DEFAULT_OG_IMAGE = `${BASE_URL}/og-image-default.png`;

/**
 * All public indexable routes with their SEO metadata.
 * Keep this in sync with seoConfig.ts — this is the server-side (static) version.
 */
const PUBLIC_ROUTES = [
  {
    path: '/',
    title: 'CareerPilot | AI Career Guidance for Students',
    description: 'Get AI-powered career guidance for Indian students. Explore colleges, tutors, assessments, study plans, and jobs on one platform.',
    ogImage: DEFAULT_OG_IMAGE,
  },
  {
    path: '/colleges',
    title: 'College Finder India | Compare 10,000+ Colleges',
    description: 'Search and compare 10,000+ colleges in India by course, fees, location, placements, and admissions.',
    ogImage: `${BASE_URL}/og-image-colleges.png`,
  },
  {
    path: '/teachers',
    title: 'Teacher Directory | Find Verified Tutors Near You',
    description: 'Discover verified tutors by subject, class, and city. Compare profiles, ratings, and fees before booking.',
    ogImage: `${BASE_URL}/og-image-teachers.png`,
  },
  {
    path: '/home-tutors',
    title: 'Home Tuition Finder | Trusted Tutors in India',
    description: 'Find trusted home tutors for school and competitive exams. Browse profiles, reviews, and pricing in your city.',
    ogImage: `${BASE_URL}/og-image-home-tutors.png`,
  },
  {
    path: '/counselors',
    title: 'Counselor Connect | Book Expert Career Counselors',
    description: 'Book expert career counselors for stream selection, college planning, and long-term career strategy.',
    ogImage: `${BASE_URL}/og-image-counselors.png`,
  },
  {
    path: '/papers',
    title: 'Previous Year Papers | JEE, NEET, CUET, UPSC',
    description: 'Download previous year question papers for JEE, NEET, CUET, UPSC, and board exams with easy search filters.',
    ogImage: `${BASE_URL}/og-image-papers.png`,
  },
  {
    path: '/accommodation',
    title: 'FindPG | Student PG and Hostel Search in India',
    description: 'Search student PGs and hostels by city, budget, and amenities. Compare options and shortlist the best stay.',
    ogImage: `${BASE_URL}/og-image-accommodation.png`,
  },
  {
    path: '/jobs',
    title: 'Internships & Jobs for Students - Entry-Level Opportunities',
    description: 'Explore internships and entry-level jobs for students and freshers. Find opportunities in tech, finance, consulting, and 50+ industries.',
    ogImage: `${BASE_URL}/og-image-jobs.png`,
  },
  {
    path: '/coaching',
    title: 'Best Coaching Institutes in India - Compare Exam Prep Centers',
    description: 'Search coaching institutes for JEE, NEET, UPSC, CAT, SSC, and more. Compare fees, batch sizes, reviews, and success records across India.',
    ogImage: `${BASE_URL}/og-image-teachers.png`,
  },
  {
    path: '/exam-calendar',
    title: 'Exam Calendar 2025 | JEE, NEET, CAT, GATE, UPSC Dates',
    description: 'All important exam dates for JEE, NEET, CAT, GATE, CLAT, UPSC, NIFT, NDA 2025. Registration deadlines, exam schedule, and result dates in one place.',
    ogImage: `${BASE_URL}/og-image-papers.png`,
  },
  {
    path: '/paper-requests',
    title: 'Paper Request Board | Vote for Question Papers You Need',
    description: 'Request and vote for missing question papers. Community-driven upvoting ensures the most-needed JEE, NEET, GATE, CAT papers get uploaded first.',
    ogImage: `${BASE_URL}/og-image-papers.png`,
  },
  {
    path: '/about',
    title: 'About CareerPilot - Our Mission & Vision',
    description: "Learn about CareerPilot's mission to democratize career guidance in India. Meet our team and discover how we're transforming education.",
    ogImage: DEFAULT_OG_IMAGE,
  },
  {
    path: '/contact',
    title: 'Contact CareerPilot - Get in Touch',
    description: "Have questions? Contact our support team. We're here to help with queries about careers, counseling, or any service.",
    ogImage: DEFAULT_OG_IMAGE,
  },
];

/**
 * Routes that must have noindex — Googlebot should be blocked from indexing these.
 */
const NOINDEX_ROUTES = [
  { path: '/login',                      title: 'Login - CareerPilot' },
  { path: '/register',                   title: 'Sign Up - CareerPilot' },
  { path: '/forgot-password',            title: 'Forgot Password - CareerPilot' },
  { path: '/reset-password',             title: 'Reset Password - CareerPilot' },
  { path: '/dashboard',                  title: 'Dashboard - CareerPilot' },
  { path: '/profile',                    title: 'Profile - CareerPilot' },
  { path: '/profile/complete',           title: 'Complete Profile - CareerPilot' },
  { path: '/settings',                   title: 'Settings - CareerPilot' },
  { path: '/study-planner',              title: 'Study Planner - CareerPilot' },
  { path: '/ai-chat',                    title: 'AI Career Guide - CareerPilot' },
  { path: '/assessment',                 title: 'Assessment - CareerPilot' },
  { path: '/assessment/take',            title: 'Take Assessment - CareerPilot' },
  { path: '/assessment/results',         title: 'Assessment Results - CareerPilot' },
  { path: '/rentmate/discover',          title: 'RentMate - CareerPilot' },
  { path: '/home-tutors/register',       title: 'Register as Tutor - CareerPilot' },
  { path: '/home-tutors/my-profile',     title: 'Tutor Profile - CareerPilot' },
  { path: '/admin/dashboard',            title: 'Admin - CareerPilot' },
  { path: '/teacher/dashboard',          title: 'Teacher Portal - CareerPilot' },
  { path: '/counselor/dashboard',        title: 'Counselor Portal - CareerPilot' },
  { path: '/pg-owner/dashboard',         title: 'PG Owner Portal - CareerPilot' },
  { path: '/accommodation/my-inquiries', title: 'My Accommodation Inquiries - CareerPilot' },
];

/**
 * Static internal links injected into each page's prerendered HTML.
 * Googlebot reads <a href> tags from static HTML without JavaScript.
 * This ensures crawl equity flows to pages that are otherwise hard to discover.
 */
const STATIC_LINKS = {
  '/': [
    { href: '/colleges',       text: 'Find and compare colleges in India' },
    { href: '/counselors',     text: 'Book expert career counselors online' },
    { href: '/exam-calendar',  text: 'View JEE, NEET, UPSC exam dates 2025' },
    { href: '/teachers',       text: 'Browse verified teachers and tutors' },
    { href: '/papers',         text: 'Download previous year question papers' },
    { href: '/paper-requests', text: 'Request missing question papers' },
    { href: '/accommodation',  text: 'Find student PG and hostel options' },
    { href: '/home-tutors',    text: 'Find trusted home tutors near you' },
    { href: '/jobs',           text: 'Explore internships and entry-level jobs' },
    { href: '/coaching',       text: 'Compare coaching institutes in India' },
    { href: '/about',          text: 'About CareerPilot' },
    { href: '/contact',        text: 'Contact us' },
  ],
  '/colleges': [
    { href: '/counselors',     text: 'Talk to a career counselor online' },
    { href: '/exam-calendar',  text: 'Check upcoming entrance exam dates' },
    { href: '/papers',         text: 'Practice with previous year papers' },
    { href: '/accommodation',  text: 'Find PG near your shortlisted college' },
    { href: '/jobs',           text: 'Explore internships for college students' },
  ],
  '/papers': [
    { href: '/exam-calendar',  text: 'Check upcoming exam dates and schedules' },
    { href: '/paper-requests', text: 'Request papers missing from our library' },
    { href: '/teachers',       text: 'Find tutors for weak topics' },
    { href: '/counselors',     text: 'Get personalised exam strategy from counselors' },
  ],
  '/teachers': [
    { href: '/home-tutors',    text: 'Find home tuition in your city' },
    { href: '/exam-calendar',  text: 'Never miss an exam registration deadline' },
    { href: '/counselors',     text: 'Combine tutoring with career counseling' },
    { href: '/paper-requests', text: 'Request missing question papers' },
  ],
  '/home-tutors': [
    { href: '/teachers',       text: 'Explore the full teacher directory' },
    { href: '/exam-calendar',  text: 'Check JEE, NEET, board exam schedules' },
    { href: '/counselors',     text: 'Book a career counseling session' },
    { href: '/paper-requests', text: 'Request papers for your target exam' },
  ],
  '/accommodation': [
    { href: '/colleges',       text: 'Explore colleges near your stay' },
    { href: '/counselors',     text: 'Get career guidance from experts' },
    { href: '/exam-calendar',  text: 'Check exam dates while planning your move' },
  ],
  '/jobs': [
    { href: '/counselors',     text: 'Get career guidance from expert counselors' },
    { href: '/exam-calendar',  text: 'Check exam and placement test dates' },
    { href: '/colleges',       text: 'Explore colleges for skill upgrades' },
  ],
  '/coaching': [
    { href: '/exam-calendar',  text: 'Check exam dates for your target exam' },
    { href: '/papers',         text: 'Download papers for exam practice' },
    { href: '/counselors',     text: 'Get personalised career guidance' },
    { href: '/paper-requests', text: 'Request papers for your coaching exam' },
  ],
  '/about': [
    { href: '/counselors',     text: 'Book a career counseling session' },
    { href: '/colleges',       text: 'Find and compare colleges' },
    { href: '/contact',        text: 'Contact CareerPilot' },
  ],
  '/contact': [
    { href: '/about',          text: 'About CareerPilot' },
    { href: '/counselors',     text: 'Book a career counseling session' },
    { href: '/colleges',       text: 'Find and compare colleges' },
  ],
  '/exam-calendar': [
    { href: '/papers',         text: 'Download previous year question papers' },
    { href: '/paper-requests', text: 'Request papers not yet in our library' },
    { href: '/teachers',       text: 'Find subject experts and tutors' },
    { href: '/counselors',     text: 'Get expert career and exam guidance' },
    { href: '/colleges',       text: 'Compare colleges accepting your exam score' },
  ],
  '/paper-requests': [
    { href: '/papers',         text: 'Browse available question papers' },
    { href: '/exam-calendar',  text: 'View all upcoming exam dates' },
    { href: '/teachers',       text: 'Find tutors for your target exam' },
    { href: '/counselors',     text: 'Get personalized exam prep guidance' },
  ],
  '/counselors': [
    { href: '/exam-calendar',  text: 'Plan around upcoming exam dates' },
    { href: '/colleges',       text: 'Explore college admission pathways' },
    { href: '/paper-requests', text: 'Request question papers for exam prep' },
    { href: '/jobs',           text: 'Track job and internship opportunities' },
  ],
};

/**
 * Build a static HTML nav block for a given route.
 * These <a> tags are in the raw HTML body — Googlebot reads them without JS.
 */
function buildStaticLinksHtml(routePath) {
  const links = STATIC_LINKS[routePath];
  if (!links || links.length === 0) return '';
  const items = links
    .map(l => `    <a href="${l.href}" style="display:inline-block;margin:0 12px 8px 0;font-size:14px;color:#6366f1;text-decoration:none">${l.text}</a>`)
    .join('\n');
  return `
<nav id="seo-internal-links" aria-label="Related pages" style="padding:20px 16px;background:#f8fafc;border-top:1px solid #e2e8f0">
  <p style="margin:0 0 10px;font-size:12px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.05em">Explore CareerPilot</p>
${items}
</nav>`;
}

/**
 * Inject route-specific meta tags into the base index.html.
 * Replaces the generic shell tags with per-page values.
 */
function buildRouteHtml(baseHtml, route, noindex = false) {
  const canonical = route.path === '/' ? BASE_URL + '/' : BASE_URL + route.path;
  const ogImage = route.ogImage || DEFAULT_OG_IMAGE;

  let out = baseHtml;

  // Replace <title>
  out = out.replace(
    /<title>[^<]*<\/title>/,
    `<title>${route.title}</title>`
  );

  // Replace meta description
  out = out.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${route.description}" />`
  );

  // Replace canonical
  out = out.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${canonical}" />`
  );

  // Replace og:title
  out = out.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${route.title}" />`
  );

  // Replace og:description
  out = out.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${route.description}" />`
  );

  // Replace og:url
  out = out.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:url" content="${canonical}" />`
  );

  // Replace og:image
  out = out.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:image" content="${ogImage}" />`
  );

  // Replace twitter:title
  out = out.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:title" content="${route.title}" />`
  );

  // Replace twitter:description
  out = out.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:description" content="${route.description}" />`
  );

  // Replace twitter:image
  out = out.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:image" content="${ogImage}" />`
  );

  // Add/replace robots meta
  if (noindex) {
    // Remove existing robots tag and insert noindex
    out = out.replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/g, '');
    out = out.replace('</head>', `  <meta name="robots" content="noindex,nofollow" />\n</head>`);
  }

  // Inject static internal links nav before </body> (public pages only)
  if (!noindex) {
    const staticNav = buildStaticLinksHtml(route.path);
    if (staticNav) {
      out = out.replace('</body>', `${staticNav}\n</body>`);
    }
  }

  return out;
}

// Write the updated base index.html first
const baseHtml = fs.readFileSync(indexPath, 'utf8');

// Generate public route HTML files
for (const route of PUBLIC_ROUTES) {
  if (route.path === '/') continue; // root index.html already exists
  const routeDir = path.join(buildDir, route.path);
  fs.mkdirSync(routeDir, { recursive: true });
  const routeHtml = buildRouteHtml(baseHtml, route, false);
  fs.writeFileSync(path.join(routeDir, 'index.html'), routeHtml);
  console.log(`  ✅ Generated: build${route.path}/index.html  —  "${route.title}"`);
}

// Generate noindex HTML files for protected routes
for (const route of NOINDEX_ROUTES) {
  const routeDir = path.join(buildDir, route.path);
  fs.mkdirSync(routeDir, { recursive: true });
  const routeHtml = buildRouteHtml(baseHtml, route, true);
  fs.writeFileSync(path.join(routeDir, 'index.html'), routeHtml);
  console.log(`  🔒 Generated noindex: build${route.path}/index.html`);
}

// Update the root index.html canonical to use trailing slash
const rootRoute = PUBLIC_ROUTES.find(r => r.path === '/');
const rootHtml = buildRouteHtml(baseHtml, rootRoute, false);
fs.writeFileSync(indexPath, rootHtml);
console.log(`  ✅ Updated root: build/index.html  —  "${rootRoute.title}"`);

console.log('\n✅ SEO prerendering complete! Static HTML generated for all public routes.\n');

