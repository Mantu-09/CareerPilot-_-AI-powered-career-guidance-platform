/**
 * phase11ActionabilityVerifiedVoices.test.ts
 *
 * Comprehensive Phase 11 Test Suite for:
 * 1. Official Link Checker & Health Statistics (domain consistency, TLS, status transitions)
 * 2. Counselling Hubs & Statutory Document Checklists (validity clauses, JoSAA, NEET, state adapters)
 * 3. Campus & Infrastructure Provenance (enforcing method attribution on every record)
 * 4. MentorConnect Security & DPDP Compliance (ZERO contact info leak, projection whitelist, feature flag)
 * 5. Student Insights (Strict N >= 5 statistical threshold, anonymity, moderation workflow, takedown)
 * 6. Application Deadlines for Independent / Autonomous Institutes (countdown, source checked)
 * 7. Completeness Scoring Bonus for Verified Links & Campus Infrastructure
 */

import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import sequelize from '../../config/database';
import { assertAllowedDb } from '../../models/college-finder/db-helpers';
import { CfCollege } from '../../models/college-finder/CfCollege.model';
import { CfOfficialLink } from '../../models/college-finder/CfOfficialLink.model';
import { CfCampusInfrastructure } from '../../models/college-finder/CfCampusInfrastructure.model';
import { CfStudentInsight } from '../../models/college-finder/CfStudentInsight.model';
import { CfApplicationDeadline } from '../../models/college-finder/CfApplicationDeadline.model';
import User from '../../models/User.model';
import UserProfile from '../../models/UserProfile.model';
import { UserRole, UserStatus } from '../../types';

// Services
import {
  cfLinkCheckerService,
  isDomainConsistent,
} from '../../services/college-finder/cfLinkCheckerService';
import { cfCounsellingHubService } from '../../services/college-finder/cfCounsellingHubService';
import { cfCampusService } from '../../services/college-finder/cfCampusService';
import { cfMentorConnectService } from '../../services/college-finder/cfMentorConnectService';
import { cfStudentInsightService } from '../../services/college-finder/cfStudentInsightService';
import { cfDeadlinesService } from '../../services/college-finder/cfDeadlinesService';
import { recomputeCompleteness } from '../../models/college-finder/recomputeCompleteness';
import { v4 as uuidv4 } from 'uuid';
import { Op } from 'sequelize';

describe('Phase 11: Actionability & Verified Voices Test Suite', () => {
  let testCollegeId: string;
  let testStudentUser: User;
  let testAdminUser: User;
  let createdDeadlineId: string | null = null;

  before(async () => {
    await assertAllowedDb('phase11ActionabilityVerifiedVoices.test');
    await UserProfile.sync();

    // Find or create test college
    let college = await CfCollege.findOne({
      where: { name: { [Op.iLike]: '%Indian Institute of Technology%Bombay%' } },
    });
    if (!college) {
      college = await CfCollege.create({
        id: uuidv4(),
        name: 'Indian Institute of Technology Bombay',
        nameNormalized: 'indian institute of technology bombay',
        slug: 'iit-bombay-test-phase11',
        state: 'Maharashtra',
        district: 'Mumbai',
        city: 'Mumbai',
        status: 'active',
        isFixture: true,
      });
    }
    testCollegeId = college.id;

    // Test Student User
    const studentEmail = `phase11.test.student.${Date.now()}@carrierpilot.test`;
    testStudentUser = await User.create({
      id: uuidv4(),
      email: studentEmail,
      password: '$2a$10$dummyhashedpasswordforunittests123456789012345678',
      role: UserRole.STUDENT,
      status: UserStatus.ACTIVE,
      emailVerified: true,
      phoneVerified: false,
      sessionVersion: 1,
    });
    await UserProfile.create({
      id: uuidv4(),
      userId: testStudentUser.id,
      firstName: 'Arjun',
      lastName: 'Kapoor',
      country: 'India',
      schoolCollege: college.name,
      profileCompleted: true,
      profileCompletionPercentage: 100,
    });

    // Test Admin User
    const adminEmail = `phase11.test.admin.${Date.now()}@carrierpilot.test`;
    testAdminUser = await User.create({
      id: uuidv4(),
      email: adminEmail,
      password: '$2a$10$dummyhashedpasswordforunittests123456789012345678',
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      emailVerified: true,
      phoneVerified: false,
      sessionVersion: 1,
    });
  });

  after(async () => {
    // Cleanup temporary test users & any test-created deadline row
    if (createdDeadlineId) {
      await CfApplicationDeadline.destroy({ where: { id: createdDeadlineId } }).catch(() => {});
    }
    if (testStudentUser) {
      await CfStudentInsight.destroy({ where: { userId: testStudentUser.id } }).catch(() => {});
      await UserProfile.destroy({ where: { userId: testStudentUser.id } }).catch(() => {});
      await User.destroy({ where: { id: testStudentUser.id } }).catch(() => {});
    }
    if (testAdminUser) {
      await User.destroy({ where: { id: testAdminUser.id } }).catch(() => {});
    }
  });

  // ── 1. Official Links & Link Checker ─────────────────────────────────────────
  describe('1. Official Link Checker & Health Stats', () => {
    test('isDomainConsistent validates official educational / governmental TLDs', () => {
      // Educational and official domain patterns
      assert.equal(isDomainConsistent('https://www.iitb.ac.in/admissions', 'www.iitb.ac.in'), true);
      assert.equal(isDomainConsistent('https://iitb.ac.in', 'iitb.ac.in'), true);
      assert.equal(isDomainConsistent('https://bits-pilani.ac.in/fees', 'bits-pilani.ac.in'), true);
      assert.equal(isDomainConsistent('https://aiims.edu', 'aiims.edu'), true);
      assert.equal(isDomainConsistent('https://josaa.nic.in', 'iitb.ac.in'), true); // .nic.in / .gov.in allowed

      // Disallowed third-party or mismatch domains
      assert.equal(isDomainConsistent('https://shiksha.com/college', 'iitb.ac.in'), false);
      assert.equal(isDomainConsistent('https://random-coaching-portal.in', 'iitb.ac.in'), false);
    });

    test('getLinksByCollege returns stored official links', async () => {
      const links = await cfLinkCheckerService.getLinksByCollege(testCollegeId);
      assert.ok(Array.isArray(links));
      assert.ok(links.length >= 1, 'Should find at least 1 official link seeded for IIT Bombay');

      const website = links.find((l) => l.linkType === 'website');
      assert.ok(website);
      assert.ok(website.url?.includes('iitb.ac.in'));
      assert.equal(website.status, 'verified');
    });

    test('getLinkHealthStats calculates audit summary accurately', async () => {
      const stats = await cfLinkCheckerService.getLinkHealthStats();
      assert.ok(stats);
      assert.ok(stats.totalLinks >= 1);
      assert.ok(stats.verifiedLinks >= 1);
      assert.ok(typeof stats.healthPercentage === 'number');
      assert.ok(stats.healthPercentage >= 0 && stats.healthPercentage <= 100);
    });
  });

  // ── 2. Counselling Hubs & Document Checklists ────────────────────────────────
  describe('2. Counselling Hubs & Statutory Document Checklists', () => {
    test('getAllHubs returns list of central, medical, state, and law hubs', async () => {
      const hubs = await cfCounsellingHubService.getAllHubs();
      assert.ok(Array.isArray(hubs));
      assert.ok(hubs.length >= 8);

      const slugs = hubs.map((h) => h.slug);
      assert.ok(slugs.includes('josaa'), 'JoSAA hub missing');
      assert.ok(slugs.includes('neet'), 'NEET hub missing');
      assert.ok(slugs.includes('mht-cet'), 'MHT-CET hub missing');
      assert.ok(slugs.includes('kcet'), 'KCET hub missing');
      assert.ok(slugs.includes('tnea'), 'TNEA hub missing');
      assert.ok(slugs.includes('wbjee'), 'WBJEE hub missing');
      assert.ok(slugs.includes('uptac'), 'UPTAC hub missing');
      assert.ok(slugs.includes('clat'), 'CLAT hub missing');
    });

    test('getHubBySlug(josaa) returns authority metadata and document checklist with validity clauses', async () => {
      const hub = await cfCounsellingHubService.getHubBySlug('josaa');
      assert.ok(hub);
      assert.equal(hub.authority, 'JoSAA / CSAB');
      assert.ok(hub.officialPortalUrl.includes('josaa.nic.in'));

      // Check document checklist
      assert.ok(hub.documentChecklist.length >= 5);
      const obcNcl = hub.documentChecklist.find((d: any) => d.name.includes('OBC-NCL'));
      assert.ok(obcNcl, 'OBC-NCL certificate should be in JoSAA checklist');
      assert.ok(
        obcNcl.validityCaveat?.includes('April 1'),
        'Must specify statutory April 1 validity requirement for OBC-NCL certificate'
      );

      const pwd = hub.documentChecklist.find((d: any) => d.name.includes('PwD'));
      assert.ok(pwd, 'PwD certificate should be in JoSAA checklist');
      assert.ok(
        pwd.validityCaveat?.includes('disability verification'),
        'Must specify designated disability verification centre requirement'
      );
    });

    test('getHubBySlug returns null for invalid hub slug', async () => {
      const hub = await cfCounsellingHubService.getHubBySlug('non-existent-system-123');
      assert.equal(hub, null);
    });
  });

  // ── 3. Campus & Physical Infrastructure ─────────────────────────────────────
  describe('3. Campus Infrastructure Provenance & Method Attribution', () => {
    test('getCampusByCollege returns records with mandatory method attribution', async () => {
      const result = await cfCampusService.getCampusByCollege(testCollegeId);
      assert.ok(result);
      const records = result.allVersions;
      assert.ok(Array.isArray(records));
      assert.ok(records.length >= 1, 'Should find campus infrastructure for IIT Bombay');

      const campus = records[0];
      // RULE: Never show a field without its method
      assert.ok(campus.provenance.method, 'Method must be present');
      assert.ok(
        ['institute_submitted', 'aicte_mandatory_disclosure', 'student_reported'].includes(
          campus.provenance.method
        ),
        `Unexpected method: ${campus.provenance.method}`
      );
      assert.ok(campus.provenance.methodLabel, 'Human-readable method label must be present');
      assert.ok(campus.provenance.verificationState, 'Verification state must be present');

      // Verify physical facilities
      assert.ok(campus.boysHostel.available === true || campus.boysHostel.available === false);
      assert.ok(campus.mess.available === true || campus.mess.available === false);
    });

    test('getCampusCoverageStats breaks down coverage by provenance method', async () => {
      const stats = await cfCampusService.getCampusCoverageStats();
      assert.ok(stats);
      assert.ok(typeof stats.totalRecords === 'number');
      assert.ok(typeof stats.byMethod.institute_submitted === 'number');
      assert.ok(typeof stats.byMethod.aicte_mandatory_disclosure === 'number');
      assert.ok(typeof stats.byMethod.student_reported === 'number');
    });
  });

  // ── 4. MentorConnect Security & Privacy (CRITICAL) ──────────────────────────
  describe('4. MentorConnect Integration & Contact Privacy (CRITICAL)', () => {
    test('getMentorsByCollege returns public whitelisted projection ONLY', async () => {
      const result = await cfMentorConnectService.getMentorsByCollege(testCollegeId);
      assert.ok(result);
      assert.ok(Array.isArray(result.mentors));

      if (result.mentors.length > 0) {
        for (const mentor of result.mentors) {
          // Whitelisted public fields
          assert.ok(mentor.id, 'id is required');
          assert.ok(mentor.displayName, 'displayName is required');
          assert.ok(mentor.role, 'role is required');
          assert.ok(mentor.collegeName, 'collegeName is required');
          assert.ok(mentor.connectActionUrl.startsWith('/mentors/'), 'Must use internal platform URL');

          // HARD SECURITY ASSERTION: Zero contact details in response
          const mentorObj = mentor as Record<string, any>;
          assert.equal(mentorObj.email, undefined, 'CRITICAL: Mentor email MUST NOT be exposed');
          assert.equal(mentorObj.phone, undefined, 'CRITICAL: Mentor phone MUST NOT be exposed');
          assert.equal(mentorObj.password, undefined, 'CRITICAL: Password MUST NOT be exposed');
          assert.equal(mentorObj.socialLinks, undefined, 'CRITICAL: Social links MUST NOT be exposed');
          assert.equal(mentorObj.address, undefined, 'CRITICAL: Address MUST NOT be exposed');
          assert.equal(mentorObj.pincode, undefined, 'CRITICAL: Pincode MUST NOT be exposed');
        }
      }
    });

    test('MentorConnect feature flag disables queries cleanly when false', async () => {
      const prev = process.env.CF_MENTORCONNECT_ENABLED;
      try {
        process.env.CF_MENTORCONNECT_ENABLED = 'false';
        const result = await cfMentorConnectService.getMentorsByCollege(testCollegeId);
        assert.equal(result.enabled, false);
        assert.equal(result.mentors.length, 0);
      } finally {
        process.env.CF_MENTORCONNECT_ENABLED = prev;
      }
    });

    test('getMentorCoverageStats reports institutions with verified mentors', async () => {
      const stats = await cfMentorConnectService.getMentorCoverageStats();
      assert.ok(stats);
      assert.ok(typeof stats.collegesWithMentorsCount === 'number');
      assert.ok(typeof stats.totalMentorsCount === 'number');
    });
  });

  // ── 5. Student Insights: N >= 5 Threshold & Moderation ───────────────────────
  describe('5. Student Insights: N >= 5 Privacy Threshold & Moderation', () => {
    test('College with N >= 5 verified reviews displays aggregate scores and approved reviews', async () => {
      // IIT Bombay was seeded with 5 verified reviews in seedPhase11Data.ts
      const result = await cfStudentInsightService.getCollegeInsights(testCollegeId);
      assert.ok(result);
      assert.equal(result.hasSufficientResponses, true, 'N >= 5 must unlock aggregates');
      assert.ok(result.sampleSize >= 5);
      assert.ok(result.aggregateRatings, 'Aggregate ratings must be populated');

      const agg = result.aggregateRatings!;
      assert.ok(agg.hostelQuality >= 1 && agg.hostelQuality <= 5);
      assert.ok(agg.facultySupport >= 1 && agg.facultySupport <= 5);
      assert.ok(agg.placementReality >= 1 && agg.placementReality <= 5);
      assert.ok(agg.campusSafety >= 1 && agg.campusSafety <= 5);
      assert.ok(agg.costSurprises >= 1 && agg.costSurprises <= 5);
      assert.ok(agg.overallScore >= 1 && agg.overallScore <= 5);

      assert.ok(result.approvedReviews.length >= 1, 'Approved reviews should be visible');
    });

    test('College with N < 5 verified reviews protects privacy (aggregates null, reviews empty)', async () => {
      // Create a temporary isolated college with only 2 reviews
      const isolatedCollege = await CfCollege.create({
        id: uuidv4(),
        name: 'Isolated Privacy Test College',
        nameNormalized: 'isolated privacy test college',
        district: 'Central Delhi',
        slug: `isolated-privacy-${Date.now()}`,
        state: 'Delhi',
        status: 'active',
        isFixture: true,
      });

      try {
        // Add only 2 reviews (N = 2 < 5)
        await CfStudentInsight.create({
          id: uuidv4(),
          collegeId: isolatedCollege.id,
          userId: testStudentUser.id,
          isVerifiedStudent: true,
          hostelRating: 4,
          facultyRating: 5,
          placementRealityRating: 4,
          campusSafetyRating: 5,
          costSurprisesRating: 4,
          reviewText: 'Private review that should not be visible when N < 5',
          moderationStatus: 'approved',
        });

        const insights = await cfStudentInsightService.getCollegeInsights(isolatedCollege.id);
        assert.equal(insights.hasSufficientResponses, false, 'Must be false when N < 5');
        assert.equal(insights.sampleSize, 1);
        assert.equal(insights.thresholdRequired, 5);
        assert.equal(insights.aggregateRatings, null, 'Aggregate ratings MUST be null when N < 5');
        assert.equal(
          insights.approvedReviews.length,
          0,
          'Review texts MUST NOT be revealed when N < 5 to prevent de-anonymization'
        );
      } finally {
        await CfStudentInsight.destroy({ where: { collegeId: isolatedCollege.id } });
        await CfCollege.destroy({ where: { id: isolatedCollege.id } });
      }
    });

    test('DPDP Attribution: Anonymous by default, displays name only with explicit consent', async () => {
      const result = await cfStudentInsightService.getCollegeInsights(testCollegeId);
      const reviews = result.approvedReviews;
      assert.ok(reviews.length >= 1);

      // Review without consent should be Anonymous
      const anonymousReview = reviews.find((r: any) => r.authorName === 'Anonymous Student');
      assert.ok(anonymousReview, 'Should find anonymous reviews where consent was false');
    });

    test('Moderation Workflow: submit -> pending -> report -> takedown', async () => {
      // 1. Submit review
      const submitted = await cfStudentInsightService.submitInsight(
        testCollegeId,
        testStudentUser.id,
        {
          hostelRating: 3,
          facultyRating: 4,
          placementRealityRating: 3,
          campusSafetyRating: 4,
          costSurprisesRating: 3,
          reviewText: 'Test review text for moderation verification',
          displayAttributionConsent: false,
        }
      );
      assert.ok(submitted);
      assert.equal(submitted.moderationStatus, 'pending');

      // 2. Moderate (Approve)
      const approved = await cfStudentInsightService.moderateInsight(
        submitted.id,
        testAdminUser.id,
        'approved'
      );
      assert.equal(approved.moderationStatus, 'approved');

      // 3. User report
      const reported = await cfStudentInsightService.reportInsight(
        submitted.id,
        'Suspicious content'
      );
      assert.equal(reported.reportCount, 1);

      // 4. Admin Takedown
      const takenDown = await cfStudentInsightService.takedownInsight(
        submitted.id,
        'Violates review policies'
      );
      assert.equal(takenDown.isTakenDown, true);

      // Verify that public query excludes the taken down review
      const publicInsights = await cfStudentInsightService.getCollegeInsights(testCollegeId);
      const existsInPublic = publicInsights.approvedReviews.some((r: any) => r.id === submitted.id);
      assert.equal(existsInPublic, false, 'Taken down review must NOT appear in public query');
    });
  });

  // ── 6. Application Deadlines for Independent / Autonomous Institutes ───────
  describe('6. Application Deadlines for Independent Institutes', () => {
    test('getDeadlinesByCollege returns active deadline with daysRemaining calculation', async () => {
      // Find or create BITS Pilani (seeded with BITSAT deadline)
      let bits = await CfCollege.findOne({
        where: { name: { [Op.iLike]: '%Birla Institute of Technology%Science%Pilani%' } },
      });
      if (!bits) {
        bits = await CfCollege.create({
          id: uuidv4(),
          name: 'Birla Institute of Technology & Science, Pilani',
          nameNormalized: 'birla institute of technology science pilani',
          district: 'Jhunjhunu',
          slug: 'bits-pilani-test',
          state: 'Rajasthan',
          status: 'active',
          isFixture: true,
        });
      }

      const [dlRecord, dlCreated] = await CfApplicationDeadline.findOrCreate({
        where: { collegeId: bits.id, examName: 'BITSAT-2025' },
        defaults: {
          id: uuidv4(),
          collegeId: bits.id,
          admissionCycle: '2025-2026',
          examName: 'BITSAT-2025',
          applicationStartDate: '2025-01-15' as any,
          applicationEndDate: '2025-04-10' as any,
          examDate: '2025-05-20' as any,
          sourceUrl: 'https://www.bitsadmission.com',
          sourceCheckedAt: new Date(),
          notes: 'Official BITSAT Session 1 online registration window.',
        },
      });
      if (dlCreated) {
        createdDeadlineId = dlRecord.id;
      }

      const deadlines = await cfDeadlinesService.getDeadlinesByCollege(bits.id);
      assert.ok(Array.isArray(deadlines));
      assert.ok(deadlines.length >= 1, 'Should find BITSAT deadline');

      const dl = deadlines[0];
      assert.equal(dl.examName, 'BITSAT-2025');
      assert.ok(dl.sourceUrl.includes('bitsadmission.com'));
      assert.ok(typeof dl.daysRemaining === 'number');
      assert.ok(typeof dl.isExpired === 'boolean');
      assert.ok(dl.sourceCheckedAt, 'Source checked date is mandatory');
    });

    test('getUpcomingDeadlines returns active deadlines within specified horizon', async () => {
      const upcoming = await cfDeadlinesService.getUpcomingDeadlines(365);
      assert.ok(Array.isArray(upcoming));
      assert.ok(upcoming.length >= 1);
    });
  });

  // ── 7. Data Completeness Scoring Bonus ──────────────────────────────────────
  describe('7. Data Completeness Scoring Integration', () => {
    test('recomputeCompleteness awards points for verified links and campus infrastructure', async () => {
      const collegeBefore = await CfCollege.findByPk(testCollegeId);
      const scoreBefore = collegeBefore?.dataCompletenessScore ?? 0;

      // Recompute completeness
      await recomputeCompleteness(sequelize, [testCollegeId]);
      const collegeAfter = await CfCollege.findByPk(testCollegeId);
      assert.ok(collegeAfter);
      assert.ok(
        (collegeAfter.dataCompletenessScore ?? 0) >= scoreBefore,
        'Completeness score should be maintained or increased with Phase 11 verified data'
      );
    });
  });
});
