/**
 * @vitest-environment jsdom
 */

import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import ExamCalendarPage from '../pages/ExamCalendarPage';
import { CollegePredictorPage } from '../features/college-finder/pages/CollegePredictorPage';
import PapersCategoryPage from '../pages/PapersCategoryPage';
import ExamHubPage from '../pages/ExamHubPage';
import { EXAM_HUBS } from '../content/exams/examHubData';

(globalThis as unknown as { __CP_SSR_EXAM_HUBS__?: unknown }).__CP_SSR_EXAM_HUBS__ = EXAM_HUBS;

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock papersApi
vi.mock('../services/papersApi', () => ({
  default: {
    searchPapers: vi.fn().mockResolvedValue({
      papers: [],
      pagination: { currentPage: 1, totalPages: 1, totalItems: 0 },
    }),
    getBoards: vi.fn().mockResolvedValue([]),
    getSubjects: vi.fn().mockResolvedValue([]),
    getAvailableYears: vi.fn().mockResolvedValue([2024]),
    toggleBookmark: vi.fn().mockResolvedValue({}),
    downloadPaper: vi.fn().mockResolvedValue({}),
  },
}));

// Mock collegeFinderApi
vi.mock('../features/college-finder/services/collegeFinderApi', () => ({
  getPredictorExams: vi.fn().mockResolvedValue({
    exams: [
      { exam: 'JEE-Main', display_name: 'JEE Main' },
      { exam: 'JEE-Advanced', display_name: 'JEE Advanced' },
      { exam: 'NEET-UG', display_name: 'NEET UG' },
      { exam: 'CLAT', display_name: 'CLAT' },
      { exam: 'WBJEE', display_name: 'WBJEE' },
      { exam: 'CUET', display_name: 'CUET' },
    ],
    josaa_metadata: { years: [2024, 2023], retrieval_date: '2026-01-01' },
  }),
  predictAdmission: vi.fn().mockResolvedValue({
    success: true,
    data: { items: [], total_count: 0 },
  }),
}));

describe('Phase 5 Tranche 4: Exam Hubs Interlinking & Cross-Navigation', () => {
  describe('ExamCalendarPage Interlinking', () => {
    it('renders "View In-Depth Exam Guide" links for exams with guideSlug', () => {
      render(
        <HelmetProvider>
          <MemoryRouter initialEntries={['/exam-calendar']}>
            <ExamCalendarPage />
          </MemoryRouter>
        </HelmetProvider>
      );

      // Verify guide link for JEE Main exists
      const guideLinks = screen.getAllByRole('link', { name: /View In-Depth Exam Guide/i });
      expect(guideLinks.length).toBeGreaterThanOrEqual(8);

      const jeeLink = guideLinks.find(
        (link) => link.getAttribute('href') === '/exams/jee-main'
      );
      expect(jeeLink).toBeDefined();

      const neetLink = guideLinks.find(
        (link) => link.getAttribute('href') === '/exams/neet-ug'
      );
      expect(neetLink).toBeDefined();
    });

    it('syncs ?category=engineering query param from URL', () => {
      render(
        <HelmetProvider>
          <MemoryRouter initialEntries={['/exam-calendar?category=engineering']}>
            <ExamCalendarPage />
          </MemoryRouter>
        </HelmetProvider>
      );

      // Results header should indicate Engineering filter
      expect(screen.getByText(/in Engineering/i)).toBeInTheDocument();
    });
  });

  describe('CollegePredictorPage Interlinking', () => {
    it('reads ?exam=NEET-UG query parameter and displays NEET guide link', async () => {
      render(
        <HelmetProvider>
          <MemoryRouter initialEntries={['/colleges/predictor?exam=NEET-UG']}>
            <CollegePredictorPage />
          </MemoryRouter>
        </HelmetProvider>
      );

      await waitFor(() => {
        const select = screen.getByLabelText(/Entrance Exam/i) as HTMLSelectElement;
        expect(select.value).toBe('NEET-UG');
      });

      // Guide callout should link to /exams/neet-ug
      const guideLink = screen.getByRole('link', { name: /View Guide/i });
      expect(guideLink).toHaveAttribute('href', '/exams/neet-ug');
    });

    it('reads ?exam=CLAT query parameter and displays CLAT guide link', async () => {
      render(
        <HelmetProvider>
          <MemoryRouter initialEntries={['/colleges/predictor?exam=CLAT']}>
            <CollegePredictorPage />
          </MemoryRouter>
        </HelmetProvider>
      );

      await waitFor(() => {
        const select = screen.getByLabelText(/Entrance Exam/i) as HTMLSelectElement;
        expect(select.value).toBe('CLAT');
      });

      const guideLink = screen.getByRole('link', { name: /View Guide/i });
      expect(guideLink).toHaveAttribute('href', '/exams/clat');
    });
  });

  describe('PapersCategoryPage Interlinking', () => {
    it('displays JEE exam blueprints banner with links to /exams/jee-main and /exams/jee-advanced', async () => {
      render(
        <HelmetProvider>
          <MemoryRouter initialEntries={['/papers/jee']}>
            <Routes>
              <Route path="/papers/:category" element={<PapersCategoryPage />} />
            </Routes>
          </MemoryRouter>
        </HelmetProvider>
      );

      expect(
        screen.getByText(/Official JEE Main & Advanced Exam Blueprints/i)
      ).toBeInTheDocument();

      const jeeMainLink = screen.getByRole('link', { name: /JEE Main Guide/i });
      expect(jeeMainLink).toHaveAttribute('href', '/exams/jee-main');

      const jeeAdvLink = screen.getByRole('link', { name: /JEE Advanced Guide/i });
      expect(jeeAdvLink).toHaveAttribute('href', '/exams/jee-advanced');
    });

    it('displays NEET exam banner with link to /exams/neet-ug', async () => {
      render(
        <HelmetProvider>
          <MemoryRouter initialEntries={['/papers/neet']}>
            <Routes>
              <Route path="/papers/:category" element={<PapersCategoryPage />} />
            </Routes>
          </MemoryRouter>
        </HelmetProvider>
      );

      expect(
        screen.getByText(/NEET UG 720-Mark Pattern/i)
      ).toBeInTheDocument();

      const neetLink = screen.getByRole('link', { name: /NEET UG Guide/i });
      expect(neetLink).toHaveAttribute('href', '/exams/neet-ug');
    });
  });

  describe('ExamHubPage Cross-Navigation', () => {
    it('renders Section 9 with related exam cards and 10-hub directory strip', () => {
      render(
        <HelmetProvider>
          <MemoryRouter initialEntries={['/exams/jee-main']}>
            <Routes>
              <Route path="/exams/:slug" element={<ExamHubPage />} />
            </Routes>
          </MemoryRouter>
        </HelmetProvider>
      );

      // Section 9 heading
      expect(
        screen.getByText(/Related Examinations & Academic Alternatives/i)
      ).toBeInTheDocument();

      // Related exam links for JEE Main include JEE Advanced, BITSAT, WBJEE, GATE
      expect(screen.getByText(/Explore JEE Advanced Guide/i)).toBeInTheDocument();
      expect(screen.getByText(/Explore BITSAT Guide/i)).toBeInTheDocument();
      expect(screen.getByText(/Explore WBJEE Guide/i)).toBeInTheDocument();

      // All 19 exam guides strip
      expect(
        screen.getByText(/Explore All 19 National, State & Board Entrance Exam Guides/i)
      ).toBeInTheDocument();

      // Targeted platform tools — predictor links replaced with papers/rank-estimator links
      const rankEstimatorLink = screen.getByRole('link', { name: /Estimate Your Rank/i });
      expect(rankEstimatorLink).toHaveAttribute('href', '/tools/rank-predictor');

      const calendarLink = screen.getByRole('link', { name: /View Exam Calendar/i });
      expect(calendarLink).toHaveAttribute('href', '/exam-calendar?category=engineering');

      const papersLink = screen.getByRole('link', { name: /Explore Papers/i });
      expect(papersLink).toHaveAttribute('href', '/papers/jee');
    });
  });
});
