/**
 * College Finder — ROI, Placements & Fees Controller (Phase 8)
 */

import { Request, Response } from 'express';
import { getCollegeFeeSchedule, submitFeeDocumentForReview, listPendingFeeSubmissions, reviewFeeSubmission } from '../../services/college-finder/cfFeeService';
import { getCollegePlacements, getCollegeRoiSummary } from '../../services/college-finder/cfRoiService';

export async function getCollegeFeesHandler(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { year } = req.query;

    const result = await getCollegeFeeSchedule(id, year ? String(year) : undefined);
    if (!result) {
      res.status(404).json({ success: false, message: 'College fee schedule not found' });
      return;
    }

    res.json({ success: true, data: result });
  } catch (err: any) {
    console.error('Error fetching fees:', err);
    res.status(500).json({ success: false, message: 'Internal server error fetching fees' });
  }
}

export async function getCollegePlacementsHandler(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { level } = req.query;

    const result = await getCollegePlacements(id, level ? String(level) : undefined);
    if (!result) {
      res.status(404).json({ success: false, message: 'College placements not found' });
      return;
    }

    res.json({ success: true, data: result });
  } catch (err: any) {
    console.error('Error fetching placements:', err);
    res.status(500).json({ success: false, message: 'Internal server error fetching placements' });
  }
}

export async function getCollegeRoiHandler(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { level, duration, downPayment, interestRate, tenure, extras } = req.query;

    const options = {
      programLevel: level ? String(level) : undefined,
      durationYears: duration ? parseInt(String(duration), 10) : undefined,
      downPaymentInr: downPayment ? parseFloat(String(downPayment)) : undefined,
      annualInterestRatePct: interestRate ? parseFloat(String(interestRate)) : undefined,
      tenureYears: tenure ? parseInt(String(tenure), 10) : undefined,
      userExtrasInr: extras ? parseFloat(String(extras)) : undefined,
    };

    const result = await getCollegeRoiSummary(id, options);
    if (!result) {
      res.status(404).json({ success: false, message: 'College not found for ROI calculation' });
      return;
    }

    res.json({ success: true, data: result });
  } catch (err: any) {
    console.error('Error calculating ROI:', err);
    res.status(500).json({ success: false, message: 'Internal server error calculating ROI' });
  }
}

export async function submitFeeDocumentHandler(req: Request, res: Response): Promise<void> {
  try {
    const { collegeId, academicYear, degreeLevel, sourceType, sourceUrl, rawText, statedTotalInr, components, waiverRules } = req.body;

    if (!collegeId || !academicYear || !components || !Array.isArray(components)) {
      res.status(400).json({ success: false, message: 'collegeId, academicYear, and components array are required' });
      return;
    }

    const submission = await submitFeeDocumentForReview({
      collegeId,
      academicYear,
      degreeLevel,
      sourceType: sourceType || 'pdf',
      sourceUrl,
      rawText,
      statedTotalInr: statedTotalInr ? Number(statedTotalInr) : undefined,
      components,
      waiverRules,
    });

    res.status(201).json({
      success: true,
      message: 'Fee document submitted to admin review queue',
      data: submission,
    });
  } catch (err: any) {
    console.error('Error submitting fee document:', err);
    res.status(500).json({ success: false, message: 'Internal server error submitting fee document' });
  }
}

export async function listPendingFeesHandler(req: Request, res: Response): Promise<void> {
  try {
    const submissions = await listPendingFeeSubmissions();
    res.json({ success: true, data: submissions });
  } catch (err: any) {
    console.error('Error listing pending fees:', err);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
}

export async function reviewFeeHandler(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { action, notes } = req.body;

    if (action !== 'approve' && action !== 'reject') {
      res.status(400).json({ success: false, message: 'Action must be approve or reject' });
      return;
    }

    const submission = await reviewFeeSubmission(id, action, (req as any).user?.id, notes);
    if (!submission) {
      res.status(404).json({ success: false, message: 'Fee submission not found' });
      return;
    }

    res.json({ success: true, message: `Fee submission ${action}d successfully`, data: submission });
  } catch (err: any) {
    console.error('Error reviewing fee submission:', err);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
}
