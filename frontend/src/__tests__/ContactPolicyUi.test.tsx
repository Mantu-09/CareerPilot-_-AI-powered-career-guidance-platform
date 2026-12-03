/**
 * @vitest-environment jsdom
 */

import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import JobsPage from '../pages/JobsPage';
import HomeTutorSearchPage from '../pages/HomeTutorSearchPage';

let mockIsAuthenticated = false;
let mockToken: string | null = null;
let mockUser: any = null;

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    isAuthenticated: mockIsAuthenticated,
    token: mockToken,
    user: mockUser,
    isLoading: false,
    login: vi.fn(),
    logout: vi.fn(),
  }),
}));

vi.mock('../seo', () => ({
  useSEO: vi.fn(),
  getSEOMetadata: vi.fn().mockReturnValue({
    title: 'CareerPilot',
    description: 'CareerPilot description',
    canonicalUrl: 'https://careerpilot.software/',
  }),
}));

vi.mock('framer-motion', () => ({
  motion: new Proxy(
    {},
    {
      get: (_target, prop: string) =>
        React.forwardRef(({ children, ...props }: any, ref) =>
          React.createElement(prop, { ...props, ref }, children)
        ),
    }
  ),
  AnimatePresence: ({ children }: any) => React.createElement(React.Fragment, null, children),
}));

const sampleJob = {
  id: 'job-101',
  title: 'Frontend Engineering Intern',
  company: 'Acme Analytics',
  type: 'internship',
  category: 'engineering',
  description: 'Build student analytics dashboards with React and TypeScript.',
  responsibilities: ['Build UI components'],
  requirements: ['React basics'],
  skills: ['React', 'TypeScript'],
  qualifications: ['B.Tech'],
  experience: 'Fresher',
  salaryMin: 20000,
  salaryMax: 30000,
  salaryType: 'monthly',
  currency: 'INR',
  location: 'Bengaluru',
  locationType: 'remote',
  applyLink: 'https://careers.acme-analytics.example/jobs/101',
  isFeatured: false,
  isUrgent: false,
  views: 12,
  applicationsCount: 3,
  createdAt: '2026-11-25T10:00:00.000Z',
  contactEmail: 'hr@acme-analytics.example',
  contactPhone: '+91-9811112222',
};

const sampleTutor = {
  id: 'tutor-202',
  user_id: 'tutor-owner-1',
  full_name: 'Prof. Rakesh Sharma',
  email: 'rakesh@private.example',
  phone: '+91-9822223333',
  gender: 'male',
  tutor_type: 'professional',
  city: 'Patna',
  state: 'Bihar',
  area: 'Kankarbagh',
  pincode: '800020',
  service_radius_km: 5,
  subjects: ['Physics', 'Mathematics'],
  classes: ['11th', '12th'],
  boards: ['CBSE'],
  languages: ['English', 'Hindi'],
  experience_years: 8,
  highest_qualification: 'M.Sc Physics',
  specializations: ['JEE Main'],
  hourly_rate: 700,
  is_negotiable: true,
  demo_class_free: true,
  available_days: ['Mon', 'Wed'],
  available_time_slots: { evening: true },
  bio: 'Dedicated Physics & Maths mentor.',
  rating: 4.9,
  total_reviews: 18,
  profile_views: 44,
  verification_status: 'verified',
};

function setupFetchMock() {
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const headers = (init?.headers || {}) as Record<string, string>;
    const hasAuth = Boolean(headers.Authorization || headers.authorization);

    if (/\/api\/v1\/jobs\/public\/[^/?]+/.test(url)) {
      const jobPayload = hasAuth
        ? sampleJob
        : { ...sampleJob, contactEmail: undefined, contactPhone: undefined };
      return new Response(
        JSON.stringify({ success: true, data: jobPayload }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (url.includes('/api/v1/jobs/public')) {
      const jobPayload = hasAuth
        ? sampleJob
        : { ...sampleJob, contactEmail: undefined, contactPhone: undefined };
      return new Response(
        JSON.stringify({
          success: true,
          data: { jobs: [jobPayload], pagination: { page: 1, limit: 1000, total: 1, pages: 1 } },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (url.includes('/api/v1/jobs/featured')) {
      return new Response(JSON.stringify({ success: true, data: [] }), { status: 200 });
    }

    if (url.includes('/api/v1/jobs/my-applications')) {
      return new Response(JSON.stringify({ success: true, data: { applications: [] } }), { status: 200 });
    }

    if (url.includes('/api/v1/home-tutors/search')) {
      const tutorPayload = hasAuth
        ? sampleTutor
        : { ...sampleTutor, phone: undefined, email: undefined, user_id: undefined };
      return new Response(
        JSON.stringify({
          success: true,
          data: { tutors: [tutorPayload], pagination: { page: 1, limit: 12, total: 1, totalPages: 1 } },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (url.includes('/api/v1/home-tutors/') && url.includes('/reviews')) {
      return new Response(JSON.stringify({ success: true, data: { reviews: [] } }), { status: 200 });
    }

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  });

  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('Contact Policy UI: Jobs HR Box & Home Tutor Call Button', () => {
  beforeEach(() => {
    mockIsAuthenticated = false;
    mockToken = null;
    mockUser = null;
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows "Log in to view contact details" for anonymous users on /jobs modal and HR box for logged-in/owner/admin', async () => {
    for (const scenario of [
      { label: 'anonymous', auth: false, role: null, userId: null },
      { label: 'logged-in student', auth: true, role: 'student', userId: 'stu-1' },
      { label: 'owner/creator', auth: true, role: 'student', userId: 'creator-1' },
      { label: 'admin', auth: true, role: 'super_admin', userId: 'admin-1' },
    ]) {
      const fetchMock = setupFetchMock();
      mockIsAuthenticated = scenario.auth;
      mockToken = scenario.auth ? `jwt-${scenario.label}` : null;
      mockUser = scenario.auth ? { id: scenario.userId, role: scenario.role } : null;

      const { unmount } = render(
        <HelmetProvider>
          <MemoryRouter initialEntries={['/jobs']}>
            <JobsPage />
          </MemoryRouter>
        </HelmetProvider>
      );

      const jobTitle = await screen.findByText('Frontend Engineering Intern');
      fireEvent.click(jobTitle);

      if (scenario.auth) {
        const emailLinks = await screen.findAllByText('hr@acme-analytics.example');
        expect(emailLinks.length).toBeGreaterThan(0);
        expect(screen.getAllByText('+91-9811112222').length).toBeGreaterThan(0);
        expect(screen.queryByText('Log in to view contact details')).not.toBeInTheDocument();

        const publicJobsCall = fetchMock.mock.calls.find((c) => String(c[0]).includes('/api/v1/jobs/public?'));
        const detailJobCall = fetchMock.mock.calls.find((c) => /\/api\/v1\/jobs\/public\/job-101$/.test(String(c[0])));
        expect((publicJobsCall?.[1]?.headers as any)?.Authorization).toBe(`Bearer jwt-${scenario.label}`);
        expect((detailJobCall?.[1]?.headers as any)?.Authorization).toBe(`Bearer jwt-${scenario.label}`);
      } else {
        const loginPrompts = await screen.findAllByText('Log in to view contact details');
        expect(loginPrompts.length).toBeGreaterThan(0);
        expect(screen.queryByText('hr@acme-analytics.example')).not.toBeInTheDocument();
        expect(screen.queryByText('+91-9811112222')).not.toBeInTheDocument();
      }

      await waitFor(() => expect(fetchMock).toHaveBeenCalled());
      unmount();
    }
  });

  it('shows "Log in to view contact details" for anonymous users on /home-tutors and Call buttons for logged-in/owner/admin', async () => {
    for (const scenario of [
      { label: 'anonymous', auth: false, role: null, userId: null },
      { label: 'logged-in student', auth: true, role: 'student', userId: 'stu-1' },
      { label: 'tutor owner', auth: true, role: 'student', userId: 'tutor-owner-1' },
      { label: 'admin', auth: true, role: 'admin', userId: 'admin-1' },
    ]) {
      const fetchMock = setupFetchMock();
      mockIsAuthenticated = scenario.auth;
      mockToken = scenario.auth ? `jwt-${scenario.label}` : null;
      mockUser = scenario.auth ? { id: scenario.userId, role: scenario.role } : null;

      const { unmount } = render(
        <HelmetProvider>
          <MemoryRouter initialEntries={['/home-tutors']}>
            <HomeTutorSearchPage />
          </MemoryRouter>
        </HelmetProvider>
      );

      await screen.findByText('Prof. Rakesh Sharma');

      if (scenario.auth) {
        const callLink = screen.getByRole('link', { name: /call/i });
        expect(callLink).toHaveAttribute('href', 'tel:+91-9822223333');
        expect(screen.queryByText('Log in to view contact details')).not.toBeInTheDocument();

        // Open detail modal and verify Call Tutor link
        fireEvent.click(screen.getByRole('button', { name: /view details/i }));
        const callTutorLink = await screen.findByRole('link', { name: /call tutor/i });
        expect(callTutorLink).toHaveAttribute('href', 'tel:+91-9822223333');

        const searchCall = fetchMock.mock.calls.find((c) => String(c[0]).includes('/api/v1/home-tutors/search'));
        expect((searchCall?.[1]?.headers as any)?.Authorization).toBe(`Bearer jwt-${scenario.label}`);
      } else {
        expect(screen.getByRole('button', { name: /log in to view contact details/i })).toBeInTheDocument();
        expect(screen.queryByRole('link', { name: /call/i })).not.toBeInTheDocument();

        // Open detail modal and verify anonymous prompt remains shown instead of Call Tutor
        fireEvent.click(screen.getByRole('button', { name: /view details/i }));
        await waitFor(() => {
          expect(screen.getAllByRole('button', { name: /log in to view contact details/i }).length).toBeGreaterThanOrEqual(2);
        });
        expect(screen.queryByRole('link', { name: /call tutor/i })).not.toBeInTheDocument();
      }

      unmount();
    }
  });
});
