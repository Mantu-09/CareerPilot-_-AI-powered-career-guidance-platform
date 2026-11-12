/**
 * @vitest-environment jsdom
 */

import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { CompareProvider } from '../context/CompareContext';
import { CollegeProgrammaticListingPage } from '../pages/CollegeProgrammaticListingPage';
import {
  isCollegeIndexable,
  isListingIndexable,
  generateCollegeJsonLd,
  generateBreadcrumbJsonLd,
  generateItemListJsonLd,
  generateDeterministicStateIntro,
  getNeighboringStates,
  slugifyState,
  unslugifyState,
  slugifyStream,
  unslugifyStream,
  generateFaqJsonLd,
  generateWebSiteJsonLd,
  generateTuitionCostJsonLd,
  buildRelCanonicalPagination,
  buildCanonicalUrl,
} from '../utils/seoHelpers';
import { CollegeCard } from '../components/CollegeCard';
import * as collegeApi from '../services/collegeFinderApi';

// Mock react-hot-toast
vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('Prompt 12: Frontend SEO & Programmatic Listing Suite', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    localStorage.clear();
    window.scrollTo = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
  });

  describe('1. SEO Helpers & Indexing Rule', () => {
    it('evaluates college indexability based on completeness threshold (40%)', () => {
      expect(isCollegeIndexable(40)).toBe(true);
      expect(isCollegeIndexable(85)).toBe(true);
      expect(isCollegeIndexable(39.9)).toBe(false);
      expect(isCollegeIndexable(15)).toBe(false);
      expect(isCollegeIndexable(null)).toBe(false);
      expect(isCollegeIndexable(undefined)).toBe(false);
    });

    it('evaluates listing page indexability (requires colleges and acceptable depth)', () => {
      expect(isListingIndexable(0)).toBe(false);
      expect(isListingIndexable(10, 50, 40)).toBe(true);
      expect(isListingIndexable(10, 25, 40)).toBe(false);
    });

    it('slugifies and unslugifies states and streams accurately', () => {
      expect(slugifyState('Maharashtra')).toBe('maharashtra');
      expect(unslugifyState('maharashtra')).toBe('Maharashtra');
      expect(slugifyStream('Arts & Science')).toBe('arts-and-science');
      expect(unslugifyStream('arts-and-science')).toBe('Arts & Science');
    });

    it('returns adjacent states for internal cross-linking', () => {
      const neighbors = getNeighboringStates('Delhi');
      expect(neighbors).toContain('Haryana');
      expect(neighbors).toContain('Uttar Pradesh');
    });
  });

  describe('2. Schema.org JSON-LD Generation with Strict Provenance', () => {
    it('creates CollegeOrUniversity schema with only existing fields', () => {
      const college = {
        slug: 'iit-bombay',
        name: 'Indian Institute of Technology Bombay',
        city: 'Mumbai',
        state: 'Maharashtra',
        latestNirfRank: 3,
        latestNirfYear: 2024,
        aicteApproved: true,
        yearEstablished: 1958,
        aisheCode: 'U-0500',
        websiteUrl: 'https://www.iitb.ac.in',
      };

      const ld = generateCollegeJsonLd(college);
      expect(ld['@context']).toBe('https://schema.org');
      expect(ld['@type']).toContain('CollegeOrUniversity');
      expect(ld['@type']).toContain('EducationalOrganization');
      expect(ld.name).toBe('Indian Institute of Technology Bombay');
      expect(ld.identifier).toBe('U-0500');
      expect(ld.foundingDate).toBe('1958');
      expect(ld.sameAs).toBe('https://www.iitb.ac.in');
      expect(ld.description).toContain('Ranked #3 in NIRF 2024');

      // Zero phantom fields: phone, email must be undefined
      expect(ld.telephone).toBeUndefined();
      expect(ld.email).toBeUndefined();
    });

    it('creates BreadcrumbList and ItemList schemas', () => {
      const breadcrumbs = [
        { name: 'Home', url: 'https://careerpilot.software' },
        { name: 'Colleges', url: 'https://careerpilot.software/colleges' },
      ];
      const bc = generateBreadcrumbJsonLd(breadcrumbs);
      expect(bc['@type']).toBe('BreadcrumbList');
      expect(bc.itemListElement).toHaveLength(2);
      expect(bc.itemListElement[0].position).toBe(1);

      const items = [{ position: 1, name: 'IIT Delhi', url: 'https://careerpilot.software/colleges/iit-delhi' }];
      const il = generateItemListJsonLd(items);
      expect(il['@type']).toBe('ItemList');
      expect(il.itemListElement[0].name).toBe('IIT Delhi');
    });

    it('generates fact-grounded intro text from real counts', () => {
      const intro = generateDeterministicStateIntro('Delhi', {
        total: 120,
        nirfCount: 15,
        topInstitutions: ['IIT Delhi', 'AIIMS New Delhi'],
      });
      expect(intro).toContain('120 AISHE-listed higher education institutions in Delhi');
      expect(intro).toContain('15 institutions recognized in official NIRF rankings');
      expect(intro).toContain('IIT Delhi, AIIMS New Delhi');
    });
  });

  describe('3. Programmatic State Listing Page Component', () => {
    it('renders state listing page with deterministic intro and internal cross-links', async () => {
      vi.spyOn(collegeApi, 'searchColleges').mockResolvedValueOnce({
        items: [
          {
            id: 'c1',
            slug: 'iit-bombay',
            name: 'IIT Bombay',
            state: 'Maharashtra',
            district: 'Mumbai Suburban',
            city: 'Mumbai',
            collegeType: 'college',
            management: 'central_government',
            isNirfRanked: true,
            latestNirfRank: 3,
            data_quality: {
              completeness_score: 95,
              has_fees: true,
              has_placements: true,
              has_cutoffs: true,
              streams_source: 'AISHE',
            },
            totalAnnualFee: 220000,
            medianSalary: 2100000,
          } as any,
        ],
        pagination: {
          page: 1,
          limit: 20,
          total: 1,
          totalPages: 1,
        },
        appliedFilters: {},
      });

      render(
        <HelmetProvider>
          <MemoryRouter initialEntries={['/colleges/state/maharashtra']}>
            <CompareProvider>
              <Routes>
                <Route path="/colleges/state/:state" element={<CollegeProgrammaticListingPage />} />
              </Routes>
            </CompareProvider>
          </MemoryRouter>
        </HelmetProvider>
      );

      // Verify header and state name rendered
      await waitFor(() => {
        expect(screen.getByText('Colleges & Universities in Maharashtra')).toBeDefined();
      });

      // Verify college card rendered after async fetch
      await waitFor(() => {
        expect(screen.getByText('IIT Bombay')).toBeDefined();
      });

      // Verify breadcrumb rendered
      expect(screen.getByText('Colleges')).toBeDefined();

      // Verify neighboring states links rendered
      expect(screen.getByText(/Colleges in Neighboring States/i)).toBeDefined();
      expect(screen.getByRole('link', { name: /Gujarat/i })).toBeDefined();
    });
  });

  describe('4. Comprehensive SEO Additions (Prompt 12 Extensions)', () => {
    it('generates valid FAQPage JSON-LD schema', () => {
      const faqs = [
        { question: 'What is the highest package at IIT Bombay?', answer: 'The highest package was 1.5 Cr.' },
        { question: 'What is the NIRF rank?', answer: 'NIRF Rank #3 in overall category.' },
      ];
      const schema = generateFaqJsonLd(faqs);
      expect(schema['@context']).toBe('https://schema.org');
      expect(schema['@type']).toBe('FAQPage');
      expect(schema.mainEntity).toHaveLength(2);
      expect(schema.mainEntity[0]['@type']).toBe('Question');
      expect(schema.mainEntity[0].name).toBe('What is the highest package at IIT Bombay?');
      expect(schema.mainEntity[0].acceptedAnswer['@type']).toBe('Answer');
      expect(schema.mainEntity[0].acceptedAnswer.text).toBe('The highest package was 1.5 Cr.');
    });

    it('generates WebSite + SearchAction JSON-LD for sitelinks searchbox', () => {
      const schema = generateWebSiteJsonLd('https://careerpilot.software');
      expect(schema['@context']).toBe('https://schema.org');
      expect(schema['@type']).toBe('WebSite');
      expect(schema.name).toBe('CareerPilot');
      expect(schema.potentialAction['@type']).toBe('SearchAction');
      expect(schema.potentialAction.target.urlTemplate).toContain('/colleges?q={search_term_string}');
    });

    it('generates tuitionCost PriceSpecification or returns null when missing', () => {
      expect(generateTuitionCostJsonLd([])).toBeNull();
      expect(generateTuitionCostJsonLd([{ feeType: 'Library Deposit', amountInr: 5000, academicYear: '2024-25', studentCategory: 'General' }])).toBeNull();

      const feeItems = [
        { feeType: 'Annual Tuition Fee', amountInr: 200000, academicYear: '2023-24', studentCategory: 'General', year: 2023 },
        { feeType: 'Annual Tuition Fee', amountInr: 220000, academicYear: '2024-25', studentCategory: 'General', year: 2024 },
      ];
      const tuition = generateTuitionCostJsonLd(feeItems);
      expect(tuition).not.toBeNull();
      expect(tuition!['@type']).toBe('PriceSpecification');
      expect(tuition!.price).toBe(220000);
      expect(tuition!.priceCurrency).toBe('INR');
    });

    it('builds correct rel=prev and rel=next pagination links', () => {
      const base = 'https://careerpilot.software/colleges';

      // Single page: no pagination links
      expect(buildRelCanonicalPagination(base, 1, 1)).toEqual({ prev: null, next: null });

      // Page 1 of 5: next only
      const p1 = buildRelCanonicalPagination(base, 1, 5);
      expect(p1.prev).toBeNull();
      expect(p1.next).toBe('https://careerpilot.software/colleges?page=2');

      // Page 3 of 5: both prev and next
      const p3 = buildRelCanonicalPagination(base, 3, 5);
      expect(p3.prev).toBe('https://careerpilot.software/colleges?page=2');
      expect(p3.next).toBe('https://careerpilot.software/colleges?page=4');

      // Page 5 of 5: prev only
      const p5 = buildRelCanonicalPagination(base, 5, 5);
      expect(p5.prev).toBe('https://careerpilot.software/colleges?page=4');
      expect(p5.next).toBeNull();
    });

    it('builds canonical URLs preserving allowed query params and stripping others', () => {
      const params = new URLSearchParams('stream=Engineering&sort=nirf&utm_source=google&fbclid=xyz123');
      const canonical = buildCanonicalUrl('/colleges', ['stream', 'state'], params);
      expect(canonical).toBe('/colleges?stream=Engineering');
    });

    it('renders CollegeCard with Schema.org CollegeOrUniversity Microdata', () => {
      const sample = {
        id: 'c1',
        slug: 'iit-bombay',
        name: 'IIT Bombay',
        state: 'Maharashtra',
        city: 'Mumbai',
        collegeType: 'college',
        management: 'central_government',
        latestNirfRank: 3,
        data_quality: { completeness_score: 95 },
      };

      const { container } = render(
        <MemoryRouter>
          <CompareProvider>
            <CollegeCard college={sample as any} />
          </CompareProvider>
        </MemoryRouter>
      );

      const article = container.querySelector('article');
      expect(article).not.toBeNull();
      expect(article?.getAttribute('itemscope')).not.toBeNull();
      expect(article?.getAttribute('itemtype')).toBe('https://schema.org/CollegeOrUniversity');

      const nameMeta = container.querySelector('meta[itemprop="name"]');
      expect(nameMeta?.getAttribute('content')).toBe('IIT Bombay');
    });
  });
});
