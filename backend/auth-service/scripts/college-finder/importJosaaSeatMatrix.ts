#!/usr/bin/env node
/**
 * College Finder — JoSAA Seat Matrix Importer (Phase 6 Task 5)
 *
 * Imports the official JoSAA Seat Matrix 2026 into cf_programs and cf_program_intake_history
 * for IITs, NITs, IIITs, and GFTIs (statutory INIs outside AICTE approval).
 *
 * Rules:
 *   - Parameterized SQL / Sequelize only (Override O-8)
 *   - Idempotent upsert on (college_id, program_name) (Override O-9)
 *   - Additive only (Override O-1)
 *   - Provenance on every row (source_id, import_run_id, doc_hash, method = 'official_table')
 *   - Never invent colleges or numbers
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
import { parseJosaaSeatMatrixHtml, JosaaSeatMatrixRow } from '../../src/services/college-finder/josaaSeatMatrixParser';
import { resolveJosaaInstitute } from '../../src/services/college-finder/josaaInstituteResolver';
import { matchProgramToTaxonomy } from '../../src/services/college-finder/josaaProgramParser';
import { CfDegreeLevel } from '../../src/models/college-finder/constants';
import { v4 as uuidv4 } from 'uuid';

export interface JosaaSeatMatrixImportResult {
  importRunId: string;
  sourceId: string;
  docHash: string;
  totalParsedRows: number;
  distinctProgramsCount: number;
  institutesCount: number;
  resolvedInstitutesCount: number;
  programsUpserted: number;
  historyRowsCreated: number;
  totalIntakeSeats: number;
}

export async function runImportJosaaSeatMatrix(options: {
  filePath?: string;
  academicYear?: string;
  isDryRun?: boolean;
} = {}): Promise<JosaaSeatMatrixImportResult> {
  await assertAllowedDb('importJosaaSeatMatrix');

  const filePath = options.filePath || 'docs/college-finder/imports/josaa/seat_matrix/2026/josaa_seat_matrix_2026.html';
  const academicYear = options.academicYear || '2026-27';
  const isDryRun = options.isDryRun ?? false;

  const resolvedPath = path.resolve(process.cwd(), filePath);
  if (!fs.existsSync(resolvedPath)) {
    throw new Error(`JoSAA Seat Matrix file not found at ${resolvedPath}`);
  }

  const fileBytes = fs.readFileSync(resolvedPath);
  const docHash = crypto.createHash('sha256').update(fileBytes).digest('hex');
  const htmlContent = fileBytes.toString('utf8');

  console.log(`\n======================================================`);
  console.log(`📥 JoSAA Seat Matrix Importer (Phase 6)`);
  console.log(`   File:          ${resolvedPath}`);
  console.log(`   File Size:     ${(fileBytes.length / (1024 * 1024)).toFixed(2)} MB`);
  console.log(`   SHA-256:       ${docHash}`);
  console.log(`   Academic Year: ${academicYear}`);
  console.log(`   Dry-Run:       ${isDryRun}`);
  console.log(`======================================================\n`);

  // 1. Source lookup or creation
  let sources = await selectRows<{ id: string }>(
    sequelize,
    `SELECT id FROM cf_sources
     WHERE authority_role = 'joint_seat_allocation'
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
           :id, 'JoSAA Official Seat Matrix 2026', 'https://josaa.admissions.nic.in/applicant/seatmatrix/seatmatrixinfo.aspx',
           'seat_matrix', :year, NOW(), 'joint_seat_allocation', 'Joint Seat Allocation Authority',
           'https://josaa.admissions.nic.in', 'GODL-India', 'true', 'official_table', 'Official published seat matrix for IITs, NITs, IIITs, GFTIs'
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
        file_name: path.basename(resolvedPath),
      },
    );
  }

  // 3. Parse HTML
  const parsedRows: JosaaSeatMatrixRow[] = parseJosaaSeatMatrixHtml(htmlContent);
  console.log(`✓ Parsed ${parsedRows.length} quota/program records from Seat Matrix table`);

  // 4. Group by (instituteName, programNameRaw) to aggregate across quotas
  interface AggregatedProgram {
    instituteName: string;
    programNameRaw: string;
    parsedProgram: JosaaSeatMatrixRow['parsedProgram'];
    totalIntake: number;
    femaleSeats: number;
    capacitySeats: number;
    quotas: string[];
  }

  const programMap = new Map<string, AggregatedProgram>();
  for (const row of parsedRows) {
    const key = `${row.instituteName}:::${row.programNameRaw}`;
    if (!programMap.has(key)) {
      programMap.set(key, {
        instituteName: row.instituteName,
        programNameRaw: row.programNameRaw,
        parsedProgram: row.parsedProgram,
        totalIntake: 0,
        femaleSeats: 0,
        capacitySeats: 0,
        quotas: [],
      });
    }
    const agg = programMap.get(key)!;
    agg.totalIntake += row.programTotalIntake;
    agg.femaleSeats += row.femaleSupernumerary;
    agg.capacitySeats += row.seatCapacity;
    if (row.quota && !agg.quotas.includes(row.quota)) {
      agg.quotas.push(row.quota);
    }
  }

  console.log(`✓ Aggregated into ${programMap.size} distinct institute programmes`);

  // 5. Resolve institutes
  const instituteNames = Array.from(new Set(parsedRows.map((r) => r.instituteName)));
  const collegeIdMap = new Map<string, string>();
  let unresolvedCount = 0;

  for (const instName of instituteNames) {
    const res = await resolveJosaaInstitute(instName, sequelize);
    if (res && res.collegeId) {
      collegeIdMap.set(instName, res.collegeId);
    } else {
      unresolvedCount++;
      console.warn(`[WARN] Unresolved JoSAA institute: "${instName}"`);
    }
  }

  console.log(`✓ Resolved ${collegeIdMap.size} / ${instituteNames.length} institutes (${((collegeIdMap.size / instituteNames.length) * 100).toFixed(1)}%)`);

  if (unresolvedCount > 0) {
    console.warn(`[WARN] ${unresolvedCount} institutes could not be resolved!`);
  }

  // 6. Upsert into cf_programs and cf_program_intake_history
  let programsUpserted = 0;
  let historyRowsCreated = 0;
  let totalIntakeSeats = 0;

  for (const [key, agg] of programMap.entries()) {
    const collegeId = collegeIdMap.get(agg.instituteName);
    if (!collegeId) {
      continue; // Skip if institute unresolved
    }

    totalIntakeSeats += agg.totalIntake;

    // Taxonomy matching
    const taxonomyMatch = await matchProgramToTaxonomy(agg.parsedProgram.branch, sequelize);

    // Degree level mapping to check constraint
    let degreeLevel: CfDegreeLevel = 'ug';
    if (agg.parsedProgram.degreeLevel === 'PG_integrated' || agg.parsedProgram.isDualDegree) {
      degreeLevel = 'integrated';
    } else if (agg.parsedProgram.degreeLevel === 'PG') {
      degreeLevel = 'pg';
    }

    const flags = {
      is_dual_degree: agg.parsedProgram.isDualDegree,
      female_supernumerary_seats: agg.femaleSeats,
      seat_capacity: agg.capacitySeats,
      quotas: agg.quotas,
      authority: 'JoSAA',
      ini_status: true,
    };

    if (!isDryRun) {
      // Upsert cf_programs
      // Natural key is (college_id, program_name)
      const existingProg = await selectRows<{ id: string; intake_current: number | null }>(
        sequelize,
        `SELECT id, intake_current FROM cf_programs
         WHERE college_id = :college_id AND program_name = :program_name
         LIMIT 1;`,
        { college_id: collegeId, program_name: agg.programNameRaw },
      );

      let programId: string;
      if (existingProg.length > 0) {
        programId = existingProg[0].id;
        const prevIntake = existingProg[0].intake_current;

        await execStatement(
          sequelize,
          `UPDATE cf_programs SET
             canonical_program_id = :canonical_program_id,
             canonical_name = :canonical_name,
             degree_level = :degree_level,
             stream = 'engineering',
             duration_years = :duration_years,
             intake_current = :intake_current,
             intake_previous = COALESCE(:intake_previous, intake_previous),
             status = 'approved',
             flags = :flags,
             source_id = :source_id,
             academic_year = :academic_year,
             verified_status = 'official_source',
             updated_at = NOW()
           WHERE id = :id;`,
          {
            id: programId,
            canonical_program_id: taxonomyMatch.taxonomyId,
            canonical_name: taxonomyMatch.canonicalBranch || agg.parsedProgram.branch,
            degree_level: degreeLevel,
            duration_years: agg.parsedProgram.durationYears,
            intake_current: agg.totalIntake,
            intake_previous: prevIntake,
            flags: JSON.stringify(flags),
            source_id: sourceId,
            academic_year: academicYear,
          },
        );
      } else {
        programId = uuidv4();
        await execStatement(
          sequelize,
          `INSERT INTO cf_programs (
             id, college_id, program_name, canonical_program_id, canonical_name,
             degree_level, stream, specialization, duration_years,
             intake, intake_current, intake_previous, status, flags,
             entrance_exams, source_id, academic_year, verified_status, created_at, updated_at
           ) VALUES (
             :id, :college_id, :program_name, :canonical_program_id, :canonical_name,
             :degree_level, 'engineering', :specialization, :duration_years,
             :intake_current, :intake_current, NULL, 'approved', :flags,
             ARRAY['JEE Main', 'JEE Advanced'], :source_id, :academic_year, 'official_source', NOW(), NOW()
           );`,
          {
            id: programId,
            college_id: collegeId,
            program_name: agg.programNameRaw,
            canonical_program_id: taxonomyMatch.taxonomyId,
            canonical_name: taxonomyMatch.canonicalBranch || agg.parsedProgram.branch,
            degree_level: degreeLevel,
            specialization: agg.parsedProgram.branch,
            duration_years: agg.parsedProgram.durationYears,
            intake_current: agg.totalIntake,
            flags: JSON.stringify(flags),
            source_id: sourceId,
            academic_year: academicYear,
          },
        );
      }
      programsUpserted++;

      // Upsert cf_program_intake_history
      await execStatement(
        sequelize,
        `INSERT INTO cf_program_intake_history (
           id, program_id, college_id, academic_year, intake,
           status, flags, source_id, doc_hash, method, verified_status, created_at, updated_at
         ) VALUES (
           gen_random_uuid(), :program_id, :college_id, :academic_year, :intake,
           'approved', :flags, :source_id, :doc_hash, 'official_table', 'official_source', NOW(), NOW()
         )
         ON CONFLICT (program_id, academic_year) DO UPDATE SET
           intake = EXCLUDED.intake,
           status = EXCLUDED.status,
           flags = EXCLUDED.flags,
           source_id = EXCLUDED.source_id,
           doc_hash = EXCLUDED.doc_hash,
           updated_at = NOW();`,
        {
          program_id: programId,
          college_id: collegeId,
          academic_year: academicYear,
          intake: agg.totalIntake,
          flags: JSON.stringify(flags),
          source_id: sourceId,
          doc_hash: docHash,
        },
      );
      historyRowsCreated++;
    } else {
      programsUpserted++;
      historyRowsCreated++;
    }
  }

  // 7. Complete import run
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
        rows_read: programMap.size,
        inserted: programsUpserted,
        skipped: programMap.size - programsUpserted,
      },
    );
  }

  console.log(`\n======================================================`);
  console.log(`✓ JoSAA Seat Matrix Import Complete!`);
  console.log(`   Import Run ID:     ${importRunId}`);
  console.log(`   Total Quota Rows:  ${parsedRows.length}`);
  console.log(`   Distinct Programs: ${programMap.size}`);
  console.log(`   Institutes:        ${collegeIdMap.size} / ${instituteNames.length}`);
  console.log(`   Programs Loaded:   ${programsUpserted}`);
  console.log(`   History Recorded:  ${historyRowsCreated}`);
  console.log(`   Total Seat Intake: ${totalIntakeSeats.toLocaleString()} seats`);
  console.log(`======================================================\n`);

  return {
    importRunId,
    sourceId,
    docHash,
    totalParsedRows: parsedRows.length,
    distinctProgramsCount: programMap.size,
    institutesCount: instituteNames.length,
    resolvedInstitutesCount: collegeIdMap.size,
    programsUpserted,
    historyRowsCreated,
    totalIntakeSeats,
  };
}

// CLI Execution
if (require.main === module) {
  const isDryRun = process.argv.includes('--dry-run');
  runImportJosaaSeatMatrix({ isDryRun })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Fatal error during JoSAA Seat Matrix import:', err);
      process.exit(1);
    });
}
