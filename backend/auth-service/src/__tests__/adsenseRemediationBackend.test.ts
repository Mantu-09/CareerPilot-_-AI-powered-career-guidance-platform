process.env.NODE_ENV = 'test';
process.env.USE_SQLITE = 'false';
process.env.DB_HOST = '127.0.0.1';
process.env.DB_NAME_TEST = 'carrierpilot_offline_unit';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'remediation-test-jwt-secret-key-min-32';

import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import express, { Express } from 'express';
import jwt from 'jsonwebtoken';

import { registerSchema } from '../validators/auth.validators';
import { shapePublicJob, sanitizeExternalJobUrl } from '../utils/publicPiiSanitizer';
import teacherRoutes from '../routes/teacher.routes';
import counselorRoutes from '../routes/counselor.routes';

const notesRoutes = require('../../../notes-service/src/routes/notes.routes').default ||
  require('../../../notes-service/src/routes/notes.routes');

const JWT_SECRET = process.env.JWT_SECRET!;

function signToken(role: string): string {
  return jwt.sign({ userId: '00000000-0000-4000-8000-000000000001', role, email: 'test@careerpilot.software' }, JWT_SECRET, { expiresIn: '1h' });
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
});
