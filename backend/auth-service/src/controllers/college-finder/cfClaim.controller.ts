/**
 * College Finder — College Claims & Offers Facets Controller (Phase 6 Tasks 6 & 7)
 */

import { Request, Response } from 'express';
import sequelize from '../../config/database';
import { selectRows } from '../../models/college-finder/db-helpers';
import {
  submitCollegeClaim,
  approveCollegeClaim,
  rejectCollegeClaim,
} from '../../services/college-finder/cfClaimService';

export async function submitClaim(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const {
      submitterName,
      submitterEmail,
      submitterDesignation,
      submitterPhone,
      eoaDocumentUrl,
      eoaDocHash,
      academicYear,
      // eoaFilePath intentionally NOT destructured from req.body here:
      // Public claim submission must never accept a local filesystem path —
      // that would allow path traversal into the server's filesystem via child_process.spawn.
      // PDF extraction (eoaFilePath → eoaExtractor.spawn) is admin-only and handled
      // in the admin approve endpoint which is behind authenticate + authorize(admin).
      extractedData,
    } = req.body;

    if (!submitterName || !submitterEmail || !submitterDesignation) {
      res.status(400).json({
        success: false,
        error: 'submitterName, submitterEmail, and submitterDesignation are required.',
      });
      return;
    }

    const result = await submitCollegeClaim(
      {
        collegeId: id,
        submitterName,
        submitterEmail,
        submitterDesignation,
        submitterPhone,
        eoaDocumentUrl: eoaDocumentUrl || 'https://submitted.documents/eoa.pdf',
        eoaDocHash: eoaDocHash || 'manual_submission_hash',
        academicYear: academicYear || '2025-26',
        // eoaFilePath: explicitly not passed — PDF processing is admin-only
        extractedData,
      },
      sequelize,
    );

    res.status(201).json({
      success: true,
      message: 'Claim submitted successfully and queued for verification.',
      data: result,
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      error: err.message,
    });
  }
}

export async function listClaims(req: Request, res: Response): Promise<void> {
  try {
    const status = (req.query.status as string) || 'pending';
    const rows = await selectRows(
      sequelize,
      `SELECT c.id, c.college_id, col.name as college_name, c.submitter_name,
              c.submitter_email, c.submitter_designation, c.official_domain,
              c.academic_year, c.verification_status, c.extracted_data, c.created_at
       FROM cf_college_claims c
       JOIN cf_colleges col ON col.id = c.college_id
       WHERE (:status = 'all' OR c.verification_status = :status)
       ORDER BY c.created_at DESC
       LIMIT 50;`,
      { status },
    );

    res.json({
      success: true,
      count: rows.length,
      data: rows,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
}

export async function approveClaim(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const adminUserId = (req as any).user?.userId || '00000000-0000-0000-0000-000000000000';

    const result = await approveCollegeClaim(id, adminUserId, sequelize);
    res.json({
      success: true,
      message: 'Claim approved and programs loaded into database.',
      data: result,
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      error: err.message,
    });
  }
}

export async function rejectClaim(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const adminUserId = (req as any).user?.userId || '00000000-0000-0000-0000-000000000000';

    const result = await rejectCollegeClaim(id, reason || 'Document verification failed.', adminUserId, sequelize);
    res.json({
      success: true,
      message: 'Claim rejected.',
      data: result,
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      error: err.message,
    });
  }
}

/**
 * Task 7: "Offers" Specialisation Facets
 * Returns live counts of colleges offering specialized disciplines (AI/ML, Data Science, Cyber Security, etc.)
 */
export async function getOffersFacets(req: Request, res: Response): Promise<void> {
  try {
    const targetBranches = [
      { key: 'ai_ml', label: 'AI & Machine Learning', pattern: '%artificial intelligence%|%machine learning%|%ai%|%aiml%' },
      { key: 'data_science', label: 'Data Science', pattern: '%data science%|%big data%' },
      { key: 'cyber_security', label: 'Cyber Security', pattern: '%cyber%|%information security%' },
      { key: 'aerospace', label: 'Aerospace Engineering', pattern: '%aerospace%|%aeronautical%' },
      { key: 'robotics', label: 'Robotics & Automation', pattern: '%robotics%|%automation%' },
      { key: 'iot', label: 'Internet of Things (IoT)', pattern: '%internet of things%|%iot%' },
      { key: 'biotech', label: 'Biotechnology', pattern: '%biotechnology%|%bioinformatics%' },
    ];

    const results = [];
    for (const b of targetBranches) {
      const patterns = b.pattern.split('|');
      let whereClause = patterns.map((_, i) => `(p.program_name ILIKE :p${i} OR p.canonical_name ILIKE :p${i})`).join(' OR ');
      const replacements: Record<string, string> = {};
      patterns.forEach((pat, i) => {
        replacements[`p${i}`] = pat;
      });

      const [countRow] = await selectRows<{ count: string }>(
        sequelize,
        `SELECT COUNT(DISTINCT p.college_id)::text as count
         FROM cf_programs p
         WHERE p.status != 'closed' AND (${whereClause});`,
        replacements,
      );

      results.push({
        key: b.key,
        label: b.label,
        collegeCount: parseInt(countRow?.count || '0', 10),
      });
    }

    res.json({
      success: true,
      data: results,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
}
