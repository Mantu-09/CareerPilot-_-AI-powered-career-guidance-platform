// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import {
  CounsellingHubPage,
  STATIC_COUNSELLING_HUBS,
  mergeCounsellingHubs,
} from '../pages/CounsellingHubPage';

vi.mock('../services/collegeFinderApi', () => ({
  getCounsellingHubs: vi.fn(),
  getCounsellingHubBySystem: vi.fn(),
}));

import { getCounsellingHubs } from '../services/collegeFinderApi';

describe('CounsellingHubPage CLS & Hub Merge Stability', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('mergeCounsellingHubs preserves static slot order and metadata when API omits authorityFullName/supportedPrograms', () => {
    const liveWithoutExtras = [
      { slug: 'josaa', name: 'Joint Seat Allocation Authority (JoSAA)', authority: 'Ministry of Education & JoSAA Board', governingAuthority: 'Ministry of Education & JoSAA Board', examCodes: ['JEE-Main'], stream: 'Engineering' },
      { slug: 'neet', name: 'Medical Counselling Committee (MCC NEET UG)', authority: 'Directorate General of Health Services (DGHS), MoHFW', governingAuthority: 'Directorate General of Health Services (DGHS), MoHFW', examCodes: ['NEET-UG'], stream: 'Medical' },
    ];

    const merged = mergeCounsellingHubs(STATIC_COUNSELLING_HUBS, liveWithoutExtras);

    expect(merged.map((h) => h.slug)).toEqual(STATIC_COUNSELLING_HUBS.map((h) => h.slug));
    expect(merged[0].authorityFullName).toBe('Ministry of Education & JoSAA Board');
    expect(merged[0].supportedPrograms).toEqual(['B.Tech', 'B.E.', 'B.Arch', 'Dual Degree']);
    expect(merged[1].supportedPrograms).toEqual(['MBBS', 'BDS', 'B.Sc Nursing']);
  });

  it('appends any previously unknown API hub at the end without shifting existing slots', () => {
    const merged = mergeCounsellingHubs(STATIC_COUNSELLING_HUBS, [
      { slug: 'cuet-pg', name: 'CUET PG', authority: 'NTA', governingAuthority: 'NTA', stream: 'PG', examCodes: ['CUET-PG'] },
    ]);

    expect(merged).toHaveLength(STATIC_COUNSELLING_HUBS.length + 1);
    expect(merged.slice(0, STATIC_COUNSELLING_HUBS.length).map((h) => h.slug)).toEqual(
      STATIC_COUNSELLING_HUBS.map((h) => h.slug)
    );
    expect(merged[merged.length - 1].slug).toBe('cuet-pg');
    expect(merged[merged.length - 1].supportedPrograms).toEqual(['CUET-PG']);
  });

  it('renders identical card count, titles, and Programs before and after live API hydration', async () => {
    (getCounsellingHubs as any).mockResolvedValue(
      STATIC_COUNSELLING_HUBS.map((h) => ({
        slug: h.slug,
        name: h.name,
        authority: h.authority,
        governingAuthority: h.authorityFullName,
      }))
    );

    const { container } = render(
      <HelmetProvider>
        <MemoryRouter initialEntries={['/colleges/counselling']}>
          <Routes>
            <Route path="/colleges/counselling" element={<CounsellingHubPage />} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>
    );

    const initialCards = Array.from(container.querySelectorAll('h3')).map((el) => el.textContent);
    expect(initialCards).toHaveLength(10);
    expect(initialCards[0]).toBe('Joint Seat Allocation Authority (JoSAA)');

    await waitFor(() => expect(getCounsellingHubs).toHaveBeenCalledTimes(1));

    const postApiCards = Array.from(container.querySelectorAll('h3')).map((el) => el.textContent);
    expect(postApiCards).toEqual(initialCards);
    expect(screen.getAllByText(/Programs:/)).toHaveLength(10);
  });
});
