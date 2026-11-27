/**
 * @vitest-environment jsdom
 * InternalLinkingArchitecture.test.tsx
 * Phase 6 — Internal Linking & Site Architecture Rebalancing test suite
 */
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

// Mock contexts
vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    isAuthenticated: false,
    logout: vi.fn(),
  }),
}));

vi.mock('../context/ThemeContext', () => ({
  useTheme: () => ({
    isDark: false,
    toggleTheme: vi.fn(),
  }),
}));

// Mock seo
vi.mock('../seo', () => ({
  getSEOMetadata: (path: string) => ({
    title: `Title for ${path}`,
    description: `Description for ${path}`,
    canonicalUrl: `https://careerpilot.software${path}`,
    schema: [],
  }),
  useSEO: vi.fn(),
  SEOHead: () => null,
}));

import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

describe('Phase 6: Internal Linking & Site Architecture Rebalancing', () => {
  describe('Navbar Architecture & Link Equity Rebalancing', () => {
    it('renders the rebalanced announcement bar targeting /exam-calendar and /careers', () => {
      render(
        <HelmetProvider>
          <MemoryRouter>
            <Navbar />
          </MemoryRouter>
        </HelmetProvider>
      );

      const calendarLink = screen.getByRole('link', { name: /View Calendar/i });
      expect(calendarLink).toHaveAttribute('href', '/exam-calendar');

      const careersLink = screen.getByRole('link', { name: /Explore Roadmaps/i });
      expect(careersLink).toHaveAttribute('href', '/career-roadmaps');
    });

    it('renders desktop navigation with Exams, Colleges, Papers, Careers, Tools, and direct links', () => {
      render(
        <HelmetProvider>
          <MemoryRouter>
            <Navbar />
          </MemoryRouter>
        </HelmetProvider>
      );

      // Verify dropdown trigger buttons
      expect(screen.getByRole('button', { name: /^Exams/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /^Colleges/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /^Papers/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /^Careers/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /^Tools/i })).toBeInTheDocument();

      // Verify direct navigation links
      const aiLink = screen.getByRole('link', { name: /AI Guidance/i });
      expect(aiLink).toHaveAttribute('href', '/ai-chat');

      const aboutLinks = screen.getAllByRole('link', { name: /^About/i });
      expect(aboutLinks.some(l => l.getAttribute('href') === '/about')).toBe(true);
    });
  });

  describe('Footer Architecture & Authoritative Hubs Coverage', () => {
    it('renders all 5 authoritative link columns', () => {
      render(
        <HelmetProvider>
          <MemoryRouter>
            <Footer />
          </MemoryRouter>
        </HelmetProvider>
      );

      expect(screen.getByRole('heading', { level: 3, name: /Entrance Exams/i })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 3, name: /Career Roadmaps/i })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 3, name: /Colleges & Predictor/i })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 3, name: /Resources & Tools/i })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 3, name: /Company & Legal/i })).toBeInTheDocument();
    });

    it('contains footer links to all 10 national and state exam hubs', () => {
      render(
        <HelmetProvider>
          <MemoryRouter>
            <Footer />
          </MemoryRouter>
        </HelmetProvider>
      );

      const examSlugs = [
        'jee-main', 'neet-ug', 'gate', 'cat', 'upsc-cse',
        'jee-advanced', 'cuet-ug', 'clat', 'bitsat', 'wbjee'
      ];

      for (const slug of examSlugs) {
        const link = screen.getByRole('link', { name: new RegExp(slug.replace('-', ' '), 'i') });
        expect(link).toHaveAttribute('href', `/exams/${slug}`);
      }
    });

    it('contains footer links to all 6 career roadmap hubs', () => {
      render(
        <HelmetProvider>
          <MemoryRouter>
            <Footer />
          </MemoryRouter>
        </HelmetProvider>
      );

      const careerLinks = [
        { name: /Software Engineer/i, href: '/careers/software-engineer' },
        { name: /Data Scientist/i, href: '/careers/data-scientist' },
        { name: /Doctor \(MBBS\)/i, href: '/careers/doctor' },
        { name: /Civil Services \(IAS\)/i, href: '/careers/civil-services' },
        { name: /Chartered Accountant/i, href: '/careers/chartered-accountant' },
        { name: /Commercial Lawyer/i, href: '/careers/commercial-lawyer' },
      ];

      for (const { name, href } of careerLinks) {
        const link = screen.getByRole('link', { name });
        expect(link).toHaveAttribute('href', href);
      }
    });

    it('contains study resources, paper requests, feedback and legal cluster links', () => {
      render(
        <HelmetProvider>
          <MemoryRouter>
            <Footer />
          </MemoryRouter>
        </HelmetProvider>
      );

      expect(screen.getByRole('link', { name: /Previous Year Papers/i })).toHaveAttribute('href', '/papers');
      expect(screen.getByRole('link', { name: /Paper Request Board/i })).toHaveAttribute('href', '/paper-requests');
      expect(screen.getByRole('link', { name: /Handwritten Notes/i })).toHaveAttribute('href', '/notes');
      expect(screen.getByRole('link', { name: /Student Feedback & Reviews/i })).toHaveAttribute('href', '/feedback');
      expect(screen.getByRole('link', { name: /Privacy Policy/i })).toHaveAttribute('href', '/privacy-policy');
      expect(screen.getByRole('link', { name: /Terms of Service/i })).toHaveAttribute('href', '/terms');
      expect(screen.getByRole('link', { name: /Disclaimer/i })).toHaveAttribute('href', '/disclaimer');
      expect(screen.getByRole('link', { name: /Cookie Policy/i })).toHaveAttribute('href', '/cookie-policy');
      expect(screen.getByRole('link', { name: /Copyright & DMCA/i })).toHaveAttribute('href', '/copyright');
      expect(screen.getByRole('link', { name: /XML Sitemap/i })).toHaveAttribute('href', '/sitemap.xml');
    });
  });
});
