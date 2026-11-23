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
import { EXAM_HUBS, getExamHubBySlug, getAllExamHubs } from '../content/exams/examHubData';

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
    const officialLink = screen.getByRole('link', { name: /Official JEE Main Portal/i });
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
    const officialLink = screen.getByRole('link', { name: /Official NEET UG Portal/i });
    expect(officialLink).toHaveAttribute('href', 'https://neet.nta.nic.in');

    // Sections
    expect(screen.getByText(/Admission Scope & National Regulatory Mandate/i)).toBeInTheDocument();
    expect(screen.getByText(/Frequently Asked Questions \(NEET UG\)/i)).toBeInTheDocument();
  });

  it('renders GATE hub with M.Tech, PSU recruitment details and GATE Committee citation', () => {
    renderExamHub('gate');

    // Title and Conducting Body
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/GATE: Complete Exam Pattern/i);
    expect(screen.getByText(/Conducted by IITs & IISc \(National Coordination Board - GATE\)/i)).toBeInTheDocument();

    // Key Stats
    expect(screen.getByText(/100 Marks \(65 Questions\)/i)).toBeInTheDocument();
    expect(screen.getByText(/MCQ, MSQ, and NAT/i)).toBeInTheDocument();

    // Official portal link
    const officialLink = screen.getByRole('link', { name: /Official GATE Portal/i });
    expect(officialLink).toHaveAttribute('href', 'https://gate.iitr.ac.in');

    // Sections
    expect(screen.getByText(/Admission Scope & National Regulatory Mandate/i)).toBeInTheDocument();
    expect(screen.getByText(/Frequently Asked Questions \(GATE\)/i)).toBeInTheDocument();
  });

  it('renders CAT hub with 198 marks, 66 questions and IIM citation', () => {
    renderExamHub('cat');

    // Title and Conducting Body
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/CAT: Complete Exam Pattern/i);
    expect(screen.getByText(/Conducted by Indian Institutes of Management \(IIMs\)/i)).toBeInTheDocument();

    // Key Stats
    expect(screen.getByText(/198 Marks \(66 Questions\)/i)).toBeInTheDocument();
    expect(screen.getByText(/\+3 \/ -1 \(MCQs\)/i)).toBeInTheDocument();

    // Official portal link
    const officialLink = screen.getByRole('link', { name: /Official CAT Portal/i });
    expect(officialLink).toHaveAttribute('href', 'https://iimcat.ac.in');

    // Sections
    expect(screen.getByText(/Admission Scope & National Regulatory Mandate/i)).toBeInTheDocument();
    expect(screen.getByText(/Frequently Asked Questions \(CAT\)/i)).toBeInTheDocument();
  });

  it('renders UPSC CSE hub with Civil Services 3-stage pattern and UPSC citation', () => {
    renderExamHub('upsc-cse');

    // Title and Conducting Body
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/UPSC CSE: Complete Exam Pattern/i);
    expect(screen.getByText(/Conducted by Union Public Service Commission \(UPSC\)/i)).toBeInTheDocument();

    // Key Stats
    expect(screen.getByText(/3 Stages \(Prelims, Mains, PI\)/i)).toBeInTheDocument();
    expect(screen.getAllByText(/2025 Marks/i).length).toBeGreaterThanOrEqual(1);

    // Official portal link
    const officialLink = screen.getByRole('link', { name: /Official UPSC CSE Portal/i });
    expect(officialLink).toHaveAttribute('href', 'https://www.upsc.gov.in');

    // Sections
    expect(screen.getByText(/Admission Scope & National Regulatory Mandate/i)).toBeInTheDocument();
    expect(screen.getByText(/Frequently Asked Questions \(UPSC CSE\)/i)).toBeInTheDocument();
  });

  it('renders JEE Advanced hub with IIT JAB citation and two mandatory papers', () => {
    renderExamHub('jee-advanced');

    // Title and Conducting Body
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/JEE Advanced: Complete Exam Pattern/i);
    expect(screen.getByText(/Conducted by Indian Institutes of Technology \(IITs \/ Joint Admission Board\)/i)).toBeInTheDocument();

    // Key Stats
    expect(screen.getByText(/Top 2.5 Lakh from JEE Main/i)).toBeInTheDocument();
    expect(screen.getByText(/Both Paper 1 & Paper 2/i)).toBeInTheDocument();

    // Official portal link
    const officialLink = screen.getByRole('link', { name: /Official JEE Advanced Portal/i });
    expect(officialLink).toHaveAttribute('href', 'https://jeeadv.ac.in');

    // Sections
    expect(screen.getByText(/Admission Scope & National Regulatory Mandate/i)).toBeInTheDocument();
    expect(screen.getByText(/Frequently Asked Questions \(JEE Advanced\)/i)).toBeInTheDocument();
  });

  it('renders a friendly fallback when the slug does not exist', () => {
    renderExamHub('non-existent-exam');

    expect(screen.getByText(/Exam Hub Not Found/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /JEE Main Guide/i })).toHaveAttribute('href', '/exams/jee-main');
    expect(screen.getByRole('link', { name: /NEET UG Guide/i })).toHaveAttribute('href', '/exams/neet-ug');
    expect(screen.getByRole('link', { name: /GATE Guide/i })).toHaveAttribute('href', '/exams/gate');
    expect(screen.getByRole('link', { name: /CAT Guide/i })).toHaveAttribute('href', '/exams/cat');
    expect(screen.getByRole('link', { name: /UPSC CSE Guide/i })).toHaveAttribute('href', '/exams/upsc-cse');
    expect(screen.getByRole('link', { name: /JEE Advanced Guide/i })).toHaveAttribute('href', '/exams/jee-advanced');
  });

  it('verifies all 6 national exam hubs contain content that comfortably exceeds the 800-word quality threshold', () => {
    const allHubs = getAllExamHubs();
    expect(allHubs.length).toBe(6);

    const countWords = (obj: any): number => {
      const text = JSON.stringify(obj);
      return text.replace(/[^a-zA-Z0-9\s]/g, ' ').split(/\s+/).filter(Boolean).length;
    };

    allHubs.forEach(hub => {
      const wordCount = countWords(hub);
      expect(wordCount).toBeGreaterThanOrEqual(800);
    });
  });
});
