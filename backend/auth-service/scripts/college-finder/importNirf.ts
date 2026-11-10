/**
 * College Finder — Standalone Idempotent NIRF Importer
 *
 * Usage:
 *   npx tsx backend/auth-service/scripts/college-finder/importNirf.ts \
 *     --file data/raw/nirf/csv/nirf_2025_overall.csv \
 *     --year 2025 \
 *     --category overall \
 *     [--dry-run]
 */

process.env.CF_DB_BOOTSTRAP = 'true';

import fs from 'fs';
import path from 'path';
// Dependency-free CSV parser
function parseCsv(text: string): string[][] {
  const lines: string[][] = [];
  let row: string[] = [];
  let curr = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (char === '"' && next === '"') {
        curr += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        curr += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        row.push(curr.trim());
        curr = '';
      } else if (char === '\n' || (char === '\r' && next === '\n')) {
        row.push(curr.trim());
        if (row.some((c) => c.length > 0)) lines.push(row);
        row = [];
        curr = '';
        if (char === '\r') i++;
      } else {
        curr += char;
      }
    }
  }
  if (curr || row.length > 0) {
    row.push(curr.trim());
    if (row.some((c) => c.length > 0)) lines.push(row);
  }
  return lines;
}
import { sequelize } from '../../src/config/database';
import { assertAllowedDb, execStatement, toPostgresArray, withRetry } from '../../src/models/college-finder/db-helpers';
import { matchNirfInstitution } from '../../src/models/college-finder/nirfMatcher';
import { recomputeCompleteness } from '../../src/models/college-finder/recomputeCompleteness';
import { CfSource } from '../../src/models/college-finder/CfSource.model';
import { CfImportRun } from '../../src/models/college-finder/CfImportRun.model';
import { CfRanking } from '../../src/models/college-finder/CfRanking.model';
import { CfMatchCandidate } from '../../src/models/college-finder/CfMatchCandidate.model';
import { CfPlacement } from '../../src/models/college-finder/CfPlacement.model';

export interface NirfImportOptions {
  file: string;
  year: number;
  category: string;
  dryRun: boolean;
}

export interface NirfImportSummary {
  file: string;
  category: string;
  year: number;
  dryRun: boolean;
  rowsRead: number;
  linked: number;
  inserted: number;
  unchanged: number;
  candidates: number;
  unmatched: number;
  skipped: number;
  linkRate: string;
  invariantHolds: boolean;
  reportPath: string;
}

export interface NirfColumnMap {
  name: string[];
  rank: string[];
  city: string[];
  state: string[];
  score?: string[];
  rankBand?: string[];
  medianPackage?: string[];
  studentsPlaced?: string[];
  studentsGraduated?: string[];
}

function loadColumnMap(): NirfColumnMap {
  const configPath = path.resolve('config/nirf-column-map.json');
  if (fs.existsSync(configPath)) {
    return JSON.parse(fs.readFileSync(configPath, 'utf8'));
  }
  return {
    name: ['name', 'institute name', 'institution'],
    rank: ['rank', 'overall rank'],
    city: ['city', 'town'],
    state: ['state', 'state/ut'],
    score: ['score', 'total score'],
    rankBand: ['rank band', 'band'],
  };
}

function findHeaderIndex(rows: string[][], colMap: NirfColumnMap): {
  headerRowIndex: number;
  colIndices: {
    name: number;
    rank: number;
    city: number;
    state: number;
    score: number;
    rankBand: number;
    medianPackage: number;
    studentsPlaced: number;
    studentsGraduated: number;
  };
} {
  for (let r = 0; r < Math.min(15, rows.length); r++) {
    const row = rows[r].map((c) => (c || '').toLowerCase().trim());
    let nameIdx = -1;
    let rankIdx = -1;
    let cityIdx = -1;
    let stateIdx = -1;
    let scoreIdx = -1;
    let bandIdx = -1;
    let medIdx = -1;
    let placedIdx = -1;
    let gradIdx = -1;

    for (let c = 0; c < row.length; c++) {
      const val = row[c];
      if (nameIdx === -1 && colMap.name.some((pat) => val === pat || val.includes(pat))) nameIdx = c;
      if (rankIdx === -1 && colMap.rank.some((pat) => val === pat || val.includes(pat))) rankIdx = c;
      if (cityIdx === -1 && colMap.city.some((pat) => val === pat || val.includes(pat))) cityIdx = c;
      if (stateIdx === -1 && colMap.state.some((pat) => val === pat || val.includes(pat))) stateIdx = c;
      if (scoreIdx === -1 && colMap.score?.some((pat) => val === pat || val.includes(pat))) scoreIdx = c;
      if (bandIdx === -1 && colMap.rankBand?.some((pat) => val === pat || val.includes(pat))) bandIdx = c;
      if (medIdx === -1 && colMap.medianPackage?.some((pat) => val === pat || val.includes(pat))) medIdx = c;
      if (placedIdx === -1 && colMap.studentsPlaced?.some((pat) => val === pat || val.includes(pat))) placedIdx = c;
      if (gradIdx === -1 && colMap.studentsGraduated?.some((pat) => val === pat || val.includes(pat))) gradIdx = c;
    }

    if (nameIdx !== -1 && (rankIdx !== -1 || bandIdx !== -1)) {
      return {
        headerRowIndex: r,
        colIndices: {
          name: nameIdx,
          rank: rankIdx,
          city: cityIdx,
          state: stateIdx,
          score: scoreIdx,
          rankBand: bandIdx,
          medianPackage: medIdx,
          studentsPlaced: placedIdx,
          studentsGraduated: gradIdx,
        },
      };
    }
  }

  throw new Error('Could not identify NIRF header row within the first 15 rows.');
}

async function updateCollegeLatestNirf(collegeIds: string[]) {
  if (collegeIds.length === 0) return;

  const sql = `
    WITH ranked_summary AS (
      SELECT
        college_id,
        year,
        MIN(rank) as best_rank,
        (ARRAY_AGG(rank_band) FILTER (WHERE rank_band IS NOT NULL))[1] as best_band,
        ROW_NUMBER() OVER (PARTITION BY college_id ORDER BY year DESC, MIN(rank) ASC NULLS LAST) as rn
      FROM cf_rankings
      WHERE college_id = ANY(:ids::uuid[]) AND ranking_body = 'NIRF'
      GROUP BY college_id, year
    )
    UPDATE cf_colleges c
    SET
      latest_nirf_year = r.year,
      latest_nirf_rank = r.best_rank,
      latest_nirf_band = r.best_band,
      is_nirf_ranked = true
    FROM ranked_summary r
    WHERE c.id = r.college_id AND r.rn = 1;
  `;

  await execStatement(sequelize, sql, { ids: toPostgresArray(collegeIds) });
}

export async function runNirfImport(options: NirfImportOptions): Promise<NirfImportSummary> {
  const { file, year, category, dryRun } = options;

  if (!fs.existsSync(file)) {
    throw new Error(`File not found: ${file}`);
  }

  const rawCsv = fs.readFileSync(file, 'utf8');
  const allRows: string[][] = parseCsv(rawCsv);

  const colMap = loadColumnMap();
  const { headerRowIndex, colIndices } = findHeaderIndex(allRows, colMap);
  const dataRows = allRows.slice(headerRowIndex + 1);

  let sourceRecord: any = null;
  let importRunRecord: any = null;

  if (!dryRun) {
    sourceRecord = await withRetry(() => CfSource.findOne({
      where: { authorityRole: 'ranking' },
    }));
    if (!sourceRecord) {
      sourceRecord = await withRetry(() => CfSource.findOne({
        where: { sourceName: 'NIRF Rankings — National Institutional Ranking Framework' },
      }));
    }
    if (!sourceRecord) {
      throw new Error('Canonical NIRF source not found in cf_sources. Ensure seedSources has been run.');
    }

    importRunRecord = await withRetry(() => CfImportRun.create({
      sourceType: 'nirf',
      fileName: path.basename(file),
      status: 'running',
      dryRun: false,
      rowsRead: 0,
      inserted: 0,
      updated: 0,
      skipped: 0,
      unchanged: 0,
      startedAt: new Date(),
    }));
  }

  let linkedCount = 0;
  let insertedRankings = 0;
  let unchangedRankings = 0;
  let candidatesCount = 0;
  let unmatchedCount = 0;
  let skippedCount = 0;
  const affectedCollegeIds = new Set<string>();

  const reportRecords: Array<{
    rowNum: number;
    rank: string;
    name: string;
    city: string;
    state: string;
    status: string;
    score: number;
    matchedCollegeId: string;
    matchedCollegeName: string;
    reason: string;
  }> = [];

  for (let i = 0; i < dataRows.length; i++) {
    const row = dataRows[i];
    const rowNum = headerRowIndex + 2 + i;

    const rawName = colIndices.name !== -1 ? row[colIndices.name] : '';
    const rawRank = colIndices.rank !== -1 ? row[colIndices.rank] : '';
    const rawCity = colIndices.city !== -1 ? row[colIndices.city] : '';
    const rawState = colIndices.state !== -1 ? row[colIndices.state] : '';
    const rawScore = colIndices.score !== -1 ? row[colIndices.score] : '';
    const rawBand = colIndices.rankBand !== -1 ? row[colIndices.rankBand] : '';

    if (!rawName || (!rawRank && !rawBand)) {
      skippedCount++;
      continue;
    }

    let parsedRank: number | null = null;
    let parsedBand: string | null = rawBand ? rawBand.trim() : null;
    const numRank = parseInt(rawRank, 10);
    if (!isNaN(numRank)) {
      parsedRank = numRank;
    } else if (rawRank && rawRank.includes('-')) {
      parsedBand = rawRank.trim();
    }

    const parsedScore = rawScore ? parseFloat(rawScore) : null;

    // Run Matcher
    const matchRes = await matchNirfInstitution(sequelize, {
      name: rawName,
      state: rawState,
      city: rawCity,
      category,
    });

    const rep = {
      rowNum,
      rank: rawRank || parsedBand || '',
      name: rawName,
      city: rawCity,
      state: rawState,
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
        // Upsert cf_rankings
        const [, created] = await withRetry(() => CfRanking.upsert({
          collegeId: matchRes.collegeId,
          rankingBody: 'NIRF',
          year,
          category,
          rank: parsedRank,
          rankBand: parsedBand,
          score: !isNaN(parsedScore as number) ? parsedScore : null,
          sourceId: sourceRecord.id,
          sourceRef: `discipline=${category};file=${path.basename(file)}`,
          method: 'official_table',
          confidence: 1.0,
          verifiedStatus: 'official_source',
        }));

        if (created) insertedRankings++;
        else unchangedRankings++;

        // Placements check (if present in file)
        if (colIndices.medianPackage !== -1 && row[colIndices.medianPackage]) {
          const medPkg = parseInt(row[colIndices.medianPackage].replace(/[^0-9]/g, ''), 10);
          const placed = colIndices.studentsPlaced !== -1 ? parseInt(row[colIndices.studentsPlaced], 10) : null;
          const grad = colIndices.studentsGraduated !== -1 ? parseInt(row[colIndices.studentsGraduated], 10) : null;

          if (!isNaN(medPkg) && medPkg > 0) {
            await CfPlacement.create({
              collegeId: matchRes.collegeId,
              academicYear: `${year - 1}-${year}`,
              medianPackageInr: medPkg,
              studentsPlaced: !isNaN(placed as number) ? placed : null,
              studentsGraduated: !isNaN(grad as number) ? grad : null,
              sourceId: sourceRecord.id,
              sourceRef: `discipline=${category};file=${path.basename(file)}`,
              method: 'official_table',
              confidence: 1.0,
              verifiedStatus: 'official_source',
            });
          }
        }
      }
    } else if (matchRes.status === 'candidate') {
      candidatesCount++;
      if (!dryRun) {
        const currentDiscipline = {
          file: path.basename(file),
          year,
          category,
          rank: rawRank,
          score: rawScore,
        };

        const existingCandidate = await withRetry(() => CfMatchCandidate.findOne({
          where: {
            incomingName: rawName,
            incomingSource: 'NIRF',
            incomingState: rawState,
          },
        }));

        if (existingCandidate) {
          const oldPayload: any = existingCandidate.incomingPayload || {};
          const disciplines: any[] = Array.isArray(oldPayload.disciplines)
            ? [...oldPayload.disciplines]
            : oldPayload.category ? [{
                file: oldPayload.file,
                year: oldPayload.year,
                category: oldPayload.category,
                rank: oldPayload.rank,
                score: oldPayload.score,
              }] : [];

          if (!disciplines.some((d: any) => d.year === year && d.category === category)) {
            disciplines.push(currentDiscipline);
          }

          const mergedPayload = {
            ...oldPayload,
            ...currentDiscipline,
            disciplines,
            candidates: matchRes.candidates,
          };

          await existingCandidate.update({
            incomingDistrict: rawCity || existingCandidate.incomingDistrict,
            incomingPayload: mergedPayload,
            suggestedCollegeId: matchRes.collegeId || existingCandidate.suggestedCollegeId,
            similarity: Math.max(matchRes.score, existingCandidate.similarity || 0),
          });
        } else {
          const initialPayload = {
            ...currentDiscipline,
            disciplines: [currentDiscipline],
            candidates: matchRes.candidates,
          };

          await CfMatchCandidate.create({
            incomingName: rawName,
            incomingState: rawState,
            incomingDistrict: rawCity,
            incomingSource: 'NIRF',
            incomingPayload: initialPayload,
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

  // Update latest_nirf_* on affected colleges and recompute completeness
  if (!dryRun && affectedCollegeIds.size > 0) {
    const ids = Array.from(affectedCollegeIds);
    await updateCollegeLatestNirf(ids);
    await recomputeCompleteness(sequelize, ids);
  }

  const rowsRead = dataRows.length;
  const invariantHolds = rowsRead === linkedCount + candidatesCount + unmatchedCount + skippedCount;

  // Write Report CSV
  const reportsDir = path.resolve('data/reports');
  fs.mkdirSync(reportsDir, { recursive: true });
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const baseName = path.basename(file, path.extname(file));
  const reportPath = path.join(reportsDir, `${baseName}_${timestamp}.csv`);

  const csvOutputLines = [
    'row_num,rank,name,city,state,match_status,similarity_score,matched_college_id,matched_college_name,reason',
  ];
  for (const r of reportRecords) {
    const esc = (s: string) => `"${(s || '').replace(/"/g, '""')}"`;
    csvOutputLines.push(
      `${r.rowNum},${esc(r.rank)},${esc(r.name)},${esc(r.city)},${esc(r.state)},${r.status},${r.score.toFixed(
        4,
      )},${r.matchedCollegeId},${esc(r.matchedCollegeName)},${esc(r.reason)}`,
    );
  }
  fs.writeFileSync(reportPath, csvOutputLines.join('\n'), 'utf8');

  // Update CfImportRun record
  if (!dryRun && importRunRecord) {
    await importRunRecord.update({
      finishedAt: new Date(),
      status: 'completed',
      rowsRead,
      inserted: insertedRankings,
      updated: 0,
      unchanged: unchangedRankings,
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
    category,
    year,
    dryRun,
    rowsRead,
    linked: linkedCount,
    inserted: insertedRankings,
    unchanged: unchangedRankings,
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
  let year = 2025;
  let category = 'overall';
  let dryRun = false;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--file' && args[i + 1]) file = args[++i];
    else if (args[i] === '--year' && args[i + 1]) year = parseInt(args[++i], 10);
    else if (args[i] === '--category' && args[i + 1]) category = args[++i].toLowerCase();
    else if (args[i] === '--dry-run') dryRun = true;
  }

  if (!file) {
    console.error('Error: --file argument is required.');
    process.exit(1);
  }

  (async () => {
    await assertAllowedDb('importNirf', sequelize);
    const summary = await runNirfImport({ file, year, category, dryRun });
    console.log(`\n══════════════════════════════════════════════════════════════════════`);
    console.log(`NIRF Import Summary (${summary.category}):`);
    console.log(`  File       : ${summary.file}`);
    console.log(`  Rows read  : ${summary.rowsRead}`);
    console.log(`  Auto-linked: ${summary.linked} (${summary.linkRate}%) [ins: ${summary.inserted}, unch: ${summary.unchanged}]`);
    console.log(`  Candidates : ${summary.candidates}`);
    console.log(`  Unmatched  : ${summary.unmatched}`);
    console.log(`  Skipped    : ${summary.skipped}`);
    console.log(`  Invariant  : rows_read = linked + candidates + unmatched + skipped -> ${summary.invariantHolds ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`  Report CSV : ${summary.reportPath}`);
    console.log(`══════════════════════════════════════════════════════════════════════\n`);
    await sequelize.close();
  })().catch(async (err) => {
    console.error('Fatal error in importNirf CLI:', err);
    try { await sequelize.close(); } catch {}
    process.exit(1);
  });
}
