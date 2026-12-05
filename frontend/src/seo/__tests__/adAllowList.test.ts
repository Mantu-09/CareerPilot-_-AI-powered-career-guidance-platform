import { describe, it, expect } from 'vitest';
import { ADS_ENABLED, ADSENSE_CLIENT, isAdAllowedPath, EEA_UK_CH_REGIONS } from '../adAllowList';

describe('AdSense Allow-List & Slot Gate', () => {
  it('defaults ADS_ENABLED to false', () => {
    expect(ADS_ENABLED).toBe(false);
    expect(ADSENSE_CLIENT).toBe('ca-pub-4743582274674079');
    expect(EEA_UK_CH_REGIONS).toContain('DE');
    expect(EEA_UK_CH_REGIONS).toContain('GB');
    expect(EEA_UK_CH_REGIONS).toContain('CH');
    expect(EEA_UK_CH_REGIONS).not.toContain('IN');
  });

  it('allows high-value static public content pages with >=300 unique words', () => {
    const allowed = [
      '/',
      '/exams/jee-main',
      '/exams/neet-ug',
      '/exams/gate',
      '/exams/cat',
      '/exams/upsc-cse',
      '/exams/jee-advanced',
      '/exams/cuet-ug',
      '/exams/clat',
      '/exams/bitsat',
      '/exams/wbjee',
      '/guides',
      '/guides/choose-stream-after-class-10',
      '/guides/josaa-round-wise-cutoff-trends',
      '/guides/neet-ug-counselling-state-vs-all-india-quota',
      '/careers/software-engineer',
      '/careers/data-scientist',
      '/careers/doctor',
      '/careers/civil-services',
      '/careers/chartered-accountant',
      '/careers/commercial-lawyer',
      '/career-roadmaps',
      '/papers/jee-main-2024',
    ];

    for (const p of allowed) {
      expect(isAdAllowedPath(p), `expected ${p} to be allowed`).toBe(true);
    }

    expect(isAdAllowedPath('/about')).toBe(false);
    expect(isAdAllowedPath('/exam-calendar')).toBe(false);
    expect(isAdAllowedPath('/tools/rank-predictor')).toBe(false);
    expect(isAdAllowedPath('/tools/stream-selector')).toBe(false);
    expect(isAdAllowedPath('/colleges/predictor/methodology')).toBe(false);
    expect(isAdAllowedPath('/methodology')).toBe(false);
    expect(isAdAllowedPath('/colleges/data-and-methods')).toBe(false);
  });

  it('rejects private, auth, dashboard, admin, redirect, and error pages', () => {
    const deniedPrivateOrError = [
      '/login',
      '/login?redirectTo=%2Fdashboard',
      '/register',
      '/forgot-password',
      '/reset-password',
      '/dashboard',
      '/profile',
      '/profile/complete',
      '/settings',
      '/admin',
      '/admin/users',
      '/teacher',
      '/teacher/dashboard',
      '/counselor',
      '/counselor/dashboard',
      '/pg-owner',
      '/study-planner',
      '/assessment',
      '/assessment/take',
      '/assessment/results',
      '/rentmate/discover',
      '/rentmate/my-profile',
      '/roommate/search',
      '/plan/share-123',
      '/join/abc123',
      '/404',
      '/404.html',
      '/spa-noindex.html',
      '/nonexistent-slug',
    ];

    for (const p of deniedPrivateOrError) {
      expect(isAdAllowedPath(p), `expected ${p} to be denied`).toBe(false);
    }
  });

  it('rejects noindex pages, interactive chat tools, query duplicates, and empty/503 API feeds', () => {
    const deniedPolicyOrApi = [
      '/colleges',
      '/colleges?stream=Engineering',
      '/colleges?state=Delhi',
      '/colleges?city=Bangalore',
      '/colleges/predictor',
      '/colleges/compare',
      '/colleges/advisor',
      '/colleges/verify',
      '/colleges/state/maharashtra',
      '/colleges/management/profile-fit',
      '/colleges/indian-institute-of-technology-bombay',
      '/jobs',
      '/papers',
      '/papers/jee',
      '/papers/jee-advanced-2024',
      '/papers/gate-cs-2025',
      '/papers/upsc-prelims-2025',
      '/papers/neet-ug-2025',
      '/paper-requests',
      '/feedback',
      '/notes',
      '/notes/jee',
      '/notes/upload',
      '/teachers',
      '/counselors',
      '/coaching',
      '/home-tutors',
      '/accommodation',
      '/ai-chat',
      '/guides/category/college%20selection',
      '/exam-calendar?category=engineering',
      '/contact',
      '/corrections',
      '/changelog',
      '/press',
      '/privacy-policy',
      '/terms',
      '/disclaimer',
      '/cookie-policy',
      '/copyright',
    ];

    for (const p of deniedPolicyOrApi) {
      expect(isAdAllowedPath(p), `expected ${p} to be denied`).toBe(false);
    }
  });

  it('rejects normally-allowed paths when marked noindex, apiUnavailable, or error', () => {
    expect(isAdAllowedPath('/about', { noindex: true })).toBe(false);
    expect(isAdAllowedPath('/guides', { apiUnavailable: true })).toBe(false);
    expect(isAdAllowedPath('/', { isErrorPage: true })).toBe(false);
  });
});
