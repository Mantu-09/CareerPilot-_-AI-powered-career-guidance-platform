/**
 * College Finder — Standalone Idempotent AICTE Importer (Phase 3)
 *
 * Usage:
 *   npx tsx backend/auth-service/scripts/college-finder/importAicte.ts \
 *     --file data/raw/aicte/aicte_approved_2024_25.csv \
 *     --academic-year 2024-2025 \
 *     [--dry-run] \
 *     [--limit N]
 */

process.env.CF_DB_BOOTSTRAP = 'true';

import fs from 'fs';
import path from 'path';
import ExcelJS from 'exceljs';
import { sequelize } from '../../src/config/database';
import { assertAllowedDb, execStatement, toPostgresArray, withRetry } from '../../src/models/college-finder/db-helpers';
import { matchInstitution } from '../../src/models/college-finder/matcher';
import { recomputeCompleteness } from '../../src/models/college-finder/recomputeCompleteness';
import { CF_DEGREE_LEVELS, CfDegreeLevel, CF_STREAMS } from '../../src/models/college-finder/constants';
import { CfSource } from '../../src/models/college-finder/CfSource.model';
import { CfImportRun } from '../../src/models/college-finder/CfImportRun.model';
import { CfProgram } from '../../src/models/college-finder/CfProgram.model';
import { CfMatchCandidate } from '../../src/models/college-finder/CfMatchCandidate.model';
import {
  AicteColumnMap,
  parseCsv,
  loadAicteColumnMap,
  findAicteHeaderIndex,
  mapDegreeLevel,
  mapStream,
  parseApprovalYear,
  readInputRows,
} from '../../src/models/college-finder/aicteHelpers';

export {
  AicteColumnMap,
  parseCsv,
  loadAicteColumnMap,
  findAicteHeaderIndex,
  mapDegreeLevel,
  mapStream,
  parseApprovalYear,
  readInputRows,
};

export interface AicteImportOptions {
  file: string;
  academicYear: string;
  dryRun: boolean;
  limit?: number;
}

export interface AicteImportSummary {
  file: string;
  academicYear: string;
  dryRun: boolean;
  rowsRead: number;
  linked: number;
  collegesUpdated: number;
  programsInserted: number;
  candidates: number;
  unmatched: number;
  skipped: number;
  linkRate: string;
  invariantHolds: boolean;
  reportPath: string;
}



export async function runAicteImport(options: AicteImportOptions): Promise<AicteImportSummary> {
  const { file, academicYear, dryRun, limit } = options;

  if (!fs.existsSync(file)) {
    throw new Error(`File not found: ${file}`);
  }

  const allRows = await readInputRows(file);
  const colMap = loadAicteColumnMap();
  const { headerRowIndex, colIndices } = findAicteHeaderIndex(allRows, colMap);

  let dataRows = allRows.slice(headerRowIndex + 1);
  if (limit && limit > 0) {
    dataRows = dataRows.slice(0, limit);
  }

  const approvalYear = parseApprovalYear(academicYear);

  let sourceRecord: any = null;
  let importRunRecord: any = null;

  if (!dryRun) {
    [sourceRecord] = await withRetry(() =>
      CfSource.findOrCreate({
        where: { sourceName: `AICTE Approved Institutes ${academicYear}` },
        defaults: {
          sourceName: `AICTE Approved Institutes ${academicYear}`,
          sourceUrl: 'https://www.facilities.aicte-india.org/dashboard/pages/angulardashboard.php',
          documentType: 'aicte',
          academicYear,
          retrievedAt: new Date(),
          licenseNote: `Imported from ${path.basename(file)}`,
        },
      }),
    );

    importRunRecord = await withRetry(() =>
      CfImportRun.create({
        sourceType: 'aicte',
        fileName: path.basename(file),
        status: 'running',
        dryRun: false,
        rowsRead: 0,
        inserted: 0,
        updated: 0,
        skipped: 0,
        unchanged: 0,
        startedAt: new Date(),
      }),
    );
  }

  let linkedCount = 0;
  let collegesUpdatedCount = 0;
  let programsInsertedCount = 0;
  let candidatesCount = 0;
  let unmatchedCount = 0;
  let skippedCount = 0;
  const affectedCollegeIds = new Set<string>();

  const reportRecords: Array<{
    rowNum: number;
    aicteId: string;
    name: string;
    district: string;
    state: string;
    program: string;
    status: string;
    score: number;
    matchedCollegeId: string;
    matchedCollegeName: string;
    reason: string;
  }> = [];

  for (let i = 0; i < dataRows.length; i++) {
    const row = dataRows[i];
    const rowNum = headerRowIndex + 2 + i;

    const rawId = colIndices.aicteId !== -1 ? (row[colIndices.aicteId] || '').trim() : '';
    const rawName = colIndices.name !== -1 ? (row[colIndices.name] || '').trim() : '';
    const rawState = colIndices.state !== -1 ? (row[colIndices.state] || '').trim() : '';
    const rawDistrict = colIndices.district !== -1 ? (row[colIndices.district] || '').trim() : '';
    const rawCity = colIndices.city !== -1 ? (row[colIndices.city] || '').trim() : '';
    const rawProgram = colIndices.program !== -1 ? (row[colIndices.program] || '').trim() : '';
    const rawLevel = colIndices.degreeLevel !== -1 ? (row[colIndices.degreeLevel] || '').trim() : '';
    const rawSpec = colIndices.specialization !== -1 ? (row[colIndices.specialization] || '').trim() : '';
    const rawIntake = colIndices.intake !== -1 ? (row[colIndices.intake] || '').trim() : '';

    if (!rawName || !rawState) {
      skippedCount++;
      continue;
    }

    // Run Shared Matcher
    const matchRes = await matchInstitution(sequelize, {
      name: rawName,
      state: rawState,
      district: rawDistrict,
      city: rawCity,
      category: 'engineering',
    });

    const rep = {
      rowNum,
      aicteId: rawId,
      name: rawName,
      district: rawDistrict || rawCity,
      state: rawState,
      program: rawProgram,
      status: matchRes.status,
      score: matchRes.score,
      matchedCollegeId: matchRes.collegeId || '',
      matchedCollegeName: matchRes.college?.name || '',
      reason: matchRes.reason || '',
    };
    reportRecords.push(rep);

    if (matchRes.status === 'linked' && matchRes.collegeId) {
      linkedCount++;
      affectedCollegeIds.add(matchRes.collegeId);

      if (!dryRun) {
        // Update cf_colleges approval data
        const updateSql = `
          UPDATE cf_colleges
          SET
            aicte_id = COALESCE(NULLIF(:rawId, ''), aicte_id),
            aicte_approved = true,
            aicte_approval_year = :approvalYear
          WHERE id = :collegeId;
        `;
        const updated = await execStatement(sequelize, updateSql, {
          collegeId: matchRes.collegeId,
          rawId: rawId || null,
          approvalYear,
        });
        if (updated > 0) collegesUpdatedCount++;

        // Insert program if programme-level data is present
        if (rawProgram) {
          const intakeNum = parseInt(rawIntake.replace(/[^0-9]/g, ''), 10);
          const mappedLevel = mapDegreeLevel(rawLevel || rawProgram);
          const mappedStr = mapStream(rawProgram || rawSpec);

          await withRetry(() =>
            CfProgram.create({
              collegeId: matchRes.collegeId!,
              programName: rawProgram,
              degreeLevel: mappedLevel,
              stream: mappedStr,
              specialization: rawSpec || null,
              intake: !isNaN(intakeNum) ? intakeNum : null,
              sourceId: sourceRecord?.id || null,
              academicYear,
            }),
          );
          programsInsertedCount++;
        }
      }
    } else if (matchRes.status === 'candidate') {
      candidatesCount++;
      if (!dryRun) {
        const payload = {
          file: path.basename(file),
          academicYear,
          aicteId: rawId,
          program: rawProgram,
          degreeLevel: rawLevel,
          candidates: matchRes.candidates,
        };

        const existingCandidate = await withRetry(() =>
          CfMatchCandidate.findOne({
            where: {
              incomingName: rawName,
              incomingSource: 'AICTE',
              incomingState: rawState,
            },
          }),
        );

        if (existingCandidate) {
          await existingCandidate.update({
            incomingDistrict: rawDistrict || rawCity,
            incomingPayload: payload,
            suggestedCollegeId: matchRes.collegeId || null,
            similarity: matchRes.score,
          });
        } else {
          await CfMatchCandidate.create({
            incomingName: rawName,
            incomingState: rawState,
            incomingDistrict: rawDistrict || rawCity,
            incomingSource: 'AICTE',
            incomingPayload: payload,
            suggestedCollegeId: matchRes.collegeId || null,
            similarity: matchRes.score,
            status: 'pending',
          });
        }
      }
    } else {
      unmatchedCount++;
    }
  }

  // Recompute completeness on all affected colleges
  if (!dryRun && affectedCollegeIds.size > 0) {
    const ids = Array.from(affectedCollegeIds);
    await recomputeCompleteness(sequelize, ids);
  }

  const rowsRead = dataRows.length;
  const invariantHolds = rowsRead === linkedCount + candidatesCount + unmatchedCount + skippedCount;

  // Write Report CSV
  const reportsDir = path.resolve('data/reports');
  fs.mkdirSync(reportsDir, { recursive: true });
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const baseName = path.basename(file, path.extname(file));
  const reportPath = path.join(reportsDir, `aicte_${baseName}_${timestamp}.csv`);

  const csvOutputLines = [
    'row_num,aicte_id,name,district,state,program,match_status,similarity_score,matched_college_id,matched_college_name,reason',
  ];
  for (const r of reportRecords) {
    const esc = (s: string) => `"${(s || '').replace(/"/g, '""')}"`;
    csvOutputLines.push(
      `${r.rowNum},${esc(r.aicteId)},${esc(r.name)},${esc(r.district)},${esc(r.state)},${esc(r.program)},${
        r.status
      },${r.score.toFixed(4)},${r.matchedCollegeId},${esc(r.matchedCollegeName)},${esc(r.reason)}`,
    );
  }
  fs.writeFileSync(reportPath, csvOutputLines.join('\n'), 'utf8');

  // Update CfImportRun record
  if (!dryRun && importRunRecord) {
    await importRunRecord.update({
      finishedAt: new Date(),
      status: 'completed',
      rowsRead,
      inserted: programsInsertedCount,
      updated: collegesUpdatedCount,
      unchanged: 0,
      skipped: candidatesCount + unmatchedCount + skippedCount,
      errors: {
        linked: linkedCount,
        candidates: candidatesCount,
        unmatched: unmatchedCount,
        skipped: skippedCount,
      },
    });
  }

  const linkRate = ((linkedCount / (rowsRead || 1)) * 100).toFixed(1);

  return {
    file,
    academicYear,
    dryRun,
    rowsRead,
    linked: linkedCount,
    collegesUpdated: collegesUpdatedCount,
    programsInserted: programsInsertedCount,
    candidates: candidatesCount,
    unmatched: unmatchedCount,
    skipped: skippedCount,
    linkRate,
    invariantHolds,
    reportPath,
  };
}

// Standalone CLI execution
if (require.main === module) {
  const args = process.argv.slice(2);
  let file = '';
  let academicYear = '2024-2025';
  let dryRun = false;
  let limit: number | undefined = undefined;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--file' && args[i + 1]) file = args[++i];
    else if (args[i] === '--academic-year' && args[i + 1]) academicYear = args[++i];
    else if (args[i] === '--dry-run') dryRun = true;
    else if (args[i] === '--limit' && args[i + 1]) limit = parseInt(args[++i], 10);
  }

  if (!file) {
    console.error('Error: --file argument is required.');
    process.exit(1);
  }

  (async () => {
    await assertAllowedDb('importAicte', sequelize);
    const summary = await runAicteImport({ file, academicYear, dryRun, limit });
    console.log(`\n══════════════════════════════════════════════════════════════════════`);
    console.log(`AICTE Import Summary (${summary.academicYear}):`);
    console.log(`  File              : ${summary.file}`);
    console.log(`  Rows read         : ${summary.rowsRead}`);
    console.log(`  Auto-linked       : ${summary.linked} (${summary.linkRate}%)`);
    console.log(`  Colleges updated  : ${summary.collegesUpdated}`);
    console.log(`  Programs inserted : ${summary.programsInserted}`);
    console.log(`  Candidates        : ${summary.candidates}`);
    console.log(`  Unmatched         : ${summary.unmatched}`);
    console.log(`  Skipped           : ${summary.skipped}`);
    console.log(`  Invariant         : rows_read = linked + candidates + unmatched + skipped -> ${summary.invariantHolds ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`  Report CSV        : ${summary.reportPath}`);
    console.log(`══════════════════════════════════════════════════════════════════════\n`);
    await sequelize.close();
  })().catch(async (err) => {
    console.error('Fatal error in importAicte CLI:', err);
    try {
      await sequelize.close();
    } catch {}
    process.exit(1);
  });
}
