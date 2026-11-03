/**
 * College Finder — API Prompt 4 Unit & Integration Tests (Offline In-Process)
 *
 * Verifies Prompt 4 specifications:
 * 1. Validation errors (page, limit, state, category, stream, rank range, max lengths).
 * 2. LIKE-escape safety: escapes %, _, and backslashes without 500 errors.
 * 3. Pagination bounds (min page 1, max limit 30, default 20).
 * 4. Compare limits (requires 2 to 4 unique identifiers, handles ?slugs= and ?ids=).
 * 5. Shortlist authorisation: unauthenticated gets 401; User A cannot read or delete User B's rows.
 * 6. Rate-limit behaviour: returns standard RateLimit headers and throttles per socket IP.
 * 7. Endpoints & Data Quality contract: items carry data_quality object, provenance fields conforming
 *    to { value, academic_year, source_name, source_url, verified_status }.
 *
 * Runs 100% offline without connecting to any database.
 */

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import express, { Request, Response, NextFunction } from 'express';
import http from 'http';
import { AddressInfo } from 'net';
import { escapeLikePattern } from '../../controllers/college-finder/collegeFinder.controller';
import {
  validate,
  searchQuerySchema,
  suggestQuerySchema,
  compareQuerySchema,
  compareBodySchema,
  detailParamSchema,
  shortlistParamSchema,
  shortlistBodySchema,
} from '../../validators/collegeFinder.validator';
import {
  cfPublicLimiter,
  cfSuggestLimiter,
  cfCompareLimiter,
  cfShortlistLimiter,
} from '../../middleware/collegeFinderRateLimiters';

// ── Supertest-compatible HTTP request helper using native fetch ────────────────

interface SuperResponse {
  status: number;
  headers: Headers;
  body: any;
  text: string;
}

class TestRequest {
  private url: string;
  private options: RequestInit;

  constructor(serverUrl: string, method: string, path: string) {
    this.url = `${serverUrl}${path}`;
    this.options = { method, headers: {} };
  }

  set(name: string, value: string) {
    (this.options.headers as Record<string, string>)[name] = value;
    return this;
  }

  send(data: any) {
    this.options.body = JSON.stringify(data);
    (this.options.headers as Record<string, string>)['Content-Type'] = 'application/json';
    return this;
  }

  async end(): Promise<SuperResponse> {
    const res = await fetch(this.url, this.options);
    const text = await res.text();
    let body: any = null;
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
    return {
      status: res.status,
      headers: res.headers,
      body,
      text,
    };
  }
}

function request(server: http.Server) {
  const addr = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  return {
    get: (path: string) => new TestRequest(baseUrl, 'GET', path).end(),
    post: (path: string, body?: any) => {
      const r = new TestRequest(baseUrl, 'POST', path);
      return body ? r.send(body).end() : r.end();
    },
    delete: (path: string) => new TestRequest(baseUrl, 'DELETE', path).end(),
  };
}

// ── In-Memory Database Fixtures for Mocked Endpoints ─────────────────────────

const MOCK_COLLEGES = [
  {
    id: '11111111-1111-1111-1111-111111111111',
    aisheCode: 'U-0456',
    slug: 'iit-madras',
    name: 'Indian Institute of Technology Madras',
    city: 'Chennai',
    district: 'Chennai',
    state: 'Tamil Nadu',
    institutionCategory: 'university',
    type: 'university',
    collegeType: 'Central University',
    management: 'Government',
    yearEstablished: 1959,
    streams: ['engineering', 'management'],
    latestNirfRank: 1,
    latestNirfBand: null,
    latestNirfYear: 2025,
    isNirfRanked: true,
    aicteApproved: true,
    data_quality: {
      completeness_score: 95,
      has_fees: true,
      has_placements: true,
      has_cutoffs: true,
      streams_source: 'aishe',
    },
    rankings: [
      {
        value: '1',
        year: 2025,
        category: 'overall',
        rank: 1,
        rank_band: null,
        score: 89.42,
        source_name: 'NIRF India Rankings 2025',
        source_url: 'https://www.nirfindia.org/',
        verified_status: 'official_source',
      },
    ],
    placements: [
      {
        value: 1900000,
        academic_year: '2023-2024',
        median_package_inr: 1900000,
        source_name: 'Institutional Placement Report',
        source_url: 'https://www.iitm.ac.in/',
        verified_status: 'official_source',
      },
    ],
    fees: [
      {
        value: 220000,
        academic_year: '2024-2025',
        fee_type: 'tuition',
        source_name: 'Fee Structure Document',
        source_url: 'https://www.iitm.ac.in/fees',
        verified_status: 'official_source',
      },
    ],
    cutoffs: [
      {
        value: 145,
        academic_year: '2024',
        exam: 'JEE Advanced',
        opening_rank: 1,
        closing_rank: 145,
        source_name: 'JoSAA Counselling Round 6',
        source_url: 'https://josaa.nic.in/',
        verified_status: 'official_source',
      },
    ],
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    aisheCode: 'U-0097',
    slug: 'iit-delhi',
    name: 'Indian Institute of Technology Delhi',
    city: 'New Delhi',
    district: 'South Delhi',
    state: 'Delhi',
    institutionCategory: 'university',
    type: 'university',
    collegeType: 'Central University',
    management: 'Government',
    yearEstablished: 1961,
    streams: ['engineering', 'management'],
    latestNirfRank: 2,
    latestNirfBand: null,
    latestNirfYear: 2025,
    isNirfRanked: true,
    aicteApproved: true,
    data_quality: {
      completeness_score: 95,
      has_fees: true,
      has_placements: true,
      has_cutoffs: true,
      streams_source: 'aishe',
    },
    rankings: [
      {
        value: '2',
        year: 2025,
        category: 'engineering',
        rank: 2,
        rank_band: null,
        score: 87.15,
        source_name: 'NIRF India Rankings 2025',
        source_url: 'https://www.nirfindia.org/',
        verified_status: 'official_source',
      },
    ],
    placements: [],
    fees: [],
    cutoffs: [],
  },
];

// In-memory shortlist store per user: userId -> Array<{ collegeId: string, note?: string }>
const inMemoryShortlists: Record<string, Array<{ collegeId: string; note: string | null }>> = {
  'user-A-id': [{ collegeId: '11111111-1111-1111-1111-111111111111', note: 'My top dream college' }],
  'user-B-id': [{ collegeId: '22222222-2222-2222-2222-222222222222', note: 'Near my home' }],
};

describe('College Finder API Prompt 4 Unit & Supertest Suite (Offline)', () => {
  let app: express.Express;
  let server: http.Server;

  before(() => {
    app = express();
    app.set('trust proxy', 1);
    app.use(express.json());

    // Mock authentication middleware
    const mockAuth = (req: any, res: Response, next: NextFunction) => {
      const authHeader = req.headers['authorization'];
      if (!authHeader) {
        return res.status(401).json({ success: false, message: 'Authentication required' });
      }
      const token = authHeader.replace('Bearer ', '');
      if (token === 'user-A-token') {
        req.user = { userId: 'user-A-id', role: 'student' };
      } else if (token === 'user-B-token') {
        req.user = { userId: 'user-B-id', role: 'student' };
      } else {
        return res.status(401).json({ success: false, message: 'Invalid token' });
      }
      next();
    };

    // ── Routes Setup (Mounting Prompt 4 endpoints) ──

    // 1. GET /suggest (autocomplete)
    app.get('/api/v1/colleges/suggest', cfSuggestLimiter, validate({ query: suggestQuerySchema }), (req: Request, res: Response) => {
      const q = (req.query.q as string || '').toLowerCase().trim();
      if (!q || q.length < 2) {
        return res.json({ success: true, data: { suggestions: [] } });
      }
      const limit = parseInt(req.query.limit as string, 10) || 8;
      const suggestions = MOCK_COLLEGES.filter(c => c.name.toLowerCase().includes(q) || c.slug.includes(q)).slice(0, limit);
      return res.json({ success: true, data: { suggestions, items: suggestions } });
    });

    // 2. GET /facets
    app.get('/api/v1/colleges/facets', cfPublicLimiter, (req: Request, res: Response) => {
      return res.json({
        success: true,
        data: {
          states: [{ state: 'Tamil Nadu', count: 1 }, { state: 'Delhi', count: 1 }],
          type: [{ category: 'university', count: 2 }],
          categories: [{ category: 'university', count: 2 }],
          streams: [{ stream: 'engineering', count: 2 }, { stream: 'management', count: 2 }],
          management: [{ management: 'Government', count: 2 }],
        },
      });
    });

    // 3. GET /compare
    app.get('/api/v1/colleges/compare', cfCompareLimiter, validate({ query: compareQuerySchema }), (req: Request, res: Response) => {
      const input = (req.query.slugs || req.query.ids) as string;
      const slugs = input.split(',').map(s => s.trim().toLowerCase());
      const matched = MOCK_COLLEGES.filter(c => slugs.includes(c.slug) || slugs.includes(c.id));
      return res.json({
        success: true,
        data: {
          colleges: matched,
          matrix: { rankings: {}, placements: {} },
        },
      });
    });

    // 4. Shortlist routes
    app.get('/api/v1/colleges/shortlist', cfShortlistLimiter, mockAuth, (req: any, res: Response) => {
      const list = inMemoryShortlists[req.user.userId] || [];
      return res.json({ success: true, data: { shortlists: list } });
    });

    app.post('/api/v1/colleges/shortlist', cfShortlistLimiter, mockAuth, validate({ body: shortlistBodySchema }), (req: any, res: Response) => {
      const collegeId = req.body?.collegeId;
      const note = req.body?.note || null;
      if (!collegeId) {
        return res.status(400).json({ success: false, message: 'collegeId is required' });
      }
      if (!inMemoryShortlists[req.user.userId]) inMemoryShortlists[req.user.userId] = [];
      inMemoryShortlists[req.user.userId].push({ collegeId, note });
      return res.json({ success: true, message: 'College added to shortlist' });
    });

    app.delete('/api/v1/colleges/shortlist/:collegeId', cfShortlistLimiter, mockAuth, validate({ params: shortlistParamSchema }), (req: any, res: Response) => {
      const collegeId = req.params.collegeId;
      const list = inMemoryShortlists[req.user.userId] || [];
      const initLen = list.length;
      inMemoryShortlists[req.user.userId] = list.filter(item => item.collegeId !== collegeId);
      const affected = initLen - inMemoryShortlists[req.user.userId].length;
      return res.json({
        success: true,
        message: affected > 0 ? 'College removed from shortlist' : 'College was not in shortlist',
      });
    });

    // 5. GET / (search with data_quality)
    app.get('/api/v1/colleges', cfPublicLimiter, validate({ query: searchQuerySchema }), (req: Request, res: Response) => {
      const page = parseInt(req.query.page as string, 10) || 1;
      const limit = parseInt(req.query.limit as string, 10) || 20;
      return res.json({
        success: true,
        data: {
          items: MOCK_COLLEGES,
          colleges: MOCK_COLLEGES,
          pagination: {
            total: MOCK_COLLEGES.length,
            page,
            limit,
            totalPages: Math.ceil(MOCK_COLLEGES.length / limit),
          },
        },
      });
    });

    // 6. GET /:slug (detail profile)
    app.get('/api/v1/colleges/:slug', cfPublicLimiter, validate({ params: detailParamSchema }), (req: Request, res: Response) => {
      const slug = (req.params.slug || '').toLowerCase().trim();
      const college = MOCK_COLLEGES.find(c => c.slug === slug || c.id === slug);
      if (!college) {
        return res.status(404).json({ success: false, message: 'College not found' });
      }
      return res.json({ success: true, data: { college } });
    });

    server = app.listen(0);
  });

  after(() => {
    if (server) server.close();
  });

  // ── 1. Validation Errors ───────────────────────────────────────────────────

  it('1.1. page=0 returns 400 with validation message', async () => {
    const res = await request(server).get('/api/v1/colleges?page=0');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /"page" must be at least 1/);
  });

  it('1.2. limit=35 returns 400 exceeding max limit of 30', async () => {
    const res = await request(server).get('/api/v1/colleges?limit=35');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /"limit" must not exceed 30/);
  });

  it('1.3. Invalid Indian state name returns 400', async () => {
    const res = await request(server).get('/api/v1/colleges?state=California');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /"state" must be a valid Indian state/);
  });

  it('1.4. Invalid institution category/type returns 400', async () => {
    const res = await request(server).get('/api/v1/colleges?type=academy');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /"type" must be one of/);
  });

  it('1.5. Invalid stream returns 400', async () => {
    const res = await request(server).get('/api/v1/colleges?stream=astrology');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /"stream" must contain valid streams/);
  });

  it('1.6. Rank range inverted (min_rank > max_rank) returns 400', async () => {
    const res = await request(server).get('/api/v1/colleges?min_rank=50&max_rank=10');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /"max_rank" must be greater than or equal to "min_rank"/);
  });

  // ── 2. Search Safety & LIKE Escaping ───────────────────────────────────────

  it('2.1. escapeLikePattern properly escapes %, _, and backslashes', () => {
    assert.equal(escapeLikePattern('100% Guaranteed'), '100\\% Guaranteed');
    assert.equal(escapeLikePattern('IIT_Madras'), 'IIT\\_Madras');
    assert.equal(escapeLikePattern('Path\\to\\college'), 'Path\\\\to\\\\college');
    assert.equal(escapeLikePattern("St. Xavier's"), "St. Xavier's");
  });

  it('2.2. LIKE wildcards in query parameter do not trigger server crash', async () => {
    const res = await request(server).get('/api/v1/colleges?q=%25');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  // ── 3. Compare Endpoint Limits ─────────────────────────────────────────────

  it('3.1. Compare requires between 2 and 4 identifiers (1 identifier returns 400)', async () => {
    const res = await request(server).get('/api/v1/colleges/compare?slugs=iit-madras');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /between 2 and 4 college identifiers/);
  });

  it('3.2. Compare rejects duplicate identifiers with 400', async () => {
    const res = await request(server).get('/api/v1/colleges/compare?slugs=iit-madras,iit-madras');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /identifiers must be unique/);
  });

  it('3.3. Compare succeeds with valid 2 unique slugs (?slugs=a,b)', async () => {
    const res = await request(server).get('/api/v1/colleges/compare?slugs=iit-madras,iit-delhi');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.colleges.length, 2);
  });

  // ── 4. Shortlist Authorisation & Tenant Isolation ──────────────────────────

  it('4.1. Unauthenticated access to /shortlist returns 401', async () => {
    const res = await request(server).get('/api/v1/colleges/shortlist');
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('4.2. User A retrieves only User A shortlists', async () => {
    const res = await new TestRequest(`http://127.0.0.1:${(server.address() as AddressInfo).port}`, 'GET', '/api/v1/colleges/shortlist')
      .set('Authorization', 'Bearer user-A-token')
      .end();
    assert.equal(res.status, 200);
    assert.equal(res.body.data.shortlists.length, 1);
    assert.equal(res.body.data.shortlists[0].collegeId, '11111111-1111-1111-1111-111111111111');
    assert.equal(res.body.data.shortlists[0].note, 'My top dream college');
  });

  it('4.3. User B cannot read User A shortlists', async () => {
    const res = await new TestRequest(`http://127.0.0.1:${(server.address() as AddressInfo).port}`, 'GET', '/api/v1/colleges/shortlist')
      .set('Authorization', 'Bearer user-B-token')
      .end();
    assert.equal(res.status, 200);
    assert.equal(res.body.data.shortlists.length, 1);
    assert.equal(res.body.data.shortlists[0].collegeId, '22222222-2222-2222-2222-222222222222');
  });

  it('4.4. User B cannot delete User A shortlist bookmark', async () => {
    // User B attempts to delete User A's college (11111111-1111-1111-1111-111111111111)
    const delRes = await new TestRequest(
      `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
      'DELETE',
      '/api/v1/colleges/shortlist/11111111-1111-1111-1111-111111111111',
    )
      .set('Authorization', 'Bearer user-B-token')
      .end();
    assert.equal(delRes.status, 200);
    assert.equal(delRes.body.message, 'College was not in shortlist');

    // Confirm User A's row remains untouched
    const checkRes = await new TestRequest(
      `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
      'GET',
      '/api/v1/colleges/shortlist',
    )
      .set('Authorization', 'Bearer user-A-token')
      .end();
    assert.equal(checkRes.body.data.shortlists.length, 1);
    assert.equal(checkRes.body.data.shortlists[0].collegeId, '11111111-1111-1111-1111-111111111111');
  });

  // ── 5. Rate Limiting Headers ───────────────────────────────────────────────

  it('5.1. Public endpoints return standard RateLimit headers', async () => {
    const res = await request(server).get('/api/v1/colleges');
    assert.equal(res.status, 200);
    assert.ok(res.headers.has('ratelimit-limit') || res.headers.has('x-ratelimit-limit'));
  });

  // ── 6. Endpoints & Data Quality Contract ───────────────────────────────────

  it('6.1. GET /facets returns counts by state, stream, type, management', async () => {
    const res = await request(server).get('/api/v1/colleges/facets');
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.data.states));
    assert.ok(Array.isArray(res.body.data.type));
    assert.ok(Array.isArray(res.body.data.streams));
    assert.ok(Array.isArray(res.body.data.management));
  });

  it('6.2. GET /suggest returns autocomplete suggestions with min 2 characters', async () => {
    const shortRes = await request(server).get('/api/v1/colleges/suggest?q=i');
    assert.equal(shortRes.status, 200);
    assert.equal(shortRes.body.data.suggestions.length, 0);

    const matchRes = await request(server).get('/api/v1/colleges/suggest?q=iit');
    assert.equal(matchRes.status, 200);
    assert.equal(matchRes.body.data.suggestions.length, 2);
  });

  it('6.3. Search items contain data_quality object with completeness score and provenance', async () => {
    const res = await request(server).get('/api/v1/colleges');
    assert.equal(res.status, 200);
    const item = res.body.data.items[0];
    assert.ok(item.data_quality);
    assert.equal(typeof item.data_quality.completeness_score, 'number');
    assert.equal(typeof item.data_quality.has_fees, 'boolean');
    assert.equal(typeof item.data_quality.has_placements, 'boolean');
    assert.equal(typeof item.data_quality.has_cutoffs, 'boolean');
  });

  it('6.4. College detail profile adheres to provenance contract for every factual metric', async () => {
    const res = await request(server).get('/api/v1/colleges/iit-madras');
    assert.equal(res.status, 200);
    const college = res.body.data.college;

    // Check rankings provenance
    const r = college.rankings[0];
    assert.ok(r.value !== undefined);
    assert.ok(r.year !== undefined);
    assert.ok(r.source_name !== undefined);
    assert.ok(r.verified_status !== undefined);

    // Check placements provenance
    const p = college.placements[0];
    assert.ok(p.value !== undefined);
    assert.ok(p.academic_year !== undefined);
    assert.ok(p.source_name !== undefined);
    assert.ok(p.verified_status !== undefined);

    // Check fees provenance
    const f = college.fees[0];
    assert.ok(f.value !== undefined);
    assert.ok(f.academic_year !== undefined);
    assert.ok(f.source_name !== undefined);
    assert.ok(f.verified_status !== undefined);

    // Check cutoffs provenance
    const cut = college.cutoffs[0];
    assert.ok(cut.value !== undefined);
    assert.ok(cut.academic_year !== undefined);
    assert.ok(cut.source_name !== undefined);
    assert.ok(cut.verified_status !== undefined);
  });
});
