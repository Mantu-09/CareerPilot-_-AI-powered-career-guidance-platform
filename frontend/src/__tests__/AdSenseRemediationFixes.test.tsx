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
import CookieConsentBanner from '../components/CookieConsentBanner';
import AssessmentPage from '../pages/AssessmentPage';
import ContactPage from '../pages/ContactPage';
import { generateCollegesHubMeta, generateCollegeDetailMeta, generateListingPageMeta } from '../features/college-finder/utils/seoMeta';

const mockRegister = vi.fn();

if (typeof globalThis.IntersectionObserver === 'undefined') {
  globalThis.IntersectionObserver = class IntersectionObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() { return []; }
  } as any;
}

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

  it('Task 1 & 3: CookieConsentBanner shows immediately without delay, prevents stacking on cmpuishown, and syncs TCF v2.3 acceptance & withdrawal', () => {
    const gtagCalls: any[] = [];
    const events: string[] = [];
    (window as any).gtag = (...args: any[]) => gtagCalls.push(args);
    window.addEventListener('careerpilot:consent-accepted', () => events.push('accepted'));
    window.addEventListener('careerpilot:consent-essential', () => events.push('essential'));

    // 1) Custom banner renders immediately when no storage preference exists
    const { unmount } = render(
      <MemoryRouter>
        <CookieConsentBanner />
      </MemoryRouter>
    );
    expect(screen.getByTestId('cookie-consent-banner')).toBeInTheDocument();
    unmount();

    // 2) TCF v2.3 CMP sync test
    localStorage.clear();
    let tcfCb: ((data: any, ok: boolean) => void) | null = null;
    (window as any).__tcfapi = (cmd: string, _ver: number, cb: (data: any, ok: boolean) => void) => {
      if (cmd === 'addEventListener') tcfCb = cb;
    };

    render(
      <MemoryRouter>
        <CookieConsentBanner />
      </MemoryRouter>
    );

    // cmpuishown hides custom banner so two banners never stack
    tcfCb?.({ eventStatus: 'cmpuishown', gdprApplies: true }, true);
    expect(screen.queryByTestId('cookie-consent-banner')).toBeNull();

    // useractioncomplete granting purposes 1, 3, 4 and Google vendor 755 syncs gtag + events
    tcfCb?.(
      {
        eventStatus: 'useractioncomplete',
        gdprApplies: true,
        tcString: 'CPxxxx',
        purpose: { consents: { 1: true, 3: true, 4: true } },
        vendor: { consents: { 755: true } },
      },
      true
    );
    expect(localStorage.getItem('careerpilot_cookie_consent')).toBe('accepted');
    expect(events).toContain('accepted');
    expect(gtagCalls.some((c) => c[0] === 'consent' && c[1] === 'update' && c[2]?.ad_personalization === 'granted')).toBe(true);

    // Consent withdrawal via TCF update disables ad personalization & fires essential event
    tcfCb?.(
      {
        eventStatus: 'useractioncomplete',
        gdprApplies: true,
        tcString: 'CPyyyy',
        purpose: { consents: { 1: true, 3: false, 4: false } },
        vendor: { consents: { 755: false } },
      },
      true
    );
    expect(localStorage.getItem('careerpilot_cookie_consent')).toBe('essential');
    expect(events).toContain('essential');
    expect(gtagCalls.some((c) => c[0] === 'consent' && c[1] === 'update' && c[2]?.ad_personalization === 'denied')).toBe(true);

    delete (window as any).__tcfapi;
  });

  it('Task 4 & 6: AssessmentPage and ContactPage remove unsupported marketing claims and align H1', () => {
    const aRender = render(
      <HelmetProvider>
        <MemoryRouter>
          <AssessmentPage />
        </MemoryRouter>
      </HelmetProvider>
    );
    expect(aRender.container.textContent).not.toContain('100,000 students');
    expect(aRender.container.textContent).not.toContain('999');
    expect(aRender.container.textContent).not.toContain('Success Stories');
    aRender.unmount();

    const cRender = render(
      <HelmetProvider>
        <MemoryRouter>
          <ContactPage />
        </MemoryRouter>
      </HelmetProvider>
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Contact CareerPilot');
    expect(cRender.container.textContent).not.toContain('Live Chat Support');
    cRender.unmount();
  });

  it('Task 1 (Final Correction): Colleges seoMeta avoids unverified fees/cutoffs/placement promises', () => {
    const hubMeta = generateCollegesHubMeta({});
    expect(hubMeta.title).not.toContain('Cutoffs & Fees');
    expect(hubMeta.description).not.toContain('placement packages');
    expect(hubMeta.description).toContain('wherever verified');

    const detailMeta = generateCollegeDetailMeta({ name: 'Test Institute', slug: 'test-institute', city: 'Pune', state: 'Maharashtra' } as any);
    expect(detailMeta.title).not.toContain('Fees, Cutoffs, Placements');
    expect(detailMeta.description).not.toContain('placement statistics');
    expect(detailMeta.description).toContain('where published');

    const listingMeta = generateListingPageMeta('Maharashtra', 'Engineering', { total: 1200, nirfCount: 25 });
    expect(listingMeta.title).not.toContain('Rankings & Fees');
    expect(listingMeta.description).not.toContain('placement packages');
    expect(listingMeta.description).toContain('where published');
  });
});
