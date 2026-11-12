#!/usr/bin/env node
/**
 * College Finder — JoSAA Opening & Closing Rank (OR-CR) Importer
 * Phase 2: Ingests real JoSAA cutoffs for 2022 to 2026 (all rounds).
 *
 * Hard rules:
 *   - Additive only (Override O-1)
 *   - Parameterized SQL only (Override O-8)
 *   - Idempotent upsert on natural key (Override O-9)
 *   - Every fact row has provenance (source_id, import_run_id, retrieved_at, method, confidence)
 *   - Block load of any IIT, NIT, or IIIT row until resolved (Phase 2 Task 4)
 *   - Fail run on validation breach (opening > closing, non-positive rank, duplicates)
 *
 * Usage:
 *   npx tsx scripts/college-finder/importJosaa.ts \
 *     --file <path-to-file> \
 *     --year <year> \
 *     --round <round> \
 *     [--format html|csv] \
 *     [--dry-run] \
 *     [--rollback-run-id <uuid>]
 */

process.env.CF_DB_BOOTSTRAP = 'true';

import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import dotenv from 'dotenv';

// Load env: auth-service root first, then project root, and dev override
dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../../.env') });

const devEnvLocal = path.join(__dirname, '../../.env.dev');
const devEnvRoot = path.join(__dirname, '../../../../.env.dev');
if (fs.existsSync(devEnvLocal)) dotenv.config({ path: devEnvLocal, override: true });
else if (fs.existsSync(devEnvRoot)) dotenv.config({ path: devEnvRoot, override: true });

import { sequelize } from '../../src/config/database';
import { assertAllowedDb, execStatement, selectRows } from '../../src/models/college-finder/db-helpers';
import { parseJosaaHtml, parseJosaaCsv, JosaaNormalizedRow } from '../../src/services/college-finder/josaaParser';
import { resolveJosaaInstitute, classifyInstituteType } from '../../src/services/college-finder/josaaInstituteResolver';
import { parseJosaaProgramString, matchProgramToTaxonomy } from '../../src/services/college-finder/josaaProgramParser';
import { v4 as uuidv4 } from 'uuid';

function getArg(flag: string): string | undefined {
  const args = process.argv.slice(2);
  const idx = args.indexOf(flag);
  if (idx !== -1 && idx + 1 < args.length) return args[idx + 1];
  const prefix = `${flag}=`;
  const match = args.find((a) => a.startsWith(prefix));
  return match ? match.slice(prefix.length) : undefined;
}

const isDryRun = process.argv.includes('--dry-run');
const rollbackRunId = getArg('--rollback-run-id');
const filePathArg = getArg('--file');
const yearArg = getArg('--year');
const roundArg = getArg('--round');
const formatArg = getArg('--format');

async function handleRollback(runId: string): Promise<void> {
  console.log(`\n🔄 Rolling back JoSAA import run: ${runId}`);
  const deletedCutoffs = await execStatement(
    sequelize,
    `DELETE FROM cf_cutoffs WHERE import_run_id = :runId;`,
    { runId },
  );
  const deletedRaw = await execStatement(
    sequelize,
    `DELETE FROM cf_import_raw_files WHERE import_run_id = :runId;`,
    { runId },
  );
  await execStatement(
    sequelize,
    `UPDATE cf_import_runs SET status = 'cancelled', finished_at = NOW() WHERE id = :runId;`,
    { runId },
  );
  console.log(`✅ Rollback complete: deleted ${deletedCutoffs} cutoffs and ${deletedRaw} raw archive records.\n`);
}

export interface JosaaImportResult {
  importRunId: string;
  year: number;
  round: string;
  sha256: string;
  rowsRead: number;
  inserted: number;
  updated: number;
  spotCheckRows: JosaaNormalizedRow[];
}

export async function runImportJosaa(options: {
  filePath: string;
  year: number;
  round: string;
  format?: string;
  isDryRun?: boolean;
}): Promise<JosaaImportResult> {
  await assertAllowedDb('importJosaa');

  const { filePath, year, round, isDryRun = false } = options;
  const resolvedFilePath = path.resolve(process.cwd(), filePath);
  if (!fs.existsSync(resolvedFilePath)) {
    throw new Error(`File not found at ${resolvedFilePath}`);
  }

  const fileBytes = fs.readFileSync(resolvedFilePath);
  const sha256 = crypto.createHash('sha256').update(fileBytes).digest('hex');
  const fileContent = fileBytes.toString('utf8');

  // Determine format
  const format =
    options.format ||
    (resolvedFilePath.endsWith('.csv') || resolvedFilePath.endsWith('.tsv') ? 'csv' : 'html');

  console.log(`\n📥 Starting JoSAA Import:`);
  console.log(`   File    : ${resolvedFilePath}`);
  console.log(`   Format  : ${format}`);
  console.log(`   Year    : ${year}`);
  console.log(`   Round   : ${round}`);
  console.log(`   SHA-256 : ${sha256}`);
  console.log(`   Dry-run : ${isDryRun}\n`);

  // 1. Source registry lookup
  const sources = await selectRows<{ id: string; source_name: string }>(
    sequelize,
    `SELECT id, source_name FROM cf_sources
     WHERE authority_role = 'joint_seat_allocation' OR source_name ILIKE '%josaa%'
     ORDER BY created_at ASC LIMIT 1;`,
  );

  if (sources.length === 0) {
    throw new Error('JoSAA source record not found in cf_sources. Run seedSources.ts first.');
  }
  const sourceId = sources[0].id;

  // 2. Create import run
  const importRunId = uuidv4();
  if (!isDryRun) {
    await execStatement(
      sequelize,
      `INSERT INTO cf_import_runs (id, source_type, file_name, status, dry_run, started_at, created_at, updated_at)
       VALUES (:id, 'csv_cutoffs', :fileName, 'running', false, NOW(), NOW(), NOW());`,
      { id: importRunId, fileName: path.basename(resolvedFilePath) },
    );

    // 3. Raw archive before parsing
    await execStatement(
      sequelize,
      `INSERT INTO cf_import_raw_files (
         id, import_run_id, source_id, file_path, sha256,
         year, round, file_format, byte_size, archived_at
       ) VALUES (
         gen_random_uuid(), :importRunId, :sourceId, :filePath, :sha256,
         :year, :round, :format, :byteSize, NOW()
       );`,
      {
        importRunId,
        sourceId,
        filePath: resolvedFilePath,
        sha256,
        year,
        round: parseInt(round, 10) || 1,
        format,
        byteSize: fileBytes.length,
      },
    );
  }

  // 4. Parse file
  console.log('🔍 Parsing raw input data...');
  const normalizedRows: JosaaNormalizedRow[] =
    format === 'csv'
      ? parseJosaaCsv(fileContent, { defaultYear: year, defaultRound: round })
      : parseJosaaHtml(fileContent, { defaultYear: year, defaultRound: round });

  console.log(`📊 Extracted ${normalizedRows.length} rows.`);

  if (normalizedRows.length === 0) {
    throw new Error('No valid JoSAA cutoff rows could be parsed from file.');
  }

  // 5. Distinct institute resolution check
  console.log('🏛️  Resolving institutions...');
  const distinctInstitutes = Array.from(new Set(normalizedRows.map((r) => r.institute_name_raw)));
  const instituteMap = new Map<string, { collegeId: string; name: string }>();
  const unresolvedInstitutes: string[] = [];

  for (const instName of distinctInstitutes) {
    const res = await resolveJosaaInstitute(instName, sequelize, {
      importRunId,
      sourceId,
    });

    if (res.isResolved && res.collegeId) {
      instituteMap.set(instName, { collegeId: res.collegeId, name: res.collegeName || instName });
    } else {
      unresolvedInstitutes.push(`${res.instituteType}: ${instName}`);
      if (res.instituteType === 'IIT' || res.instituteType === 'NIT' || res.instituteType === 'IIIT') {
        throw new Error(
          `HARD RULE BREACH: Unresolved ${res.instituteType} institute "${instName}". Blocked load of all rows.`,
        );
      }
    }
  }

  if (unresolvedInstitutes.length > 0) {
    console.warn(`⚠️ Unresolved GFTI institutes queued for review (${unresolvedInstitutes.length}):`, unresolvedInstitutes);
  }

  // 6. Program taxonomy mapping and program creation
  console.log('📚 Normalizing academic programmes...');
  const distinctPrograms = Array.from(new Set(normalizedRows.map((r) => r.program_raw)));
  const programMap = new Map<
    string,
    { branch: string; degree: string; degreeLevel: string; taxonomyId: string | null }
  >();
  const unresolvedPrograms: string[] = [];

  for (const progRaw of distinctPrograms) {
    const parsed = parseJosaaProgramString(progRaw);
    const taxMatch = await matchProgramToTaxonomy(parsed.branch, sequelize);

    if (!taxMatch.isMatched) {
      unresolvedPrograms.push(progRaw);
    }

    programMap.set(progRaw, {
      branch: parsed.branch,
      degree: parsed.degree,
      degreeLevel: parsed.degreeLevel,
      taxonomyId: taxMatch.taxonomyId,
    });
  }

  if (unresolvedPrograms.length > 0) {
    const reviewQueuePath = path.resolve(
      process.cwd(),
      'docs/college-finder/imports/josaa/review/unresolved_programs.json',
    );
    fs.mkdirSync(path.dirname(reviewQueuePath), { recursive: true });
    fs.writeFileSync(reviewQueuePath, JSON.stringify(unresolvedPrograms, null, 2), 'utf8');
    console.log(`⚠️ Saved ${unresolvedPrograms.length} unknown programmes to review queue: ${reviewQueuePath}`);
  }

  // 7. Validation rules
  console.log('✅ Running integrity validations...');
  const naturalKeySet = new Set<string>();

  for (let i = 0; i < normalizedRows.length; i++) {
    const r = normalizedRows[i];

    // Rule A: opening <= closing on same scale
    if (!r.is_preparatory && r.opening_rank > r.closing_rank) {
      throw new Error(
        `Validation breach: opening rank (${r.opening_rank}) > closing rank (${r.closing_rank}) at row ${i + 1} (${r.institute_name_raw} - ${r.program_raw})`,
      );
    }

    // Rule B: positive integers
    if (r.opening_rank <= 0 || r.closing_rank <= 0) {
      throw new Error(
        `Validation breach: non-positive rank (${r.opening_rank}, ${r.closing_rank}) at row ${i + 1}`,
      );
    }

    // Rule C: uniqueness of natural key within batch for resolved institutes
    const inst = instituteMap.get(r.institute_name_raw);
    if (!inst) {
      // Unresolved GFTIs are logged and queued to cf_match_candidates; they are skipped from cutoffs insert
      continue;
    }
    const collegeId = inst.collegeId;
    const examCode = r.rank_kind === 'JEE-Advanced' ? 'JEE-Advanced' : 'JEE-Main';
    const key = `${collegeId}|${r.program_raw}|${examCode}|${r.year}|${r.round}|${r.quota}|${r.seat_type}|${r.gender_pool}`;

    if (naturalKeySet.has(key)) {
      throw new Error(`Validation breach: duplicate natural key in batch: ${key}`);
    }
    naturalKeySet.add(key);
  }

  // Rule D: row count vs prior year check (within 15%)
  if (!isDryRun && year > 2022) {
    const priorYearRows = await selectRows<{ count: number }>(
      sequelize,
      `SELECT count(*)::int as count FROM cf_cutoffs
       WHERE exam_code IN ('JEE-Advanced', 'JEE-Main', 'JOSAA')
         AND year = :priorYear AND round = :round;`,
      { priorYear: year - 1, round },
    );
    const priorCount = Number(priorYearRows[0]?.count || 0);
    if (priorCount > 0) {
      const deltaPct = Math.abs((normalizedRows.length - priorCount) / priorCount) * 100;
      if (deltaPct > 15) {
        console.warn(
          `⚠️ Note: Row count change vs prior year (${normalizedRows.length} vs ${priorCount}, delta ${deltaPct.toFixed(1)}%) exceeds 15%.`,
        );
      }
    }
  }

  // 8. Upsert cf_programs rows where missing
  console.log('🏢 Syncing cf_programs records...');
  const distinctCollegePrograms = Array.from(
    new Set(normalizedRows.map((r) => `${r.institute_name_raw}|||${r.program_raw}`)),
  );

  const programDbIdMap = new Map<string, string>(); // key: `${collegeId}|||${program_raw}` -> program_id

  // Pre-load existing cf_programs to avoid N+1 queries
  const existingPrograms = await selectRows<{ id: string; college_id: string; program_name: string }>(
    sequelize,
    `SELECT id, college_id, program_name FROM cf_programs;`,
  );
  for (const ep of existingPrograms) {
    programDbIdMap.set(`${ep.college_id}|||${ep.program_name}`, ep.id);
  }

  for (const item of distinctCollegePrograms) {
    const [instRaw, progRaw] = item.split('|||');
    const inst = instituteMap.get(instRaw);
    if (!inst) continue;

    const progKey = `${inst.collegeId}|||${progRaw}`;
    if (programDbIdMap.has(progKey)) continue;

    const progInfo = programMap.get(progRaw);
    const dbDegreeLevel = progInfo && progInfo.degreeLevel === 'PG' ? 'pg' : 'ug';

    if (!isDryRun) {
      const newProgramId = uuidv4();
      await execStatement(
        sequelize,
        `INSERT INTO cf_programs (
           id, college_id, program_name, stream, degree_level, intake,
           source_id, import_run_id, retrieved_at, method, confidence, verified_status,
           created_at, updated_at
         ) VALUES (
           :id, :collegeId, :name, 'engineering', :degreeLevel, NULL,
           :sourceId, :importRunId, NOW(), 'official_table', 1.0, 'official_source',
           NOW(), NOW()
         );`,
        {
          id: newProgramId,
          collegeId: inst.collegeId,
          name: progRaw,
          degreeLevel: dbDegreeLevel,
          sourceId,
          importRunId,
        },
      );
      programDbIdMap.set(progKey, newProgramId);
    }
  }

  // 9. Upsert cf_cutoffs
  console.log(`💾 ${isDryRun ? 'Simulating' : 'Executing'} upsert into cf_cutoffs...`);
  let inserted = 0;
  let updated = 0;

  const BATCH_SIZE = 150;
  for (let i = 0; i < normalizedRows.length; i += BATCH_SIZE) {
    const chunk = normalizedRows.slice(i, i + BATCH_SIZE);

    if (isDryRun) {
      inserted += chunk.length;
      continue;
    }

    const valueClauses: string[] = [];
    const params: Record<string, any> = { sourceId, importRunId, sha256 };

    chunk.forEach((r, idx) => {
      const inst = instituteMap.get(r.institute_name_raw);
      if (!inst) return;

      const progKey = `${inst.collegeId}|||${r.program_raw}`;
      const programId = programDbIdMap.get(progKey) || null;
      const examCode = r.rank_kind === 'JEE-Advanced' ? 'JEE-Advanced' : 'JEE-Main';

      const cutoffId = uuidv4();
      valueClauses.push(`(
        :id_${idx}, :cid_${idx}, :pid_${idx}, :pname_${idx}, :exam_${idx}, 'JoSAA',
        :year_${idx}, :round_${idx}, :quota_${idx}, :cat_${idx}, :gpool_${idx},
        :orank_${idx}, :crank_${idx}, :sourceId, 'unverified',
        :importRunId, NOW(), :sha256, 'official_table', 1.0,
        :ecode_${idx}, :stype_${idx}, :rkind_${idx}, :rbasis_${idx}, 'official_table', :prep_${idx},
        NOW(), NOW()
      )`);

      params[`id_${idx}`] = cutoffId;
      params[`cid_${idx}`] = inst.collegeId;
      params[`pid_${idx}`] = programId;
      params[`pname_${idx}`] = r.program_raw;
      params[`exam_${idx}`] = examCode;
      params[`year_${idx}`] = r.year;
      params[`round_${idx}`] = r.round;
      params[`quota_${idx}`] = r.quota;
      params[`cat_${idx}`] = r.seat_type;
      params[`gpool_${idx}`] = r.gender_pool;
      params[`orank_${idx}`] = r.opening_rank;
      params[`crank_${idx}`] = r.closing_rank;
      params[`ecode_${idx}`] = examCode;
      params[`stype_${idx}`] = r.seat_type;
      params[`rkind_${idx}`] = r.rank_kind;
      params[`rbasis_${idx}`] = r.rank_basis;
      params[`prep_${idx}`] = r.is_preparatory;
    });

    if (valueClauses.length > 0) {
      await execStatement(
        sequelize,
        `INSERT INTO cf_cutoffs (
           id, college_id, program_id, program_name_raw, exam, counselling_body,
           year, round, quota, seat_category, gender_pool,
           opening_rank, closing_rank, source_id, verified_status,
           import_run_id, retrieved_at, doc_hash, method, confidence,
           exam_code, seat_type, rank_kind, rank_basis, cutoff_method, is_preparatory,
           created_at, updated_at
         ) VALUES
           ${valueClauses.join(',\n')}
         ON CONFLICT (
           college_id,
           COALESCE(program_id, '00000000-0000-0000-0000-000000000000'::uuid),
           COALESCE(exam_code, ''),
           COALESCE(year::text, ''),
           COALESCE(round, ''),
           COALESCE(quota, ''),
           COALESCE(seat_type, ''),
           COALESCE(gender_pool, '')
         )
         DO UPDATE SET
           opening_rank = EXCLUDED.opening_rank,
           closing_rank = EXCLUDED.closing_rank,
           rank_basis = EXCLUDED.rank_basis,
           is_preparatory = EXCLUDED.is_preparatory,
           doc_hash = EXCLUDED.doc_hash,
           retrieved_at = EXCLUDED.retrieved_at,
           updated_at = NOW();`,
        params,
      );
      inserted += valueClauses.length;
    }
  }

  // 10. Spot-check: 20 random rows
  console.log('\n🔎 20 Random Spot-Check Rows (for verification against official JoSAA portal):');
  const sampleIndices = new Set<number>();
  const sampleSize = Math.min(20, normalizedRows.length);
  while (sampleIndices.size < sampleSize) {
    sampleIndices.add(Math.floor(Math.random() * normalizedRows.length));
  }

  const spotCheckRows: JosaaNormalizedRow[] = [];
  let spotIdx = 1;
  for (const idx of sampleIndices) {
    const row = normalizedRows[idx];
    spotCheckRows.push(row);
    console.log(
      `  [#${spotIdx++}] ${row.year} R${row.round} | ${row.institute_name_raw} | ${row.program_raw.slice(0, 40)}... | ${row.quota} | ${row.seat_type} | ${row.gender_pool} | OR:${row.opening_rank} CR:${row.closing_rank} (${row.rank_kind}${row.is_preparatory ? ', PREP' : ''})`,
    );
  }

  // 11. Write validation report
  const validationReportPath = path.resolve(
    process.cwd(),
    `docs/college-finder/imports/josaa/validation/${year}-round${round}.json`,
  );
  fs.mkdirSync(path.dirname(validationReportPath), { recursive: true });

  const report = {
    year,
    round,
    import_run_id: importRunId,
    sha256,
    file_path: resolvedFilePath,
    rows_read: normalizedRows.length,
    rows_inserted: inserted,
    rows_updated: updated,
    unresolved_institutes: unresolvedInstitutes,
    unresolved_programs_count: unresolvedPrograms.length,
    spot_check_sample: spotCheckRows,
    completed_at: new Date().toISOString(),
  };

  fs.writeFileSync(validationReportPath, JSON.stringify(report, null, 2), 'utf8');
  console.log(`\n📄 Validation report written to: ${validationReportPath}`);

  // 12. Update import run in DB
  if (!isDryRun) {
    await execStatement(
      sequelize,
      `UPDATE cf_import_runs
       SET status = 'completed',
           rows_read = :rowsRead,
           inserted = :inserted,
           updated = :updated,
           finished_at = NOW(),
           updated_at = NOW()
       WHERE id = :importRunId;`,
      { importRunId, rowsRead: normalizedRows.length, inserted, updated },
    );
    await execStatement(
      sequelize,
      `UPDATE cf_import_raw_files
       SET parsed_at = NOW(), row_count = :count
       WHERE import_run_id = :importRunId;`,
      { importRunId, count: normalizedRows.length },
    );
  }

  console.log(`\n🎉 JoSAA Import completed successfully! (${inserted} inserted, ${updated} updated)\n`);

  return {
    importRunId,
    year,
    round,
    sha256,
    rowsRead: normalizedRows.length,
    inserted,
    updated,
    spotCheckRows,
  };
}

async function main(): Promise<void> {
  await assertAllowedDb('importJosaa');

  if (rollbackRunId) {
    await handleRollback(rollbackRunId);
    return;
  }

  if (!filePathArg) {
    console.error('❌ Error: --file <path> is required.');
    process.exit(1);
  }

  const year = yearArg ? parseInt(yearArg, 10) : 2026;
  const round = roundArg ? String(roundArg).replace(/^round\s*/i, '') : '1';

  await runImportJosaa({
    filePath: filePathArg,
    year,
    round,
    format: formatArg,
    isDryRun,
  });
}

if (require.main === module) {
  main().catch((err) => {
    console.error('\n❌ Fatal error in JoSAA import:', err);
    process.exit(1);
  });
}
