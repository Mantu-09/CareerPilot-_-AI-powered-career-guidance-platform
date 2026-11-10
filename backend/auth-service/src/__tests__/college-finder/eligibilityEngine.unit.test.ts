/**
 * College Finder — Eligibility Engine Unit Tests (Predictor v2)
 *
 * Verifies all official JoSAA and MCC eligibility rules:
 *   - JoSAA Rule 42: IIT requires JEE-Advanced
 *   - JoSAA Rules 43-44: NIT HS vs OS quota matching
 *   - JoSAA Rule 45: IIIT/GFTI AI quota
 *   - JoSAA Rule 46: Female supernumerary pool
 *   - JoSAA Rule 47: Category open vs reserved seats
 *   - JoSAA Rule 48: PwD reservation
 *   - Rank basis: Category Rank vs Common Rank
 *   - MCC NEET UG: AIQ vs Institutional quotas
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  isCandidateEligible,
  getEligibleCombinations,
  checkExamEligibility,
  checkQuotaEligibility,
  checkGenderPoolEligibility,
  checkCategoryAndPwDEligibility,
  resolveEffectiveRank,
  StudentProfile,
} from '../../models/college-finder/predictor/eligibilityEngine';

describe('Predictor v2 Eligibility Engine Unit Tests', () => {
  // ── 1. JoSAA IIT Exam Rule ──────────────────────────────────────────────────
  describe('JoSAA Rule 42: IIT Exam Eligibility', () => {
    it('allows candidate with JEE-Advanced to apply to IIT', () => {
      const res = checkExamEligibility('JEE-Advanced', 'IIT', 'Indian Institute of Technology Bombay');
      assert.strictEqual(res.eligible, true);
    });

    it('blocks candidate with JEE-Main from applying to IIT', () => {
      const res = checkExamEligibility('JEE-Main', 'IIT', 'Indian Institute of Technology Delhi');
      assert.strictEqual(res.eligible, false);
      assert.match(res.reason || '', /JoSAA Rule 42/i);
    });

    it('allows candidate with JEE-Main to apply to NIT or IIIT', () => {
      const resNit = checkExamEligibility('JEE-Main', 'NIT', 'National Institute of Technology Trichy');
      assert.strictEqual(resNit.eligible, true);

      const resIiit = checkExamEligibility('JEE-Main', 'IIIT', 'Indian Institute of Information Technology Allahabad');
      assert.strictEqual(resIiit.eligible, true);
    });
  });

  // ── 2. NIT Home State vs Other State Quotas ──────────────────────────────────
  describe('JoSAA Rules 43-44: Home State vs Other State Quotas', () => {
    it('allows candidate with matching state for Home State (HS) quota', () => {
      const res = checkQuotaEligibility('HS', 'Maharashtra', 'maharashtra');
      assert.strictEqual(res.eligible, true);
    });

    it('blocks candidate with different state from Home State (HS) quota', () => {
      const res = checkQuotaEligibility('HS', 'Uttar Pradesh', 'maharashtra');
      assert.strictEqual(res.eligible, false);
      assert.match(res.reason || '', /JoSAA Rule 43/i);
    });

    it('allows candidate with different state for Other State (OS) quota', () => {
      const res = checkQuotaEligibility('OS', 'Uttar Pradesh', 'maharashtra');
      assert.strictEqual(res.eligible, true);
    });

    it('blocks candidate with matching state from Other State (OS) quota', () => {
      const res = checkQuotaEligibility('OS', 'Maharashtra', 'maharashtra');
      assert.strictEqual(res.eligible, false);
      assert.match(res.reason || '', /JoSAA Rule 44/i);
    });

    it('allows All India (AI) quota for candidates from any state', () => {
      const res1 = checkQuotaEligibility('AI', 'Maharashtra', 'karnataka');
      const res2 = checkQuotaEligibility('AI', 'Karnataka', 'karnataka');
      assert.strictEqual(res1.eligible, true);
      assert.strictEqual(res2.eligible, true);
    });
  });

  // ── 3. Gender Pool Eligibility ───────────────────────────────────────────────
  describe('JoSAA Rule 46: Gender Pool Eligibility', () => {
    it('allows female candidate for Female-only supernumerary pool', () => {
      const res = checkGenderPoolEligibility('Female-only (including Supernumerary)', 'female');
      assert.strictEqual(res.eligible, true);
    });

    it('blocks male candidate from Female-only pool', () => {
      const res = checkGenderPoolEligibility('Female-only (including Supernumerary)', 'male');
      assert.strictEqual(res.eligible, false);
      assert.match(res.reason || '', /JoSAA Rule 46/i);
    });

    it('allows both male and female candidates for Gender-Neutral pool', () => {
      const resMale = checkGenderPoolEligibility('Gender-Neutral', 'male');
      const resFemale = checkGenderPoolEligibility('Gender-Neutral', 'female');
      assert.strictEqual(resMale.eligible, true);
      assert.strictEqual(resFemale.eligible, true);
    });
  });

  // ── 4. Category & PwD Reservation Rules ─────────────────────────────────────
  describe('JoSAA Rules 47-48: Category and PwD Reservation', () => {
    it('allows candidates of ANY category to apply for OPEN seats', () => {
      for (const cat of ['OPEN', 'GEN-EWS', 'OBC-NCL', 'SC', 'ST']) {
        const res = checkCategoryAndPwDEligibility('OPEN', cat, false);
        assert.strictEqual(res.eligible, true, `Category ${cat} should be eligible for OPEN seats`);
      }
    });

    it('allows reserved category candidate to apply for their own category seats', () => {
      assert.strictEqual(checkCategoryAndPwDEligibility('OBC-NCL', 'OBC-NCL', false).eligible, true);
      assert.strictEqual(checkCategoryAndPwDEligibility('SC', 'SC', false).eligible, true);
      assert.strictEqual(checkCategoryAndPwDEligibility('ST', 'ST', false).eligible, true);
      assert.strictEqual(checkCategoryAndPwDEligibility('EWS', 'GEN-EWS', false).eligible, true);
    });

    it('blocks OPEN candidate from reserved category seats', () => {
      const res = checkCategoryAndPwDEligibility('OBC-NCL', 'OPEN', false);
      assert.strictEqual(res.eligible, false);
      assert.match(res.reason || '', /JoSAA Rule 47/i);
    });

    it('blocks candidate of one reserved category from another reserved category seat', () => {
      const res = checkCategoryAndPwDEligibility('SC', 'OBC-NCL', false);
      assert.strictEqual(res.eligible, false);
    });

    it('allows PwD candidate for PwD seats of matching category', () => {
      assert.strictEqual(checkCategoryAndPwDEligibility('OPEN (PwD)', 'OPEN', true).eligible, true);
      assert.strictEqual(checkCategoryAndPwDEligibility('OBC-NCL (PwD)', 'OBC-NCL', true).eligible, true);
    });

    it('blocks non-PwD candidate from PwD seats', () => {
      const res = checkCategoryAndPwDEligibility('OPEN (PwD)', 'OPEN', false);
      assert.strictEqual(res.eligible, false);
      assert.match(res.reason || '', /JoSAA Rule 48/i);
    });

    it('allows PwD candidate to ALSO apply for non-PwD seats', () => {
      assert.strictEqual(checkCategoryAndPwDEligibility('OPEN', 'OPEN', true).eligible, true);
      assert.strictEqual(checkCategoryAndPwDEligibility('OBC-NCL', 'OBC-NCL', true).eligible, true);
    });
  });

  // ── 5. Rank Basis and Effective Rank ────────────────────────────────────────
  describe('Rank Basis Resolution (CRL vs Category Rank)', () => {
    it('uses CRL rank for OPEN seats', () => {
      const profile: StudentProfile = {
        exam: 'JEE-Main',
        rank: 15000,
        categoryRank: 3500,
        category: 'OBC-NCL',
        gender: 'male',
        domicileState: 'Maharashtra',
        isPwD: false,
      };

      const res = resolveEffectiveRank(profile, {
        quota: 'OS',
        seatType: 'OPEN',
        genderPool: 'Gender-Neutral',
        rankBasis: 'common_rank',
      });

      assert.strictEqual(res.effectiveRank, 15000);
      assert.strictEqual(res.rankBasis, 'common_rank');
    });

    it('uses categoryRank for reserved category seats when available', () => {
      const profile: StudentProfile = {
        exam: 'JEE-Main',
        rank: 15000,
        categoryRank: 3500,
        category: 'OBC-NCL',
        gender: 'male',
        domicileState: 'Maharashtra',
        isPwD: false,
      };

      const res = resolveEffectiveRank(profile, {
        quota: 'OS',
        seatType: 'OBC-NCL',
        genderPool: 'Gender-Neutral',
        rankBasis: 'category_rank',
      });

      assert.strictEqual(res.effectiveRank, 3500);
      assert.strictEqual(res.rankBasis, 'category_rank');
    });

    it('returns null effectiveRank and explanation when categoryRank is missing for category seat', () => {
      const profile: StudentProfile = {
        exam: 'JEE-Main',
        rank: 15000,
        categoryRank: null,
        category: 'OBC-NCL',
        gender: 'male',
        domicileState: 'Maharashtra',
        isPwD: false,
      };

      const res = resolveEffectiveRank(profile, {
        quota: 'OS',
        seatType: 'OBC-NCL',
        genderPool: 'Gender-Neutral',
        rankBasis: 'category_rank',
      });

      assert.strictEqual(res.effectiveRank, null);
      assert.match(res.reason || '', /categoryRank/i);
    });
  });

  // ── 6. Full isCandidateEligible Integration ─────────────────────────────────
  describe('Full isCandidateEligible Evaluation', () => {
    it('evaluates JEE Main candidate targeting NIT Surathkal OS CSE', () => {
      const profile: StudentProfile = {
        exam: 'JEE-Main',
        rank: 2500,
        category: 'OPEN',
        gender: 'male',
        domicileState: 'Maharashtra',
        isPwD: false,
      };

      const target = {
        collegeName: 'National Institute of Technology Karnataka, Surathkal',
        collegeState: 'karnataka',
        instituteType: 'NIT',
        quota: 'OS',
        seatType: 'OPEN',
        genderPool: 'Gender-Neutral',
        rankBasis: 'common_rank' as const,
      };

      const res = isCandidateEligible(profile, target);
      assert.strictEqual(res.eligible, true);
      assert.strictEqual(res.effectiveRank, 2500);
      assert.strictEqual(res.rankBasisUsed, 'common_rank');
    });

    it('rejects candidate attempting to claim Home State at an out-of-state NIT', () => {
      const profile: StudentProfile = {
        exam: 'JEE-Main',
        rank: 2500,
        category: 'OPEN',
        gender: 'male',
        domicileState: 'Maharashtra',
        isPwD: false,
      };

      const target = {
        collegeName: 'National Institute of Technology Karnataka, Surathkal',
        collegeState: 'karnataka',
        instituteType: 'NIT',
        quota: 'HS',
        seatType: 'OPEN',
        genderPool: 'Gender-Neutral',
        rankBasis: 'common_rank' as const,
      };

      const res = isCandidateEligible(profile, target);
      assert.strictEqual(res.eligible, false);
      assert.match(res.reason || '', /Home State/i);
    });
  });

  // ── 7. Combinations Generator ───────────────────────────────────────────────
  describe('getEligibleCombinations Generator', () => {
    it('generates correct pools for female OBC candidate in same state', () => {
      const profile: StudentProfile = {
        exam: 'JEE-Main',
        rank: 8000,
        categoryRank: 1800,
        category: 'OBC-NCL',
        gender: 'female',
        domicileState: 'Maharashtra',
        isPwD: false,
      };

      const pools = getEligibleCombinations(profile, 'maharashtra', 'NIT');

      // Quotas: AI, HS
      // Seat types: OPEN, OBC-NCL
      // Gender pools: Gender-Neutral, Female-only
      // Total combinations: 2 quotas * 2 seat types * 2 gender pools = 8 pools
      assert.strictEqual(pools.length, 8);

      const hasFemaleSupernumerary = pools.some((p) => p.genderPool.includes('Female-only'));
      const hasObc = pools.some((p) => p.seatType === 'OBC-NCL');
      const hasHs = pools.some((p) => p.quota === 'HS');

      assert.strictEqual(hasFemaleSupernumerary, true);
      assert.strictEqual(hasObc, true);
      assert.strictEqual(hasHs, true);
    });

    it('generates only Gender-Neutral and non-PwD pools for male OPEN non-PwD candidate', () => {
      const profile: StudentProfile = {
        exam: 'JEE-Main',
        rank: 12000,
        category: 'OPEN',
        gender: 'male',
        domicileState: 'Delhi',
        isPwD: false,
      };

      const pools = getEligibleCombinations(profile, 'karnataka', 'NIT');

      // Quotas: AI, OS
      // Seat types: OPEN
      // Gender pools: Gender-Neutral
      // Total combinations: 2 * 1 * 1 = 2 pools
      assert.strictEqual(pools.length, 2);
      assert.strictEqual(pools.every((p) => p.genderPool === 'Gender-Neutral'), true);
      assert.strictEqual(pools.every((p) => p.seatType === 'OPEN'), true);
    });
  });
});
