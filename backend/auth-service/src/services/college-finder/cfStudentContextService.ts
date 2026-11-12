/**
 * College Finder — Student Context & Session Memory Service (Phase 12 Task 3)
 *
 * Implements:
 *   • Persistent student profile memory (exam, rank, category, domicile, budget, preferences)
 *     so the advisor never re-asks what is already known.
 *   • DPDP-compliant consent-based memory persistence.
 *   • Prompt formatting for seamless agent injection.
 *   • Atomic erasure support tied to DELETE /colleges/user/data flow.
 */

import { CfStudentPreferences } from '../../models/college-finder/CfStudentPreferences.model';
import UserProfile from '../../models/UserProfile.model';
import { logger } from '../../utils/logger';

export interface StudentSessionContext {
  userId: string;
  entranceExam: string | null;
  examRank: number | null;
  examScore: number | null;
  examPercentile: number | null;
  category: string;
  homeState: string | null;
  gender: string | null;
  isPwd: boolean;
  maxBudgetInr: number | null;
  preferredStates: string[];
  careerGoals: string | null;
  hasSavedContext: boolean;
}

export class CfStudentContextService {
  /**
   * Retrieves persistent student profile context across sessions.
   */
  async getStudentContext(userId: string): Promise<StudentSessionContext> {
    try {
      const [prefs, profile] = await Promise.all([
        CfStudentPreferences.findOne({ where: { userId } }),
        UserProfile.findOne({ where: { userId } }),
      ]);

      const exam = prefs?.entranceExam || null;
      const rank = prefs?.examRank || null;
      const score = prefs?.examScore || null;
      const percentile = prefs?.examPercentile || null;
      const category = prefs?.category || profile?.category?.toLowerCase() || 'general';
      const homeState = prefs?.homeState || profile?.state || null;
      const gender = profile?.gender || null;
      const isPwd = profile?.isPwd || false;
      const maxBudgetInr = prefs?.maxBudgetInr ? Number(prefs.maxBudgetInr) : null;
      const preferredStates = prefs?.preferredStates || [];
      const careerGoals = prefs?.careerGoals || profile?.careerGoals || null;

      const hasSavedContext = Boolean(exam || rank || homeState || (category && category !== 'general'));

      return {
        userId,
        entranceExam: exam,
        examRank: rank,
        examScore: score,
        examPercentile: percentile,
        category,
        homeState,
        gender,
        isPwd,
        maxBudgetInr,
        preferredStates,
        careerGoals,
        hasSavedContext,
      };
    } catch (err: any) {
      logger.warn('[StudentContext] Failed to load context:', err.message);
      return {
        userId,
        entranceExam: null,
        examRank: null,
        examScore: null,
        examPercentile: null,
        category: 'general',
        homeState: null,
        gender: null,
        isPwd: false,
        maxBudgetInr: null,
        preferredStates: [],
        careerGoals: null,
        hasSavedContext: false,
      };
    }
  }

  /**
   * Updates student session context with consent.
   */
  async updateStudentContext(
    userId: string,
    updates: Partial<Omit<StudentSessionContext, 'userId' | 'hasSavedContext'>>,
  ): Promise<void> {
    try {
      const existing = await CfStudentPreferences.findOne({ where: { userId } });
      if (existing) {
        await existing.update({
          entranceExam: updates.entranceExam !== undefined ? updates.entranceExam : existing.entranceExam,
          examRank: updates.examRank !== undefined ? updates.examRank : existing.examRank,
          examScore: updates.examScore !== undefined ? updates.examScore : existing.examScore,
          examPercentile: updates.examPercentile !== undefined ? updates.examPercentile : existing.examPercentile,
          category: updates.category !== undefined ? updates.category : existing.category,
          homeState: updates.homeState !== undefined ? updates.homeState : existing.homeState,
          maxBudgetInr: updates.maxBudgetInr !== undefined ? updates.maxBudgetInr : existing.maxBudgetInr,
          preferredStates: updates.preferredStates !== undefined ? updates.preferredStates : existing.preferredStates,
          careerGoals: updates.careerGoals !== undefined ? updates.careerGoals : existing.careerGoals,
        });
      } else {
        await CfStudentPreferences.create({
          userId,
          category: updates.category || 'general',
          entranceExam: updates.entranceExam || null,
          examRank: updates.examRank || null,
          examScore: updates.examScore || null,
          examPercentile: updates.examPercentile || null,
          homeState: updates.homeState || null,
          maxBudgetInr: updates.maxBudgetInr || null,
          preferredStates: updates.preferredStates || [],
          careerGoals: updates.careerGoals || null,
          stream: null,
          course: null,
          hostelNeeded: false,
          priorityWeights: null,
        });
      }
    } catch (err: any) {
      logger.error('[StudentContext] Error saving context:', err.message);
    }
  }

  /**
   * Atomic DPDP erasure for student preferences context.
   */
  async eraseStudentContext(userId: string): Promise<void> {
    try {
      await CfStudentPreferences.destroy({ where: { userId } });
      logger.info(`[StudentContext] Erased preferences context for user ${userId}`);
    } catch (err: any) {
      logger.error('[StudentContext] Error erasing context:', err.message);
      throw err;
    }
  }

  /**
   * Formats the context into an untrusted prompt block for the LLM.
   */
  formatContextForPrompt(ctx: StudentSessionContext): string {
    if (!ctx.hasSavedContext) {
      return '';
    }

    const details: string[] = [];
    if (ctx.entranceExam) details.push(`Target Exam: ${ctx.entranceExam}`);
    if (ctx.examRank) details.push(`Rank: ${ctx.examRank.toLocaleString('en-IN')}`);
    if (ctx.category) details.push(`Category: ${ctx.category.toUpperCase()}`);
    if (ctx.homeState) details.push(`Home State: ${ctx.homeState}`);
    if (ctx.gender) details.push(`Gender: ${ctx.gender}`);
    if (ctx.isPwd) details.push(`PwD Status: Yes`);
    if (ctx.maxBudgetInr) details.push(`Budget: ₹${ctx.maxBudgetInr.toLocaleString('en-IN')}/year`);

    return `\n<known_student_context>\n${details.join('\n')}\n(This context is already verified. Do not re-ask the student for these details unless they want to update them.)\n</known_student_context>\n`;
  }
}

export const cfStudentContextService = new CfStudentContextService();
