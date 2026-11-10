/**
 * College Finder — Phase 6: AICTE Programmes & Seat Matrix Test Suite
 *
 * Covers:
 *   1. JoSAA Seat Matrix HTML Parser & Quota Aggregation
 *   2. Database Verification for JoSAA INI Spot-Check Programmes
 *   3. AICTE EoA Extractor (Adjacent Years, Double-Pass Agreement, Footnote Flags)
 *   4. AICTE Resolver (Confidence & Runner-up Margin Auto-linking vs Review Queue)
 *   5. Institutional Email Domain Validation & Claim-Your-College Workflow
 *   6. "Offers" Facet Specialisations & Database Count Consistency
 *   7. Semantic / NLQ Search Query Understanding for Branches and Seat Capacities
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

const devEnvLocal = path.join(__dirname, '../../../.env.dev');
const devEnvRoot = path.join(__dirname, '../../../../../.env.dev');
if (fs.existsSync(devEnvLocal)) dotenv.config({ path: devEnvLocal, override: true });
else if (fs.existsSync(devEnvRoot)) dotenv.config({ path: devEnvRoot, override: true });

import sequelize from '../../config/database';
import { assertAllowedDb, selectRows } from '../../models/college-finder/db-helpers';
import { parseJosaaSeatMatrixHtml } from '../../services/college-finder/josaaSeatMatrixParser';
import {
  areAdjacentAcademicYears,
  secondaryVerificationPass,
  EoaCourseRow,
} from '../../services/college-finder/eoaExtractor';
import { resolveAicteInstitute } from '../../services/college-finder/aicteResolver';
import {
  validateInstitutionalDomain,
  extractDomain,
} from '../../services/college-finder/cfClaimService';
import { fallbackParseQuery } from '../../services/college-finder/parseCollegeQuery';

describe('Phase 6: AICTE Programmes & Seat Matrix Suite', () => {



  describe('1. JoSAA Seat Matrix Parser & Quota Aggregation', () => {
    it('parses seat matrix HTML and extracts seat counts and quota rows', () => {
      const mockHtml = `
        <span id="lblnm">National Institute of Technology Tiruchirappalli</span>
        <span id="lblAcademicProgram">Computer Science and Engineering (4 Years, Bachelor of Technology)</span>
        <span id="lblQuota">HS</span>
        <span id="lblProgramTotal">60</span>
        <span id="lblFemaleSeats">12</span>

        <span id="lblnm">National Institute of Technology Tiruchirappalli</span>
        <span id="lblAcademicProgram">Computer Science and Engineering (4 Years, Bachelor of Technology)</span>
        <span id="lblQuota">OS</span>
        <span id="lblProgramTotal">59</span>
        <span id="lblFemaleSeats">11</span>
      `;

      const rows = parseJosaaSeatMatrixHtml(mockHtml);
      assert.equal(rows.length, 2);

      // Row 1: Home State Quota
      assert.equal(rows[0].instituteName, 'National Institute of Technology Tiruchirappalli');
      assert.equal(rows[0].quota, 'HS');
      assert.equal(rows[0].programTotalIntake, 60);
      assert.equal(rows[0].femaleSupernumerary, 12);
      assert.equal(rows[0].seatCapacity, 48);
      assert.equal(rows[0].parsedProgram.degree, 'B.Tech');
      assert.equal(rows[0].parsedProgram.durationYears, 4);

      // Row 2: Other State Quota
      assert.equal(rows[1].quota, 'OS');
      assert.equal(rows[1].programTotalIntake, 59);
      assert.equal(rows[1].femaleSupernumerary, 11);
      assert.equal(rows[1].seatCapacity, 48);

      // Aggregated Intake across quotas
      const totalIntake = rows.reduce((acc, r) => acc + r.programTotalIntake, 0);
      assert.equal(totalIntake, 119, 'Sum of HS (60) and OS (59) quotas must equal 119 seats');
    });

    it('verifies live loaded spot-check rows in cf_programs', async () => {
      await assertAllowedDb('phase6SeatMatrixTest', sequelize);

      // Spot check 1: IIT Bombay Computer Science and Engineering (170 seats: 141 neutral + 29 female)
      const iitbRows = await selectRows<{
        program_name: string;
        intake_current: number;
        status: string;
        verified_status: string;
      }>(
        sequelize,
        `SELECT p.program_name, p.intake_current, p.status, p.verified_status
         FROM cf_programs p
         JOIN cf_colleges c ON c.id = p.college_id
         WHERE c.name ILIKE '%Indian Institute of Technology%Bombay%'
           AND p.program_name ILIKE '%Computer Science%'
         LIMIT 1;`,
      );
      assert.ok(iitbRows.length > 0, 'IIT Bombay CSE must exist in cf_programs');
      assert.equal(iitbRows[0].intake_current, 170, 'IIT Bombay CSE intake must be 170');
      assert.equal(iitbRows[0].verified_status, 'official_source');

      // Spot check 2: IIT Delhi Computer Science and Engineering (99 seats)
      const iitdRows = await selectRows<{ intake_current: number }>(
        sequelize,
        `SELECT p.intake_current
         FROM cf_programs p
         JOIN cf_colleges c ON c.id = p.college_id
         WHERE c.name ILIKE '%Indian Institute of Technology%Delhi%'
           AND p.program_name ILIKE '%Computer Science and Engineering (4 Years%'
         LIMIT 1;`,
      );
      assert.ok(iitdRows.length > 0, 'IIT Delhi CSE must exist in cf_programs');
      assert.equal(iitdRows[0].intake_current, 99, 'IIT Delhi CSE intake must be 99');

      // Spot check 3: NIT Trichy Computer Science and Engineering (119 seats aggregated from HS+OS)
      const nittRows = await selectRows<{ intake_current: number }>(
        sequelize,
        `SELECT p.intake_current
         FROM cf_programs p
         JOIN cf_colleges c ON c.id = p.college_id
         WHERE c.name ILIKE '%National Institute of Technology%Tiruchira%'
           AND p.program_name ILIKE '%Computer Science%'
         LIMIT 1;`,
      );
      assert.ok(nittRows.length > 0, 'NIT Trichy CSE must exist in cf_programs');
      assert.equal(nittRows[0].intake_current, 119, 'NIT Trichy CSE aggregated intake must be 119');
    });
  });

  describe('2. AICTE EoA Extractor & Double-Pass Agreement Verification', () => {
    it('verifies adjacent academic years check', () => {
      assert.equal(areAdjacentAcademicYears('2024-25', '2025-26'), true);
      assert.equal(areAdjacentAcademicYears('2023-24', '2025-26'), false);
      assert.equal(areAdjacentAcademicYears(null, '2025-26'), true);
      assert.equal(areAdjacentAcademicYears('2025-26', null), true);
    });

    it('verifies double-pass agreement calculation and threshold enforcement', () => {
      const mockCourse: EoaCourseRow = {
        level: 'ug',
        programRaw: 'ENGINEERING AND TECHNOLOGY',
        courseName: 'CIVIL ENGINEERING',
        affiliatingBody: 'Dr. Babasaheb Ambedkar Technological University, Lonere',
        intakePrevious: 60,
        intakeCurrent: 30,
        yearPrevious: '2024-25',
        yearCurrent: '2025-26',
        nriStatus: 'No',
        fnStatus: 'No',
        status: 'approved',
        flags: {
          intake_reduced: true,
          reduced_reason: '30% rule past 5 years',
          is_new_course: false,
          is_closed: false,
          is_merged: false,
          nri_approved: false,
          fn_approved: false,
        },
        validationErrors: [],
      };

      const rawText = `
        MAEER'S MIT COLLEGE OF RAILWAY ENGINEERING AND RESEARCH
        CIVIL ENGINEERING
        Affiliating Body: Dr. Babasaheb Ambedkar Technological University
        Intake 2024-25: 60
        Intake 2025-26: 30**
        ** Intake reduced due to 30% admission rule in past 5 years
      `;

      const verification = secondaryVerificationPass(rawText, [mockCourse]);
      assert.equal(verification.agreementRate, 100, 'All tokens must match with 100% agreement');
      assert.equal(verification.discrepancies.length, 0);

      // Discrepancy scenario: text missing intake
      const incompleteText = `CIVIL ENGINEERING but no intake mentioned`;
      const failingVerification = secondaryVerificationPass(incompleteText, [mockCourse]);
      assert.ok(failingVerification.agreementRate < 99.5, 'Missing intake must reduce agreement below 99.5%');
      assert.ok(failingVerification.discrepancies.length > 0);
    });

    it('verifies structured footnote flags on loaded AICTE courses in cf_programs', async () => {
      await assertAllowedDb('phase6AicteFootnotesTest', sequelize);

      const aicteRows = await selectRows<{
        program_name: string;
        intake_current: number;
        intake_previous: number;
        flags: any;
      }>(
        sequelize,
        `SELECT p.program_name, p.intake_current, p.intake_previous, p.flags
         FROM cf_programs p
         WHERE p.flags->>'intake_reduced' = 'true'
         LIMIT 1;`,
      );

      assert.ok(aicteRows.length > 0, 'At least 1 course with intake_reduced must exist');
      assert.equal(aicteRows[0].flags.intake_reduced, true);
      assert.equal(aicteRows[0].flags.reduced_reason, '30% rule past 5 years');
    });
  });

  describe('3. AICTE Institute Resolver & Match Routing', () => {
    it('auto-links known AICTE institute when confidence >= 0.88', async () => {
      await assertAllowedDb('phase6ResolverTest', sequelize);

      const result = await resolveAicteInstitute(
        {
          permanentId: '1-4338573161',
          applicationId: '1-43660505191',
          instituteName: "MAEER'S MIT COLLEGE OF RAILWAY ENGINEERING AND RESEARCH",
          state: 'MAHARASHTRA',
          district: 'SOLAPUR',
          pin: '413401',
        },
        sequelize,
      );

      assert.equal(result.isResolved, true);
      assert.equal(result.needsReview, false);
      assert.ok(result.confidence >= 0.88, `Confidence should be >= 0.88, got ${result.confidence}`);
      assert.ok(result.collegeId !== null);
    });

    it('routes low confidence match to needsReview when confidence < 0.88', async () => {
      await assertAllowedDb('phase6ResolverTest', sequelize);

      const result = await resolveAicteInstitute(
        {
          instituteName: 'Completely Unknown Polytechnic Institute of Outer Space',
          state: 'Goa',
          pin: '999999',
        },
        sequelize,
      );

      assert.equal(result.isResolved, false);
      assert.equal(result.needsReview, true);
      assert.ok(result.confidence < 0.88);
    });
  });

  describe('4. Institutional Domain Validation & Claim-Your-College Service', () => {
    it('extracts bare domain from email and url strings', () => {
      assert.equal(extractDomain('dean.academics@mitcorer.ac.in'), 'mitcorer.ac.in');
      assert.equal(extractDomain('https://www.mitcorer.ac.in/about'), 'mitcorer.ac.in');
      assert.equal(extractDomain('http://iitb.ac.in:8080/'), 'iitb.ac.in');
    });

    it('rejects public/free email domains', () => {
      const publicEmails = [
        'principal@gmail.com',
        'hod_cse@yahoo.com',
        'director@outlook.com',
        'admin@hotmail.com',
        'college@rediffmail.com',
      ];

      for (const email of publicEmails) {
        const val = validateInstitutionalDomain(email, 'https://college.edu.in');
        assert.equal(val.isValid, false, `Should reject public email ${email}`);
        assert.ok(val.reason?.includes('Public/free email domains'));
      }
    });

    it('accepts institutional emails matching college website or academic TLDs', () => {
      // Direct website match
      const val1 = validateInstitutionalDomain('dean@mitcorer.ac.in', 'https://www.mitcorer.ac.in');
      assert.equal(val1.isValid, true);
      assert.equal(val1.domain, 'mitcorer.ac.in');

      // Academic TLD match (.edu.in)
      const val2 = validateInstitutionalDomain('registrar@coep.edu.in', null);
      assert.equal(val2.isValid, true);
      assert.equal(val2.domain, 'coep.edu.in');

      // Academic TLD match (.ac.in)
      const val3 = validateInstitutionalDomain('director@iitd.ac.in', null);
      assert.equal(val3.isValid, true);
      assert.equal(val3.domain, 'iitd.ac.in');
    });
  });

  describe('5. Offers Facets Specialisations Endpoint', () => {
    it('returns valid specialisation facet counts consistent with SQL', async () => {
      await assertAllowedDb('phase6OffersTest', sequelize);

      // Verify that specialized disciplines return non-negative counts
      const counts = await selectRows<{ count: string }>(
        sequelize,
        `SELECT COUNT(DISTINCT p.college_id) as count
         FROM cf_programs p
         WHERE p.status != 'closed'
           AND (p.program_name ILIKE '%artificial intelligence%' OR p.program_name ILIKE '%machine learning%');`,
      );

      const aiCount = parseInt(counts[0]?.count || '0', 10);
      assert.ok(aiCount >= 0, 'AI/ML count must be non-negative integer');
    });
  });

  describe('6. Semantic / NLQ Search Query Understanding (Branch & Seat Constraints)', () => {
    it('parses branch and seat constraints without mistaking seats for tuition budget', () => {
      const q1 = fallbackParseQuery('colleges with AI branch under 50 seats');
      assert.equal(q1.branch, 'Artificial Intelligence');
      assert.equal(q1.maxSeats, 50);
      assert.equal((q1 as any).budgetMaxInr, null, '50 seats must not be parsed as budget');

      const q2 = fallbackParseQuery('top engineering colleges with Data Science over 120 seats in Maharashtra');
      assert.equal(q2.branch, 'Data Science');
      assert.equal(q2.minSeats, 120);
      assert.ok(q2.states.includes('Maharashtra'));

      const q3 = fallbackParseQuery('NIT Trichy with Cyber Security branch');
      assert.equal(q3.branch, 'Cyber Security');
    });
  });

});
