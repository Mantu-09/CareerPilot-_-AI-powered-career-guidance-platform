/**
 * R1b & R1c Tests for accommodation-service:
 *   - GET /api/v1/accommodation/properties/featured (separate images, JS-sliced amenities, zero belongsToMany limit crash)
 *   - Public PII response shaping whitelists (PropertyOwner, Property, PropertyReview, PropertyInquiry, RoommateDiscover)
 */

process.env.NODE_ENV = 'test';
process.env.USE_SQLITE = 'false';
process.env.DB_HOST = '127.0.0.1';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'r1-test-jwt-secret-key';

import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import express, { Express } from 'express';
import jwt from 'jsonwebtoken';

import {
  shapePublicPropertyOwner,
  shapePublicProperty,
  shapePublicPropertyReview,
  shapePublicOwnerInquiry,
  shapePublicRoommateDiscoverProfile,
} from '../utils/publicPiiSanitizer';
import * as accModels from '../models';
import * as propController from '../controllers/property.controller';
import ownerRoutes from '../routes/owner.routes';
import interactionRoutes from '../routes/interaction.routes';
import propertyRoutes from '../routes/property.routes';

const JWT_SECRET = process.env.JWT_SECRET!;

function signToken(payload: { userId: string; role: string; email?: string }): string {
  return jwt.sign(
    {
      userId: payload.userId,
      role: payload.role,
      email: payload.email || `${payload.userId}@example.com`,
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

describe('R1b & R1c — Accommodation Featured Query & Public PII Whitelisting', () => {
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

  const ownerRaw = {
    id: 'own-1',
    user_id: 'usr-own-1',
    owner_name: 'Meena Hostel',
    owner_type: 'individual',
    company_name: 'Meena Homes',
    email: 'meena@private.in',
    phone: '+91-9988776655',
    alternate_phone: '+91-9988776654',
    whatsapp_number: '+91-9988776655',
    address: 'House 12, Private Lane',
    city: 'Delhi',
    state: 'Delhi',
    pincode: '110007',
    aadhar_number: '111122223333',
    pan_number: 'ABCDE1234F',
    gst_number: '22ABCDE1234F1Z5',
    bank_account_number: '001122334455',
    ifsc_code: 'HDFC0000123',
    upi_id: 'meena@okhdfc',
    is_verified: true,
    rating: 4.5,
    total_reviews: 10,
    response_rate: 98,
    response_time_hours: 2,
    profile_image: null,
    bio: 'Clean student hostel',
    languages: ['Hindi', 'English'],
  };

  it('serves /properties/featured using separate images and JS-sliced amenities while stripping owner PII', async () => {
    let capturedOpts: any = null;
    stubMethod(accModels.Property, 'findAll', async (opts: any) => {
      capturedOpts = opts;
      return [
        {
          toJSON: () => ({
            id: 'prop-1',
            owner_id: 'own-1',
            property_name: 'Student Haven',
            city: 'Delhi',
            owner: ownerRaw,
            amenities: [
              { id: '1', name: 'wifi' },
              { id: '2', name: 'ac' },
              { id: '3', name: 'laundry' },
              { id: '4', name: 'meals' },
              { id: '5', name: 'gym' },
              { id: '6', name: 'parking' },
            ],
          }),
        },
      ];
    });

    const app = express();
    app.get('/api/v1/accommodation/properties/featured', propController.getFeaturedProperties);
    const srv = await startTestServer(app);
    try {
      const res = await fetch(`${srv.baseUrl}/api/v1/accommodation/properties/featured`);
      assert.equal(res.status, 200);
      const body: any = await res.json();
      assert.equal(body.success, true);
      assert.equal(body.data.length, 1);
      assert.equal(body.data[0].amenities.length, 5);
      const imgInclude = capturedOpts.include.find((i: any) => i.as === 'images');
      const amenityInclude = capturedOpts.include.find((i: any) => i.as === 'amenities');
      assert.equal(imgInclude.separate, true);
      assert.equal(amenityInclude.limit, undefined);
      assert.equal(body.data[0].owner_id, undefined);
      assert.equal(body.data[0].owner.phone, undefined);
      assert.equal(body.data[0].owner.email, undefined);
      assert.equal(body.data[0].owner.user_id, undefined);
      assert.equal(body.data[0].owner.owner_name, 'Meena Hostel');
    } finally {
      await srv.close();
    }
  });

  it('strips owner/inquiry/review PII for public GET /owners/:id and /inquiries/owner/:ownerId and retains for owner', async () => {
    stubMethod(accModels.PropertyOwner, 'findByPk', async () => ({
      ...ownerRaw,
      toJSON: () => ({
        ...ownerRaw,
        properties: [{ id: 'p-1', owner_id: 'own-1', property_name: 'Student Haven' }],
      }),
    }));
    stubMethod(accModels.Property, 'findAll', async () => [{ id: 'p-1' }]);
    stubMethod(accModels.PropertyInquiry, 'findAndCountAll', async () => ({
      count: 1,
      rows: [
        {
          toJSON: () => ({
            id: 'inq-1',
            property_id: 'p-1',
            student_id: 'stu-3',
            guest_name: 'Priya',
            guest_email: 'priya@mail.com',
            guest_phone: '9999999999',
            status: 'pending',
          }),
        },
      ],
    }));

    const app = express();
    app.use('/owners', ownerRoutes);
    app.use('/', interactionRoutes);
    const srv = await startTestServer(app);
    try {
      const anonOwner: any = await (await fetch(`${srv.baseUrl}/owners/own-1`)).json();
      assert.equal(anonOwner.data.owner_name, 'Meena Hostel');
      for (const secret of ['user_id', 'email', 'phone', 'alternate_phone', 'whatsapp_number', 'address', 'pincode', 'aadhar_number', 'pan_number']) {
        assert.equal(anonOwner.data[secret], undefined, `Owner leaked ${secret}`);
      }
      assert.equal(anonOwner.data.properties[0].owner_id, undefined);

      const authOwner: any = await (
        await fetch(`${srv.baseUrl}/owners/own-1`, {
          headers: { Authorization: `Bearer ${signToken({ userId: 'usr-own-1', role: 'owner' })}` },
        })
      ).json();
      assert.equal(authOwner.data.phone, '+91-9988776655');
      assert.equal(authOwner.data.email, 'meena@private.in');

      const anonInq: any = await (await fetch(`${srv.baseUrl}/inquiries/owner/own-1`)).json();
      assert.equal(anonInq.data.inquiries[0].guest_email, undefined);
      assert.equal(anonInq.data.inquiries[0].guest_phone, undefined);
      assert.equal(anonInq.data.inquiries[0].guest_name, undefined);
      assert.equal(anonInq.data.inquiries[0].student_id, undefined);

      const ownerInq: any = await (
        await fetch(`${srv.baseUrl}/inquiries/owner/own-1`, {
          headers: { Authorization: `Bearer ${signToken({ userId: 'usr-own-1', role: 'owner' })}` },
        })
      ).json();
      assert.equal(ownerInq.data.inquiries[0].guest_email, 'priya@mail.com');

      const adminOwner: any = await (
        await fetch(`${srv.baseUrl}/owners/own-1`, {
          headers: { Authorization: `Bearer ${signToken({ userId: 'adm-1', role: 'admin' })}` },
        })
      ).json();
      assert.equal(adminOwner.data.aadhar_number, ownerRaw.aadhar_number);

      const adminInq: any = await (
        await fetch(`${srv.baseUrl}/inquiries/owner/own-1`, {
          headers: { Authorization: `Bearer ${signToken({ userId: 'adm-1', role: 'super_admin' })}` },
        })
      ).json();
      assert.equal(adminInq.data.inquiries[0].guest_phone, '9999999999');
    } finally {
      await srv.close();
    }
  });

  it('preserves owner_type on public GET /properties/:id and gates direct contact behind auth + inquiry', async () => {
    const propData = {
      id: 'prop-pg-1',
      owner_id: 'own-1',
      property_name: 'Sunrise Student PG',
      property_slug: 'sunrise-student-pg',
      status: 'active',
      owner: ownerRaw,
      increment: async () => {},
      toJSON() {
        return { id: this.id, owner_id: this.owner_id, property_name: this.property_name, owner: ownerRaw };
      },
    };
    stubMethod(accModels.Property, 'findOne', async () => propData);
    stubMethod(accModels.PropertyReview, 'findAll', async () => [
      { toJSON: () => ({ id: 'rev-1', property_id: 'prop-pg-1', student_id: 'stu-reviewer', booking_id: 'bk-1', overall_rating: 5 }) },
    ]);
    stubMethod(accModels.PropertyReview, 'findOne', async () => ({ avg_rating: '5', total_reviews: '1' }));
    stubMethod(accModels.PropertyInquiry, 'findOne', async (opts: any) => {
      if (opts?.where?.student_id === 'stu-inquirer') return { id: 'inq-99', status: 'pending' };
      return null;
    });

    const app = express();
    app.use('/properties', propertyRoutes);
    const srv = await startTestServer(app);
    try {
      // Public GET preserves non-PII owner_type while omitting owner.phone/email/owner_id and review student_id
      const anonProp: any = await (await fetch(`${srv.baseUrl}/properties/prop-pg-1`)).json();
      assert.equal(anonProp.data.property.owner.owner_type, 'individual');
      assert.equal(anonProp.data.property.owner.phone, undefined);
      assert.equal(anonProp.data.property.owner.email, undefined);
      assert.equal(anonProp.data.property.owner_id, undefined);
      assert.equal(anonProp.data.reviews[0].student_id, undefined);

      // Review author sees own student_id (matching Frontend delete button contract)
      const authorProp: any = await (
        await fetch(`${srv.baseUrl}/properties/prop-pg-1`, {
          headers: { Authorization: `Bearer ${signToken({ userId: 'stu-reviewer', role: 'student' })}` },
        })
      ).json();
      assert.equal(authorProp.data.reviews[0].student_id, 'stu-reviewer');

      // Direct contact route requires auth + prior inquiry (or owner/admin)
      const anonContactRes = await fetch(`${srv.baseUrl}/properties/prop-pg-1/contact`);
      assert.equal(anonContactRes.status, 401);

      const nonInqContactRes = await fetch(`${srv.baseUrl}/properties/prop-pg-1/contact`, {
        headers: { Authorization: `Bearer ${signToken({ userId: 'stu-stranger', role: 'student' })}` },
      });
      assert.equal(nonInqContactRes.status, 403);

      const inqContact: any = await (
        await fetch(`${srv.baseUrl}/properties/prop-pg-1/contact`, {
          headers: { Authorization: `Bearer ${signToken({ userId: 'stu-inquirer', role: 'student' })}` },
        })
      ).json();
      assert.equal(inqContact.success, true);
      assert.equal(inqContact.data.phone, '+91-9988776655');

      const ownerContact: any = await (
        await fetch(`${srv.baseUrl}/properties/prop-pg-1/contact`, {
          headers: { Authorization: `Bearer ${signToken({ userId: 'usr-own-1', role: 'owner' })}` },
        })
      ).json();
      assert.equal(ownerContact.data.phone, '+91-9988776655');

      const adminContact: any = await (
        await fetch(`${srv.baseUrl}/properties/prop-pg-1/contact`, {
          headers: { Authorization: `Bearer ${signToken({ userId: 'adm-1', role: 'admin' })}` },
        })
      ).json();
      assert.equal(adminContact.data.email, 'meena@private.in');
    } finally {
      await srv.close();
    }
  });

  it('shapes Property, PropertyReview, PropertyOwner, PropertyInquiry & RoommateDiscover unit helpers', () => {
    const propPub = shapePublicProperty({ id: 'p-1', owner_id: 'own-1', property_name: 'Sunrise PG', owner: ownerRaw });
    assert.equal(propPub.owner_id, undefined);
    assert.equal(propPub.owner.phone, undefined);

    const revPub = shapePublicPropertyReview({ id: 'r-1', student_id: 'stu-2', booking_id: 'bk-1', overall_rating: 4.5 });
    assert.equal(revPub.student_id, undefined);
    assert.equal(revPub.booking_id, undefined);

    const revOwner = shapePublicPropertyReview(
      { id: 'r-1', student_id: 'stu-2', booking_id: 'bk-1', overall_rating: 4.5 },
      { userId: 'stu-2', role: 'student' },
    );
    assert.equal(revOwner.student_id, 'stu-2');

    assert.equal(shapePublicPropertyOwner(ownerRaw, { userId: 'adm', role: 'admin' }, 'profile').aadhar_number, ownerRaw.aadhar_number);
    assert.equal(shapePublicOwnerInquiry({ id: 'i1', guest_email: 'x@y.com' }, undefined, 'usr-own-1').guest_email, undefined);
    assert.equal(shapePublicRoommateDiscoverProfile({ display_name: 'Aarav', user_id: 'u-77' }).user_id, undefined);
    assert.equal(
      shapePublicRoommateDiscoverProfile({ display_name: 'Aarav', user_id: 'u-77' }, { userId: 'viewer-1', role: 'student' }).user_id,
      'u-77',
    );
  });
});
