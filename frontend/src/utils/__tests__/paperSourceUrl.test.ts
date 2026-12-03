import { describe, it, expect } from 'vitest';
import {
  isPlaceholderPdfUrl,
  getVerifiedPaperPdfUrl,
  getVerifiedSolutionUrl,
  hasVerifiedPaperPdf,
  getOfficialPaperSource,
} from '../paperSourceUrl';

describe('paperSourceUrl helper (R2c placeholder denylist & official source mapping)', () => {
  it('blocks known placeholder hosts and sample filenames', () => {
    const blocked = [
      '',
      null,
      undefined,
      '#',
      'javascript:alert(1)',
      'https://www.orimi.com/pdf-test.pdf',
      'http://orimi.com/pdf-test.pdf',
      'https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF1',
      'https://example.com/paper.pdf',
      'https://sub.example.org/dummy.pdf',
      'https://cdn.site.in/files/dummy.pdf',
      'https://cdn.site.in/files/sample.pdf',
      'https://cdn.site.in/files/test.pdf',
    ];
    for (const url of blocked) {
      expect(isPlaceholderPdfUrl(url)).toBe(true);
    }
  });

  it('allows legitimate hosted PDF URLs', () => {
    const allowed = [
      'https://res.cloudinary.com/demo/image/upload/v1/jee_main_2024_shift1.pdf',
      'https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf',
      'https://r2.careerpilot.software/papers/gate-cs-2024.pdf',
    ];
    for (const url of allowed) {
      expect(isPlaceholderPdfUrl(url)).toBe(false);
    }
  });

  it('strips placeholder URLs from paper PDFs and solutions while keeping real files', () => {
    const fakePaper = {
      title: 'JEE Main 2024 Shift 1',
      fileUrl: 'https://www.orimi.com/pdf-test.pdf',
      languageEnUrl: 'https://www.orimi.com/pdf-test.pdf',
      languageHiUrl: 'https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF1',
      solutionEnUrl: 'https://example.com/sol.pdf',
      hasSolution: true,
    };
    expect(getVerifiedPaperPdfUrl(fakePaper, 'en')).toBeNull();
    expect(getVerifiedPaperPdfUrl(fakePaper, 'hi')).toBeNull();
    expect(getVerifiedSolutionUrl(fakePaper, 'en')).toBeNull();
    expect(hasVerifiedPaperPdf(fakePaper)).toBe(false);

    const realPaper = {
      title: 'GATE CS 2024',
      languageEnUrl: 'https://res.cloudinary.com/careerpilot/raw/upload/gate_cs_2024.pdf',
      solutionEnUrl: 'https://res.cloudinary.com/careerpilot/raw/upload/gate_cs_2024_key.pdf',
      hasSolution: true,
    };
    expect(getVerifiedPaperPdfUrl(realPaper, 'en')).toBe('https://res.cloudinary.com/careerpilot/raw/upload/gate_cs_2024.pdf');
    expect(getVerifiedSolutionUrl(realPaper, 'en')).toBe('https://res.cloudinary.com/careerpilot/raw/upload/gate_cs_2024_key.pdf');
    expect(hasVerifiedPaperPdf(realPaper)).toBe(true);
  });

  it('maps exam types and titles to verified conducting-body past-papers portals', () => {
    expect(getOfficialPaperSource({ title: 'JEE Main 2025 Jan', examType: { name: 'JEE Main' } }).url).toBe('https://jeemain.nta.nic.in/');
    expect(getOfficialPaperSource({ title: 'JEE Advanced Paper 1' }).url).toBe('https://jeeadv.ac.in/');
    expect(getOfficialPaperSource({ title: 'NEET UG 2024 Code Q1' }).url).toBe('https://neet.nta.nic.in/public-notices/');
    expect(getOfficialPaperSource({ title: 'GATE CS 2024' }).url).toBe('https://gate2027.iitm.ac.in/question_paper_pattern');
    expect(getOfficialPaperSource({ title: 'UPSC CSE Prelims GS-1' }).url).toBe('https://www.upsc.gov.in/');
    expect(getOfficialPaperSource({ title: 'CLAT 2025' }).url).toBe('https://consortiumofnlus.ac.in/clat-2027/');
    expect(getOfficialPaperSource({ title: 'CBSE Class 12 Physics', board: { shortName: 'CBSE' } }).url).toBe('https://www.cbse.gov.in/');
    expect(getOfficialPaperSource({ title: 'B.Tech Semester 3 Operating Systems' })).toMatchObject({
      isInternal: true,
      url: '/exam-calendar',
    });
  });
});
