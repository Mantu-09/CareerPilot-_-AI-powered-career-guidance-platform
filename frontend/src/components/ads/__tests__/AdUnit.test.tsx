// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

describe('AdUnit ADS_ENABLED & Allow-List Gate', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('renders nothing (0 <ins>) on any route when ADS_ENABLED defaults to false', async () => {
    vi.resetModules();
    const { default: AdUnit } = await import('../AdUnit');

    const paths = ['/', '/exams/jee-main', '/guides/choose-stream-after-class-10', '/about', '/colleges', '/login'];
    for (const p of paths) {
      const { container } = render(
        <MemoryRouter initialEntries={[p]}>
          <AdUnit adSlot="1918328690" />
        </MemoryRouter>,
      );
      expect(container.querySelector('ins.adsbygoogle'), `expected 0 <ins> on ${p} when ADS_ENABLED=false`).toBeNull();
      expect(container.innerHTML).toBe('');
      cleanup();
    }
  });

  it('when VITE_ADS_ENABLED=true in a test build, renders <ins> ONLY on allow-listed routes', async () => {
    try {
      localStorage.setItem('careerpilot_cookie_consent', 'accepted');
    } catch {}
    vi.stubEnv('VITE_ADS_ENABLED', 'true');
    vi.stubEnv('ADS_ENABLED', 'true');
    vi.resetModules();
    const { default: AdUnit } = await import('../AdUnit');

    const allowedPaths = [
      '/',
      '/exams/jee-main',
      '/guides/choose-stream-after-class-10',
      '/careers/software-engineer',
      '/papers/jee-main-2024',
    ];

    for (const p of allowedPaths) {
      const { container } = render(
        <MemoryRouter initialEntries={[p]}>
          <AdUnit adSlot="1918328690" />
        </MemoryRouter>,
      );
      const ins = container.querySelector('ins.adsbygoogle');
      expect(ins, `expected <ins> on allow-listed ${p} when VITE_ADS_ENABLED=true`).not.toBeNull();
      expect(ins?.getAttribute('data-ad-client')).toBe('ca-pub-4743582274674079');
      expect(ins?.getAttribute('data-ad-slot')).toBe('1918328690');
      cleanup();
    }

    const deniedPaths = [
      '/about',
      '/exam-calendar',
      '/tools/rank-predictor',
      '/tools/stream-selector',
      '/colleges/predictor/methodology',
      '/login',
      '/register',
      '/dashboard',
      '/profile',
      '/settings',
      '/admin/dashboard',
      '/colleges',
      '/colleges?stream=Engineering',
      '/jobs',
      '/papers',
      '/teachers',
      '/counselors',
      '/accommodation',
      '/paper-requests',
      '/feedback',
      '/404',
    ];

    for (const p of deniedPaths) {
      const { container } = render(
        <MemoryRouter initialEntries={[p]}>
          <AdUnit adSlot="1918328690" />
        </MemoryRouter>,
      );
      expect(container.querySelector('ins.adsbygoogle'), `expected 0 <ins> on denied ${p} even when VITE_ADS_ENABLED=true`).toBeNull();
      cleanup();
    }
  });
});
