// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import HomeTutorSearchPage from '../pages/HomeTutorSearchPage';
import AccommodationSearchPage from '../pages/accommodation/AccommodationSearchPage';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: null, token: null, isAuthenticated: false }),
}));

describe('Empty-State Directory Guidance (Home Tutors & Accommodation)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders >= 250 words of honest guidance, checklist, review rules, and actions when /home-tutors returns 0 items', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: { tutors: [], pagination: { total: 0, totalPages: 0 } } }),
        text: async () => JSON.stringify({ success: true, data: { tutors: [], pagination: { total: 0, totalPages: 0 } } }),
      })
    );

    const { container } = render(
      <HelmetProvider>
        <MemoryRouter initialEntries={['/home-tutors']}>
          <Routes>
            <Route path="/home-tutors" element={<HomeTutorSearchPage />} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>
    );

    await waitFor(() =>
      expect(screen.getByText('No Approved Home Tutors Listed Right Now')).toBeTruthy()
    );

    const text = (container.textContent || '').replace(/\s+/g, ' ').trim();
    const wordCount = text.split(' ').filter(Boolean).length;

    expect(wordCount).toBeGreaterThanOrEqual(250);
    expect(text).toContain('Before Choosing a Home Tutor: Verification & Safety Checklist');
    expect(text).toContain('How Tutors List & Get Reviewed');
    expect(text).not.toMatch(/Listings Unavailable|temporarily unavailable/i);

    const notesLink = screen.getByRole('link', { name: 'Browse Study Notes' });
    expect(notesLink.getAttribute('href')).toBe('/notes');

    await waitFor(() => {
      const robots = document.querySelector('meta[name="robots"]')?.getAttribute('content');
      expect(robots).toBe('noindex, follow');
    });
  });

  it('renders >= 250 words of honest guidance, checklist, review rules, and actions when /accommodation returns 0 items', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: { properties: [], pagination: { total: 0 } } }),
        text: async () => JSON.stringify({ success: true, data: { properties: [], pagination: { total: 0 } } }),
      })
    );

    const { container } = render(
      <HelmetProvider>
        <MemoryRouter initialEntries={['/accommodation']}>
          <Routes>
            <Route path="/accommodation" element={<AccommodationSearchPage />} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>
    );

    await waitFor(() =>
      expect(screen.getByText('No Approved PG or Hostel Listings Right Now')).toBeTruthy()
    );

    const text = (container.textContent || '').replace(/\s+/g, ' ').trim();
    const wordCount = text.split(' ').filter(Boolean).length;

    expect(wordCount).toBeGreaterThanOrEqual(250);
    expect(text).toContain('Student PG & Hostel Checklist');
    expect(text).toContain('How Listings Are Reviewed');
    expect(text).not.toMatch(/Live PG Listings Unavailable|temporarily unavailable/i);

    const roommatesLink = screen.getByRole('link', { name: 'Find Roommates' });
    expect(roommatesLink.getAttribute('href')).toBe('/rentmate/discover');

    await waitFor(() => {
      const robots = document.querySelector('meta[name="robots"]')?.getAttribute('content');
      expect(robots).toBe('noindex, follow');
    });
  });
});
