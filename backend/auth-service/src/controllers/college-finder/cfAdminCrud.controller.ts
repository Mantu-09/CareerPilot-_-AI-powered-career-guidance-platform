/**
 * College Finder — Admin Single-Record CRUD, Match Queue & Dashboard
 *
 * Provides:
 *   • Single-record CRUD for fees, placements, cutoffs, programmes
 *   • verified_status state machine validation (unverified -> verified | disputed)
 *   • Full audit logging to cf_change_log on every modification
 *   • Automatic recomputeCompleteness trigger
 *   • Match review queue: list pending, approve (link + import payload), reject
 *   • Data health dashboard endpoint
 */

import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import sequelize from '../../config/database';
import logger from '../../utils/logger';
import { selectRows, execStatement } from '../../models/college-finder/db-helpers';
import { recomputeCompleteness } from '../../models/college-finder/recomputeCompleteness';
import { CF_VERIFIED_STATUSES } from '../../models/college-finder/constants';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// ── Verified Status Transition Guard ──────────────────────────────────────────

const ALLOWED_STATUS_TRANSITIONS: Record<string, string[]> = {
  unverified: ['verified', 'disputed', 'unverified'],
  verified: ['disputed', 'verified'],
  disputed: ['verified', 'disputed'],
  official_source: ['verified', 'disputed', 'official_source'],
};

export function isValidStatusTransition(currentStatus: string, nextStatus: string): boolean {
  if (currentStatus === nextStatus) return true;
  const allowed = ALLOWED_STATUS_TRANSITIONS[currentStatus];
  return !!(allowed && allowed.includes(nextStatus));
}

// ── 1. Fees CRUD ──────────────────────────────────────────────────────────────

export async function createFee(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.userId;
    const {
      collegeId,
      programId,
      academicYear,
      feeType,
      amountInr,
      studentCategory = 'all',
      sourceName,
      sourceUrl,
      verifiedStatus = 'unverified',
    } = req.body;

    // Check college existence
    const colleges = await selectRows<{ id: string }>(
      sequelize,
      `SELECT id FROM cf_colleges WHERE id = :collegeId::uuid LIMIT 1`,
      { collegeId },
    );
    if (colleges.length === 0) {
      return res.status(404).json({ success: false, message: 'College not found' });
    }

    // Resolve or create source
    const sourceRows = await selectRows<{ id: string }>(
      sequelize,
      `INSERT INTO cf_sources (id, source_name, source_url, document_type, academic_year, retrieved_at, created_at, updated_at)
       VALUES (gen_random_uuid(), :sourceName, :sourceUrl, 'admin_manual_fee', :academicYear, NOW(), NOW(), NOW())
       RETURNING id`,
      { sourceName, sourceUrl: sourceUrl || null, academicYear },
    );
    const sourceId = sourceRows[0].id;

    const inserted = await selectRows<{ id: string }>(
      sequelize,
      `INSERT INTO cf_fees (
         id, college_id, program_id, academic_year, fee_type, amount_inr, 
         student_category, source_id, verified_status, created_at, updated_at
       ) VALUES (
         gen_random_uuid(), :collegeId::uuid, :programId, :academicYear, :feeType, :amountInr,
         :studentCategory, :sourceId::uuid, :verifiedStatus, NOW(), NOW()
       ) RETURNING *`,
      {
        collegeId,
        programId: programId || null,
        academicYear,
        feeType,
        amountInr,
        studentCategory,
        sourceId,
        verifiedStatus,
      },
    );

    const record = inserted[0];

    if (userId) {
      await execStatement(
        sequelize,
        `INSERT INTO cf_change_log (id, entity_type, entity_id, action, old_value, new_value, changed_by, changed_at)
         VALUES (gen_random_uuid(), 'cf_fees', :id::uuid, 'create', NULL, :newValue::jsonb, :userId::uuid, NOW())`,
        { id: record.id, newValue: JSON.stringify(record), userId },
      );
    }

    await recomputeCompleteness(sequelize, [collegeId]);

    return res.status(201).json({ success: true, fee: record });
  } catch (err: any) {
    logger.error('Error in createFee:', err);
    return res.status(500).json({ success: false, message: `Failed to create fee: ${err.message}` });
  }
}

export async function updateFee(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    if (!UUID_REGEX.test(id)) {
      return res.status(404).json({ success: false, message: 'Fee record not found' });
    }

    const currentRows = await selectRows<any>(
      sequelize,
      `SELECT * FROM cf_fees WHERE id = :id::uuid LIMIT 1`,
      { id },
    );
    if (currentRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Fee record not found' });
    }
    const current = currentRows[0];

    if (req.body.verifiedStatus && !isValidStatusTransition(current.verified_status, req.body.verifiedStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid verified_status transition from "${current.verified_status}" to "${req.body.verifiedStatus}"`,
      });
    }

    const updates: string[] = ['updated_at = NOW()'];
    const replacements: Record<string, any> = { id };

    if (req.body.feeType) { updates.push('fee_type = :feeType'); replacements.feeType = req.body.feeType; }
    if (req.body.amountInr !== undefined) { updates.push('amount_inr = :amountInr'); replacements.amountInr = req.body.amountInr; }
    if (req.body.studentCategory) { updates.push('student_category = :studentCategory'); replacements.studentCategory = req.body.studentCategory; }
    if (req.body.academicYear) { updates.push('academic_year = :academicYear'); replacements.academicYear = req.body.academicYear; }
    if (req.body.verifiedStatus) { updates.push('verified_status = :verifiedStatus'); replacements.verifiedStatus = req.body.verifiedStatus; }
    if (req.body.programId !== undefined) { updates.push('program_id = :programId'); replacements.programId = req.body.programId || null; }

    const updatedRows = await selectRows<any>(
      sequelize,
      `UPDATE cf_fees SET ${updates.join(', ')} WHERE id = :id::uuid RETURNING *`,
      replacements,
    );
    const updated = updatedRows[0];

    if (userId) {
      await execStatement(
        sequelize,
        `INSERT INTO cf_change_log (id, entity_type, entity_id, action, old_value, new_value, changed_by, changed_at)
         VALUES (gen_random_uuid(), 'cf_fees', :id::uuid, 'update', :oldValue::jsonb, :newValue::jsonb, :userId::uuid, NOW())`,
        { id, oldValue: JSON.stringify(current), newValue: JSON.stringify(updated), userId },
      );
    }

    await recomputeCompleteness(sequelize, [current.college_id]);

    return res.status(200).json({ success: true, fee: updated });
  } catch (err: any) {
    logger.error('Error in updateFee:', err);
    return res.status(500).json({ success: false, message: `Failed to update fee: ${err.message}` });
  }
}

export async function deleteFee(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    if (!UUID_REGEX.test(id)) {
      return res.status(404).json({ success: false, message: 'Fee record not found' });
    }

    const currentRows = await selectRows<any>(
      sequelize,
      `SELECT * FROM cf_fees WHERE id = :id::uuid LIMIT 1`,
      { id },
    );
    if (currentRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Fee record not found' });
    }
    const current = currentRows[0];

    await execStatement(sequelize, `DELETE FROM cf_fees WHERE id = :id::uuid`, { id });

    if (userId) {
      await execStatement(
        sequelize,
        `INSERT INTO cf_change_log (id, entity_type, entity_id, action, old_value, new_value, changed_by, changed_at)
         VALUES (gen_random_uuid(), 'cf_fees', :id::uuid, 'delete', :oldValue::jsonb, NULL, :userId::uuid, NOW())`,
        { id, oldValue: JSON.stringify(current), userId },
      );
    }

    await recomputeCompleteness(sequelize, [current.college_id]);

    return res.status(200).json({ success: true, message: 'Fee record deleted successfully' });
  } catch (err: any) {
    logger.error('Error in deleteFee:', err);
    return res.status(500).json({ success: false, message: `Failed to delete fee: ${err.message}` });
  }
}

// ── 2. Placements CRUD ────────────────────────────────────────────────────────

export async function createPlacement(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.userId;
    const {
      collegeId,
      programId,
      academicYear,
      medianPackageInr,
      averagePackageInr,
      highestPackageInr,
      studentsPlaced,
      studentsGraduated,
      placementRatePct,
      sourceName,
      sourceUrl,
      verifiedStatus = 'unverified',
    } = req.body;

    const colleges = await selectRows<{ id: string }>(
      sequelize,
      `SELECT id FROM cf_colleges WHERE id = :collegeId::uuid LIMIT 1`,
      { collegeId },
    );
    if (colleges.length === 0) {
      return res.status(404).json({ success: false, message: 'College not found' });
    }

    const sourceRows = await selectRows<{ id: string }>(
      sequelize,
      `INSERT INTO cf_sources (id, source_name, source_url, document_type, academic_year, retrieved_at, created_at, updated_at)
       VALUES (gen_random_uuid(), :sourceName, :sourceUrl, 'admin_manual_placement', :academicYear, NOW(), NOW(), NOW())
       RETURNING id`,
      { sourceName, sourceUrl: sourceUrl || null, academicYear },
    );
    const sourceId = sourceRows[0].id;

    const inserted = await selectRows<any>(
      sequelize,
      `INSERT INTO cf_placements (
         id, college_id, program_id, academic_year, median_package_inr, 
         average_package_inr, highest_package_inr, placement_rate_pct, 
         students_placed, students_graduated, source_id, verified_status, created_at, updated_at
       ) VALUES (
         gen_random_uuid(), :collegeId::uuid, :programId, :academicYear, :medianPackageInr,
         :averagePackageInr, :highestPackageInr, :placementRatePct, :studentsPlaced,
         :studentsGraduated, :sourceId::uuid, :verifiedStatus, NOW(), NOW()
       ) RETURNING *`,
      {
        collegeId,
        programId: programId || null,
        academicYear,
        medianPackageInr: medianPackageInr ?? null,
        averagePackageInr: averagePackageInr ?? null,
        highestPackageInr: highestPackageInr ?? null,
        placementRatePct: placementRatePct ?? null,
        studentsPlaced: studentsPlaced ?? null,
        studentsGraduated: studentsGraduated ?? null,
        sourceId,
        verifiedStatus,
      },
    );

    const record = inserted[0];

    if (userId) {
      await execStatement(
        sequelize,
        `INSERT INTO cf_change_log (id, entity_type, entity_id, action, old_value, new_value, changed_by, changed_at)
         VALUES (gen_random_uuid(), 'cf_placements', :id::uuid, 'create', NULL, :newValue::jsonb, :userId::uuid, NOW())`,
        { id: record.id, newValue: JSON.stringify(record), userId },
      );
    }

    await recomputeCompleteness(sequelize, [collegeId]);

    return res.status(201).json({ success: true, placement: record });
  } catch (err: any) {
    logger.error('Error in createPlacement:', err);
    return res.status(500).json({ success: false, message: `Failed to create placement: ${err.message}` });
  }
}

export async function updatePlacement(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    if (!UUID_REGEX.test(id)) {
      return res.status(404).json({ success: false, message: 'Placement record not found' });
    }

    const currentRows = await selectRows<any>(
      sequelize,
      `SELECT * FROM cf_placements WHERE id = :id::uuid LIMIT 1`,
      { id },
    );
    if (currentRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Placement record not found' });
    }
    const current = currentRows[0];

    if (req.body.verifiedStatus && !isValidStatusTransition(current.verified_status, req.body.verifiedStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid verified_status transition from "${current.verified_status}" to "${req.body.verifiedStatus}"`,
      });
    }

    const updates: string[] = ['updated_at = NOW()'];
    const replacements: Record<string, any> = { id };

    if (req.body.academicYear) { updates.push('academic_year = :academicYear'); replacements.academicYear = req.body.academicYear; }
    if (req.body.medianPackageInr !== undefined) { updates.push('median_package_inr = :medianPackageInr'); replacements.medianPackageInr = req.body.medianPackageInr; }
    if (req.body.averagePackageInr !== undefined) { updates.push('average_package_inr = :averagePackageInr'); replacements.averagePackageInr = req.body.averagePackageInr; }
    if (req.body.highestPackageInr !== undefined) { updates.push('highest_package_inr = :highestPackageInr'); replacements.highestPackageInr = req.body.highestPackageInr; }
    if (req.body.placementRatePct !== undefined) { updates.push('placement_rate_pct = :placementRatePct'); replacements.placementRatePct = req.body.placementRatePct; }
    if (req.body.studentsPlaced !== undefined) { updates.push('students_placed = :studentsPlaced'); replacements.studentsPlaced = req.body.studentsPlaced; }
    if (req.body.studentsGraduated !== undefined) { updates.push('students_graduated = :studentsGraduated'); replacements.studentsGraduated = req.body.studentsGraduated; }
    if (req.body.verifiedStatus) { updates.push('verified_status = :verifiedStatus'); replacements.verifiedStatus = req.body.verifiedStatus; }

    const updatedRows = await selectRows<any>(
      sequelize,
      `UPDATE cf_placements SET ${updates.join(', ')} WHERE id = :id::uuid RETURNING *`,
      replacements,
    );
    const updated = updatedRows[0];

    if (userId) {
      await execStatement(
        sequelize,
        `INSERT INTO cf_change_log (id, entity_type, entity_id, action, old_value, new_value, changed_by, changed_at)
         VALUES (gen_random_uuid(), 'cf_placements', :id::uuid, 'update', :oldValue::jsonb, :newValue::jsonb, :userId::uuid, NOW())`,
        { id, oldValue: JSON.stringify(current), newValue: JSON.stringify(updated), userId },
      );
    }

    await recomputeCompleteness(sequelize, [current.college_id]);

    return res.status(200).json({ success: true, placement: updated });
  } catch (err: any) {
    logger.error('Error in updatePlacement:', err);
    return res.status(500).json({ success: false, message: `Failed to update placement: ${err.message}` });
  }
}

export async function deletePlacement(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    if (!UUID_REGEX.test(id)) {
      return res.status(404).json({ success: false, message: 'Placement record not found' });
    }

    const currentRows = await selectRows<any>(
      sequelize,
      `SELECT * FROM cf_placements WHERE id = :id::uuid LIMIT 1`,
      { id },
    );
    if (currentRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Placement record not found' });
    }
    const current = currentRows[0];

    await execStatement(sequelize, `DELETE FROM cf_placements WHERE id = :id::uuid`, { id });

    if (userId) {
      await execStatement(
        sequelize,
        `INSERT INTO cf_change_log (id, entity_type, entity_id, action, old_value, new_value, changed_by, changed_at)
         VALUES (gen_random_uuid(), 'cf_placements', :id::uuid, 'delete', :oldValue::jsonb, NULL, :userId::uuid, NOW())`,
        { id, oldValue: JSON.stringify(current), userId },
      );
    }

    await recomputeCompleteness(sequelize, [current.college_id]);

    return res.status(200).json({ success: true, message: 'Placement record deleted successfully' });
  } catch (err: any) {
    logger.error('Error in deletePlacement:', err);
    return res.status(500).json({ success: false, message: `Failed to delete placement: ${err.message}` });
  }
}

// ── 3. Cutoffs CRUD ───────────────────────────────────────────────────────────

export async function createCutoff(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.userId;
    const {
      collegeId,
      programId,
      programNameRaw,
      exam,
      counsellingBody,
      year,
      round,
      quota,
      seatCategory,
      genderPool,
      openingRank,
      closingRank,
      sourceName,
      sourceUrl,
      verifiedStatus = 'unverified',
    } = req.body;

    const colleges = await selectRows<{ id: string }>(
      sequelize,
      `SELECT id FROM cf_colleges WHERE id = :collegeId::uuid LIMIT 1`,
      { collegeId },
    );
    if (colleges.length === 0) {
      return res.status(404).json({ success: false, message: 'College not found' });
    }

    const sourceRows = await selectRows<{ id: string }>(
      sequelize,
      `INSERT INTO cf_sources (id, source_name, source_url, document_type, academic_year, retrieved_at, created_at, updated_at)
       VALUES (gen_random_uuid(), :sourceName, :sourceUrl, 'admin_manual_cutoff', :yearStr, NOW(), NOW(), NOW())
       RETURNING id`,
      { sourceName, sourceUrl: sourceUrl || null, yearStr: String(year) },
    );
    const sourceId = sourceRows[0].id;

    const inserted = await selectRows<any>(
      sequelize,
      `INSERT INTO cf_cutoffs (
         id, college_id, program_id, program_name_raw, exam, counselling_body,
         year, round, quota, seat_category, gender_pool, opening_rank, closing_rank,
         source_id, verified_status, created_at, updated_at
       ) VALUES (
         gen_random_uuid(), :collegeId::uuid, :programId, :programNameRaw, :exam, :counsellingBody,
         :year, :round, :quota, :seatCategory, :genderPool, :openingRank, :closingRank,
         :sourceId::uuid, :verifiedStatus, NOW(), NOW()
       ) RETURNING *`,
      {
        collegeId,
        programId: programId || null,
        programNameRaw,
        exam,
        counsellingBody: counsellingBody || null,
        year,
        round: round || null,
        quota: quota || null,
        seatCategory: seatCategory || null,
        genderPool: genderPool || null,
        openingRank: openingRank ?? null,
        closingRank: closingRank ?? null,
        sourceId,
        verifiedStatus,
      },
    );

    const record = inserted[0];

    if (userId) {
      await execStatement(
        sequelize,
        `INSERT INTO cf_change_log (id, entity_type, entity_id, action, old_value, new_value, changed_by, changed_at)
         VALUES (gen_random_uuid(), 'cf_cutoffs', :id::uuid, 'create', NULL, :newValue::jsonb, :userId::uuid, NOW())`,
        { id: record.id, newValue: JSON.stringify(record), userId },
      );
    }

    await recomputeCompleteness(sequelize, [collegeId]);

    return res.status(201).json({ success: true, cutoff: record });
  } catch (err: any) {
    logger.error('Error in createCutoff:', err);
    return res.status(500).json({ success: false, message: `Failed to create cutoff: ${err.message}` });
  }
}

export async function updateCutoff(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    if (!UUID_REGEX.test(id)) {
      return res.status(404).json({ success: false, message: 'Cutoff record not found' });
    }

    const currentRows = await selectRows<any>(
      sequelize,
      `SELECT * FROM cf_cutoffs WHERE id = :id::uuid LIMIT 1`,
      { id },
    );
    if (currentRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Cutoff record not found' });
    }
    const current = currentRows[0];

    if (req.body.verifiedStatus && !isValidStatusTransition(current.verified_status, req.body.verifiedStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid verified_status transition from "${current.verified_status}" to "${req.body.verifiedStatus}"`,
      });
    }

    const updates: string[] = ['updated_at = NOW()'];
    const replacements: Record<string, any> = { id };

    if (req.body.exam) { updates.push('exam = :exam'); replacements.exam = req.body.exam; }
    if (req.body.programNameRaw) { updates.push('program_name_raw = :programNameRaw'); replacements.programNameRaw = req.body.programNameRaw; }
    if (req.body.counsellingBody !== undefined) { updates.push('counselling_body = :counsellingBody'); replacements.counsellingBody = req.body.counsellingBody; }
    if (req.body.year) { updates.push('year = :year'); replacements.year = req.body.year; }
    if (req.body.round !== undefined) { updates.push('round = :round'); replacements.round = req.body.round; }
    if (req.body.quota !== undefined) { updates.push('quota = :quota'); replacements.quota = req.body.quota; }
    if (req.body.seatCategory !== undefined) { updates.push('seat_category = :seatCategory'); replacements.seatCategory = req.body.seatCategory; }
    if (req.body.genderPool !== undefined) { updates.push('gender_pool = :genderPool'); replacements.genderPool = req.body.genderPool; }
    if (req.body.openingRank !== undefined) { updates.push('opening_rank = :openingRank'); replacements.openingRank = req.body.openingRank; }
    if (req.body.closingRank !== undefined) { updates.push('closing_rank = :closingRank'); replacements.closingRank = req.body.closingRank; }
    if (req.body.verifiedStatus) { updates.push('verified_status = :verifiedStatus'); replacements.verifiedStatus = req.body.verifiedStatus; }

    const updatedRows = await selectRows<any>(
      sequelize,
      `UPDATE cf_cutoffs SET ${updates.join(', ')} WHERE id = :id::uuid RETURNING *`,
      replacements,
    );
    const updated = updatedRows[0];

    if (userId) {
      await execStatement(
        sequelize,
        `INSERT INTO cf_change_log (id, entity_type, entity_id, action, old_value, new_value, changed_by, changed_at)
         VALUES (gen_random_uuid(), 'cf_cutoffs', :id::uuid, 'update', :oldValue::jsonb, :newValue::jsonb, :userId::uuid, NOW())`,
        { id, oldValue: JSON.stringify(current), newValue: JSON.stringify(updated), userId },
      );
    }

    await recomputeCompleteness(sequelize, [current.college_id]);

    return res.status(200).json({ success: true, cutoff: updated });
  } catch (err: any) {
    logger.error('Error in updateCutoff:', err);
    return res.status(500).json({ success: false, message: `Failed to update cutoff: ${err.message}` });
  }
}

export async function deleteCutoff(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    if (!UUID_REGEX.test(id)) {
      return res.status(404).json({ success: false, message: 'Cutoff record not found' });
    }

    const currentRows = await selectRows<any>(
      sequelize,
      `SELECT * FROM cf_cutoffs WHERE id = :id::uuid LIMIT 1`,
      { id },
    );
    if (currentRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Cutoff record not found' });
    }
    const current = currentRows[0];

    await execStatement(sequelize, `DELETE FROM cf_cutoffs WHERE id = :id::uuid`, { id });

    if (userId) {
      await execStatement(
        sequelize,
        `INSERT INTO cf_change_log (id, entity_type, entity_id, action, old_value, new_value, changed_by, changed_at)
         VALUES (gen_random_uuid(), 'cf_cutoffs', :id::uuid, 'delete', :oldValue::jsonb, NULL, :userId::uuid, NOW())`,
        { id, oldValue: JSON.stringify(current), userId },
      );
    }

    await recomputeCompleteness(sequelize, [current.college_id]);

    return res.status(200).json({ success: true, message: 'Cutoff record deleted successfully' });
  } catch (err: any) {
    logger.error('Error in deleteCutoff:', err);
    return res.status(500).json({ success: false, message: `Failed to delete cutoff: ${err.message}` });
  }
}

// ── 4. Programmes CRUD ────────────────────────────────────────────────────────

export async function createProgramme(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.userId;
    const {
      collegeId,
      programName,
      degreeLevel,
      stream,
      specialization,
      durationYears,
      intake,
      entranceExams = [],
      eligibilityText,
      academicYear,
      sourceName,
      sourceUrl,
    } = req.body;

    const colleges = await selectRows<{ id: string }>(
      sequelize,
      `SELECT id FROM cf_colleges WHERE id = :collegeId::uuid LIMIT 1`,
      { collegeId },
    );
    if (colleges.length === 0) {
      return res.status(404).json({ success: false, message: 'College not found' });
    }

    const sourceRows = await selectRows<{ id: string }>(
      sequelize,
      `INSERT INTO cf_sources (id, source_name, source_url, document_type, academic_year, retrieved_at, created_at, updated_at)
       VALUES (gen_random_uuid(), :sourceName, :sourceUrl, 'admin_manual_program', :academicYear, NOW(), NOW(), NOW())
       RETURNING id`,
      { sourceName, sourceUrl: sourceUrl || null, academicYear: academicYear || '2024-25' },
    );
    const sourceId = sourceRows[0].id;

    const inserted = await selectRows<any>(
      sequelize,
      `INSERT INTO cf_programs (
         id, college_id, program_name, degree_level, stream, specialization,
         duration_years, intake, entrance_exams, eligibility_text, academic_year,
         source_id, created_at, updated_at
       ) VALUES (
         gen_random_uuid(), :collegeId::uuid, :programName, :degreeLevel, :stream, :specialization,
         :durationYears, :intake, :entranceExams, :eligibilityText, :academicYear,
         :sourceId::uuid, NOW(), NOW()
       ) RETURNING *`,
      {
        collegeId,
        programName,
        degreeLevel,
        stream: stream || null,
        specialization: specialization || null,
        durationYears: durationYears ?? null,
        intake: intake ?? null,
        entranceExams,
        eligibilityText: eligibilityText || null,
        academicYear: academicYear || null,
        sourceId,
      },
    );

    const record = inserted[0];

    if (userId) {
      await execStatement(
        sequelize,
        `INSERT INTO cf_change_log (id, entity_type, entity_id, action, old_value, new_value, changed_by, changed_at)
         VALUES (gen_random_uuid(), 'cf_programs', :id::uuid, 'create', NULL, :newValue::jsonb, :userId::uuid, NOW())`,
        { id: record.id, newValue: JSON.stringify(record), userId },
      );
    }

    await recomputeCompleteness(sequelize, [collegeId]);

    return res.status(201).json({ success: true, program: record });
  } catch (err: any) {
    logger.error('Error in createProgramme:', err);
    return res.status(500).json({ success: false, message: `Failed to create programme: ${err.message}` });
  }
}

export async function updateProgramme(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    if (!UUID_REGEX.test(id)) {
      return res.status(404).json({ success: false, message: 'Programme record not found' });
    }

    const currentRows = await selectRows<any>(
      sequelize,
      `SELECT * FROM cf_programs WHERE id = :id::uuid LIMIT 1`,
      { id },
    );
    if (currentRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Programme record not found' });
    }
    const current = currentRows[0];

    const updates: string[] = ['updated_at = NOW()'];
    const replacements: Record<string, any> = { id };

    if (req.body.programName) { updates.push('program_name = :programName'); replacements.programName = req.body.programName; }
    if (req.body.degreeLevel) { updates.push('degree_level = :degreeLevel'); replacements.degreeLevel = req.body.degreeLevel; }
    if (req.body.stream !== undefined) { updates.push('stream = :stream'); replacements.stream = req.body.stream; }
    if (req.body.specialization !== undefined) { updates.push('specialization = :specialization'); replacements.specialization = req.body.specialization; }
    if (req.body.durationYears !== undefined) { updates.push('duration_years = :durationYears'); replacements.durationYears = req.body.durationYears; }
    if (req.body.intake !== undefined) { updates.push('intake = :intake'); replacements.intake = req.body.intake; }
    if (req.body.entranceExams !== undefined) { updates.push('entrance_exams = :entranceExams'); replacements.entranceExams = req.body.entranceExams; }
    if (req.body.eligibilityText !== undefined) { updates.push('eligibility_text = :eligibilityText'); replacements.eligibilityText = req.body.eligibilityText; }
    if (req.body.academicYear !== undefined) { updates.push('academic_year = :academicYear'); replacements.academicYear = req.body.academicYear; }

    const updatedRows = await selectRows<any>(
      sequelize,
      `UPDATE cf_programs SET ${updates.join(', ')} WHERE id = :id::uuid RETURNING *`,
      replacements,
    );
    const updated = updatedRows[0];

    if (userId) {
      await execStatement(
        sequelize,
        `INSERT INTO cf_change_log (id, entity_type, entity_id, action, old_value, new_value, changed_by, changed_at)
         VALUES (gen_random_uuid(), 'cf_programs', :id::uuid, 'update', :oldValue::jsonb, :newValue::jsonb, :userId::uuid, NOW())`,
        { id, oldValue: JSON.stringify(current), newValue: JSON.stringify(updated), userId },
      );
    }

    await recomputeCompleteness(sequelize, [current.college_id]);

    return res.status(200).json({ success: true, program: updated });
  } catch (err: any) {
    logger.error('Error in updateProgramme:', err);
    return res.status(500).json({ success: false, message: `Failed to update programme: ${err.message}` });
  }
}

export async function deleteProgramme(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    if (!UUID_REGEX.test(id)) {
      return res.status(404).json({ success: false, message: 'Programme record not found' });
    }

    const currentRows = await selectRows<any>(
      sequelize,
      `SELECT * FROM cf_programs WHERE id = :id::uuid LIMIT 1`,
      { id },
    );
    if (currentRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Programme record not found' });
    }
    const current = currentRows[0];

    await execStatement(sequelize, `DELETE FROM cf_programs WHERE id = :id::uuid`, { id });

    if (userId) {
      await execStatement(
        sequelize,
        `INSERT INTO cf_change_log (id, entity_type, entity_id, action, old_value, new_value, changed_by, changed_at)
         VALUES (gen_random_uuid(), 'cf_programs', :id::uuid, 'delete', :oldValue::jsonb, NULL, :userId::uuid, NOW())`,
        { id, oldValue: JSON.stringify(current), userId },
      );
    }

    await recomputeCompleteness(sequelize, [current.college_id]);

    return res.status(200).json({ success: true, message: 'Programme record deleted successfully' });
  } catch (err: any) {
    logger.error('Error in deleteProgramme:', err);
    return res.status(500).json({ success: false, message: `Failed to delete programme: ${err.message}` });
  }
}

// ── 5. Match Review Queue ─────────────────────────────────────────────────────

export async function getCandidates(req: AuthRequest, res: Response) {
  try {
    const status = (req.query.status as string) || 'pending';
    const page = Math.max(1, parseInt((req.query.page as string) || '1', 10));
    const limit = Math.min(50, Math.max(1, parseInt((req.query.limit as string) || '20', 10)));
    const offset = (page - 1) * limit;

    const countRows = await selectRows<{ total: string }>(
      sequelize,
      `SELECT COUNT(*)::text as total FROM cf_match_candidates WHERE status = :status`,
      { status },
    );
    const total = parseInt(countRows[0]?.total || '0', 10);

    const candidates = await selectRows<any>(
      sequelize,
      `SELECT 
         mc.id,
         mc.incoming_name,
         mc.incoming_state,
         mc.incoming_district,
         mc.incoming_source,
         mc.incoming_payload,
         mc.suggested_college_id,
         mc.similarity,
         mc.status,
         mc.created_at,
         c.name as suggested_college_name,
         c.aishe_code as suggested_college_aishe,
         c.state as suggested_college_state,
         c.district as suggested_college_district,
         c.slug as suggested_college_slug
       FROM cf_match_candidates mc
       LEFT JOIN cf_colleges c ON c.id = mc.suggested_college_id
       WHERE mc.status = :status
       ORDER BY mc.created_at DESC
       LIMIT :limit OFFSET :offset`,
      { status, limit, offset },
    );

    return res.status(200).json({
      success: true,
      data: candidates,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err: any) {
    logger.error('Error in getCandidates:', err);
    return res.status(500).json({ success: false, message: `Failed to fetch candidates: ${err.message}` });
  }
}

export async function approveCandidate(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    const overrideCollegeId = req.body?.collegeId;

    if (!UUID_REGEX.test(id)) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }

    const candidateRows = await selectRows<any>(
      sequelize,
      `SELECT * FROM cf_match_candidates WHERE id = :id::uuid LIMIT 1`,
      { id },
    );
    if (candidateRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }
    const candidate = candidateRows[0];

    if (candidate.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Candidate is already ${candidate.status}`,
      });
    }

    const targetCollegeId = overrideCollegeId || candidate.suggested_college_id;
    if (!targetCollegeId) {
      return res.status(400).json({
        success: false,
        message: 'No college specified or suggested to link this candidate to',
      });
    }

    // Verify college exists
    const collegeRows = await selectRows<{ id: string; name: string }>(
      sequelize,
      `SELECT id, name FROM cf_colleges WHERE id = :targetCollegeId::uuid LIMIT 1`,
      { targetCollegeId },
    );
    if (collegeRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Target college not found' });
    }

    // Link candidate and import payload
    const payload = candidate.incoming_payload || {};

    const transaction = await sequelize.transaction();
    try {
      // 1. Mark candidate approved
      await execStatement(
        sequelize,
        `UPDATE cf_match_candidates 
         SET status = 'approved', suggested_college_id = :targetCollegeId::uuid,
             reviewed_by = :userId::uuid, reviewed_at = NOW(), updated_at = NOW()
         WHERE id = :id::uuid`,
        { id, targetCollegeId, userId: userId || null },
        { transaction },
      );

      // 2. Import held payload if it contains rankings or placements
      const disciplinesToLink: Array<{
        category: string;
        year: number;
        rank: number | null;
        rankBand: string | null;
        score: number | null;
        file?: string;
      }> = [];

      if (Array.isArray(payload.disciplines) && payload.disciplines.length > 0) {
        for (const d of payload.disciplines) {
          const numRank = parseInt(d.rank, 10);
          disciplinesToLink.push({
            category: d.category || 'overall',
            year: d.year ? Number(d.year) : (payload.year || 2025),
            rank: !isNaN(numRank) ? numRank : null,
            rankBand: d.rankBand || (isNaN(numRank) && d.rank ? String(d.rank).trim() : null),
            score: d.score ? parseFloat(d.score) : null,
            file: d.file,
          });
        }
      } else if (payload.ranking_body || payload.category || payload.rank || payload.rank_band) {
        const numRank = parseInt(payload.rank, 10);
        disciplinesToLink.push({
          category: payload.category || 'overall',
          year: payload.year ? Number(payload.year) : 2025,
          rank: !isNaN(numRank) ? numRank : null,
          rankBand: payload.rank_band || (isNaN(numRank) && payload.rank ? String(payload.rank).trim() : null),
          score: payload.score ? parseFloat(payload.score) : null,
          file: payload.file,
        });
      }

      if (disciplinesToLink.length > 0) {
        // Resolve canonical NIRF source
        const sourceRows = await selectRows<{ id: string }>(
          sequelize,
          `SELECT id FROM cf_sources WHERE authority_role = 'ranking' LIMIT 1`,
          {},
          { transaction },
        );
        const sourceId = sourceRows[0]?.id || '6f928312-9c06-4a0c-88fa-42f4bd34f930';

        let bestRank: number | null = null;
        let bestBand: string | null = null;
        let maxYear = 2025;

        for (const item of disciplinesToLink) {
          await execStatement(
            sequelize,
            `INSERT INTO cf_rankings (
               id, college_id, ranking_body, year, category, rank, rank_band, score,
               source_id, source_ref, method, confidence, verified_status, created_at, updated_at
             ) VALUES (
               gen_random_uuid(), :collegeId::uuid, 'NIRF', :year, :category,
               :rank, :rankBand, :score, :sourceId::uuid, :sourceRef, 'official_table', 1.0, 'official_source', NOW(), NOW()
             )
             ON CONFLICT (college_id, ranking_body, year, category) DO UPDATE
             SET rank = EXCLUDED.rank, rank_band = EXCLUDED.rank_band, score = EXCLUDED.score,
                 source_id = EXCLUDED.source_id, source_ref = EXCLUDED.source_ref,
                 verified_status = 'official_source', updated_at = NOW()`,
            {
              collegeId: targetCollegeId,
              year: item.year,
              category: item.category,
              rank: item.rank,
              rankBand: item.rankBand,
              score: item.score,
              sourceId,
              sourceRef: `discipline=${item.category};file=${item.file || 'unknown'}`,
            },
            { transaction },
          );

          if (item.rank !== null) {
            if (bestRank === null || item.rank < bestRank) {
              bestRank = item.rank;
            }
          }
          if (item.rankBand) {
            bestBand = item.rankBand;
          }
          if (item.year > maxYear) {
            maxYear = item.year;
          }
        }

        // Update college latest NIRF fields
        await execStatement(
          sequelize,
          `UPDATE cf_colleges
           SET is_nirf_ranked = true,
               latest_nirf_rank = COALESCE(:bestRank, latest_nirf_rank),
               latest_nirf_band = COALESCE(:bestBand, latest_nirf_band),
               latest_nirf_year = GREATEST(latest_nirf_year, :maxYear),
               updated_at = NOW()
           WHERE id = :collegeId::uuid`,
          {
            collegeId: targetCollegeId,
            bestRank,
            bestBand,
            maxYear,
          },
          { transaction },
        );
      }

      // 3. Write to cf_change_log
      if (userId) {
        await execStatement(
          sequelize,
          `INSERT INTO cf_change_log (id, entity_type, entity_id, action, old_value, new_value, changed_by, changed_at)
           VALUES (gen_random_uuid(), 'cf_match_candidates', :id::uuid, 'status_change',
                   :oldValue::jsonb, :newValue::jsonb, :userId::uuid, NOW())`,
          {
            id,
            oldValue: JSON.stringify({ status: 'pending' }),
            newValue: JSON.stringify({ status: 'approved', targetCollegeId }),
            userId,
          },
          { transaction },
        );
      }

      await transaction.commit();
    } catch (txErr: any) {
      await transaction.rollback();
      throw txErr;
    }

    // Recompute completeness
    await recomputeCompleteness(sequelize, [targetCollegeId]);

    return res.status(200).json({
      success: true,
      message: 'Candidate approved and data linked successfully',
      candidateId: id,
      collegeId: targetCollegeId,
    });
  } catch (err: any) {
    logger.error('Error in approveCandidate:', err);
    return res.status(500).json({ success: false, message: `Failed to approve candidate: ${err.message}` });
  }
}

export async function rejectCandidate(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!UUID_REGEX.test(id)) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }

    const candidateRows = await selectRows<any>(
      sequelize,
      `SELECT * FROM cf_match_candidates WHERE id = :id::uuid LIMIT 1`,
      { id },
    );
    if (candidateRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }
    const candidate = candidateRows[0];

    if (candidate.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Candidate is already ${candidate.status}`,
      });
    }

    await execStatement(
      sequelize,
      `UPDATE cf_match_candidates 
       SET status = 'rejected', reviewed_by = :userId::uuid, reviewed_at = NOW(), updated_at = NOW()
       WHERE id = :id::uuid`,
      { id, userId: userId || null },
    );

    if (userId) {
      await execStatement(
        sequelize,
        `INSERT INTO cf_change_log (id, entity_type, entity_id, action, old_value, new_value, changed_by, changed_at)
         VALUES (gen_random_uuid(), 'cf_match_candidates', :id::uuid, 'status_change',
                 :oldValue::jsonb, :newValue::jsonb, :userId::uuid, NOW())`,
        {
          id,
          oldValue: JSON.stringify({ status: 'pending' }),
          newValue: JSON.stringify({ status: 'rejected' }),
          userId,
        },
      );
    }

    return res.status(200).json({
      success: true,
      message: 'Candidate rejected',
      candidateId: id,
    });
  } catch (err: any) {
    logger.error('Error in rejectCandidate:', err);
    return res.status(500).json({ success: false, message: `Failed to reject candidate: ${err.message}` });
  }
}

// ── 6. Data Health Dashboard Endpoint ─────────────────────────────────────────

export async function getDashboard(req: AuthRequest, res: Response) {
  try {
    // 1. Completeness Bands
    const bandsRows = await selectRows<{
      band_0_24: string;
      band_25_49: string;
      band_50_74: string;
      band_75_100: string;
      total: string;
    }>(
      sequelize,
      `SELECT 
         COUNT(CASE WHEN COALESCE(data_completeness_score, 0) BETWEEN 0 AND 24 THEN 1 END)::text as band_0_24,
         COUNT(CASE WHEN data_completeness_score BETWEEN 25 AND 49 THEN 1 END)::text as band_25_49,
         COUNT(CASE WHEN data_completeness_score BETWEEN 50 AND 74 THEN 1 END)::text as band_50_74,
         COUNT(CASE WHEN data_completeness_score >= 75 THEN 1 END)::text as band_75_100,
         COUNT(*)::text as total
       FROM cf_colleges WHERE status != 'hidden'`,
    );

    const b = bandsRows[0] || {
      band_0_24: '0',
      band_25_49: '0',
      band_50_74: '0',
      band_75_100: '0',
      total: '0',
    };

    // 2. Colleges Missing Facts
    const missingRows = await selectRows<{
      missing_fees: string;
      missing_placements: string;
      missing_cutoffs: string;
      missing_programs: string;
    }>(
      sequelize,
      `SELECT 
         COUNT(CASE WHEN NOT EXISTS (SELECT 1 FROM cf_fees f WHERE f.college_id = c.id) THEN 1 END)::text as missing_fees,
         COUNT(CASE WHEN NOT EXISTS (SELECT 1 FROM cf_placements p WHERE p.college_id = c.id) THEN 1 END)::text as missing_placements,
         COUNT(CASE WHEN NOT EXISTS (SELECT 1 FROM cf_cutoffs cut WHERE cut.college_id = c.id) THEN 1 END)::text as missing_cutoffs,
         COUNT(CASE WHEN NOT EXISTS (SELECT 1 FROM cf_programs prg WHERE prg.college_id = c.id) THEN 1 END)::text as missing_programs
       FROM cf_colleges c WHERE c.status != 'hidden'`,
    );

    const m = missingRows[0] || {
      missing_fees: '0',
      missing_placements: '0',
      missing_cutoffs: '0',
      missing_programs: '0',
    };

    // 3. Stale Data Counts (older than 12 months)
    const staleRows = await selectRows<{
      stale_fees: string;
      stale_placements: string;
      stale_cutoffs: string;
    }>(
      sequelize,
      `SELECT 
         (SELECT COUNT(*)::text FROM cf_fees WHERE updated_at < NOW() - INTERVAL '365 days' OR academic_year < '2024') as stale_fees,
         (SELECT COUNT(*)::text FROM cf_placements WHERE updated_at < NOW() - INTERVAL '365 days' OR academic_year < '2024') as stale_placements,
         (SELECT COUNT(*)::text FROM cf_cutoffs WHERE updated_at < NOW() - INTERVAL '365 days' OR year < 2024) as stale_cutoffs`,
    );

    const s = staleRows[0] || {
      stale_fees: '0',
      stale_placements: '0',
      stale_cutoffs: '0',
    };

    // 4. Pending Candidates
    const candidatesCountRows = await selectRows<{
      pending: string;
      approved: string;
      rejected: string;
    }>(
      sequelize,
      `SELECT 
         COUNT(CASE WHEN status = 'pending' THEN 1 END)::text as pending,
         COUNT(CASE WHEN status = 'approved' THEN 1 END)::text as approved,
         COUNT(CASE WHEN status = 'rejected' THEN 1 END)::text as rejected
       FROM cf_match_candidates`,
    );

    const c = candidatesCountRows[0] || { pending: '0', approved: '0', rejected: '0' };

    // 5. Total counts
    const totalsRows = await selectRows<{
      total_fees: string;
      total_placements: string;
      total_cutoffs: string;
      total_programs: string;
    }>(
      sequelize,
      `SELECT 
         (SELECT COUNT(*)::text FROM cf_fees) as total_fees,
         (SELECT COUNT(*)::text FROM cf_placements) as total_placements,
         (SELECT COUNT(*)::text FROM cf_cutoffs) as total_cutoffs,
         (SELECT COUNT(*)::text FROM cf_programs) as total_programs`,
    );

    const t = totalsRows[0] || {
      total_fees: '0',
      total_placements: '0',
      total_cutoffs: '0',
      total_programs: '0',
    };

    return res.status(200).json({
      success: true,
      dashboard: {
        completenessBands: {
          band_0_24: parseInt(b.band_0_24, 10),
          band_25_49: parseInt(b.band_25_49, 10),
          band_50_74: parseInt(b.band_50_74, 10),
          band_75_100: parseInt(b.band_75_100, 10),
          totalColleges: parseInt(b.total, 10),
        },
        missingData: {
          missingFees: parseInt(m.missing_fees, 10),
          missingPlacements: parseInt(m.missing_placements, 10),
          missingCutoffs: parseInt(m.missing_cutoffs, 10),
          missingPrograms: parseInt(m.missing_programs, 10),
        },
        staleData: {
          staleFees: parseInt(s.stale_fees, 10),
          stalePlacements: parseInt(s.stale_placements, 10),
          staleCutoffs: parseInt(s.stale_cutoffs, 10),
          totalStale:
            parseInt(s.stale_fees, 10) +
            parseInt(s.stale_placements, 10) +
            parseInt(s.stale_cutoffs, 10),
        },
        candidates: {
          pending: parseInt(c.pending, 10),
          approved: parseInt(c.approved, 10),
          rejected: parseInt(c.rejected, 10),
        },
        totals: {
          colleges: parseInt(b.total, 10),
          fees: parseInt(t.total_fees, 10),
          placements: parseInt(t.total_placements, 10),
          cutoffs: parseInt(t.total_cutoffs, 10),
          programs: parseInt(t.total_programs, 10),
        },
      },
    });
  } catch (err: any) {
    logger.error('Error in getDashboard:', err);
    return res.status(500).json({ success: false, message: `Failed to fetch dashboard: ${err.message}` });
  }
}
