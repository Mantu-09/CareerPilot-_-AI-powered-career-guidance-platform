/**
 * Phase 8: True Cost and ROI Test Suite
 *
 * Covers:
 *   1. Indian Currency Number-to-Words Parser & Verification
 *   2. NIRF DCS Parser Validations (Bounds, Placed <= Graduated, Excess Grad, Overlapping Batches)
 *   3. ROI & Loan EMI Calculator (Reducing-balance EMI, Hand-computed examples, Missing != 0)
 *   4. Fee Pipeline & Service (Components breakdown, Waiver rules with "May apply" notice)
 *   5. College Placements Service (Batch history, Self-declaration notice, Words match receipts)
 *   6. AI Advisor Chat Tools (get_placements and get_roi tools with receipts)
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseIndianCurrencyWords,
  verifySalaryWords,
} from '../../services/college-finder/numberToWordsParser';
import {
  validateDcsRow,
  validateOverlappingBatches,
  normalizeDcsLevel,
  RawDcsPlacementRow,
} from '../../services/college-finder/nirfDcsParser';
import {
  calculateDegreeCost,
  calculateLoanEmi,
  calculateRoiAnalysis,
  HONESTY_PANEL_CONTENT,
} from '../../services/college-finder/roiCalculator';
import {
  getCollegeFeeSchedule,
  submitFeeDocumentForReview,
  listPendingFeeSubmissions,
} from '../../services/college-finder/cfFeeService';
import {
  getCollegePlacements,
  getCollegeRoiSummary,
} from '../../services/college-finder/cfRoiService';
import { executeAdvisorToolCall, ToolExecutionContext } from '../../services/college-finder/chatTools';
import { buildSafeDegradedResponse } from '../../services/college-finder/cfChat.service';

const IIT_BOMBAY_ID = 'ba4376c5-73a3-4ec4-bf0a-94f10b4d0f0b';
const COLLEGE_WITHOUT_FEES_ID = '2d05eaf1-18b6-46a0-ba6f-63396e765f36';

describe('Phase 8: True Cost and ROI', () => {

  // ── 1. Amount-in-Words Parser & Built-in Cross-check ─────────────────────────

  describe('1. Number-to-Words Parser & Verification', () => {
    it('1.1 parses standard Indian currency words accurately into rupee integers', () => {
      assert.equal(parseIndianCurrencyWords('Twenty Lakh Only'), 2000000);
      assert.equal(parseIndianCurrencyWords('Twenty Lakhs'), 2000000);
      assert.equal(parseIndianCurrencyWords('Twenty Lakh Rupees Only'), 2000000);
      assert.equal(parseIndianCurrencyWords('Eight Lakh Eighty Five Thousand Only'), 885000);
      assert.equal(parseIndianCurrencyWords('Seven Lakh Fifty Thousand Only'), 750000);
      assert.equal(parseIndianCurrencyWords('One Crore Twenty Five Lakh Only'), 12500000);
      assert.equal(parseIndianCurrencyWords('Fifty Thousand'), 50000);
      assert.equal(parseIndianCurrencyWords('Four Lakh Fifty Thousand Only'), 450000);
    });

    it('1.2 correctly verifies match between numeral and words string', () => {
      const match = verifySalaryWords(885000, 'Eight Lakh Eighty Five Thousand Only');
      assert.equal(match.matched, true);
      assert.equal(match.parsedValue, 885000);
      assert.equal(match.numeral, 885000);
    });

    it('1.3 traps mismatches between OCR numeral and printed words string', () => {
      // Intentionally test mismatch (numeral 800k vs words 885k)
      const mismatch = verifySalaryWords(800000, 'Eight Lakh Eighty Five Thousand Only');
      assert.equal(mismatch.matched, false);
      assert.equal(mismatch.numeral, 800000);
      assert.equal(mismatch.parsedValue, 885000);
      assert.match(mismatch.reason || '', /does not match/);
    });
  });

  // ── 2. NIRF DCS Parser Validations ──────────────────────────────────────────

  describe('2. NIRF DCS Parser Validations', () => {
    const validDcsRow: RawDcsPlacementRow = {
      collegeId: IIT_BOMBAY_ID,
      collegeName: 'Indian Institute of Technology, Bombay',
      level: 'ug_4yr',
      graduatingBatchYear: 2024,
      academicYear: '2023-24',
      intake: 600,
      lateralEntry: 0,
      graduates: 570,
      placed: 428,
      medianSalaryInr: 885000,
      amountInWords: 'Eight Lakh Eighty Five Thousand Only',
      higherStudies: 102,
      sourceId: 'src-test-iitb-2024',
    };

    it('2.1 validates compliant DCS rows, normalizes level, and calculates placement rate', () => {
      const result = validateDcsRow(validDcsRow);
      assert.equal(result.isValid, true);
      assert.equal(result.level, 'UG4');
      assert.equal(result.wordsCheck.matched, true);
      assert.equal(result.reviewNeeded, false);
      // 428 / 570 = 75.09%
      assert.equal(result.placementRatePct, 75.09);
      assert.equal(result.isLowPlacement, false);
      assert.equal(result.isSmallBatch, false);
    });

    it('2.2 flags reviewNeeded and marks invalid when placed exceeds graduated', () => {
      const invalidRow: RawDcsPlacementRow = {
        ...validDcsRow,
        graduates: 100,
        placed: 120, // placed > graduated
      };
      const result = validateDcsRow(invalidRow);
      assert.equal(result.isValid, false);
      assert.equal(result.reviewNeeded, true);
      assert.match(result.reviewReason || '', /cannot exceed/);
    });

    it('2.3 flags reviewNeeded when median salary is outside sane bounds (<50k or >50M INR)', () => {
      const crazySalaryRow: RawDcsPlacementRow = {
        ...validDcsRow,
        medianSalaryInr: 90000000, // 9 Crores
      };
      const result = validateDcsRow(crazySalaryRow);
      assert.equal(result.reviewNeeded, true);
      assert.match(result.reviewReason || '', /outside sane bounds/);
    });

    it('2.4 flags reviewNeeded when amount in words does not match numeral', () => {
      const mismatchedRow: RawDcsPlacementRow = {
        ...validDcsRow,
        medianSalaryInr: 800000,
        amountInWords: 'Eight Lakh Eighty Five Thousand Only',
      };
      const result = validateDcsRow(mismatchedRow);
      assert.equal(result.wordsCheck.matched, false);
      assert.equal(result.reviewNeeded, true);
      assert.match(result.reviewReason || '', /does not match/);
    });

    it('2.5 flags isLowPlacement when rate < 50% and isSmallBatch when graduates < 20', () => {
      const lowPlacementRow: RawDcsPlacementRow = {
        ...validDcsRow,
        graduates: 15, // small batch (< 20)
        placed: 5,     // low placement (33.33% < 50%)
        higherStudies: 2,
        amountInWords: 'Eight Lakh Eighty Five Thousand Only',
      };
      const result = validateDcsRow(lowPlacementRow);
      assert.equal(result.isSmallBatch, true);
      assert.equal(result.isLowPlacement, true);
      assert.equal(result.placementRatePct, 33.33);
    });

    it('2.6 flags overlapping batches across consecutive reporting years if diverging', () => {
      const priorBatch = {
        batchYear: 2023,
        level: 'UG4',
        graduates: 500,
        placed: 400,
        medianSalaryInr: 800000,
      };

      // Discrepancy: placed was 400, now reported as 420 (5% difference)
      const currBatch = {
        batchYear: 2023,
        level: 'UG4',
        graduates: 500,
        placed: 420,
        medianSalaryInr: 800000,
      };

      const audit = validateOverlappingBatches(priorBatch, currBatch);
      assert.equal(audit.hasConflict, true);
      assert.match(audit.message || '', /Overlapping batch mismatch/);
    });
  });

  // ── 3. ROI & Loan EMI Calculator ──────────────────────────────────────────

  describe('3. ROI & Loan EMI Calculator', () => {
    it('3.1 calculates degree cost without zeroing missing components (missing is null, never 0)', () => {
      // Incomplete fee structure: hostel and mess missing
      const partialFee = calculateDegreeCost(
        [
          { component: 'tuition', amountInr: 200000, period: 'year', categoryRule: 'general' },
          { component: 'admission_one_time', amountInr: 10000, period: 'one_time', categoryRule: 'general' },
          { component: 'caution_deposit', amountInr: 5000, period: 'one_time', categoryRule: 'general' },
        ],
        4
      );

      assert.equal(partialFee.isComplete, false);
      assert.ok(partialFee.missingComponents.includes('hostel'));
      assert.ok(partialFee.missingComponents.includes('mess'));
      assert.equal(partialFee.tuitionTotalInr, 800000);
      assert.equal(partialFee.hostelTotalInr, null);
      assert.equal(partialFee.messTotalInr, null);
      assert.equal(partialFee.oneTimeTotalInr, 15000);
    });

    it('3.2 calculates complete 4-year degree cost accurately when all components are known', () => {
      const completeFee = calculateDegreeCost(
        [
          { component: 'tuition', amountInr: 200000, period: 'year', categoryRule: 'general' },
          { component: 'hostel', amountInr: 20000, period: 'year', categoryRule: 'general' },
          { component: 'mess', amountInr: 30000, period: 'year', categoryRule: 'general' },
          { component: 'admission_one_time', amountInr: 10000, period: 'one_time', categoryRule: 'general' },
          { component: 'caution_deposit', amountInr: 5000, period: 'one_time', categoryRule: 'general' },
        ],
        4,
        40000 // extras
      );

      assert.equal(completeFee.isComplete, true);
      assert.equal(completeFee.missingComponents.length, 0);
      // (200000 * 4) + (20000 * 4) + (30000 * 4) + 15000 + 40000
      // = 800000 + 80000 + 120000 + 15000 + 40000 = 1055000
      assert.equal(completeFee.totalCostInr, 1055000);
    });

    it('3.3 calculates reducing-balance loan EMI with hand-computed exact verification', () => {
      // Hand-computed Example:
      // Principal = 9,00,000 INR
      // Annual Rate = 8.5% -> monthly r = 0.085 / 12 = 0.007083333333333333
      // Tenure = 7 years = 84 months
      // EMI = P * r * (1+r)^n / ((1+r)^n - 1)
      // Exact calculation: Math.round(900000 * 0.007083333333333333 * (1 + 0.085/12)^84 / ((1 + 0.085/12)^84 - 1)) = 14253 INR
      const loan = calculateLoanEmi(900000, 0, 8.5, 7);

      assert.equal(loan.principalInr, 900000);
      assert.equal(loan.tenureMonths, 84);
      assert.equal(loan.monthlyEmiInr, 14253);
      // Total repayment = 14253 * 84 = 1197252
      assert.equal(loan.totalRepaymentInr, 1197252);
      // Total interest = 1197252 - 900000 = 297252
      assert.equal(loan.totalInterestInr, 297252);
      assert.ok(loan.formula.includes('r x (1+r)^n'));
    });

    it('3.4 handles 0% interest loan edge case without divide-by-zero error', () => {
      const zeroLoan = calculateLoanEmi(600000, 0, 0, 5);

      assert.equal(zeroLoan.monthlyEmiInr, 10000);
      assert.equal(zeroLoan.totalRepaymentInr, 600000);
      assert.equal(zeroLoan.totalInterestInr, 0);
    });

    it('3.5 computes realistic years-to-repay ratio and net earnings', () => {
      const degreeCost = calculateDegreeCost(
        [
          { component: 'tuition', amountInr: 200000, period: 'year', categoryRule: 'general' },
          { component: 'hostel', amountInr: 20000, period: 'year', categoryRule: 'general' },
          { component: 'mess', amountInr: 30000, period: 'year', categoryRule: 'general' },
          { component: 'admission_one_time', amountInr: 10000, period: 'one_time', categoryRule: 'general' },
          { component: 'caution_deposit', amountInr: 5000, period: 'one_time', categoryRule: 'general' },
        ],
        4
      );

      const loan = calculateLoanEmi(degreeCost.totalCostInr!, 115000, 8.5, 7);

      const roi = calculateRoiAnalysis(
        degreeCost,
        loan,
        885000,
        2024,
        'UG4',
        75.09,
        570
      );

      // Total loan repayment is 1197252, median salary is 885000
      // Ratio = 1197252 / 885000 ≈ 1.35 years of median salary
      assert.equal(roi.yearsToRepayRatio, 1.35);
      // 5-year net earnings = (885000 * 5) - 1197252 = 4425000 - 1197252 = 3227748
      assert.equal(roi.fiveYearNetEarningsInr, 3227748);
      assert.match(roi.provenance.selfDeclaredNotice, /self-declared by the institution to NIRF/i);
    });

    it('3.6 honesty panel content clearly explains why highest package is misleading and why median is preferred', () => {
      assert.match(HONESTY_PANEL_CONTENT.medianVsAverageVsHighest.highestExplainer, /misleading/i);
      assert.match(HONESTY_PANEL_CONTENT.medianVsAverageVsHighest.medianExplainer, /50th percentile/i);
      assert.match(HONESTY_PANEL_CONTENT.placementRateReadingGuide.formula, /graduating/i);
    });
  });

  // ── 4. Placements & Fees Services ──────────────────────────────────────────

  describe('4. Placements and Fees Services (Database Integrated)', () => {
    it('4.1 retrieves verified placements for IIT Bombay with self-declared notice and amount-in-words match', async () => {
      const placementsData = await getCollegePlacements(IIT_BOMBAY_ID);
      assert.ok(placementsData);
      assert.ok(placementsData.placements.length >= 3, 'Must have at least 3 graduating batches');
      
      const latestBatch = placementsData.placements[0];
      assert.equal(latestBatch.graduatingBatchYear, 2024);
      assert.equal(latestBatch.graduates, 570);
      assert.equal(latestBatch.placed, 428);
      assert.equal(latestBatch.medianSalaryInr, 885000);
      assert.equal(latestBatch.salaryWordsMatched, true);
      assert.equal(latestBatch.amountInWords, 'Eight Lakh Eighty Five Thousand Only');
      assert.match(latestBatch.selfDeclaredNotice, /not third-party audited/i);
    });

    it('4.2 retrieves fee schedule for IIT Bombay and includes waiver rules with categoryRule', async () => {
      const schedule = await getCollegeFeeSchedule(IIT_BOMBAY_ID);
      assert.ok(schedule);
      assert.ok(schedule.components.length >= 4, 'Must have tuition, hostel, mess, one-time components');
      
      const tuitionComp = schedule.components.find(c => c.component === 'tuition');
      assert.ok(tuitionComp);
      assert.equal(tuitionComp?.amountInr, 200000);

      // Check waiver rule
      assert.ok(schedule.waiverRules.length > 0);
      const scStWaiver = schedule.waiverRules.find(r => r.categoryRule === 'sc_st');
      assert.ok(scStWaiver);
      assert.equal(scStWaiver.waiverPct, 100);
      assert.match(scStWaiver.source, /Directive/i);
    });

    it('4.3 generates full ROI summary for IIT Bombay with loan EMI, years to repay, and claim url', async () => {
      const summary = await getCollegeRoiSummary(IIT_BOMBAY_ID, {
        durationYears: 4,
        downPaymentInr: 15000,
        annualInterestRatePct: 8.5,
        tenureYears: 7,
      });

      assert.ok(summary);
      assert.equal(summary.collegeId, IIT_BOMBAY_ID);
      assert.ok(summary.roi !== null);
      assert.equal(summary.roi?.medianSalaryInr, 885000);
      assert.equal(summary.roi?.cost.tuitionTotalInr, 800000);
      assert.ok(summary.roi?.loan.monthlyEmiInr! > 0);
      assert.equal(summary.claimUrl, `/colleges/${IIT_BOMBAY_ID}/claim`);
      assert.ok(summary.honestyPanel.medianVsAverageVsHighest.highestExplainer.length > 0);
    });

    it('4.4 gracefully returns partial ROI (missing components) and claim URL for college without fee data', async () => {
      const summary = await getCollegeRoiSummary(COLLEGE_WITHOUT_FEES_ID);
      assert.ok(summary);
      assert.equal(summary.collegeId, COLLEGE_WITHOUT_FEES_ID);
      assert.ok(summary.roi !== null);
      assert.equal(summary.roi?.cost.isComplete, false);
      assert.equal(summary.roi?.cost.totalCostInr, null);
      assert.ok(summary.roi?.cost.missingComponents.includes('tuition'));
      assert.equal(summary.claimUrl, `/colleges/${COLLEGE_WITHOUT_FEES_ID}/claim`);
    });

    it('4.5 fee submission pipeline records pending submissions for human review', async () => {
      const submission = await submitFeeDocumentForReview({
        collegeId: IIT_BOMBAY_ID,
        academicYear: '2025-2026',
        sourceType: 'institutional_disclosure',
        sourceUrl: 'https://example.com/iitb_fee_2025.pdf',
        statedTotalInr: 800000,
        components: [
          { component: 'tuition', amountInr: 200000, period: 'year', categoryRule: 'general' },
        ],
      });

      assert.ok(submission.id);
      assert.equal(submission.status, 'pending');

      const pendingList = await listPendingFeeSubmissions();
      assert.ok(pendingList.length > 0);
      assert.ok(pendingList.some(s => s.id === submission.id));
    });
  });

  // ── 5. AI Advisor Chat Tools Integration ────────────────────────────────────

  describe('5. AI Advisor Chat Tools Integration', () => {
    const mockContext: ToolExecutionContext = {
      userId: 'test-user-id',
      userProfile: {
        exam: 'JEE Main',
        category: 'general',
        homeState: 'Maharashtra',
      } as any,
    };

    it('5.1 executes get_placements tool call and returns grounded placements with words receipt', async () => {
      const response = await executeAdvisorToolCall(
        'get_placements',
        { college_id: IIT_BOMBAY_ID },
        mockContext
      );

      assert.equal(response.toolName, 'get_placements');
      assert.ok(response.data.placements.length >= 3);
      assert.equal(response.data.placements[0].medianSalaryInr, 885000);
      assert.equal(response.data.placements[0].amountInWords, 'Eight Lakh Eighty Five Thousand Only');
      assert.match(response.data.selfDeclaredNotice, /not third-party audited/i);
    });

    it('5.2 executes get_roi tool call and returns cost breakdown, loan EMI, and honesty panel', async () => {
      const response = await executeAdvisorToolCall(
        'get_roi',
        { college_id: IIT_BOMBAY_ID, downPaymentInr: 0, tenureYears: 7 },
        mockContext
      );

      assert.equal(response.toolName, 'get_roi');
      assert.ok(response.data.cost !== undefined);
      assert.equal(response.data.cost.tuitionAnnualInr, 200000);
      assert.ok(response.data.loan.monthlyEmiInr > 0);
      assert.ok(response.data.honestyPanel.medianVsAverageVsHighest !== undefined);
    });

    it('5.3 handles safe degraded response if AI chat fails during ROI or placement queries', () => {
      const degraded = buildSafeDegradedResponse([
        {
          toolName: 'get_roi',
          data: {
            collegeName: 'Indian Institute of Technology, Bombay',
            cost: { totalCostInr: 1015000, durationYears: 4 },
            loan: { monthlyEmiInr: 16000, tenureYears: 7, annualInterestRatePct: 8.5 },
            medianSalaryInr: 885000,
            yearsToRepayRatio: 1.35,
            provenance: { selfDeclaredNotice: 'Placements and salaries are self-declared by the institution to NIRF.' },
          },
          groundedFacts: { numbers: [1015000, 16000, 885000, 1.35], names: ['Indian Institute of Technology, Bombay'] },
        },
      ]);

      assert.ok(degraded.text.includes('Indian Institute of Technology, Bombay'));
      assert.ok(degraded.text.includes('Estimated Degree Cost'));
      assert.ok(degraded.text.includes('₹10,15,000'));
      assert.ok(degraded.text.includes('Annual Median Salary'));
      assert.ok(degraded.text.includes('₹8,85,000'));
      assert.ok(degraded.text.includes('1.35 years'));
    });
  });
});
