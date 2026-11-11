/**
 * College Finder — Prompt 12 SEO, Sitemaps & Structured Data Unit Tests
 *
 * 100% OFFLINE UNIT TEST SUITE (Zero Database Connections).
 * Validates:
 *   1. Indexing rules (isCollegeIndexable, isListingIndexable with configurable threshold)
 *   2. Sitemap chunking (max 5,000 URLs) and XML schema generation (<sitemapindex> and <urlset>)
 *   3. JSON-LD structured data generation with strict provenance (only verified DB fields)
 *   4. Deterministic intro text generation (real counts & facts, zero marketing filler)
 *   5. State/stream slugification & geographical adjacency mapping
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  isCollegeIndexable,
  isListingIndexable,
  chunkSitemapUrls,
  buildSitemapIndexXml,
  buildUrlsetXml,
  generateCollegeJsonLd,
  generateBreadcrumbJsonLd,
  generateItemListJsonLd,
  generateDeterministicStateIntro,
  getNeighboringStates,
  slugifyState,
  unslugifyState,
  slugifyStream,
  unslugifyStream,
  DEFAULT_COMPLETENESS_INDEX_THRESHOLD,
  MAX_SITEMAP_CHUNK_SIZE,
  SitemapUrlEntry,
} from '../../models/college-finder/seoHelpers';

describe('Prompt 12: SEO Indexing Rules', () => {
  it('marks college indexable when completeness meets or exceeds default threshold (40%)', () => {
    assert.equal(isCollegeIndexable(40), true);
    assert.equal(isCollegeIndexable(75), true);
    assert.equal(isCollegeIndexable(100), true);
  });

  it('marks college non-indexable (noindex, follow) when completeness is below threshold', () => {
    assert.equal(isCollegeIndexable(39.9), false);
    assert.equal(isCollegeIndexable(25), false);
    assert.equal(isCollegeIndexable(0), false);
  });

  it('safely rejects null, undefined, and NaN completeness scores', () => {
    assert.equal(isCollegeIndexable(null), false);
    assert.equal(isCollegeIndexable(undefined), false);
    assert.equal(isCollegeIndexable(NaN), false);
  });

  it('supports custom configurable threshold parameter', () => {
    assert.equal(isCollegeIndexable(35, 30), true);
    assert.equal(isCollegeIndexable(35, 50), false);
    assert.equal(isCollegeIndexable(60, 60), true);
  });

  it('enforces listing indexing rule (only indexable if non-empty and meets quality)', () => {
    // Zero colleges = thin content = never index
    assert.equal(isListingIndexable(0), false);
    assert.equal(isListingIndexable(0, 80), false);

    // Non-empty with acceptable completeness
    assert.equal(isListingIndexable(12, 55, 40), true);
    assert.equal(isListingIndexable(5), true);

    // Non-empty but average completeness below threshold = do not index
    assert.equal(isListingIndexable(10, 32, 40), false);
  });
});

describe('Prompt 12: Sitemap Chunking & XML Schema', () => {
  it('correctly chunks large URL sets into max 5,000 batches', () => {
    const fakeUrls: SitemapUrlEntry[] = Array.from({ length: 12500 }, (_, i) => ({
      loc: `https://careerpilot.software/colleges/college-${i + 1}`,
      lastmod: '2026-11-02',
      priority: 0.8,
    }));

    const chunks = chunkSitemapUrls(fakeUrls, MAX_SITEMAP_CHUNK_SIZE);
    assert.equal(chunks.length, 3);
    assert.equal(chunks[0].length, 5000);
    assert.equal(chunks[1].length, 5000);
    assert.equal(chunks[2].length, 2500);
    assert.equal(chunks[0][0].loc, 'https://careerpilot.software/colleges/college-1');
    assert.equal(chunks[2][2499].loc, 'https://careerpilot.software/colleges/college-12500');
  });

  it('handles empty and small URL sets gracefully', () => {
    assert.deepEqual(chunkSitemapUrls([]), []);

    const singleUrl = [{ loc: 'https://careerpilot.software/colleges' }];
    const singleChunk = chunkSitemapUrls(singleUrl, 5000);
    assert.equal(singleChunk.length, 1);
    assert.equal(singleChunk[0].length, 1);
  });

  it('builds valid standard Sitemap Index XML referencing all chunk URLs', () => {
    const chunkUrls = [
      'https://careerpilot.software/sitemaps/colleges-1.xml',
      'https://careerpilot.software/sitemaps/colleges-2.xml',
    ];
    const xml = buildSitemapIndexXml(chunkUrls, '2026-11-02');

    assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
    assert.ok(xml.includes('<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
    assert.ok(xml.includes('<loc>https://careerpilot.software/sitemaps/colleges-1.xml</loc>'));
    assert.ok(xml.includes('<loc>https://careerpilot.software/sitemaps/colleges-2.xml</loc>'));
    assert.ok(xml.includes('<lastmod>2026-11-02</lastmod>'));
    assert.ok(xml.endsWith('</sitemapindex>'));
  });

  it('builds valid standard UrlSet XML with priority, changefreq, and XML escaping', () => {
    const urls: SitemapUrlEntry[] = [
      {
        loc: 'https://careerpilot.software/colleges/iit-delhi?source=web&ref=seo',
        lastmod: '2026-11-02',
        changefreq: 'weekly',
        priority: 0.8,
      },
    ];
    const xml = buildUrlsetXml(urls);

    assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
    assert.ok(xml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
    // Ampersand should be escaped in XML
    assert.ok(xml.includes('&amp;ref=seo'));
    assert.ok(xml.includes('<lastmod>2026-11-02</lastmod>'));
    assert.ok(xml.includes('<changefreq>weekly</changefreq>'));
    assert.ok(xml.includes('<priority>0.8</priority>'));
    assert.ok(xml.endsWith('</urlset>'));
  });
});

describe('Prompt 12: Structured Data (JSON-LD) Strict Provenance', () => {
  it('generates Schema.org CollegeOrUniversity & EducationalOrganization with only verified fields', () => {
    const verifiedCollege = {
      slug: 'indian-institute-of-technology-madras',
      name: 'Indian Institute of Technology Madras',
      city: 'Chennai',
      state: 'Tamil Nadu',
      district: 'Chennai',
      pincode: '600036',
      latestNirfRank: 1,
      latestNirfYear: 2024,
      aicteApproved: true,
      yearEstablished: 1959,
      aisheCode: 'U-0456',
      websiteUrl: 'https://www.iitm.ac.in',
      programs: [
        { name: 'B.Tech in Computer Science and Engineering', degreeLevel: 'UG' },
        { name: 'M.Tech in Artificial Intelligence', degreeLevel: 'PG' },
      ],
    };

    const jsonLd = generateCollegeJsonLd(verifiedCollege);

    // Schema.org basic types
    assert.equal(jsonLd['@context'], 'https://schema.org');
    assert.deepEqual(jsonLd['@type'], ['CollegeOrUniversity', 'EducationalOrganization']);
    assert.equal(jsonLd.name, 'Indian Institute of Technology Madras');
    assert.equal(jsonLd.url, 'https://careerpilot.software/colleges/indian-institute-of-technology-madras');
    assert.equal(jsonLd.identifier, 'U-0456');
    assert.equal(jsonLd.foundingDate, '1959');
    assert.equal(jsonLd.sameAs, 'https://www.iitm.ac.in');
    assert.equal(jsonLd.accreditationBody, 'All India Council for Technical Education (AICTE)');

    // Address verification
    assert.equal(jsonLd.address['@type'], 'PostalAddress');
    assert.equal(jsonLd.address.addressCountry, 'IN');
    assert.equal(jsonLd.address.addressRegion, 'Tamil Nadu');
    assert.equal(jsonLd.address.addressLocality, 'Chennai');
    assert.equal(jsonLd.address.postalCode, '600036');

    // Offer catalog verification
    assert.equal(jsonLd.hasOfferCatalog['@type'], 'OfferCatalog');
    assert.equal(jsonLd.hasOfferCatalog.itemListElement.length, 2);
    assert.equal(
      jsonLd.hasOfferCatalog.itemListElement[0].itemOffered.name,
      'B.Tech in Computer Science and Engineering'
    );
  });

  it('strictly omits missing or null fields from JSON-LD output (no fake data or empty null keys)', () => {
    const minimalCollege = {
      slug: 'sample-rural-college',
      name: 'Sample Rural College',
      state: 'Punjab',
      district: 'Patiala',
      // No website, no nirf rank, no established year, no programs
    };

    const jsonLd = generateCollegeJsonLd(minimalCollege);

    assert.equal(jsonLd.name, 'Sample Rural College');
    assert.equal(jsonLd.identifier, undefined);
    assert.equal(jsonLd.foundingDate, undefined);
    assert.equal(jsonLd.sameAs, undefined);
    assert.equal(jsonLd.accreditationBody, undefined);
    assert.equal(jsonLd.hasOfferCatalog, undefined);
    assert.equal(jsonLd.address.postalCode, undefined);
  });

  it('generates valid Schema.org BreadcrumbList with 1-based sequential positions', () => {
    const breadcrumbs = [
      { name: 'Home', url: 'https://careerpilot.software' },
      { name: 'Colleges', url: 'https://careerpilot.software/colleges' },
      { name: 'Maharashtra', url: 'https://careerpilot.software/colleges/state/maharashtra' },
    ];

    const breadcrumbJson = generateBreadcrumbJsonLd(breadcrumbs);
    assert.equal(breadcrumbJson['@context'], 'https://schema.org');
    assert.equal(breadcrumbJson['@type'], 'BreadcrumbList');
    assert.equal(breadcrumbJson.itemListElement.length, 3);
    assert.equal(breadcrumbJson.itemListElement[0].position, 1);
    assert.equal(breadcrumbJson.itemListElement[1].position, 2);
    assert.equal(breadcrumbJson.itemListElement[2].position, 3);
    assert.equal(breadcrumbJson.itemListElement[2].name, 'Maharashtra');
  });

  it('generates valid Schema.org ItemList for programmatic listings', () => {
    const items = [
      { position: 1, name: 'IIT Bombay', url: 'https://careerpilot.software/colleges/iit-bombay' },
      { position: 2, name: 'COEP', url: 'https://careerpilot.software/colleges/coep' },
    ];
    const itemList = generateItemListJsonLd(items);
    assert.equal(itemList['@context'], 'https://schema.org');
    assert.equal(itemList['@type'], 'ItemList');
    assert.equal(itemList.itemListElement.length, 2);
    assert.equal(itemList.itemListElement[0].name, 'IIT Bombay');
  });
});

describe('Prompt 12: Deterministic Intro & Geographic Adjacency', () => {
  it('generates fact-grounded intro text with real counts and NIRF institutions', () => {
    const stateIntro = generateDeterministicStateIntro('Maharashtra', {
      total: 4200,
      nirfCount: 45,
      topInstitutions: ['IIT Bombay', 'ICT Mumbai', 'COEP'],
    });

    assert.ok(stateIntro.includes('4,200 AISHE-listed higher education institutions in Maharashtra'));
    assert.ok(stateIntro.includes('45 institutions recognized in official NIRF rankings'));
    assert.ok(stateIntro.includes('IIT Bombay, ICT Mumbai, COEP'));
    assert.ok(!stateIntro.includes('lorem ipsum'));
  });

  it('generates stream-specific intro text when stream filter is active', () => {
    const streamIntro = generateDeterministicStateIntro(
      'Karnataka',
      {
        total: 350,
        nirfCount: 18,
        topInstitutions: ['IISc Bangalore', 'NITK Surathkal'],
      },
      'Engineering'
    );

    assert.ok(streamIntro.includes('350 AISHE-listed Engineering colleges and universities in Karnataka'));
    assert.ok(streamIntro.includes('18 institutions ranked by the Ministry of Education'));
    assert.ok(streamIntro.includes('IISc Bangalore, NITK Surathkal'));
  });

  it('returns adjacent neighboring states for internal cross-linking', () => {
    const delhiNeighbors = getNeighboringStates('Delhi');
    assert.ok(delhiNeighbors.includes('Haryana'));
    assert.ok(delhiNeighbors.includes('Uttar Pradesh'));

    const mahaNeighbors = getNeighboringStates('Maharashtra');
    assert.ok(mahaNeighbors.includes('Gujarat'));
    assert.ok(mahaNeighbors.includes('Karnataka'));
  });

  it('correctly slugifies and unslugifies states and streams', () => {
    assert.equal(slugifyState('Uttar Pradesh'), 'uttar-pradesh');
    assert.equal(unslugifyState('uttar-pradesh'), 'Uttar Pradesh');

    assert.equal(slugifyStream('Arts & Science'), 'arts-and-science');
    assert.equal(unslugifyStream('arts-and-science'), 'Arts & Science');
  });
});
