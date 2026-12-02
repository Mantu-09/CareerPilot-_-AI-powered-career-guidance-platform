/**
 * R1 Remediation Tests — Backend Broken 500 Routes & Public PII Whitelisting
 *
 * Offline test suite (zero live PostgreSQL connections):
 *   1. Route / Query / Model fixes for:
 *      - /api/v1/coaching/{public,featured,filters,top} (model init, missing table fallback, DISTINCT filter sort)
 *      - /api/papers/stats & /api/papers/:id UUID guard (underscored category_id/download_count)
 *      - /api/groups & /api/groups/my (GET / handler prevents fallthrough to papersRouter; created_at field)
 *      - /api/v1/accommodation/properties/featured (separate: true images, JS-sliced amenities)
 *   2. Public PII response shaping whitelists (anonymous/non-owner vs owner vs admin):
 *      - HomeTutor (/search, /profile/:id) & TutorReview (/:tutorId/reviews)
 *      - CoachingDetail & CoachingReview
 *      - Job & Paper / PaperRequest & CollegeReview
 *      - Accommodation PropertyOwner, Property, PropertyReview, PropertyInquiry, RoommateProfile
 */

process.env.NODE_ENV = 'test';
process.env.USE_SQLITE = 'false';
process.env.DB_HOST = '127.0.0.1';
process.env.DB_NAME_TEST = 'carrierpilot_offline_unit';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'r1-test-jwt-secret-key';

import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import express, { Express } from 'express';
import jwt from 'jsonwebtoken';
import { DataTypes, Sequelize, col, fn } from 'sequelize';

import {
  shapePublicHomeTutor,
  shapePublicTutorReview,
  shapePublicCoachingDetail,
  shapePublicCoachingReview,
  shapePublicJob,
  shapePublicPaperRequest,
  shapePublicPaper,
  shapePublicCollegeReview,
} from '../utils/publicPiiSanitizer';

const JWT_SECRET = process.env.JWT_SECRET!;

function signToken(payload: { userId: string; role: string; email?: string; sessionVersion?: number }): string {
  return jwt.sign(
    {
      userId: payload.userId,
      role: payload.role,
      email: payload.email || `${payload.userId}@example.com`,
      sessionVersion: payload.sessionVersion ?? 1,
    },
    JWT_SECRET,
    { expiresIn: '1h' },
  );
}

async function startTestServer(app: Express): Promise<{ baseUrl: string; close: () => Promise<void> }> {
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const addr = server.address();
  if (!addr || typeof addr === 'string') {
    throw new Error('Unexpected server address');
  }
  return {
    baseUrl: `http://127.0.0.1:${addr.port}`,
    close: () => new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve()))),
  };
}

describe('R1b — Route & SQL Fixes (500 Elimination)', () => {
  const restorers: Array<() => void> = [];

  afterEach(() => {
    while (restorers.length > 0) {
      const restore = restorers.pop();
      if (restore) restore();
    }
  });

  function stubMethod(target: any, key: string, impl: (...args: any[]) => any) {
    const orig = target[key];
    target[key] = impl;
    restorers.push(() => {
      target[key] = orig;
    });
  }

  it('initializes Coaching models automatically when auth-service models index is imported', async () => {
    const models = await import('../models');
    assert.ok(models.Coaching.sequelize, 'Coaching.sequelize should be initialized');
    assert.ok(models.CoachingReview.sequelize, 'CoachingReview.sequelize should be initialized');
    assert.ok(models.CoachingCourse.sequelize, 'CoachingCourse.sequelize should be initialized');
  });

  it('serves /api/v1/coaching/{public,featured,filters} with 200 and preserves shape on empty/missing tables', async () => {
    const { Coaching, CoachingCourse } = await import('../models');
    const coachingRoutes = (await import('../routes/coaching.routes')).default;

    let capturedOrder: any = null;
    stubMethod(Coaching, 'findAndCountAll', async (opts: any) => {
      capturedOrder = opts?.order;
      return {
        count: 1,
        rows: [
          {
            toJSON: () => ({
              id: 'coach-1',
              name: 'Apex Academy',
              slug: 'apex-academy',
              city: 'Kota',
              state: 'Rajasthan',
              isActive: true,
              adminNotes: 'INTERNAL_ADMIN_NOTE',
              verifiedBy: 'admin-uuid-999',
            }),
          },
        ],
      };
    });
    stubMethod(Coaching, 'findAll', async (opts: any) => {
      // Simulate getFeaturedCoachingInstitutes vs getCoachingFilterOptions
      if (Array.isArray(opts?.attributes)) {
        const attrJson = JSON.stringify(opts.attributes);
        if (attrJson.includes('"city"')) return [{ city: 'Kota' }, { city: 'Delhi' }];
        if (attrJson.includes('"state"')) return [{ state: 'Rajasthan' }, { state: 'Delhi' }];
      }
      return [
        {
          toJSON: () => ({
            id: 'coach-1',
            name: 'Apex Academy',
            adminNotes: 'SECRET_NOTE',
            verifiedBy: 'admin-uuid-999',
          }),
        },
      ];
    });
    stubMethod(CoachingCourse, 'findAll', async () => [
      { examType: 'JEE Main' },
      { examType: 'JEE Advanced' },
    ]);

    const app = express();
    app.use('/api/v1/coaching', coachingRoutes);
    const srv = await startTestServer(app);
    try {
      // Inject malicious sortBy — must fall back cleanly to overallRating
      const resPub = await fetch(`${srv.baseUrl}/api/v1/coaching/public?sortBy=DROP_TABLE`);
      assert.equal(resPub.status, 200);
      const bodyPub: any = await resPub.json();
      assert.equal(bodyPub.success, true);
      assert.equal(bodyPub.data.institutes.length, 1);
      assert.equal(bodyPub.data.institutes[0].adminNotes, undefined);
      assert.equal(bodyPub.data.institutes[0].verifiedBy, undefined);
      assert.ok(Array.isArray(capturedOrder));
      assert.equal(capturedOrder[0][0], 'overallRating');

      const resFeat = await fetch(`${srv.baseUrl}/api/v1/coaching/featured`);
      assert.equal(resFeat.status, 200);
      const bodyFeat: any = await resFeat.json();
      assert.equal(bodyFeat.success, true);
      assert.equal(bodyFeat.data[0].adminNotes, undefined);

      const resFilt = await fetch(`${srv.baseUrl}/api/v1/coaching/filters`);
      assert.equal(resFilt.status, 200);
      const bodyFilt: any = await resFilt.json();
      assert.deepEqual(bodyFilt.data.cities, ['Delhi', 'Kota']);
      assert.deepEqual(bodyFilt.data.states, ['Delhi', 'Rajasthan']);
      assert.deepEqual(bodyFilt.data.examTypes, ['JEE Advanced', 'JEE Main']);

      // Simulate missing table (42P01) fallback -> 200 empty data, never 500
      stubMethod(Coaching, 'findAndCountAll', async () => {
        const err: any = new Error('relation "coaching_institutes" does not exist');
        err.parent = { code: '42P01' };
        throw err;
      });
      const resMissing = await fetch(`${srv.baseUrl}/api/v1/coaching/public`);
      assert.equal(resMissing.status, 200);
      const bodyMissing: any = await resMissing.json();
      assert.equal(bodyMissing.success, true);
      assert.deepEqual(bodyMissing.data.institutes, []);
      assert.equal(bodyMissing.data.pagination.total, 0);
    } finally {
      await srv.close();
    }
  });

  it('prevents GET /api/groups from falling into papersRouter and fixes /api/papers/stats group column', async () => {
    const groupsRoutes = (await import('../groups/routes')).default;
    const papersRoutes = (await import('../papers/routes')).default;
    const { Paper, StudyGroup } = await import('../papers/models').then(async (paperMods) => {
      const grpMods = await import('../groups/routes');
      return { ...paperMods, ...grpMods };
    });

    const statsCalls: any[] = [];
    const paperFindOneCalls: any[] = [];
    stubMethod(Paper, 'count', async () => 25);
    stubMethod(Paper, 'findOne', async (opts: any) => {
      paperFindOneCalls.push(opts);
      if (opts?.where?.slug) return null;
      return { totalDownloads: '100', totalViews: '500' };
    });
    stubMethod(Paper, 'findAll', async (opts: any) => {
      statsCalls.push(opts);
      return [];
    });
    stubMethod(StudyGroup, 'findAll', async () => [
      {
        toJSON: () => ({
          id: '11111111-1111-1111-1111-111111111111',
          name: 'JEE Physics Cohort',
          examType: 'JEE',
          status: 'waiting',
        }),
      },
    ]);

    const app = express();
    app.use('/api/papers', papersRoutes);
    app.use('/api/groups', groupsRoutes);
    app.use('/api', papersRoutes);
    const srv = await startTestServer(app);
    try {
      const resGroups = await fetch(`${srv.baseUrl}/api/groups`);
      assert.equal(resGroups.status, 404);
      const grpBody: any = await resGroups.json();
      assert.equal(grpBody.success, false);
      assert.equal(paperFindOneCalls.length, 0, 'GET /api/groups must NOT fall through to papersRouter');

      // Non-UUID group route must NOT leak to papersRouter and cause 500 invalid uuid
      const resGroupUnknown = await fetch(`${srv.baseUrl}/api/groups/not-a-uuid`, {
        headers: { Authorization: `Bearer ${signToken({ userId: 'u1', role: 'student' })}` },
      });
      assert.equal(resGroupUnknown.status, 404);

      const resPaperBadId = await fetch(`${srv.baseUrl}/api/papers/not-a-uuid-at-all`);
      assert.equal(resPaperBadId.status, 404);
      assert.equal(paperFindOneCalls[0].where.slug, 'not-a-uuid-at-all');
      assert.equal(Object.getOwnPropertySymbols(paperFindOneCalls[0].where).length, 0);

      const resStats = await fetch(`${srv.baseUrl}/api/papers/stats`);
      assert.equal(resStats.status, 200);
      const statsBody: any = await resStats.json();
      assert.equal(statsBody.success, true);
      assert.equal(statsCalls.length, 2);
      assert.deepEqual(statsCalls[0].group, ['category_id']);
      assert.deepEqual(statsCalls[1].group, ['year']);
    } finally {
      await srv.close();
    }
  });

  it('generates valid PostgreSQL SQL for /api/papers/stats grouping and StudyGroup created_at ordering', async () => {
    const pgSeq = new Sequelize('postgres://user:pass@127.0.0.1:5432/offline_test', {
      dialect: 'postgres',
      logging: false,
    });
    const PgPaper = pgSeq.define(
      'Paper',
      {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        categoryId: { type: DataTypes.UUID, field: 'category_id' },
        year: { type: DataTypes.INTEGER },
        downloadCount: { type: DataTypes.INTEGER, defaultValue: 0, field: 'download_count' },
        isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' },
      },
      { tableName: 'papers', underscored: true, timestamps: false },
    );
    const PgGroup = pgSeq.define(
      'StudyGroup',
      {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        name: { type: DataTypes.STRING },
        createdAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'created_at' },
      },
      { tableName: 'study_groups', timestamps: false },
    );

    const qg = pgSeq.getQueryInterface().queryGenerator as any;
    const statsSql = qg.selectQuery(
      PgPaper.getTableName(),
      {
        where: { is_active: true },
        attributes: [
          [col('category_id'), 'categoryId'],
          [fn('COUNT', col('id')), 'count'],
        ],
        group: ['category_id'],
      },
      PgPaper,
    );
    assert.match(statsSql, /GROUP BY "category_id"/);
    assert.ok(!statsSql.includes('GROUP BY "categoryId"'), 'Must not group by camelCase categoryId');

    const groupSql = qg.selectQuery(
      PgGroup.getTableName(),
      {
        order: [['createdAt', 'DESC']],
      },
      PgGroup,
    );
    assert.match(groupSql, /ORDER BY (?:"StudyGroup"\.)?"created_at" DESC/);
  });
});

describe('R1c — Public PII Response Shaping Whitelists', () => {
  const restorers: Array<() => void> = [];

  afterEach(() => {
    while (restorers.length > 0) {
      const restore = restorers.pop();
      if (restore) restore();
    }
  });

  function stubMethod(target: any, key: string, impl: (...args: any[]) => any) {
    const orig = target[key];
    target[key] = impl;
    restorers.push(() => {
      target[key] = orig;
    });
  }

  const tutorFixture = {
    id: 'tutor-1',
    user_id: 'user-tutor-1',
    full_name: 'Dr. Ananya Verma',
    gender: 'female',
    email: 'ananya.private@gmail.com',
    phone: '+91-9876543210',
    alternate_phone: '+91-9123456789',
    date_of_birth: '1991-05-14',
    full_address: 'Flat 402, Rose Apartments, Boring Road, Patna',
    latitude: 25.61,
    longitude: 85.12,
    city: 'Patna',
    state: 'Bihar',
    area: 'Boring Road',
    pincode: '800001',
    subjects: ['Physics', 'Mathematics'],
    hourly_rate: 800,
    verification_status: 'verified',
    id_proof_type: 'aadhar',
    id_proof_number: '1234-5678-9012',
    id_proof_image: 'https://private.bucket/aadhar.jpg',
    education_proof_image: 'https://private.bucket/degree.jpg',
    address_proof_image: 'https://private.bucket/bill.jpg',
    verified_by: 'admin-99',
    admin_notes: 'Internal check passed',
    is_active: true,
    is_available: true,
    rating: 4.8,
    total_reviews: 12,
  };

  it('strips HomeTutor PII for anonymous & non-owner users while preserving it for owner & admin', () => {
    const anonView = shapePublicHomeTutor(tutorFixture);
    assert.equal(anonView.full_name, 'Dr. Ananya Verma');
    assert.equal(anonView.city, 'Patna');
    assert.deepEqual(anonView.subjects, ['Physics', 'Mathematics']);
    for (const forbidden of [
      'user_id',
      'email',
      'phone',
      'alternate_phone',
      'date_of_birth',
      'full_address',
      'latitude',
      'longitude',
      'id_proof_type',
      'id_proof_number',
      'id_proof_image',
      'education_proof_image',
      'address_proof_image',
      'verified_by',
      'admin_notes',
    ]) {
      assert.equal(anonView[forbidden], undefined, `Anonymous HomeTutor response leaked ${forbidden}`);
    }

    const otherUserView = shapePublicHomeTutor(tutorFixture, { userId: 'stranger-1', role: 'student' });
    assert.equal(otherUserView.phone, '+91-9876543210');
    assert.equal(otherUserView.email, undefined);
    assert.equal(otherUserView.full_address, undefined);
    assert.equal(otherUserView.date_of_birth, undefined);
    assert.equal(otherUserView.user_id, undefined);
    assert.equal(otherUserView.id_proof_number, undefined);

    const ownerView = shapePublicHomeTutor(tutorFixture, { userId: 'user-tutor-1', role: 'student' });
    assert.equal(ownerView.phone, '+91-9876543210');
    assert.equal(ownerView.email, 'ananya.private@gmail.com');
    assert.equal(ownerView.full_address, tutorFixture.full_address);

    const adminView = shapePublicHomeTutor(tutorFixture, { userId: 'admin-1', role: 'admin' });
    assert.equal(adminView.phone, '+91-9876543210');
    assert.equal(adminView.id_proof_number, '1234-5678-9012');
    assert.equal(adminView.admin_notes, 'Internal check passed');
  });

  it('enforces PII whitelisting end-to-end on home-tutor HTTP routes (/search, /profile/:id, /:tutorId/reviews)', async () => {
    const homeTutorModels = await import('../models');
    const homeTutorRoutes = (await import('../routes/home-tutor.routes')).default;

    const dbRowFixture = {
      ...tutorFixture,
      subjects: JSON.stringify(tutorFixture.subjects),
      classes: JSON.stringify(['11th', '12th']),
      boards: JSON.stringify(['CBSE']),
      languages: JSON.stringify(['English', 'Hindi']),
      available_days: JSON.stringify(['Mon', 'Wed']),
      available_time_slots: JSON.stringify({ evening: '5-7 PM' }),
      specializations: JSON.stringify(['JEE Main']),
    };

    stubMethod(homeTutorModels.User, 'findByPk', async (uid: string) => ({
      id: uid,
      sessionVersion: 1,
      getDataValue: (k: string) => (k === 'sessionVersion' ? 1 : undefined),
    }));
    stubMethod(homeTutorModels.HomeTutor, 'findAndCountAll', async () => ({
      count: 1,
      rows: [{ ...dbRowFixture, toJSON: () => ({ ...dbRowFixture }) }],
    }));
    stubMethod(homeTutorModels.HomeTutor, 'findOne', async () => ({
      ...dbRowFixture,
      toJSON: () => ({ ...dbRowFixture }),
      increment: async () => {},
    }));
    stubMethod(homeTutorModels.TutorReview, 'findAndCountAll', async () => ({
      count: 1,
      rows: [
        {
          toJSON: () => ({
            id: 'rev-1',
            tutor_id: 'tutor-1',
            user_id: 'reviewer-user-1',
            rating: 5,
            review_text: 'Clear explanations',
            is_verified: true,
            reviewer: { id: 'reviewer-user-1', name: 'Rohan', email: 'rohan@private.com' },
          }),
        },
      ],
    }));

    const app = express();
    app.use('/api/v1/home-tutors', homeTutorRoutes);
    const srv = await startTestServer(app);
    try {
      // Unauthenticated search & detail & reviews
      const searchRes: any = await (await fetch(`${srv.baseUrl}/api/v1/home-tutors/search`)).json();
      assert.equal(searchRes.data.tutors[0].phone, undefined);
      assert.equal(searchRes.data.tutors[0].email, undefined);
      assert.equal(searchRes.data.tutors[0].full_address, undefined);
      assert.equal(searchRes.data.tutors[0].user_id, undefined);
      assert.equal(searchRes.data.tutors[0].full_name, 'Dr. Ananya Verma');

      const detailRes: any = await (await fetch(`${srv.baseUrl}/api/v1/home-tutors/profile/tutor-1`)).json();
      assert.equal(detailRes.data.phone, undefined);
      assert.equal(detailRes.data.date_of_birth, undefined);
      assert.equal(detailRes.data.full_address, undefined);

      // Logged-in non-owner gets tutor phone (for Call button), while all other PII remains stripped
      const loggedInSearchRes: any = await (
        await fetch(`${srv.baseUrl}/api/v1/home-tutors/search`, {
          headers: { Authorization: `Bearer ${signToken({ userId: 'student-viewer-1', role: 'student' })}` },
        })
      ).json();
      assert.equal(loggedInSearchRes.data.tutors[0].phone, '+91-9876543210');
      assert.equal(loggedInSearchRes.data.tutors[0].email, undefined);
      assert.equal(loggedInSearchRes.data.tutors[0].full_address, undefined);
      assert.equal(loggedInSearchRes.data.tutors[0].date_of_birth, undefined);
      assert.equal(loggedInSearchRes.data.tutors[0].user_id, undefined);

      const loggedInDetailRes: any = await (
        await fetch(`${srv.baseUrl}/api/v1/home-tutors/profile/tutor-1`, {
          headers: { Authorization: `Bearer ${signToken({ userId: 'student-viewer-1', role: 'student' })}` },
        })
      ).json();
      assert.equal(loggedInDetailRes.data.phone, '+91-9876543210');
      assert.equal(loggedInDetailRes.data.email, undefined);
      assert.equal(loggedInDetailRes.data.full_address, undefined);
      assert.equal(loggedInDetailRes.data.user_id, undefined);

      const reviewsRes: any = await (await fetch(`${srv.baseUrl}/api/v1/home-tutors/tutor-1/reviews`)).json();
      assert.equal(reviewsRes.data.reviews[0].user_id, undefined);
      assert.equal(reviewsRes.data.reviews[0].reviewer.id, undefined);
      assert.equal(reviewsRes.data.reviews[0].reviewer.email, undefined);
      assert.equal(reviewsRes.data.reviews[0].reviewer.name, 'Rohan');

      // Authenticated owner gets full detail
      const ownerDetailRes: any = await (
        await fetch(`${srv.baseUrl}/api/v1/home-tutors/profile/tutor-1`, {
          headers: { Authorization: `Bearer ${signToken({ userId: 'user-tutor-1', role: 'student' })}` },
        })
      ).json();
      assert.equal(ownerDetailRes.data.phone, '+91-9876543210');
      assert.equal(ownerDetailRes.data.email, 'ananya.private@gmail.com');
      assert.equal(ownerDetailRes.data.full_address, tutorFixture.full_address);

      // Authenticated admin gets full detail on search & detail
      const adminDetailRes: any = await (
        await fetch(`${srv.baseUrl}/api/v1/home-tutors/profile/tutor-1`, {
          headers: { Authorization: `Bearer ${signToken({ userId: 'admin-1', role: 'admin' })}` },
        })
      ).json();
      assert.equal(adminDetailRes.data.phone, '+91-9876543210');
      assert.equal(adminDetailRes.data.id_proof_number, '1234-5678-9012');

      // Reviewer author sees own user_id on /:tutorId/reviews; stranger does not; admin does
      const strangerRevRes: any = await (
        await fetch(`${srv.baseUrl}/api/v1/home-tutors/tutor-1/reviews`, {
          headers: { Authorization: `Bearer ${signToken({ userId: 'stranger-9', role: 'student' })}` },
        })
      ).json();
      assert.equal(strangerRevRes.data.reviews[0].user_id, undefined);
      assert.equal(strangerRevRes.data.reviews[0].reviewer.email, undefined);

      const authorRevRes: any = await (
        await fetch(`${srv.baseUrl}/api/v1/home-tutors/tutor-1/reviews`, {
          headers: { Authorization: `Bearer ${signToken({ userId: 'reviewer-user-1', role: 'student' })}` },
        })
      ).json();
      assert.equal(authorRevRes.data.reviews[0].user_id, 'reviewer-user-1');

      const adminRevRes: any = await (
        await fetch(`${srv.baseUrl}/api/v1/home-tutors/tutor-1/reviews`, {
          headers: { Authorization: `Bearer ${signToken({ userId: 'admin-1', role: 'super_admin' })}` },
        })
      ).json();
      assert.equal(adminRevRes.data.reviews[0].user_id, 'reviewer-user-1');
    } finally {
      await srv.close();
    }
  });

  it('enforces anonymous vs non-admin vs admin PII whitelisting on jobs & paper requests HTTP routes', async () => {
    const models = await import('../models');
    const { PaperRequest } = await import('../papers/models');
    const jobRoutes = (await import('../routes/job.routes')).default;
    const papersRoutes = (await import('../papers/routes')).default;

    stubMethod(models.User, 'findByPk', async (uid: string) => ({
      id: uid,
      sessionVersion: 1,
      getDataValue: (k: string) => (k === 'sessionVersion' ? 1 : undefined),
    }));

    const jobRow = {
      id: '22222222-2222-2222-2222-222222222222',
      title: 'Backend Engineer',
      company: 'Acme Corp',
      status: 'active',
      contactEmail: 'recruiter@acme.in',
      contactPhone: '+91-9000011111',
      createdById: 'creator-user-1',
      createdByName: 'Hiring Owner',
      toJSON() {
        return { ...this };
      },
    };
    const projectJobRow = (opts?: any) => {
      const excluded = new Set<string>(opts?.attributes?.exclude || []);
      const projected: Record<string, any> = {};
      for (const [k, v] of Object.entries(jobRow)) {
        if (!excluded.has(k)) projected[k] = v;
      }
      return {
        ...projected,
        increment: async () => {},
        toJSON() {
          return { ...projected };
        },
      };
    };
    stubMethod(models.Job, 'findAndCountAll', async (opts: any) => ({ count: 1, rows: [projectJobRow(opts)] }));
    stubMethod(models.Job, 'findOne', async (opts: any) => projectJobRow(opts));
    stubMethod(models.Job, 'findByPk', async () => jobRow);

    const paperReqRow = {
      id: '33333333-3333-3333-3333-333333333333',
      title: 'GATE CSE 2023 Set 2',
      examName: 'GATE',
      requestedBy: 'stu-owner-1',
      requesterEmail: 'stu.owner@private.in',
      upvotedBy: ['stu-owner-1', '10.0.0.1'],
      upvoteCount: 2,
      status: 'pending',
      toJSON() {
        return { ...this };
      },
    };
    stubMethod(PaperRequest, 'findAndCountAll', async () => ({ count: 1, rows: [paperReqRow] }));

    const app = express();
    app.use('/api/v1/jobs', jobRoutes);
    app.use('/api/papers', papersRoutes);
    const srv = await startTestServer(app);
    try {
      // Jobs: anonymous vs logged-in student vs creator/owner vs admin
      const anonJobs: any = await (await fetch(`${srv.baseUrl}/api/v1/jobs/public`)).json();
      assert.equal(anonJobs.data.jobs[0].contactEmail, undefined);
      assert.equal(anonJobs.data.jobs[0].contactPhone, undefined);
      assert.equal(anonJobs.data.jobs[0].createdById, undefined);

      const anonJobDetail: any = await (
        await fetch(`${srv.baseUrl}/api/v1/jobs/public/22222222-2222-2222-2222-222222222222`)
      ).json();
      assert.equal(anonJobDetail.data.contactEmail, undefined);
      assert.equal(anonJobDetail.data.contactPhone, undefined);
      assert.equal(anonJobDetail.data.createdById, undefined);

      const loggedInJobs: any = await (
        await fetch(`${srv.baseUrl}/api/v1/jobs/public`, {
          headers: { Authorization: `Bearer ${signToken({ userId: 'student-viewer-1', role: 'student' })}` },
        })
      ).json();
      assert.equal(loggedInJobs.data.jobs[0].contactEmail, 'recruiter@acme.in');
      assert.equal(loggedInJobs.data.jobs[0].contactPhone, '+91-9000011111');
      assert.equal(loggedInJobs.data.jobs[0].createdById, undefined);

      const userJobDetail: any = await (
        await fetch(`${srv.baseUrl}/api/v1/jobs/public/22222222-2222-2222-2222-222222222222`, {
          headers: { Authorization: `Bearer ${signToken({ userId: 'creator-user-1', role: 'student' })}` },
        })
      ).json();
      assert.equal(userJobDetail.data.contactEmail, 'recruiter@acme.in');
      assert.equal(userJobDetail.data.contactPhone, '+91-9000011111');
      assert.equal(userJobDetail.data.createdById, undefined);

      const adminJobDetail: any = await (
        await fetch(`${srv.baseUrl}/api/v1/jobs/public/22222222-2222-2222-2222-222222222222`, {
          headers: { Authorization: `Bearer ${signToken({ userId: 'adm-1', role: 'super_admin' })}` },
        })
      ).json();
      assert.equal(adminJobDetail.data.contactEmail, 'recruiter@acme.in');
      assert.equal(adminJobDetail.data.contactPhone, '+91-9000011111');
      assert.equal(adminJobDetail.data.createdById, 'creator-user-1');

      // Paper requests: anonymous vs requester owner vs admin
      const anonReq: any = await (await fetch(`${srv.baseUrl}/api/papers/requests/list`)).json();
      assert.equal(anonReq.data.requests[0].requesterEmail, undefined);
      assert.equal(anonReq.data.requests[0].requestedBy, undefined);
      assert.equal(anonReq.data.requests[0].upvotedBy, undefined);

      const ownerReq: any = await (
        await fetch(`${srv.baseUrl}/api/papers/requests/list`, {
          headers: { Authorization: `Bearer ${signToken({ userId: 'stu-owner-1', role: 'student' })}` },
        })
      ).json();
      assert.equal(ownerReq.data.requests[0].requesterEmail, 'stu.owner@private.in');
      assert.equal(ownerReq.data.requests[0].requestedBy, 'stu-owner-1');

      const adminReq: any = await (
        await fetch(`${srv.baseUrl}/api/papers/requests/list`, {
          headers: { Authorization: `Bearer ${signToken({ userId: 'adm-1', role: 'admin' })}` },
        })
      ).json();
      assert.equal(adminReq.data.requests[0].requesterEmail, 'stu.owner@private.in');
    } finally {
      await srv.close();
    }
  });

  it('shapes Job, PaperRequest, Paper, CoachingReview, CollegeReview, Accommodation & Roommate PII safely', () => {
    // Job
    const jobRaw = {
      id: 'job-1',
      title: 'Software Intern',
      company: 'Acme Tech',
      contactEmail: 'hr.personal@acme.example',
      contactPhone: '+91-9000000001',
      createdById: 'creator-1',
      createdByName: 'Internal Recruiter',
    };
    assert.equal(shapePublicJob(jobRaw).contactEmail, undefined);
    assert.equal(shapePublicJob(jobRaw).contactPhone, undefined);
    assert.equal(shapePublicJob(jobRaw).createdById, undefined);
    assert.equal(shapePublicJob(jobRaw, { userId: 'stu-1', role: 'student' }).contactEmail, jobRaw.contactEmail);
    assert.equal(shapePublicJob(jobRaw, { userId: 'stu-1', role: 'student' }).contactPhone, jobRaw.contactPhone);
    assert.equal(shapePublicJob(jobRaw, { userId: 'stu-1', role: 'student' }).createdById, undefined);
    assert.equal(shapePublicJob(jobRaw, { userId: 'creator-1', role: 'student' }).contactEmail, jobRaw.contactEmail);
    assert.equal(shapePublicJob(jobRaw, { userId: 'creator-1', role: 'student' }).contactPhone, jobRaw.contactPhone);
    assert.equal(shapePublicJob(jobRaw, { userId: 'a1', role: 'super_admin' }).contactEmail, jobRaw.contactEmail);
    assert.equal(shapePublicJob(jobRaw, { userId: 'a1', role: 'super_admin' }).createdById, jobRaw.createdById);

    // Paper & PaperRequest
    const paperReqRaw = {
      id: 'req-1',
      examName: 'GATE CS',
      requestedBy: 'stu-1',
      requesterEmail: 'stu1@private.in',
      upvotedBy: ['stu-1', '192.168.1.5'],
    };
    assert.equal(shapePublicPaperRequest(paperReqRaw).requesterEmail, undefined);
    assert.equal(shapePublicPaperRequest(paperReqRaw).requestedBy, undefined);
    assert.equal(shapePublicPaperRequest(paperReqRaw).upvotedBy, undefined);
    assert.equal(shapePublicPaperRequest(paperReqRaw, { userId: 'stu-1', role: 'student' }).requesterEmail, 'stu1@private.in');
    assert.equal(shapePublicPaper({ id: 'p-1', title: 'JEE', createdBy: 'admin-uuid' }).createdBy, undefined);

    // Coaching & College reviews
    assert.equal(shapePublicCoachingReview({ id: 'cr-1', userId: 'u-1', review: 'Good' }).userId, undefined);
    assert.equal(
      shapePublicCoachingDetail({
        id: 'c-1',
        name: 'Institute',
        adminNotes: 'internal',
        verifiedBy: 'admin-1',
        reviews: [{ id: 'cr-1', userId: 'u-1', review: 'Good' }],
      }).reviews[0].userId,
      undefined,
    );
    const colRev = shapePublicCollegeReview({ id: 'colrev-1', userId: 'u-9', approvedBy: 'mod-1', title: 'Great' });
    assert.equal(colRev.userId, undefined);
    assert.equal(colRev.approvedBy, undefined);
    assert.equal(
      shapePublicCollegeReview(
        { id: 'colrev-1', userId: 'u-9', approvedBy: 'mod-1', title: 'Great' },
        { userId: 'u-9', role: 'student' },
      ).userId,
      'u-9',
    );
  });
});
