import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import collegeProfile from '../../api/college-profile.mjs';

function createMockRes() {
  const headers: Record<string, string> = {};
  let statusCode = 200;
  let body = '';
  return {
    headers,
    statusCode,
    setHeader(key: string, val: string) {
      headers[key.toLowerCase()] = val;
    },
    getHeader(key: string) {
      return headers[key.toLowerCase()];
    },
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    end(content?: string) {
      body = content || '';
      return this;
    },
    getBody() {
      return body;
    }
  };
}

describe('collegeProfile API - 3 Lookup Branches', () => {
  const originalFetch = global.fetch;
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env.SUPABASE_ANON_KEY = 'test-anon-key';
    process.env.SUPABASE_URL = 'https://test.supabase.co';
  });

  afterEach(() => {
    global.fetch = originalFetch;
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it('Branch 1: Supabase confirms slug exists -> 200, X-College-Lookup: supabase', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [{ id: 'test-uuid-1234', slug: 'valid-college-slug' }]
    } as any);

    const req = { method: 'GET', query: { slug: 'valid-college-slug' } };
    const res = createMockRes();

    await collegeProfile(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.getHeader('x-college-lookup')).toBe('supabase');
    expect(res.getHeader('x-robots-tag')).toBe('noindex, follow');
  });

  it('Branch 2: Supabase confirms NOT found -> 404, X-College-Lookup: notfound', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [] // Positively empty result
    } as any);

    const req = { method: 'GET', query: { slug: 'bogus-slug-xyz-99999' } };
    const res = createMockRes();

    await collegeProfile(req, res);

    expect(res.statusCode).toBe(404);
    expect(res.getHeader('x-college-lookup')).toBe('notfound');
    expect(res.getHeader('x-robots-tag')).toBe('noindex, follow');
  });

  it('Branch 3: Supabase/upstream unreachable -> 200 + noindex (503 mapped to 200), X-College-Lookup: fallback', async () => {
    // Both Supabase and upstream Render fail
    global.fetch = vi.fn().mockRejectedValue(new Error('Network failure / 503 Service Unavailable'));

    const req = { method: 'GET', query: { slug: 'unknown-college-slug' } };
    const res = createMockRes();

    await collegeProfile(req, res);

    expect(res.statusCode).toBe(200); // Mapped from 503 to 200 for Googlebot resilience
    expect(res.getHeader('x-college-lookup')).toBe('fallback');
    expect(res.getHeader('retry-after')).toBe('60');
    expect(res.getHeader('cache-control')).toBe('no-store');
    expect(res.getHeader('x-robots-tag')).toBe('noindex, follow');
  });
});
