/**
 * College Finder — Admin Bulk Import Controller
 *
 * Handles:
 *   • Template downloads (Fees, Placements, Cutoffs [JoSAA-style], Programmes)
 *   • CSV upload & validation preview
 *   • Atomic single-transaction confirmation & commit
 *   • Audit trail via cf_change_log
 *   • Completeness recomputation
 */

import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import sequelize from '../../config/database';
import logger from '../../utils/logger';
import { parseCsvRecords } from '../../models/college-finder/csvSafety';
import { previewStore } from '../../models/college-finder/previewStore';
import { selectRows, execStatement } from '../../models/college-finder/db-helpers';
import { recomputeCompleteness } from '../../models/college-finder/recomputeCompleteness';
import {
  CF_FEE_TYPES,
  CF_STUDENT_CATEGORIES,
  CF_DEGREE_LEVELS,
} from '../../models/college-finder/constants';

type ImportType = 'fees' | 'placements' | 'cutoffs' | 'programmes';

// ── 1. Download Templates ─────────────────────────────────────────────────────

const CSV_TEMPLATES: Record<ImportType, string> = {
  fees: [
    'aishe_code,slug,fee_type,student_category,amount_inr,academic_year,source_name,source_url',
    'U-0100,,tuition,general,200000,2024-25,NIRF 2025,https://www.nirfindia.org',
    'C-12345,,hostel,all,45000,2024-25,College Fee Circular,https://example.edu/fees',
  ].join('\r\n'),

  placements: [
    'aishe_code,slug,academic_year,median_package_inr,average_package_inr,highest_package_inr,students_placed,students_graduated,placement_rate_pct,source_name,source_url',
    'U-0100,,2024-25,1850000,2050000,4500000,850,920,92.39,NIRF 2025 Report,https://www.nirfindia.org',
  ].join('\r\n'),

  cutoffs: [
    'aishe_code,slug,exam,counselling_body,year,round,quota,seat_category,gender_pool,program_name_raw,opening_rank,closing_rank,academic_year,source_name,source_url',
    'U-0100,,JEE Advanced,JoSAA,2024,Round 1,AI,OPEN,Gender-Neutral,Computer Science and Engineering (4 Years Bachelor of Technology),1,116,2024-25,JoSAA 2024 Archive,https://josaa.admissions.nic.in',
  ].join('\r\n'),

  programmes: [
    'aishe_code,slug,program_name,degree_level,stream,specialization,duration_years,intake,entrance_exams,eligibility_text,academic_year,source_name,source_url',
    'U-0100,,B.Tech Computer Science and Engineering,ug,engineering,Computer Science,4,120,"JEE Advanced",10+2 with PCM 75%,2024-25,AICTE Approval Letter,https://www.aicte-india.org',
  ].join('\r\n'),
};

export async function downloadTemplate(req: AuthRequest, res: Response) {
  const type = (req.params.type === 'programs' ? 'programmes' : req.params.type) as ImportType;
  const template = CSV_TEMPLATES[type];
  if (!template) {
    return res.status(400).json({
      success: false,
      message: `Invalid template type: "${req.params.type}". Must be one of: fees, placements, cutoffs, programmes.`,
    });
  }

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="cf_${type}_template.csv"`);
  return res.status(200).send(template);
}

// ── 2. Preview Bulk CSV Upload ────────────────────────────────────────────────

interface ResolvedCollege {
  id: string;
  name: string;
  aishe_code: string | null;
  slug: string;
}

export async function previewImport(req: AuthRequest, res: Response) {
  try {
    const rawType = req.params.type === 'programs' ? 'programmes' : req.params.type;
    const type = rawType as ImportType;

    if (!['fees', 'placements', 'cutoffs', 'programmes'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: `Invalid import type: ${type}`,
      });
    }

    if (!req.file || !req.file.buffer) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded or file buffer is empty.',
      });
    }

    const csvContent = req.file.buffer.toString('utf-8');
    const { headers, records, error: parseError } = parseCsvRecords(csvContent, 20000);

    if (parseError) {
      return res.status(400).json({
        success: false,
        message: parseError,
      });
    }

    // Pre-fetch candidate colleges mentioned in CSV by aishe_code or slug
    const aisheCodes = new Set<string>();
    const slugs = new Set<string>();

    records.forEach((r) => {
      const code = r.data.aishe_code || r.data.aishecode;
      const slg = r.data.slug;
      if (code) aisheCodes.add(code.trim().toUpperCase());
      if (slg) slugs.add(slg.trim().toLowerCase());
    });

    const collegeMapByAishe = new Map<string, ResolvedCollege>();
    const collegeMapBySlug = new Map<string, ResolvedCollege>();

    if (aisheCodes.size > 0 || slugs.size > 0) {
      const whereParts: string[] = [];
      const replacements: Record<string, any> = {};

      if (aisheCodes.size > 0) {
        whereParts.push(`UPPER(aishe_code) = ANY(:aisheCodes)`);
        replacements.aisheCodes = Array.from(aisheCodes);
      }
      if (slugs.size > 0) {
        whereParts.push(`LOWER(slug) = ANY(:slugs)`);
        replacements.slugs = Array.from(slugs);
      }

      const collegeRows = await selectRows<ResolvedCollege>(
        sequelize,
        `SELECT id, name, aishe_code, slug FROM cf_colleges WHERE ${whereParts.join(' OR ')}`,
        replacements,
      );

      collegeRows.forEach((c) => {
        if (c.aishe_code) {
          collegeMapByAishe.set(c.aishe_code.toUpperCase(), c);
        }
        if (c.slug) {
          collegeMapBySlug.set(c.slug.toLowerCase(), c);
        }
      });
    }

    const validRows: any[] = [];
    const rejectedRows: Array<{ rowNumber: number; raw: Record<string, any>; reason: string }> = [];

    for (const record of records) {
      const d = record.data;
      const aisheRaw = d.aishe_code || d.aishecode;
      const slugRaw = d.slug;

      let college: ResolvedCollege | undefined;
      if (aisheRaw) {
        college = collegeMapByAishe.get(aisheRaw.trim().toUpperCase());
      }
      if (!college && slugRaw) {
        college = collegeMapBySlug.get(slugRaw.trim().toLowerCase());
      }

      if (!college) {
        rejectedRows.push({
          rowNumber: record.rowNumber,
          raw: d,
          reason: `Unknown college: neither aishe_code ("${aisheRaw || ''}") nor slug ("${slugRaw || ''}") matched an existing active college.`,
        });
        continue;
      }

      // Mandatory provenance fields on every row
      const sourceName = d.source_name || d.sourcename;
      const sourceUrl = d.source_url || d.sourceurl;
      const academicYear = d.academic_year || d.academicyear;

      if (!sourceName || !sourceUrl || !academicYear) {
        const missing: string[] = [];
        if (!sourceName) missing.push('source_name');
        if (!sourceUrl) missing.push('source_url');
        if (!academicYear) missing.push('academic_year');
        rejectedRows.push({
          rowNumber: record.rowNumber,
          raw: d,
          reason: `Missing mandatory provenance fields: ${missing.join(', ')}`,
        });
        continue;
      }

      // Type-specific field validations
      if (type === 'fees') {
        const feeType = (d.fee_type || d.feetype || '').toLowerCase().trim();
        if (!CF_FEE_TYPES.includes(feeType as any)) {
          rejectedRows.push({
            rowNumber: record.rowNumber,
            raw: d,
            reason: `Invalid fee_type "${feeType}". Must be one of: ${CF_FEE_TYPES.join(', ')}`,
          });
          continue;
        }

        const amountNum = Number(d.amount_inr || d.amountinr || d.amount);
        if (isNaN(amountNum) || amountNum < 0) {
          rejectedRows.push({
            rowNumber: record.rowNumber,
            raw: d,
            reason: `Invalid amount_inr: must be a positive number.`,
          });
          continue;
        }

        let studentCategory = (d.student_category || d.studentcategory || 'all').toLowerCase().trim();
        if (!CF_STUDENT_CATEGORIES.includes(studentCategory as any)) {
          studentCategory = 'all';
        }

        validRows.push({
          collegeId: college.id,
          collegeName: college.name,
          feeType,
          amountInr: Math.round(amountNum),
          studentCategory,
          academicYear: academicYear.trim(),
          sourceName: sourceName.trim(),
          sourceUrl: sourceUrl.trim(),
        });
      } else if (type === 'placements') {
        const medianPkg = d.median_package_inr || d.medianpackageinr || d.median_package;
        const avgPkg = d.average_package_inr || d.averagepackageinr || d.average_package;
        const highPkg = d.highest_package_inr || d.highestpackageinr || d.highest_package;
        const placed = d.students_placed || d.studentsplaced;
        const graduated = d.students_graduated || d.studentsgraduated;
        const ratePct = d.placement_rate_pct || d.placementratepct || d.placement_rate;

        const parseOptionalNum = (val: any) => {
          if (val === undefined || val === null || val === '') return null;
          const n = Number(val);
          return isNaN(n) ? null : Math.round(n);
        };

        const parseOptionalFloat = (val: any) => {
          if (val === undefined || val === null || val === '') return null;
          const n = parseFloat(val);
          return isNaN(n) ? null : Math.round(n * 100) / 100;
        };

        validRows.push({
          collegeId: college.id,
          collegeName: college.name,
          academicYear: academicYear.trim(),
          medianPackageInr: parseOptionalNum(medianPkg),
          averagePackageInr: parseOptionalNum(avgPkg),
          highestPackageInr: parseOptionalNum(highPkg),
          studentsPlaced: parseOptionalNum(placed),
          studentsGraduated: parseOptionalNum(graduated),
          placementRatePct: parseOptionalFloat(ratePct),
          sourceName: sourceName.trim(),
          sourceUrl: sourceUrl.trim(),
        });
      } else if (type === 'cutoffs') {
        const exam = d.exam?.trim();
        const progName = (d.program_name_raw || d.programnameraw || d.program_name || d.program)?.trim();
        const yearNum = Number(d.year || academicYear.split('-')[0]);

        if (!exam || !progName || isNaN(yearNum)) {
          rejectedRows.push({
            rowNumber: record.rowNumber,
            raw: d,
            reason: `Cutoffs require "exam", "program_name_raw", and a valid 4-digit "year".`,
          });
          continue;
        }

        const parseOptionalInt = (val: any) => {
          if (val === undefined || val === null || val === '') return null;
          const n = Number(val);
          return isNaN(n) ? null : Math.round(n);
        };

        validRows.push({
          collegeId: college.id,
          collegeName: college.name,
          exam,
          counsellingBody: d.counselling_body || d.counsellingbody || null,
          year: yearNum,
          round: d.round || null,
          quota: d.quota || null,
          seatCategory: d.seat_category || d.seatcategory || null,
          genderPool: d.gender_pool || d.genderpool || null,
          programNameRaw: progName,
          openingRank: parseOptionalInt(d.opening_rank || d.openingrank),
          closingRank: parseOptionalInt(d.closing_rank || d.closingrank),
          academicYear: academicYear.trim(),
          sourceName: sourceName.trim(),
          sourceUrl: sourceUrl.trim(),
        });
      } else if (type === 'programmes') {
        const progName = (d.program_name || d.programname)?.trim();
        const degLevel = (d.degree_level || d.degreelevel || 'ug').toLowerCase().trim();

        if (!progName) {
          rejectedRows.push({
            rowNumber: record.rowNumber,
            raw: d,
            reason: `Missing mandatory field: "program_name".`,
          });
          continue;
        }

        if (!CF_DEGREE_LEVELS.includes(degLevel as any)) {
          rejectedRows.push({
            rowNumber: record.rowNumber,
            raw: d,
            reason: `Invalid degree_level "${degLevel}". Must be one of: ${CF_DEGREE_LEVELS.join(', ')}`,
          });
          continue;
        }

        const durationNum = d.duration_years || d.durationyears ? parseFloat(d.duration_years || d.durationyears) : null;
        const intakeNum = d.intake ? parseInt(d.intake, 10) : null;

        let entranceExams: string[] = [];
        const rawExams = d.entrance_exams || d.entranceexams;
        if (rawExams) {
          entranceExams = String(rawExams)
            .split(/[,;|]/)
            .map((s) => s.trim())
            .filter(Boolean);
        }

        validRows.push({
          collegeId: college.id,
          collegeName: college.name,
          programName: progName,
          degreeLevel: degLevel,
          stream: d.stream || null,
          specialization: d.specialization || null,
          durationYears: isNaN(durationNum as any) ? null : durationNum,
          intake: isNaN(intakeNum as any) ? null : intakeNum,
          entranceExams,
          eligibilityText: d.eligibility_text || d.eligibilitytext || null,
          academicYear: academicYear.trim(),
          sourceName: sourceName.trim(),
          sourceUrl: sourceUrl.trim(),
        });
      }
    }

    const previewItem = previewStore.savePreview(type, validRows, rejectedRows);

    return res.status(200).json({
      success: true,
      previewToken: previewItem.token,
      summary: previewItem.summary,
      validRowsPreview: validRows.slice(0, 50),
      rejectedRows: rejectedRows.slice(0, 100),
    });
  } catch (err: any) {
    logger.error('Error in previewImport:', err);
    return res.status(500).json({
      success: false,
      message: `Failed to process import preview: ${err.message}`,
    });
  }
}

// ── 3. Confirm & Commit Bulk Import in One Transaction ─────────────────────────

export async function confirmImport(req: AuthRequest, res: Response) {
  const { previewToken } = req.body;
  const userId = req.user?.userId;

  const preview = previewStore.consumePreview(previewToken);
  if (!preview) {
    return res.status(400).json({
      success: false,
      message: 'Invalid or expired previewToken. Please upload the CSV again.',
    });
  }

  if (preview.validRows.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Preview contains 0 valid rows to import.',
    });
  }

  const { type, validRows } = preview;
  const affectedCollegeIds = new Set<string>();

  const transaction = await sequelize.transaction();

  try {
    // Cache sources in memory to avoid repetitive DB lookups
    const sourceCache = new Map<string, string>(); // key -> source_id

    for (const row of validRows) {
      affectedCollegeIds.add(row.collegeId);

      // 1. Resolve or create cf_sources record
      const sourceKey = `${row.sourceName.toLowerCase()}|${row.sourceUrl.toLowerCase()}|${row.academicYear}`;
      let sourceId = sourceCache.get(sourceKey);

      if (!sourceId) {
        const existingSources = await selectRows<{ id: string }>(
          sequelize,
          `SELECT id FROM cf_sources 
           WHERE LOWER(source_name) = LOWER(:name) 
             AND LOWER(source_url) = LOWER(:url) 
             AND academic_year = :year 
           LIMIT 1`,
          { name: row.sourceName, url: row.sourceUrl, year: row.academicYear },
          { transaction },
        );

        if (existingSources.length > 0) {
          sourceId = existingSources[0].id;
        } else {
          const insertSource = await selectRows<{ id: string }>(
            sequelize,
            `INSERT INTO cf_sources (id, source_name, source_url, document_type, academic_year, retrieved_at, created_at, updated_at)
             VALUES (gen_random_uuid(), :name, :url, :docType, :year, NOW(), NOW(), NOW())
             RETURNING id`,
            {
              name: row.sourceName,
              url: row.sourceUrl,
              docType: `admin_bulk_${type}`,
              year: row.academicYear,
            },
            { transaction },
          );
          sourceId = insertSource[0].id;
        }
        sourceCache.set(sourceKey, sourceId);
      }

      // 2. Insert record into target table
      let insertedRowId: string;

      if (type === 'fees') {
        const feeRes = await selectRows<{ id: string }>(
          sequelize,
          `INSERT INTO cf_fees (
             id, college_id, program_id, academic_year, fee_type, amount_inr, 
             student_category, source_id, verified_status, created_at, updated_at
           ) VALUES (
             gen_random_uuid(), :collegeId::uuid, NULL, :academicYear, :feeType, :amountInr,
             :studentCategory, :sourceId::uuid, 'unverified', NOW(), NOW()
           ) RETURNING id`,
          {
            collegeId: row.collegeId,
            academicYear: row.academicYear,
            feeType: row.feeType,
            amountInr: row.amountInr,
            studentCategory: row.studentCategory,
            sourceId,
          },
          { transaction },
        );
        insertedRowId = feeRes[0].id;
      } else if (type === 'placements') {
        const placeRes = await selectRows<{ id: string }>(
          sequelize,
          `INSERT INTO cf_placements (
             id, college_id, program_id, academic_year, median_package_inr, 
             average_package_inr, highest_package_inr, placement_rate_pct, 
             students_placed, students_graduated, source_id, verified_status, created_at, updated_at
           ) VALUES (
             gen_random_uuid(), :collegeId::uuid, NULL, :academicYear, :medianPkg,
             :avgPkg, :highPkg, :ratePct, :placed, :graduated, :sourceId::uuid, 'unverified', NOW(), NOW()
           ) RETURNING id`,
          {
            collegeId: row.collegeId,
            academicYear: row.academicYear,
            medianPkg: row.medianPackageInr,
            avgPkg: row.averagePackageInr,
            highPkg: row.highestPackageInr,
            ratePct: row.placementRatePct,
            placed: row.studentsPlaced,
            graduated: row.studentsGraduated,
            sourceId,
          },
          { transaction },
        );
        insertedRowId = placeRes[0].id;
      } else if (type === 'cutoffs') {
        const cutRes = await selectRows<{ id: string }>(
          sequelize,
          `INSERT INTO cf_cutoffs (
             id, college_id, program_id, program_name_raw, exam, counselling_body,
             year, round, quota, seat_category, gender_pool, opening_rank, closing_rank,
             source_id, verified_status, created_at, updated_at
           ) VALUES (
             gen_random_uuid(), :collegeId::uuid, NULL, :programNameRaw, :exam, :counsellingBody,
             :year, :round, :quota, :seatCategory, :genderPool, :openingRank, :closingRank,
             :sourceId::uuid, 'unverified', NOW(), NOW()
           ) RETURNING id`,
          {
            collegeId: row.collegeId,
            programNameRaw: row.programNameRaw,
            exam: row.exam,
            counsellingBody: row.counsellingBody,
            year: row.year,
            round: row.round,
            quota: row.quota,
            seatCategory: row.seatCategory,
            genderPool: row.genderPool,
            openingRank: row.openingRank,
            closingRank: row.closingRank,
            sourceId,
          },
          { transaction },
        );
        insertedRowId = cutRes[0].id;
      } else {
        // programmes
        const progRes = await selectRows<{ id: string }>(
          sequelize,
          `INSERT INTO cf_programs (
             id, college_id, program_name, degree_level, stream, specialization,
             duration_years, intake, entrance_exams, eligibility_text, academic_year,
             source_id, created_at, updated_at
           ) VALUES (
             gen_random_uuid(), :collegeId::uuid, :programName, :degreeLevel, :stream, :specialization,
             :durationYears, :intake, :entranceExams, :eligibilityText, :academicYear,
             :sourceId::uuid, NOW(), NOW()
           ) RETURNING id`,
          {
            collegeId: row.collegeId,
            programName: row.programName,
            degreeLevel: row.degreeLevel,
            stream: row.stream,
            specialization: row.specialization,
            durationYears: row.durationYears,
            intake: row.intake,
            entranceExams: row.entranceExams || [],
            eligibilityText: row.eligibilityText,
            academicYear: row.academicYear,
            sourceId,
          },
          { transaction },
        );
        insertedRowId = progRes[0].id;
      }

      // 3. Write to cf_change_log inside transaction
      if (userId) {
        await execStatement(
          sequelize,
          `INSERT INTO cf_change_log (id, entity_type, entity_id, action, old_value, new_value, changed_by, changed_at)
           VALUES (gen_random_uuid(), :entityType, :entityId::uuid, 'create', NULL, :newValue::jsonb, :userId::uuid, NOW())`,
          {
            entityType: `cf_${type}`,
            entityId: insertedRowId,
            newValue: JSON.stringify(row),
            userId,
          },
          { transaction },
        );
      }
    }

    // Commit the transaction atomically
    await transaction.commit();
  } catch (err: any) {
    await transaction.rollback();
    logger.error('Failed to commit bulk import transaction:', err);
    return res.status(500).json({
      success: false,
      message: `Failed to commit bulk import transaction: ${err.message}`,
    });
  }

  // 4. Recompute completeness scores for all affected colleges (outside transaction)
  try {
    const affectedArr = Array.from(affectedCollegeIds);
    await recomputeCompleteness(sequelize, affectedArr);
  } catch (recErr: any) {
    logger.warn('Non-fatal error recomputing completeness after bulk import:', recErr);
  }

  return res.status(200).json({
    success: true,
    message: `Successfully imported ${validRows.length} ${type} records across ${affectedCollegeIds.size} colleges.`,
    importedCount: validRows.length,
    collegesAffectedCount: affectedCollegeIds.size,
  });
}
