// @vitest-environment jsdom
import React, { useEffect, useState } from 'react';
import { act, render } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { Link, MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SEORouter from '../components/SEORouter';

const DeferredSectionPage: React.FC<{ delayMs?: number; sectionId?: string }> = ({
  delayMs = 150,
  sectionId = 'grievance-officer',
}) => {
  const [ready, setReady] = useState(delayMs === 0);

  useEffect(() => {
    if (delayMs === 0) return;
    const timer = setTimeout(() => setReady(true), delayMs);
    return () => clearTimeout(timer);
  }, [delayMs]);

  return ready ? <section id={sectionId}>Target Section</section> : <div>Loading...</div>;
};

describe('SEORouter hash and scroll handling', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.scrollTo = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('scrolls immediately to decoded hash target when present on mount', async () => {
    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={['/privacy-policy#grievance%2Dofficer']}>
          <SEORouter />
          <Routes>
            <Route path="/privacy-policy" element={<section id="grievance-officer">Officer</section>} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(50);
    });

    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({ block: 'start' });
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it('retries up to 2s for lazy-loaded hash targets and scrolls once mounted', async () => {
    const TestApp = () => (
      <HelmetProvider>
        <MemoryRouter initialEntries={['/contact']}>
          <SEORouter />
          <nav>
            <Link to="/privacy-policy#grievance-officer">Go Grievance</Link>
          </nav>
          <Routes>
            <Route path="/contact" element={<div>Contact</div>} />
            <Route path="/privacy-policy" element={<DeferredSectionPage delayMs={300} />} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>
    );

    const { getByText } = render(<TestApp />);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(50);
    });
    vi.mocked(window.scrollTo).mockClear();

    await act(async () => {
      getByText('Go Grievance').click();
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(320);
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(150);
    });

    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({ block: 'start' });
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it('falls back to window.scrollTo(0, 0) when hash target never appears within 2s', async () => {
    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={['/privacy-policy#missing-section']}>
          <SEORouter />
          <Routes>
            <Route path="/privacy-policy" element={<div>No target</div>} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1950);
    });
    expect(window.scrollTo).not.toHaveBeenCalled();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(100);
    });
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'instant' });
    expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
  });

  it('calls instant window.scrollTo(0, 0) on no-hash PUSH navigation and does not force scrollTo on POP back', async () => {
    const Controls = () => {
      const navigate = useNavigate();
      return (
        <div>
          <Link to="/about">About</Link>
          <button type="button" onClick={() => navigate(-1)}>
            Back
          </button>
        </div>
      );
    };

    const { getByText } = render(
      <HelmetProvider>
        <MemoryRouter initialEntries={['/contact']}>
          <SEORouter />
          <Controls />
          <Routes>
            <Route path="/contact" element={<div>Contact</div>} />
            <Route path="/about" element={<div>About</div>} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(50);
    });
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'instant' });

    vi.mocked(window.scrollTo).mockClear();

    // Forward no-hash Link PUSH -> instant scrollTo(0, 0)
    await act(async () => {
      getByText('About').click();
      await vi.advanceTimersByTimeAsync(50);
    });
    expect(window.scrollTo).toHaveBeenCalledTimes(1);
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'instant' });

    vi.mocked(window.scrollTo).mockClear();

    // Browser Back (POP) -> preserve browser scroll restoration (no forced scrollTo(0, 0))
    await act(async () => {
      getByText('Back').click();
      await vi.advanceTimersByTimeAsync(50);
    });
    expect(window.scrollTo).not.toHaveBeenCalled();
  });
});
