/**
 * @vitest-environment jsdom
 */

import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { CollegesPage } from '../../../pages/CollegesPage';
import * as collegeApi from '../services/collegeFinderApi';

// Sample mock colleges
const mockColleges = [
  {
    id: 'col-1',
    aisheCode: 'C-1001',
    slug: 'iit-delhi',
    name: 'Indian Institute of Technology Delhi',
    city: 'New Delhi',
    district: 'South Delhi',
    state: 'Delhi',
    institutionCategory: 'college',
    type: 'college',
    collegeType: 'college',
    management: 'central_government',
    yearEstablished: 1961,
    streams: ['engineering', 'sciences'],
    latestNirfRank: 2,
    latestNirfBand: null,
    latestNirfYear: 2024,
    isNirfRanked: true,
    aicteApproved: true,
    data_quality: {
      completeness_score: 95,
      has_fees: true,
      has_placements: true,
      has_cutoffs: true,
      streams_source: 'AISHE',
    },
    dataCompletenessScore: 95,
  },
  {
    id: 'col-2',
    aisheCode: 'C-1002',
    slug: 'iit-bombay',
    name: 'Indian Institute of Technology Bombay',
    city: 'Mumbai',
    district: 'Mumbai Suburban',
    state: 'Maharashtra',
    institutionCategory: 'college',
    type: 'college',
    collegeType: 'college',
    management: 'central_government',
    yearEstablished: 1958,
    streams: ['engineering', 'management'],
    latestNirfRank: 3,
    latestNirfBand: null,
    latestNirfYear: 2024,
    isNirfRanked: true,
    aicteApproved: true,
    data_quality: {
      completeness_score: 92,
      has_fees: true,
      has_placements: true,
      has_cutoffs: true,
      streams_source: 'AISHE',
    },
    dataCompletenessScore: 92,
  },
];

const mockFacets = {
  totals: {
    totalInstitutions: 71024,
    nirfRankedCount: 1250,
  },
  states: [
    { state: 'Delhi', count: 180 },
    { state: 'Maharashtra', count: 4200 },
  ],
  categories: [
    { category: 'college', count: 45000 },
    { category: 'university', count: 1200 },
  ],
  streams: [
    { stream: 'engineering', count: 12000 },
    { stream: 'medical', count: 3500 },
  ],
  management: [
    { management: 'central_government', count: 500 },
    { management: 'state_government', count: 12000 },
  ],
  nirfDisciplines: [
    { category: 'Overall', count: 200 },
    { category: 'Engineering', count: 300 },
  ],
};

function renderCollegesPage(initialUrl = '/colleges') {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[initialUrl]}>
        <Routes>
          <Route path="/colleges" element={<CollegesPage />} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>
  );
}

describe('CollegesPage & Discovery Features', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    window.scrollTo = vi.fn();
    // Default mock implementations
    vi.spyOn(collegeApi, 'getFilterOptions').mockResolvedValue(mockFacets as any);
    vi.spyOn(collegeApi, 'getUserShortlists').mockResolvedValue([]);
    vi.spyOn(collegeApi, 'addBookmark').mockResolvedValue({ success: true, message: 'Added' });
    vi.spyOn(collegeApi, 'removeBookmark').mockResolvedValue({ success: true, message: 'Removed' });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('1. Filter-URL Sync: reads initial URL params and queries the API with correct filters', async () => {
    const searchSpy = vi.spyOn(collegeApi, 'searchColleges').mockResolvedValue({
      items: mockColleges as any,
      pagination: { total: 2, page: 1, limit: 20, totalPages: 1 },
      appliedFilters: {},
    });

    renderCollegesPage('/colleges?stream=Engineering&state=Delhi');

    await waitFor(() => {
      expect(searchSpy).toHaveBeenCalledTimes(1);
    });

    const callArgs = searchSpy.mock.calls[0][0];
    expect(callArgs.stream).toBe('Engineering');
    expect(callArgs.state).toBe('Delhi');

    // Colleges rendered
    expect(await screen.findByText('Indian Institute of Technology Delhi')).toBeDefined();
    expect(screen.getByText('Indian Institute of Technology Bombay')).toBeDefined();
  });

  it('2. Empty State: renders clean "No colleges match these filters" when 0 results found (no "We\'re adding verified listings soon")', async () => {
    vi.spyOn(collegeApi, 'searchColleges').mockResolvedValue({
      items: [],
      pagination: { total: 0, page: 1, limit: 20, totalPages: 1 },
      appliedFilters: {},
    });

    renderCollegesPage('/colleges?q=NonExistentCollegeXYZ');

    // Should find the clean empty state
    expect(await screen.findByText('No colleges match these filters')).toBeDefined();
    expect(screen.getByText('Clear all filters')).toBeDefined();

    // Must NOT contain old placeholder
    expect(screen.queryByText(/We're adding verified listings soon/i)).toBeNull();
    expect(screen.queryByText(/We\'re adding verified listings soon/i)).toBeNull();
  });

  it('3. Error State with Retry: shows error card and retries when "Try Again" is clicked', async () => {
    const searchSpy = vi.spyOn(collegeApi, 'searchColleges')
      .mockRejectedValueOnce(new Error('Network error: server unreachable'))
      .mockResolvedValueOnce({
        items: mockColleges as any,
        pagination: { total: 2, page: 1, limit: 20, totalPages: 1 },
        appliedFilters: {},
      });

    renderCollegesPage('/colleges');

    // Error message displayed
    expect(await screen.findByText('Live College Feed Temporarily Unavailable')).toBeDefined();
    expect(screen.getByText('Network error: server unreachable')).toBeDefined();

    // Click "Try Again"
    const retryBtn = screen.getByRole('button', { name: /try again/i });
    fireEvent.click(retryBtn);

    // After retry, items render
    await waitFor(() => {
      expect(searchSpy).toHaveBeenCalledTimes(2);
    });
    expect(await screen.findByText('Indian Institute of Technology Delhi')).toBeDefined();
  });

  it('4. Shortlist Toggle: optimistic bookmark update with API integration', async () => {
    localStorage.setItem('token', 'fake-jwt-token');

    vi.spyOn(collegeApi, 'searchColleges').mockResolvedValue({
      items: [mockColleges[0]] as any,
      pagination: { total: 1, page: 1, limit: 20, totalPages: 1 },
      appliedFilters: {},
    });

    const addBookmarkSpy = vi.spyOn(collegeApi, 'addBookmark').mockResolvedValue({ success: true, message: 'Saved' });
    const removeBookmarkSpy = vi.spyOn(collegeApi, 'removeBookmark').mockResolvedValue({ success: true, message: 'Removed' });

    renderCollegesPage('/colleges');

    const bookmarkBtn = await screen.findByTestId('shortlist-btn-col-1');
    expect(bookmarkBtn.getAttribute('aria-pressed')).toBe('false');

    // 1st click: Add to shortlist
    fireEvent.click(bookmarkBtn);
    expect(bookmarkBtn.getAttribute('aria-pressed')).toBe('true');
    expect(addBookmarkSpy).toHaveBeenCalledWith('col-1');

    // Wait for addBookmark promise to settle and button to re-enable
    await waitFor(() => {
      expect(bookmarkBtn.hasAttribute('disabled')).toBe(false);
    });

    // 2nd click: Remove from shortlist
    fireEvent.click(bookmarkBtn);
    expect(bookmarkBtn.getAttribute('aria-pressed')).toBe('false');
    expect(removeBookmarkSpy).toHaveBeenCalledWith('col-1');

    await waitFor(() => {
      expect(bookmarkBtn.hasAttribute('disabled')).toBe(false);
    });
  });
});
