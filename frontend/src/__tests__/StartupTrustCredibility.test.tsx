/**
 * @vitest-environment jsdom
 */
import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import AboutPage from '../pages/AboutPage';
import ChangelogPage from '../pages/ChangelogPage';
import PressPage from '../pages/PressPage';
import NotFoundPage from '../pages/NotFoundPage';
import fs from 'fs';
import path from 'path';

describe('Phase 7: Startup Credibility, Trust Layer & Brand Provenance', () => {
  const renderWithProviders = (ui: React.ReactElement) => {
    return render(
      <HelmetProvider>
        <MemoryRouter>
          {ui}
        </MemoryRouter>
      </HelmetProvider>
    );
  };

  describe('AboutPage: Founder & Platform Architecture', () => {
    it('renders the founder section with Mantu Kumar, LPU credentials, and image', () => {
      renderWithProviders(<AboutPage />);

      // Founder name and title
      expect(screen.getByText('Mantu Kumar')).toBeInTheDocument();
      expect(screen.getByText(/Founder, Solo Engineer & Sole Proprietor/i)).toBeInTheDocument();
      expect(screen.getAllByText(/Lovely Professional University/i).length).toBeGreaterThan(0);

      // Founder image
      const founderImg = screen.getByAltText(/Mantu Kumar - Founder of CareerPilot/i);
      expect(founderImg).toBeInTheDocument();
      expect(founderImg).toHaveAttribute('src', '/images/founder.png');

      // Social & contact channels
      expect(screen.getByText(/GitHub Profile/i)).toBeInTheDocument();
      expect(screen.getByText(/LinkedIn/i)).toBeInTheDocument();
      expect(screen.getByText(/Direct Email/i)).toBeInTheDocument();
    });

    it('renders the platform stats and "What is Live Today" section', () => {
      renderWithProviders(<AboutPage />);

      // Platform coverage stats
      expect(screen.getAllByText('15').length).toBeGreaterThan(0);
      expect(screen.getByText(/National & State Exam Hubs/i)).toBeInTheDocument();
      expect(screen.getByText('6')).toBeInTheDocument();
      expect(screen.getAllByText(/Career Roadmaps/i).length).toBeGreaterThan(0);
      expect(screen.getByText('71,000+')).toBeInTheDocument();
      expect(screen.getByText(/Higher Education Records/i)).toBeInTheDocument();

      // What's live
      expect(screen.getByText(/What's Live on CareerPilot Today/i)).toBeInTheDocument();
      expect(screen.getByText(/15 National, State & Board Exam Hubs/i)).toBeInTheDocument();
      expect(screen.getByText(/Neutrality & Methodology Documentation/i)).toBeInTheDocument();
      expect(screen.getByText(/PYQs & Paper Request Board/i)).toBeInTheDocument();
    });

    it('links to accountability docs without unshipped roadmap or geo-verified claims', () => {
      renderWithProviders(<AboutPage />);

      expect(screen.queryByText(/Public Roadmap & Upcoming Milestones/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/Geo-Verified Campus Reviews/i)).not.toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Platform Changelog/i })).toHaveAttribute('href', '/changelog');
      expect(screen.getByRole('link', { name: /Verification Methodology/i })).toHaveAttribute('href', '/methodology');
    });
  });

  describe('ChangelogPage: Product Freshness & Release History', () => {
    it('renders the changelog header and major platform releases', () => {
      renderWithProviders(<ChangelogPage />);

      expect(screen.getByRole('heading', { level: 1, name: /Platform Changelog & Release Notes/i })).toBeInTheDocument();
      expect(screen.getByText('v2.4.0')).toBeInTheDocument();
      expect(screen.getByText(/Entrance Exam Intelligence Hubs & Comprehensive Career Roadmaps/i)).toBeInTheDocument();
      expect(screen.getByText('v2.3.0')).toBeInTheDocument();
      expect(screen.getByText(/Predictor Methodology & Institutional Transparency Portal/i)).toBeInTheDocument();
      expect(screen.getByText('v1.0.0')).toBeInTheDocument();
    });
  });

  describe('PressPage: Brand Guidelines & Official Assets', () => {
    it('renders quick facts, boilerplate, and brand download assets', () => {
      renderWithProviders(<PressPage />);

      expect(screen.getByRole('heading', { level: 1, name: /Press Kit & Official Brand Assets/i })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2, name: /Official Boilerplate/i })).toBeInTheDocument();
      expect(screen.getByText(/CareerPilot \(One word, CamelCase\)/i)).toBeInTheDocument();
      expect(screen.getByText(/Primary Symbol \(512x512 PNG\)/i)).toBeInTheDocument();
      expect(screen.getByText(/App Favicon \(48x48 PNG\)/i)).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2, name: /Brand Color Palette/i })).toBeInTheDocument();
      expect(screen.getByText(/Journalist & Editorial Inquiries/i)).toBeInTheDocument();
    });
  });

  describe('NotFoundPage: In-App 404 Recovery', () => {
    it('renders 404 code, helpful recovery message, and popular academic hub links', () => {
      renderWithProviders(<NotFoundPage />);

      expect(screen.getByText('404')).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 1, name: /Page Not Found/i })).toBeInTheDocument();
      expect(screen.getByText(/Back to Homepage/i)).toBeInTheDocument();
      expect(screen.getByText(/Exam Calendar/i)).toBeInTheDocument();
      expect(screen.getByText(/Cutoff Predictor/i)).toBeInTheDocument();
      expect(screen.getByText(/Previous Papers/i)).toBeInTheDocument();
      expect(screen.getByText(/Career Roadmaps/i)).toBeInTheDocument();
    });
  });

  describe('RFC 9116 Security.txt Compliance', () => {
    it('verifies that frontend/public/.well-known/security.txt exists and contains required fields', () => {
      const securityTxtPath = path.resolve(__dirname, '../../public/.well-known/security.txt');
      expect(fs.existsSync(securityTxtPath)).toBe(true);

      const content = fs.readFileSync(securityTxtPath, 'utf8');
      expect(content).toMatch(/Contact:\s*mailto:/i);
      expect(content).toMatch(/Expires:/i);
      expect(content).toMatch(/Canonical:\s*https:\/\/careerpilot\.software\/\.well-known\/security\.txt/i);
      expect(content).toMatch(/Preferred-Languages:/i);
    });
  });
});
