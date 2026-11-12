/**
 * College Finder — Verified Student Insights Service (Phase 11 Task 5)
 *
 * Implements structured student ratings & moderation flow:
 * - 5 Dimensions: Hostel Quality, Faculty Support, Placement Reality, Campus Safety, Cost Surprises (1-5)
 * - Strict statistical & privacy threshold: Aggregates & reviews hidden unless N >= 5 verified responses
 * - Moderation queue: reviewText requires approval ('approved') before public display
 * - DPDP compliant attribution: Anonymous by default unless explicit consent granted
 * - Report and takedown workflows
 */

import { CfStudentInsight, InsightModerationStatus } from '../../models/college-finder/CfStudentInsight.model';
import { CfCollege } from '../../models/college-finder/CfCollege.model';
import User from '../../models/User.model';
import UserProfile from '../../models/UserProfile.model';
import { Op } from 'sequelize';
import { logger } from '../../utils/logger';

export const MIN_INSIGHTS_THRESHOLD = 5;

export interface SubmitInsightInput {
  collegeId: string;
  userId: string;
  programName?: string;
  enrollmentBatchYear?: number;
  graduationYear?: number;
  hostelRating: number;
  facultyRating: number;
  placementRealityRating: number;
  campusSafetyRating: number;
  costSurprisesRating: number;
  reviewText?: string;
  displayAttributionConsent?: boolean;
}

export interface CollegeInsightsAggregateResponse {
  collegeId: string;
  hasSufficientResponses: boolean;
  responseCount: number;
  thresholdNeeded: number;
  thresholdNotice: string;
  recencyDays?: number | null;
  aggregateRatings: {
    hostelQuality: number;
    facultySupport: number;
    placementReality: number;
    campusSafety: number;
    costSurprises: number;
    overallScore: number;
  } | null;
  approvedReviews: Array<{
    id: string;
    programName?: string;
    graduationYear?: number;
    authorLabel: string;
    reviewText: string;
    createdAt: Date;
    ratings: {
      hostelQuality: number;
      facultySupport: number;
      placementReality: number;
      campusSafety: number;
      costSurprises: number;
    };
  }>;
}

export class CfStudentInsightService {
  /**
   * Submits a new or updated structured survey response.
   * Auto-sets moderation_status to 'pending' if reviewText is provided.
   */
  async submitInsight(
    inputOrCollegeId: SubmitInsightInput | string,
    maybeUserId?: string,
    maybeData?: Partial<SubmitInsightInput>
  ): Promise<CfStudentInsight> {
    const input: SubmitInsightInput =
      typeof inputOrCollegeId === 'string'
        ? {
            collegeId: inputOrCollegeId,
            userId: maybeUserId!,
            ...(maybeData as any),
          }
        : inputOrCollegeId;

    // Validate bounds
    const ratings = [
      input.hostelRating,
      input.facultyRating,
      input.placementRealityRating,
      input.campusSafetyRating,
      input.costSurprisesRating,
    ];
    for (const r of ratings) {
      if (!Number.isInteger(r) || r < 1 || r > 5) {
        throw new Error('All category ratings must be integers between 1 and 5.');
      }
    }

    // Verify user is active
    const user = await User.findByPk(input.userId);
    if (!user || user.status !== 'active') {
      throw new Error('Only active, registered students and mentors may submit college insights.');
    }

    const [insight, created] = await CfStudentInsight.findOrCreate({
      where: {
        collegeId: input.collegeId,
        userId: input.userId,
      },
      defaults: {
        collegeId: input.collegeId,
        userId: input.userId,
        isVerifiedStudent: true,
        programName: input.programName || null,
        enrollmentBatchYear: input.enrollmentBatchYear || null,
        graduationYear: input.graduationYear || null,
        hostelRating: input.hostelRating,
        facultyRating: input.facultyRating,
        placementRealityRating: input.placementRealityRating,
        campusSafetyRating: input.campusSafetyRating,
        costSurprisesRating: input.costSurprisesRating,
        reviewText: input.reviewText?.trim() || null,
        displayAttributionConsent: Boolean(input.displayAttributionConsent),
        moderationStatus: input.reviewText?.trim() ? 'pending' : 'approved',
      },
    });

    if (!created) {
      await insight.update({
        programName: input.programName !== undefined ? input.programName : insight.programName,
        enrollmentBatchYear: input.enrollmentBatchYear !== undefined ? input.enrollmentBatchYear : insight.enrollmentBatchYear,
        graduationYear: input.graduationYear !== undefined ? input.graduationYear : insight.graduationYear,
        hostelRating: input.hostelRating,
        facultyRating: input.facultyRating,
        placementRealityRating: input.placementRealityRating,
        campusSafetyRating: input.campusSafetyRating,
        costSurprisesRating: input.costSurprisesRating,
        reviewText: input.reviewText?.trim() || null,
        displayAttributionConsent: Boolean(input.displayAttributionConsent),
        moderationStatus: input.reviewText?.trim() ? 'pending' : 'approved',
      });
    }

    return insight;
  }

  /**
   * Retrieves insights for a college, enforcing the N >= 5 response threshold.
   * If N < 5, aggregate scores and text reviews are strictly omitted.
   */
  async getCollegeInsights(collegeId: string): Promise<any> {
    // Only count verified, non-taken-down responses
    const responses = await CfStudentInsight.findAll({
      where: {
        collegeId,
        isVerifiedStudent: true,
        isTakenDown: false,
      },
      order: [['createdAt', 'DESC']],
    });

    const totalCount = responses.length;

    // Hard Rule: If responses < 5, show nothing numeric or individual
    if (totalCount < MIN_INSIGHTS_THRESHOLD) {
      return {
        collegeId,
        hasSufficientResponses: false,
        responseCount: totalCount,
        sampleSize: totalCount,
        thresholdNeeded: MIN_INSIGHTS_THRESHOLD,
        thresholdRequired: MIN_INSIGHTS_THRESHOLD,
        thresholdNotice: `More student reviews needed (${totalCount}/${MIN_INSIGHTS_THRESHOLD} received). To maintain statistical integrity and student privacy, aggregate ratings unlock at ${MIN_INSIGHTS_THRESHOLD} verified responses.`,
        aggregateRatings: null,
        approvedReviews: [],
      };
    }

    // Calculate averages (1 decimal place)
    const sumHostel = responses.reduce((acc, r) => acc + r.hostelRating, 0);
    const sumFaculty = responses.reduce((acc, r) => acc + r.facultyRating, 0);
    const sumPlacement = responses.reduce((acc, r) => acc + r.placementRealityRating, 0);
    const sumSafety = responses.reduce((acc, r) => acc + r.campusSafetyRating, 0);
    const sumCost = responses.reduce((acc, r) => acc + r.costSurprisesRating, 0);

    const avgHostel = Math.round((sumHostel / totalCount) * 10) / 10;
    const avgFaculty = Math.round((sumFaculty / totalCount) * 10) / 10;
    const avgPlacement = Math.round((sumPlacement / totalCount) * 10) / 10;
    const avgSafety = Math.round((sumSafety / totalCount) * 10) / 10;
    const avgCost = Math.round((sumCost / totalCount) * 10) / 10;

    const overallScore = Math.round(((avgHostel + avgFaculty + avgPlacement + avgSafety + avgCost) / 5) * 10) / 10;

    // Calculate recency
    const newestDate = responses[0].createdAt ? new Date(responses[0].createdAt).getTime() : Date.now();
    const recencyDays = Math.max(0, Math.floor((Date.now() - newestDate) / (1000 * 60 * 60 * 24)));

    // Filter approved text reviews for display
    const approvedList = responses.filter((r) => r.moderationStatus === 'approved' && Boolean(r.reviewText));

    // Resolve author labels respecting DPDP consent
    const userIds = approvedList.map((r) => r.userId);
    const profiles = await UserProfile.findAll({
      where: { userId: { [Op.in]: userIds } },
      attributes: ['userId', 'firstName', 'lastName'],
    });
    const profileMap = new Map(profiles.map((p) => [p.userId, p]));

    const approvedReviews = approvedList.map((r) => {
      let authorLabel = 'Verified Student';
      let authorName = 'Anonymous Student';
      if (r.graduationYear) {
        authorLabel = r.graduationYear < 2026 ? `Verified Alumnus, Class of ${r.graduationYear}` : `Verified Student, Class of ${r.graduationYear}`;
      }

      if (r.displayAttributionConsent) {
        const p = profileMap.get(r.userId);
        if (p?.firstName) {
          authorName = `${p.firstName} ${p.lastName ? p.lastName.charAt(0) + '.' : ''}`.trim();
          authorLabel = `${authorName} (${authorLabel})`;
        }
      }

      return {
        id: r.id,
        programName: r.programName || undefined,
        graduationYear: r.graduationYear || undefined,
        authorLabel,
        authorName,
        isVerifiedStudent: r.isVerifiedStudent,
        reviewText: r.reviewText!,
        createdAt: r.createdAt,
        hostelRating: r.hostelRating,
        facultyRating: r.facultyRating,
        placementRealityRating: r.placementRealityRating,
        campusSafetyRating: r.campusSafetyRating,
        costSurprisesRating: r.costSurprisesRating,
        ratings: {
          hostelQuality: r.hostelRating,
          facultySupport: r.facultyRating,
          placementReality: r.placementRealityRating,
          campusSafety: r.campusSafetyRating,
          costSurprises: r.costSurprisesRating,
        },
      };
    });

    return {
      collegeId,
      hasSufficientResponses: true,
      responseCount: totalCount,
      sampleSize: totalCount,
      thresholdNeeded: MIN_INSIGHTS_THRESHOLD,
      thresholdRequired: MIN_INSIGHTS_THRESHOLD,
      thresholdNotice: `Statistical threshold met (${totalCount}/${MIN_INSIGHTS_THRESHOLD}). Overall insights unlocked.`,
      aggregateRatings: {
        hostelQuality: avgHostel,
        facultySupport: avgFaculty,
        placementReality: avgPlacement,
        campusSafety: avgSafety,
        costSurprises: avgCost,
        overallScore,
      },
      recencyDays,
      approvedReviews,
    };
  }

  /**
   * Admin Moderation: Approves or rejects a review text.
   */
  async moderateReview(
    insightId: string,
    action: 'approved' | 'rejected',
    moderatorUserId: string,
    rejectionReason?: string
  ): Promise<CfStudentInsight> {
    const insight = await CfStudentInsight.findByPk(insightId);
    if (!insight) {
      throw new Error(`Insight with ID ${insightId} not found.`);
    }

    await insight.update({
      moderationStatus: action,
      moderatedBy: moderatorUserId,
      moderatedAt: new Date(),
      rejectionReason: action === 'rejected' ? rejectionReason || 'Violated community guidelines' : null,
    });

    return insight;
  }

  async moderateInsight(
    insightId: string,
    moderatorUserIdOrAction: string,
    actionOrUserId: 'approved' | 'rejected' | string,
    rejectionReason?: string
  ): Promise<CfStudentInsight> {
    const action = (actionOrUserId === 'approved' || actionOrUserId === 'rejected' ? actionOrUserId : moderatorUserIdOrAction) as 'approved' | 'rejected';
    const modUser = actionOrUserId === 'approved' || actionOrUserId === 'rejected' ? moderatorUserIdOrAction : actionOrUserId;
    return this.moderateReview(insightId, action, modUser, rejectionReason);
  }

  /**
   * Reports a review for inappropriate content, profanity, or defamation.
   * Auto-hides if report count exceeds 3.
   */
  async reportReview(insightId: string, reason: string): Promise<any> {
    const insight = await CfStudentInsight.findByPk(insightId);
    if (!insight) {
      throw new Error(`Insight with ID ${insightId} not found.`);
    }

    const newCount = insight.reportCount + 1;
    const shouldHide = newCount >= 3;

    await insight.update({
      reportCount: newCount,
      isTakenDown: shouldHide ? true : insight.isTakenDown,
      takedownReason: shouldHide ? `Auto-takedown: Exceeded report threshold (${newCount} reports: ${reason})` : insight.takedownReason,
    });

    return {
      reportCount: newCount,
      isHidden: shouldHide,
      insight,
    };
  }

  async reportInsight(insightId: string, reason = 'Flagged by user'): Promise<any> {
    const res = await this.reportReview(insightId, reason);
    return res.insight || res;
  }

  /**
   * Admin Takedown: Removes a review following legal/factual notice.
   */
  async takedownReview(insightId: string, reason: string, adminUserId?: string): Promise<CfStudentInsight> {
    const insight = await CfStudentInsight.findByPk(insightId);
    if (!insight) {
      throw new Error(`Insight with ID ${insightId} not found.`);
    }

    await insight.update({
      isTakenDown: true,
      takedownReason: reason,
      moderatedBy: adminUserId || null,
      moderatedAt: new Date(),
    });

    return insight;
  }

  async takedownInsight(insightId: string, reason: string, adminUserId?: string): Promise<CfStudentInsight> {
    return this.takedownReview(insightId, reason, adminUserId);
  }

  /**
   * Lists items currently in the moderation queue.
   */
  async getModerationQueue(status: InsightModerationStatus = 'pending', limit = 50): Promise<CfStudentInsight[]> {
    return CfStudentInsight.findAll({
      where: {
        moderationStatus: status,
        reviewText: { [Op.ne]: null },
        isTakenDown: false,
      },
      order: [['reportCount', 'DESC'], ['createdAt', 'ASC']],
      limit,
    });
  }
}

export const cfStudentInsightService = new CfStudentInsightService();
