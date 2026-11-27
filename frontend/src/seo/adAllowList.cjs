/**
 * Shared AdSense allow-list & Consent Mode region policy.
 * Used identically by TypeScript UI components, Vite SSR/build postbuild.js, and Vitest.
 */

const ADSENSE_CLIENT = 'ca-pub-4743582274674079';

// Strict EEA + UK + Switzerland ISO 3166-1 alpha-2 country codes for Google Consent Mode v2 default-denied.
const EEA_UK_CH_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR',
  'DE', 'GR', 'HU', 'IS', 'IE', 'IT', 'LV', 'LI', 'LT', 'LU',
  'MT', 'NL', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'GB', 'CH',
];

// Public content pages verified to have >= 300 unique main words, indexable status,
// full chrome, and zero dependency on suspended/503 API feeds.
const AD_ALLOWED_EXACT = new Set([
  '/',
  '/guides',
  '/career-roadmaps',
  '/exam-calendar',
  '/tools/rank-predictor',
  '/tools/stream-selector',
  '/papers/jee-main-2024',
  '/about',
  '/colleges/predictor/methodology',
]);

const AD_ALLOWED_EXAMS = new Set([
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

const AD_ALLOWED_CAREERS = new Set([
  'software-engineer',
  'data-scientist',
  'doctor',
  'civil-services',
  'chartered-accountant',
  'commercial-lawyer',
]);

const AD_ALLOWED_GUIDES = new Set([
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

function normalizePath(inputUrl) {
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

function isAdAllowedPath(inputUrl, options = {}) {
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

function isAdsEnabledFromEnv(envObj) {
  const e = envObj || (typeof process !== 'undefined' ? process.env : {});
  return String(e?.ADS_ENABLED || e?.VITE_ADS_ENABLED || 'false').toLowerCase() === 'true';
}

module.exports = {
  ADSENSE_CLIENT,
  EEA_UK_CH_REGIONS,
  AD_ALLOWED_EXACT,
  AD_ALLOWED_EXAMS,
  AD_ALLOWED_CAREERS,
  AD_ALLOWED_GUIDES,
  normalizePath,
  isAdAllowedPath,
  isAdsEnabledFromEnv,
};
