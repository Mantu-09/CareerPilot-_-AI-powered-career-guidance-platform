/**
 * @vitest-environment jsdom
 * CareerHubPage.test.tsx
 * Phase 5 Tranche 5 — Career Roadmap Hubs test suite
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

// --- Mocks ---
vi.mock('../seo', () => ({
  getSEOMetadata: (path: string) => ({
    title: `SEO Title for ${path}`,
    description: `SEO Description for ${path}`,
    canonicalUrl: `https://careerpilot.software${path}`,
    schema: [],
  }),
  useSEO: vi.fn(),
}));

// Import the module under test
import CareerHubPage from '../pages/CareerHubPage';
import { getAllCareerHubs, getCareerHubBySlug, getCareerSlugList } from '../content/careers/careerHubData';

function renderWithSlug(slug: string) {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[`/careers/${slug}`]}>
        <Routes>
          <Route path="/careers/:slug" element={<CareerHubPage />} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>
  );
}

function renderNotFound() {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[`/careers/nonexistent-career`]}>
        <Routes>
          <Route path="/careers/:slug" element={<CareerHubPage />} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>
  );
}

// --- Data layer tests ---
describe('careerHubData', () => {
  it('exports at least 6 career hubs', () => {
    const hubs = getAllCareerHubs();
    expect(hubs.length).toBeGreaterThanOrEqual(6);
  });

  it('includes all required slugs', () => {
    const slugs = getCareerSlugList();
    expect(slugs).toContain('software-engineer');
    expect(slugs).toContain('data-scientist');
    expect(slugs).toContain('doctor');
    expect(slugs).toContain('civil-services');
    expect(slugs).toContain('chartered-accountant');
    expect(slugs).toContain('commercial-lawyer');
  });

  it('each hub has required fields', () => {
    for (const hub of getAllCareerHubs()) {
      expect(hub.slug).toBeTruthy();
      expect(hub.name).toBeTruthy();
      expect(hub.sector).toBeTruthy();
      expect(hub.metaDescription.length).toBeGreaterThan(50);
      expect(hub.faqs.length).toBeGreaterThanOrEqual(5);
      expect(hub.careerRoles.length).toBeGreaterThanOrEqual(3);
      expect(hub.salaryBenchmarks.length).toBeGreaterThanOrEqual(3);
      expect(hub.educationalPathway.length).toBeGreaterThanOrEqual(3);
      expect(hub.relatedPlatformTools.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('getCareerHubBySlug returns correct hub', () => {
    const hub = getCareerHubBySlug('software-engineer');
    expect(hub).toBeDefined();
    expect(hub!.name).toBe('Software Engineer');
    expect(hub!.sector).toBe('Technology');
  });

  it('getCareerHubBySlug returns undefined for unknown slug', () => {
    const hub = getCareerHubBySlug('blockchain-wizard');
    expect(hub).toBeUndefined();
  });

  it('all salary benchmarks have a source citation', () => {
    for (const hub of getAllCareerHubs()) {
      for (const bench of hub.salaryBenchmarks) {
        expect(bench.source.length).toBeGreaterThan(5);
      }
    }
  });

  it('all hubs link to at least one internal exam hub', () => {
    for (const hub of getAllCareerHubs()) {
      const hasExamLink = hub.entranceExams.length > 0 || 
        hub.relatedPlatformTools.some(t => t.href.startsWith('/exams/'));
      expect(hasExamLink).toBe(true);
    }
  });
});

// --- Component render tests ---
describe('CareerHubPage component', () => {
  it('renders software-engineer hub with correct h1', () => {
    renderWithSlug('software-engineer');
    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1).toHaveTextContent(/Software Engineer/i);
  });

  it('renders doctor hub breadcrumb', () => {
    renderWithSlug('doctor');
    expect(screen.getByText('Careers')).toBeTruthy();
    expect(screen.getAllByText(/Doctor/i).length).toBeGreaterThan(0);
  });

  it('renders civil-services FAQ accordion', () => {
    renderWithSlug('civil-services');
    const faqHeading = screen.getByText(/Frequently Asked Questions/i);
    expect(faqHeading).toBeTruthy();
    // First FAQ should be open by default (index 0)
    const firstQuestion = screen.getByText(/What is the age limit and number of attempts for UPSC CSE/i);
    expect(firstQuestion).toBeTruthy();
  });

  it('renders chartered-accountant salary table', () => {
    renderWithSlug('chartered-accountant');
    expect(screen.getByText(/Salary Benchmarks/i)).toBeTruthy();
    // Check for Big 4 fresher entry
    expect(screen.getByText(/CA Fresher \(Big 4\)/i)).toBeTruthy();
  });

  it('renders commercial-lawyer platform tools with links', () => {
    renderWithSlug('commercial-lawyer');
    const clat = screen.getByText('CLAT Exam Hub');
    expect(clat).toBeTruthy();
  });

  it('renders data-scientist educational pathway steps', () => {
    renderWithSlug('data-scientist');
    expect(screen.getByText(/Educational Pathway/i)).toBeTruthy();
    expect(screen.getAllByText(/Class 10/i).length).toBeGreaterThan(0);
  });

  it('renders 404 fallback for unknown career slug', () => {
    renderNotFound();
    expect(screen.getByText(/Career Roadmap Not Found/i)).toBeTruthy();
    // Should show links to all career hubs
    expect(screen.getByText(/Software Engineer Roadmap/i)).toBeTruthy();
  });

  it('FAQ accordion toggles on click', () => {
    renderWithSlug('software-engineer');
    // First FAQ is open by default; click to close
    const firstQuestion = screen.getAllByRole('button')[0];
    expect(firstQuestion).toBeTruthy();
    fireEvent.click(firstQuestion);
    // Click again to reopen
    fireEvent.click(firstQuestion);
  });

  it('renders career roles progression for each hub', () => {
    for (const hub of getAllCareerHubs()) {
      const { unmount } = renderWithSlug(hub.slug);
      expect(screen.getAllByText(/Career Progression/i).length).toBeGreaterThan(0);
      unmount();
    }
  });

  it('renders related platform tools for all hubs', () => {
    for (const hub of getAllCareerHubs()) {
      const { unmount } = renderWithSlug(hub.slug);
      expect(screen.getByText(/CareerPilot Tools for This Path/i)).toBeTruthy();
      unmount();
    }
  });
});
