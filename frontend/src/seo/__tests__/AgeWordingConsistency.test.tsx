/**
 * @vitest-environment jsdom
 */
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { SITE_CONFIG } from '../../config/siteConfig';
import { getSEOMetadata } from '../metadata/seoConfig';
import PrivacyPolicyPage from '../../pages/PrivacyPolicyPage';
import TermsOfServicePage from '../../pages/TermsOfServicePage';
import CookiePolicyPage from '../../pages/CookiePolicyPage';
import DisclaimerPage from '../../pages/DisclaimerPage';
import DMCAPage from '../../pages/DMCAPage';
import RegisterPage from '../../pages/RegisterPage';

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    register: vi.fn(),
    googleLogin: vi.fn(),
    isAuthenticated: false,
  }),
}));

const renderPage = (ui: React.ReactElement) =>
  render(
    <HelmetProvider>
      <MemoryRouter>{ui}</MemoryRouter>
    </HelmetProvider>
  );

describe('Minimum age wording & policy date consistency', () => {
  it('defines minAge=16 and bumped policyLastUpdated=28 November 2026 while preserving effectiveDate', () => {
    expect(SITE_CONFIG.minAge).toBe(16);
    expect(SITE_CONFIG.policyLastUpdated).toBe('28 November 2026');
    expect(SITE_CONFIG.policyLastUpdatedIso).toBe('2026-11-28');
    expect(SITE_CONFIG.effectiveDate).toBe('26 October 2026');
  });

  it('PrivacyPolicyPage states exact checkbox/self-declaration reality without claiming unimplemented checks', () => {
    const { container } = renderPage(<PrivacyPolicyPage />);
    const text = container.textContent || '';

    expect(text).toContain(`Last updated: ${SITE_CONFIG.policyLastUpdated}`);
    expect(text).toContain(`aged ${SITE_CONFIG.minAge} and above`);
    expect(text).toContain('Public pages and guides can be read without an account.');
    expect(text).toContain('The email sign-up form includes a minimum-age confirmation checkbox; CareerPilot does not currently verify dates of birth or operate a parental-consent workflow.');
    expect(text).toContain(`which set the minimum age at ${SITE_CONFIG.minAge}`);
    expect(text).toContain('Users under 18 should use the platform with a parent or guardian');
    expect(text).toContain(SITE_CONFIG.emails.privacy);
    expect(text).not.toMatch(/\b13\b/);
    expect(text).not.toMatch(/verifiable parental/i);
    expect(text).not.toMatch(/\b(asks|requires?)\b[^.]{0,60}\bconfirm\b/i);

    const contactLink = screen.getByRole('link', { name: /Contact page/i });
    expect(contactLink).toHaveAttribute('href', '/contact');
  });

  it('TermsOfServicePage aligns acceptance and eligibility with SITE_CONFIG.minAge and exact checkbox wording', () => {
    const { container } = renderPage(<TermsOfServicePage />);
    const text = container.textContent || '';

    expect(text).toContain(`Effective: ${SITE_CONFIG.effectiveDate}`);
    expect(text).toContain(`Last updated: ${SITE_CONFIG.policyLastUpdated}`);
    expect(text).toContain(`minimum age of ${SITE_CONFIG.minAge}`);
    expect(text).toContain(`set the minimum age at ${SITE_CONFIG.minAge}`);
    expect(text).toContain('The email sign-up form includes a minimum-age confirmation checkbox, and CareerPilot does not currently verify dates of birth or operate a parental-consent workflow');
    expect(text).toContain('Users under 18 should use CareerPilot with a parent or guardian');
    expect(text).not.toMatch(/\b13\b/);
    expect(text).not.toMatch(/verifiable parental/i);
    expect(text).not.toMatch(/\b(asks|requires?)\b[^.]{0,60}\bconfirm\b/i);
  });

  it('CookiePolicyPage, DisclaimerPage, and DMCAPage show the same SITE_CONFIG.policyLastUpdated date', () => {
    for (const Component of [CookiePolicyPage, DisclaimerPage, DMCAPage]) {
      const { container } = renderPage(<Component />);
      expect(container.textContent || '').toContain(`Last updated: ${SITE_CONFIG.policyLastUpdated}`);
    }
  });

  it('SEO metadata serializes JSON-LD WebPage dateModified equal to policyLastUpdatedIso on legal pages', () => {
    for (const route of ['/privacy-policy', '/privacy', '/terms', '/disclaimer', '/cookie-policy', '/copyright']) {
      const meta = getSEOMetadata(route);
      const schemas = Array.isArray(meta.schema) ? meta.schema : [meta.schema];
      const webPage = schemas.find((s: any) => s && s['@type'] === 'WebPage');
      expect(webPage).toBeDefined();
      expect(webPage.dateModified).toBe(SITE_CONFIG.policyLastUpdatedIso);
    }
  });

  it('RegisterPage renders age checkbox label from SITE_CONFIG.minAge', () => {
    renderPage(<RegisterPage />);
    expect(
      screen.getByText(`I confirm that I am ${SITE_CONFIG.minAge} years of age or older.`)
    ).toBeInTheDocument();
  });
});
