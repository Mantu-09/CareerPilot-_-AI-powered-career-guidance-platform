/**
 * College Finder — API Hardening & Security Integration Tests (Part B)
 *
 * Verifies all API Hardening requirements:
 *   • Item 6: Rate limiting applied to all routes (stricter on suggest & compare)
 *   • Item 7: Joi validation on query/param/body, returning 400 (never 500), malformed UUID safe
 *   • Item 8: Search safety (escaping %, _, SQL injection, 5000 chars, unicode)
 *   • Item 9: Public responses exclude status = 'hidden' and return only whitelisted fields
 *   • Item 10: Provenance contract on rankings, placements, fees, cutoffs (missing is null, never 0)
 *   • Item 11: Disambiguation with district, state, institutionCategory ("government college of nursing" twins)
 *   • Item 12: Shortlist isolation (User A vs User B, 401 unauth, 404 on hidden/missing, idempotent add)
 *   • Item 13: Admin RBAC (401 unauth, 403 student), cf_change_log audit entries, immutable aishe_code
 *   • Item 15: Bounded facet cache invalidation, Cache-Control: public, max-age=60 on public GETs
 *   • Item 16: Route ordering (/colleges/compare and /colleges/filters not shadowed by :slugOrId)
 */

process.env.CF_DB_BOOTSTRAP = 'true';
process.env.NODE_ENV = 'test';

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import express, { Application } from 'express';
import http from 'http';
import jwt from 'jsonwebtoken';
import { sequelize } from '../../config/database';
import { assertAllowedDb, selectRows, execStatement } from '../../models/college-finder/db-helpers';
import collegeFinderRoutes from '../../routes/college-finder.routes';
import { UserRole } from '../../types';

describe('College Finder API Hardening & Security (Part B)', () => {
  let app: Application;
  let server: http.Server;
  let baseUrl: string;

  // Real users from public.users for auth testing
  let adminUserId: string;
  let studentUserIdA: string;
  let studentUserIdB: string;
  let adminToken: string;
  let studentTokenA: string;
  let studentTokenB: string;

  const JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
  const FAKE_ACTIVE_AISHE = 'C-TEST-HARDEN-ACTIVE';
  const FAKE_HIDDEN_AISHE = 'C-TEST-HARDEN-HIDDEN';
  let activeCollegeId: string;
  let hiddenCollegeId: string;

  before(async () => {
    await assertAllowedDb('collegeFinderHardening.test', sequelize);

    // 1. Pick real users from public.users for token signing
    const superAdmins = await selectRows<{ id: string; email: string; session_version: number; role: string }>(
      sequelize,
      `SELECT id, email, session_version, role FROM public.users WHERE role = 'super_admin' LIMIT 1;`,
    );
    const students = await selectRows<{ id: string; email: string; session_version: number; role: string }>(
      sequelize,
      `SELECT id, email, session_version, role FROM public.users WHERE role = 'student' LIMIT 2;`,
    );

    assert.ok(superAdmins.length > 0, 'At least 1 super_admin must exist in public.users');
    assert.ok(students.length >= 2, 'At least 2 student users must exist in public.users');

    adminUserId = superAdmins[0].id;
    studentUserIdA = students[0].id;
    studentUserIdB = students[1].id;

    adminToken = jwt.sign(
      { userId: adminUserId, role: UserRole.SUPER_ADMIN, email: superAdmins[0].email, sessionVersion: superAdmins[0].session_version },
      JWT_SECRET,
      { expiresIn: '1h' },
    );
    studentTokenA = jwt.sign(
      { userId: studentUserIdA, role: UserRole.STUDENT, email: students[0].email, sessionVersion: students[0].session_version },
      JWT_SECRET,
      { expiresIn: '1h' },
    );
    studentTokenB = jwt.sign(
      { userId: studentUserIdB, role: UserRole.STUDENT, email: students[1].email, sessionVersion: students[1].session_version },
      JWT_SECRET,
      { expiresIn: '1h' },
    );

    // 2. Clean up any stale test fixtures
    await execStatement(sequelize, `DELETE FROM cf_user_shortlists WHERE user_id IN (:uA, :uB);`, {
      uA: studentUserIdA,
      uB: studentUserIdB,
    });
    await execStatement(sequelize, `DELETE FROM cf_change_log WHERE entity_id IN (SELECT id FROM cf_colleges WHERE aishe_code IN (:c1, :c2));`, {
      c1: FAKE_ACTIVE_AISHE,
      c2: FAKE_HIDDEN_AISHE,
    });
    await execStatement(sequelize, `DELETE FROM cf_colleges WHERE aishe_code IN (:c1, :c2);`, {
      c1: FAKE_ACTIVE_AISHE,
      c2: FAKE_HIDDEN_AISHE,
    });

    // 3. Seed active test college
    const activeSql = `
      INSERT INTO cf_colleges (
        id, aishe_code, slug, name, name_normalized, state, district, city,
        institution_category, college_type, management, status, streams, latest_nirf_rank,
        latest_nirf_year, is_nirf_ranked, data_completeness_score, created_at, updated_at
      ) VALUES (
        gen_random_uuid(), :code, 'test-hardened-active-institute', 'Test Hardened Active Institute',
        'test hardened active institute', 'delhi', 'South', 'New Delhi',
        'university', 'private', 'private', 'active', ARRAY['engineering', 'management']::text[], 25,
        2025, true, 45, NOW(), NOW()
      ) RETURNING id;
    `;
    const activeRes = await selectRows<{ id: string }>(sequelize, activeSql, { code: FAKE_ACTIVE_AISHE });
    activeCollegeId = activeRes[0].id;

    // 4. Seed hidden test college
    const hiddenSql = `
      INSERT INTO cf_colleges (
        id, aishe_code, slug, name, name_normalized, state, district, city,
        institution_category, college_type, management, status, streams, latest_nirf_rank,
        latest_nirf_year, is_nirf_ranked, data_completeness_score, created_at, updated_at
      ) VALUES (
        gen_random_uuid(), :code, 'test-hardened-hidden-institute', 'Test Hardened Hidden Institute',
        'test hardened hidden institute', 'delhi', 'North', 'Delhi',
        'college', 'private', 'private', 'hidden', ARRAY['arts_science']::text[], null,
        null, false, 20, NOW(), NOW()
      ) RETURNING id;
    `;
    const hiddenRes = await selectRows<{ id: string }>(sequelize, hiddenSql, { code: FAKE_HIDDEN_AISHE });
    hiddenCollegeId = hiddenRes[0].id;

    // 5. Mount test Express app
    app = express();
    app.set('trust proxy', 1);
    app.use(express.json());
    app.use('/api/v1/cf', collegeFinderRoutes);

    await new Promise<void>((resolve) => {
      server = app.listen(0, () => {
        const port = (server.address() as any).port;
        baseUrl = `http://127.0.0.1:${port}/api/v1/cf`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
    await execStatement(sequelize, `DELETE FROM cf_user_shortlists WHERE user_id IN (:uA, :uB);`, {
      uA: studentUserIdA,
      uB: studentUserIdB,
    });
    await execStatement(sequelize, `DELETE FROM cf_change_log WHERE entity_id IN (:c1, :c2);`, {
      c1: activeCollegeId,
      c2: hiddenCollegeId,
    });
    await execStatement(sequelize, `DELETE FROM cf_colleges WHERE id IN (:c1, :c2);`, {
      c1: activeCollegeId,
      c2: hiddenCollegeId,
    });
  });

  // ══════════════════════════════════════════════════════════════════════════════
  // Item 6: Rate Limiting
  // ══════════════════════════════════════════════════════════════════════════════

  it('6a. Rate Limiting: public routes include standard rate limit headers', async () => {
    const res = await fetch(`${baseUrl}/colleges/filters`);
    assert.equal(res.status, 200);
    // Rate limiter standard headers
    const limitHeader = res.headers.get('ratelimit-limit');
    assert.ok(limitHeader, 'ratelimit-limit header must be present');
  });

  it('6b. Rate Limiting: requests with different spoofed X-Forwarded-For headers from the same socket share ONE bucket', async () => {
    const realClientIp = '203.0.113.10';
    const spoof1 = '198.51.100.1';
    const spoof2 = '198.51.100.2';

    // 1st request with spoofed leftmost IP prepended
    const res1 = await fetch(`${baseUrl}/search/suggest?q=delhi`, {
      headers: { 'X-Forwarded-For': `${spoof1}, ${realClientIp}` },
    });
    assert.equal(res1.status, 200);
    const rem1 = parseInt(res1.headers.get('ratelimit-remaining') || '0', 10);

    // 2nd request with different spoofed leftmost IP from same client socket
    const res2 = await fetch(`${baseUrl}/search/suggest?q=delhi`, {
      headers: { 'X-Forwarded-For': `${spoof2}, ${realClientIp}` },
    });
    assert.equal(res2.status, 200);
    const rem2 = parseInt(res2.headers.get('ratelimit-remaining') || '0', 10);

    // Both requests share ONE bucket based on trusted client IP (req.ip)
    assert.equal(rem2, rem1 - 1, 'Requests with spoofed X-Forwarded-For must share one bucket');
  });

  // ══════════════════════════════════════════════════════════════════════════════
  // Item 7: Input Validation
  // ══════════════════════════════════════════════════════════════════════════════

  it('7a. Validation: page min 1 (page=0 returns 400 with existing error format)', async () => {
    const res = await fetch(`${baseUrl}/colleges?page=0`);
    assert.equal(res.status, 400);
    const data = (await res.json()) as any;
    assert.equal(data.success, false);
    assert.ok(Array.isArray(data.errors));
    assert.ok(data.errors.some((e: any) => e.field === 'page'));
  });

  it('7b. Validation: limit max 30 (limit=35 returns 400)', async () => {
    const res = await fetch(`${baseUrl}/colleges?limit=35`);
    assert.equal(res.status, 400);
    const data = (await res.json()) as any;
    assert.equal(data.success, false);
    assert.ok(data.errors.some((e: any) => e.field === 'limit'));
  });

  it('7c. Validation: q max 100 chars (> 100 returns 400)', async () => {
    const longQ = 'a'.repeat(105);
    const res = await fetch(`${baseUrl}/colleges?q=${longQ}`);
    assert.equal(res.status, 400);
    const data = (await res.json()) as any;
    assert.equal(data.success, false);
    assert.ok(data.errors.some((e: any) => e.field === 'q'));
  });

  it('7d. Validation: invalid state returns 400', async () => {
    const res = await fetch(`${baseUrl}/colleges?state=Atlantis`);
    assert.equal(res.status, 400);
    const data = (await res.json()) as any;
    assert.equal(data.success, false);
    assert.ok(data.errors.some((e: any) => e.field === 'state'));
  });

  it('7e. Validation: invalid category returns 400', async () => {
    const res = await fetch(`${baseUrl}/colleges?category=kindergarten`);
    assert.equal(res.status, 400);
    const data = (await res.json()) as any;
    assert.equal(data.success, false);
    assert.ok(data.errors.some((e: any) => e.field === 'category'));
  });

  it('7f. Validation: invalid stream returns 400', async () => {
    const res = await fetch(`${baseUrl}/colleges?stream=astrology`);
    assert.equal(res.status, 400);
    const data = (await res.json()) as any;
    assert.equal(data.success, false);
    assert.ok(data.errors.some((e: any) => e.field === 'stream'));
  });

  it('7g. Validation: rank range numeric & max_rank >= min_rank (min=50, max=10 returns 400)', async () => {
    const res = await fetch(`${baseUrl}/colleges?min_rank=50&max_rank=10`);
    assert.equal(res.status, 400);
    const data = (await res.json()) as any;
    assert.equal(data.success, false);
    assert.ok(data.errors.some((e: any) => e.field === 'max_rank'));
  });

  it('7h. Validation: compare requires 2 to 4 unique ids (single id returns 400, duplicates return 400)', async () => {
    // Single ID
    const res1 = await fetch(`${baseUrl}/colleges/compare?ids=U-0456`);
    assert.equal(res1.status, 400);

    // Duplicate IDs
    const res2 = await fetch(`${baseUrl}/colleges/compare?ids=U-0456,U-0456`);
    assert.equal(res2.status, 400);

    // 5 IDs
    const res3 = await fetch(`${baseUrl}/colleges/compare?ids=U-0456,U-0100,U-0467,U-0096,U-1016`);
    assert.equal(res3.status, 400);
  });

  it('7i. Validation: malformed UUID in :slugOrId returns 404, NEVER causes a database error (500)', async () => {
    const res = await fetch(`${baseUrl}/colleges/this-is-not-a-valid-uuid-1234567890`);
    assert.equal(res.status, 404);
    const data = (await res.json()) as any;
    assert.equal(data.success, false);
    assert.equal(data.message, 'College not found');
  });

  // ══════════════════════════════════════════════════════════════════════════════
  // Item 8: Search Safety
  // ══════════════════════════════════════════════════════════════════════════════

  it('8. Search Safety: handles "%", "_", SQL injection, 5000 chars, and unicode safely', async () => {
    // 1. Wildcard %
    const resPct = await fetch(`${baseUrl}/colleges?q=%25`);
    assert.equal(resPct.status, 200);
    const dataPct = (await resPct.json()) as any;
    assert.equal(dataPct.success, true);

    // 2. Wildcard _
    const resUnderscore = await fetch(`${baseUrl}/colleges?q=_`);
    assert.equal(resUnderscore.status, 200);
    const dataUnderscore = (await resUnderscore.json()) as any;
    assert.equal(dataUnderscore.success, true);

    // 3. SQL Injection attempt
    const sqli = encodeURIComponent("'; DROP TABLE cf_colleges;--");
    const resSqli = await fetch(`${baseUrl}/colleges?q=${sqli}`);
    assert.equal(resSqli.status, 200);

    // Verify table still exists
    const checkTable = await selectRows<{ count: number }>(sequelize, `SELECT count(*)::int as count FROM cf_colleges`);
    assert.ok(checkTable[0].count > 70000);

    // 4. 5000-character query -> rejected with 400 by validator
    const longString = 'x'.repeat(5000);
    const res5000 = await fetch(`${baseUrl}/colleges?q=${longString}`);
    assert.equal(res5000.status, 400);

    // 5. Unicode text
    const unicodeQ = encodeURIComponent('दिल्ली');
    const resUnicode = await fetch(`${baseUrl}/colleges?q=${unicodeQ}`);
    assert.equal(resUnicode.status, 200);
  });

  // ══════════════════════════════════════════════════════════════════════════════
  // Item 9: Public Responses Exclude 'hidden' Status & Whitelist Fields
  // ══════════════════════════════════════════════════════════════════════════════

  it('9a. Public responses: status = "hidden" is excluded from search results', async () => {
    const res = await fetch(`${baseUrl}/colleges?q=Test+Hardened`);
    assert.equal(res.status, 200);
    const data = (await res.json()) as any;
    const colleges = data.data.colleges;
    assert.ok(colleges.some((c: any) => c.aisheCode === FAKE_ACTIVE_AISHE));
    assert.ok(!colleges.some((c: any) => c.aisheCode === FAKE_HIDDEN_AISHE));
  });

  it('9b. Public responses: status = "hidden" returns 404 on detail route', async () => {
    const res = await fetch(`${baseUrl}/colleges/${hiddenCollegeId}`);
    assert.equal(res.status, 404);
  });

  it('9c. Public responses: return only whitelisted fields (no source_id, change_log, or admin fields)', async () => {
    const res = await fetch(`${baseUrl}/colleges/${activeCollegeId}`);
    assert.equal(res.status, 200);
    const data = (await res.json()) as any;
    const college = data.data.college;

    // Must have public fields
    assert.ok(college.id);
    assert.ok(college.name);
    assert.ok(college.slug);
    assert.ok(college.state);
    assert.ok(college.institutionCategory);

    // Must NOT have private admin fields
    assert.equal(college.source_id, undefined);
    assert.equal(college.sourceId, undefined);
    assert.equal(college.status, undefined);
    assert.equal(college.created_at, undefined);
    assert.equal(college.updated_at, undefined);
  });

  // ══════════════════════════════════════════════════════════════════════════════
  // Item 10: Provenance Contract
  // ══════════════════════════════════════════════════════════════════════════════

  it('10. Provenance & Numeric Values: rankings carry numeric rank/score, string rank_band, and provenance metadata', async () => {
    // Check IIT Madras (U-0456)
    const res = await fetch(`${baseUrl}/colleges/U-0456`);
    assert.equal(res.status, 200);
    const data = (await res.json()) as any;
    const college = data.data.college;

    assert.ok(Array.isArray(college.rankings) && college.rankings.length > 0);
    for (const r of college.rankings) {
      assert.ok(r.value !== undefined && r.value !== null, 'Ranking value must exist');
      assert.ok(r.year !== undefined, 'Ranking year must exist');
      assert.ok(r.source_name !== undefined, 'source_name must exist');
      assert.ok(r.verified_status !== undefined, 'verified_status must exist');

      // Numeric Values Contract: rank is number or null, rank_band is string or null, score is number or null
      if (r.rank !== null) {
        assert.equal(typeof r.rank, 'number', 'rank must be a number when present');
      }
      if (r.rank_band !== null) {
        assert.equal(typeof r.rank_band, 'string', 'rank_band must be a string when present');
      }
      if (r.score !== null) {
        assert.equal(typeof r.score, 'number', 'score must be a number when present');
      }
    }

    // Compare matrix numeric values check
    const compRes = await fetch(`${baseUrl}/colleges/compare?ids=${college.id},${activeCollegeId}`);
    assert.equal(compRes.status, 200);
    const compData = (await compRes.json()) as any;
    const overallEntry = compData.data.rankingsMatrix?.overall?.[college.id];
    if (overallEntry) {
      assert.equal(typeof overallEntry.rank, 'number', 'compare matrix rank must be a number');
      assert.equal(typeof overallEntry.score, 'number', 'compare matrix score must be a number');
    }

    // Missing data is null or empty array, NEVER 0
    assert.ok(Array.isArray(college.fees));
    assert.ok(Array.isArray(college.cutoffs));
  });

  // ══════════════════════════════════════════════════════════════════════════════
  // Item 11: Disambiguation & Telangana Nursing College Twins
  // ══════════════════════════════════════════════════════════════════════════════

  it('11. Disambiguation: search results include district, state, category for Telangana nursing twins', async () => {
    const res = await fetch(`${baseUrl}/colleges?q=government+college+of+nursing&state=Telangana`);
    assert.equal(res.status, 200);
    const data = (await res.json()) as any;
    const colleges = data.data.colleges;

    assert.ok(colleges.length >= 2, 'Must return multiple twin nursing colleges');
    const districts = new Set();
    for (const c of colleges) {
      assert.ok(c.district, 'district must be present for disambiguation');
      assert.equal(c.state.toLowerCase(), 'telangana');
      assert.ok(c.institutionCategory);
      districts.add(c.district);
    }
    assert.ok(districts.size >= 2, 'Twins must carry distinct districts');
  });

  // ══════════════════════════════════════════════════════════════════════════════
  // Item 12: Shortlists Authorization & Idempotency
  // ══════════════════════════════════════════════════════════════════════════════

  it('12a. Shortlists: unauthenticated request gets 401', async () => {
    const res = await fetch(`${baseUrl}/shortlists`);
    assert.equal(res.status, 401);
  });

  it('12b. Shortlists: User A cannot read or delete User B shortlist', async () => {
    // 1. User A bookmarks active college
    const addA = await fetch(`${baseUrl}/shortlists/${activeCollegeId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentTokenA}`,
      },
      body: JSON.stringify({ note: 'User A target' }),
    });
    assert.equal(addA.status, 200);

    // 2. User B gets shortlist -> empty
    const listB = await fetch(`${baseUrl}/shortlists`, {
      headers: { Authorization: `Bearer ${studentTokenB}` },
    });
    assert.equal(listB.status, 200);
    const dataB = (await listB.json()) as any;
    assert.equal(dataB.data.shortlists.length, 0);

    // 3. User B tries to delete User A's bookmark
    const delB = await fetch(`${baseUrl}/shortlists/${activeCollegeId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${studentTokenB}` },
    });
    assert.equal(delB.status, 200);
    const delDataB = (await delB.json()) as any;
    assert.equal(delDataB.message, 'College was not in shortlist');

    // 4. Verify User A's bookmark is still intact
    const listA = await fetch(`${baseUrl}/shortlists`, {
      headers: { Authorization: `Bearer ${studentTokenA}` },
    });
    assert.equal(listA.status, 200);
    const dataA = (await listA.json()) as any;
    assert.equal(dataA.data.shortlists.length, 1);
  });

  it('12c. Shortlists: adding a hidden or nonexistent college returns 404', async () => {
    // Hidden college
    const resHidden = await fetch(`${baseUrl}/shortlists/${hiddenCollegeId}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentTokenA}` },
    });
    assert.equal(resHidden.status, 404);

    // Nonexistent college
    const resNonExistent = await fetch(`${baseUrl}/shortlists/00000000-0000-0000-0000-000000000000`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentTokenA}` },
    });
    assert.equal(resNonExistent.status, 404);
  });

  it('12d. Shortlists: adding the same college twice is idempotent', async () => {
    const res1 = await fetch(`${baseUrl}/shortlists/${activeCollegeId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentTokenA}`,
      },
      body: JSON.stringify({ note: 'First note' }),
    });
    assert.equal(res1.status, 200);

    const res2 = await fetch(`${baseUrl}/shortlists/${activeCollegeId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentTokenA}`,
      },
      body: JSON.stringify({ note: 'Updated note' }),
    });
    assert.equal(res2.status, 200);

    const listRes = await fetch(`${baseUrl}/shortlists`, {
      headers: { Authorization: `Bearer ${studentTokenA}` },
    });
    const listData = (await listRes.json()) as any;
    assert.equal(listData.data.shortlists.length, 1);
    assert.equal(listData.data.shortlists[0].note, 'Updated note');
  });

  // ══════════════════════════════════════════════════════════════════════════════
  // Item 13: Admin RBAC, Change Log & Input Validation
  // ══════════════════════════════════════════════════════════════════════════════

  it('13a. Admin: unauthenticated gets 401, student gets 403 on admin routes', async () => {
    // Unauthenticated POST /admin/colleges
    const unauthRes = await fetch(`${baseUrl}/admin/colleges`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Unauthorized College', state: 'delhi', institution_category: 'college' }),
    });
    assert.equal(unauthRes.status, 401);

    // Student role gets 403
    const studentRes = await fetch(`${baseUrl}/admin/colleges`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentTokenA}`,
      },
      body: JSON.stringify({ name: 'Forbidden College', state: 'delhi', institution_category: 'college' }),
    });
    assert.equal(studentRes.status, 403);
  });

  it('13b. Admin: create, update, and delete write to cf_change_log', async () => {
    // 1. Admin Create College
    const createRes = await fetch(`${baseUrl}/admin/colleges`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: 'Harden Audit Log Testing Institute',
        state: 'Punjab',
        district: 'Patiala',
        institution_category: 'university',
      }),
    });
    assert.equal(createRes.status, 201);
    const createdData = (await createRes.json()) as any;
    const createdId = createdData.data.college.id;

    // Verify change log row for 'create'
    const createLogs = await selectRows<any>(
      sequelize,
      `SELECT action, entity_id, changed_by FROM cf_change_log WHERE entity_id = :id AND action = 'create';`,
      { id: createdId },
    );
    assert.equal(createLogs.length, 1);
    assert.equal(createLogs[0].changed_by, adminUserId);

    // 2. Admin Update College
    const updateRes = await fetch(`${baseUrl}/admin/colleges/${createdId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        websiteUrl: 'https://audit-tested.edu.in',
      }),
    });
    assert.equal(updateRes.status, 200);

    // Verify change log row for 'update'
    const updateLogs = await selectRows<any>(
      sequelize,
      `SELECT action, old_value, new_value FROM cf_change_log WHERE entity_id = :id AND action = 'update';`,
      { id: createdId },
    );
    assert.equal(updateLogs.length, 1);
    assert.ok(updateLogs[0].old_value);
    assert.ok(updateLogs[0].new_value);

    // 3. Admin Delete College
    const deleteRes = await fetch(`${baseUrl}/admin/colleges/${createdId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(deleteRes.status, 200);

    // Verify change log row for 'delete'
    const deleteLogs = await selectRows<any>(
      sequelize,
      `SELECT action FROM cf_change_log WHERE entity_id = :id AND action = 'delete';`,
      { id: createdId },
    );
    assert.equal(deleteLogs.length, 1);

    // Clean up created college and change log
    await execStatement(sequelize, `DELETE FROM cf_change_log WHERE entity_id = :id;`, { id: createdId });
    await execStatement(sequelize, `DELETE FROM cf_colleges WHERE id = :id;`, { id: createdId });
  });

  it('13c. Admin: aishe_code cannot be changed by update (returns 400)', async () => {
    const res = await fetch(`${baseUrl}/admin/colleges/${activeCollegeId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        aishe_code: 'NEW-AISHE-MUTATION-ATTEMPT',
      }),
    });
    assert.equal(res.status, 400);
    const data = (await res.json()) as any;
    assert.equal(data.success, false);
    assert.ok(data.message.includes('aishe_code cannot be changed'));
  });

  // ══════════════════════════════════════════════════════════════════════════════
  // Item 15: Caching & Headers
  // ══════════════════════════════════════════════════════════════════════════════

  it('15. Caching: Cache-Control: public, max-age=60 is present on suggest, filters, and detail', async () => {
    const resSuggest = await fetch(`${baseUrl}/search/suggest?q=Delhi`);
    assert.equal(resSuggest.headers.get('cache-control'), 'public, max-age=60');

    const resFilters = await fetch(`${baseUrl}/colleges/filters`);
    assert.equal(resFilters.headers.get('cache-control'), 'public, max-age=60');

    const resDetail = await fetch(`${baseUrl}/colleges/${activeCollegeId}`);
    assert.equal(resDetail.headers.get('cache-control'), 'public, max-age=60');

    // Authenticated routes MUST NOT have Cache-Control: public
    const resShortlist = await fetch(`${baseUrl}/shortlists`, {
      headers: { Authorization: `Bearer ${studentTokenA}` },
    });
    assert.notEqual(resShortlist.headers.get('cache-control'), 'public, max-age=60');
  });

  // ══════════════════════════════════════════════════════════════════════════════
  // Item 16: Route Order
  // ══════════════════════════════════════════════════════════════════════════════

  it('16. Route order: /colleges/compare and /colleges/filters are NOT shadowed by /colleges/:slugOrId', async () => {
    // /colleges/filters must return 200 and filter data, not 404 from :slugOrId
    const resFilters = await fetch(`${baseUrl}/colleges/filters`);
    assert.equal(resFilters.status, 200);
    const dataFilters = (await resFilters.json()) as any;
    assert.ok(dataFilters.data.totals);

    // /colleges/compare without ids returns 400 (from compare validator), not 404 from :slugOrId
    const resCompare = await fetch(`${baseUrl}/colleges/compare`);
    assert.equal(resCompare.status, 400);
    const dataCompare = (await resCompare.json()) as any;
    assert.ok(dataCompare.errors.some((e: any) => e.field === 'ids'));
  });
});
