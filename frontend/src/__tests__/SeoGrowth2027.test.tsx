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
  getEffectiveVerificationStatus,
} from '../content/exams/examOfficialRegistry';
import { renderToStaticMarkup } from 'react-dom/server';
import CardRenderer from '../components/chat/CardRenderer';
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
    expect(LAST_REGISTRY_VERIFICATION).toBe('2026-12-12');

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
    expect(getExamRegistryBySlug('cbse-boards')?.publishedDate).toBe('2026-11-06');
    expect(getExamRegistryBySlug('cmat')?.verificationStatus).toBe('Registration open');
  });

  it('enforces all 19 exam hubs meet CTR metadata length caps, tool accuracy and indexable article schema', () => {
    const hubs = getAllExamHubs();
    expect(hubs).toHaveLength(19);

    const new2027Slugs = ['cuet-pg', 'mht-cet', 'viteee', 'xat', 'cbse-boards', 'comedk', 'iit-jam', 'cmat', 'ailet'];
    for (const s of new2027Slugs) {
      expect(getExamHubBySlug(s)).toBeDefined();
    }

    // Verify shifted-by-one career roadmap CTA regressions stay fixed
    expect(getExamHubBySlug('neet-ug')?.relatedPlatformTools.some((t) => t.href.includes('doctor'))).toBe(true);
    expect(getExamHubBySlug('neet-ug')?.relatedPlatformTools.some((t) => t.href.includes('software-engineer'))).toBe(false);
    expect(getExamHubBySlug('gate')?.relatedPlatformTools.some((t) => t.href.includes('doctor'))).toBe(false);
    expect(getExamHubBySlug('upsc-cse')?.relatedPlatformTools.some((t) => t.href.includes('civil-services'))).toBe(true);
    expect(getExamHubBySlug('upsc-cse')?.relatedPlatformTools.some((t) => t.href.includes('chartered-accountant'))).toBe(false);
    expect(getExamHubBySlug('jee-advanced')?.relatedPlatformTools.some((t) => t.href.includes('/tools/rank-predictor'))).toBe(false);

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

    for (const slug of ['cuet-pg', 'mht-cet', 'viteee', 'xat', 'cbse-boards', 'comedk', 'iit-jam', 'cmat', 'ailet']) {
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

  it('provides non-auto-publishing freshness diffing, WAF-403 handling, and SHA-256 notice fingerprinting', async () => {
    const mod = await import('../../scripts/check-exam-sources.mjs');
    const regSrc = fs.readFileSync(path.resolve(__dirname, '../content/exams/examOfficialRegistry.ts'), 'utf8');
    const extracted = mod.extractRegistrySources(regSrc);
    expect(extracted.length).toBeGreaterThanOrEqual(42);

    const fp1 = mod.extractNoticeFingerprint('<html><title>NTA JEE Main</title><body>Apply online January 2027</body></html>');
    const fp2 = mod.extractNoticeFingerprint('<html><title>NTA JEE Main</title><body>Admit card released Jan 13 2027</body></html>');
    expect(fp1.contentHash).not.toBe(fp2.contentHash);
    expect(fp2.detectedKeywords).toContain('admit card');

    const diff = mod.evaluateFreshnessDiff(
      [
        { id: 'cmat', name: 'CMAT 2027', officialUrl: 'https://exams.nta.ac.in/CMAT/', nextReviewDate: '2026-12-09', verificationStatus: 'Registration open', httpStatus: 200, contentHash: fp2.contentHash, detectedKeywords: ['apply online'] },
        { id: 'nta-waf', name: 'Sample WAF Portal', officialUrl: 'https://example.gov.in/', nextReviewDate: '2027-02-01', verificationStatus: 'Officially announced', httpStatus: 403, contentHash: fp1.contentHash },
      ],
      { 'https://exams.nta.ac.in/CMAT/': { contentHash: fp1.contentHash } },
      '2026-12-09'
    );
    expect(diff.summary.auto_published).toBe(0);
    expect(diff.proposedUpdates).toHaveLength(1);
    expect(diff.proposedUpdates[0].requiresHumanApproval).toBe(true);
    expect(diff.wafManualChecks).toHaveLength(1);
  });

  it('enforces coherent 5-stage publication policy instead of sitemap omission alone', async () => {
    const policyMod = await import('../seo/publicationPolicy.shared.mjs');
    const candidate = policyMod.getPublicationPolicyForPath('/exams/cuet-pg', {
      isInDefaultSitemap: true,
      isIntentionalNoindex: false,
      allowSitemapExpansion: false,
    });
    expect(candidate.stage).toBe(policyMod.PUBLICATION_STAGE.PUBLISHED_AWAITING_SITEMAP);
    expect(candidate.robots).toBe('index, follow');
    expect(candidate.allowSitemapInclusion).toBe(false);

    const expanded = policyMod.getPublicationPolicyForPath('/exams/cuet-pg', {
      isInDefaultSitemap: true,
      isIntentionalNoindex: false,
      allowSitemapExpansion: true,
    });
    expect(expanded.allowSitemapInclusion).toBe(true);

    const baseProd = policyMod.getPublicationPolicyForPath('/exams/jee-main', {
      isInDefaultSitemap: true,
      isIntentionalNoindex: false,
      allowSitemapExpansion: false,
    });
    expect(baseProd.stage).toBe(policyMod.PUBLICATION_STAGE.APPROVED_PUBLIC_INDEXED);
    expect(baseProd.allowSitemapInclusion).toBe(true);

    const noindex = policyMod.getPublicationPolicyForPath('/login', {
      isInDefaultSitemap: false,
      isIntentionalNoindex: true,
      allowSitemapExpansion: true,
    });
    expect(noindex.stage).toBe(policyMod.PUBLICATION_STAGE.INTENTIONALLY_NOINDEX);
    expect(noindex.robots).toBe('noindex, follow');
    expect(noindex.allowSitemapInclusion).toBe(false);
  });

  it('keeps lightweight examHubSeoMeta.generated.json synchronized with source hubs & index.html pauses pre-consent ads', () => {
    const seoMetaPath = path.resolve(__dirname, '../content/exams/examHubSeoMeta.generated.json');
    const seoMeta = JSON.parse(fs.readFileSync(seoMetaPath, 'utf8'));
    expect(seoMeta.directory).toHaveLength(19);
    const chunkFiles = fs.readdirSync(path.resolve(__dirname, '../content/exams/chunks')).filter((f) => f.endsWith('.json'));
    expect(chunkFiles).toHaveLength(19);

    const indexHtml = fs.readFileSync(path.resolve(__dirname, '../../index.html'), 'utf8');
    expect(indexHtml).toMatch(/window\.adsbygoogle\.pauseAdRequests\s*=\s*1/);
    expect(indexHtml).toMatch(/gtag\('consent',\s*'default'/);
    expect(indexHtml).toMatch(/ad_storage:\s*'denied'/);
    expect(indexHtml).toMatch(/region:\s*EEA_UK_CH/);
  });

  it('enforces deadline expiry and safe ExamCard rendering (unannounced dates, applicant seats stripped, invalid links fallback)', () => {
    const xat = OFFICIAL_EXAM_REGISTRY.find((r) => r.id === 'xat')!;
    expect(xat.verificationStatus).toBe('Status pending review (deadline passed)');
    expect(getEffectiveVerificationStatus(xat, '2026-12-12')).toBe('Status pending review (deadline passed)');
    const cmat = OFFICIAL_EXAM_REGISTRY.find((r) => r.id === 'cmat')!;
    expect(getEffectiveVerificationStatus(cmat, '2026-12-20')).toBe('Registration open');
    expect(getEffectiveVerificationStatus(cmat, '2026-12-21')).toBe('Status pending review (deadline passed)');

    const html = renderToStaticMarkup(
      CardRenderer({
        rawJson: JSON.stringify({
          type: 'exam_card',
          exam_name: 'NEET UG 2027',
          exam_date: null,
          registration_deadline: 'Awaiting official notification',
          status: 'Awaiting official announcement',
          seats: '24+ lakh applicants',
          official_source: 'https://neet.nta.nic.in',
          calendar_link: '/exams/neet-ug',
        }),
      }) as any
    );
    expect(html).toContain('Awaiting official announcement');
    expect(html).not.toContain('24+ lakh applicants');
    expect(html).not.toContain('Registration closes in');
    expect(html).toContain('https://neet.nta.nic.in');
  });
});
