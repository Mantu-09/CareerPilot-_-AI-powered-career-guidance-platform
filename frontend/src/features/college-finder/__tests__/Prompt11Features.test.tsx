/**
 * @vitest-environment jsdom
 */

import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, renderHook, act } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { AiSearchBar } from '../components/AiSearchBar';
import { CompareProvider, useCompare } from '../context/CompareContext';
import { CompareTray } from '../components/CompareTray';
import { CollegePredictorPage } from '../pages/CollegePredictorPage';
import { AdvisorChatPage } from '../pages/AdvisorChatPage';
import * as collegeApi from '../services/collegeFinderApi';
import { CollegeSummaryItem, AdvisorChatMessage } from '../types/collegeFinder.types';

// Mock react-hot-toast
vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

import toast from 'react-hot-toast';

describe('Prompt 11 Features & Trust Systems', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    localStorage.clear();
    window.scrollTo = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
  });

  // ─────────────────────────────────────────────────────────────────────────
  // 1. STREAMING REDUCER / EVENT ACCUMULATION
  // ─────────────────────────────────────────────────────────────────────────
  describe('1. Streaming Event Reducer', () => {
    type StreamEvent =
      | { type: 'meta'; conversationId: string; ai_mode: 'llm' | 'fallback' }
      | { type: 'token'; content: string }
      | { type: 'college_cards'; colleges: CollegeSummaryItem[] }
      | { type: 'comparison'; comparison: any }
      | { type: 'sources'; sources: any[] }
      | { type: 'follow_up_suggestions'; suggestions: string[] }
      | { type: 'done' };

    function reduceAdvisorStream(
      initialMessage: AdvisorChatMessage,
      events: StreamEvent[]
    ): { message: AdvisorChatMessage; aiMode: string | null; done: boolean } {
      let msg = { ...initialMessage };
      let aiMode: string | null = null;
      let done = false;

      for (const ev of events) {
        if (ev.type === 'meta') {
          aiMode = ev.ai_mode;
        } else if (ev.type === 'token') {
          msg = { ...msg, content: (msg.content || '') + ev.content };
        } else if (ev.type === 'college_cards') {
          msg = { ...msg, collegeCards: ev.colleges };
        } else if (ev.type === 'comparison') {
          msg = { ...msg, comparison: ev.comparison };
        } else if (ev.type === 'sources') {
          msg = { ...msg, sources: ev.sources };
        } else if (ev.type === 'follow_up_suggestions') {
          msg = { ...msg, followUpSuggestions: ev.suggestions };
        } else if (ev.type === 'done') {
          done = true;
        }
      }

      return { message: msg, aiMode, done };
    }

    it('correctly reduces SSE events into structured message state', () => {
      const initial: AdvisorChatMessage = {
        id: 'msg-1',
        role: 'assistant',
        content: '',
        createdAt: new Date().toISOString(),
      };

      const events: StreamEvent[] = [
        { type: 'meta', conversationId: 'conv-123', ai_mode: 'llm' },
        { type: 'token', content: 'Based on your rank in ' },
        { type: 'token', content: 'JEE Main 2024, ' },
        { type: 'token', content: 'here are your top options.' },
        {
          type: 'college_cards',
          colleges: [
            {
              id: 'c1',
              slug: 'iit-delhi',
              name: 'IIT Delhi',
              state: 'Delhi',
              latestNirfRank: 2,
            } as CollegeSummaryItem,
          ],
        },
        {
          type: 'comparison',
          comparison: {
            colleges: [{ id: 'c1', name: 'IIT Delhi' }],
            rows: [],
          },
        },
        {
          type: 'sources',
          sources: [{ source_name: 'NIRF Report', academic_year: 2024 }],
        },
        {
          type: 'follow_up_suggestions',
          suggestions: ['What about NIT Trichy?', 'Compare with BITS Pilani'],
        },
        { type: 'done' },
      ];

      const result = reduceAdvisorStream(initial, events);

      expect(result.done).toBe(true);
      expect(result.aiMode).toBe('llm');
      expect(result.message.content).toBe('Based on your rank in JEE Main 2024, here are your top options.');
      expect(result.message.collegeCards).toHaveLength(1);
      expect(result.message.collegeCards?.[0].slug).toBe('iit-delhi');
      expect(result.message.comparison).toBeDefined();
      expect(result.message.sources).toHaveLength(1);
      expect(result.message.sources?.[0].source_name).toBe('NIRF Report');
      expect(result.message.followUpSuggestions).toEqual([
        'What about NIT Trichy?',
        'Compare with BITS Pilani',
      ]);
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  // 2. CHIP EDITING RE-QUERY (AiSearchBar)
  // ─────────────────────────────────────────────────────────────────────────
  describe('2. Chip Editing & Re-Query in AiSearchBar', () => {
    it('renders interpretation chips and triggers re-query when a chip is removed', async () => {
      const mockSearchApi = vi.spyOn(collegeApi, 'smartSearchColleges').mockImplementation(async (q: string) => {
        if (q.includes('Punjab')) {
          return {
            query: q,
            ai_mode: 'llm',
            interpretation: {
              stream: 'engineering',
              states: ['Punjab', 'Delhi'],
              budgetMaxInr: 400000,
            },
            results: [],
            total: 0,
          };
        }
        return {
          query: q,
          ai_mode: 'llm',
          interpretation: {
            stream: 'engineering',
            states: ['Delhi'],
            budgetMaxInr: 400000,
          },
          results: [],
          total: 0,
        };
      });

      render(<AiSearchBar />);

      const input = screen.getByPlaceholderText(/describe your ideal college/i);
      const searchBtn = screen.getByRole('button', { name: /search/i });

      // First query
      fireEvent.change(input, { target: { value: 'engineering colleges in Punjab and Delhi under 4 lakh' } });
      fireEvent.click(searchBtn);

      await waitFor(() => {
        expect(mockSearchApi).toHaveBeenCalledTimes(1);
        expect(screen.getByText(/I understood:/i)).toBeDefined();
        expect(screen.getByText('Punjab')).toBeDefined();
        expect(screen.getByText('Delhi')).toBeDefined();
      });

      // Remove the Punjab chip (aria-label="Remove state Punjab")
      const removePunjabBtn = screen.getByRole('button', { name: /remove state punjab/i });
      fireEvent.click(removePunjabBtn);

      // Verify that removing the chip re-triggered the search with updated query
      await waitFor(() => {
        expect(mockSearchApi).toHaveBeenCalledTimes(2);
      });
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  // 3. FALLBACK BANNER RENDERING
  // ─────────────────────────────────────────────────────────────────────────
  describe('3. Fallback Banner in AdvisorChatPage', () => {
    it('displays fallback mode banner when ai_mode === fallback', async () => {
      vi.spyOn(collegeApi, 'listAdvisorConversations').mockResolvedValue([]);
      vi.spyOn(collegeApi, 'streamAdvisorChat').mockImplementation(async (_opts, onEvent) => {
        onEvent('meta', { conversationId: 'conv-fallback-1', ai_mode: 'fallback' });
        onEvent('token', { content: 'Here are the rule-matched colleges based on our database.' });
        onEvent('done', {});
      });

      // Simulate authenticated user
      localStorage.setItem('token', 'mock-jwt-token');

      render(
        <HelmetProvider>
          <MemoryRouter initialEntries={['/colleges/advisor']}>
            <Routes>
              <Route path="/colleges/advisor" element={<AdvisorChatPage />} />
            </Routes>
          </MemoryRouter>
        </HelmetProvider>
      );

      // Input a message and send
      const chatInput = screen.getByPlaceholderText(/ask about cutoffs, fees/i);
      fireEvent.change(chatInput, { target: { value: 'What are good colleges in Delhi?' } });

      const sendBtn = screen.getByRole('button', { name: /send message/i });
      fireEvent.click(sendBtn);

      await waitFor(() => {
        const fallbackBanner = screen.getByTestId('advisor-fallback-banner');
        expect(fallbackBanner).toBeDefined();
        expect(fallbackBanner.textContent).toContain('Deterministic Fallback Active');
      });
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  // 4. COMPARE LIMITS (Max 4, Min 2, Duplicate Guards)
  // ─────────────────────────────────────────────────────────────────────────
  describe('4. Compare Limits and Constraints', () => {
    const colA: CollegeSummaryItem = { id: 'c1', slug: 'c1', name: 'College 1', state: 'Delhi' };
    const colB: CollegeSummaryItem = { id: 'c2', slug: 'c2', name: 'College 2', state: 'Delhi' };
    const colC: CollegeSummaryItem = { id: 'c3', slug: 'c3', name: 'College 3', state: 'Delhi' };
    const colD: CollegeSummaryItem = { id: 'c4', slug: 'c4', name: 'College 4', state: 'Delhi' };
    const colE: CollegeSummaryItem = { id: 'c5', slug: 'c5', name: 'College 5', state: 'Delhi' };

    it('enforces maximum 4 colleges and rejects duplicates', () => {
      const { result } = renderHook(() => useCompare(), {
        wrapper: ({ children }) => <CompareProvider>{children}</CompareProvider>,
      });

      // Add 4 colleges
      act(() => {
        expect(result.current.addToCompare(colA)).toBe(true);
        expect(result.current.addToCompare(colB)).toBe(true);
        expect(result.current.addToCompare(colC)).toBe(true);
        expect(result.current.addToCompare(colD)).toBe(true);
      });

      expect(result.current.compareList).toHaveLength(4);

      // Attempt duplicate
      act(() => {
        const addedDup = result.current.addToCompare(colA);
        expect(addedDup).toBe(false);
      });
      expect(toast.error).toHaveBeenCalledWith(expect.stringContaining('already in the comparison tray'));
      expect(result.current.compareList).toHaveLength(4);

      // Attempt 5th college (over max 4)
      act(() => {
        const added5th = result.current.addToCompare(colE);
        expect(added5th).toBe(false);
      });
      expect(toast.error).toHaveBeenCalledWith('You can compare a maximum of 4 colleges at a time.');
      expect(result.current.compareList).toHaveLength(4);
    });

    it('disables Compare Now button in CompareTray when fewer than 2 colleges are selected', () => {
      const TestContainer: React.FC = () => {
        const { addToCompare } = useCompare();
        return (
          <div>
            <button
              type="button"
              data-testid="add-single-col"
              onClick={() => addToCompare(colA)}
            >
              Add One College
            </button>
            <CompareTray />
          </div>
        );
      };

      render(
        <HelmetProvider>
          <MemoryRouter>
            <CompareProvider>
              <TestContainer />
            </CompareProvider>
          </MemoryRouter>
        </HelmetProvider>
      );

      // Initially empty -> tray not rendered
      expect(screen.queryByLabelText(/college comparison tray/i)).toBeNull();

      // Add 1 college
      fireEvent.click(screen.getByTestId('add-single-col'));

      // Tray appears but button is disabled (< 2 colleges)
      const compareBtn = screen.getByRole('button', { name: /compare now/i });
      expect(compareBtn).toBeDefined();
      expect(compareBtn.hasAttribute('disabled')).toBe(true);
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  // 5. PREDICTOR EMPTY STATE & REGULATORY DISCLAIMER
  // ─────────────────────────────────────────────────────────────────────────
  describe('5. College Predictor Empty State & Disclaimer', () => {
    it('displays insufficient_data refusal banner and regulatory disclaimer when exam lacks multi-year data', async () => {
      vi.spyOn(collegeApi, 'getPredictorExams').mockResolvedValue({
        exams: ['JEE-Main', 'JEE-Advanced', 'NEET-UG', 'WBJEE'],
        years: [2024, 2025, 2026],
        counsellingBodies: ['JoSAA'],
      });
      vi.spyOn(collegeApi, 'predictAdmission').mockResolvedValue({
        status: 'insufficient_data',
        refused: true,
        message: 'Not enough full multi-year historical data for WBJEE: admission probabilities are refused rather than guessed.',
        disclaimer: 'Estimated admission probability calculated from official historical counselling data. Does not guarantee admission.',
        items: [],
        summary: {
          total_eligible: 0,
          total_colleges: 0,
          safe_count: 0,
          very_likely_count: 0,
          likely_count: 0,
          borderline_count: 0,
          unlikely_count: 0,
          long_shot_count: 0,
          insufficient_data_count: 0,
          execution_time_ms: 1,
        },
        pagination: { page: 1, limit: 20, total_pages: 1, total_items: 0 },
      } as any);

      render(
        <HelmetProvider>
          <MemoryRouter initialEntries={['/colleges/predictor']}>
            <Routes>
              <Route path="/colleges/predictor" element={<CollegePredictorPage />} />
            </Routes>
          </MemoryRouter>
        </HelmetProvider>
      );

      // Form fill
      const examSelect = screen.getByLabelText(/entrance exam/i);
      const rankInput = screen.getByLabelText(/common rank list/i);

      fireEvent.change(examSelect, { target: { value: 'WBJEE' } });
      fireEvent.change(rankInput, { target: { value: '12000' } });

      const submitBtn = screen.getByRole('button', { name: /predict my admission probabilities/i });
      fireEvent.click(submitBtn);

      await waitFor(() => {
        // AI / Regulatory disclaimer banner is always present
        const disclaimer = screen.getByLabelText(/AI Verification Disclaimer/i);
        expect(disclaimer).toBeDefined();

        // Refusal banner (zero percentages emitted)
        const refusalBox = screen.getByTestId('predictor-refusal-banner');
        expect(refusalBox).toBeDefined();
        expect(refusalBox.textContent).toContain('Not Enough Data — Automated Odds Refused');
        expect(refusalBox.textContent).toContain('WBJEE');
      });
    });

    it('shows the "Cutoff Dataset Currently Unavailable" banner on mount when cf_cutoffs is empty', async () => {
      vi.spyOn(collegeApi, 'getPredictorExams').mockResolvedValue({
        exams: [],
        total_exams: 0,
      });

      render(
        <HelmetProvider>
          <MemoryRouter initialEntries={['/colleges/predictor']}>
            <Routes>
              <Route path="/colleges/predictor" element={<CollegePredictorPage />} />
            </Routes>
          </MemoryRouter>
        </HelmetProvider>
      );

      await waitFor(() => {
        const banner = screen.getByTestId('predictor-no-cutoff-data-banner');
        expect(banner.textContent).toContain('Cutoff Dataset Currently Unavailable');
      });
    });

    it('shows the "Cutoff Dataset Currently Unavailable" banner when backend returns 503 on load and on submit', async () => {
      vi.spyOn(collegeApi, 'getPredictorExams').mockRejectedValue(
        new Error('Failed to fetch predictor exams: Service Unavailable')
      );
      vi.spyOn(collegeApi, 'predictAdmission').mockRejectedValue(
        new Error('Failed to run admission prediction (HTTP 503)')
      );

      render(
        <HelmetProvider>
          <MemoryRouter initialEntries={['/colleges/predictor']}>
            <Routes>
              <Route path="/colleges/predictor" element={<CollegePredictorPage />} />
            </Routes>
          </MemoryRouter>
        </HelmetProvider>
      );

      await waitFor(() => {
        const banner = screen.getByTestId('predictor-no-cutoff-data-banner');
        expect(banner.textContent).toContain('Cutoff Dataset Currently Unavailable');
      });

      fireEvent.click(screen.getByRole('button', { name: /predict my admission probabilities/i }));

      await waitFor(() => {
        const bannerAfterSubmit = screen.getByTestId('predictor-no-cutoff-data-banner');
        expect(bannerAfterSubmit.textContent).toContain('Cutoff Dataset Currently Unavailable');
      });
    });
  });
});
