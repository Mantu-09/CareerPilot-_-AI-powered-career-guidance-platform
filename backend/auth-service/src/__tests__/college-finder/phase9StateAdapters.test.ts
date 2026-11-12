/**
 * Phase 9: State Counselling Adapters Test Suite
 *
 * Covers:
 *   1. Category & Quota Rule Packs (Deterministic mapping, legal citations, all 8 systems)
 *   2. Score vs Rank Invariant Validation (Opening vs closing, scoreMax bounds, metric isolation)
 *   3. Adapter Lifecycle & Registry (Discovery, parse, validate, load)
 *   4. Multi-tier Institute Resolution & Queueing (Crosswalk -> Exact Name -> Quarantined candidates)
 *   5. Eligibility Engine State Quota Rules (HU vs OHU, Article 371-J HK, 85% State Quota)
 *   6. Score-based Bucket Logic (TNEA marks out of 200: higher is better)
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  STATE_CATEGORY_DEFINITIONS,
  lookupStateCategory,
} from '../../services/college-finder/adapters/stateCategoryRules';
import {
  getRegisteredAdapters,
  getAdapter,
  getAdapterByCounsellingBody,
} from '../../services/college-finder/adapters/stateAdapterRegistry';
import { TamilNaduTneaAdapter } from '../../services/college-finder/adapters/TamilNaduTneaAdapter';
import { MaharashtraMhtCetAdapter } from '../../services/college-finder/adapters/MaharashtraMhtCetAdapter';
import { KarnatakaKcetAdapter } from '../../services/college-finder/adapters/KarnatakaKcetAdapter';
import { WestBengalWbjeeAdapter } from '../../services/college-finder/adapters/WestBengalWbjeeAdapter';
import { UttarPradeshUptacAdapter } from '../../services/college-finder/adapters/UttarPradeshUptacAdapter';
import { MaharashtraNeetMedicalAdapter } from '../../services/college-finder/adapters/MaharashtraNeetMedicalAdapter';
import { KarnatakaNeetMedicalAdapter } from '../../services/college-finder/adapters/KarnatakaNeetMedicalAdapter';
import { TamilNaduNeetMedicalAdapter } from '../../services/college-finder/adapters/TamilNaduNeetMedicalAdapter';
import { isCandidateEligible, StudentProfile } from '../../models/college-finder/predictor/eligibilityEngine';
import { classifyBucketScore } from '../../models/college-finder/predictor/bucketLogic';
import { RawStateCutoffRow } from '../../services/college-finder/adapters/types';

describe('Phase 9: State Counselling Adapters', () => {

  // ── 1. Category and Quota Rule Packs ─────────────────────────────────────────

  describe('1. Category & Quota Rule Packs', () => {
    it('1.1 verifies at least 50 official state category rules are defined with legal citations', () => {
      assert.ok(STATE_CATEGORY_DEFINITIONS.length >= 50, `Expected >= 50 rules, got ${STATE_CATEGORY_DEFINITIONS.length}`);
      for (const rule of STATE_CATEGORY_DEFINITIONS) {
        assert.ok(rule.state, 'Rule must define state');
        assert.ok(rule.counsellingBody, 'Rule must define counsellingBody');
        assert.ok(rule.stateCategoryCode, 'Rule must define stateCategoryCode');
        assert.ok(rule.canonicalCategory, 'Rule must define canonicalCategory');
        assert.ok(rule.citationRuleRef, `Rule ${rule.stateCategoryCode} must have citationRuleRef`);
        assert.ok(rule.citationRuleRef.length >= 10, `Citation too short for ${rule.stateCategoryCode}`);
      }
    });

    it('1.2 maps Maharashtra MHT-CET categories accurately with quotas and gender pools', () => {
      const gopenh = lookupStateCategory('Maharashtra', 'MHT-CET', 'GOPENH');
      assert.equal(gopenh.canonicalCategory, 'OPEN');
      assert.equal(gopenh.quotaScope, 'Home University');
      assert.equal(gopenh.genderPool, 'Gender-Neutral');
      assert.match(gopenh.citationRuleRef || '', /State CET Cell Information Brochure/);

      const lobch = lookupStateCategory('Maharashtra', 'MHT-CET', 'LOBCH');
      assert.equal(lobch.canonicalCategory, 'OBC-NCL');
      assert.equal(lobch.quotaScope, 'Home University');
      assert.equal(lobch.genderPool, 'Female-only');

      const lopeno = lookupStateCategory('Maharashtra', 'MHT-CET', 'LOPENO');
      assert.equal(lopeno.canonicalCategory, 'OPEN');
      assert.equal(lopeno.quotaScope, 'Other than Home University');
      assert.equal(lopeno.genderPool, 'Female-only');

      const tfw = lookupStateCategory('Maharashtra', 'MHT-CET', 'TFWS');
      assert.equal(tfw.canonicalCategory, 'OPEN');
      assert.match(tfw.citationRuleRef || '', /AICTE Approval Process Handbook/);
    });

    it('1.3 maps Karnataka KCET categories accurately with Article 371-J reservations', () => {
      const gm = lookupStateCategory('Karnataka', 'KCET', 'GM');
      assert.equal(gm.canonicalCategory, 'OPEN');

      const cat2a = lookupStateCategory('Karnataka', 'KCET', '2AG');
      assert.equal(cat2a.canonicalCategory, 'OBC-NCL');

      const gmHk = lookupStateCategory('Karnataka', 'KCET', 'GM-HK');
      assert.equal(gmHk.canonicalCategory, 'OPEN');
      assert.equal(gmHk.quotaScope, 'Hyderabad-Karnataka');
      assert.match(gmHk.citationRuleRef || '', /Article 371-J/);
    });

    it('1.4 maps Tamil Nadu TNEA community codes accurately', () => {
      const oc = lookupStateCategory('Tamil Nadu', 'TNEA', 'OC');
      assert.equal(oc.canonicalCategory, 'OPEN');

      const bcm = lookupStateCategory('Tamil Nadu', 'TNEA', 'BCM');
      assert.equal(bcm.canonicalCategory, 'OBC-NCL');

      const mbc = lookupStateCategory('Tamil Nadu', 'TNEA', 'MBC');
      assert.equal(mbc.canonicalCategory, 'OBC-NCL');

      const sca = lookupStateCategory('Tamil Nadu', 'TNEA', 'SCA');
      assert.equal(sca.canonicalCategory, 'SC');
      assert.match(sca.citationRuleRef || '', /Tamil Nadu Act 4 of 2009/);
    });

    it('1.5 maps West Bengal WBJEE and UP UPTAC codes accurately', () => {
      const obcA = lookupStateCategory('West Bengal', 'WBJEE', 'OBCA_HS');
      assert.equal(obcA.canonicalCategory, 'OBC-NCL');

      const uptacHs = lookupStateCategory('Uttar Pradesh', 'UPTAC', 'OPEN_HS');
      assert.equal(uptacHs.canonicalCategory, 'OPEN');
      assert.equal(uptacHs.quotaScope, 'Home University');
    });

    it('1.6 maps 85% State Medical Quota codes for MH, KA, and TN', () => {
      const mhMed = lookupStateCategory('Maharashtra', 'MAHA-NEET', 'OPEN_SQ');
      assert.equal(mhMed.canonicalCategory, 'OPEN');
      assert.equal(mhMed.quotaScope, 'State Quota 85%');

      const kaMed = lookupStateCategory('Karnataka', 'KEA-NEET', 'GM_SQ');
      assert.equal(kaMed.canonicalCategory, 'OPEN');
      assert.equal(kaMed.quotaScope, 'State Quota 85%');

      const tnMed = lookupStateCategory('Tamil Nadu', 'TNDME-NEET', 'OC_SQ');
      assert.equal(tnMed.canonicalCategory, 'OPEN');
      assert.equal(tnMed.quotaScope, 'State Quota 85%');

      const tnMed75 = lookupStateCategory('Tamil Nadu', 'TNDME-NEET', '7.5_GOV_BC');
      assert.equal(tnMed75.canonicalCategory, 'OBC-NCL');
      assert.equal(tnMed75.quotaScope, 'State Quota 85%');
      assert.match(tnMed75.citationRuleRef || '', /Tamil Nadu Act No\. 34 of 2020/);
    });

    it('1.7 falls back gracefully for unknown state category codes', () => {
      const unknown = lookupStateCategory('Maharashtra', 'MHT-CET', 'UNKNOWN_XYZ_99');
      assert.equal(unknown.canonicalCategory, 'OPEN');
      assert.equal(unknown.genderPool, 'Gender-Neutral');
    });
  });

  // ── 2. Score vs Rank Invariant Validation ───────────────────────────────────

  describe('2. Score vs Rank Invariant Validation', () => {
    const tneaAdapter = new TamilNaduTneaAdapter();
    const mhtAdapter = new MaharashtraMhtCetAdapter();

    it('2.1 TNEA validates valid score rows (higher is better, score <= 200)', () => {
      const rows: RawStateCutoffRow[] = [
        {
          rawState: 'Tamil Nadu',
          counsellingBody: 'TNEA',
          year: 2025,
          round: 'Round 1',
          instituteCode: '1',
          instituteNameRaw: 'CEG Anna University',
          programNameRaw: 'Computer Science and Engineering',
          stateCategoryCode: 'OC',
          openingScore: 199.5,
          closingScore: 197.0,
          rankKind: 'score',
        },
      ];

      const report = tneaAdapter.validate(rows);
      assert.equal(report.validRows, 1);
      assert.equal(report.rejectedRows.length, 0);
      assert.equal(report.scoreVsRankSafe, true);
    });

    it('2.2 TNEA rejects score rows where openingScore < closingScore (lower score is worse)', () => {
      const rows: RawStateCutoffRow[] = [
        {
          rawState: 'Tamil Nadu',
          counsellingBody: 'TNEA',
          year: 2025,
          round: 'Round 1',
          instituteCode: '1',
          instituteNameRaw: 'CEG Anna University',
          programNameRaw: 'Computer Science and Engineering',
          stateCategoryCode: 'OC',
          openingScore: 185.0, // Error: Opening score lower than closing score in merit ranking
          closingScore: 195.0,
          rankKind: 'score',
        },
      ];

      const report = tneaAdapter.validate(rows);
      assert.equal(report.validRows, 0);
      assert.equal(report.rejectedRows.length, 1);
      assert.match(report.rejectedRows[0].reason, /Opening score.*cannot be lower than closing score/);
    });

    it('2.3 TNEA rejects score rows exceeding scoreMax (200.0)', () => {
      const rows: RawStateCutoffRow[] = [
        {
          rawState: 'Tamil Nadu',
          counsellingBody: 'TNEA',
          year: 2025,
          round: 'Round 1',
          instituteCode: '1',
          instituteNameRaw: 'CEG Anna University',
          programNameRaw: 'Computer Science and Engineering',
          stateCategoryCode: 'OC',
          openingScore: 205.0,
          closingScore: 201.5, // Exceeds max 200
          rankKind: 'score',
        },
      ];

      const report = tneaAdapter.validate(rows);
      assert.equal(report.validRows, 0);
      assert.match(report.rejectedRows[0].reason, /exceeds maximum allowed score \(200\)/);
    });

    it('2.4 MHT-CET validates valid rank rows (lower rank is better, opening <= closing)', () => {
      const rows: RawStateCutoffRow[] = [
        {
          rawState: 'Maharashtra',
          counsellingBody: 'MHT-CET',
          year: 2025,
          round: 'Round 1',
          instituteCode: '6006',
          instituteNameRaw: 'COEP Technological University',
          programNameRaw: 'Computer Engineering',
          stateCategoryCode: 'GOPENH',
          openingRank: 120,
          closingRank: 650,
          rankKind: 'rank',
        },
      ];

      const report = mhtAdapter.validate(rows);
      assert.equal(report.validRows, 1);
      assert.equal(report.rejectedRows.length, 0);
    });

    it('2.5 MHT-CET rejects rank rows where openingRank > closingRank (worse rank)', () => {
      const rows: RawStateCutoffRow[] = [
        {
          rawState: 'Maharashtra',
          counsellingBody: 'MHT-CET',
          year: 2025,
          round: 'Round 1',
          instituteCode: '6006',
          instituteNameRaw: 'COEP Technological University',
          programNameRaw: 'Computer Engineering',
          stateCategoryCode: 'GOPENH',
          openingRank: 12000, // Error: opening rank worse than closing
          closingRank: 8000,
          rankKind: 'rank',
        },
      ];

      const report = mhtAdapter.validate(rows);
      assert.equal(report.validRows, 0);
      assert.match(report.rejectedRows[0].reason, /Opening rank.*cannot be worse than closing rank/);
    });

    it('2.6 Metric Isolation: Rank adapter rejects score rows, and score adapter rejects rank rows', () => {
      const scoreRow: RawStateCutoffRow = {
        rawState: 'Maharashtra',
        counsellingBody: 'MHT-CET',
        year: 2025,
        round: 'Round 1',
        instituteCode: '6006',
        instituteNameRaw: 'COEP Technological University',
        programNameRaw: 'Computer Engineering',
        stateCategoryCode: 'GOPENH',
        closingScore: 98.5,
        rankKind: 'score', // Mismatch for rank-based MHT-CET adapter
      };
      const mhtReport = mhtAdapter.validate([scoreRow]);
      assert.equal(mhtReport.validRows, 0);
      assert.equal(mhtReport.scoreVsRankSafe, false);
      assert.match(mhtReport.rejectedRows[0].reason, /Metric mismatch/);

      const rankRow: RawStateCutoffRow = {
        rawState: 'Tamil Nadu',
        counsellingBody: 'TNEA',
        year: 2025,
        round: 'Round 1',
        instituteCode: '1',
        instituteNameRaw: 'CEG Anna University',
        programNameRaw: 'Computer Science and Engineering',
        stateCategoryCode: 'OC',
        closingRank: 450,
        rankKind: 'rank', // Mismatch for score-based TNEA adapter
      };
      const tneaReport = tneaAdapter.validate([rankRow]);
      assert.equal(tneaReport.validRows, 0);
      assert.equal(tneaReport.scoreVsRankSafe, false);
      assert.match(tneaReport.rejectedRows[0].reason, /Metric mismatch/);
    });
  });

  // ── 3. Adapter Registry & Lifecycle ──────────────────────────────────────────

  describe('3. Adapter Registry & Lifecycle', () => {
    it('3.1 registers all 8 state counselling adapters in registry', () => {
      const adapters = getRegisteredAdapters();
      assert.ok(adapters.length >= 8, `Expected >= 8 registered adapters, got ${adapters.length}`);

      const bodies = adapters.map((a) => a.counsellingBody);
      assert.ok(bodies.includes('MHT-CET'));
      assert.ok(bodies.includes('KCET'));
      assert.ok(bodies.includes('TNEA'));
      assert.ok(bodies.includes('WBJEE'));
      assert.ok(bodies.includes('UPTAC'));
      assert.ok(bodies.includes('MAHA-NEET'));
      assert.ok(bodies.includes('KEA-NEET'));
      assert.ok(bodies.includes('TNDME-NEET'));
    });

    it('3.2 retrieves correct adapter via getAdapter()', () => {
      const tnea = getAdapter('Tamil Nadu', 'Engineering');
      assert.ok(tnea);
      assert.equal(tnea?.rankKind, 'score');
      assert.equal(tnea?.scoreMax, 200);

      const mhMed = getAdapter('Maharashtra', 'Medical');
      assert.ok(mhMed);
      assert.equal(mhMed?.counsellingBody, 'MAHA-NEET');
    });

    it('3.3 discovers official files across 2025 and 2024 for all adapters', async () => {
      const adapters = getRegisteredAdapters();
      for (const adapter of adapters) {
        const files2025 = await adapter.discover(2025);
        assert.ok(files2025.length >= 1, `${adapter.counsellingBody} should discover 2025 files`);
        const files2024 = await adapter.discover(2024);
        assert.ok(files2024.length >= 1, `${adapter.counsellingBody} should discover 2024 files`);
      }
    });

    it('3.4 parses raw JSON files into structured cutoff rows', async () => {
      const kcetAdapter = new KarnatakaKcetAdapter();
      const files = await kcetAdapter.discover(2025);
      const { rawBuffer } = await kcetAdapter.fetchOrIngest(files[0]);
      const rows = await kcetAdapter.parse(rawBuffer, files[0]);
      assert.ok(rows.length >= 3);
      for (const r of rows) {
        assert.equal(r.counsellingBody, 'KCET');
        assert.equal(r.rankKind, 'rank');
        assert.ok(r.closingRank && r.closingRank > 0);
      }
    });
  });

  // ── 4. Eligibility Engine State Quota Extensions ─────────────────────────────

  describe('4. Eligibility Engine State Quota Rules', () => {
    it('4.1 allows candidate with matching Home State for Home University quota', () => {
      const student: StudentProfile = {
        exam: 'MHT-CET',
        rank: 15000,
        category: 'OPEN',
        gender: 'male',
        domicileState: 'Maharashtra',
        isPwD: false,
        homeUniversity: 'Home University',
      };

      const eligible = isCandidateEligible(student, {
        quota: 'Home University',
        collegeState: 'Maharashtra',
        seatType: 'OPEN',
        genderPool: 'Gender-Neutral',
      });
      assert.equal(eligible.eligible, true);
    });

    it('4.2 rejects candidate from different state for Home University quota', () => {
      const student: StudentProfile = {
        exam: 'MHT-CET',
        rank: 15000,
        category: 'OPEN',
        gender: 'male',
        domicileState: 'Delhi',
        isPwD: false,
      };

      const eligible = isCandidateEligible(student, {
        quota: 'Home University',
        collegeState: 'Maharashtra',
        seatType: 'OPEN',
        genderPool: 'Gender-Neutral',
      });
      assert.equal(eligible.eligible, false);
      assert.match(eligible.reason || '', /Home University quota requires/);
    });

    it('4.3 verifies Karnataka Article 371-J (HK) sub-reservation eligibility', () => {
      const hkStudent: StudentProfile = {
        exam: 'KCET',
        rank: 8000,
        category: 'OPEN',
        gender: 'male',
        domicileState: 'Karnataka',
        isPwD: false,
        subReservations: ['HK'],
      };

      const eligible = isCandidateEligible(hkStudent, {
        quota: 'Karnataka 371-J (HK)',
        collegeState: 'Karnataka',
        seatType: 'OPEN',
        genderPool: 'Gender-Neutral',
      });
      assert.equal(eligible.eligible, true);

      const nonHkStudent: StudentProfile = {
        exam: 'KCET',
        rank: 8000,
        category: 'OPEN',
        gender: 'male',
        domicileState: 'Karnataka',
        isPwD: false,
      };
      const rejected = isCandidateEligible(nonHkStudent, {
        quota: 'Karnataka 371-J (HK)',
        collegeState: 'Karnataka',
        seatType: 'OPEN',
        genderPool: 'Gender-Neutral',
      });
      assert.equal(rejected.eligible, false);
      assert.match(rejected.reason || '', /Article 371-J/);
    });

    it('4.4 evaluates NEET-UG 85% State Quota vs 15% AIQ correctly', () => {
      const tnMedicalStudent: StudentProfile = {
        exam: 'NEET-UG',
        rank: 12000,
        category: 'OBC-NCL',
        gender: 'female',
        domicileState: 'Tamil Nadu',
        isPwD: false,
        stateQuota: 'State Quota 85%',
      };

      const tnSqEligible = isCandidateEligible(tnMedicalStudent, {
        quota: 'State Quota 85%',
        collegeState: 'Tamil Nadu',
        seatType: 'OBC-NCL',
        genderPool: 'Gender-Neutral',
      });
      assert.equal(tnSqEligible.eligible, true);

      // Same student should also qualify for 15% All India Quota (open to all states)
      const aiqEligible = isCandidateEligible(tnMedicalStudent, {
        quota: 'All India Quota (15%)',
        seatType: 'OBC-NCL',
        genderPool: 'Gender-Neutral',
      });
      assert.equal(aiqEligible.eligible, true);
    });

    it('4.5 isolates score queries from rank rows and rank queries from score rows', () => {
      const scoreStudent: StudentProfile = {
        exam: 'TNEA',
        score: 195.5,
        rankKind: 'score',
        category: 'OPEN',
        gender: 'female',
        domicileState: 'Tamil Nadu',
        isPwD: false,
      };

      // Score student querying rank row -> must be rejected
      const mismatch = isCandidateEligible(scoreStudent, {
        quota: 'State Level',
        collegeState: 'Tamil Nadu',
        seatType: 'OPEN',
        genderPool: 'Gender-Neutral',
        rankKind: 'rank',
      });
      assert.equal(mismatch.eligible, false);
      assert.match(mismatch.reason || '', /Metric mismatch/);
    });
  });

  // ── 5. Score-Based Bucket Classification ─────────────────────────────────────

  describe('5. Score-Based Bucket Logic (TNEA)', () => {
    it('5.1 classifies score comfortably above cutoff (+2.5 pts) as Safe', () => {
      const res = classifyBucketScore(195.0, 192.5);
      assert.equal(res.bucket, 'safe');
      assert.equal(res.excluded, false);
      assert.match(res.how_we_calculated, /comfortably above the cutoff mark/);
    });

    it('5.2 classifies score near cutoff (-0.5 pts) as Target', () => {
      const res = classifyBucketScore(192.0, 192.5);
      assert.equal(res.bucket, 'target');
      assert.equal(res.excluded, false);
      assert.match(res.how_we_calculated, /competitive with the cutoff mark/);
    });

    it('5.3 classifies score within reach (-2.5 pts) as Reach', () => {
      const res = classifyBucketScore(190.0, 192.5);
      assert.equal(res.bucket, 'reach');
      assert.equal(res.excluded, false);
      assert.match(res.how_we_calculated, /within reach of the cutoff mark/);
    });

    it('5.4 excludes score too far below cutoff (-7.5 pts)', () => {
      const res = classifyBucketScore(185.0, 192.5);
      assert.equal(res.excluded, true);
      assert.equal(res.bucket, undefined);
      assert.match(res.how_we_calculated, /below the cutoff mark/);
    });
  });
});
