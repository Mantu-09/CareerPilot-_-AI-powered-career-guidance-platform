#!/usr/bin/env node
/**
 * Build-time internal link checker for CareerPilot.
 * Audits:
 * 1) All navigation targets declared in Navbar.tsx, Footer.tsx, and Sidebar.tsx.
 * 2) All internal <a href="/..."> links rendered across frontend/build/**\/index.html.
 * Verifies every target resolves cleanly via built files or vercel.json (200 or single-hop 301 -> 200).
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const BUILD_DIR = path.join(ROOT, 'build');
const VERCEL_PATH = path.join(ROOT, 'vercel.json');

if (!fs.existsSync(BUILD_DIR)) {
  console.error('❌ Build directory not found. Run `npm run build` first.');
  process.exit(1);
}

const vercel = JSON.parse(fs.readFileSync(VERCEL_PATH, 'utf8'));
const redirects = new Map();
for (const r of vercel.redirects || []) {
  if (!r.has && r.source && r.destination && !r.source.includes(':')) {
    redirects.set(r.source, r.destination);
  }
}
const rewrites = vercel.rewrites || [];

function patternMatches(pattern, pathname) {
  if (pattern === pathname) return true;
  if (!pattern.includes(':')) return false;
  const escaped = pattern
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    .replace(/:[^/]+\*/g, '.*')
    .replace(/:[^/]+\+/g, '.+')
    .replace(/:[^/]+/g, '[^/]+');
  return new RegExp('^' + escaped + '$').test(pathname);
}

function resolveTarget(rawHref) {
  let clean = String(rawHref || '').trim();
  if (!clean || !clean.startsWith('/') || clean.startsWith('//')) {
    return { ok: true, kind: 'external-or-anchor' };
  }
  const hashIdx = clean.indexOf('#');
  if (hashIdx !== -1) clean = clean.slice(0, hashIdx);
  const qIdx = clean.indexOf('?');
  if (qIdx !== -1) clean = clean.slice(0, qIdx);
  if (!clean) clean = '/';
  if (clean.length > 1) clean = clean.replace(/\/+$/, '');

  // Ignore static assets handled outside routing
  if (/\.(png|jpg|jpeg|webp|svg|ico|xml|txt|json|css|js|mjs|pdf|woff2?)$/i.test(clean)) {
    const assetOnDisk = fs.existsSync(path.join(BUILD_DIR, clean.slice(1)));
    const hasRewrite = rewrites.some((rw) => patternMatches(rw.source, clean));
    return assetOnDisk || hasRewrite
      ? { ok: true, kind: 'static-asset', target: clean }
      : { ok: false, reason: 'Missing static asset: ' + clean };
  }

  let hopped = false;
  let current = clean;
  if (redirects.has(current)) {
    current = redirects.get(current);
    if (current.startsWith('https://') || current.startsWith('http://')) {
      return { ok: true, kind: 'redirect-external', target: current };
    }
    hopped = true;
    if (redirects.has(current)) {
      return { ok: false, reason: `Multi-hop redirect: ${clean} -> ${current}` };
    }
  }

  // Exact static HTML directory or file
  const dirIndex = current === '/'
    ? path.join(BUILD_DIR, 'index.html')
    : path.join(BUILD_DIR, current.slice(1), 'index.html');
  if (fs.existsSync(dirIndex)) {
    return { ok: true, kind: hopped ? '301->200-html' : '200-html', resolved: current };
  }

  // Vercel rewrite destination
  const rw = rewrites.find((item) => patternMatches(item.source, current));
  if (rw) {
    if (rw.destination.startsWith('/api/')) {
      return { ok: true, kind: 'rewrite-fn', resolved: rw.destination };
    }
    const destFile = path.join(BUILD_DIR, rw.destination.replace(/^\/+/, ''));
    if (fs.existsSync(destFile)) {
      return { ok: true, kind: hopped ? '301->rewrite' : '200-rewrite', resolved: rw.destination };
    }
    return { ok: false, reason: `Rewrite destination missing for ${current}: ${rw.destination}` };
  }

  return { ok: false, reason: `Unresolved route: ${clean}` };
}

function collectNavTargets() {
  const navFiles = [
    path.join(ROOT, 'src/components/layout/Navbar.tsx'),
    path.join(ROOT, 'src/components/layout/Footer.tsx'),
    path.join(ROOT, 'src/components/layout/Sidebar.tsx'),
  ];
  const targets = new Map(); // href -> Set<source>
  for (const f of navFiles) {
    if (!fs.existsSync(f)) continue;
    const text = fs.readFileSync(f, 'utf8');
    const rel = path.relative(ROOT, f).replace(/\\/g, '/');
    const matches = [
      ...text.matchAll(/\b(?:to|path|href):\s*['"`](\/[^'"`]*)['"`]/g),
      ...text.matchAll(/\b(?:to|href)=["'`](\/[^"'`]*)["'`]/g),
    ];
    for (const m of matches) {
      const target = m[1];
      // Skip template expressions, prefix comparisons, or dynamic portal prefixes in code
      if (target.includes('${') || target === '/api' || target === '/assets') continue;
      if (!targets.has(target)) targets.set(target, new Set());
      targets.get(target).add(rel);
    }
  }
  return targets;
}

function walkHtmlFiles(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      // Skip huge college profile directory in per-link walk only if thousands, or include?
      // Including all index.html ensures even college profile links are checked.
      walkHtmlFiles(full, out);
    } else if (ent.name === 'index.html') {
      out.push(full);
    }
  }
  return out;
}

const navTargets = collectNavTargets();
const htmlFiles = walkHtmlFiles(BUILD_DIR);
const failures = [];
let checkedNav = 0;
let checkedHtmlLinks = 0;

for (const [href, sources] of navTargets.entries()) {
  checkedNav++;
  const res = resolveTarget(href);
  if (!res.ok) {
    failures.push({ scope: 'nav/footer/sidebar', href, sources: [...sources], reason: res.reason });
  }
}

const seenHtmlHrefs = new Map();
for (const file of htmlFiles) {
  const rel = path.relative(BUILD_DIR, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');
  for (const m of html.matchAll(/<a[^>]+href=["'](\/[^"']*)["']/gi)) {
    const href = m[1];
    if (!seenHtmlHrefs.has(href)) seenHtmlHrefs.set(href, rel);
  }
}

for (const [href, samplePage] of seenHtmlHrefs.entries()) {
  checkedHtmlLinks++;
  const res = resolveTarget(href);
  if (!res.ok) {
    failures.push({ scope: 'built-html', href, sources: [samplePage], reason: res.reason });
  }
}

console.log(`=== check-links.cjs ===`);
console.log(`Checked ${checkedNav} unique nav/footer/sidebar targets and ${checkedHtmlLinks} unique internal hrefs across ${htmlFiles.length} built HTML files.`);

if (failures.length > 0) {
  console.error(`\n❌ Found ${failures.length} broken internal link(s):`);
  for (const f of failures) {
    console.error(`  [${f.scope}] ${f.href} — ${f.reason} (e.g. ${f.sources[0]})`);
  }
  process.exit(1);
}

console.log('✅ check-links: All internal nav, footer, sidebar, and HTML links resolve cleanly.\n');
