import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const {
  extractRootHashSlice,
  computeRootHashFromHtml,
  resolveSitemapLastmod,
  validateSitemapDates,
  stableStringify,
} = require('../../scripts/content-hash.cjs');

describe('Content Hash & Sitemap Lastmod Determinism', () => {
  it('produces identical hash for LF and CRLF line endings on the same HTML fixture', () => {
    const lfFixture = [
      '<!doctype html>',
      '<html lang="en-IN">',
      '<head><title>Test</title></head>',
      '<body>',
      '  <div id="root"><main><h1>JEE Main</h1><p>Dates checked on <!-- -->2026-11-26</p><img src="/assets/hero-a1B2c3D4.png" /></main></div>',
      '',
      '    <!-- GA4 — deep-deferred 3s after page load -->',
      '    <nav id="seo-internal-links"><a href="/exams">Exams</a></nav>',
      '    <script type="module" src="/assets/index-XyZ12345.js"></script>',
      '</body>',
      '</html>',
      '',
    ].join('\n');

    const crlfFixture = lfFixture.replace(/\n/g, '\r\n');

    expect(lfFixture).not.toBe(crlfFixture);
    expect(extractRootHashSlice(lfFixture)).toBe(extractRootHashSlice(crlfFixture));
    expect(computeRootHashFromHtml(lfFixture)).toBe(computeRootHashFromHtml(crlfFixture));
    expect(computeRootHashFromHtml(lfFixture)).toMatch(/^sha256:[a-f0-9]{64}$/);
  });

  it('strips volatile asset hashes and HTML comments while detecting real content edits', () => {
    const baseHtml =
      '<body><div id="root"><main><h1>Exam Guide</h1><img src="/assets/banner-AaBb1122.webp" /><p>Checked on <!-- -->2026-11-26</p></main></div>\r\n<!-- GA4 comment -->\r\n<script src="/assets/main-AaBb1122.js"></script></body>';
    const rebuiltAssetHtml =
      '<body><div id="root"><main><h1>Exam Guide</h1><img src="/assets/banner-ZzYy9988.webp" /><p>Checked on 2026-11-26</p></main></div>\n<script src="/assets/main-ZzYy9988.js"></script></body>';
    const editedContentHtml =
      '<body><div id="root"><main><h1>Exam Guide Updated</h1><img src="/assets/banner-ZzYy9988.webp" /><p>Checked on 2026-11-26</p></main></div>\n<script src="/assets/main-ZzYy9988.js"></script></body>';

    expect(computeRootHashFromHtml(baseHtml)).toBe(computeRootHashFromHtml(rebuiltAssetHtml));
    expect(computeRootHashFromHtml(baseHtml)).not.toBe(computeRootHashFromHtml(editedContentHtml));
  });

  it('never derives lastmod from the build date and preserves previous committed lastmod when unrecorded', () => {
    const today = new Date().toISOString().slice(0, 10);

    // Normal build (updateManifest=false): keeps content-dates.json even if hash differs
    expect(
      resolveSitemapLastmod({
        currentHash: 'sha256:new',
        prevHash: 'sha256:old',
        recordedDate: '2026-11-25',
        committedLastmod: '2026-11-24',
        updateManifest: false,
      })
    ).toBe('2026-11-25');

    // Unrecorded in content-dates.json: keeps previous committed sitemap lastmod
    expect(
      resolveSitemapLastmod({
        currentHash: 'sha256:new',
        prevHash: undefined,
        recordedDate: undefined,
        committedLastmod: '2026-11-25',
        updateManifest: false,
      })
    ).toBe('2026-11-25');

    // No recorded date anywhere returns null rather than build date
    const missing = resolveSitemapLastmod({
      currentHash: 'sha256:new',
      prevHash: undefined,
      recordedDate: undefined,
      committedLastmod: undefined,
      updateManifest: false,
    });
    expect(missing).toBeNull();
    expect(missing).not.toBe(today);

    // Manifest update without explicit CONTENT_CHANGE_DATE keeps recorded/committed date
    expect(
      resolveSitemapLastmod({
        currentHash: 'sha256:new',
        prevHash: 'sha256:old',
        recordedDate: '2026-11-25',
        committedLastmod: '2026-11-25',
        updateManifest: true,
      })
    ).toBe('2026-11-25');

    // Manifest update with explicit CONTENT_CHANGE_DATE applies it only when hash changed
    expect(
      resolveSitemapLastmod({
        currentHash: 'sha256:new',
        prevHash: 'sha256:old',
        recordedDate: '2026-11-25',
        committedLastmod: '2026-11-25',
        updateManifest: true,
        explicitChangeDate: '2026-12-01',
      })
    ).toBe('2026-12-01');
    expect(
      resolveSitemapLastmod({
        currentHash: 'sha256:same',
        prevHash: 'sha256:same',
        recordedDate: '2026-11-25',
        committedLastmod: '2026-11-25',
        updateManifest: true,
        explicitChangeDate: '2026-12-01',
      })
    ).toBe('2026-11-25');
  });

  it('serializes JSON keys in deterministic sorted order with trailing LF', () => {
    const outA = stableStringify({ '/z': '1', '/a': '2' });
    const outB = stableStringify({ '/a': '2', '/z': '1' });
    expect(outA).toBe(outB);
    expect(outA.endsWith('\n')).toBe(true);
    expect(outA.includes('\r\n')).toBe(false);
  });

  it('fails validation when a new indexable route has no recorded lastmod date', () => {
    expect(() =>
      validateSitemapDates([
        { pathname: '/exams/jee-main', lastmod: '2026-11-26' },
        { pathname: '/exams/new-exam', lastmod: null },
        { pathname: '/guides/undated', lastmod: '' },
      ])
    ).toThrow(/Missing recorded lastmod date for indexable route\(s\): \/exams\/new-exam, \/guides\/undated.*UPDATE_CONTENT_HASHES=1 CONTENT_CHANGE_DATE=YYYY-MM-DD/);

    expect(
      validateSitemapDates([{ pathname: '/exams/jee-main', lastmod: '2026-11-26' }])
    ).toHaveLength(1);
  });
});
