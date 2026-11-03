/**
 * College Finder — API Controller Integration Tests (Phase 3)
 *
 * Tests the complete College Finder REST API surface:
 *   1. Typeahead autocomplete (/search/suggest)
 *   2. Faceted search with multi-dimensional filtering & sorting (/colleges)
 *   3. Filter options aggregation (/colleges/filters)
 *   4. Full college profile retrieval (/colleges/:slugOrId)
 *   5. Multi-college side-by-side comparison (/colleges/compare)
 *   6. User shortlists & bookmarking (/shortlists)
 *   7. Admin CRUD & soft-delete (/admin/colleges)
 *
 * All test data created during test runs uses C-FAKE-API-* identifiers and is cleaned up in after().
 */

process.env.CF_DB_BOOTSTRAP = 'true';

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { sequelize } from '../../config/database';
import { assertAllowedDb, selectRows, execStatement } from '../../models/college-finder/db-helpers';
import * as Controller from '../../controllers/college-finder/collegeFinder.controller';

function createMockReqRes(options: {
  query?: Record<string, any>;
  params?: Record<string, any>;
  body?: Record<string, any>;
  user?: any;
  method?: string;
}) {
  const req: any = {
    query: options.query || {},
    params: options.params || {},
    body: options.body || {},
    user: options.user,
    method: options.method || 'GET',
    headers: {},
  };

  const res: any = {
    statusCode: 200,
    data: null,
    headers: {} as Record<string, string>,
    setHeader(key: string, value: string) {
      this.headers[key.toLowerCase()] = value;
      return this;
    },
    getHeader(key: string) {
      return this.headers[key.toLowerCase()];
    },
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: any) {
      this.data = payload;
      return this;
    },
  };

  return { req, res };
}

describe('College Finder API Integration Tests (Phase 3)', () => {
  let testCollegeId: string | null = null;
  const FAKE_AISHE = 'C-FAKE-API-01';
  const FAKE_USER_ID = '00000000-0000-0000-0000-000000000001';

  before(async () => {
    await assertAllowedDb('collegeFinderApi.test', sequelize);

    // Clean up any stale test records
    await execStatement(sequelize, `DELETE FROM cf_user_shortlists WHERE user_id = :userId`, { userId: FAKE_USER_ID });
    await execStatement(sequelize, `DELETE FROM cf_colleges WHERE aishe_code = :code`, { code: FAKE_AISHE });

    // Seed one test college for detail, bookmark and admin tests
    const seedSql = `
      INSERT INTO cf_colleges (
        id, aishe_code, slug, name, name_normalized, state, district, city,
        institution_category, college_type, status, streams, latest_nirf_rank,
        latest_nirf_year, is_nirf_ranked, data_completeness_score, created_at, updated_at
      ) VALUES (
        gen_random_uuid(), :code, 'fake-apex-testing-institute', 'Fake Apex Testing Institute',
        'fake apex testing institute', 'delhi', 'new delhi', 'delhi',
        'university', 'private', 'active', ARRAY['engineering', 'management']::varchar[], 15,
        2025, true, 40, NOW(), NOW()
      ) RETURNING id;
    `;
    const rows = await selectRows<{ id: string }>(sequelize, seedSql, { code: FAKE_AISHE });
    testCollegeId = rows[0]?.id || null;
  });

  after(async () => {
    if (FAKE_USER_ID) {
      await execStatement(sequelize, `DELETE FROM cf_user_shortlists WHERE user_id = :userId`, { userId: FAKE_USER_ID });
    }
    await execStatement(sequelize, `DELETE FROM cf_colleges WHERE aishe_code = :code OR name LIKE 'Fake %' OR slug LIKE 'fake-%'`, { code: FAKE_AISHE });
  });

  // ── 1. Typeahead Autocomplete ───────────────────────────────────────────────

  it('1. Typeahead autocomplete returns matching institutions for "Indian Institute of Technology"', async () => {
    const { req, res } = createMockReqRes({ query: { q: 'Indian Institute of Technology', limit: '5' } });
    await Controller.suggestColleges(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.data.success, true);
    assert.ok(Array.isArray(res.data.data.suggestions));
    assert.ok(res.data.data.suggestions.length > 0);

    const top = res.data.data.suggestions[0];
    assert.ok(top.name.toLowerCase().includes('technology'));
    assert.ok(typeof top.slug === 'string');
  });

  it('2. Typeahead returns empty suggestions for short query (< 2 chars)', async () => {
    const { req, res } = createMockReqRes({ query: { q: 'i' } });
    await Controller.suggestColleges(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.data.success, true);
    assert.deepEqual(res.data.data.suggestions, []);
  });

  // ── 2. Faceted Search ───────────────────────────────────────────────────────

  it('3. Faceted search filters colleges by state and category', async () => {
    const { req, res } = createMockReqRes({
      query: { state: 'Delhi', category: 'university', limit: '10' },
    });
    await Controller.searchColleges(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.data.success, true);
    const { colleges, pagination, appliedFilters } = res.data.data;
    assert.ok(Array.isArray(colleges));
    assert.ok(colleges.length > 0);
    assert.equal(appliedFilters.state, 'delhi');
    assert.equal(appliedFilters.category, 'university');

    for (const c of colleges) {
      assert.equal(c.state.toLowerCase(), 'delhi');
      assert.equal(c.institutionCategory, 'university');
    }
    assert.ok(pagination.total >= colleges.length);
  });

  it('4. Faceted search filters colleges by NIRF ranked and rank range', async () => {
    const { req, res } = createMockReqRes({
      query: { nirf_ranked: 'true', min_rank: '1', max_rank: '10', limit: '20' },
    });
    await Controller.searchColleges(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.data.success, true);
    const { colleges } = res.data.data;
    assert.ok(colleges.length > 0);

    for (const c of colleges) {
      assert.ok(c.latestNirfRank >= 1 && c.latestNirfRank <= 10);
    }
  });

  it('5. Faceted search filters by stream (e.g. engineering)', async () => {
    const { req, res } = createMockReqRes({
      query: { stream: 'engineering', limit: '10' },
    });
    await Controller.searchColleges(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.data.success, true);
    const { colleges } = res.data.data;
    assert.ok(colleges.length > 0);

    for (const c of colleges) {
      assert.ok(Array.isArray(c.streams));
      assert.ok(c.streams.includes('engineering'));
    }
  });

  // ── 3. Filter Options ───────────────────────────────────────────────────────

  it('6. Filter options returns aggregated states, categories, and streams', async () => {
    const { req, res } = createMockReqRes({});
    await Controller.getFilterOptions(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.data.success, true);
    const { totals, states, categories, streams, nirfDisciplines } = res.data.data;

    assert.ok(totals.totalInstitutions > 70000);
    assert.ok(totals.nirfRankedCount >= 200);
    assert.ok(Array.isArray(states) && states.length > 20);
    assert.ok(Array.isArray(categories) && categories.length >= 3);
    assert.ok(Array.isArray(streams) && streams.length > 0);
    assert.ok(Array.isArray(nirfDisciplines) && nirfDisciplines.length >= 10);
  });

  // ── 4. College Detail ───────────────────────────────────────────────────────

  it('7. College detail returns rich profile with rankings for a real institution (IIT Madras / U-0456)', async () => {
    const { req, res } = createMockReqRes({ params: { slugOrId: 'U-0456' } });
    await Controller.getCollegeDetail(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.data.success, true);
    const { college } = res.data.data;

    assert.equal(college.aisheCode, 'U-0456');
    assert.ok(college.name.toLowerCase().includes('madras'));
    assert.ok(Array.isArray(college.rankings));
    assert.ok(college.rankings.length >= 5); // overall, engineering, innovation, etc.

    const overallRank = college.rankings.find((r: any) => r.category === 'overall');
    assert.ok(overallRank);
    assert.equal(overallRank.rank, 1);
    assert.equal(typeof overallRank.rank, 'number');
  });

  it('8. College detail returns 404 for nonexistent slug/id', async () => {
    const { req, res } = createMockReqRes({ params: { slugOrId: 'totally-nonexistent-college-slug-xyz' } });
    await Controller.getCollegeDetail(req, res);

    assert.equal(res.statusCode, 404);
    assert.equal(res.data.success, false);
    assert.equal(res.data.message, 'College not found');
  });

  // ── 5. Multi-College Comparison ─────────────────────────────────────────────

  it('9. Compare colleges returns side-by-side rankings matrix and metrics for IIT Madras vs IIT Delhi', async () => {
    const { req, res } = createMockReqRes({
      query: { ids: 'U-0456,U-0100' },
    });
    await Controller.compareColleges(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.data.success, true);
    const { colleges, matrix } = res.data.data;

    assert.equal(colleges.length, 2);
    assert.ok(matrix.rankings);
    assert.ok(matrix.rankings.overall);
    assert.ok(matrix.rankings.engineering);

    const iitMadras = colleges.find((c: any) => c.aisheCode === 'U-0456');
    const iitDelhi = colleges.find((c: any) => c.aisheCode === 'U-0100');
    assert.ok(iitMadras);
    assert.ok(iitDelhi);
    assert.equal(matrix.rankings.overall[iitMadras.id].rank, 1);
    assert.equal(matrix.rankings.overall[iitDelhi.id].rank, 4);
  });

  it('10. Compare colleges rejects single college or more than 4 colleges with 400', async () => {
    // Single college
    const singleReqRes = createMockReqRes({ query: { ids: 'U-0456' } });
    await Controller.compareColleges(singleReqRes.req, singleReqRes.res);
    assert.equal(singleReqRes.res.statusCode, 400);

    // 5 colleges
    const fiveReqRes = createMockReqRes({ query: { ids: 'c1,c2,c3,c4,c5' } });
    await Controller.compareColleges(fiveReqRes.req, fiveReqRes.res);
    assert.equal(fiveReqRes.res.statusCode, 400);
  });

  // ── 6. Shortlists / Bookmarks ───────────────────────────────────────────────

  it('11. Student bookmark flow: add, list, and remove bookmark', async () => {
    assert.ok(testCollegeId, 'testCollegeId must be initialized');

    // 1. Add Bookmark
    const addReqRes = createMockReqRes({
      params: { collegeId: testCollegeId },
      body: { notes: 'Dream engineering college' },
      user: { userId: FAKE_USER_ID },
    });
    await Controller.addBookmark(addReqRes.req, addReqRes.res);
    assert.equal(addReqRes.res.statusCode, 200);
    assert.equal(addReqRes.res.data.success, true);

    // 2. Get Shortlists
    const getReqRes = createMockReqRes({
      user: { userId: FAKE_USER_ID },
    });
    await Controller.getUserShortlists(getReqRes.req, getReqRes.res);
    assert.equal(getReqRes.res.statusCode, 200);
    assert.equal(getReqRes.res.data.success, true);
    const { shortlists } = getReqRes.res.data.data;
    assert.equal(shortlists.length, 1);
    assert.equal(shortlists[0].collegeId, testCollegeId);
    assert.equal(shortlists[0].note, 'Dream engineering college');

    // 3. Remove Bookmark
    const delReqRes = createMockReqRes({
      params: { collegeId: testCollegeId },
      user: { userId: FAKE_USER_ID },
    });
    await Controller.removeBookmark(delReqRes.req, delReqRes.res);
    assert.equal(delReqRes.res.statusCode, 200);
    assert.equal(delReqRes.res.data.success, true);

    // 4. Verify list is now empty
    const verifyReqRes = createMockReqRes({
      user: { userId: FAKE_USER_ID },
    });
    await Controller.getUserShortlists(verifyReqRes.req, verifyReqRes.res);
    assert.equal(verifyReqRes.res.data.data.shortlists.length, 0);
  });

  // ── 7. Admin Operations ─────────────────────────────────────────────────────

  it('12. Admin operations: create, update, and soft-delete college', async () => {
    // 1. Create College
    const createReqRes = createMockReqRes({
      body: {
        name: 'Fake Pioneer Institute of Advanced Studies',
        state: 'Karnataka',
        district: 'Bangalore Urban',
        city: 'Bengaluru',
        institutionCategory: 'university',
        yearEstablished: 2020,
        streams: ['engineering', 'management'],
      },
      user: { userId: FAKE_USER_ID },
    });
    await Controller.createCollege(createReqRes.req, createReqRes.res);
    assert.equal(createReqRes.res.statusCode, 201);
    assert.equal(createReqRes.res.data.success, true);
    const createdId = createReqRes.res.data.data.college.id;
    assert.ok(createdId);

    // 2. Update College
    const updateReqRes = createMockReqRes({
      params: { id: createdId },
      body: {
        websiteUrl: 'https://fake-pioneer.edu.in',
        management: 'private',
      },
      user: { userId: FAKE_USER_ID },
    });
    await Controller.updateCollege(updateReqRes.req, updateReqRes.res);
    assert.equal(updateReqRes.res.statusCode, 200);
    assert.equal(updateReqRes.res.data.success, true);

    // 3. Soft-delete (set status = 'hidden')
    const delReqRes = createMockReqRes({
      params: { id: createdId },
      user: { userId: FAKE_USER_ID },
    });
    await Controller.deleteCollege(delReqRes.req, delReqRes.res);
    assert.equal(delReqRes.res.statusCode, 200);
    assert.equal(delReqRes.res.data.success, true);

    // Verify it is now hidden in DB
    const checkSql = 'SELECT status FROM cf_colleges WHERE id = :id;';
    const checkRows = await selectRows<{ status: string }>(sequelize, checkSql, { id: createdId });
    assert.equal(checkRows[0]?.status, 'hidden');

    // Clean up created record
    await execStatement(sequelize, 'DELETE FROM cf_colleges WHERE id = :id;', { id: createdId });
  });
});
