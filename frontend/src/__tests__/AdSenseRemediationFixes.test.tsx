/**
 * @vitest-environment jsdom
 */
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import RegisterPage from '../pages/RegisterPage';
import { sanitizeExternalJobUrl, getSafeJobApplyUrl } from '../utils/jobDisplayHelpers';
import { getOfficialPaperSource } from '../utils/paperSourceUrl';
import { hasAcceptedCookieConsent, setUserData, trackEvent } from '../utils/analytics';

const mockRegister = vi.fn();

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    register: mockRegister,
    googleLogin: vi.fn(),
    isAuthenticated: false,
  }),
}));

describe('AdSense Remediation Regression Suite (Frontend)', () => {
  afterEach(() => {
    cleanup();
    localStorage.clear();
    mockRegister.mockReset();
    vi.unstubAllEnvs();
  });

  it('F-03: blocks registration form submission when over16 age-gate checkbox is unchecked', async () => {
    render(
      <HelmetProvider>
        <MemoryRouter>
          <RegisterPage />
        </MemoryRouter>
      </HelmetProvider>
    );

    fireEvent.change(screen.getByPlaceholderText('Enter your full name'), { target: { value: 'Student User' } });
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), { target: { value: 'student@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('Min. 10 characters'), { target: { value: 'ValidPass@2026' } });
    fireEvent.click(screen.getByText('Student'));
    const termsBox = screen.getByRole('checkbox', { name: /Terms/i });
    fireEvent.click(termsBox);

    const submitBtn = screen.getByRole('button', { name: /Create Account/i });
    fireEvent.click(submitBtn);

    expect(mockRegister).not.toHaveBeenCalled();
    expect(screen.getByText(/Please confirm you are 16 years of age or older/i)).toBeInTheDocument();
  });

  it('F-08: sanitizeExternalJobUrl strips utm_*, referralCode, ref while keeping ATS params', () => {
    expect(
      sanitizeExternalJobUrl('https://jobs.example.com/apply?gh_jid=12345&utm_source=chatgpt.com&referralCode=ABC')
    ).toBe('https://jobs.example.com/apply?gh_jid=12345');

    expect(
      getSafeJobApplyUrl('https://careers.acme.com/jobs/backend?ref=partner&utm_medium=social', null)
    ).toBe('https://careers.acme.com/jobs/backend');
  });

  it('F-07 & F-24: getOfficialPaperSource resolves SSC, AKTU, and BITSAT to working external portals', () => {
    expect(getOfficialPaperSource({ title: 'SSC CGL 2024 Tier-1 (Digital)' }).url).toBe('https://ssc.gov.in/');
    expect(getOfficialPaperSource({ title: 'AKTU B.Tech CSE Sem 3 2024 (Digital)' }).url).toBe('https://aktu.ac.in/');
    expect(getOfficialPaperSource({ title: 'BITSAT 2025 Mock' }).url).toBe('https://www.bits-pilani.ac.in/');
  });

  it('F-02: analytics setUserData and trackEvent do NOT fire pre-consent or under essential-only', () => {
    const calls: any[] = [];
    (window as any).gtag = (...args: any[]) => calls.push(args);

    expect(hasAcceptedCookieConsent()).toBe(false);
    setUserData({ email: 'student@example.com', firstName: 'Student' });
    trackEvent('test_event', { foo: 'bar' });
    expect(calls).toHaveLength(0);

    localStorage.setItem('careerpilot_cookie_consent', 'essential');
    setUserData({ email: 'student@example.com' });
    trackEvent('test_event', { foo: 'bar' });
    expect(calls).toHaveLength(0);

    localStorage.setItem('careerpilot_cookie_consent', 'accepted');
    expect(hasAcceptedCookieConsent()).toBe(true);
    setUserData({ email: 'student@example.com' });
    trackEvent('test_event', { foo: 'bar' });
    expect(calls).toHaveLength(2);
  });
});
