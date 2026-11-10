/**
 * College Finder — Actionability and Verified Voices Controller (Phase 11)
 *
 * Implements endpoints for:
 * 1. Official Links & Link Health: GET /colleges/:id/official-links, GET /colleges/links/health
 * 2. Counselling Hubs: GET /colleges/counselling/hubs, GET /colleges/counselling/hubs/:system
 * 3. Campus & Infrastructure: GET /colleges/:id/campus, POST /colleges/:id/campus, GET /colleges/campus/stats
 * 4. MentorConnect Integration: GET /colleges/:id/mentors, GET /colleges/mentors/coverage
 * 5. Verified Student Insights: GET /colleges/:id/insights, POST /colleges/:id/insights, report, moderate, takedown
 * 6. Application Deadlines: GET /colleges/:id/deadlines, GET /colleges/deadlines/upcoming
 */

import { Request, Response } from 'express';
import { cfLinkCheckerService } from '../../services/college-finder/cfLinkCheckerService';
import { cfCounsellingHubService } from '../../services/college-finder/cfCounsellingHubService';
import { cfCampusService } from '../../services/college-finder/cfCampusService';
import { cfMentorConnectService } from '../../services/college-finder/cfMentorConnectService';
import { cfStudentInsightService } from '../../services/college-finder/cfStudentInsightService';
import { cfDeadlinesService } from '../../services/college-finder/cfDeadlinesService';
import { CfOfficialLink } from '../../models/college-finder/CfOfficialLink.model';
import { CfCollege } from '../../models/college-finder/CfCollege.model';
import { logger } from '../../utils/logger';

export class CfActionabilityController {
  // ── 1. Official Links ────────────────────────────────────────────────────────

  static async getOfficialLinks(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      const links = await CfOfficialLink.findAll({
        where: { collegeId: id },
        order: [['linkType', 'ASC']],
      });

      return res.status(200).json({
        success: true,
        data: {
          collegeId: id,
          links,
          total: links.length,
        },
      });
    } catch (err: any) {
      logger.error(`[CfActionabilityController] getOfficialLinks error: ${err.message}`);
      return res.status(500).json({ success: false, message: 'Failed to retrieve official links.' });
    }
  }

  static async getLinkHealth(req: Request, res: Response): Promise<Response> {
    try {
      const stats = await cfLinkCheckerService.getHealthStats();
      return res.status(200).json({ success: true, data: stats });
    } catch (err: any) {
      logger.error(`[CfActionabilityController] getLinkHealth error: ${err.message}`);
      return res.status(500).json({ success: false, message: 'Failed to retrieve link health stats.' });
    }
  }

  // ── 2. Counselling Hubs ──────────────────────────────────────────────────────

  static async listCounsellingHubs(req: Request, res: Response): Promise<Response> {
    try {
      const hubs = await cfCounsellingHubService.listAllHubs();
      return res.status(200).json({ success: true, data: hubs });
    } catch (err: any) {
      logger.error(`[CfActionabilityController] listCounsellingHubs error: ${err.message}`);
      return res.status(500).json({ success: false, message: 'Failed to list counselling hubs.' });
    }
  }

  static async getCounsellingHub(req: Request, res: Response): Promise<Response> {
    try {
      const { system } = req.params;
      const hub = await cfCounsellingHubService.getHubBySlug(system);
      if (!hub) {
        return res.status(404).json({ success: false, message: `Counselling hub '${system}' not found.` });
      }
      return res.status(200).json({ success: true, data: hub });
    } catch (err: any) {
      logger.error(`[CfActionabilityController] getCounsellingHub error: ${err.message}`);
      return res.status(500).json({ success: false, message: 'Failed to retrieve counselling hub.' });
    }
  }

  // ── 3. Campus & Infrastructure ───────────────────────────────────────────────

  static async getCampusInfrastructure(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      const result = await cfCampusService.getCampusByCollege(id);
      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err: any) {
      logger.error(`[CfActionabilityController] getCampusInfrastructure error: ${err.message}`);
      return res.status(500).json({ success: false, message: 'Failed to retrieve campus infrastructure data.' });
    }
  }

  static async recordCampusInfrastructure(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      const record = await cfCampusService.recordCampusData(id, req.body);
      return res.status(201).json({ success: true, data: record });
    } catch (err: any) {
      logger.error(`[CfActionabilityController] recordCampusInfrastructure error: ${err.message}`);
      return res.status(400).json({ success: false, message: err.message });
    }
  }

  static async getCampusStats(req: Request, res: Response): Promise<Response> {
    try {
      const stats = await cfCampusService.getMethodCoverageStats();
      return res.status(200).json({ success: true, data: stats });
    } catch (err: any) {
      logger.error(`[CfActionabilityController] getCampusStats error: ${err.message}`);
      return res.status(500).json({ success: false, message: 'Failed to retrieve campus stats.' });
    }
  }

  // ── 4. MentorConnect Integration ─────────────────────────────────────────────

  static async getCollegeMentors(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      const limit = parseInt(req.query.limit as string, 10) || 10;
      const result = await cfMentorConnectService.getMentorsByCollege(id, limit);
      return res.status(200).json({ success: true, data: result });
    } catch (err: any) {
      logger.error(`[CfActionabilityController] getCollegeMentors error: ${err.message}`);
      return res.status(500).json({ success: false, message: 'Failed to retrieve college mentors.' });
    }
  }

  static async getMentorCoverage(req: Request, res: Response): Promise<Response> {
    try {
      const stats = await cfMentorConnectService.getCoverageStats();
      return res.status(200).json({ success: true, data: stats });
    } catch (err: any) {
      logger.error(`[CfActionabilityController] getMentorCoverage error: ${err.message}`);
      return res.status(500).json({ success: false, message: 'Failed to retrieve mentor coverage stats.' });
    }
  }

  // ── 5. Student Insights ──────────────────────────────────────────────────────

  static async getCollegeInsights(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      const insights = await cfStudentInsightService.getCollegeInsights(id);
      return res.status(200).json({ success: true, data: insights });
    } catch (err: any) {
      logger.error(`[CfActionabilityController] getCollegeInsights error: ${err.message}`);
      return res.status(500).json({ success: false, message: 'Failed to retrieve college insights.' });
    }
  }

  static async submitInsight(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id || req.body.userId;
      if (!userId) {
        return res.status(401).json({ success: false, message: 'User must be authenticated to submit review.' });
      }

      const insight = await cfStudentInsightService.submitInsight({
        ...req.body,
        collegeId: id,
        userId,
      });

      return res.status(201).json({
        success: true,
        data: insight,
        message: insight.reviewText ? 'Review submitted and queued for moderation.' : 'Rating recorded successfully.',
      });
    } catch (err: any) {
      logger.error(`[CfActionabilityController] submitInsight error: ${err.message}`);
      return res.status(400).json({ success: false, message: err.message });
    }
  }

  static async reportInsight(req: Request, res: Response): Promise<Response> {
    try {
      const { insightId } = req.params;
      const { reason } = req.body;
      const result = await cfStudentInsightService.reportReview(insightId, reason || 'Inappropriate content');
      return res.status(200).json({ success: true, data: result, message: 'Report submitted. Thank you for keeping our community safe.' });
    } catch (err: any) {
      logger.error(`[CfActionabilityController] reportInsight error: ${err.message}`);
      return res.status(400).json({ success: false, message: err.message });
    }
  }

  static async moderateInsight(req: Request, res: Response): Promise<Response> {
    try {
      const { insightId } = req.params;
      const { action, reason } = req.body; // 'approved' | 'rejected'
      const moderatorUserId = (req as any).user?.id || '00000000-0000-0000-0000-000000000001';

      if (!['approved', 'rejected'].includes(action)) {
        return res.status(400).json({ success: false, message: "Action must be 'approved' or 'rejected'." });
      }

      const result = await cfStudentInsightService.moderateReview(insightId, action, moderatorUserId, reason);
      return res.status(200).json({ success: true, data: result });
    } catch (err: any) {
      logger.error(`[CfActionabilityController] moderateInsight error: ${err.message}`);
      return res.status(400).json({ success: false, message: err.message });
    }
  }

  static async takedownInsight(req: Request, res: Response): Promise<Response> {
    try {
      const { insightId } = req.params;
      const { reason } = req.body;
      const adminUserId = (req as any).user?.id || '00000000-0000-0000-0000-000000000001';

      const result = await cfStudentInsightService.takedownReview(insightId, reason || 'Administrative takedown', adminUserId);
      return res.status(200).json({ success: true, data: result, message: 'Review successfully taken down.' });
    } catch (err: any) {
      logger.error(`[CfActionabilityController] takedownInsight error: ${err.message}`);
      return res.status(400).json({ success: false, message: err.message });
    }
  }

  static async getModerationQueue(req: Request, res: Response): Promise<Response> {
    try {
      const status = (req.query.status as any) || 'pending';
      const queue = await cfStudentInsightService.getModerationQueue(status);
      return res.status(200).json({ success: true, data: queue });
    } catch (err: any) {
      logger.error(`[CfActionabilityController] getModerationQueue error: ${err.message}`);
      return res.status(500).json({ success: false, message: 'Failed to retrieve moderation queue.' });
    }
  }

  // ── 6. Application Deadlines ─────────────────────────────────────────────────

  static async getCollegeDeadlines(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      const deadlines = await cfDeadlinesService.getDeadlinesByCollege(id);
      return res.status(200).json({ success: true, data: deadlines });
    } catch (err: any) {
      logger.error(`[CfActionabilityController] getCollegeDeadlines error: ${err.message}`);
      return res.status(500).json({ success: false, message: 'Failed to retrieve college deadlines.' });
    }
  }

  static async listUpcomingDeadlines(req: Request, res: Response): Promise<Response> {
    try {
      const limit = parseInt(req.query.limit as string, 10) || 20;
      const deadlines = await cfDeadlinesService.listUpcomingDeadlines(limit);
      return res.status(200).json({ success: true, data: deadlines });
    } catch (err: any) {
      logger.error(`[CfActionabilityController] listUpcomingDeadlines error: ${err.message}`);
      return res.status(500).json({ success: false, message: 'Failed to list upcoming deadlines.' });
    }
  }
}
