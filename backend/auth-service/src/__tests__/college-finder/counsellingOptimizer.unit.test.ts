/**
 * College Finder — Choice List Optimizer Unit Tests (Phase 5)
 *
 * Verifies:
 *   1. Monotonic preference ordering (higher utility choice is placed higher in the choice sheet).
 *   2. Dominated choice pruning (unviable dominated choices removed).
 *   3. Pinned choice preservation (pinned choices cannot be dominated or dropped).
 *   4. Safety cushion constraint (at least minLikelyChoices or >= 95% total seat chance).
 *   5. No duplicate choices on natural key.
 *   6. Marginal probability formulation (P(ended up with choice k) = P_k * prod_{j<k}(1 - P_j)).
 *   7. Hard exclusion filters (states to avoid, branches to exclude).
 *   8. Missing data weight redistribution (fee/placement weights safely zeroed and redistributed).
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  buildOptimizedChoiceList,
  computeChoiceUtility,
  isChoiceDominated,
  CandidateProgram,
  UserCounsellingPreferences,
  INDEPENDENT_APPROXIMATION_DISCLAIMER,
} from '../../models/college-finder/counselling/choiceListOptimizer';

describe('Choice List Optimizer Unit Tests (Phase 5 Task 2)', () => {
  const baseCandidate = (overrides: Partial<CandidateProgram>): CandidateProgram => ({
    collegeId: '00000000-0000-0000-0000-000000000001',
    collegeName: 'Test National Institute of Technology',
    state: 'Rajasthan',
    programName: 'Computer Science and Engineering (4 Years)',
    branchGroup: 'CSE',
    quota: 'OS',
    seatType: 'OPEN',
    genderPool: 'Gender-Neutral',
    admissionProbability: 0.50,
    probabilityBand: 'borderline',
    nirfRank: 20,
    tier: 'Tier 1',
    tuitionFeeYear1: 150000,
    medianSalary: 1400000,
    isPinned: false,
    ...overrides,
  });

  const basePrefs: UserCounsellingPreferences = {
    weights: { branch: 0.40, prestige: 0.30, location: 0.15, fees: 0.05, placement: 0.10 },
    homeState: 'Rajasthan',
    preferredStates: ['Rajasthan', 'Delhi'],
    minLikelyChoices: 3,
    maxListLength: 20,
  };

  it('1. Computes monotonic preference utilities accurately', () => {
    const topChoice = baseCandidate({
      collegeName: 'IIT Bombay',
      nirfRank: 3,
      programName: 'Computer Science and Engineering (4 Years)',
      admissionProbability: 0.25,
      probabilityBand: 'unlikely',
    });

    const midChoice = baseCandidate({
      collegeName: 'NIT Trichy',
      nirfRank: 9,
      programName: 'Mechanical Engineering (4 Years)',
      admissionProbability: 0.70,
      probabilityBand: 'likely',
    });

    const { utilityScore: uTop } = computeChoiceUtility(topChoice, basePrefs);
    const { utilityScore: uMid } = computeChoiceUtility(midChoice, basePrefs);

    assert.ok(uTop > uMid, `Expected top choice utility (${uTop}) > mid choice utility (${uMid})`);
  });

  it('2. Ordering strictly follows preference utility (Expected-Utility counselling truth)', () => {
    const c1 = baseCandidate({
      collegeId: '11111111-1111-1111-1111-111111111111',
      collegeName: 'Dream College (High Utility, Reach)',
      nirfRank: 2,
      admissionProbability: 0.20,
      probabilityBand: 'unlikely',
    });

    const c2 = baseCandidate({
      collegeId: '22222222-2222-2222-2222-222222222222',
      collegeName: 'Target College (Moderate Utility, Target)',
      nirfRank: 15,
      admissionProbability: 0.60,
      probabilityBand: 'likely',
    });

    const c3 = baseCandidate({
      collegeId: '33333333-3333-3333-3333-333333333333',
      collegeName: 'Safe College (Lower Utility, Safe)',
      nirfRank: 40,
      admissionProbability: 0.90,
      probabilityBand: 'very_likely',
    });

    const result = buildOptimizedChoiceList([c3, c1, c2], basePrefs);

    assert.strictEqual(result.choices.length, 3);
    assert.strictEqual(result.choices[0].collegeName, 'Dream College (High Utility, Reach)', 'Choice #1 must be the highest utility choice');
    assert.strictEqual(result.choices[1].collegeName, 'Target College (Moderate Utility, Target)', 'Choice #2 must follow utility order');
    assert.strictEqual(result.choices[2].collegeName, 'Safe College (Lower Utility, Safe)', 'Choice #3 must be safe option below');
    assert.ok(result.choices[0].utilityScore >= result.choices[1].utilityScore);
    assert.ok(result.choices[1].utilityScore >= result.choices[2].utilityScore);
  });

  it('3. Prunes strictly dominated choices while protecting pinned choices', () => {
    const cGood = baseCandidate({
      collegeId: 'aaa-1',
      collegeName: 'Superior Option',
      programName: 'Computer Science and Engineering',
      branchGroup: 'CSE',
      tier: 'Tier 1',
      nirfRank: 10,
      admissionProbability: 0.80,
    });

    const cDominated = baseCandidate({
      collegeId: 'aaa-2',
      collegeName: 'Inferior Option',
      programName: 'Computer Science and Engineering',
      branchGroup: 'CSE',
      tier: 'Tier 1',
      nirfRank: 25,
      admissionProbability: 0.40, // lower chance AND lower utility in same branch & tier!
    });

    const cPinnedDominated = baseCandidate({
      collegeId: 'aaa-3',
      collegeName: 'Pinned Inferior Option',
      programName: 'Computer Science and Engineering',
      branchGroup: 'CSE',
      tier: 'Tier 1',
      nirfRank: 28,
      admissionProbability: 0.35,
      isPinned: true, // User pinned this explicitly!
    });

    const uGood = computeChoiceUtility(cGood, basePrefs).utilityScore;
    const uDom = computeChoiceUtility(cDominated, basePrefs).utilityScore;
    const uPinned = computeChoiceUtility(cPinnedDominated, basePrefs).utilityScore;

    assert.ok(isChoiceDominated(cGood, cDominated, uGood, uDom), 'Choice should be recognized as dominated');
    assert.strictEqual(isChoiceDominated(cGood, cPinnedDominated, uGood, uPinned), false, 'Pinned choice must NEVER be dominated');

    const result = buildOptimizedChoiceList([cGood, cDominated, cPinnedDominated], basePrefs);
    const names = result.choices.map(c => c.collegeName);

    assert.ok(names.includes('Superior Option'));
    assert.ok(names.includes('Pinned Inferior Option'), 'Pinned choice must be preserved in output');
    assert.strictEqual(names.includes('Inferior Option'), false, 'Dominated choice must be pruned from final sheet');
  });

  it('4. Enforces safety cushion constraint (at least minLikelyChoices)', () => {
    // 5 reach choices followed by 3 safe choices
    const reachChoices = Array.from({ length: 5 }, (_, i) =>
      baseCandidate({
        collegeId: `reach-${i}`,
        collegeName: `Reach Institute ${i + 1}`,
        nirfRank: i + 1,
        admissionProbability: 0.15,
        probabilityBand: 'unlikely',
      }),
    );

    const safeChoices = Array.from({ length: 4 }, (_, i) =>
      baseCandidate({
        collegeId: `safe-${i}`,
        collegeName: `Safe Institute ${i + 1}`,
        nirfRank: 30 + i,
        admissionProbability: 0.88,
        probabilityBand: 'likely',
      }),
    );

    const result = buildOptimizedChoiceList([...reachChoices, ...safeChoices], {
      ...basePrefs,
      minLikelyChoices: 3,
      maxListLength: 6,
    });

    assert.ok(result.likelyOrBetterCount >= 3, `Expected >= 3 likely choices, got ${result.likelyOrBetterCount}`);
    assert.ok(result.totalSeatProbability >= 0.90, `Total seat probability should be high, got ${result.totalSeatProbability}`);
  });

  it('5. Strictly eliminates duplicate choices on natural key', () => {
    const c1 = baseCandidate({
      collegeId: 'dup-1',
      programName: 'Computer Science and Engineering',
      quota: 'OS',
      seatType: 'OPEN',
      genderPool: 'Gender-Neutral',
    });

    // Identical duplicate
    const c2 = baseCandidate({
      collegeId: 'dup-1',
      programName: 'Computer Science and Engineering',
      quota: 'OS',
      seatType: 'OPEN',
      genderPool: 'Gender-Neutral',
    });

    const result = buildOptimizedChoiceList([c1, c2], basePrefs);
    assert.strictEqual(result.choices.length, 1, 'Duplicate choice must be deduplicated to exactly 1');
  });

  it('6. Calculates marginal allotment probability and preserves mathematical invariants', () => {
    const c1 = baseCandidate({ collegeId: '1', admissionProbability: 0.50 });
    const c2 = baseCandidate({ collegeId: '2', admissionProbability: 0.50 });
    const c3 = baseCandidate({ collegeId: '3', admissionProbability: 0.50 });

    const result = buildOptimizedChoiceList([c1, c2, c3], basePrefs);

    // Marginal probabilities:
    // P1 = 0.50
    // P2 = 0.50 * (1 - 0.50) = 0.25
    // P3 = 0.50 * (1 - 0.50) * (1 - 0.50) = 0.125
    // Sum = 0.875, Cumulative at 3 = 0.875
    assert.strictEqual(result.choices[0].marginalProbability, 0.5);
    assert.strictEqual(result.choices[1].marginalProbability, 0.25);
    assert.strictEqual(result.choices[2].marginalProbability, 0.125);
    assert.strictEqual(result.totalSeatProbability, 0.875);
    assert.strictEqual(result.choices[2].cumulativeProbability, 0.875);
    assert.strictEqual(result.disclaimer, INDEPENDENT_APPROXIMATION_DISCLAIMER);
  });

  it('7. Enforces hard exclusion filters for states and branches', () => {
    const cNormal = baseCandidate({ collegeId: 'n1', state: 'Rajasthan', programName: 'CSE' });
    const cAvoidState = baseCandidate({ collegeId: 'a1', state: 'Assam', programName: 'CSE' });
    const cAvoidBranch = baseCandidate({ collegeId: 'b1', state: 'Rajasthan', programName: 'Mining Engineering' });

    const result = buildOptimizedChoiceList([cNormal, cAvoidState, cAvoidBranch], {
      ...basePrefs,
      excludedStates: ['Assam'],
      excludedBranches: ['Mining'],
    });

    assert.strictEqual(result.choices.length, 1);
    assert.strictEqual(result.choices[0].collegeId, 'n1');
  });

  it('8. Safely redistributes weights when fee or placement data is absent', () => {
    const choiceWithData = baseCandidate({ tuitionFeeYear1: 200000, medianSalary: 1500000 });
    const choiceWithoutData = baseCandidate({ tuitionFeeYear1: null, medianSalary: null });

    const { utilityScore: u1, breakdown: b1 } = computeChoiceUtility(choiceWithData, basePrefs);
    const { utilityScore: u2, breakdown: b2 } = computeChoiceUtility(choiceWithoutData, basePrefs);

    assert.ok(!isNaN(u1) && u1 > 0);
    assert.ok(!isNaN(u2) && u2 > 0);
    assert.strictEqual(b2.feeScore, null);
    assert.strictEqual(b2.placementScore, null);
    // Effective weights without fee and placement must sum to 1.0
    const effSum = b2.effectiveWeights.branch + b2.effectiveWeights.prestige + b2.effectiveWeights.location;
    assert.ok(Math.abs(effSum - 1.0) < 0.001, `Effective weights should sum to 1.0, got ${effSum}`);
  });
});
