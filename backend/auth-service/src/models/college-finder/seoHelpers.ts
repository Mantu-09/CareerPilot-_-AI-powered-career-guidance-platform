/**
 * College Finder — SEO, Sitemaps & Structured Data Helpers (Prompt 12)
 *
 * Implements deterministic SEO logic without thin content or generic filler:
 *   • Indexing rule: page is indexable iff dataCompletenessScore >= threshold (default 40)
 *   • Sitemap index + chunked sitemaps (max 5,000 URLs each)
 *   • Deterministic, fact-grounded programmatic intro templates from real DB counts
 *   • Structured data (JSON-LD: CollegeOrUniversity, EducationalOrganization, BreadcrumbList)
 *   • Geographic state adjacency map for internal cross-linking
 */

import { INDIAN_STATES_UTS, normalizeStateName, IndianStateUT } from './constants';
import { CF_COMPLETENESS_V2_ENABLED } from '../../config/completenessWeights';

export const DEFAULT_COMPLETENESS_INDEX_THRESHOLD = 40;
export const MAX_SITEMAP_CHUNK_SIZE = 5000;
export const DEFAULT_SITE_BASE_URL = 'https://careerpilot.software';

/**
 * 1. Indexing Rule:
 * A college page is indexable ONLY if data_completeness_score >= threshold (default 40).
 * Otherwise renders with noindex, follow.
 */
export function isCollegeIndexable(
  completenessScore: number | null | undefined,
  threshold: number = Number(process.env.CF_INDEX_COMPLETENESS_THRESHOLD || DEFAULT_COMPLETENESS_INDEX_THRESHOLD),
  scoreOverallV2?: number | null,
): boolean {
  // Phase 1 v2: use score_overall_v2 when flag is on and value is available
  const effectiveScore =
    CF_COMPLETENESS_V2_ENABLED && scoreOverallV2 != null
      ? scoreOverallV2
      : completenessScore;
  if (effectiveScore === null || effectiveScore === undefined || isNaN(effectiveScore as number)) {
    return false;
  }
  return (effectiveScore as number) >= threshold;
}

/**
 * Listing Indexing Rule:
 * Programmatic listing pages are indexable only if they contain at least 1 college
 * and meet the minimum data depth threshold.
 */
export function isListingIndexable(
  totalCollegesCount: number,
  avgCompletenessScore?: number,
  threshold: number = Number(process.env.CF_INDEX_COMPLETENESS_THRESHOLD || DEFAULT_COMPLETENESS_INDEX_THRESHOLD)
): boolean {
  if (!totalCollegesCount || totalCollegesCount <= 0) {
    return false;
  }
  if (avgCompletenessScore !== undefined && avgCompletenessScore < threshold) {
    return false;
  }
  return true;
}

/**
 * Converts a canonical state name to a URL-friendly slug (e.g. "Uttar Pradesh" -> "uttar-pradesh")
 */
export function slugifyState(stateName: string): string {
  return stateName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Converts a state slug back to its canonical name (e.g. "uttar-pradesh" -> "Uttar Pradesh")
 */
export function unslugifyState(slug: string): string | null {
  if (!slug) return null;
  const decoded = decodeURIComponent(slug).replace(/-/g, ' ').trim().toLowerCase();
  const canonical = normalizeStateName(decoded);
  if (canonical) {
    // Title Case format for display
    return canonical
      .split(' ')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  }
  return null;
}

/**
 * Converts stream name to URL slug (e.g. "Arts & Science" -> "arts-and-science")
 */
export function slugifyStream(stream: string): string {
  return stream
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Resolves stream slug to standard stream name
 */
export function unslugifyStream(slug: string): string | null {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase();
  const map: Record<string, string> = {
    engineering: 'Engineering',
    medical: 'Medical',
    management: 'Management',
    'arts-and-science': 'Arts & Science',
    'arts-science': 'Arts & Science',
    sciences: 'Sciences',
    commerce: 'Commerce',
    law: 'Law',
    pharmacy: 'Pharmacy',
    agriculture: 'Agriculture',
    architecture: 'Architecture',
    design: 'Design',
    nursing: 'Nursing',
  };
  return map[normalized] || normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

/**
 * Geographic state adjacency map for internal cross-linking.
 */
export const STATE_NEIGHBORS_MAP: Record<string, string[]> = {
  Delhi: ['Haryana', 'Uttar Pradesh', 'Punjab', 'Rajasthan'],
  Maharashtra: ['Gujarat', 'Madhya Pradesh', 'Chhattisgarh', 'Telangana', 'Karnataka', 'Goa'],
  Karnataka: ['Maharashtra', 'Goa', 'Kerala', 'Tamil Nadu', 'Andhra Pradesh', 'Telangana'],
  'Tamil Nadu': ['Kerala', 'Karnataka', 'Andhra Pradesh', 'Puducherry'],
  'Uttar Pradesh': ['Delhi', 'Haryana', 'Rajasthan', 'Madhya Pradesh', 'Bihar', 'Uttarakhand'],
  'West Bengal': ['Bihar', 'Jharkhand', 'Odisha', 'Assam', 'Sikkim'],
  Telangana: ['Andhra Pradesh', 'Karnataka', 'Maharashtra', 'Chhattisgarh'],
  Gujarat: ['Rajasthan', 'Madhya Pradesh', 'Maharashtra'],
  Kerala: ['Tamil Nadu', 'Karnataka'],
  Rajasthan: ['Punjab', 'Haryana', 'Uttar Pradesh', 'Madhya Pradesh', 'Gujarat'],
  Punjab: ['Haryana', 'Himachal Pradesh', 'Rajasthan', 'Chandigarh'],
  'Madhya Pradesh': ['Uttar Pradesh', 'Rajasthan', 'Gujarat', 'Maharashtra', 'Chhattisgarh'],
  Haryana: ['Punjab', 'Himachal Pradesh', 'Rajasthan', 'Uttar Pradesh', 'Delhi'],
  Bihar: ['Uttar Pradesh', 'Jharkhand', 'West Bengal'],
  Odisha: ['West Bengal', 'Jharkhand', 'Chhattisgarh', 'Andhra Pradesh'],
  'Andhra Pradesh': ['Telangana', 'Odisha', 'Karnataka', 'Tamil Nadu'],
  Assam: ['Meghalaya', 'Arunachal Pradesh', 'Nagaland', 'Manipur', 'Mizoram', 'Tripura', 'West Bengal'],
  Uttarakhand: ['Uttar Pradesh', 'Himachal Pradesh', 'Haryana'],
  Jharkhand: ['Bihar', 'Uttar Pradesh', 'Chhattisgarh', 'Odisha', 'West Bengal'],
  'Himachal Pradesh': ['Punjab', 'Haryana', 'Uttarakhand'],
  Goa: ['Maharashtra', 'Karnataka'],
  Chhattisgarh: ['Madhya Pradesh', 'Maharashtra', 'Telangana', 'Odisha', 'Jharkhand', 'Uttar Pradesh'],
};

export function getNeighboringStates(stateName: string): string[] {
  return STATE_NEIGHBORS_MAP[stateName] || ['Delhi', 'Maharashtra', 'Karnataka', 'Tamil Nadu'];
}

/**
 * Deterministic, fact-grounded intro text template using real counts.
 * Strictly avoids generic marketing filler.
 */
export function generateDeterministicStateIntro(
  state: string,
  stats: {
    total: number;
    nirfCount: number;
    topInstitutions?: string[];
  },
  stream?: string
): string {
  const topNames =
    stats.topInstitutions && stats.topInstitutions.length > 0
      ? ` Top NIRF-ranked institutions include ${stats.topInstitutions.slice(0, 3).join(', ')}.`
      : '';

  if (stream) {
    return (
      `Discover ${stats.total.toLocaleString()} AISHE-listed ${stream} colleges and universities in ${state}. ` +
      `Features ${stats.nirfCount.toLocaleString()} institutions ranked by the Ministry of Education's National Institutional Ranking Framework (NIRF).` +
      topNames +
      ` Compare statutory-sourced annual fees, NIRF rank history, median placement packages, and entrance exam cutoffs below.`
    );
  }

  return (
    `Explore ${stats.total.toLocaleString()} AISHE-listed higher education institutions in ${state}, ` +
    `including ${stats.nirfCount.toLocaleString()} institutions recognized in official NIRF rankings.` +
    topNames +
    ` Access statutory AISHE details, approved programmes, tuition fees, and graduate placement data.`
  );
}

/**
 * 4. Structured Data: CollegeOrUniversity & EducationalOrganization JSON-LD
 * Strict Provenance Contract: Only include fields we ACTUALLY have. Never invent nulls or fake numbers.
 */
export function generateCollegeJsonLd(college: any, baseUrl = DEFAULT_SITE_BASE_URL): Record<string, any> {
  const url = `${baseUrl}/colleges/${college.slug}`;

  const schema: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': ['CollegeOrUniversity', 'EducationalOrganization'],
    name: college.name,
    url,
  };

  // Description built strictly from verified facts
  const locationStr = [college.city || college.district, college.state].filter(Boolean).join(', ');
  const descParts: string[] = [`${college.name} is an institution located in ${locationStr}, India.`];
  if (college.latestNirfRank) {
    descParts.push(`Ranked #${college.latestNirfRank} in NIRF ${college.latestNirfYear || 2024}.`);
  } else if (college.latestNirfBand) {
    descParts.push(`Ranked in NIRF Band ${college.latestNirfBand}.`);
  }
  if (college.aicteApproved) {
    descParts.push('Approved by AICTE.');
  }
  schema.description = descParts.join(' ');

  // Address
  const address: Record<string, any> = {
    '@type': 'PostalAddress',
    addressCountry: 'IN',
    addressRegion: college.state,
  };
  if (college.city) address.addressLocality = college.city;
  else if (college.district) address.addressLocality = college.district;
  if (college.pincode) address.postalCode = String(college.pincode);
  schema.address = address;

  // Established Year
  if (college.yearEstablished && typeof college.yearEstablished === 'number') {
    schema.foundingDate = String(college.yearEstablished);
  }

  // Official AISHE Registration Code
  if (college.aisheCode) {
    schema.identifier = college.aisheCode;
  }

  // Official College Website
  if (college.websiteUrl) {
    schema.sameAs = college.websiteUrl;
  }

  // AICTE accreditation
  if (college.aicteApproved) {
    schema.accreditationBody = 'All India Council for Technical Education (AICTE)';
  }

  // Programmes / Degrees Offered (only if verified)
  if (Array.isArray(college.programs) && college.programs.length > 0) {
    schema.hasOfferCatalog = {
      '@type': 'OfferCatalog',
      name: 'Academic Programmes',
      itemListElement: college.programs.slice(0, 15).map((p: any, idx: number) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'EducationalOccupationalProgram',
          name: p.name || p.programName || p.specialization,
          ...(p.degreeLevel && { educationalProgramMode: p.degreeLevel }),
        },
      })),
    };
  }

  return schema;
}

/**
 * BreadcrumbList Schema.org generator
 */
export function generateBreadcrumbJsonLd(breadcrumbs: Array<{ name: string; url: string }>): Record<string, any> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((b, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: b.name,
      item: b.url,
    })),
  };
}

/**
 * ItemList Schema.org generator for listing pages
 */
export function generateItemListJsonLd(
  items: Array<{ name: string; url: string; position: number; description?: string }>
): Record<string, any> {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: items.map((item) => ({
      '@type': 'ListItem',
      position: item.position,
      name: item.name,
      url: item.url,
      ...(item.description && { description: item.description }),
    })),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. SITEMAP CHUNKING & XML GENERATION
// ─────────────────────────────────────────────────────────────────────────────

export interface SitemapUrlEntry {
  loc: string;
  lastmod?: string;
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: number;
}

/**
 * Splits a list of URLs into chunks of at most maxChunkSize (default 5,000)
 */
export function chunkSitemapUrls<T>(urls: T[], maxChunkSize: number = MAX_SITEMAP_CHUNK_SIZE): T[][] {
  if (!urls || urls.length === 0) return [];
  const chunks: T[][] = [];
  for (let i = 0; i < urls.length; i += maxChunkSize) {
    chunks.push(urls.slice(i, i + maxChunkSize));
  }
  return chunks;
}

/**
 * Generates standard Sitemap Index XML referencing all chunk files
 */
export function buildSitemapIndexXml(chunkUrls: string[], lastmod?: string): string {
  const modDate = lastmod || new Date().toISOString().split('T')[0];
  const sitemapsXml = chunkUrls
    .map(
      (url) => `  <sitemap>
    <loc>${escapeXml(url)}</loc>
    <lastmod>${modDate}</lastmod>
  </sitemap>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapsXml}
</sitemapindex>`;
}

/**
 * Generates standard urlset XML for a sitemap chunk
 */
export function buildUrlsetXml(urls: SitemapUrlEntry[]): string {
  const urlEntriesXml = urls
    .map((entry) => {
      let block = `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>`;
      if (entry.lastmod) {
        block += `\n    <lastmod>${entry.lastmod}</lastmod>`;
      }
      if (entry.changefreq) {
        block += `\n    <changefreq>${entry.changefreq}</changefreq>`;
      }
      if (entry.priority !== undefined) {
        block += `\n    <priority>${entry.priority.toFixed(1)}</priority>`;
      }
      block += '\n  </url>';
      return block;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntriesXml}
</urlset>`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
