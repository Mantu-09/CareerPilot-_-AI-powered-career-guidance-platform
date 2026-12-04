import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import {
  ADSENSE_CLIENT,
  PRIMARY_PRODUCTION_HOSTS,
  isPrimaryProductionHost,
  isAdsenseBuildEnabled,
  buildStaticAdsenseScriptTag,
} from '../adAllowList';

const REPO_ROOT = path.resolve(__dirname, '../../../../');

function runInlineJsWithLocation(
  scriptBody: string,
  hostname: string,
  options?: { consentPref?: string | null; dispatchConsentAccepted?: boolean; flushTimers?: boolean }
) {
  const appended: Array<{ tag: string; src: string; async?: boolean; crossOrigin?: string }> = [];
  const listeners: Record<string, Array<() => void>> = {};
  const gtagCalls: any[] = [];

  const mockDocument = {
    createElement: (tag: string) => ({ tag, src: '', async: false, crossOrigin: '', onload: null as any }),
    head: {
      appendChild: (node: any) => {
        appended.push(node);
        return node;
      },
    },
  };

  const mockWindow: any = {
    location: { hostname },
    dataLayer: [],
    gtag: (...args: any[]) => gtagCalls.push(args),
    addEventListener: (ev: string, fn: () => void) => {
      (listeners[ev] = listeners[ev] || []).push(fn);
    },
    __ga4Loaded: false,
  };

  const mockStorage = {
    getItem: (k: string) => (k === 'careerpilot_cookie_consent' ? (options?.consentPref ?? null) : null),
  };

  vi.useFakeTimers();
  try {
    const runner = new Function('window', 'document', 'localStorage', scriptBody);
    runner(mockWindow, mockDocument, mockStorage);

    for (const fn of listeners.load || []) {
      fn();
    }
    if (options?.flushTimers !== false) {
      vi.advanceTimersByTime(5000);
    }
    if (options?.dispatchConsentAccepted) {
      for (const fn of listeners['careerpilot:consent-accepted'] || []) {
        fn();
      }
    }
  } finally {
    vi.useRealTimers();
  }

  return { appended, gtagCalls, mockWindow };
}

describe('Mirror Hygiene, Build-Time AdSense Gating & Host-Gated GA4', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('configures firebase.json with X-Robots-Tag noindex without blanket redirects and keeps SPA rewrite', () => {
    const firebasePath = path.join(REPO_ROOT, 'firebase.json');
    const config = JSON.parse(fs.readFileSync(firebasePath, 'utf8'));

    expect(config.hosting).toBeDefined();
    expect(config.hosting.redirects).toBeUndefined();
    expect(config.hosting.rewrites).toEqual([{ source: '**', destination: '/index.html' }]);

    const globalHeadersRule = (config.hosting.headers || []).find((h: any) => h.source === '**');
    expect(globalHeadersRule).toBeDefined();
    const xRobots = (globalHeadersRule.headers || []).find(
      (hdr: any) => hdr.key.toLowerCase() === 'x-robots-tag'
    );
    expect(xRobots).toBeDefined();
    expect(xRobots.value.toLowerCase()).toContain('noindex');
    expect(xRobots.value.toLowerCase()).toContain('nofollow');
  });

  it('sets FIREBASE_MIRROR_BUILD=1 in deploy-firebase.yml so Firebase builds omit adsbygoogle.js', () => {
    const wfPath = path.join(REPO_ROOT, '.github/workflows/deploy-firebase.yml');
    const yaml = fs.readFileSync(wfPath, 'utf8');
    expect(yaml).toContain("FIREBASE_MIRROR_BUILD: '1'");
  });

  it('gates AdSense build-time injection to Vercel / explicit enable and disables on mirror builds', () => {
    expect(isAdsenseBuildEnabled({ VERCEL: '1' })).toBe(true);
    expect(isAdsenseBuildEnabled({ ENABLE_ADSENSE_BUILD: '1' })).toBe(true);
    expect(isAdsenseBuildEnabled({})).toBe(false);
    expect(isAdsenseBuildEnabled({ FIREBASE_MIRROR_BUILD: '1' })).toBe(false);
    expect(isAdsenseBuildEnabled({ VERCEL: '1', FIREBASE_MIRROR_BUILD: '1' })).toBe(false);
    expect(isAdsenseBuildEnabled({ VERCEL: '1', DISABLE_ADSENSE_BUILD: '1' })).toBe(false);
  });

  it('emits the standard static AdSense script tag cleanly', () => {
    expect(buildStaticAdsenseScriptTag(ADSENSE_CLIENT)).toBe(
      `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>`
    );
  });

  it('matches PRIMARY_PRODUCTION_HOSTS strictly to careerpilot.software and www.careerpilot.software', () => {
    expect([...PRIMARY_PRODUCTION_HOSTS]).toEqual(['careerpilot.software', 'www.careerpilot.software']);

    expect(isPrimaryProductionHost('careerpilot.software')).toBe(true);
    expect(isPrimaryProductionHost('www.careerpilot.software')).toBe(true);
    expect(isPrimaryProductionHost('  CAREERPILOT.SOFTWARE ')).toBe(true);

    const blocked = [
      'careerpilot-b61af.web.app',
      'careerpilot-b61af.firebaseapp.com',
      'carrier-pilot-git-fix-pr.vercel.app',
      'careerpilot.vercel.app',
      'localhost',
      '127.0.0.1',
      'evilcareerpilot.software',
      'sub.careerpilot.software',
      '',
    ];
    for (const host of blocked) {
      expect(isPrimaryProductionHost(host), `expected ${host} to be blocked`).toBe(false);
    }
  });

  it('frontend/index.html GA4 loader executes strictly on primary production hosts', () => {
    const html = fs.readFileSync(path.join(REPO_ROOT, 'frontend/index.html'), 'utf8');
    const match = html.match(/<!-- GA4 — gated by Consent Mode v2 preference -->\s*<script>([\s\S]*?)<\/script>/);
    expect(match).not.toBeNull();
    const body = match![1];

    for (const deniedHost of ['careerpilot-b61af.web.app', 'preview-abc.vercel.app', 'localhost']) {
      const { appended } = runInlineJsWithLocation(body, deniedHost, {
        consentPref: 'accepted',
        dispatchConsentAccepted: true,
      });
      expect(appended, `expected zero GA4 scripts on ${deniedHost} even after consent`).toHaveLength(0);
    }

    for (const allowedHost of ['careerpilot.software', 'www.careerpilot.software']) {
      const { appended } = runInlineJsWithLocation(body, allowedHost, {
        consentPref: 'accepted',
      });
      expect(appended, `expected GA4 script on ${allowedHost}`).toHaveLength(1);
      expect(appended[0].src).toBe('https://www.googletagmanager.com/gtag/js?id=G-BMRTGJ05V0');
    }
  });

  it('frontend/public/index.html legacy GA4 loader is also host-gated', () => {
    const html = fs.readFileSync(path.join(REPO_ROOT, 'frontend/public/index.html'), 'utf8');
    const match = html.match(/<!-- GA4 — deep-deferred 3s after page load -->\s*<script>([\s\S]*?)<\/script>/);
    expect(match).not.toBeNull();
    const body = match![1];

    const denied = runInlineJsWithLocation(body, 'careerpilot-b61af.web.app');
    expect(denied.appended).toHaveLength(0);

    const allowed = runInlineJsWithLocation(body, 'careerpilot.software');
    expect(allowed.appended).toHaveLength(1);
    expect(allowed.appended[0].src).toBe('https://www.googletagmanager.com/gtag/js?id=G-BMRTGJ05V0');
  });
});
