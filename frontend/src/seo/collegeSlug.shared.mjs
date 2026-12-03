/**
 * Shared college profile slug normalization and route-exclusion helpers.
 * Used identically across Vite client bootstrap, React detail pages,
 * build-time postbuild prerenderer, and Vercel serverless college lookup.
 */

export const NON_DETAIL_COLLEGE_PATHS = new Set([
  '/colleges',
  '/colleges/predictor',
  '/colleges/predictor/methodology',
  '/colleges/counselling',
  '/colleges/data-and-methods',
  '/colleges/transparency',
  '/colleges/compare',
  '/colleges/advisor',
  '/colleges/verify',
  '/colleges/shortlist',
  '/colleges/profile-fit',
  '/colleges/management',
  '/colleges/state',
]);

export function normalizeCollegeSlug(rawSlug) {
  if (typeof rawSlug !== 'string') return '';
  let decoded = rawSlug;
  try {
    decoded = decodeURIComponent(rawSlug);
  } catch {
    decoded = rawSlug;
  }
  return decoded.trim().replace(/^\/+|\/+$/g, '').toLowerCase();
}

export function isCollegeDetailPathname(rawPathname) {
  const clean = String(rawPathname || '/')
    .split('?')[0]
    .split('#')[0]
    .replace(/\/+$/, '')
    .toLowerCase() || '/';
  if (NON_DETAIL_COLLEGE_PATHS.has(clean)) return false;
  return /^\/colleges\/[^/]+$/.test(clean);
}
