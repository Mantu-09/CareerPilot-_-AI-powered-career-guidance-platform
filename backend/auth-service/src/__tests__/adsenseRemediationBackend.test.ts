process.env.NODE_ENV = 'test';
process.env.USE_SQLITE = 'false';
process.env.DB_HOST = '127.0.0.1';
process.env.DB_NAME_TEST = 'carrierpilot_offline_unit';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'remediation-test-jwt-secret-key-min-32';

import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import express, { Express } from 'express';
import jwt from 'jsonwebtoken';

import { registerSchema } from '../validators/auth.validators';
import { shapePublicJob, sanitizeExternalJobUrl } from '../utils/publicPiiSanitizer';
import teacherRoutes from '../routes/teacher.routes';
import counselorRoutes from '../routes/counselor.routes';
import profileRoutes from '../routes/profile.routes';
import { handleGoogleSignIn } from '../controllers/auth.controller';
import User from '../models/User.model';
import UserProfile from '../models/UserProfile.model';

const notesRoutes = require('../../../notes-service/src/routes/notes.routes').default ||
  require('../../../notes-service/src/routes/notes.routes');
const notesController = require('../../../notes-service/src/controllers/notes.controller');
const paymentService = require('../../../notes-service/src/services/payment.service');
const notesConfig = require('../../../notes-service/src/config/config').default ||
  require('../../../notes-service/src/config/config');
const notesModels = require('../../../notes-service/src/models');
const { storageService } = require('../../../notes-service/src/services/storage.service');

const JWT_SECRET = process.env.JWT_SECRET!;

function signToken(role: string): string {
  return jwt.sign({ userId: '00000000-0000-4000-8000-000000000001', role, email: 'test@careerpilot.software', sessionVersion: 1 }, JWT_SECRET, { expiresIn: '1h' });
}

async function startServer(app: Express) {
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const addr = server.address();
  if (!addr || typeof addr === 'string') throw new Error('Invalid address');
  return {
    baseUrl: `http://127.0.0.1:${addr.port}`,
    close: () => new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve()))),
  };
}

describe('AdSense Remediation Regression Suite (Backend)', () => {
  const servers: Array<() => Promise<void>> = [];

  afterEach(async () => {
    while (servers.length > 0) {
      const fn = servers.pop();
      if (fn) await fn();
    }
  });

  it('F-03: registerSchema requires ageConfirmed=true or over16=true and rejects false/missing', () => {
    const base = {
      firstName: 'Test',
      lastName: 'Student',
      email: 'student@example.com',
      password: 'ValidPass@2026!',
      role: 'student',
    };

    const missing = registerSchema.validate(base);
    assert.ok(missing.error, 'Missing age confirmation must fail validation');

    const falsy = registerSchema.validate({ ...base, ageConfirmed: false });
    assert.ok(falsy.error, 'ageConfirmed=false must fail validation');

    const valid = registerSchema.validate({ ...base, ageConfirmed: true });
    assert.equal(valid.error, undefined);
  });

  it('F-08: shapePublicJob sanitizes utm_source=chatgpt.com and referralCode while preserving ATS params', () => {
    const cleaned = sanitizeExternalJobUrl('https://apply.company.com/role?jobId=42&utm_source=chatgpt.com&referralCode=CP1');
    assert.equal(cleaned, 'https://apply.company.com/role?jobId=42');

    const shaped = shapePublicJob({
      id: 'job-1',
      title: 'Graduate Trainee',
      company: 'Acme',
      applyLink: 'https://apply.company.com/role?utm_source=chatgpt.com',
      contactEmail: 'hr@acme.com',
    });
    assert.equal(shaped.applyLink, 'https://apply.company.com/role');
    assert.equal(shaped.contactEmail, undefined);
  });

  it('F-04: /api/notes/debug/:noteId blocks unauthenticated callers (401) and non-admin callers (403)', async () => {
    const app = express();
    app.use('/api/notes', notesRoutes);
    const srv = await startServer(app);
    servers.push(srv.close);

    const anonRes = await fetch(`${srv.baseUrl}/api/notes/debug/2efe2db9-7e24-4e54-97b6-9220d9844fb4`);
    assert.equal(anonRes.status, 401);

    const studentRes = await fetch(`${srv.baseUrl}/api/notes/debug/2efe2db9-7e24-4e54-97b6-9220d9844fb4`, {
      headers: { Authorization: `Bearer ${signToken('student')}` },
    });
    assert.equal(studentRes.status, 403);
  });

  it('F-05: public teachers and counselors routers never throw 404 on directory root/search', async () => {
    const app = express();
    app.use('/api/v1/teachers', teacherRoutes);
    app.use('/api/v1/counselors', counselorRoutes);
    const srv = await startServer(app);
    servers.push(srv.close);

    const tRes = await fetch(`${srv.baseUrl}/api/v1/teachers`);
    assert.equal(tRes.status, 200);
    const tJson: any = await tRes.json();
    assert.equal(tJson.success, true);

    const cRes = await fetch(`${srv.baseUrl}/api/v1/counselors`);
    assert.equal(cRes.status, 200);
    const cJson: any = await cRes.json();
    assert.equal(cJson.success, true);
  });

  it('Task 6: Razorpay test-mode webhook HMAC verification validates signatures safely', () => {
    const prevSecret = notesConfig.razorpay.webhookSecret;
    notesConfig.razorpay.webhookSecret = 'rzp_test_webhook_secret_12345';
    try {
      const body = JSON.stringify({ event: 'qr_code.credited', payload: { qr_code: { entity: { id: 'qr_test_1' } } } });
      const validSig = crypto
        .createHmac('sha256', notesConfig.razorpay.webhookSecret)
        .update(body)
        .digest('hex');

      assert.equal(paymentService.verifyWebhookSignature(body, validSig), true);
      assert.equal(paymentService.verifyWebhookSignature(body, validSig.replace(/^./, validSig[0] === 'a' ? 'b' : 'a')), false);
      assert.equal(paymentService.verifyWebhookSignature(body, 'invalid'), false);
    } finally {
      notesConfig.razorpay.webhookSecret = prevSecret;
    }
  });

  it('Task 6: downloadNote enforces server-side payment entitlement (402 unpaid, 200 paid with signed URL)', async () => {
    const origFindPurchase = notesModels.NotePurchase.findOne;
    const origFindNote = notesModels.Note.findByPk;
    const origInc = notesModels.Note.increment;
    const origGetSignedUrl = storageService.getSignedUrl;

    try {
      const noteId = '2efe2db9-7e24-4e54-97b6-9220d9844fb4';
      const userObj = { userId: '00000000-0000-4000-8000-000000000001', role: 'student' };

      // Case 1: Unpaid -> 402 Payment Required
      notesModels.NotePurchase.findOne = async () => null;
      let status1 = 200;
      let body1: any = null;
      await notesController.downloadNote(
        { params: { id: noteId }, user: userObj } as any,
        { status: (c: number) => { status1 = c; return { json: (j: any) => { body1 = j; } }; } } as any
      );
      assert.equal(status1, 402);
      assert.equal(body1.success, false);

      // Case 2: Paid -> 200 Signed Download URL
      notesModels.NotePurchase.findOne = async () => ({ id: 'pur-1', paymentStatus: 'paid' });
      notesModels.Note.findByPk = async () => ({ id: noteId, title: 'DSA Notes', pdfUrl: 'notes/dsa.pdf' });
      notesModels.Note.increment = async () => {};
      storageService.getSignedUrl = async (key: string) => `https://signed.example.com/${key}?sig=test`;

      let body2: any = null;
      await notesController.downloadNote(
        { params: { id: noteId }, user: userObj } as any,
        { json: (j: any) => { body2 = j; }, status: () => ({ json: () => {} }) } as any
      );
      assert.equal(body2.success, true);
      assert.match(body2.data.downloadUrl, /^https:\/\/signed\.example\.com\/notes\/dsa\.pdf/);
    } finally {
      notesModels.NotePurchase.findOne = origFindPurchase;
      notesModels.Note.findByPk = origFindNote;
      notesModels.Note.increment = origInc;
      storageService.getSignedUrl = origGetSignedUrl;
    }
  });

  it('Task 5: googleSignIn rejects new Google user without 16+ confirmation (403 AGE_CONFIRMATION_REQUIRED) without creating DB row', async () => {
    const origFindOne = (User as any).findOne;
    const origCreate = (User as any).create;

    let createCalled = false;
    try {
      (User as any).findOne = async () => null;
      (User as any).create = async () => {
        createCalled = true;
        throw new Error('User.create must not be called without 16+ confirmation');
      };

      const deps = {
        isConfigured: () => true,
        verifyToken: async () => ({
          uid: 'fb-new-1',
          email: 'minor-test@careerpilot.software',
          name: 'Test Student',
          picture: '',
        }),
        ensureDb: async () => {},
      };

      let statusCode = 200;
      let payload: any = null;
      await handleGoogleSignIn(
        { body: { idToken: 'fake-firebase-id-token-1234567890' } } as any,
        {
          status: (code: number) => {
            statusCode = code;
            return { json: (body: any) => { payload = body; } };
          },
          json: (body: any) => { payload = body; },
        } as any,
        (() => {}) as any,
        deps
      );

      assert.equal(statusCode, 403);
      assert.equal(payload?.code, 'AGE_CONFIRMATION_REQUIRED');
      assert.equal(payload?.requiresAgeConfirmation, true);
      assert.equal(createCalled, false);
    } finally {
      (User as any).findOne = origFindOne;
      (User as any).create = origCreate;
    }
  });

  it('Task 6: Authenticated assessment-result sync rejects unauthenticated (401) and updates UserProfile for valid student token', async () => {
    const origUserFindByPk = (User as any).findByPk;
    const origProfileFindOne = (UserProfile as any).findOne;
    let updatedPayload: any = null;

    try {
      (User as any).findByPk = async () => ({
        id: '00000000-0000-4000-8000-000000000001',
        sessionVersion: 1,
      });
      (UserProfile as any).findOne = async () => ({
        userId: '00000000-0000-4000-8000-000000000001',
        profileCompletionPercentage: 75,
        update: async (u: any) => {
          updatedPayload = u;
        },
      });

      const app = express();
      app.use(express.json());
      app.use('/api/v1/profile', profileRoutes);
      const { baseUrl, close } = await startServer(app);
      servers.push(close);

      const unauth = await fetch(`${baseUrl}/api/v1/profile/assessment-result`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assessmentType: 'holland_code', results: { code: 'RIA' } }),
      });
      assert.equal(unauth.status, 401);

      const token = signToken('student');
      const authRes = await fetch(`${baseUrl}/api/v1/profile/assessment-result`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ assessmentType: 'holland_code', results: { code: 'RIA' } }),
      });
      assert.equal(authRes.status, 200);
      const json: any = await authRes.json();
      assert.equal(json.success, true);
      assert.equal(updatedPayload?.hollandCode, 'RIA');
    } finally {
      (User as any).findByPk = origUserFindByPk;
      (UserProfile as any).findOne = origProfileFindOne;
    }
  });
});
