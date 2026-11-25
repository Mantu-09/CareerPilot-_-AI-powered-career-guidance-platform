import { describe, it, expect, afterEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('College Predictor SEO Indexing Gate (CF_PREDICTOR_DATA_READY)', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.resetModules();
  });

  it('keeps /colleges/predictor as noindex, follow in seoConfig even when CF_INDEX_COLLEGES=true', async () => {
    process.env.CF_INDEX_COLLEGES = 'true';
    delete process.env.CF_PREDICTOR_DATA_READY;
    vi.resetModules();

    const { SEO_CONFIG, getSEOMetadata } = await import('../seo/metadata/seoConfig');
    expect(SEO_CONFIG['/colleges/predictor'].robots).toBe('noindex, follow');
    expect(getSEOMetadata('/colleges/predictor').robots).toBe('noindex, follow');

    process.env.CF_PREDICTOR_DATA_READY = 'false';
    expect(getSEOMetadata('/colleges/predictor').robots).toBe('noindex, follow');
  });

  it('switches /colleges/predictor to index, follow in seoConfig only when CF_PREDICTOR_DATA_READY=true', async () => {
    process.env.CF_INDEX_COLLEGES = 'false';
    process.env.CF_PREDICTOR_DATA_READY = 'true';
    vi.resetModules();

    const { SEO_CONFIG, getSEOMetadata } = await import('../seo/metadata/seoConfig');
    expect(SEO_CONFIG['/colleges/predictor'].robots).toBe('index, follow');
    expect(getSEOMetadata('/colleges/predictor').robots).toBe('index, follow');
  });

  it('gates postbuild.js /colleges/predictor robots directive on CF_PREDICTOR_DATA_READY rather than CF_INDEX_COLLEGES', () => {
    const postbuildSource = fs.readFileSync(path.resolve(__dirname, '../../postbuild.js'), 'utf8');
    expect(postbuildSource).toContain("const CF_PREDICTOR_DATA_READY = process.env.CF_PREDICTOR_DATA_READY === 'true';");

    const predictorBlockMatch = postbuildSource.match(/path:\s*'\/colleges\/predictor'[\s\S]*?schema:\s*\{/);
    expect(predictorBlockMatch).not.toBeNull();
    const block = predictorBlockMatch![0];
    expect(block).toContain("robots: CF_PREDICTOR_DATA_READY ? 'index, follow' : 'noindex, follow'");
    expect(block).not.toContain('CF_INDEX_COLLEGES');
    // Sitemap filter automatically skips any route whose robots contains 'noindex'
    expect(postbuildSource).toContain("/noindex/.test(route.robots || '') || /noindex/.test(meta.robots || '')");
  });
});
