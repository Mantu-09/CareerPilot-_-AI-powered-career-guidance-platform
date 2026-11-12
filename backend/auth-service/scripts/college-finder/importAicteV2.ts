#!/usr/bin/env node
/**
 * College Finder — AICTE Programmes & Seat Matrix Importer (Phase 6 Task 4)
 *
 * Imports AICTE approved programmes, degrees, intakes, and structured footnotes
 * into cf_programs and cf_program_intake_history.
 *
 * Rules:
 *   - Parameterized SQL only (Override O-8)
 *   - Idempotent loads (Override O-9)
 *   - Dev database only (assertAllowedDb)
 *   - DO NOT show intake for programmes marked closed as current
 *   - Provenance on every row
 */

process.env.CF_DB_BOOTSTRAP = 'true';

import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import dotenv from 'dotenv';

// Load env
dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../../.env') });

const devEnvLocal = path.join(__dirname, '../../.env.dev');
const devEnvRoot = path.join(__dirname, '../../../../.env.dev');
if (fs.existsSync(devEnvLocal)) dotenv.config({ path: devEnvLocal, override: true });
else if (fs.existsSync(devEnvRoot)) dotenv.config({ path: devEnvRoot, override: true });

import sequelize from '../../src/config/database';
import { assertAllowedDb, execStatement, selectRows } from '../../src/models/college-finder/db-helpers';
import { processEoaDocument, EoaExtractionResult } from '../../src/services/college-finder/eoaExtractor';
import { resolveAicteInstitute, AicteResolutionResult } from '../../src/services/college-finder/aicteResolver';
import { v4 as uuidv4 } from 'uuid';

export interface AicteImportResult {
  importRunId: string;
  sourceId: string;
  filesProcessed: number;
  totalCourses: number;
  resolvedColleges: number;
  unresolvedColleges: number;
  programsLoaded: number;
  historyRowsLoaded: number;
  needsReviewCount: number;
}

export async function runImportAicteV2(options: {
  pdfPath?: string;
  pdfDir?: string;
  academicYear?: string;
  isDryRun?: boolean;
} = {}): Promise<AicteImportResult> {
  await assertAllowedDb('importAicteV2');

  const academicYear = options.academicYear || '2025-26';
  const isDryRun = options.isDryRun ?? false;

  // Collect target files
  const files: string[] = [];
  if (options.pdfPath) {
    files.push(path.resolve(process.cwd(), options.pdfPath));
  } else if (options.pdfDir) {
    const dir = path.resolve(process.cwd(), options.pdfDir);
    if (fs.existsSync(dir)) {
      const entries = fs.readdirSync(dir);
      for (const entry of entries) {
        if (entry.toLowerCase().endsWith('.pdf')) {
          files.push(path.join(dir, entry));
        }
      }
    }
  } else {
    // Default sample file
    const defaultFile = path.resolve(
      process.cwd(),
      'docs/college-finder/imports/aicte/raw/eoa/mitcorer_eoa_2025_26.pdf',
    );
    if (fs.existsSync(defaultFile)) {
      files.push(defaultFile);
    }
  }

  if (files.length === 0) {
    throw new Error('No AICTE EoA files found to process.');
  }

  console.log(`\n======================================================`);
  console.log(`📥 AICTE Programmes & Seat Matrix Importer (Phase 6)`);
  console.log(`   Files to process: ${files.length}`);
  console.log(`   Academic Year:    ${academicYear}`);
  console.log(`   Dry-Run:          ${isDryRun}`);
  console.log(`======================================================\n`);

  // 1. Source lookup or creation
  let sources = await selectRows<{ id: string }>(
    sequelize,
    `SELECT id FROM cf_sources
     WHERE authority_role = 'technical_approval' OR source_name ILIKE '%aicte%'
     ORDER BY created_at ASC LIMIT 1;`,
  );

  let sourceId: string;
  if (sources.length > 0) {
    sourceId = sources[0].id;
  } else {
    sourceId = uuidv4();
    if (!isDryRun) {
      await execStatement(
        sequelize,
        `INSERT INTO cf_sources (
           id, source_name, source_url, document_type, academic_year,
           retrieved_at, authority_role, authority_name, base_url,
           license, robots_allowed, fetch_method, notes
         ) VALUES (
           :id, 'AICTE Extension of Approval', 'https://www.aicte-india.org',
           'eoa_letter', :year, NOW(), 'technical_approval', 'All India Council for Technical Education',
           'https://www.aicte-india.org', 'GODL-India', 'true', 'pdf', 'Official AICTE Extension of Approval (EoA) Letters'
         );`,
        { id: sourceId, year: academicYear },
      );
    }
  }

  // 2. Create import run
  const importRunId = uuidv4();
  if (!isDryRun) {
    await execStatement(
      sequelize,
      `INSERT INTO cf_import_runs (
         id, source_type, file_name, status, dry_run,
         rows_read, inserted, updated, skipped, unchanged, started_at,
         created_at, updated_at
       ) VALUES (
         :id, 'aicte', :file_name, 'running', false,
         0, 0, 0, 0, 0, NOW(),
         NOW(), NOW()
       );`,
      {
        id: importRunId,
        file_name: path.basename(files[0]) + (files.length > 1 ? ` (+${files.length - 1} files)` : ''),
      },
    );
  }

  let totalCourses = 0;
  let resolvedColleges = 0;
  let unresolvedColleges = 0;
  let programsLoaded = 0;
  let historyRowsLoaded = 0;
  let needsReviewCount = 0;

  for (const filePath of files) {
    const fileBytes = fs.readFileSync(filePath);
    const docHash = crypto.createHash('sha256').update(fileBytes).digest('hex');

    console.log(`Processing EoA: ${path.basename(filePath)} (${(fileBytes.length / (1024 * 1024)).toFixed(2)} MB)...`);

    // Process document
    const extracted: EoaExtractionResult = await processEoaDocument(filePath, sequelize);
    totalCourses += extracted.totalCourses;

    if (extracted.needsReview) {
      needsReviewCount++;
      console.warn(`[WARN] Document ${path.basename(filePath)} flagged for review: ${extracted.reviewReason}`);
    }

    // Resolve Institute
    const res: AicteResolutionResult = await resolveAicteInstitute(
      {
        permanentId: extracted.metadata.permanentId,
        applicationId: extracted.metadata.applicationId,
        instituteName: extracted.metadata.instituteName || path.basename(filePath, '.pdf'),
        state: extracted.metadata.state,
        district: extracted.metadata.district,
        pin: extracted.metadata.pin,
        address: extracted.metadata.address,
      },
      sequelize,
      { importRunId, sourceId },
    );

    if (!res.collegeId) {
      unresolvedColleges++;
      console.warn(`[WARN] Could not resolve institute: "${extracted.metadata.instituteName}" (Perm ID: ${extracted.metadata.permanentId})`);
      continue;
    }

    resolvedColleges++;
    console.log(`✓ Resolved to college "${res.collegeName}" (ID: ${res.collegeId}, method: ${res.matchMethod}, conf: ${res.confidence.toFixed(2)})`);

    // Upsert courses into cf_programs and cf_program_intake_history
    for (const c of extracted.courses) {
      // DO NOT show intake for programmes marked closed as current
      const intakeCurrentValue = c.status === 'closed' ? null : c.intakeCurrent;

      if (!isDryRun) {
        // Natural key check: (college_id, program_name)
        const existing = await selectRows<{ id: string; intake_current: number | null }>(
          sequelize,
          `SELECT id, intake_current FROM cf_programs
           WHERE college_id = :college_id AND program_name = :program_name
           LIMIT 1;`,
          { college_id: res.collegeId, program_name: c.courseName },
        );

        let programId: string;
        if (existing.length > 0) {
          programId = existing[0].id;
          await execStatement(
            sequelize,
            `UPDATE cf_programs SET
               canonical_program_id = :canonical_program_id,
               canonical_name = :canonical_name,
               degree_level = :degree_level,
               stream = 'engineering',
               specialization = :specialization,
               intake = :intake_current,
               intake_current = :intake_current,
               intake_previous = :intake_previous,
               affiliating_body = :affiliating_body,
               status = :status,
               flags = :flags,
               aicte_permanent_id = :aicte_permanent_id,
               aicte_application_id = :aicte_application_id,
               source_id = :source_id,
               academic_year = :academic_year,
               verified_status = 'official_source',
               updated_at = NOW()
             WHERE id = :id;`,
            {
              id: programId,
              canonical_program_id: c.taxonomyMatch?.taxonomyId || null,
              canonical_name: c.taxonomyMatch?.canonicalBranch || c.courseName,
              degree_level: c.level,
              specialization: c.courseName,
              intake_current: intakeCurrentValue,
              intake_previous: c.intakePrevious,
              affiliating_body: c.affiliatingBody,
              status: c.status,
              flags: JSON.stringify(c.flags),
              aicte_permanent_id: extracted.metadata.permanentId,
              aicte_application_id: extracted.metadata.applicationId,
              source_id: sourceId,
              academic_year: c.yearCurrent || academicYear,
            },
          );
        } else {
          programId = uuidv4();
          await execStatement(
            sequelize,
            `INSERT INTO cf_programs (
               id, college_id, program_name, canonical_program_id, canonical_name,
               degree_level, stream, specialization, duration_years,
               intake, intake_current, intake_previous, affiliating_body,
               status, flags, aicte_permanent_id, aicte_application_id,
               entrance_exams, source_id, academic_year, verified_status, created_at, updated_at
             ) VALUES (
               :id, :college_id, :program_name, :canonical_program_id, :canonical_name,
               :degree_level, 'engineering', :specialization, 4.0,
               :intake_current, :intake_current, :intake_previous, :affiliating_body,
               :status, :flags, :aicte_permanent_id, :aicte_application_id,
               ARRAY['JEE Main', 'MHT CET'], :source_id, :academic_year, 'official_source', NOW(), NOW()
             );`,
            {
              id: programId,
              college_id: res.collegeId,
              program_name: c.courseName,
              canonical_program_id: c.taxonomyMatch?.taxonomyId || null,
              canonical_name: c.taxonomyMatch?.canonicalBranch || c.courseName,
              degree_level: c.level,
              specialization: c.courseName,
              intake_current: intakeCurrentValue,
              intake_previous: c.intakePrevious,
              affiliating_body: c.affiliatingBody,
              status: c.status,
              flags: JSON.stringify(c.flags),
              aicte_permanent_id: extracted.metadata.permanentId,
              aicte_application_id: extracted.metadata.applicationId,
              source_id: sourceId,
              academic_year: c.yearCurrent || academicYear,
            },
          );
        }
        programsLoaded++;

        // Insert intake history for current year
        const currentYear = c.yearCurrent || academicYear;
        await execStatement(
          sequelize,
          `INSERT INTO cf_program_intake_history (
             id, program_id, college_id, academic_year, intake, intake_previous,
             status, flags, source_id, doc_hash, method, verified_status, created_at, updated_at
           ) VALUES (
             gen_random_uuid(), :program_id, :college_id, :academic_year, :intake, :intake_previous,
             :status, :flags, :source_id, :doc_hash, 'aicte_eoa', 'official_source', NOW(), NOW()
           )
           ON CONFLICT (program_id, academic_year) DO UPDATE SET
             intake = EXCLUDED.intake,
             intake_previous = EXCLUDED.intake_previous,
             status = EXCLUDED.status,
             flags = EXCLUDED.flags,
             source_id = EXCLUDED.source_id,
             doc_hash = EXCLUDED.doc_hash,
             updated_at = NOW();`,
          {
            program_id: programId,
            college_id: res.collegeId,
            academic_year: currentYear,
            intake: c.intakeCurrent,
            intake_previous: c.intakePrevious,
            status: c.status,
            flags: JSON.stringify(c.flags),
            source_id: sourceId,
            doc_hash: docHash,
          },
        );
        historyRowsLoaded++;

        // Insert intake history for previous year if available
        if (c.yearPrevious && c.intakePrevious > 0) {
          await execStatement(
            sequelize,
            `INSERT INTO cf_program_intake_history (
               id, program_id, college_id, academic_year, intake, intake_previous,
               status, flags, source_id, doc_hash, method, verified_status, created_at, updated_at
             ) VALUES (
               gen_random_uuid(), :program_id, :college_id, :academic_year, :intake, NULL,
               'approved', '{}'::jsonb, :source_id, :doc_hash, 'aicte_eoa', 'official_source', NOW(), NOW()
             )
             ON CONFLICT (program_id, academic_year) DO NOTHING;`,
            {
              program_id: programId,
              college_id: res.collegeId,
              academic_year: c.yearPrevious,
              intake: c.intakePrevious,
              source_id: sourceId,
              doc_hash: docHash,
            },
          );
          historyRowsLoaded++;
        }
      } else {
        programsLoaded++;
        historyRowsLoaded += 2;
      }
    }
  }

  // 3. Complete import run
  if (!isDryRun) {
    await execStatement(
      sequelize,
      `UPDATE cf_import_runs SET
         rows_read = :rows_read,
         inserted = :inserted,
         skipped = :skipped,
         status = 'completed',
         finished_at = NOW()
       WHERE id = :id;`,
      {
        id: importRunId,
        rows_read: totalCourses,
        inserted: programsLoaded,
        skipped: totalCourses - programsLoaded,
      },
    );
  }

  console.log(`\n======================================================`);
  console.log(`✓ AICTE Importer Finished!`);
  console.log(`   Import Run ID:        ${importRunId}`);
  console.log(`   Files Processed:      ${files.length}`);
  console.log(`   Total Courses:        ${totalCourses}`);
  console.log(`   Colleges Resolved:    ${resolvedColleges}`);
  console.log(`   Colleges Unresolved:  ${unresolvedColleges}`);
  console.log(`   Programs Loaded:      ${programsLoaded}`);
  console.log(`   History Rows Loaded:  ${historyRowsLoaded}`);
  console.log(`======================================================\n`);

  return {
    importRunId,
    sourceId,
    filesProcessed: files.length,
    totalCourses,
    resolvedColleges,
    unresolvedColleges,
    programsLoaded,
    historyRowsLoaded,
    needsReviewCount,
  };
}

// CLI Execution
if (require.main === module) {
  const isDryRun = process.argv.includes('--dry-run');
  runImportAicteV2({ isDryRun })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Fatal error during AICTE import:', err);
      process.exit(1);
    });
}
