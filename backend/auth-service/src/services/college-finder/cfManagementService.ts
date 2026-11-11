/**
 * College Finder — Management Profile Fit Service (Phase 10 Task 2)
 *
 * Implements honest decision tools for MBA / PGDM admissions:
 * - Rejects misleading single-metric rank/probability predictions.
 * - Compares candidate profiles (percentile, work-ex, academic diversity) against
 *   audited B-school class profiles and published shortlisting thresholds.
 * - Integrates NIRF Management placement data (median CTC, placement rate) from Phase 8.
 * - Integrates AICTE PGDM / MBA approved intake from Phase 6.
 */

import { Op } from 'sequelize';
import { CfManagementProfile } from '../../models/college-finder/CfManagementProfile.model';
import { CfCollege } from '../../models/college-finder/CfCollege.model';
import { CfPlacement } from '../../models/college-finder/CfPlacement.model';
import { CfProgram } from '../../models/college-finder/CfProgram.model';
import { CfSource } from '../../models/college-finder/CfSource.model';

export interface CandidateManagementProfile {
  catPercentile: number;
  varcPercentile?: number | null;
  dilrPercentile?: number | null;
  qaPercentile?: number | null;
  workExMonths: number;
  graduationStream: 'Engineering' | 'Arts' | 'Commerce' | 'Science' | 'Medicine' | 'Law' | 'Other';
  graduationPercentage?: number | null;
  category?: 'OPEN' | 'NC-OBC' | 'SC' | 'ST' | 'EWS';
  examCode?: string;
}

export interface ManagementCollegeFitResult {
  collegeId: string;
  collegeName: string;
  state: string;
  latestNirfRank: number | null;
  programName: string;
  academicYear: string;
  examCode: string;
  minOverallPercentile: number;
  meetsOverallThreshold: boolean;
  meetsSectionalThreshold: boolean;
  sectionalDetails: {
    varc: { min: number | null; candidate: number | null; passed: boolean };
    dilr: { min: number | null; candidate: number | null; passed: boolean };
    qa: { min: number | null; candidate: number | null; passed: boolean };
  };
  classProfile: {
    medianWorkExMonths: number | null;
    workEx25thPercentile: number | null;
    workEx75thPercentile: number | null;
    genderDiversityPct: number | null;
    academicDiversityPct: number | null;
    medianUgScorePct: number | null;
    batchSize: number | null;
  };
  workExAssessment: {
    category: 'Within Batch Middle 50% (IQR)' | 'Fresher / Early Career' | 'Experienced (Above 75th Percentile)';
    monthsDeltaFromMedian: number;
  };
  academicDiversityAdvantage: {
    eligible: boolean;
    stream: string;
    note: string;
  };
  fitTier: 'Strong Profile Match' | 'Competitive / Viable' | 'Threshold Met / Low Fit' | 'Below Shortlist Cutoff';
  placementOverview?: {
    medianSalaryInr: number | null;
    amountInWords: string | null;
    studentsPlaced: number | null;
    placementRatePct: number | null;
    graduatingYear: number | null;
  };
  aicteIntake?: number | null;
  thresholdNotice: string;
  governanceNote: string;
  sourceName: string;
}

export class CfManagementService {
  /**
   * Lists published B-school management profiles with source receipts.
   */
  async listProfiles(filters: { examCode?: string; academicYear?: number } = {}): Promise<CfManagementProfile[]> {
    const where: any = {};
    if (filters.examCode) where.examCode = filters.examCode;
    if (filters.academicYear) {
      where.academicYear = { [Op.iLike]: `%${filters.academicYear}%` };
    }

    return CfManagementProfile.findAll({
      where,
      include: [
        {
          model: CfCollege,
          as: 'college',
          attributes: ['id', 'name', 'state', 'latestNirfRank', 'slug'],
        },
        {
          model: CfSource,
          as: 'source',
          attributes: ['id', 'sourceName', 'sourceUrl'],
        },
      ],
      order: [['minOverallPercentile', 'DESC']],
    });
  }

  /**
   * Evaluates a candidate's profile against all published B-school management profiles.
   */
  async evaluateProfileFit(candidate: CandidateManagementProfile): Promise<ManagementCollegeFitResult[]> {
    const exam = candidate.examCode || 'CAT';
    
    // Fetch all profiles for the exam
    const profiles = await CfManagementProfile.findAll({
      where: {
        examCode: exam,
      },
      include: [
        {
          model: CfCollege,
          as: 'college',
          attributes: ['id', 'name', 'state', 'latestNirfRank'],
        },
        {
          model: CfSource,
          as: 'source',
          attributes: ['sourceName', 'sourceUrl'],
        },
      ],
      order: [
        ['minOverallPercentile', 'DESC'],
      ],
    });

    const results: ManagementCollegeFitResult[] = [];

    for (const p of profiles) {
      const college = (p as any).college;
      const source = (p as any).source;
      if (!college) continue;

      // 1. Overall threshold check
      const meetsOverall = candidate.catPercentile >= Number(p.minOverallPercentile);

      // 2. Sectional threshold check
      const varcPassed = p.minVarcPercentile == null || candidate.varcPercentile == null || candidate.varcPercentile >= Number(p.minVarcPercentile);
      const dilrPassed = p.minDilrPercentile == null || candidate.dilrPercentile == null || candidate.dilrPercentile >= Number(p.minDilrPercentile);
      const qaPassed = p.minQaPercentile == null || candidate.qaPercentile == null || candidate.qaPercentile >= Number(p.minQaPercentile);
      const meetsSectionals = varcPassed && dilrPassed && qaPassed;

      // 3. Work-Ex alignment
      const medianEx = p.medianWorkExMonths ? Number(p.medianWorkExMonths) : 22.0;
      const p25 = p.workEx25thPercentileMonths ? Number(p.workEx25thPercentileMonths) : 12.0;
      const p75 = p.workEx75thPercentileMonths ? Number(p.workEx75thPercentileMonths) : 34.0;

      let workExCat: 'Within Batch Middle 50% (IQR)' | 'Fresher / Early Career' | 'Experienced (Above 75th Percentile)';
      if (candidate.workExMonths >= p25 && candidate.workExMonths <= p75) {
        workExCat = 'Within Batch Middle 50% (IQR)';
      } else if (candidate.workExMonths < p25) {
        workExCat = 'Fresher / Early Career';
      } else {
        workExCat = 'Experienced (Above 75th Percentile)';
      }

      // 4. Academic diversity advantage
      const isNonEngineer = candidate.graduationStream !== 'Engineering';
      const academicDiversityAdvantage = {
        eligible: isNonEngineer,
        stream: candidate.graduationStream,
        note: isNonEngineer
          ? `Non-engineering background (${candidate.graduationStream}) qualifies for academic diversity points during shortlisting.`
          : 'Engineering background; standard application rating scale applies.',
      };

      // 5. Fit Tier calculation
      let fitTier: 'Strong Profile Match' | 'Competitive / Viable' | 'Threshold Met / Low Fit' | 'Below Shortlist Cutoff';
      if (!meetsOverall || !meetsSectionals) {
        fitTier = 'Below Shortlist Cutoff';
      } else {
        const percentileBuffer = candidate.catPercentile - Number(p.minOverallPercentile);
        if (percentileBuffer >= 10 && workExCat === 'Within Batch Middle 50% (IQR)') {
          fitTier = 'Strong Profile Match';
        } else if (percentileBuffer >= 5 || isNonEngineer) {
          fitTier = 'Competitive / Viable';
        } else {
          fitTier = 'Threshold Met / Low Fit';
        }
      }

      // 6. Placement data from Phase 8
      let placement = await CfPlacement.findOne({
        where: {
          collegeId: college.id,
          level: 'PG-2year',
        },
        order: [['graduatingBatchYear', 'DESC']],
      });
      if (!placement) {
        placement = await CfPlacement.findOne({
          where: { collegeId: college.id },
          order: [['graduatingBatchYear', 'DESC']],
        });
      }

      let placementOverview;
      if (placement) {
        const placed = placement.studentsPlaced ?? 0;
        const total = (placement as any).intake ?? (placement.studentsGraduated ?? placement.graduates ?? placed);
        const rate = total > 0 ? Math.round((placed / total) * 100) : null;

        placementOverview = {
          medianSalaryInr: placement.medianSalaryInr ? Number(placement.medianSalaryInr) : null,
          amountInWords: (placement as any).amountInWords || null,
          studentsPlaced: placement.studentsPlaced,
          placementRatePct: rate,
          graduatingYear: placement.graduatingBatchYear,
        };
      }

      // 7. Approved intake from Phase 6
      const program = await CfProgram.findOne({
        where: {
          collegeId: college.id,
          [Op.or]: [
            { programName: { [Op.iLike]: '%mba%' } },
            { programName: { [Op.iLike]: '%pgdm%' } },
            { programName: { [Op.iLike]: '%post graduate programme%' } },
          ],
        },
        attributes: ['intake', 'intakeCurrent'],
      });

      const aicteIntake = program ? (program.intakeCurrent ?? program.intake ?? p.batchSize) : p.batchSize;

      results.push({
        collegeId: college.id,
        collegeName: college.name,
        state: college.state,
        latestNirfRank: college.latestNirfRank,
        programName: p.programName,
        academicYear: p.academicYear,
        examCode: p.examCode,
        minOverallPercentile: Number(p.minOverallPercentile),
        meetsOverallThreshold: meetsOverall,
        meetsSectionalThreshold: meetsSectionals,
        sectionalDetails: {
          varc: {
            min: p.minVarcPercentile ? Number(p.minVarcPercentile) : null,
            candidate: candidate.varcPercentile ?? null,
            passed: varcPassed,
          },
          dilr: {
            min: p.minDilrPercentile ? Number(p.minDilrPercentile) : null,
            candidate: candidate.dilrPercentile ?? null,
            passed: dilrPassed,
          },
          qa: {
            min: p.minQaPercentile ? Number(p.minQaPercentile) : null,
            candidate: candidate.qaPercentile ?? null,
            passed: qaPassed,
          },
        },
        classProfile: {
          medianWorkExMonths: p.medianWorkExMonths ? Number(p.medianWorkExMonths) : null,
          workEx25thPercentile: p.workEx25thPercentileMonths ? Number(p.workEx25thPercentileMonths) : null,
          workEx75thPercentile: p.workEx75thPercentileMonths ? Number(p.workEx75thPercentileMonths) : null,
          genderDiversityPct: p.genderDiversityPct ? Number(p.genderDiversityPct) : null,
          academicDiversityPct: p.academicDiversityPct ? Number(p.academicDiversityPct) : null,
          medianUgScorePct: p.medianUgScorePct ? Number(p.medianUgScorePct) : null,
          batchSize: p.batchSize,
        },
        workExAssessment: {
          category: workExCat,
          monthsDeltaFromMedian: candidate.workExMonths - medianEx,
        },
        academicDiversityAdvantage,
        fitTier,
        placementOverview,
        aicteIntake,
        thresholdNotice: p.thresholdNotice,
        governanceNote: 'Shortlisting threshold for interview call, not an admission guarantee. Final admission depends on composite score (CAT score, Class 10/12/UG academic performance, work experience, diversity, and PI/WAT performance). A probabilistic admission score cannot be scientifically derived from rank alone.',
        sourceName: source?.sourceName || 'Official Institute Admission Criteria',
      });
    }

    return results;
  }
}

export const cfManagementService = new CfManagementService();
