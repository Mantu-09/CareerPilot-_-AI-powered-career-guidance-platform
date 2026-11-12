/**
 * College Finder — Fee Schedule and Review Queue Service (Phase 8 Part B)
 */

import { CfFeeComponent } from '../../models/college-finder/CfFeeComponent.model';
import { CfFeeSubmission, FeeComponentEntry, FeeWaiverRule } from '../../models/college-finder/CfFeeSubmission.model';
import { CfFee } from '../../models/college-finder/CfFee.model';
import { CfCollege } from '../../models/college-finder/CfCollege.model';
import { registerCfAssociations } from '../../models/college-finder';
import sequelize from '../../config/database';

registerCfAssociations();
import crypto from 'crypto';

export interface FeeScheduleResult {
  collegeId: string;
  collegeName: string;
  academicYear: string;
  components: Array<{
    id: string;
    component: string;
    amountInr: number;
    period: string;
    categoryRule: string;
    quota: string | null;
    sourceRef: string | null;
    verifiedStatus: string;
  }>;
  waiverRules: FeeWaiverRule[];
  statedTotalInr: number | null;
  calculatedTotalInr: number | null;
  provenance: {
    sourceType: string;
    sourceUrl: string | null;
    verifiedStatus: string;
    retrievedAt: Date | null;
  };
}

export async function getCollegeFeeSchedule(
  collegeId: string,
  academicYear?: string
): Promise<FeeScheduleResult | null> {
  const college = await CfCollege.findByPk(collegeId, { attributes: ['id', 'name'] });
  if (!college) return null;

  const whereClause: any = { collegeId };
  if (academicYear) whereClause.academicYear = academicYear;

  const components = await CfFeeComponent.findAll({
    where: whereClause,
    order: [['amountInr', 'DESC']],
  });

  const latestSubmission = await CfFeeSubmission.findOne({
    where: { collegeId, status: 'approved' },
    order: [['academicYear', 'DESC']],
  });

  const waiverRules: FeeWaiverRule[] = latestSubmission?.waiverRulesJson || [];

  return {
    collegeId: college.id,
    collegeName: college.name,
    academicYear: components[0]?.academicYear || latestSubmission?.academicYear || '2024-2025',
    components: components.map((c) => ({
      id: c.id,
      component: c.component,
      amountInr: Number(c.amountInr),
      period: c.period,
      categoryRule: c.categoryRule,
      quota: c.quota,
      sourceRef: c.sourceRef,
      verifiedStatus: c.verifiedStatus,
    })),
    waiverRules,
    statedTotalInr: latestSubmission?.statedTotalInr ? Number(latestSubmission.statedTotalInr) : null,
    calculatedTotalInr: latestSubmission?.calculatedTotalInr ? Number(latestSubmission.calculatedTotalInr) : null,
    provenance: {
      sourceType: latestSubmission?.sourceType || 'institutional_disclosure',
      sourceUrl: latestSubmission?.sourceUrl || null,
      verifiedStatus: components[0]?.verifiedStatus || 'unverified',
      retrievedAt: components[0]?.retrievedAt || null,
    },
  };
}

export async function submitFeeDocumentForReview(input: {
  collegeId: string;
  academicYear: string;
  degreeLevel?: string;
  sourceType: string;
  sourceUrl?: string;
  rawText?: string;
  statedTotalInr?: number;
  components: FeeComponentEntry[];
  waiverRules?: FeeWaiverRule[];
}): Promise<CfFeeSubmission> {
  const durationYears = input.degreeLevel === 'ug_5yr' ? 5 : input.degreeLevel === 'pg_2yr' ? 2 : 4;

  let calculatedTotal = 0;
  for (const comp of input.components) {
    if (comp.period === 'year') {
      calculatedTotal += comp.amountInr * durationYears;
    } else if (comp.period === 'semester') {
      calculatedTotal += comp.amountInr * (durationYears * 2);
    } else {
      calculatedTotal += comp.amountInr;
    }
  }

  const stated = input.statedTotalInr || calculatedTotal;
  const diff = Math.abs(calculatedTotal - stated);
  const discrepancyPct = stated > 0 ? Number(((diff / stated) * 100).toFixed(2)) : 0;

  const docHash = crypto
    .createHash('sha256')
    .update(JSON.stringify(input.components) + (input.rawText || ''))
    .digest('hex');

  return await CfFeeSubmission.create({
    collegeId: input.collegeId,
    academicYear: input.academicYear,
    sourceType: input.sourceType,
    sourceUrl: input.sourceUrl || null,
    docHash,
    status: 'pending', // Always routes to human review queue
    statedTotalInr: stated,
    calculatedTotalInr: calculatedTotal,
    discrepancyPct,
    componentsJson: input.components,
    waiverRulesJson: input.waiverRules || [],
  });
}

export async function listPendingFeeSubmissions(): Promise<CfFeeSubmission[]> {
  return await CfFeeSubmission.findAll({
    where: { status: 'pending' },
    order: [['createdAt', 'DESC']],
    include: [{ model: CfCollege, as: 'college', attributes: ['id', 'name', 'state'] }],
  });
}

export async function reviewFeeSubmission(
  submissionId: string,
  action: 'approve' | 'reject',
  reviewerId?: string,
  reviewerNotes?: string
): Promise<CfFeeSubmission | null> {
  const submission = await CfFeeSubmission.findByPk(submissionId);
  if (!submission) return null;

  submission.status = action === 'approve' ? 'approved' : 'rejected';
  submission.reviewerId = reviewerId || null;
  submission.reviewerNotes = reviewerNotes || null;
  submission.reviewedAt = new Date();
  await submission.save();

  if (action === 'approve') {
    // Populate cf_fee_components
    await CfFeeComponent.destroy({
      where: { collegeId: submission.collegeId, academicYear: submission.academicYear },
    });

    for (const comp of submission.componentsJson) {
      await CfFeeComponent.create({
        collegeId: submission.collegeId,
        programId: submission.programId,
        academicYear: submission.academicYear,
        component: comp.component,
        amountInr: comp.amountInr,
        period: comp.period,
        categoryRule: comp.categoryRule,
        quota: comp.quota || 'All India / Open',
        docHash: submission.docHash,
        sourceRef: submission.sourceUrl,
        method: 'admin_approved',
        confidence: 1.0,
        verifiedStatus: 'verified',
      });
    }

    // Roll up tuition into cf_fees
    const tuition = submission.componentsJson.find((c) => c.component === 'tuition');
    if (tuition) {
      const [sourceRows] = await sequelize.query(
        "SELECT id FROM cf_sources WHERE authority_role = 'fee_regulation' LIMIT 1"
      );
      const feeSourceId = (sourceRows as any[])[0]?.id;
      if (feeSourceId) {
        await CfFee.destroy({
          where: { collegeId: submission.collegeId, academicYear: submission.academicYear },
        });
        await CfFee.create({
          collegeId: submission.collegeId,
          programId: submission.programId,
          academicYear: submission.academicYear,
          feeType: 'tuition',
          amountInr: tuition.amountInr,
          studentCategory: 'general',
          sourceId: feeSourceId,
          verifiedStatus: 'verified',
        });
      }
    }
  }

  return submission;
}
