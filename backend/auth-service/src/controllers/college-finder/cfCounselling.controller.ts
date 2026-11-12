/**
 * College Finder — Counselling Copilot Controller (Phase 5)
 *
 * Implements endpoints for:
 *   1. Preference Profile management (weights, branch preferences, hard filters, consent)
 *   2. Choice-List Optimizer (expected-utility ordering, safety cushion, dominated choice prune)
 *   3. Monte Carlo Outcome Simulation (distribution, top-3/5/10 chances, expected rank)
 *   4. Round Strategy Advisor (Freeze, Float, Slide, MCC Free Exit, reporting risk)
 *   5. Export (CSV, printable worksheet, ICS calendar)
 *   6. Timeline Events & Deadline Alert Subscriptions (3 days, 1 day, 3 hours)
 *   7. Documents Checklist (validity rules, April 1 rule, last-year reference)
 */

import { Request, Response } from 'express';
import {
  CfCounsellingProfile,
  CfChoiceList,
  CfChoiceListItem,
  CfCounsellingAllotment,
  CfCounsellingAlertSubscription,
  CfCounsellingEvent,
} from '../../models/college-finder';
import {
  buildOptimizedChoiceList,
  CandidateProgram,
  UserCounsellingPreferences,
} from '../../models/college-finder/counselling/choiceListOptimizer';
import {
  simulateChoiceListOutcomes,
  SimChoiceInput,
} from '../../models/college-finder/counselling/outcomeSimulator';
import {
  evaluateRoundStrategy,
  RoundStrategyInput,
} from '../../models/college-finder/counselling/roundStrategyAdvisor';
import {
  generateChoiceListCsv,
  generatePrintableWorksheetHtml,
  generateCounsellingEventsIcs,
  ExportChoiceItem,
} from '../../models/college-finder/counselling/exportService';
import {
  getCounsellingDocumentsChecklist,
} from '../../models/college-finder/counselling/documentsChecklistService';
import {
  calculateAlertTimestamps,
} from '../../models/college-finder/counselling/counsellingAlertService';
import { predictCollegesV2 } from '../../models/college-finder/predictor/probabilisticPredictor';
import { logger } from '../../utils/logger';

export class CfCounsellingController {
  /**
   * GET /colleges/counselling/profile
   */
  static async getProfile(req: Request, res: Response): Promise<Response> {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Authentication required' });
      }

      const authority = (req.query.authority as string) || 'JoSAA';
      const examCode = (req.query.examCode as string) || (authority === 'MCC' ? 'NEET-UG' : 'JEE-Main');

      const profile = await CfCounsellingProfile.findOne({
        where: { userId, counsellingAuthority: authority, examCode },
      });

      return res.json({
        success: true,
        data: profile || null,
      });
    } catch (err: any) {
      logger.error('[CfCounselling] getProfile error:', err);
      return res.status(500).json({ success: false, message: 'Failed to retrieve counselling profile' });
    }
  }

  /**
   * PUT /colleges/counselling/profile
   */
  static async updateProfile(req: Request, res: Response): Promise<Response> {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Authentication required' });
      }

      const {
        counsellingAuthority = 'JoSAA',
        examCode = 'JEE-Main',
        category,
        gender = 'male',
        homeState,
        isPwD = false,
        rank,
        categoryRank,
        preferenceWeights,
        branchWeights,
        excludedStates,
        excludedBranches,
        minBudgetInr,
        maxBudgetInr,
        dpdpConsent,
      } = req.body;

      if (!category || !homeState || rank == null) {
        return res.status(400).json({
          success: false,
          message: 'category, homeState, and rank are required fields',
        });
      }

      // Check DPDP Consent
      if (!dpdpConsent || !dpdpConsent.consented) {
        return res.status(400).json({
          success: false,
          message: 'Explicit DPDP consent is required to process and store personal counselling preferences.',
        });
      }

      const [profile] = await CfCounsellingProfile.upsert({
        userId,
        counsellingAuthority,
        examCode,
        category,
        gender,
        homeState,
        isPwD: Boolean(isPwD),
        rank: Number(rank),
        categoryRank: categoryRank ? Number(categoryRank) : null,
        preferenceWeights: preferenceWeights || { branch: 0.35, prestige: 0.25, location: 0.15, fees: 0.1, placement: 0.15 },
        branchWeights: branchWeights || {},
        excludedStates: excludedStates || [],
        excludedBranches: excludedBranches || [],
        minBudgetInr: minBudgetInr ? Number(minBudgetInr) : null,
        maxBudgetInr: maxBudgetInr ? Number(maxBudgetInr) : null,
        dpdpConsent: {
          consented: true,
          consentedAt: new Date().toISOString(),
          purpose: 'counselling_guidance',
        },
      });

      return res.json({
        success: true,
        data: profile,
        message: 'Counselling profile saved successfully',
      });
    } catch (err: any) {
      logger.error('[CfCounselling] updateProfile error:', err);
      return res.status(500).json({ success: false, message: 'Failed to save counselling profile' });
    }
  }

  /**
   * POST /colleges/counselling/optimize
   * Generates an ordered, non-dominated choice list using candidate predictions and preferences.
   */
  static async optimizeChoices(req: Request, res: Response): Promise<Response> {
    try {
      const {
        exam = 'JEE-Main',
        rank,
        categoryRank,
        category,
        gender = 'male',
        homeState,
        isPwD = false,
        preferenceWeights = { branch: 0.35, prestige: 0.25, location: 0.15, fees: 0.1, placement: 0.15 },
        branchWeights = {},
        preferredStates = [],
        excludedStates = [],
        excludedBranches = [],
        maxBudgetInr,
        minLikelyChoices = 3,
        maxListLength = 50,
        candidates: customCandidates,
      } = req.body;

      if (!rank || !category || !homeState) {
        return res.status(400).json({
          success: false,
          message: 'rank, category, and homeState are required to optimize choices',
        });
      }

      let candidateList: CandidateProgram[] = [];

      if (customCandidates && Array.isArray(customCandidates) && customCandidates.length > 0) {
        candidateList = customCandidates;
      } else {
        // Query predictor engine directly for student options
        const predResult = await predictCollegesV2({
          exam,
          rank: Number(rank),
          categoryRank: categoryRank ? Number(categoryRank) : null,
          category,
          gender,
          homeState,
          limit: 150,
        });

        candidateList = predResult.items.map((r: any) => ({
          collegeId: r.college.id,
          collegeName: r.college.name,
          state: r.college.state,
          district: r.college.district || undefined,
          nirfRank: r.college.latest_nirf_rank,
          tier: r.college.college_type || undefined,
          programName: r.programme.name,
          branchGroup: r.programme.stream || undefined,
          quota: r.seat.quota,
          seatType: r.seat.seat_type,
          genderPool: r.seat.gender_pool,
          rankBasis: r.seat.rank_basis,
          admissionProbability: r.probability.value,
          probabilityBand: r.probability.band,
          isPinned: false,
        }));
      }

      const prefs: UserCounsellingPreferences = {
        weights: preferenceWeights,
        branchWeights,
        preferredStates,
        homeState,
        excludedStates,
        excludedBranches,
        maxBudgetInr: maxBudgetInr ? Number(maxBudgetInr) : null,
        minLikelyChoices: Number(minLikelyChoices),
        maxListLength: Number(maxListLength),
      };

      const result = buildOptimizedChoiceList(candidateList, prefs);

      return res.json({
        success: true,
        data: result,
      });
    } catch (err: any) {
      logger.error('[CfCounselling] optimizeChoices error:', err);
      return res.status(500).json({ success: false, message: 'Failed to optimize choice list' });
    }
  }

  /**
   * POST /colleges/counselling/choice-lists
   * Saves or creates a persistent choice list.
   */
  static async saveChoiceList(req: Request, res: Response): Promise<Response> {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Authentication required' });
      }

      const {
        title = 'My JoSAA Choice List',
        counsellingAuthority = 'JoSAA',
        examCode = 'JEE-Main',
        year = 2026,
        items,
        simulationSummary,
      } = req.body;

      if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ success: false, message: 'Choice items array is required' });
      }

      // Create Choice List
      const choiceList = await CfChoiceList.create({
        userId,
        title,
        counsellingAuthority,
        examCode,
        year,
        totalChoices: items.length,
        simulationSummary: simulationSummary || null,
        status: 'draft',
        version: 1,
      });

      // Bulk create items
      const itemRows = items.map((it: any, idx: number) => ({
        choiceListId: choiceList.id,
        position: idx + 1,
        collegeId: it.collegeId,
        collegeName: it.collegeName,
        instituteCode: it.instituteCode || null,
        programName: it.programName,
        programCode: it.programCode || null,
        quota: it.quota,
        seatType: it.seatType,
        genderPool: it.genderPool,
        rankBasis: it.rankBasis || null,
        admissionProbability: it.admissionProbability ?? 0.5,
        marginalProbability: it.marginalProbability ?? 0.0,
        probabilityBand: it.probabilityBand || 'borderline',
        isPinned: Boolean(it.isPinned),
        userNotes: it.userNotes || null,
      }));

      await CfChoiceListItem.bulkCreate(itemRows);

      return res.status(201).json({
        success: true,
        data: {
          choiceListId: choiceList.id,
          title: choiceList.title,
          totalChoices: items.length,
        },
        message: 'Choice list saved successfully',
      });
    } catch (err: any) {
      logger.error('[CfCounselling] saveChoiceList error:', err);
      return res.status(500).json({ success: false, message: 'Failed to save choice list' });
    }
  }

  /**
   * GET /colleges/counselling/choice-lists
   */
  static async listChoiceLists(req: Request, res: Response): Promise<Response> {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Authentication required' });
      }

      const lists = await CfChoiceList.findAll({
        where: { userId },
        order: [['createdAt', 'DESC']],
      });

      return res.json({ success: true, data: lists });
    } catch (err: any) {
      logger.error('[CfCounselling] listChoiceLists error:', err);
      return res.status(500).json({ success: false, message: 'Failed to list choice lists' });
    }
  }

  /**
   * GET /colleges/counselling/choice-lists/:id
   */
  static async getChoiceList(req: Request, res: Response): Promise<Response> {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Authentication required' });
      }

      const choiceList = await CfChoiceList.findOne({
        where: { id: req.params.id, userId },
        include: [{ model: CfChoiceListItem, as: 'items' }],
        order: [[{ model: CfChoiceListItem, as: 'items' }, 'position', 'ASC']],
      });

      if (!choiceList) {
        return res.status(404).json({ success: false, message: 'Choice list not found' });
      }

      return res.json({ success: true, data: choiceList });
    } catch (err: any) {
      logger.error('[CfCounselling] getChoiceList error:', err);
      return res.status(500).json({ success: false, message: 'Failed to get choice list' });
    }
  }

  /**
   * DELETE /colleges/counselling/choice-lists/:id
   */
  static async deleteChoiceList(req: Request, res: Response): Promise<Response> {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Authentication required' });
      }

      const deleted = await CfChoiceList.destroy({
        where: { id: req.params.id, userId },
      });

      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Choice list not found' });
      }

      return res.json({ success: true, message: 'Choice list deleted' });
    } catch (err: any) {
      logger.error('[CfCounselling] deleteChoiceList error:', err);
      return res.status(500).json({ success: false, message: 'Failed to delete choice list' });
    }
  }

  /**
   * POST /colleges/counselling/choice-lists/:id/simulate
   * Runs Monte Carlo simulation and caches summary.
   */
  static async simulateChoiceList(req: Request, res: Response): Promise<Response> {
    try {
      const userId = (req as any).user?.userId;
      const { candidateRank, numRuns = 2000 } = req.body;

      if (!candidateRank) {
        return res.status(400).json({ success: false, message: 'candidateRank is required for simulation' });
      }

      const choiceList = await CfChoiceList.findOne({
        where: { id: req.params.id, ...(userId ? { userId } : {}) },
        include: [{ model: CfChoiceListItem, as: 'items' }],
        order: [[{ model: CfChoiceListItem, as: 'items' }, 'position', 'ASC']],
      });

      if (!choiceList) {
        return res.status(404).json({ success: false, message: 'Choice list not found' });
      }

      const simInputs: SimChoiceInput[] = (choiceList as any).items.map((it: any) => ({
        position: it.position,
        collegeName: it.collegeName,
        programName: it.programName,
        admissionProbability: it.admissionProbability,
      }));

      const simResult = simulateChoiceListOutcomes(simInputs, Number(candidateRank), Number(numRuns));

      // Cache on choice list model
      await choiceList.update({ simulationSummary: simResult as any });

      return res.json({
        success: true,
        data: simResult,
      });
    } catch (err: any) {
      logger.error('[CfCounselling] simulateChoiceList error:', err);
      return res.status(500).json({ success: false, message: 'Simulation failed' });
    }
  }

  /**
   * GET /colleges/counselling/choice-lists/:id/export
   * Query params: ?format=csv | html
   */
  static async exportChoiceList(req: Request, res: Response): Promise<void> {
    try {
      const format = (req.query.format as string) || 'csv';

      const choiceList = await CfChoiceList.findByPk(req.params.id, {
        include: [{ model: CfChoiceListItem, as: 'items' }],
        order: [[{ model: CfChoiceListItem, as: 'items' }, 'position', 'ASC']],
      });

      if (!choiceList) {
        res.status(404).json({ success: false, message: 'Choice list not found' });
        return;
      }

      const meta = {
        title: choiceList.title,
        counsellingAuthority: choiceList.counsellingAuthority,
        examCode: choiceList.examCode,
        year: choiceList.year,
        totalChoices: choiceList.totalChoices,
      };

      const items: ExportChoiceItem[] = (choiceList as any).items.map((it: any) => ({
        position: it.position,
        instituteCode: it.instituteCode,
        collegeName: it.collegeName,
        programName: it.programName,
        quota: it.quota,
        seatType: it.seatType,
        genderPool: it.genderPool,
        rankBasis: it.rankBasis,
        probabilityBand: it.probabilityBand,
        admissionProbability: it.admissionProbability,
        marginalProbability: it.marginalProbability,
        isPinned: it.isPinned,
        userNotes: it.userNotes,
      }));

      if (format === 'csv') {
        const csvContent = generateChoiceListCsv(meta, items);
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="counselling_choices_${choiceList.id.slice(0, 8)}.csv"`);
        res.send(csvContent);
      } else {
        const htmlContent = generatePrintableWorksheetHtml(meta, items);
        res.setHeader('Content-Type', 'text/html');
        res.send(htmlContent);
      }
    } catch (err: any) {
      logger.error('[CfCounselling] exportChoiceList error:', err);
      res.status(500).json({ success: false, message: 'Export failed' });
    }
  }

  /**
   * POST /colleges/counselling/strategy
   * Advises on Freeze, Float, Slide, or MCC alternatives.
   */
  static async adviseRoundStrategy(req: Request, res: Response): Promise<Response> {
    try {
      const {
        authority = 'JoSAA',
        currentRound = 1,
        totalRounds = 5,
        allottedChoicePosition = null,
        allottedCollegeName = null,
        allottedProgramName = null,
        allottedQuota = null,
        allottedCategory = null,
        choiceList = [],
      } = req.body;

      const input: RoundStrategyInput = {
        authority,
        currentRound: Number(currentRound),
        totalRounds: Number(totalRounds),
        allottedChoicePosition: allottedChoicePosition ? Number(allottedChoicePosition) : null,
        allottedCollegeName,
        allottedProgramName,
        allottedQuota,
        allottedCategory,
        choiceList,
      };

      const advice = evaluateRoundStrategy(input);

      return res.json({
        success: true,
        data: advice,
      });
    } catch (err: any) {
      logger.error('[CfCounselling] adviseRoundStrategy error:', err);
      return res.status(500).json({ success: false, message: 'Failed to evaluate strategy' });
    }
  }

  /**
   * GET /colleges/counselling/events
   */
  static async listEvents(req: Request, res: Response): Promise<Response> {
    try {
      const examCode = req.query.examCode as string;
      const year = req.query.year ? Number(req.query.year) : 2026;

      const where: any = { year };
      if (examCode) where.examCode = examCode;

      const events = await CfCounsellingEvent.findAll({
        where,
        order: [['startsAt', 'ASC NULLS LAST']],
      });

      return res.json({
        success: true,
        data: events,
      });
    } catch (err: any) {
      logger.error('[CfCounselling] listEvents error:', err);
      return res.status(500).json({ success: false, message: 'Failed to list counselling events' });
    }
  }

  /**
   * GET /colleges/counselling/events/export-ics
   */
  static async exportIcsCalendar(req: Request, res: Response): Promise<void> {
    try {
      const year = req.query.year ? Number(req.query.year) : 2026;
      const events = await CfCounsellingEvent.findAll({
        where: { year },
        order: [['startsAt', 'ASC NULLS LAST']],
      });

      const icsString = generateCounsellingEventsIcs(events as any);

      res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="counselling_schedule_2026.ics"');
      res.send(icsString);
    } catch (err: any) {
      logger.error('[CfCounselling] exportIcsCalendar error:', err);
      res.status(500).json({ success: false, message: 'Calendar export failed' });
    }
  }

  /**
   * POST /colleges/counselling/alerts/subscribe
   */
  static async subscribeAlerts(req: Request, res: Response): Promise<Response> {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Authentication required' });
      }

      const { counsellingEventId, channel = 'email', dpdpConsent } = req.body;

      if (!counsellingEventId) {
        return res.status(400).json({ success: false, message: 'counsellingEventId is required' });
      }

      if (!dpdpConsent) {
        return res.status(400).json({
          success: false,
          message: 'Explicit DPDP consent is required to receive deadline notifications.',
        });
      }

      const event = await CfCounsellingEvent.findByPk(counsellingEventId);
      if (!event) {
        return res.status(404).json({ success: false, message: 'Counselling event not found' });
      }

      const deadline = event.endsAt || event.startsAt;
      if (!deadline) {
        return res.status(400).json({
          success: false,
          message: 'Cannot schedule alerts for an event with dates To Be Announced.',
        });
      }

      const calcs = calculateAlertTimestamps(new Date(deadline));
      const subs = [];

      for (const c of calcs) {
        // Skip if scheduled time is already in the past
        if (c.scheduledFor.getTime() > Date.now()) {
          const sub = await CfCounsellingAlertSubscription.create({
            userId,
            counsellingEventId,
            examCode: event.examCode,
            channel,
            alertOffset: c.offset,
            scheduledFor: c.scheduledFor,
            dpdpConsent: true,
          });
          subs.push(sub);
        }
      }

      return res.status(201).json({
        success: true,
        data: subs,
        message: `Subscribed to ${subs.length} alerts for this event milestone.`,
      });
    } catch (err: any) {
      logger.error('[CfCounselling] subscribeAlerts error:', err);
      return res.status(500).json({ success: false, message: 'Alert subscription failed' });
    }
  }

  /**
   * GET /colleges/counselling/documents
   */
  static async getDocuments(req: Request, res: Response): Promise<Response> {
    try {
      const authority = (req.query.authority as string) || 'JoSAA';
      const category = (req.query.category as string) || 'OPEN';
      const isPwD = req.query.isPwD === 'true';
      const year = req.query.year ? Number(req.query.year) : 2026;

      const checklist = getCounsellingDocumentsChecklist(authority, category, isPwD, year);

      return res.json({
        success: true,
        data: checklist,
      });
    } catch (err: any) {
      logger.error('[CfCounselling] getDocuments error:', err);
      return res.status(500).json({ success: false, message: 'Failed to retrieve documents checklist' });
    }
  }
}
