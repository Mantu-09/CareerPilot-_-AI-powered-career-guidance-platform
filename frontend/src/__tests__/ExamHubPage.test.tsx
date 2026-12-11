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
  }, 10000);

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
    expect(officialLink).toHaveAttribute('href', 'https://gate2027.iitm.ac.in');

    // Sections
    expect(screen.getByText(/Admission Scope & National Regulatory Mandate/i)).toBeInTheDocument();
    expect(screen.getByText(/Frequently Asked Questions \(GATE\)/i)).toBeInTheDocument();
  });

  it('renders CAT hub with 204 marks, 68 questions and IIM citation', () => {
    renderExamHub('cat');

    // Title and Conducting Body
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/CAT: Complete Exam Pattern/i);
    expect(screen.getByText(/Conducted by Indian Institutes of Management \(IIMs\)/i)).toBeInTheDocument();

    // Key Stats
    expect(screen.getByText(/204 Marks \(68 Questions\)/i)).toBeInTheDocument();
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

  it('renders CUET-UG hub with NTA citation and multi-section structure', () => {
    renderExamHub('cuet-ug');

    // Title and Conducting Body
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/CUET-UG: Complete Exam Pattern/i);
    expect(screen.getByText(/Conducted by National Testing Agency \(NTA\)/i)).toBeInTheDocument();

    // Key Stats
    expect(screen.getByText(/13.5\+ Lakh Registered Students/i)).toBeInTheDocument();
    expect(screen.getByText(/\+5 for Correct, -1 for Incorrect/i)).toBeInTheDocument();

    // Official portal link
    const officialLink = screen.getByRole('link', { name: /Official CUET-UG Portal/i });
    expect(officialLink).toHaveAttribute('href', 'https://cuet.nta.nic.in');

    // Sections
    expect(screen.getByText(/Admission Scope & National Regulatory Mandate/i)).toBeInTheDocument();
    expect(screen.getByText(/Frequently Asked Questions \(CUET-UG\)/i)).toBeInTheDocument();
  });

  it('renders CLAT hub with Consortium of NLUs citation and passage-based pattern', () => {
    renderExamHub('clat');

    // Title and Conducting Body
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/CLAT: Complete Exam Pattern/i);
    expect(screen.getByText(/Conducted by Consortium of National Law Universities \(Consortium of NLUs\)/i)).toBeInTheDocument();

    // Key Stats
    expect(screen.getByText(/120 Passage-Based Questions/i)).toBeInTheDocument();
    expect(screen.getByText(/\+1.00 for Correct, -0.25 for Incorrect/i)).toBeInTheDocument();

    // Official portal link
    const officialLink = screen.getByRole('link', { name: /Official CLAT Portal/i });
    expect(officialLink).toHaveAttribute('href', 'https://consortiumofnlus.ac.in');

    // Sections
    expect(screen.getByText(/Admission Scope & National Regulatory Mandate/i)).toBeInTheDocument();
    expect(screen.getByText(/Frequently Asked Questions \(CLAT\)/i)).toBeInTheDocument();
  });

  it('renders BITSAT hub with BITS Pilani citation and 12 bonus questions', () => {
    renderExamHub('bitsat');

    // Title and Conducting Body
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/BITSAT: Complete Exam Pattern/i);
    expect(screen.getByText(/Conducted by Birla Institute of Technology and Science \(BITS Pilani\)/i)).toBeInTheDocument();

    // Key Stats
    expect(screen.getByText(/130 Questions \(\+12 Extra Bonus Questions\)/i)).toBeInTheDocument();
    expect(screen.getByText(/\+3 for Correct, -1 for Incorrect/i)).toBeInTheDocument();

    // Official portal link
    const officialLink = screen.getByRole('link', { name: /Official BITSAT Portal/i });
    expect(officialLink).toHaveAttribute('href', 'https://www.bits-pilani.ac.in/admissions/');

    // Sections
    expect(screen.getByText(/Admission Scope & National Regulatory Mandate/i)).toBeInTheDocument();
    expect(screen.getByText(/Frequently Asked Questions \(BITSAT\)/i)).toBeInTheDocument();
  });

  it('renders WBJEE hub with WBJEEB citation, Jadavpur University and Category 3 marking', () => {
    renderExamHub('wbjee');

    // Title and Conducting Body
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/WBJEE: Complete Exam Pattern/i);
    expect(screen.getByText(/Conducted by West Bengal Joint Entrance Examinations Board \(WBJEEB\)/i)).toBeInTheDocument();

    // Key Stats
    expect(screen.getByText(/200 Marks \(Math 100 \+ Physics 50 \+ Chem 50\)/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Jadavpur University FET/i)[0]).toBeInTheDocument();

    // Official portal link
    const officialLink = screen.getByRole('link', { name: /Official WBJEE Portal/i });
    expect(officialLink).toHaveAttribute('href', 'https://wbjeeb.nic.in');

    // Sections
    expect(screen.getByText(/Admission Scope & National Regulatory Mandate/i)).toBeInTheDocument();
    expect(screen.getByText(/Frequently Asked Questions \(WBJEE\)/i)).toBeInTheDocument();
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
    expect(screen.getByRole('link', { name: /CUET-UG Guide/i })).toHaveAttribute('href', '/exams/cuet-ug');
    expect(screen.getByRole('link', { name: /CLAT Guide/i })).toHaveAttribute('href', '/exams/clat');
    expect(screen.getByRole('link', { name: /BITSAT Guide/i })).toHaveAttribute('href', '/exams/bitsat');
    expect(screen.getByRole('link', { name: /WBJEE Guide/i })).toHaveAttribute('href', '/exams/wbjee');
  });

  it('verifies all 19 national, state and board exam hubs contain content that comfortably exceeds the 800-word quality threshold', () => {
    const allHubs = getAllExamHubs();
    expect(allHubs.length).toBe(19);

    const countWords = (obj: any): number => {
      const text = JSON.stringify(obj);
      return text.replace(/[^a-zA-Z0-9\s]/g, ' ').split(/\s+/).filter(Boolean).length;
    };

    allHubs.forEach(hub => {
      const wordCount = countWords(hub);
      expect(wordCount).toBeGreaterThanOrEqual(800);
    });
  });

  it.each(getAllExamHubs())(
    'renders Important dates checkedDate separately from Last updated for $slug',
    hub => {
      const { unmount } = render(
        <HelmetProvider>
          <MemoryRouter initialEntries={[`/exams/${hub.slug}`]}>
            <Routes>
              <Route path="/exams/:slug" element={<ExamHubPage />} />
            </Routes>
          </MemoryRouter>
        </HelmetProvider>
      );

      const datesSection = document.getElementById('important-dates');
      expect(datesSection).not.toBeNull();
      expect(screen.getByRole('heading', { name: new RegExp(`Important dates \\(${hub.importantDates.cycle}\\)`, 'i') })).toBeInTheDocument();
      expect(hub.importantDates.checkedDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(screen.getByText(new RegExp(`Dates checked on ${hub.importantDates.checkedDate}`, 'i'))).toBeInTheDocument();
      expect(screen.getByText(new RegExp(`By CareerPilot Editorial Team.*Last updated:\\s*${hub.lastUpdated}`))).toBeInTheDocument();
      const matchingPortalLinks = screen
        .getAllByRole('link', { name: new RegExp(hub.importantDates.officialUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) })
        .filter(link => datesSection?.contains(link));
      expect(matchingPortalLinks.length).toBeGreaterThanOrEqual(1);

      hub.importantDates.events.forEach(ev => {
        if (ev.status === 'not yet announced') {
          expect(ev.date).toBe('Not yet announced; check the official portal');
        }
      });

      const purposeWords = hub.overview.purpose.trim().split(/\s+/).length;
      expect(purposeWords).toBeGreaterThanOrEqual(40);
      expect(purposeWords).toBeLessThanOrEqual(60);

      unmount();
    }
  );
});
