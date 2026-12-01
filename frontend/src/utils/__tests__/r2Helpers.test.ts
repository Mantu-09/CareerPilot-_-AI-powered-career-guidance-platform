import { describe, it, expect } from 'vitest';
import { normalizeCollegeSlug, isCollegeDetailPathname } from '../../seo/collegeSlug.shared.mjs';
import {
  isBareHomepageUrl,
  getSafeJobApplyUrl,
  getSafeCompanyDisplay,
  getJobDescriptionDisplay,
} from '../jobDisplayHelpers';

describe('collegeSlug.shared casing & detail routing (R2a)', () => {
  it('normalizes uppercase, mixed-case, whitespace, and encoded slugs to lowercase', () => {
    expect(normalizeCollegeSlug('Hindu-College')).toBe('hindu-college');
    expect(normalizeCollegeSlug('  /IIT-Delhi/ ')).toBe('iit-delhi');
    expect(normalizeCollegeSlug('All-India-Institute-Of-Medical-Sciences-Delhi')).toBe(
      'all-india-institute-of-medical-sciences-delhi',
    );
  });

  it('distinguishes /colleges/:slug detail paths from static college sub-routes regardless of casing', () => {
    expect(isCollegeDetailPathname('/colleges/Hindu-College')).toBe(true);
    expect(isCollegeDetailPathname('/Colleges/iit-bombay/')).toBe(true);
    expect(isCollegeDetailPathname('/colleges/predictor')).toBe(false);
    expect(isCollegeDetailPathname('/colleges/Transparency')).toBe(false);
    expect(isCollegeDetailPathname('/colleges')).toBe(false);
  });
});

describe('jobDisplayHelpers (R2b employer-voice & broken apply guards)', () => {
  it('rejects missing and bare-homepage apply URLs while allowing deep apply URLs', () => {
    expect(isBareHomepageUrl('')).toBe(true);
    expect(isBareHomepageUrl('https://seeker.dmp.randstad.in/')).toBe(true);
    expect(isBareHomepageUrl('https://example.com')).toBe(true);
    expect(isBareHomepageUrl('javascript:void(0)')).toBe(true);
    expect(isBareHomepageUrl('https://careers.acme.in/jobs/software-intern')).toBe(false);
    expect(isBareHomepageUrl('https://company.com/?gh_jid=12345')).toBe(false);

    expect(getSafeJobApplyUrl('https://seeker.dmp.randstad.in/', null)).toBeNull();
    expect(getSafeJobApplyUrl('https://seeker.dmp.randstad.in/', 'https://careers.acme.in/openings/12')).toBe(
      'https://careers.acme.in/openings/12',
    );
  });

  it('handles missing company safely without crashing', () => {
    expect(getSafeCompanyDisplay('')).toEqual({ hasCompany: false, label: 'Employer name not listed' });
    expect(getSafeCompanyDisplay('  Tata Consultancy Services  ')).toEqual({
      hasCompany: true,
      label: 'Tata Consultancy Services',
    });
  });

  it('truncates employer-voice descriptions to <=300 chars and includes source attribution', () => {
    const employerVoice =
      'We are building the next generation of cloud infrastructure at Acme Tech. Join our team of passionate engineers where we offer mentorship, hybrid flexibility, comprehensive health benefits, learning budgets, and opportunities to ship distributed systems serving millions of users worldwide every day.';
    const out = getJobDescriptionDisplay(
      employerVoice,
      'Acme Tech',
      'https://acme.example.in/careers/intern-2026',
    );
    expect(out).not.toBeNull();
    expect(out!.isEmployerVoice).toBe(true);
    expect(out!.showSourceNotice).toBe(true);
    expect(out!.text.length).toBeLessThanOrEqual(300);
    expect(out!.sourceName).toBe('Acme Tech');
    expect(out!.sourceUrl).toBe('https://acme.example.in/careers/intern-2026');

    const neutralText = 'Entry-level graduate software engineering internship covering backend API development and automated testing.';
    const neutralOut = getJobDescriptionDisplay(neutralText, 'Acme Tech', null);
    expect(neutralOut!.isEmployerVoice).toBe(false);
    expect(neutralOut!.text).toBe(neutralText);
  });
});
