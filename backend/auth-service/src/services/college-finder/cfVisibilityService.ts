/**
 * College Finder — Visibility, Structured Data & Sitemap Service (Phase 13)
 *
 * Implements Phase 13 Task 4:
 *   • Dynamic sitemap generation prioritizing rich tool pages over thin listings.
 *   • Search indexability gating: Only colleges with data_completeness_score >= 50 or cutoffs get "index, follow".
 *   • Schema.org JSON-LD generators: Dataset, FAQPage, EducationalOrganization.
 *   • Public Read-Only API for researchers and AI assistants with rate limits & attribution.
 */

import { sequelize } from '../../config/database';
import { selectRows } from '../../models/college-finder/db-helpers';

export const COMPLETENESS_INDEX_THRESHOLD = 50;

/**
 * Returns robots meta tag directive based on college data completeness.
 * High-quality profiles with real cutoffs/fees are indexed; thin listings get noindex.
 */
export function getRobotsDirective(completenessScore: number, hasCutoffs: boolean = false): 'index, follow' | 'noindex, follow' {
  if (completenessScore >= COMPLETENESS_INDEX_THRESHOLD || hasCutoffs) {
    return 'index, follow';
  }
  return 'noindex, follow';
}

/**
 * Generates Schema.org EducationalOrganization structured data
 */
export function generateCollegeSchema(college: {
  name: string;
  slug: string;
  state: string;
  city?: string;
  websiteUrl?: string;
  latestNirfRank?: number | null;
  naacGrade?: string | null;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: college.name,
    url: `https://careerpilot.in/colleges/${college.slug}`,
    sameAs: college.websiteUrl || undefined,
    address: {
      '@type': 'PostalAddress',
      addressLocality: college.city || undefined,
      addressRegion: college.state,
      addressCountry: 'IN',
    },
    ...(college.latestNirfRank
      ? {
          award: `NIRF Rank #${college.latestNirfRank}`,
        }
      : {}),
  };
}

/**
 * Generates Schema.org Dataset structured data for cutoffs and placement series
 */
export function generateDatasetSchema(dataset: {
  title: string;
  description: string;
  url: string;
  spatialCoverage?: string;
  temporalCoverage?: string;
  sourceAuthority?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: dataset.title,
    description: dataset.description,
    url: dataset.url,
    creator: {
      '@type': 'Organization',
      name: dataset.sourceAuthority || 'Statutory Counselling Authorities of India',
    },
    license: 'https://careerpilot.in/colleges/data-and-methods',
    spatialCoverage: dataset.spatialCoverage || 'India',
    temporalCoverage: dataset.temporalCoverage || '2022/2026',
    isAccessibleForFree: true,
  };
}

/**
 * Generates Schema.org FAQPage structured data for counselling hubs
 */
export function generateFaqSchema(faqs: Array<{ question: string; answer: string }>) {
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
 * Generates XML sitemap of all indexable colleges, counselling hubs, and tool pages.
 */
export async function generateSitemapXml(baseUrl: string = 'https://careerpilot.in'): Promise<string> {
  const colleges = await selectRows<{
    slug: string;
    updated_at: Date;
    data_completeness_score: number;
    cutoff_count: string | number;
  }>(
    sequelize,
    `SELECT 
       c.slug, 
       c.updated_at, 
       c.data_completeness_score,
       COUNT(cut.id) as cutoff_count
     FROM cf_colleges c
     LEFT JOIN cf_cutoffs cut ON c.id = cut.college_id
     WHERE c.status = 'active'
     GROUP BY c.id, c.slug, c.updated_at, c.data_completeness_score
     HAVING c.data_completeness_score >= :threshold OR COUNT(cut.id) > 0
     ORDER BY c.data_completeness_score DESC
     LIMIT 50000;`,
    { threshold: COMPLETENESS_INDEX_THRESHOLD }
  );

  const hubSlugs = ['josaa', 'neet', 'mht-cet', 'kcet', 'tnea', 'wbjee', 'uptac', 'clat', 'du-csas'];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

  // 1. Core Tool and Transparency Pages (Priority 1.0)
  const corePages = [
    { loc: `${baseUrl}/colleges`, priority: '1.0', changefreq: 'daily' },
    { loc: `${baseUrl}/colleges/predictor`, priority: '1.0', changefreq: 'weekly' },
    { loc: `${baseUrl}/colleges/counselling`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${baseUrl}/colleges/data-and-methods`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${baseUrl}/colleges/compare`, priority: '0.8', changefreq: 'weekly' },
  ];

  for (const p of corePages) {
    xml += `  <url>\n    <loc>${p.loc}</loc>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>\n`;
  }

  // 2. Counselling Hub Pages (Priority 0.9)
  for (const hub of hubSlugs) {
    xml += `  <url>\n    <loc>${baseUrl}/colleges/counselling/${hub}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.9</priority>\n  </url>\n`;
  }

  // 3. College Detail & Dedicated Tool Pages (Priority 0.7 - 0.8)
  for (const c of colleges) {
    const lastmod = c.updated_at ? new Date(c.updated_at).toISOString().split('T')[0] : '2026-11-10';
    xml += `  <url>\n    <loc>${baseUrl}/colleges/${c.slug}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
    
    // Add sub-tool pages for colleges with cutoffs
    if (Number(c.cutoff_count) > 0) {
      xml += `  <url>\n    <loc>${baseUrl}/colleges/${c.slug}/cutoffs</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>\n`;
      xml += `  <url>\n    <loc>${baseUrl}/colleges/${c.slug}/roi</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>\n`;
    }
  }

  xml += `</urlset>`;
  return xml;
}
