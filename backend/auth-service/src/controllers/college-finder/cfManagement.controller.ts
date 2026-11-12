/**
 * College Finder — Management Controller (Phase 10)
 *
 * Provides honest B-School decision tools:
 * - GET /colleges/management/profiles: Returns official shortlisting cutoffs & class profiles.
 * - POST /colleges/management/profile-fit: Compares candidate profile against audited class profiles
 *   and minimum shortlisting thresholds without generating fake probabilities.
 */

import { Request, Response } from 'express';
import { cfManagementService, CandidateManagementProfile } from '../../services/college-finder/cfManagementService';
import { CfManagementProfile } from '../../models/college-finder/CfManagementProfile.model';
import { CfCollege } from '../../models/college-finder/CfCollege.model';
import { CfSource } from '../../models/college-finder/CfSource.model';
import { logger } from '../../utils/logger';

export class CfManagementController {
  /**
   * GET /colleges/management/profiles
   * Returns published B-school shortlisting cutoffs and class profile distributions.
   */
  static async getProfiles(req: Request, res: Response): Promise<Response> {
    try {
      const examCode = (req.query.exam as string) || 'CAT';
      const profiles = await CfManagementProfile.findAll({
        where: {
          examCode,
        },
        include: [
          {
            model: CfCollege,
            as: 'college',
            attributes: ['id', 'name', 'state', 'latestNirfRank', 'slug'],
          },
          {
            model: CfSource,
            as: 'source',
            attributes: ['sourceName', 'sourceUrl'],
          },
        ],
        order: [['minOverallPercentile', 'DESC']],
      });

      return res.status(200).json({
        success: true,
        data: {
          profiles,
          total: profiles.length,
          notice: 'Shortlisting threshold for interview call, not an admission guarantee. Data sourced from official admission policies.',
        },
      });
    } catch (err: any) {
      logger.error(`[CfManagementController] getProfiles error: ${err.message}`, { error: err.stack });
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve management profiles.',
      });
    }
  }

  /**
   * POST /colleges/management/profile-fit
   * Evaluates candidate against published thresholds and class profile distributions.
   */
  static async evaluateProfileFit(req: Request, res: Response): Promise<Response> {
    try {
      const candidate: CandidateManagementProfile = {
        catPercentile: Number(req.body.catPercentile || req.body.percentile || req.body.score),
        varcPercentile: req.body.varcPercentile ? Number(req.body.varcPercentile) : null,
        dilrPercentile: req.body.dilrPercentile ? Number(req.body.dilrPercentile) : null,
        qaPercentile: req.body.qaPercentile ? Number(req.body.qaPercentile) : null,
        workExMonths: Number(req.body.workExMonths || 0),
        graduationStream: req.body.graduationStream || 'Engineering',
        graduationPercentage: req.body.graduationPercentage ? Number(req.body.graduationPercentage) : null,
        category: req.body.category || 'OPEN',
        examCode: req.body.examCode || 'CAT',
      };

      if (!candidate.catPercentile || candidate.catPercentile < 0 || candidate.catPercentile > 100) {
        return res.status(400).json({
          success: false,
          message: 'Valid entrance exam percentile (0-100) is required.',
        });
      }

      const fitResults = await cfManagementService.evaluateProfileFit(candidate);

      return res.status(200).json({
        success: true,
        candidate,
        results: fitResults,
        summary: {
          total_evaluated: fitResults.length,
          eligible_for_shortlist: fitResults.filter((r) => r.meetsOverallThreshold && r.meetsSectionalThreshold).length,
          below_threshold: fitResults.filter((r) => !r.meetsOverallThreshold || !r.meetsSectionalThreshold).length,
        },
        notice: 'Shortlisting threshold, not an admission guarantee. Premier B-schools select candidates using multi-factor composite scores (interview, academics, work-ex, diversity).',
      });
    } catch (err: any) {
      logger.error(`[CfManagementController] evaluateProfileFit error: ${err.message}`, { error: err.stack });
      return res.status(500).json({
        success: false,
        message: 'Failed to evaluate management profile fit.',
      });
    }
  }
}
