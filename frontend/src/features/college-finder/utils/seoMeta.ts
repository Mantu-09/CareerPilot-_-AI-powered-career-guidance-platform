/**
 * College Finder — Centralised Meta Generation Functions (Prompt 12 Comprehensive SEO)
 *
 * Pure functions — no React imports.
 * All functions produce deterministic, provenance-safe output.
 */

import { CollegeDetail, CollegeFeeItem } from '../types/collegeFinder.types';

// ─── Constants ────────────────────────────────────────────────────────────────
export const OG_IMAGE_DEFAULT = '/og-image-default.png';
export const OG_LOCALE_DEFAULT = 'en_IN';
export const BASE_URL = 'https://careerpilot.software';
/** Query params that survive canonical stripping */
export const ALLOWED_CANONICAL_PARAMS = ['stream', 'state', 'city', 'page'];

// ─── Return-type interfaces ───────────────────────────────────────────────────
export interface CollegesPageMeta {
  title: string;
  description: string;
  canonical: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogType: 'website';
  ogLocale: string;
  twitterCard: 'summary_large_image';
  robots: string;
}

export interface CollegeDetailMeta {
  title: string;
  description: string;
  canonical: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogType: 'article';
  ogLocale: string;
  twitterCard: 'summary_large_image';
  robots: string;
}

export interface ListingPageMeta {
  title: string;
  description: string;
  canonical: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogType: 'article';
  ogLocale: string;
  twitterCard: 'summary_large_image';
  robots: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Truncate a string to maxLen chars, appending ellipsis if truncated. */
function truncate(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen - 1).trimEnd() + '\u2026';
}

// ─── File 1 exports ───────────────────────────────────────────────────────────

/**
 * Generate all meta tags for the /colleges hub page.
 * Dynamically adjusts title/description based on active stream + state filters.
 */
export function generateCollegesHubMeta(filters: {
  stream?: string;
  state?: string;
  page?: number;
}): CollegesPageMeta {
  const { stream, state, page } = filters;
  const suffix = ' | CareerPilot';

  let rawTitle: string;
  let rawDesc: string;

  if (stream && state) {
    rawTitle = `${stream} Colleges in ${state}${suffix}`;
    rawDesc = `Discover verified ${stream} colleges in ${state}. Compare NIRF rankings, cutoffs, fees, and placement packages.`;
  } else if (stream) {
    rawTitle = `${stream} Colleges in India${suffix}`;
    rawDesc = `Explore accredited ${stream} colleges across India. Official NIRF rankings, fee structures, cutoffs, and placements.`;
  } else if (state) {
    rawTitle = `Colleges in ${state} | Rankings, Cutoffs & Fees${suffix}`;
    rawDesc = `Find verified colleges, universities, and institutions in ${state}. Compare NIRF rankings, cutoff closing ranks, fees, and placement packages.`;
  } else {
    rawTitle = `Explore 71,000+ Colleges in India | Rankings, Cutoffs & Fees${suffix}`;
    rawDesc = `Find verified colleges, universities, and standalone institutions in India. Compare official NIRF rankings, cutoff closing ranks, fees, and placement packages.`;
  }

  const title = truncate(rawTitle, 70);
  const description = truncate(rawDesc, 160);

  // Build canonical — strip non-canonical params, keep stream+state+page
  let canonicalBase = `${BASE_URL}/colleges`;
  const canonicalParams = new URLSearchParams();
  if (stream) canonicalParams.set('stream', stream);
  if (state) canonicalParams.set('state', state);
  if (page && page > 1) canonicalParams.set('page', String(page));
  const qs = canonicalParams.toString();
  const canonical = qs ? `${canonicalBase}?${qs}` : canonicalBase;

  return {
    title,
    description,
    canonical,
    ogTitle: title,
    ogDescription: description,
    ogImage: OG_IMAGE_DEFAULT,
    ogType: 'website',
    ogLocale: OG_LOCALE_DEFAULT,
    twitterCard: 'summary_large_image',
    robots: 'index, follow',
  };
}

/**
 * Generate all meta tags for a college detail page.
 */
export function generateCollegeDetailMeta(college: CollegeDetail): CollegeDetailMeta {
  const locationParts = [college.city || college.district, college.state].filter(Boolean);
  const location = locationParts.join(', ');

  const rawTitle = `${college.name} - Fees, Cutoffs, Placements & Ranking | CareerPilot`;
  const rawDesc = `Explore verified admission cutoffs, fee structures, placement statistics, and NIRF rankings for ${college.name}, ${location}. AISHE accredited.`;

  const title = truncate(rawTitle, 70);
  const description = truncate(rawDesc, 160);
  const canonical = `${BASE_URL}/colleges/${college.slug}`;

  return {
    title,
    description,
    canonical,
    ogTitle: title,
    ogDescription: description,
    ogImage: OG_IMAGE_DEFAULT,
    ogType: 'article',
    ogLocale: OG_LOCALE_DEFAULT,
    twitterCard: 'summary_large_image',
    robots: 'index, follow',
  };
}

/**
 * Generate all meta tags for a programmatic listing page (state/stream).
 */
export function generateListingPageMeta(
  state: string,
  stream: string | undefined,
  stats: { total: number; nirfCount: number }
): ListingPageMeta {
  const rawTitle = stream
    ? `Best ${stream} Colleges in ${state} (2025 Rankings & Fees) | CareerPilot`
    : `Top Colleges in ${state} (2025 Rankings & Fees) | CareerPilot`;

  const rawDesc = stream
    ? `Browse ${stats.total.toLocaleString()} verified ${stream} colleges in ${state}. Official NIRF ranking history, entrance cutoffs, tuition fees, and placement packages.`
    : `Explore ${stats.total.toLocaleString()} accredited colleges and universities in ${state}. Compare verified NIRF rankings, fee structures, cutoffs, and placements.`;

  const title = truncate(rawTitle, 70);
  const description = truncate(rawDesc, 160);

  const stateSlug = state
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const streamSlug = stream
    ? stream
        .trim()
        .toLowerCase()
        .replace(/&/g, 'and')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
    : undefined;

  const canonical = streamSlug
    ? `${BASE_URL}/colleges/state/${stateSlug}/${streamSlug}`
    : `${BASE_URL}/colleges/state/${stateSlug}`;

  return {
    title,
    description,
    canonical,
    ogTitle: title,
    ogDescription: description,
    ogImage: OG_IMAGE_DEFAULT,
    ogType: 'article',
    ogLocale: OG_LOCALE_DEFAULT,
    twitterCard: 'summary_large_image',
    robots: 'index, follow',
  };
}

/**
 * Generate WebSite schema for the hub page (base only — no SearchAction).
 */
export function generateWebSiteSchema(baseUrl: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'CareerPilot',
    url: baseUrl,
    description: 'India\'s verified college directory with NIRF rankings, fees, cutoffs, and placement data.',
  };
}

/**
 * Generate SearchAction schema for Google Sitelinks Searchbox.
 */
export function generateSearchActionSchema(baseUrl: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'CareerPilot',
    url: baseUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${baseUrl}/colleges?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

/**
 * Generate FAQPage schema from a list of Q&A pairs.
 */
export function generateFaqSchema(
  faqs: Array<{ question: string; answer: string }>
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

/**
 * Generate tuitionCost PriceSpecification schema from fee items.
 * Returns null if no tuition/total fee items exist.
 */
export function generateTuitionCostSchema(
  fees: CollegeFeeItem[]
): Record<string, unknown> | null {
  const relevant = fees.filter((f) =>
    ['tuition', 'total', 'annual', 'course'].some((k) => f.feeType?.toLowerCase().includes(k))
  );
  if (relevant.length === 0) return null;

  const sorted = [...relevant].sort((a, b) => {
    const ya = typeof a.year === 'number' ? a.year : parseInt(a.academicYear, 10) || 0;
    const yb = typeof b.year === 'number' ? b.year : parseInt(b.academicYear, 10) || 0;
    return yb - ya;
  });

  const latest = sorted[0];

  return {
    '@context': 'https://schema.org',
    '@type': 'PriceSpecification',
    price: latest.amountInr,
    priceCurrency: 'INR',
    description: `${latest.feeType} fee (${latest.academicYear}) for ${latest.studentCategory || 'General'} category`,
  };
}

/**
 * Build prev/next pagination link hrefs.
 * Returns null for out-of-range or boundary pages.
 */
export function buildPaginationLinks(
  baseUrl: string,
  page: number,
  totalPages: number
): { prev: string | null; next: string | null } {
  const prev = page > 1 ? `${baseUrl}?page=${page - 1}` : null;
  const next = page < totalPages ? `${baseUrl}?page=${page + 1}` : null;
  return { prev, next };
}
