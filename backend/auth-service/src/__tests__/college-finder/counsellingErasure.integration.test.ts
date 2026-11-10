/**
 * College Finder — DPDP Right to Erasure Integration Test (Phase 5 Task 9)
 *
 * Obeying the RULES:
 *   - Only runs against dev database with assertAllowedDb() guard.
 *   - Creates isolated test records and verifies that calling eraseUserData()
 *     atomically wipes all counselling profiles, choice lists, items, allotments,
 *     and alert subscriptions.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

const devEnvLocal = path.join(__dirname, '../../../.env.dev');
const devEnvRoot = path.join(__dirname, '../../../../../.env.dev');
if (fs.existsSync(devEnvLocal)) dotenv.config({ path: devEnvLocal, override: true });
else if (fs.existsSync(devEnvRoot)) dotenv.config({ path: devEnvRoot, override: true });

import sequelize from '../../config/database';
import { assertAllowedDb } from '../../models/college-finder/db-helpers';
import {
  CfCollege,
  CfCounsellingProfile,
  CfChoiceList,
  CfChoiceListItem,
  CfCounsellingAllotment,
  CfCounsellingAlertSubscription,
  CfCounsellingEvent,
} from '../../models/college-finder';
import { eraseUserData } from '../../controllers/college-finder/cfAdvisor.controller';

import { selectRows } from '../../models/college-finder/db-helpers';

describe('DPDP Right to Erasure Integration Test (Phase 5 Task 9)', () => {
  it('Atomically deletes all counselling copilot data when eraseUserData is called', async () => {
    await assertAllowedDb('counsellingErasureTest', sequelize);

    // Pick real student user from public.users to satisfy foreign key constraint
    const userRows = await selectRows<{ id: string }>(
      sequelize,
      "SELECT id FROM public.users WHERE role = 'student' ORDER BY id DESC LIMIT 1;",
    );
    assert.ok(userRows.length > 0, 'At least 1 student user must exist in public.users');
    const testUserId = userRows[0].id;

    // 1. Ensure a college exists for referencing
    let college = await CfCollege.findOne();
    if (!college) {
      college = await CfCollege.create({
        id: '00000000-0000-0000-0000-000000000001',
        slug: 'test-erasure-college',
        name: 'Test Erasure College',
        nameNormalized: 'test erasure college',
        state: 'Delhi',
        district: 'New Delhi',
        institutionCategory: 'CENTRAL_INSTITUTION' as any,
        streams: ['Engineering'],
        dataCompletenessScore: 100,
        status: 'active' as any,
      });
    }

    // 2. Ensure a counselling event exists
    let event = await CfCounsellingEvent.findOne();
    if (!event) {
      event = await CfCounsellingEvent.create({
        examCode: 'JEE-Main',
        year: 2026,
        round: 1,
        eventType: 'choice_filling',
        startsAt: new Date(),
        endsAt: new Date(Date.now() + 86400000),
      });
    }

    // Clean up any stale data for test user before test
    await CfCounsellingAlertSubscription.destroy({ where: { userId: testUserId } });
    await CfCounsellingAllotment.destroy({ where: { userId: testUserId } });
    const oldLists = await CfChoiceList.findAll({ where: { userId: testUserId }, attributes: ['id'] });
    if (oldLists.length > 0) {
      await CfChoiceListItem.destroy({ where: { choiceListId: oldLists.map(l => l.id) } });
    }
    await CfChoiceList.destroy({ where: { userId: testUserId } });
    await CfCounsellingProfile.destroy({ where: { userId: testUserId } });

    // 3. Create sample test records
    const profile = await CfCounsellingProfile.create({
      userId: testUserId,
      counsellingAuthority: 'JoSAA',
      examCode: 'JEE-Main',
      category: 'OPEN',
      gender: 'male',
      homeState: 'Delhi',
      isPwD: false,
      rank: 4500,
      preferenceWeights: { branch: 0.4, prestige: 0.3, location: 0.15, fees: 0.05, placement: 0.1 },
      dpdpConsent: { consented: true, consentedAt: new Date().toISOString(), purpose: 'test' },
    });

    const choiceList = await CfChoiceList.create({
      userId: testUserId,
      counsellingProfileId: profile.id,
      title: 'Erasure Test List',
      counsellingAuthority: 'JoSAA',
      examCode: 'JEE-Main',
      year: 2026,
      totalChoices: 2,
    });

    const item1 = await CfChoiceListItem.create({
      choiceListId: choiceList.id,
      position: 1,
      collegeId: college.id,
      collegeName: college.name,
      programName: 'Computer Science and Engineering',
      quota: 'AI',
      seatType: 'OPEN',
      genderPool: 'Gender-Neutral',
      admissionProbability: 0.85,
    });

    const item2 = await CfChoiceListItem.create({
      choiceListId: choiceList.id,
      position: 2,
      collegeId: college.id,
      collegeName: college.name,
      programName: 'Electrical Engineering',
      quota: 'AI',
      seatType: 'OPEN',
      genderPool: 'Gender-Neutral',
      admissionProbability: 0.95,
    });

    const allotment = await CfCounsellingAllotment.create({
      userId: testUserId,
      choiceListId: choiceList.id,
      round: 1,
      allottedChoicePosition: 1,
      allottedCollegeId: college.id,
      allottedProgramName: 'Computer Science and Engineering',
      decisionOption: 'float',
    });

    const alertSub = await CfCounsellingAlertSubscription.create({
      userId: testUserId,
      counsellingEventId: event.id,
      examCode: 'JEE-Main',
      channel: 'email',
      alertOffset: '3_days',
      scheduledFor: new Date(),
      dpdpConsent: true,
    });

    // 4. Verify records exist before erasure
    assert.strictEqual(await CfCounsellingProfile.count({ where: { userId: testUserId } }), 1);
    assert.strictEqual(await CfChoiceList.count({ where: { userId: testUserId } }), 1);
    assert.strictEqual(await CfChoiceListItem.count({ where: { choiceListId: choiceList.id } }), 2);
    assert.strictEqual(await CfCounsellingAllotment.count({ where: { userId: testUserId } }), 1);
    assert.strictEqual(await CfCounsellingAlertSubscription.count({ where: { userId: testUserId } }), 1);

    // 5. Invoke eraseUserData
    let responseStatus = 0;
    let responseBody: any = null;
    const reqMock: any = {
      user: { userId: testUserId },
    };
    const resMock: any = {
      status(code: number) {
        responseStatus = code;
        return this;
      },
      json(data: any) {
        responseBody = data;
        return this;
      },
    };

    await eraseUserData(reqMock, resMock);

    // 6. Verify response
    assert.strictEqual(responseBody?.success, true);
    assert.strictEqual(responseBody?.erased?.counselling_profiles, 1);
    assert.strictEqual(responseBody?.erased?.choice_lists, 1);
    assert.strictEqual(responseBody?.erased?.choice_items, 2);
    assert.strictEqual(responseBody?.erased?.allotments, 1);
    assert.strictEqual(responseBody?.erased?.alert_subscriptions, 1);

    // 7. Verify absolute zero remnants in DB
    const pCount = await CfCounsellingProfile.count({ where: { userId: testUserId } });
    const lCount = await CfChoiceList.count({ where: { userId: testUserId } });
    const iCount = await CfChoiceListItem.count({ where: { choiceListId: choiceList.id } });
    const aCount = await CfCounsellingAllotment.count({ where: { userId: testUserId } });
    const sCount = await CfCounsellingAlertSubscription.count({ where: { userId: testUserId } });

    assert.strictEqual(pCount, 0, 'Counselling profiles must be wiped');
    assert.strictEqual(lCount, 0, 'Choice lists must be wiped');
    assert.strictEqual(iCount, 0, 'Choice items must be wiped');
    assert.strictEqual(aCount, 0, 'Allotments must be wiped');
    assert.strictEqual(sCount, 0, 'Alert subscriptions must be wiped');
  });
});
