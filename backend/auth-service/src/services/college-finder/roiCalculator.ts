/**
 * College Finder — ROI Engine & Cost Calculator (Phase 8 Part C)
 *
 * Implements degree cost calculation, loan EMI simulation, years-to-repay ratio,
 * and honesty panel explanations.
 *
 * Hard rules:
 * - Missing fee components are marked missing, NEVER 0.
 * - Formulas are kept visible and verifiable.
 * - Never average a median.
 * - Placement rates calculated strictly as placed / graduating.
 */

export interface FeeComponentRecord {
  component: string;
  amountInr: number;
  period: 'year' | 'semester' | 'one_time';
  categoryRule: string;
  quota?: string | null;
}

export interface DegreeCostBreakdown {
  durationYears: number;
  tuitionAnnualInr: number | null;
  tuitionTotalInr: number | null;
  hostelAnnualInr: number | null;
  hostelTotalInr: number | null;
  messAnnualInr: number | null;
  messTotalInr: number | null;
  oneTimeTotalInr: number | null;
  userExtrasInr: number;
  totalCostInr: number | null;
  isComplete: boolean;
  missingComponents: string[];
  formula: string;
}

export interface LoanEmiResult {
  principalInr: number;
  downPaymentInr: number;
  annualInterestRatePct: number;
  monthlyInterestRate: number;
  tenureYears: number;
  tenureMonths: number;
  monthlyEmiInr: number;
  totalRepaymentInr: number;
  totalInterestInr: number;
  formula: string;
  assumptions: string[];
}

export interface RoiAnalysisResult {
  cost: DegreeCostBreakdown;
  loan: LoanEmiResult;
  medianSalaryInr: number | null;
  batchYear: number | null;
  level: string | null;
  yearsToRepayRatio: number | null;
  principalToSalaryRatio: number | null;
  fiveYearNetEarningsInr: number | null;
  tenYearNetEarningsInr: number | null;
  cautionFlags: string[];
  provenance: {
    placementSource: string;
    feeSource: string;
    selfDeclaredNotice: string;
  };
}

/**
 * Calculates total degree cost across academic duration.
 * Missing items are marked missing (null), NEVER assumed as zero.
 */
export function calculateDegreeCost(
  components: FeeComponentRecord[],
  durationYears: number = 4,
  userExtras: number = 0
): DegreeCostBreakdown {
  const missingComponents: string[] = [];

  const tuitionItem = components.find((c) => c.component === 'tuition');
  const hostelItem = components.find((c) => c.component === 'hostel');
  const messItem = components.find((c) => c.component === 'mess');
  const oneTimeItems = components.filter(
    (c) =>
      c.component === 'admission_one_time' ||
      c.component === 'caution_deposit' ||
      c.period === 'one_time'
  );

  let tuitionAnnualInr: number | null = null;
  let tuitionTotalInr: number | null = null;
  if (tuitionItem) {
    tuitionAnnualInr =
      tuitionItem.period === 'semester' ? tuitionItem.amountInr * 2 : tuitionItem.amountInr;
    tuitionTotalInr = tuitionAnnualInr * durationYears;
  } else {
    missingComponents.push('tuition');
  }

  let hostelAnnualInr: number | null = null;
  let hostelTotalInr: number | null = null;
  if (hostelItem) {
    hostelAnnualInr =
      hostelItem.period === 'semester' ? hostelItem.amountInr * 2 : hostelItem.amountInr;
    hostelTotalInr = hostelAnnualInr * durationYears;
  } else {
    missingComponents.push('hostel');
  }

  let messAnnualInr: number | null = null;
  let messTotalInr: number | null = null;
  if (messItem) {
    messAnnualInr =
      messItem.period === 'semester' ? messItem.amountInr * 2 : messItem.amountInr;
    messTotalInr = messAnnualInr * durationYears;
  } else {
    missingComponents.push('mess');
  }

  let oneTimeTotalInr: number | null = null;
  if (oneTimeItems.length > 0) {
    oneTimeTotalInr = oneTimeItems.reduce((acc, curr) => acc + curr.amountInr, 0);
  } else {
    missingComponents.push('one_time_fees');
  }

  const isComplete = missingComponents.length === 0;

  // Sum known components
  let knownSum = userExtras;
  if (tuitionTotalInr !== null) knownSum += tuitionTotalInr;
  if (hostelTotalInr !== null) knownSum += hostelTotalInr;
  if (messTotalInr !== null) knownSum += messTotalInr;
  if (oneTimeTotalInr !== null) knownSum += oneTimeTotalInr;

  const totalCostInr = knownSum > userExtras ? knownSum : null;

  return {
    durationYears,
    tuitionAnnualInr,
    tuitionTotalInr,
    hostelAnnualInr,
    hostelTotalInr,
    messAnnualInr,
    messTotalInr,
    oneTimeTotalInr,
    userExtrasInr: userExtras,
    totalCostInr,
    isComplete,
    missingComponents,
    formula: 'Total Cost = (Tuition x Years) + (Hostel x Years) + (Mess x Years) + One-Time Fees + Extras',
  };
}

/**
 * Calculates loan EMI using standard reducing-balance amortization formula:
 * EMI = [P x r x (1 + r)^n] / [(1 + r)^n - 1]
 */
export function calculateLoanEmi(
  totalCostInr: number,
  downPaymentInr: number = 0,
  annualInterestRatePct: number = 8.5,
  tenureYears: number = 7
): LoanEmiResult {
  const principalInr = Math.max(0, totalCostInr - downPaymentInr);
  const tenureMonths = tenureYears * 12;
  const monthlyRate = (annualInterestRatePct / 100) / 12;

  if (principalInr === 0 || tenureMonths === 0) {
    return {
      principalInr: 0,
      downPaymentInr,
      annualInterestRatePct,
      monthlyInterestRate: monthlyRate,
      tenureYears,
      tenureMonths,
      monthlyEmiInr: 0,
      totalRepaymentInr: 0,
      totalInterestInr: 0,
      formula: 'EMI = [P x r x (1+r)^n] / [(1+r)^n - 1]',
      assumptions: [
        `Interest rate: ${annualInterestRatePct}% p.a. (reducing balance)`,
        `Tenure: ${tenureYears} years (${tenureMonths} monthly payments)`,
        'Down payment deducted from principal upfront',
      ],
    };
  }

  // Handle 0% interest edge case (principal divided equally across months)
  if (monthlyRate === 0) {
    const monthlyEmiInr = Math.round(principalInr / tenureMonths);
    const totalRepaymentInr = principalInr;
    return {
      principalInr,
      downPaymentInr,
      annualInterestRatePct: 0,
      monthlyInterestRate: 0,
      tenureYears,
      tenureMonths,
      monthlyEmiInr,
      totalRepaymentInr,
      totalInterestInr: 0,
      formula: 'EMI = Principal / Months (0% interest)',
      assumptions: [
        `Interest-free loan over ${tenureYears} years (${tenureMonths} monthly payments)`,
        'Down payment deducted from principal upfront',
      ],
    };
  }

  // Math: (1 + r)^n
  const factor = Math.pow(1 + monthlyRate, tenureMonths);
  const rawEmi = (principalInr * monthlyRate * factor) / (factor - 1);
  const monthlyEmiInr = Math.round(rawEmi);
  const totalRepaymentInr = monthlyEmiInr * tenureMonths;
  const totalInterestInr = totalRepaymentInr - principalInr;

  return {
    principalInr,
    downPaymentInr,
    annualInterestRatePct,
    monthlyInterestRate: Number(monthlyRate.toFixed(6)),
    tenureYears,
    tenureMonths,
    monthlyEmiInr,
    totalRepaymentInr,
    totalInterestInr,
    formula: 'EMI = [P x r x (1+r)^n] / [(1+r)^n - 1]',
    assumptions: [
      `Assumed interest rate: ${annualInterestRatePct}% p.a. (reducing balance amortization)`,
      `Assumed repayment tenure: ${tenureYears} years (${tenureMonths} monthly installments)`,
      'Principal equals total degree cost minus family down payment',
    ],
  };
}

/**
 * Calculates full ROI metrics including years to repay and projected net earnings.
 */
export function calculateRoiAnalysis(
  cost: DegreeCostBreakdown,
  loan: LoanEmiResult,
  medianSalaryInr: number | null,
  batchYear: number | null,
  level: string | null,
  placementRatePct: number | null,
  graduates: number | null
): RoiAnalysisResult {
  const cautionFlags: string[] = [];

  if (placementRatePct !== null && placementRatePct < 50) {
    cautionFlags.push(`Caution: Placement rate is ${placementRatePct.toFixed(1)}% (below 50%) for this programme.`);
  }

  if (graduates !== null && graduates < 20) {
    cautionFlags.push(`Caution: Graduating batch size is small (${graduates} students). Figures may exhibit high variance.`);
  }

  if (!cost.isComplete) {
    cautionFlags.push(`Missing components: ${cost.missingComponents.join(', ')}. Displayed cost is partial.`);
  }

  let yearsToRepayRatio: number | null = null;
  let principalToSalaryRatio: number | null = null;
  let fiveYearNetEarningsInr: number | null = null;
  let tenYearNetEarningsInr: number | null = null;

  if (medianSalaryInr !== null && medianSalaryInr > 0) {
    if (loan.totalRepaymentInr > 0) {
      yearsToRepayRatio = Number((loan.totalRepaymentInr / medianSalaryInr).toFixed(2));
      principalToSalaryRatio = Number((loan.principalInr / medianSalaryInr).toFixed(2));
    } else {
      yearsToRepayRatio = 0;
      principalToSalaryRatio = 0;
    }

    const fiveYearGross = medianSalaryInr * 5;
    const tenYearGross = medianSalaryInr * 10;

    fiveYearNetEarningsInr = Math.max(0, fiveYearGross - loan.totalRepaymentInr);
    tenYearNetEarningsInr = Math.max(0, tenYearGross - loan.totalRepaymentInr);
  }

  return {
    cost,
    loan,
    medianSalaryInr,
    batchYear,
    level,
    yearsToRepayRatio,
    principalToSalaryRatio,
    fiveYearNetEarningsInr,
    tenYearNetEarningsInr,
    cautionFlags,
    provenance: {
      placementSource: 'NIRF Data Capturing System (DCS)',
      feeSource: 'Institutional Mandatory Disclosure / State Fee Committee',
      selfDeclaredNotice: 'Placements and salaries are self-declared by the institution to NIRF (not third-party audited).',
    },
  };
}

export type RoiCalculationResult = RoiAnalysisResult;

export interface SimpleRoiInput {
  annualTuitionFeeInr: number;
  medianSalaryInr: number;
  durationYears?: number;
  downPaymentInr?: number;
  annualInterestRatePct?: number;
  tenureYears?: number;
}

/**
 * Convenience wrapper used by Agent v2 tools for quick annual-tuition ROI estimates.
 */
export function calculateDegreeRoi(input: SimpleRoiInput): RoiCalculationResult {
  const durationYears = input.durationYears ?? 4;
  const cost = calculateDegreeCost(
    [
      {
        component: 'tuition',
        amountInr: input.annualTuitionFeeInr,
        period: 'year',
        categoryRule: 'general',
      },
    ],
    durationYears,
    0,
  );
  const loan = calculateLoanEmi(
    cost.totalCostInr ?? input.annualTuitionFeeInr * durationYears,
    input.downPaymentInr ?? 0,
    input.annualInterestRatePct ?? 8.5,
    input.tenureYears ?? 7,
  );
  return calculateRoiAnalysis(cost, loan, input.medianSalaryInr, null, null, null, null);
}

/**
 * Text content for the plain-language honesty panel.
 */
export const HONESTY_PANEL_CONTENT = {
  medianVsAverageVsHighest: {
    title: 'Why We Report Median Salary (Not Average or Highest)',
    highestExplainer:
      'The "Highest Package" is the most misleading number in college marketing. It typically represents 1 or 2 students out of hundreds who secured rare niche or international offers (often quoted in foreign currency without adjusting for living costs). It does not reflect what typical students earn.',
    averageExplainer:
      'The arithmetic mean ("Average Package") is skewed upwards by a few top outliers. If 98 students earn ₹6 Lakhs and 2 students earn ₹1 Crore, the average is ~₹8 Lakhs, giving a false impression that most students earn above ₹6 Lakhs.',
    medianExplainer:
      'The "Median Salary" represents the 50th percentile graduate: exactly 50% earned more, and 50% earned less. This is the official metric required by NIRF because it is resilient to extreme outliers and accurately represents the typical student experience.',
  },
  placementRateReadingGuide: {
    title: 'How to Read Placement Rates Accurately',
    formula: 'Placement Rate = (Students Placed / Students Graduating in Minimum Time) × 100',
    distinction:
      'Notice that placement rate is NOT calculated against total enrolled intake. It only measures students who successfully completed their degree on schedule.',
    higherStudiesNote:
      'Students pursuing higher education (e.g. M.Tech/MS via GATE, MBA via CAT, US/EU Masters), civil service exams (UPSC/State PSC), entrepreneurship, or off-campus jobs count as "Graduated" but NOT as "Placed via campus". A 75% campus placement rate alongside 15% higher studies means 90% positive career transition.',
  },
};
