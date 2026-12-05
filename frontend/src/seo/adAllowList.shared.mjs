/**
 * Shared AdSense allow-list & Consent Mode region policy.
 * Used identically by TypeScript UI components (Vite dev & build), SSR/postbuild.js, and Vitest.
 */

export const ADSENSE_CLIENT = 'ca-pub-4743582274674079';

// Only canonical production hosts may load AdSense/GA4 runtime tags.
export const PRIMARY_PRODUCTION_HOSTS = new Set([
  'careerpilot.software',
  'www.careerpilot.software',
]);

export function isPrimaryProductionHost(hostname) {
  if (!hostname || typeof hostname !== 'string') return false;
  return PRIMARY_PRODUCTION_HOSTS.has(hostname.trim().toLowerCase());
}

/**
 * Returns true strictly for primary Vercel builds (`VERCEL=1` / explicit `ENABLE_ADSENSE_BUILD=1`),
 * and false for Firebase mirror builds (`FIREBASE_MIRROR_BUILD=1` / `DISABLE_ADSENSE_BUILD=1` or non-Vercel builds).
 */
export function isAdsenseBuildEnabled(envObj = typeof process !== 'undefined' ? process.env : {}) {
  const e = envObj || {};
  const mirrorDisabled = String(e.FIREBASE_MIRROR_BUILD || e.DISABLE_ADSENSE_BUILD || '').trim().toLowerCase();
  if (mirrorDisabled === '1' || mirrorDisabled === 'true') {
    return false;
  }
  const vercel = String(e.VERCEL || '').trim().toLowerCase();
  const explicitEnable = String(e.ENABLE_ADSENSE_BUILD || '').trim().toLowerCase();
  return vercel === '1' || vercel === 'true' || explicitEnable === '1' || explicitEnable === 'true';
}

/**
 * Returns the canonical static AdSense script tag emitted on allow-listed primary Vercel pages.
 */
export function buildStaticAdsenseScriptTag(client = ADSENSE_CLIENT) {
  const safeClient = String(client || ADSENSE_CLIENT).replace(/[^a-zA-Z0-9-]/g, '');
  return `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${safeClient}" crossorigin="anonymous"></script>`;
}

// Strict EEA + UK + Switzerland ISO 3166-1 alpha-2 country codes for Google Consent Mode v2 default-denied.
export const EEA_UK_CH_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR',
  'DE', 'GR', 'HU', 'IS', 'IE', 'IT', 'LV', 'LI', 'LT', 'LU',
  'MT', 'NL', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'GB', 'CH',
];

// Public editorial content pages verified to have >= 300 unique main words, indexable status,
// full chrome, and substantive non-utility publisher content (excluding /about, /tools/*,
// /exam-calendar, and /colleges/predictor/methodology per Inventory Value / TODO_OWNER-12).
export const AD_ALLOWED_EXACT = new Set([
  '/',
  '/guides',
  '/career-roadmaps',
  '/papers/jee-main-2024',
]);

export const AD_ALLOWED_EXAMS = new Set([
  'jee-main',
  'neet-ug',
  'gate',
  'cat',
  'upsc-cse',
  'jee-advanced',
  'cuet-ug',
  'clat',
  'bitsat',
  'wbjee',
]);

export const AD_ALLOWED_CAREERS = new Set([
  'software-engineer',
  'data-scientist',
  'doctor',
  'civil-services',
  'chartered-accountant',
  'commercial-lawyer',
]);

export const AD_ALLOWED_GUIDES = new Set([
  'choose-stream-after-class-10',
  'pcm-vs-pcb-vs-pcmb',
  'commerce-careers-after-12th',
  'how-to-choose-college-india',
  'understanding-nirf-rankings',
  'college-placement-statistics-reality',
  'fresher-resume-guide-india',
  'campus-placement-preparation-plan',
  'linkedin-profile-guide-students',
  'getting-first-internship',
  'josaa-round-wise-cutoff-trends',
  'neet-ug-counselling-state-vs-all-india-quota',
]);

const DENIED_QUERY_PARAMS = ['category=', 'stream=', 'state=', 'city=', 'q=', 'page=', 'sort=', 'redirectTo='];

export function normalizePath(inputUrl) {
  if (!inputUrl || typeof inputUrl !== 'string') return '';
  let str = inputUrl.trim();
  const hashIdx = str.indexOf('#');
  if (hashIdx !== -1) str = str.slice(0, hashIdx);
  if (/^https?:\/\//i.test(str)) {
    try {
      const u = new URL(str);
      str = u.pathname + u.search;
    } catch {
      return '';
    }
  }
  const qIdx = str.indexOf('?');
  const pathOnly = qIdx === -1 ? str : str.slice(0, qIdx);
  const clean = pathOnly.length > 1 ? pathOnly.replace(/\/+$/, '') : pathOnly;
  return clean.toLowerCase();
}

function hasDeniedQuery(inputUrl) {
  if (!inputUrl || typeof inputUrl !== 'string') return false;
  const qIdx = inputUrl.indexOf('?');
  if (qIdx === -1) return false;
  const query = inputUrl.slice(qIdx + 1);
  return DENIED_QUERY_PARAMS.some((k) => query.includes(k));
}

export function isAdAllowedPath(inputUrl, options = {}) {
  if (options && (options.noindex || options.apiUnavailable || options.isErrorPage)) {
    return false;
  }
  if (hasDeniedQuery(inputUrl)) {
    return false;
  }
  const pathname = normalizePath(inputUrl);
  if (!pathname) return false;

  if (AD_ALLOWED_EXACT.has(pathname)) {
    return true;
  }

  if (pathname.startsWith('/exams/')) {
    const slug = pathname.slice('/exams/'.length);
    return !slug.includes('/') && AD_ALLOWED_EXAMS.has(slug);
  }

  if (pathname.startsWith('/careers/')) {
    const slug = pathname.slice('/careers/'.length);
    return !slug.includes('/') && AD_ALLOWED_CAREERS.has(slug);
  }

  if (pathname.startsWith('/guides/')) {
    const slug = pathname.slice('/guides/'.length);
    if (!slug || slug.includes('/') || slug === 'category') return false;
    return AD_ALLOWED_GUIDES.has(slug);
  }

  return false;
}

export function isAdsEnabledFromEnv(envObj) {
  const e = envObj || (typeof process !== 'undefined' ? process.env : {});
  return String(e?.ADS_ENABLED || e?.VITE_ADS_ENABLED || 'false').toLowerCase() === 'true';
}
