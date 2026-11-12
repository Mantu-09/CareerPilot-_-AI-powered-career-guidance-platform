import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import sequelize from '../../config/database';
import { assertAllowedDb } from '../../models/college-finder/db-helpers';
import { runAgentV2Tool } from '../../services/college-finder/cfAgentV2Tools';
import { calculateDegreeRoi } from '../../services/college-finder/roiCalculator';

describe('Agent v2 All 12 Tools + calculateDegreeRoi Smoke Suite', () => {
  const ctx = { userId: '00000000-0000-0000-0000-000000000001', collegeSlug: 'indian-institute-of-technology-bombay' };

  after(async () => {
    await sequelize.close();
  });

  it('executes calculateDegreeRoi directly with finite loan & repayment outputs', () => {
    const roi = calculateDegreeRoi({
      annualTuitionFeeInr: 200000,
      medianSalaryInr: 2100000,
      durationYears: 4,
      downPaymentInr: 100000,
      annualInterestRatePct: 8.5,
      tenureYears: 7,
    });
    assert.equal(roi.cost.totalCostInr, 800000);
    assert.equal(roi.loan.principalInr, 700000);
    assert.ok(Number.isFinite(roi.loan.monthlyEmiInr) && roi.loan.monthlyEmiInr > 0);
    assert.ok(roi.yearsToRepayRatio !== null && roi.yearsToRepayRatio > 0);
    assert.ok(roi.provenance.selfDeclaredNotice.length > 0);
  });

  it('executes all 12 Agent v2 tools cleanly against carrierpilot_test without SQL/runtime errors', async () => {
    await assertAllowedDb('agentV2All12Tools.test', sequelize);

    const searchRes = await runAgentV2Tool('search_colleges', { q: 'Bombay', state: 'maharashtra', limit: 5 }, ctx);
    assert.equal(searchRes.toolName, 'search_colleges');
    assert.ok(Array.isArray(searchRes.data.colleges) && searchRes.data.colleges.length > 0);

    const getRes = await runAgentV2Tool('get_college', { slug: 'indian-institute-of-technology-bombay' }, ctx);
    assert.equal(getRes.toolName, 'get_college');
    assert.equal(getRes.data.found, true);

    const predictRes = await runAgentV2Tool('predict_chances', {
      exam: 'JEE-Main',
      rank: 15000,
      category: 'OPEN',
      homeState: 'Delhi',
    }, ctx);
    assert.equal(predictRes.toolName, 'predict_chances');
    assert.ok(Array.isArray(predictRes.data.options));

    const whatIfRes = await runAgentV2Tool('what_if', {
      exam: 'JEE-Main',
      baseRank: 20000,
      scenarioRank: 12000,
      category: 'OPEN',
      homeState: 'Maharashtra',
    }, ctx);
    assert.equal(whatIfRes.toolName, 'what_if');
    assert.equal(whatIfRes.data.rankDelta, 8000);
    assert.equal(whatIfRes.data.improvement, true);

    const choiceRes = await runAgentV2Tool('build_choice_list', {
      exam: 'JEE-Main',
      rank: 15000,
      category: 'OPEN',
      homeState: 'Delhi',
      maxChoices: 10,
    }, ctx);
    assert.equal(choiceRes.toolName, 'build_choice_list');
    assert.ok(Array.isArray(choiceRes.data.choices) && choiceRes.data.choices.length > 0);

    const roiRes = await runAgentV2Tool('get_roi', {
      name: 'indian-institute-of-technology-bombay',
      annualInterestRatePct: 8.5,
      tenureYears: 7,
    }, ctx);
    assert.equal(roiRes.toolName, 'get_roi');
    assert.equal(roiRes.data.found, true);
    assert.ok(Number.isFinite(roiRes.data.loan.monthlyEmiInr));

    const placeRes = await runAgentV2Tool('get_placements', {
      name: 'indian-institute-of-technology-bombay',
    }, ctx);
    assert.equal(placeRes.toolName, 'get_placements');
    assert.ok(typeof placeRes.data.found === 'boolean');

    const cmpRes = await runAgentV2Tool('compare_colleges', {
      slugs: ['indian-institute-of-technology-bombay', 'indian-institute-of-technology-delhi'],
    }, ctx);
    assert.equal(cmpRes.toolName, 'compare_colleges');
    assert.equal(cmpRes.data.count, 2);

    const recRes = await runAgentV2Tool('check_recognition', {
      name: 'indian-institute-of-technology-bombay',
    }, ctx);
    assert.equal(recRes.toolName, 'check_recognition');
    assert.equal(recRes.data.found, true);

    const calRes = await runAgentV2Tool('get_calendar', { examCode: 'JEE-Main' }, ctx);
    assert.equal(calRes.toolName, 'get_calendar');
    assert.ok(Array.isArray(calRes.data.events));

    const trendRes = await runAgentV2Tool('explain_cutoff_trend', {
      collegeSlug: 'indian-institute-of-technology-bombay',
    }, ctx);
    assert.equal(trendRes.toolName, 'explain_cutoff_trend');
    assert.ok(trendRes.data.totalDataPoints > 0);

    const trustRes = await runAgentV2Tool('get_trust_receipt', {
      slug: 'indian-institute-of-technology-bombay',
    }, ctx);
    assert.equal(trustRes.toolName, 'get_trust_receipt');
    assert.equal(trustRes.data.found, true);
  });
});
