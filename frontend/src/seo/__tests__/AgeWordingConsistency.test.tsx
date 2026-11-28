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
import PrivacyPolicyPage from '../../pages/PrivacyPolicyPage';
import TermsOfServicePage from '../../pages/TermsOfServicePage';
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

describe('Minimum age wording consistency (SITE_CONFIG.minAge)', () => {
  it('defines a numeric minAge in SITE_CONFIG matching registration UI', () => {
    expect(SITE_CONFIG.minAge).toBe(16);
  });

  it('PrivacyPolicyPage reflects SITE_CONFIG.minAge without claiming unimplemented checks', () => {
    const { container } = renderPage(<PrivacyPolicyPage />);
    const text = container.textContent || '';

    expect(text).toContain(`aged ${SITE_CONFIG.minAge} and above`);
    expect(text).toContain('Public pages and guides can be read without an account.');
    expect(text).toContain('confirm by self-declaration');
    expect(text).toContain('parent or guardian');
    expect(text).toContain('under 18');
    expect(text).toContain(SITE_CONFIG.emails.privacy);
    expect(text).not.toMatch(/\b13\b/);
    expect(text).not.toMatch(/verifiable parental/i);

    const contactLink = screen.getByRole('link', { name: /Contact page/i });
    expect(contactLink).toHaveAttribute('href', '/contact');
  });

  it('TermsOfServicePage aligns acceptance and eligibility with SITE_CONFIG.minAge', () => {
    const { container } = renderPage(<TermsOfServicePage />);
    const text = container.textContent || '';

    expect(text).toContain(`at least ${SITE_CONFIG.minAge} years of age`);
    expect(text).toContain(`at least ${SITE_CONFIG.minAge} years old`);
    expect(text).toContain('parent or guardian');
    expect(text).toContain('under 18');
    expect(text).not.toMatch(/\b13\b/);
    expect(text).not.toMatch(/verifiable parental/i);
  });

  it('RegisterPage renders age checkbox label from SITE_CONFIG.minAge', () => {
    renderPage(<RegisterPage />);
    expect(
      screen.getByText(`I confirm that I am ${SITE_CONFIG.minAge} years of age or older.`)
    ).toBeInTheDocument();
  });
});
