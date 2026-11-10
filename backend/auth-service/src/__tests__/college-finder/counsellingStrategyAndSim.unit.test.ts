/**
 * College Finder — Round Strategy Advisor & Outcome Simulator Tests (Phase 5)
 *
 * Verifies:
 *   1. Strategy Advisor evaluates Freeze, Float, and Slide under official governance.
 *   2. JoSAA Rule 52 guarantees 0% risk of losing current seat on Float/Slide.
 *   3. MCC Free Exit evaluated correctly for Round 1.
 *   4. Monte Carlo Simulator produces monotonic distribution bounds and valid probabilities.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  evaluateRoundStrategy,
  RoundStrategyInput,
} from '../../models/college-finder/counselling/roundStrategyAdvisor';
import {
  simulateChoiceListOutcomes,
  SimChoiceInput,
} from '../../models/college-finder/counselling/outcomeSimulator';

describe('Round Strategy Advisor Unit Tests (Phase 5 Task 3)', () => {
  const sampleChoices = [
    { position: 1, collegeName: 'IIT Bombay', programName: 'CSE', admissionProbability: 0.10, probabilityBand: 'long_shot' },
    { position: 2, collegeName: 'IIT Delhi', programName: 'CSE', admissionProbability: 0.15, probabilityBand: 'unlikely' },
    { position: 3, collegeName: 'IIT Madras', programName: 'CSE', admissionProbability: 0.25, probabilityBand: 'unlikely' },
    { position: 4, collegeName: 'IIT Madras', programName: 'EE', admissionProbability: 0.60, probabilityBand: 'likely' },
    { position: 5, collegeName: 'NIT Trichy', programName: 'CSE', admissionProbability: 0.85, probabilityBand: 'very_likely' },
  ];

  it('1. Advises Freeze when candidate is allotted their Choice #1', () => {
    const input: RoundStrategyInput = {
      authority: 'JoSAA',
      currentRound: 1,
      totalRounds: 5,
      allottedChoicePosition: 1,
      allottedCollegeName: 'IIT Bombay',
      allottedProgramName: 'CSE',
      choiceList: sampleChoices,
    };

    const advice = evaluateRoundStrategy(input);

    assert.strictEqual(advice.isAllotted, true);
    assert.strictEqual(advice.higherChoicesCount, 0);
    assert.strictEqual(advice.overallUpgradeProbability, 0);
    const freezeOption = advice.options.find(o => o.optionKey === 'freeze');
    assert.ok(freezeOption, 'Must include Freeze option');
    assert.ok(freezeOption.recommendationCondition.includes('Choice #1'));
    assert.strictEqual(advice.options.some(o => o.optionKey === 'float'), false, 'Cannot Float when allotted choice #1');
  });

  it('2. Evaluates Float with 0% risk of losing current seat under JoSAA Rule 52', () => {
    const input: RoundStrategyInput = {
      authority: 'JoSAA',
      currentRound: 2,
      totalRounds: 5,
      allottedChoicePosition: 4, // IIT Madras EE
      allottedCollegeName: 'IIT Madras',
      allottedProgramName: 'EE',
      choiceList: sampleChoices,
    };

    const advice = evaluateRoundStrategy(input);

    assert.strictEqual(advice.isAllotted, true);
    assert.strictEqual(advice.higherChoicesCount, 3);
    assert.ok(advice.overallUpgradeProbability > 0, 'Upgrade probability must be positive');

    const floatOption = advice.options.find(o => o.optionKey === 'float');
    assert.ok(floatOption, 'Must include Float option');
    assert.strictEqual(floatOption.riskOfLosingCurrentSeat, 0, 'Float carries 0% risk of seat loss under Rule 52');
    assert.ok(floatOption.governanceRule.includes('52'));
    assert.ok(floatOption.mandatoryRequirements.some(r => r.includes('Seat Acceptance Fee')));
  });

  it('3. Generates Slide option when higher choices exist in the same institute', () => {
    const input: RoundStrategyInput = {
      authority: 'JoSAA',
      currentRound: 2,
      totalRounds: 5,
      allottedChoicePosition: 4, // IIT Madras EE (Choice 3 is IIT Madras CSE!)
      allottedCollegeName: 'IIT Madras',
      allottedProgramName: 'EE',
      choiceList: sampleChoices,
    };

    const advice = evaluateRoundStrategy(input);

    const slideOption = advice.options.find(o => o.optionKey === 'slide');
    assert.ok(slideOption, 'Must offer Slide option when same-institute higher choices exist');
    assert.ok(advice.sameCollegeUpgradeProbability > 0);
    assert.strictEqual(slideOption.riskOfLosingCurrentSeat, 0);
    assert.ok(slideOption.title.includes('IIT Madras'));
  });

  it('4. Provides automatic progression advice for unallotted candidates', () => {
    const input: RoundStrategyInput = {
      authority: 'JoSAA',
      currentRound: 1,
      totalRounds: 5,
      allottedChoicePosition: null,
      choiceList: sampleChoices,
    };

    const advice = evaluateRoundStrategy(input);

    assert.strictEqual(advice.isAllotted, false);
    assert.strictEqual(advice.currentSeat, null);
    assert.ok(advice.overallUpgradeProbability > 0);
    const waitOption = advice.options.find(o => o.optionKey === 'wait');
    assert.ok(waitOption);
  });

  it('5. Evaluates MCC Round 1 Free Exit policy accurately', () => {
    const input: RoundStrategyInput = {
      authority: 'MCC',
      currentRound: 1,
      totalRounds: 4,
      allottedChoicePosition: 2,
      allottedCollegeName: 'VMMC New Delhi',
      allottedProgramName: 'MBBS',
      choiceList: [
        { position: 1, collegeName: 'AIIMS New Delhi', programName: 'MBBS', admissionProbability: 0.10, probabilityBand: 'long_shot' },
        { position: 2, collegeName: 'VMMC New Delhi', programName: 'MBBS', admissionProbability: 0.65, probabilityBand: 'likely' },
      ],
    };

    const advice = evaluateRoundStrategy(input);

    const freeExit = advice.options.find(o => o.optionKey === 'free_exit');
    assert.ok(freeExit, 'MCC Round 1 must offer Free Exit');
    assert.ok(freeExit.governanceRule.includes('Free Exit Policy'));
    const upgrade = advice.options.find(o => o.optionKey === 'upgrade');
    assert.ok(upgrade, 'MCC Round 1 must offer Willingness for Round 2 upgrade');
  });
});

describe('Monte Carlo Outcome Simulator Unit Tests (Phase 5 Task 4)', () => {
  const testSimChoices: SimChoiceInput[] = [
    { position: 1, collegeName: 'Choice 1 (Reach)', programName: 'CSE', admissionProbability: 0.15 },
    { position: 2, collegeName: 'Choice 2 (Target)', programName: 'CSE', admissionProbability: 0.45 },
    { position: 3, collegeName: 'Choice 3 (Target)', programName: 'ECE', admissionProbability: 0.60 },
    { position: 4, collegeName: 'Choice 4 (Safe)', programName: 'ME', admissionProbability: 0.85 },
    { position: 5, collegeName: 'Choice 5 (Very Safe)', programName: 'Civil', admissionProbability: 0.95 },
  ];

  it('1. Produces valid probabilities satisfying monotonic distribution invariants', () => {
    const outcome = simulateChoiceListOutcomes(testSimChoices, 5000, 1000);

    assert.ok(outcome.totalRuns === 1000);
    assert.ok(outcome.anySeatProbability >= 0 && outcome.anySeatProbability <= 1.0);
    assert.ok(outcome.top3Probability >= 0 && outcome.top3Probability <= 1.0);
    assert.ok(outcome.top5Probability >= 0 && outcome.top5Probability <= 1.0);

    // Monotonic subset property: Top 3 <= Top 5 <= Top 10 <= Any Seat
    assert.ok(
      outcome.top3Probability <= outcome.top5Probability,
      `Top 3 (${outcome.top3Probability}) must be <= Top 5 (${outcome.top5Probability})`,
    );
    assert.ok(
      outcome.top5Probability <= outcome.anySeatProbability,
      `Top 5 (${outcome.top5Probability}) must be <= Any Seat (${outcome.anySeatProbability})`,
    );

    // Expected choice rank must be between 1 and total choices
    assert.ok(outcome.expectedChoiceRank >= 1.0 && outcome.expectedChoiceRank <= 5.0);
  });

  it('2. Histogram distribution sums to 1.0', () => {
    const outcome = simulateChoiceListOutcomes(testSimChoices, 5000, 1000);

    let sumProb = 0;
    let sumCount = 0;
    for (const h of outcome.histogram) {
      sumProb += h.probability;
      sumCount += h.count;
    }

    assert.strictEqual(sumCount, 1000, 'Sum of histogram counts must equal total simulation runs');
    assert.ok(Math.abs(sumProb - 1.0) < 0.01, `Sum of histogram probabilities must be 1.0, got ${sumProb}`);
  });

  it('3. Handles empty choice list gracefully without throwing', () => {
    const outcome = simulateChoiceListOutcomes([], 5000, 500);
    assert.strictEqual(outcome.anySeatProbability, 0);
    assert.strictEqual(outcome.top3Probability, 0);
    assert.strictEqual(outcome.histogram[0].bucket, 'No Allotment');
    assert.strictEqual(outcome.histogram[0].probability, 1.0);
  });
});
