const crypto = require('node:crypto');

/**
 * Extracts a platform-independent slice of the prerendered #root HTML container
 * for content-change hashing (normalizes line endings, strips volatile comments
 * such as React SSR hydration boundaries and GA4 comments, and masks hashed asset URLs).
 */
function extractRootHashSlice(html) {
  if (!html || typeof html !== 'string') return null;
  const normalized = html.replace(/\r\n?/g, '\n');
  const rootOpen = normalized.indexOf('<div id="root">');
  if (rootOpen === -1) return null;
  const scriptAfter = normalized.indexOf('<script', rootOpen);
  const navAfter = normalized.indexOf('<nav id="seo-internal-links"', rootOpen);
  const endPos = [scriptAfter, navAfter].filter(i => i > rootOpen).sort((a, b) => a - b)[0] || normalized.length;

  return normalized
    .slice(rootOpen, endPos)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\/assets\/([a-zA-Z0-9._-]+)-[A-Za-z0-9_-]{6,12}\.(js|css|svg|png|webp|woff2|mjs|json|map)/g, '/assets/$1.[HASH].$2')
    .replace(/\/static\/(js|css)\/([a-zA-Z0-9._-]+)\.[A-Za-z0-9_-]{6,12}\.(chunk\.)?(js|css)/g, '/static/$1/$2.[HASH].$3$4')
    .trim();
}

/**
 * Computes a deterministic sha256 content hash for a prerendered route HTML string.
 */
function computeRootHashFromHtml(html) {
  const slice = extractRootHashSlice(html);
  if (slice === null) return null;
  return 'sha256:' + crypto.createHash('sha256').update(slice, 'utf8').digest('hex');
}

/**
 * Resolves a route's sitemap lastmod solely from recorded content-dates.json,
 * previous committed sitemap dates, or explicit content metadata — never build date.
 */
function resolveSitemapLastmod({
  currentHash,
  prevHash,
  recordedDate,
  committedLastmod,
  routeLastModified,
  updateManifest = false,
  explicitChangeDate = null,
}) {
  const fallbackDate = recordedDate || committedLastmod || routeLastModified || null;
  if (!updateManifest) {
    return fallbackDate;
  }
  if (currentHash && prevHash && prevHash === currentHash && fallbackDate) {
    return fallbackDate;
  }
  const cleanExplicit = explicitChangeDate && /^\d{4}-\d{2}-\d{2}$/.test(explicitChangeDate)
    ? explicitChangeDate
    : null;
  return cleanExplicit || routeLastModified || fallbackDate;
}

/**
 * Parses <url><loc>...</loc><lastmod>YYYY-MM-DD</lastmod></url> entries from a committed sitemap.xml.
 */
function parseSitemapLastmodMap(sitemapXml) {
  const out = {};
  if (!sitemapXml || typeof sitemapXml !== 'string') return out;
  for (const m of sitemapXml.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?<\/url>/g)) {
    if (!m[2]) continue;
    try {
      const pathname = new URL(m[1]).pathname || '/';
      out[pathname] = m[2];
    } catch {
      // Ignore malformed URL entries
    }
  }
  return out;
}

/**
 * Validates that every indexable sitemap entry has an explicit YYYY-MM-DD lastmod
 * date before manifests or urlsets are written (never falls back to build date).
 */
function validateSitemapDates(entries) {
  const missing = (entries || [])
    .filter(entry => !entry || !/^\d{4}-\d{2}-\d{2}$/.test(entry.lastmod || ''))
    .map(entry => entry?.pathname || '(unknown)');
  if (missing.length > 0) {
    throw new Error(
      `Missing recorded lastmod date for indexable route(s): ${missing.join(', ')}. ` +
        'Run with UPDATE_CONTENT_HASHES=1 CONTENT_CHANGE_DATE=YYYY-MM-DD (or add the route to src/seo/content-dates.json) and copy build/sitemap.xml to public/sitemap.xml.'
    );
  }
  return entries;
}

/**
 * Serializes an object with deterministically sorted keys and LF line endings.
 */
function stableStringify(obj) {
  const sorted = Object.fromEntries(
    Object.keys(obj)
      .sort()
      .map(key => [key, obj[key]])
  );
  return JSON.stringify(sorted, null, 2) + '\n';
}

module.exports = {
  extractRootHashSlice,
  computeRootHashFromHtml,
  resolveSitemapLastmod,
  parseSitemapLastmodMap,
  validateSitemapDates,
  stableStringify,
};
