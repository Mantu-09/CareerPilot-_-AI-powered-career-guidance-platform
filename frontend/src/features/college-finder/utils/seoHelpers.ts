/**
 * College Finder — Frontend SEO, Sitemaps & Structured Data Helpers (Prompt 12)
 *
 * Implements deterministic SEO logic without thin content or generic filler:
 *   • Indexing rule: page is indexable iff dataCompletenessScore >= threshold (default 40)
 *   • Structured data (JSON-LD: CollegeOrUniversity, EducationalOrganization, BreadcrumbList)
 *   • Geographic state adjacency map for internal cross-linking
 */

export const DEFAULT_COMPLETENESS_INDEX_THRESHOLD = 40;
export const DEFAULT_SITE_BASE_URL = 'https://careerpilot.software';

/**
 * 1. Indexing Rule:
 * A college page is indexable ONLY if data_completeness_score >= threshold (default 40).
 * Otherwise renders with noindex, follow.
 */
export function isCollegeIndexable(
  completenessScore: number | null | undefined,
  threshold: number = DEFAULT_COMPLETENESS_INDEX_THRESHOLD
): boolean {
  if (completenessScore === null || completenessScore === undefined || isNaN(completenessScore)) {
    return false;
  }
  return completenessScore >= threshold;
}

/**
 * Listing Indexing Rule:
 * Programmatic listing pages are indexable only if they contain at least 1 college.
 */
export function isListingIndexable(
  totalCollegesCount: number,
  avgCompletenessScore?: number,
  threshold: number = DEFAULT_COMPLETENESS_INDEX_THRESHOLD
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
 * Converts a canonical state name to a URL slug (e.g. "Uttar Pradesh" -> "uttar-pradesh")
 */
export function slugifyState(stateName: string): string {
  return stateName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Converts a state slug back to title case (e.g. "uttar-pradesh" -> "Uttar Pradesh")
 */
export function unslugifyState(slug: string): string {
  if (!slug) return '';
  const decoded = decodeURIComponent(slug).replace(/-/g, ' ').trim();
  return decoded
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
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
export function unslugifyStream(slug: string): string {
  if (!slug) return '';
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
      ` Review AISHE institutional profiles and published NIRF rankings below; fee, cutoff, and placement datasets appear wherever verified.`
    );
  }

  return (
    `Explore ${stats.total.toLocaleString()} AISHE-listed higher education institutions in ${state}, ` +
    `including ${stats.nirfCount.toLocaleString()} institutions recognized in official NIRF rankings.` +
    topNames +
    ` Access statutory AISHE institutional profiles and published NIRF rankings below; fee, cutoff, and placement records are displayed wherever verified.`
  );
}

/**
 * Structured Data: CollegeOrUniversity & EducationalOrganization JSON-LD
 * Strict Provenance Contract: Only include fields we ACTUALLY have.
 */
export function generateCollegeJsonLd(college: any, baseUrl = DEFAULT_SITE_BASE_URL): Record<string, any> {
  const url = `${baseUrl}/colleges/${college.slug}`;

  const schema: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': ['CollegeOrUniversity', 'EducationalOrganization'],
    name: college.name,
    url,
  };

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

  const address: Record<string, any> = {
    '@type': 'PostalAddress',
    addressCountry: 'IN',
    addressRegion: college.state,
  };
  if (college.city) address.addressLocality = college.city;
  else if (college.district) address.addressLocality = college.district;
  if (college.pincode) address.postalCode = String(college.pincode);
  schema.address = address;

  if (college.yearEstablished && typeof college.yearEstablished === 'number') {
    schema.foundingDate = String(college.yearEstablished);
  }

  if (college.aisheCode) {
    schema.identifier = college.aisheCode;
  }

  if (college.websiteUrl) {
    schema.sameAs = college.websiteUrl;
  }

  if (college.aicteApproved) {
    schema.accreditationBody = 'All India Council for Technical Education (AICTE)';
  }

  if (Array.isArray(college.programs) && college.programs.length > 0) {
    schema.hasOfferCatalog = {
      '@type': 'OfferCatalog',
      name: 'Academic Programmes',
      itemListElement: college.programs.slice(0, 15).map((p: any) => ({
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
 * ItemList Schema.org generator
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

// ─── Comprehensive SEO Additions (Prompt 12 Gaps) ────────────────────────────

/**
 * FAQPage JSON-LD schema generator.
 * Use on programmatic listing pages to capture featured snippets.
 */
export function generateFaqJsonLd(
  faqs: Array<{ question: string; answer: string }>
): Record<string, any> {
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
 * WebSite + SearchAction JSON-LD — enables Google Sitelinks Searchbox.
 */
export function generateWebSiteJsonLd(baseUrl: string): Record<string, any> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'CareerPilot',
    url: baseUrl,
    description: "India's statutory-sourced college directory with NIRF rankings, fees, cutoffs, and placement data.",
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
 * Import type alias for fee items — avoids circular import by using inline interface.
 */
interface FeeItemForJsonLd {
  feeType: string;
  amountInr: number;
  academicYear: string;
  studentCategory: string;
  year?: number;
}

/**
 * tuitionCost PriceSpecification JSON-LD.
 * Returns null when no relevant fee items are present (no phantom data).
 */
export function generateTuitionCostJsonLd(
  feeItems: FeeItemForJsonLd[],
  currency = 'INR'
): Record<string, any> | null {
  const relevant = feeItems.filter((f) =>
    ['tuition', 'total', 'annual', 'course'].some((k) => (f.feeType || '').toLowerCase().includes(k))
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
    priceCurrency: currency,
    description: `${latest.feeType} fee (${latest.academicYear}) for ${latest.studentCategory || 'General'} category`,
  };
}

/**
 * Build prev/next pagination canonical link hrefs.
 * Returns null for boundary pages.
 */
export function buildRelCanonicalPagination(
  baseUrl: string,
  page: number,
  totalPages: number
): { prev: string | null; next: string | null } {
  if (totalPages <= 1) return { prev: null, next: null };
  const prev = page > 1 ? `${baseUrl}?page=${page - 1}` : null;
  const next = page < totalPages ? `${baseUrl}?page=${page + 1}` : null;
  return { prev, next };
}

/**
 * Build a canonical URL from a path + URLSearchParams, keeping only allowedParams.
 * Always strips non-allowed query parameters.
 */
export function buildCanonicalUrl(
  path: string,
  allowedParams: string[],
  searchParams: URLSearchParams
): string {
  const filtered = new URLSearchParams();
  for (const key of allowedParams) {
    const val = searchParams.get(key);
    if (val !== null && val !== '') {
      filtered.set(key, val);
    }
  }
  const qs = filtered.toString();
  return qs ? `${path}?${qs}` : path;
}
