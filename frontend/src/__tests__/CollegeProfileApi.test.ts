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

  it('Branch 1: Supabase confirms slug exists -> 200, X-College-Lookup: supabase, Reason: ok', async () => {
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
    expect(res.getHeader('x-college-lookup-reason')).toBe('ok');
    expect(res.getHeader('x-robots-tag')).toBe('noindex, follow');
  });

  it('Branch 2: Supabase confirms NOT found -> 404, X-College-Lookup: notfound, Reason: not-found', async () => {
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
    expect(res.getHeader('x-college-lookup-reason')).toBe('not-found');
    expect(res.getHeader('x-robots-tag')).toBe('noindex, follow');
  });

  it('Branch 3: Supabase/upstream network error -> 200 + noindex, Reason: supabase-network-error', async () => {
    // Both Supabase and upstream Render fail at network layer
    global.fetch = vi.fn().mockRejectedValue(new Error('Network failure / 503 Service Unavailable'));

    const req = { method: 'GET', query: { slug: 'unknown-college-slug' } };
    const res = createMockRes();

    await collegeProfile(req, res);

    expect(res.statusCode).toBe(200); // Mapped from 503 to 200 for Googlebot resilience
    expect(res.getHeader('x-college-lookup')).toBe('fallback');
    expect(res.getHeader('x-college-lookup-reason')).toBe('supabase-network-error');
    expect(res.getHeader('retry-after')).toBe('60');
    expect(res.getHeader('cache-control')).toBe('no-store');
    expect(res.getHeader('x-robots-tag')).toBe('noindex, follow');
  });

  it('Branch 4: Missing anon key + upstream 503 -> 200 fallback, Reason: no-anon-key (no key names leaked)', async () => {
    delete process.env.SUPABASE_ANON_KEY;
    delete process.env.VITE_SUPABASE_ANON_KEY;
    delete process.env.REACT_APP_SUPABASE_ANON_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    delete process.env.SUPABASE_KEY;

    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
    } as any);

    const req = { method: 'GET', query: { slug: 'westline-degree-college' } };
    const res = createMockRes();

    await collegeProfile(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.getHeader('x-college-lookup')).toBe('fallback');
    expect(res.getHeader('x-college-lookup-reason')).toBe('no-anon-key');
    expect(res.getHeader('x-college-lookup-reason')).not.toContain('SUPABASE');
  });

  it('Branch 5: Supabase returns HTTP error (e.g. 401) + upstream 503 -> 200 fallback, Reason: supabase-http-401', async () => {
    global.fetch = vi.fn()
      .mockResolvedValueOnce({ ok: false, status: 401 } as any)
      .mockResolvedValueOnce({ ok: false, status: 503 } as any);

    const req = { method: 'GET', query: { slug: 'westline-degree-college' } };
    const res = createMockRes();

    await collegeProfile(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.getHeader('x-college-lookup')).toBe('fallback');
    expect(res.getHeader('x-college-lookup-reason')).toBe('supabase-http-401');
  });

  it('Branch 6: Unexpected non-array Supabase 200 + upstream 503 -> 200 fallback, Reason: upstream-error', async () => {
    global.fetch = vi.fn()
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ message: 'unexpected' }) } as any)
      .mockResolvedValueOnce({ ok: false, status: 503 } as any);

    const req = { method: 'GET', query: { slug: 'westline-degree-college' } };
    const res = createMockRes();

    await collegeProfile(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.getHeader('x-college-lookup')).toBe('fallback');
    expect(res.getHeader('x-college-lookup-reason')).toBe('upstream-error');
  });
});
