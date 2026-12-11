/**
 * @vitest-environment jsdom
 * Automated GSC & Technical SEO Remediation Regression Suite
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import fs from 'node:fs';
import path from 'node:path';

import { getSEOMetadata, SEO_CONFIG } from '../seo/metadata/seoConfig';
import { slugifyGuideCategory, resolveGuideCategory, GUIDE_CATEGORIES } from '../seo/guideCategorySlug.shared.mjs';
import { getAllGuides, getPublishedGuides } from '../content/guides';
import { REVERSIBLE_NOINDEX_FLAGS } from '../seo/noindexOverrides.shared.mjs';
import {
  AD_ALLOWED_EXACT,
  AD_ALLOWED_EXAMS,
  AD_ALLOWED_CAREERS,
  AD_ALLOWED_GUIDES,
} from '../seo/adAllowList.shared.mjs';
import SEORouter from '../seo/components/SEORouter';
import collegeProfile from '../../api/college-profile.mjs';
import notesStream from '../../api/notes-stream.mjs';
import contentDates from '../seo/content-dates.json';
import { getFAQSchema, getSoftwareApplicationSchema } from '../seo/schemas/schemaGenerators';
import { generateDeterministicStateIntro } from '../features/college-finder/utils/seoHelpers';

function createMockRes() {
  const headers: Record<string, string> = {};
  let statusCode = 200;
  let body = '';
  return {
    headers,
    statusCode,
    setHeader(key: string, val: string) {
      headers[key.toLowerCase()] = val;
    },
    getHeader(key: string) {
      return headers[key.toLowerCase()];
    },
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    end(content?: string) {
      body = content || '';
      return this;
    },
    getBody() {
      return body;
    },
  };
}

describe('GSC & Technical SEO Remediation Regression Tests', () => {
  const originalFetch = global.fetch;
  const originalEnv = { ...process.env };

  beforeEach(() => {
    document.head.innerHTML = '';
  });

  afterEach(() => {
    global.fetch = originalFetch;
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it('P0-1: exact SEO_CONFIG routes take precedence over /papers/* wildcard', () => {
    const jee2024 = getSEOMetadata('/papers/jee-main-2024');
    expect(jee2024.title).toContain('JEE Main 2024');
    expect(jee2024.canonicalUrl).toBe('https://careerpilot.software/papers/jee-main-2024');
    expect(jee2024.robots).toBe('index, follow');
    expect(Array.isArray(jee2024.schema)).toBe(true);
    const types = (jee2024.schema || []).map((s: any) => s['@type']);
    expect(types).toContain('BreadcrumbList');
    expect(types).toContain('Article');

    // Reversible noindex papers retain intentional noindex while keeping curated titles
    const neet2025 = getSEOMetadata('/papers/neet-ug-2025');
    expect(neet2025.title).toContain('NEET UG 2025');
    expect(neet2025.robots).toBe('noindex, follow');

    // Non-curated papers category receives explicit noindex, follow
    const unknownCat = getSEOMetadata('/papers/cat');
    expect(unknownCat.robots).toBe('noindex, follow');
  });

  it('P0-1b: /colleges/data-and-methods uses self-canonical while keeping noindex, follow', () => {
    const meta = getSEOMetadata('/colleges/data-and-methods');
    expect(meta.canonicalUrl).toBe('https://careerpilot.software/colleges/data-and-methods');
    expect(meta.robots).toBe('noindex, follow');
  });

  it('P0-2: standardizes guide category slugs across guide helpers, seoConfig, and Vercel 301s', () => {
    expect(slugifyGuideCategory('Choosing a Stream and Career')).toBe('choosing-a-stream-and-career');
    expect(slugifyGuideCategory('College Selection')).toBe('college-selection');
    expect(slugifyGuideCategory('Job Search & Career Launch')).toBe('job-search-and-career-launch');
    expect(GUIDE_CATEGORIES).toHaveLength(3);

    expect(resolveGuideCategory('job%20search%20%26%20career%20launch')?.slug).toBe('job-search-and-career-launch');
    expect(resolveGuideCategory('college%20selection')?.slug).toBe('college-selection');

    const catMeta = getSEOMetadata('/guides/category/job%20search%20%26%20career%20launch');
    expect(catMeta.canonicalUrl).toBe('https://careerpilot.software/guides/category/job-search-and-career-launch');
    expect(catMeta.robots).toBe('noindex, follow');

    const guideMeta = getSEOMetadata('/guides/fresher-resume-guide-india');
    const breadcrumb = (guideMeta.schema || []).find((s: any) => s['@type'] === 'BreadcrumbList');
    expect(breadcrumb?.itemListElement?.[2]?.item).toBe(
      'https://careerpilot.software/guides/category/job-search-and-career-launch'
    );

    const feVercel = JSON.parse(
      fs.readFileSync(path.resolve(__dirname, '../../vercel.json'), 'utf8')
    );
    const rootVercel = JSON.parse(
      fs.readFileSync(path.resolve(__dirname, '../../../vercel.json'), 'utf8')
    );
    expect(feVercel.redirects).toEqual(rootVercel.redirects);
    const redirectSources = new Set(feVercel.redirects.map((r: any) => r.source));
    expect(redirectSources.has('/guides/category/college%20selection')).toBe(true);
    expect(redirectSources.has('/guides/category/choosing%20a%20stream%20and%20career')).toBe(true);
    expect(redirectSources.has('/guides/category/job%20search%20%26%20career%20launch')).toBe(true);
  });

  it('P0-3: SEORouter deduplicates static head tags while preserving site verification & AdSense metas', async () => {
    document.head.innerHTML = `
      <meta name="google-site-verification" content="verify-token" />
      <meta name="msvalidate.01" content="bing-token" />
      <meta name="google-adsense-account" content="ca-pub-test" />
      <link rel="canonical" href="https://careerpilot.software" />
      <meta name="robots" content="index, follow" />
      <meta name="description" content="stale static description" />
      <script type="application/ld+json">{"@type":"WebSite"}</script>
    `;

    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={['/about']}>
          <SEORouter />
        </MemoryRouter>
      </HelmetProvider>
    );

    await waitFor(() => {
      const canonicals = document.head.querySelectorAll('link[rel="canonical"]');
      expect(canonicals.length).toBe(1);
      expect(canonicals[0].getAttribute('href')).toBe('https://careerpilot.software/about');
      expect(document.head.querySelectorAll('meta[name="robots"]').length).toBe(1);
      expect(document.head.querySelectorAll('meta[name="description"]').length).toBe(1);
    });

    expect(document.head.querySelector('meta[name="google-site-verification"]')?.getAttribute('content')).toBe('verify-token');
    expect(document.head.querySelector('meta[name="msvalidate.01"]')?.getAttribute('content')).toBe('bing-token');
    expect(document.head.querySelector('meta[name="google-adsense-account"]')?.getAttribute('content')).toBe('ca-pub-test');
  });

  it('P0-3b: unknown 404 route emits noindex, nofollow with zero canonical tag', async () => {
    document.head.innerHTML = `<link rel="canonical" href="https://careerpilot.software" />`;

    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={['/non-existent-route-xyz']}>
          <SEORouter />
        </MemoryRouter>
      </HelmetProvider>
    );

    await waitFor(() => {
      expect(document.head.querySelectorAll('link[rel="canonical"]').length).toBe(0);
      const robots = document.head.querySelector('meta[name="robots"]');
      expect(robots?.getAttribute('content')).toBe('noindex, nofollow');
    });
  });

  it('P1-1: 404.html and api/college-profile.mjs never emit hardcoded homepage canonical', async () => {
    const raw404 = fs.readFileSync(path.resolve(__dirname, '../../public/404.html'), 'utf8');
    expect(raw404).not.toMatch(/rel=["']canonical["']/i);

    process.env.SUPABASE_ANON_KEY = 'test-anon-key';
    process.env.SUPABASE_URL = 'https://test.supabase.co';
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [{ id: '1', slug: 'indian-institute-of-technology-bombay' }],
    } as any);

    const req = { method: 'GET', query: { slug: 'indian-institute-of-technology-bombay' } };
    const res = createMockRes();
    await collegeProfile(req, res);
    expect(res.statusCode).toBe(200);
    expect(res.getBody()).toContain('https://careerpilot.software/colleges/indian-institute-of-technology-bombay');
    expect(res.getBody()).toMatch(/<meta\s+name="description"\s+content="[^"]*Indian Institute of Technology/i);
    expect(res.getBody()).toContain('property="og:url" content="https://careerpilot.software/colleges/indian-institute-of-technology-bombay"');
  });

  it('P2-1: Phase 2 CTR titles (<=60 chars), descriptions (<=155 chars), and unknown career fallback', () => {
    const ctrPaths = [
      '/',
      '/exams/gate',
      '/exams/cat',
      '/exams/bitsat',
      '/exams/cuet-ug',
      '/careers/software-engineer',
      '/careers/data-scientist',
      '/careers/chartered-accountant',
    ];
    for (const p of ctrPaths) {
      const m = getSEOMetadata(p);
      expect(m.title.length, `${p} title length`).toBeLessThanOrEqual(60);
      expect(m.description.length, `${p} desc length`).toBeLessThanOrEqual(155);
      expect(m.robots ?? 'index, follow').toBe('index, follow');
    }

    expect(getSEOMetadata('/exams/gate').title).toContain('GATE');
    expect(getSEOMetadata('/careers/software-engineer').title).toContain('Software Engineer');

    const cuetMeta = getSEOMetadata('/exams/cuet-ug');
    expect(cuetMeta.description).toContain('13 languages');
    expect(cuetMeta.description).toContain('23 domain subjects');
    expect(cuetMeta.description).toContain('1 General Aptitude Test');
    expect(cuetMeta.description).not.toContain('27 domain');

    const unknownCareer = getSEOMetadata('/careers/nonexistent-role-xyz');
    expect(unknownCareer.canonicalUrl).toBe('https://careerpilot.software/career-roadmaps');
    expect(unknownCareer.robots).toBe('noindex, follow');
  });

  it('P1-1b: api/notes-stream.mjs returns 200 on valid stream and real 404 on unknown stream', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        data: [{ id: '1', name: 'Engineering & CSE', slug: 'engineeringcse' }],
      }),
    } as any);

    const okRes = createMockRes();
    await notesStream({ method: 'GET', query: { slug: 'engineeringcse' } }, okRes);
    expect(okRes.statusCode).toBe(200);
    expect(okRes.getHeader('x-robots-tag')).toBe('noindex, follow');
    expect(okRes.getBody()).toContain('https://careerpilot.software/notes/engineeringcse');

    const missRes = createMockRes();
    await notesStream({ method: 'GET', query: { slug: 'bogus-notes-stream-999' } }, missRes);
    expect(missRes.statusCode).toBe(404);
    expect(missRes.getHeader('x-robots-tag')).toBe('noindex, nofollow');
    expect(missRes.getBody()).not.toMatch(/rel=["']canonical["']/i);
  });

  it('P1 & P2: schema truthfulness, provenance dates, and AdSense/sitemap preservation invariants hold', () => {
    const totalAdAllowed =
      AD_ALLOWED_EXACT.size +
      AD_ALLOWED_EXAMS.size +
      AD_ALLOWED_CAREERS.size +
      AD_ALLOWED_GUIDES.size;
    expect(totalAdAllowed).toBe(32);
    expect(Object.keys(REVERSIBLE_NOINDEX_FLAGS)).toHaveLength(7);
    expect(Object.values(REVERSIBLE_NOINDEX_FLAGS).every((v) => v === true)).toBe(true);
    expect(SEO_CONFIG['/guides']).toBeDefined();

    // Preserves authentic source dates
    expect((contentDates as Record<string, string>)['/papers/jee-main-2024']).toBe('2026-11-24');
    expect((contentDates as Record<string, string>)['/privacy-policy']).toBe('2026-11-28');
    expect((contentDates as Record<string, string>)['/exams/jee-main']).toBe('2026-12-09');
    expect((contentDates as Record<string, string>)['/guides/fresher-resume-guide-india']).toBe('2026-12-01');

    // Schema & state intro avoid unverified tutor/cutoff claims
    const softApp = getSoftwareApplicationSchema();
    expect(softApp.featureList).not.toContain('Home Tutor Finder');
    expect(softApp.featureList).not.toContain('Student Accommodation Finder');
    const faqText = JSON.stringify(getFAQSchema());
    expect(faqText).not.toContain('filter by location, courses offered, fees, placement records');
    const stateIntro = generateDeterministicStateIntro('Maharashtra', { total: 500, nirfCount: 20 });
    expect(stateIntro).toContain('wherever verified');

    // opensearch references existing logo192.png instead of 404 logo-square.png
    const opensearch = fs.readFileSync(path.resolve(__dirname, '../../public/opensearch.xml'), 'utf8');
    expect(opensearch).not.toContain('logo-square.png');
    expect(opensearch).toContain('logo192.png');

    // All 12 published guides remain intact
    expect(getAllGuides().length).toBeGreaterThanOrEqual(12);
    expect(getPublishedGuides().length).toBeGreaterThanOrEqual(12);
  });
});
