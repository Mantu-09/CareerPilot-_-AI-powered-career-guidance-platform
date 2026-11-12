/**
 * College Finder — ROI & Placement Service (Phase 8 Parts A & C)
 */

import { CfPlacement } from '../../models/college-finder/CfPlacement.model';
import { CfCollege } from '../../models/college-finder/CfCollege.model';
import { getCollegeFeeSchedule } from './cfFeeService';
import {
  calculateDegreeCost,
  calculateLoanEmi,
  calculateRoiAnalysis,
  RoiAnalysisResult,
  HONESTY_PANEL_CONTENT,
} from './roiCalculator';
import { normalizeDcsLevel } from './nirfDcsParser';

export interface PlacementViewModel {
  id: string;
  collegeId: string;
  collegeName: string;
  academicYear: string;
  graduatingBatchYear: number;
  level: string;
  intake: number | null;
  lateralEntry: number | null;
  graduates: number;
  placed: number;
  placementRatePct: number;
  higherStudies: number;
  higherStudiesRatePct: number;
  medianSalaryInr: number;
  amountInWords: string | null;
  salaryWordsMatched: boolean;
  isLowPlacement: boolean;
  isSmallBatch: boolean;
  cautions: string[];
  selfDeclaredNotice: string;
  method: string | null;
  verifiedStatus: string;
}

export async function getCollegePlacements(
  collegeId: string,
  level?: string
): Promise<{
  collegeId: string;
  collegeName: string;
  placements: PlacementViewModel[];
  latestMedianSalaryInr: number | null;
  latestPlacementRatePct: number | null;
} | null> {
  const college = await CfCollege.findByPk(collegeId, { attributes: ['id', 'name'] });
  if (!college) return null;

  const whereClause: any = { collegeId };
  if (level) {
    whereClause.level = normalizeDcsLevel(level);
  }

  const records = await CfPlacement.findAll({
    where: whereClause,
    order: [['graduatingBatchYear', 'DESC'], ['level', 'ASC']],
  });

  const placements: PlacementViewModel[] = records.map((r) => {
    const graduates = r.graduates || r.studentsGraduated || 0;
    const placed = r.placed || r.studentsPlaced || 0;
    const higherStudies = r.higherStudies || 0;
    const placementRatePct =
      graduates > 0 ? Number(((placed / graduates) * 100).toFixed(2)) : 0;
    const higherStudiesRatePct =
      graduates > 0 ? Number(((higherStudies / graduates) * 100).toFixed(2)) : 0;
    const isLowPlacement = placementRatePct < 50;
    const isSmallBatch = graduates < 20;

    const cautions: string[] = [];
    if (isLowPlacement) cautions.push(`Placement rate is ${placementRatePct.toFixed(1)}% (under 50%)`);
    if (isSmallBatch) cautions.push(`Small graduating batch (${graduates} students); variance may be high`);
    if (r.salaryWordsMatched === false) cautions.push('Amount in words mismatch flagged for human review');

    return {
      id: r.id,
      collegeId: r.collegeId,
      collegeName: college.name,
      academicYear: r.academicYear,
      graduatingBatchYear: r.graduatingBatchYear || parseInt(r.academicYear.split('-')[0], 10),
      level: r.level || 'UG4',
      intake: r.intake,
      lateralEntry: r.lateralEntry,
      graduates,
      placed,
      placementRatePct,
      higherStudies,
      higherStudiesRatePct,
      medianSalaryInr: Number(r.medianSalaryInr || r.medianPackageInr || 0),
      amountInWords: r.amountInWords,
      salaryWordsMatched: r.salaryWordsMatched ?? true,
      isLowPlacement,
      isSmallBatch,
      cautions,
      selfDeclaredNotice: 'Placements and salaries are self-declared by the institution to NIRF (not third-party audited).',
      method: r.method,
      verifiedStatus: r.verifiedStatus,
    };
  });

  const latest = placements[0];

  return {
    collegeId: college.id,
    collegeName: college.name,
    placements,
    latestMedianSalaryInr: latest ? latest.medianSalaryInr : null,
    latestPlacementRatePct: latest ? latest.placementRatePct : null,
  };
}

export async function getCollegeRoiSummary(
  collegeId: string,
  options?: {
    programLevel?: string;
    durationYears?: number;
    downPaymentInr?: number;
    annualInterestRatePct?: number;
    tenureYears?: number;
    userExtrasInr?: number;
  }
): Promise<{
  collegeId: string;
  collegeName: string;
  roi: RoiAnalysisResult | null;
  honestyPanel: typeof HONESTY_PANEL_CONTENT;
  claimUrl: string;
} | null> {
  const college = await CfCollege.findByPk(collegeId, { attributes: ['id', 'name'] });
  if (!college) return null;

  const feeData = await getCollegeFeeSchedule(collegeId);
  const placementData = await getCollegePlacements(collegeId, options?.programLevel);

  const latestPlacement = placementData?.placements[0];

  // Default duration based on college type or program level
  let durationYears = options?.durationYears || 4;
  if (!options?.durationYears) {
    if (college.name.toLowerCase().includes('medical') || latestPlacement?.level === 'UG5') {
      durationYears = 5;
    } else if (college.name.toLowerCase().includes('management') || latestPlacement?.level === 'PG2') {
      durationYears = 2;
    }
  }

  const components = (feeData?.components || []).map((c) => ({
    component: c.component,
    amountInr: c.amountInr,
    period: c.period as any,
    categoryRule: c.categoryRule,
    quota: c.quota,
  }));

  const userExtras = options?.userExtrasInr || 0;
  const cost = calculateDegreeCost(components, durationYears, userExtras);

  const downPayment = options?.downPaymentInr || 0;
  const interestRate = options?.annualInterestRatePct || 8.5;
  const tenure = options?.tenureYears || 7;

  const loan = calculateLoanEmi(cost.totalCostInr || 0, downPayment, interestRate, tenure);

  const roi = calculateRoiAnalysis(
    cost,
    loan,
    latestPlacement ? latestPlacement.medianSalaryInr : null,
    latestPlacement ? latestPlacement.graduatingBatchYear : null,
    latestPlacement ? latestPlacement.level : null,
    latestPlacement ? latestPlacement.placementRatePct : null,
    latestPlacement ? latestPlacement.graduates : null
  );

  return {
    collegeId: college.id,
    collegeName: college.name,
    roi,
    honestyPanel: HONESTY_PANEL_CONTENT,
    claimUrl: `/colleges/${college.id}/claim`,
  };
}
