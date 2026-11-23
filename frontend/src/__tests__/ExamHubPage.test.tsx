/**
 * @vitest-environment jsdom
 */

import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import ExamHubPage from '../pages/ExamHubPage';
import { EXAM_HUBS, getExamHubBySlug } from '../content/exams/examHubData';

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

function renderExamHub(slug: string) {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[`/exams/${slug}`]}>
        <Routes>
          <Route path="/exams/:slug" element={<ExamHubPage />} />
          <Route path="/exams" element={<div>Exams Directory</div>} />
          <Route path="/exam-calendar" element={<div>Exam Calendar</div>} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>
  );
}

describe('ExamHubPage Component', () => {
  it('renders JEE Main hub with authoritative details and NTA citation', () => {
    renderExamHub('jee-main');

    // Title and Conducting Body
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/JEE Main: Complete Exam Pattern/i);
    expect(screen.getByText(/Conducted by National Testing Agency \(NTA\)/i)).toBeInTheDocument();

    // Key Stats
    expect(screen.getByText(/300 Marks/i)).toBeInTheDocument();
    expect(screen.getByText(/\+4 \/ -1/i)).toBeInTheDocument();

    // Official portal link
    const officialLink = screen.getByRole('link', { name: /Official NTA Portal/i });
    expect(officialLink).toHaveAttribute('href', 'https://jeemain.nta.nic.in');

    // Breadcrumbs
    expect(screen.getByRole('navigation', { name: /breadcrumb/i })).toBeInTheDocument();

    // High Yield Syllabus & Roadmap presence
    expect(screen.getByText(/Admission Scope & National Regulatory Mandate/i)).toBeInTheDocument();
    expect(screen.getByText(/Exam Pattern, Section Allocation & Marking Rules/i)).toBeInTheDocument();
    expect(screen.getByText(/Eligibility Criteria & Statutory Reservation Norms/i)).toBeInTheDocument();
    expect(screen.getByText(/Month-by-Month Structured Preparation Roadmap/i)).toBeInTheDocument();
    expect(screen.getByText(/Frequently Asked Questions \(JEE Main\)/i)).toBeInTheDocument();
  });

  it('renders NEET UG hub with 720 marks and medical admission scope', () => {
    renderExamHub('neet-ug');

    // Title and Conducting Body
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/NEET UG: Complete Exam Pattern/i);
    expect(screen.getByText(/Conducted by National Testing Agency \(NTA\)/i)).toBeInTheDocument();

    // Total marks and duration
    expect(screen.getAllByText(/720 Marks/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Pen & Paper \(OMR Sheet\)/i)).toBeInTheDocument();

    // Official portal link
    const officialLink = screen.getByRole('link', { name: /Official NTA Portal/i });
    expect(officialLink).toHaveAttribute('href', 'https://neet.nta.nic.in');

    // Sections
    expect(screen.getByText(/Admission Scope & National Regulatory Mandate/i)).toBeInTheDocument();
    expect(screen.getByText(/Frequently Asked Questions \(NEET UG\)/i)).toBeInTheDocument();
  });

  it('renders a friendly fallback when the slug does not exist', () => {
    renderExamHub('non-existent-exam');

    expect(screen.getByText(/Exam Hub Not Found/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /JEE Main Guide/i })).toHaveAttribute('href', '/exams/jee-main');
    expect(screen.getByRole('link', { name: /NEET UG Guide/i })).toHaveAttribute('href', '/exams/neet-ug');
  });

  it('verifies both JEE Main and NEET UG content data exceed the 800-word quality threshold', () => {
    const jeeHub = getExamHubBySlug('jee-main');
    const neetHub = getExamHubBySlug('neet-ug');

    expect(jeeHub).toBeDefined();
    expect(neetHub).toBeDefined();

    const countWords = (obj: any): number => {
      const text = JSON.stringify(obj);
      return text.replace(/[^a-zA-Z0-9\s]/g, ' ').split(/\s+/).filter(Boolean).length;
    };

    const jeeWordCount = countWords(jeeHub);
    const neetWordCount = countWords(neetHub);

    // Both must comfortably exceed 800 words
    expect(jeeWordCount).toBeGreaterThanOrEqual(800);
    expect(neetWordCount).toBeGreaterThanOrEqual(800);
  });
});
