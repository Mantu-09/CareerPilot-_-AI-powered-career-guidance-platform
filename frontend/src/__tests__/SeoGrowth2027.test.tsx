/**
 * @vitest-environment node
 */

import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { getAllExamHubs, getExamHubBySlug } from '../content/exams/examHubData';
import {
  OFFICIAL_EXAM_REGISTRY,
  LAST_REGISTRY_VERIFICATION,
  getExamRegistryBySlug,
} from '../content/exams/examOfficialRegistry';
import {
  AD_ALLOWED_EXACT,
  AD_ALLOWED_EXAMS,
  AD_ALLOWED_CAREERS,
  AD_ALLOWED_GUIDES,
  isAdAllowedPath,
} from '../seo/adAllowList.shared.mjs';
import { REVERSIBLE_NOINDEX_FLAGS } from '../seo/noindexOverrides.shared.mjs';
import { getSEOMetadata } from '../seo/metadata/seoConfig';

describe('2027 Examination Growth, Freshness & Preservation Suite', () => {
  it('maintains a single official registry covering 26+ exams with valid portals and no empty websites', () => {
    expect(OFFICIAL_EXAM_REGISTRY.length).toBeGreaterThanOrEqual(25);
    expect(LAST_REGISTRY_VERIFICATION).toBe('2026-12-09');

    for (const rec of OFFICIAL_EXAM_REGISTRY) {
      expect(rec.officialUrl, `${rec.id} officialUrl`).toMatch(/^https:\/\//);
      expect(rec.conductingAuthority.length).toBeGreaterThan(3);
      expect(rec.verifiedScheduleSummary.length).toBeGreaterThan(10);
      if (rec.guideSlug) {
        expect(getExamHubBySlug(rec.guideSlug), `hub for ${rec.guideSlug}`).toBeDefined();
      }
    }

    expect(getExamRegistryBySlug('gate')?.officialUrl).toBe('https://gate2027.iitm.ac.in');
    expect(getExamRegistryBySlug('bitsat')?.officialUrl).toBe('https://www.bits-pilani.ac.in/admissions/');
    expect(getExamRegistryBySlug('cbse-boards')?.verifiedScheduleSummary).toContain('Feb 16, 2027');
  });

  it('enforces all 15 exam hubs meet CTR metadata length caps and indexable article schema', () => {
    const hubs = getAllExamHubs();
    expect(hubs).toHaveLength(15);

    const new2027Slugs = ['cuet-pg', 'mht-cet', 'viteee', 'xat', 'cbse-boards'];
    for (const s of new2027Slugs) {
      expect(getExamHubBySlug(s)).toBeDefined();
    }

    for (const h of hubs) {
      const meta = getSEOMetadata(`/exams/${h.slug}`);
      expect(meta.title.length, `${h.slug} title`).toBeLessThanOrEqual(60);
      expect(meta.description.length, `${h.slug} description`).toBeLessThanOrEqual(155);
      expect(meta.canonicalUrl).toBe(`https://careerpilot.software/exams/${h.slug}`);
      expect(meta.robots ?? 'index, follow').toBe('index, follow');
      const schemas = Array.isArray(meta.schema) ? meta.schema : [meta.schema];
      expect(schemas.some((s: any) => s?.['@type'] === 'Article')).toBe(true);
      expect(schemas.some((s: any) => s?.['@type'] === 'BreadcrumbList')).toBe(true);
      expect(schemas.some((s: any) => s?.['@type'] === 'FAQPage')).toBe(true);
    }
  });

  it('keeps new 2027 exam candidate pages strictly ad-free and preserves 32-page allowlist & 7 noindex flags', () => {
    const totalAllowed =
      AD_ALLOWED_EXACT.size +
      AD_ALLOWED_EXAMS.size +
      AD_ALLOWED_CAREERS.size +
      AD_ALLOWED_GUIDES.size;
    expect(totalAllowed).toBe(32);

    expect(Object.keys(REVERSIBLE_NOINDEX_FLAGS)).toHaveLength(7);
    expect(Object.values(REVERSIBLE_NOINDEX_FLAGS).every((v) => v === true)).toBe(true);

    for (const slug of ['cuet-pg', 'mht-cet', 'viteee', 'xat', 'cbse-boards']) {
      expect(isAdAllowedPath(`/exams/${slug}`), `/exams/${slug} must stay ad-free`).toBe(false);
    }
  });

  it('removes mobile viewport zoom lock (user-scalable=no) and preserves App.tsx route definitions', () => {
    const html = fs.readFileSync(path.resolve(__dirname, '../../public/index.html'), 'utf8');
    expect(html).not.toMatch(/user-scalable\s*=\s*no/i);

    const appTsx = fs.readFileSync(path.resolve(__dirname, '../App.tsx'), 'utf8');
    const routeCount = (appTsx.match(/<Route\s+path=/g) || []).length;
    expect(routeCount).toBeGreaterThanOrEqual(126);

    const sitemapXml = fs.readFileSync(path.resolve(__dirname, '../../public/sitemap.xml'), 'utf8');
    const sitemapUrls = (sitemapXml.match(/<loc>/g) || []).length;
    expect(sitemapUrls).toBe(54);
  });
});
