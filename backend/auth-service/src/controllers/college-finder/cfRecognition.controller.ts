/**
 * College Finder — Recognition and Accreditation Controller (Phase 7)
 */

import { Request, Response } from 'express';
import {
  verifyCollegeRecognition,
  submitCorrectionRequest,
  listCorrectionRequests,
  resolveCorrectionRequest,
} from '../../services/college-finder/cfRecognitionService';
import { selectRows } from '../../models/college-finder/db-helpers';
import sequelize from '../../config/database';

export const CfRecognitionController = {
  /**
   * Verify college credentials and check scam shield lists
   * GET /api/v1/cf/verify or POST /api/v1/cf/verify
   */
  async verify(req: Request, res: Response): Promise<void> {
    try {
      const collegeId = (req.query.collegeId as string) || req.body?.collegeId;
      const name = (req.query.name as string) || req.body?.name;
      const brochureText = (req.query.brochureText as string) || req.body?.brochureText;

      if (!collegeId && !name && !brochureText) {
        res.status(400).json({
          success: false,
          error: 'missing_query',
          message: 'Provide at least one of collegeId, name, or brochureText to verify.',
        });
        return;
      }

      const result = await verifyCollegeRecognition({ collegeId, name, brochureText });
      res.json({
        success: true,
        data: result,
      });
    } catch (err: any) {
      console.error('[CfRecognitionController] verify failed:', err);
      res.status(500).json({
        success: false,
        error: 'verification_failed',
        message: err.message,
      });
    }
  },

  /**
   * Get detailed accreditations for a college
   * GET /api/v1/cf/colleges/:id/accreditations
   */
  async getCollegeAccreditations(req: Request, res: Response): Promise<void> {
    try {
      const collegeId = req.params.id;

      const accreditations = await selectRows<any>(
        sequelize,
        `SELECT a.id, a.college_id, a.program_id, a.body, a.framework,
                a.grade, a.cgpa, a.status, a.mbgl_level, a.cycle,
                a.valid_from, a.valid_to, a.source_ref, a.method,
                a.confidence, a.verified_status, a.retrieved_at,
                p.program_name
         FROM cf_accreditations a
         LEFT JOIN cf_programs p ON p.id = a.program_id
         WHERE a.college_id = :collegeId
         ORDER BY a.body ASC, a.valid_to DESC NULLS LAST`,
        { collegeId }
      );

      // Group into NAAC, NBA, Statutory
      const naac = accreditations.filter(a => a.body === 'NAAC').map(a => {
        const isExpired = a.valid_to ? new Date(a.valid_to).getTime() < Date.now() : false;
        return {
          ...a,
          isExpired,
          displayStatus: isExpired ? 'Validity expired' : 'Accredited',
        };
      });

      const nba = accreditations.filter(a => a.body === 'NBA').map(a => {
        const isTier1 = a.grade === 'Tier-I';
        return {
          ...a,
          isTier1,
          washingtonAccordEligible: isTier1,
          washingtonAccordStatement: isTier1
            ? 'Tier-I engineering programme recognized internationally under the Washington Accord.'
            : 'Tier-II programme accredited under domestic Indian standards (Washington Accord international equivalence does not apply).',
        };
      });

      const statutory = accreditations.filter(a =>
        ['NMC', 'DCI', 'BCI', 'PCI', 'COA', 'INC'].includes(a.body)
      );

      res.json({
        success: true,
        data: {
          collegeId,
          totalCount: accreditations.length,
          naac,
          nba,
          statutory,
        },
      });
    } catch (err: any) {
      console.error('[CfRecognitionController] getCollegeAccreditations failed:', err);
      res.status(500).json({
        success: false,
        error: 'accreditations_fetch_failed',
        message: err.message,
      });
    }
  },

  /**
   * Submit a correction request with 48h SLA
   * POST /api/v1/cf/corrections
   */
  async submitCorrection(req: Request, res: Response): Promise<void> {
    try {
      const {
        collegeId,
        entityType,
        entityId,
        reporterName,
        reporterEmail,
        reporterRole,
        subject,
        description,
        evidenceUrl,
      } = req.body;

      if (!reporterName || !reporterEmail || !subject || !description || !entityType) {
        res.status(400).json({
          success: false,
          error: 'validation_error',
          message: 'reporterName, reporterEmail, entityType, subject, and description are required.',
        });
        return;
      }

      const created = await submitCorrectionRequest({
        collegeId,
        entityType,
        entityId,
        reporterName,
        reporterEmail,
        reporterRole,
        subject,
        description,
        evidenceUrl,
      });

      res.status(201).json({
        success: true,
        data: created,
        message: 'Correction request submitted. Our team reviews all submissions within our 48-hour response SLA.',
      });
    } catch (err: any) {
      console.error('[CfRecognitionController] submitCorrection failed:', err);
      res.status(500).json({
        success: false,
        error: 'submission_failed',
        message: err.message,
      });
    }
  },

  /**
   * Admin list correction requests
   * GET /api/v1/cf/admin/corrections
   */
  async listCorrections(req: Request, res: Response): Promise<void> {
    try {
      const status = req.query.status as string;
      const requests = await listCorrectionRequests(status);
      res.json({
        success: true,
        data: requests,
      });
    } catch (err: any) {
      console.error('[CfRecognitionController] listCorrections failed:', err);
      res.status(500).json({
        success: false,
        error: 'fetch_failed',
        message: err.message,
      });
    }
  },

  /**
   * Admin resolve correction request
   * POST /api/v1/cf/admin/corrections/:id/resolve
   */
  async resolveCorrection(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { status, adminNotes } = req.body;

      if (!status || !['resolved', 'rejected', 'in_review'].includes(status)) {
        res.status(400).json({
          success: false,
          error: 'invalid_status',
          message: 'Status must be resolved, rejected, or in_review.',
        });
        return;
      }

      const result = await resolveCorrectionRequest(id, {
        status: status as any,
        adminNotes: adminNotes || '',
        resolvedBy: (req as any).user?.id,
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (err: any) {
      console.error('[CfRecognitionController] resolveCorrection failed:', err);
      res.status(500).json({
        success: false,
        error: 'resolve_failed',
        message: err.message,
      });
    }
  },
};
