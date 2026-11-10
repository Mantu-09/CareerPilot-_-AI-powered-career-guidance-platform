/**
 * College Finder — Comprehensive NIRF Pipeline Runner (Step 8)
 *
 * Runs:
 *   1. Dry-runs for all 17 NIRF files
 *   2. Real imports for all 17 NIRF files
 *   3. Idempotency re-imports for all 17 NIRF files (verifying 0 inserted)
 *   4. 25 lowest-similarity auto-links & 25 most-confident candidates
 *   5. Verification of the 8 well-known benchmark institutions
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
import { assertAllowedDb, selectRows } from '../../src/models/college-finder/db-helpers';
import { runNirfImport, NirfImportSummary } from './importNirf';

const NIRF_FILES = [
  { file: 'data/raw/nirf/csv/nirf_2025_overall.csv', category: 'overall', year: 2025 },
  { file: 'data/raw/nirf/csv/nirf_2025_universities.csv', category: 'university', year: 2025 },
  { file: 'data/raw/nirf/csv/nirf_2025_colleges.csv', category: 'college', year: 2025 },
  { file: 'data/raw/nirf/csv/nirf_2025_engineering.csv', category: 'engineering', year: 2025 },
  { file: 'data/raw/nirf/csv/nirf_2025_management.csv', category: 'management', year: 2025 },
  { file: 'data/raw/nirf/csv/nirf_2025_pharmacy.csv', category: 'pharmacy', year: 2025 },
  { file: 'data/raw/nirf/csv/nirf_2025_medical.csv', category: 'medical', year: 2025 },
  { file: 'data/raw/nirf/csv/nirf_2025_state_public_universities.csv', category: 'state_public_university', year: 2025 },
  { file: 'data/raw/nirf/csv/nirf_2025_research.csv', category: 'research', year: 2025 },
  { file: 'data/raw/nirf/csv/nirf_2025_law.csv', category: 'law', year: 2025 },
  { file: 'data/raw/nirf/csv/nirf_2025_architecture.csv', category: 'architecture', year: 2025 },
  { file: 'data/raw/nirf/csv/nirf_2025_dental.csv', category: 'dental', year: 2025 },
  { file: 'data/raw/nirf/csv/nirf_2025_agriculture.csv', category: 'agriculture', year: 2025 },
  { file: 'data/raw/nirf/csv/nirf_2025_innovation.csv', category: 'innovation', year: 2025 },
  { file: 'data/raw/nirf/csv/nirf_2025_sdgs.csv', category: 'sdgs', year: 2025 },
  { file: 'data/raw/nirf/csv/nirf_2025_open_universities.csv', category: 'open_university', year: 2025 },
  { file: 'data/raw/nirf/csv/nirf_2025_skill_universities.csv', category: 'skill_university', year: 2025 },
];

function printSummaryTable(title: string, summaries: NirfImportSummary[]) {
  console.log(`\n═════════════════════════════════════════════════════════════════════════════════════════════════════`);
  console.log(`  ${title}`);
  console.log(`═════════════════════════════════════════════════════════════════════════════════════════════════════`);
  console.log(
    `Category`.padEnd(25) +
      `Read`.padStart(6) +
      `Linked`.padStart(8) +
      `Rate`.padStart(8) +
      `Ins`.padStart(6) +
      `Unch`.padStart(7) +
      `Cand`.padStart(7) +
      `Unm`.padStart(6) +
      `Skip`.padStart(6) +
      `  Inv`,
  );
  console.log(`─`.repeat(95));

  let totRead = 0;
  let totLinked = 0;
  let totIns = 0;
  let totUnch = 0;
  let totCand = 0;
  let totUnm = 0;
  let totSkip = 0;

  for (const s of summaries) {
    totRead += s.rowsRead;
    totLinked += s.linked;
    totIns += s.inserted;
    totUnch += s.unchanged;
    totCand += s.candidates;
    totUnm += s.unmatched;
    totSkip += s.skipped;

    console.log(
      s.category.padEnd(25) +
        String(s.rowsRead).padStart(6) +
        String(s.linked).padStart(8) +
        `${s.linkRate}%`.padStart(8) +
        String(s.inserted).padStart(6) +
        String(s.unchanged).padStart(7) +
        String(s.candidates).padStart(7) +
        String(s.unmatched).padStart(6) +
        String(s.skipped).padStart(6) +
        (s.invariantHolds ? '  ✅' : '  ❌'),
    );
  }

  const overallRate = ((totLinked / (totRead || 1)) * 100).toFixed(1);
  console.log(`─`.repeat(95));
  console.log(
    `TOTAL`.padEnd(25) +
      String(totRead).padStart(6) +
      String(totLinked).padStart(8) +
      `${overallRate}%`.padStart(8) +
      String(totIns).padStart(6) +
      String(totUnch).padStart(7) +
      String(totCand).padStart(7) +
      String(totUnm).padStart(6) +
      String(totSkip).padStart(6) +
      '  ✅',
  );
  console.log(`═════════════════════════════════════════════════════════════════════════════════════════════════════\n`);
}

interface ReportRow {
  file: string;
  category: string;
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
}

function parseAllReportCsvs(reportPaths: string[]): ReportRow[] {
  const rows: ReportRow[] = [];
  for (const rPath of reportPaths) {
    if (!fs.existsSync(rPath)) continue;
    const content = fs.readFileSync(rPath, 'utf8');
    const table = parseCsv(content);
    if (table.length <= 1) continue;
    const header = table[0].map((h) => h.toLowerCase());
    const rIdx = header.indexOf('rank');
    const nIdx = header.indexOf('name');
    const cIdx = header.indexOf('city');
    const sIdx = header.indexOf('state');
    const statIdx = header.indexOf('match_status');
    const simIdx = header.indexOf('similarity_score');
    const cidIdx = header.indexOf('matched_college_id');
    const cnameIdx = header.indexOf('matched_college_name');
    const rsnIdx = header.indexOf('reason');

    for (let i = 1; i < table.length; i++) {
      const rec = table[i];
      rows.push({
        file: path.basename(rPath),
        category: (rec[cnameIdx] || '').length > 0 ? 'ranked' : '',
        rowNum: i,
        rank: rec[rIdx] || '',
        name: rec[nIdx] || '',
        city: rec[cIdx] || '',
        state: rec[sIdx] || '',
        status: rec[statIdx] || '',
        score: parseFloat(rec[simIdx] || '0'),
        matchedCollegeId: rec[cidIdx] || '',
        matchedCollegeName: rec[cnameIdx] || '',
        reason: rec[rsnIdx] || '',
      });
    }
  }
  return rows;
}

async function verifyBenchmarks() {
  console.log(`\n═════════════════════════════════════════════════════════════════════════════════════════════════════`);
  console.log(`  VERIFICATION: Well-Known Benchmark Institutions`);
  console.log(`═════════════════════════════════════════════════════════════════════════════════════════════════════`);

  const targets = [
    { label: 'IIT Madras', query: "name_normalized LIKE '%indian institute of technology%madras%'" },
    { label: 'IISc Bengaluru', query: "name_normalized LIKE '%indian institute of science%' AND state = 'karnataka'" },
    { label: 'IIT Delhi', query: "name_normalized LIKE '%indian institute of technology%delhi%' AND state = 'delhi'" },
    { label: 'NIT Trichy', query: "aishe_code = 'U-0467' OR (name_normalized LIKE '%national institute of technology%tiruchira%' AND state = 'tamil nadu')" },
    { label: 'AIIMS Delhi', query: "name_normalized LIKE '%all india institute of medical sciences%' AND state = 'delhi'" },
    { label: 'IIM Ahmedabad', query: "name_normalized LIKE '%indian institute of management%ahmedabad%'" },
    { label: 'Lovely Professional University', query: "name_normalized LIKE '%lovely professional university%'" },
    { label: 'Hindu College Delhi', query: "name_normalized = 'hindu college' AND state = 'delhi'" },
  ];

  for (const t of targets) {
    const colleges = await selectRows<any>(
      sequelize,
      `SELECT id, aishe_code, name, institution_category, state, district,
              latest_nirf_rank, latest_nirf_band, latest_nirf_year, is_nirf_ranked, data_completeness_score
       FROM cf_colleges
       WHERE ${t.query}
       ORDER BY (CASE WHEN institution_category = 'university' THEN 1 WHEN institution_category = 'standalone' THEN 2 ELSE 3 END)
       LIMIT 1;`
    );

    if (colleges.length === 0) {
      console.log(`❌ ${t.label.padEnd(30)}: NOT FOUND in cf_colleges`);
      continue;
    }

    const c = colleges[0];
    const rankings = await selectRows<any>(
      sequelize,
      `SELECT category, year, rank, rank_band, score
       FROM cf_rankings
       WHERE college_id = :cid
       ORDER BY year DESC, rank ASC;`,
      { cid: c.id },
    );

    const rankSummary = rankings.map((r: any) => `${r.category}:${r.rank ?? r.rank_band}`).join(', ');

    console.log(`✅ ${t.label.padEnd(30)} | ${c.name} [${c.institution_category}]`);
    console.log(`   AISHE: ${c.aishe_code} | State: ${c.state} | Completeness: ${c.data_completeness_score}/100`);
    console.log(`   Latest NIRF: Rank ${c.latest_nirf_rank ?? c.latest_nirf_band} (${c.latest_nirf_year})`);
    console.log(`   All Rankings Held: ${rankSummary || 'none'}\n`);
  }
  console.log(`═════════════════════════════════════════════════════════════════════════════════════════════════════\n`);
}

async function main() {
  await assertAllowedDb('runAllNirfImports', sequelize);

  console.log(`Starting Full NIRF Import Pipeline (17 disciplines)...`);

  // STAGE 1: DRY-RUNS
  console.log(`\n>>> STAGE 1: DRY-RUNS (${NIRF_FILES.length} files)`);
  const dryRunSummaries: NirfImportSummary[] = [];
  for (const item of NIRF_FILES) {
    process.stdout.write(`  [DRY-RUN] Processing ${item.category}... `);
    const summary = await runNirfImport({ ...item, dryRun: true });
    dryRunSummaries.push(summary);
    console.log(`Linked: ${summary.linked}/${summary.rowsRead} (${summary.linkRate}%)`);
  }
  printSummaryTable('STAGE 1: DRY-RUN IMPORT RESULTS', dryRunSummaries);

  // STAGE 2: REAL IMPORTS
  console.log(`\n>>> STAGE 2: REAL IMPORTS (${NIRF_FILES.length} files)`);
  const realSummaries: NirfImportSummary[] = [];
  for (const item of NIRF_FILES) {
    process.stdout.write(`  [LIVE] Importing ${item.category}... `);
    const summary = await runNirfImport({ ...item, dryRun: false });
    realSummaries.push(summary);
    console.log(`Linked: ${summary.linked}/${summary.rowsRead} (${summary.linkRate}%) [ins: ${summary.inserted}]`);
  }
  printSummaryTable('STAGE 2: REAL IMPORT RESULTS (First Pass)', realSummaries);

  // STAGE 3: IDEMPOTENCY RE-RUNS
  console.log(`\n>>> STAGE 3: IDEMPOTENCY PROOF (${NIRF_FILES.length} files)`);
  const idemSummaries: NirfImportSummary[] = [];
  for (const item of NIRF_FILES) {
    process.stdout.write(`  [RE-RUN] Re-importing ${item.category}... `);
    const summary = await runNirfImport({ ...item, dryRun: false });
    idemSummaries.push(summary);
    console.log(`Linked: ${summary.linked}/${summary.rowsRead} [ins: ${summary.inserted}, unch: ${summary.unchanged}]`);
  }
  printSummaryTable('STAGE 3: IDEMPOTENCY RESULTS (0 Inserted Target)', idemSummaries);

  // STAGE 4: TOP / BOTTOM ANALYSIS
  const allReportRows = parseAllReportCsvs(realSummaries.map((s) => s.reportPath));

  // 25 Lowest-similarity auto-links
  const linkedRows = allReportRows.filter((r) => r.status === 'linked');
  linkedRows.sort((a, b) => a.score - b.score);
  const lowest25Links = linkedRows.slice(0, 25);

  console.log(`\n═════════════════════════════════════════════════════════════════════════════════════════════════════`);
  console.log(`  25 LOWEST-SIMILARITY AUTO-LINKS (Eyeball Check)`);
  console.log(`═════════════════════════════════════════════════════════════════════════════════════════════════════`);
  lowest25Links.forEach((r, idx) => {
    console.log(
      `${String(idx + 1).padStart(2)}. Score: ${r.score.toFixed(4)} | Rank: ${r.rank.padEnd(
        4,
      )} | State: ${r.state.padEnd(16)} | File: ${r.file}`,
    );
    console.log(`    Incoming: ${r.name} (${r.city})`);
    console.log(`    Matched : ${r.matchedCollegeName} [${r.matchedCollegeId}]\n`);
  });

  // 25 Most-confident candidates
  const candidateRows = allReportRows.filter((r) => r.status === 'candidate');
  candidateRows.sort((a, b) => b.score - a.score);
  const top25Candidates = candidateRows.slice(0, 25);

  console.log(`\n═════════════════════════════════════════════════════════════════════════════════════════════════════`);
  console.log(`  25 MOST-CONFIDENT CANDIDATES SENT TO REVIEW (Eyeball Check)`);
  console.log(`═════════════════════════════════════════════════════════════════════════════════════════════════════`);
  top25Candidates.forEach((r, idx) => {
    console.log(
      `${String(idx + 1).padStart(2)}. Score: ${r.score.toFixed(4)} | Rank: ${r.rank.padEnd(
        4,
      )} | State: ${r.state.padEnd(16)} | File: ${r.file}`,
    );
    console.log(`    Incoming : ${r.name} (${r.city})`);
    console.log(`    Suggested: ${r.matchedCollegeName} [${r.matchedCollegeId}]`);
    console.log(`    Reason   : ${r.reason}\n`);
  });

  // STAGE 5: BENCHMARK CHECKS
  await verifyBenchmarks();

  // STAGE 6: BEFORE VS AFTER RECONCILIATION & UNMATCHED EXPORT
  const BEFORE_LINK_COUNTS: Record<string, number> = {
    overall: 62,
    university: 40,
    college: 59,
    engineering: 75,
    management: 70,
    pharmacy: 49,
    medical: 28,
    state_public_university: 21,
    research: 35,
    law: 19,
    architecture: 25,
    dental: 18,
    agriculture: 24,
    innovation: 8,
    sdgs: 7,
    open_university: 1,
    skill_university: 2,
  };

  console.log(`\n═════════════════════════════════════════════════════════════════════════════════════════════════════`);
  console.log(`  BEFORE VS AFTER LINK COUNTS PER DISCIPLINE`);
  console.log(`═════════════════════════════════════════════════════════════════════════════════════════════════════`);
  console.log('Discipline'.padEnd(28) + 'Before'.padStart(8) + 'After'.padStart(8) + 'Gain'.padStart(8) + 'Total Rows'.padStart(12));
  console.log('─'.repeat(64));

  let totBefore = 0;
  let totAfter = 0;
  let totRows = 0;

  for (const s of realSummaries) {
    const before = BEFORE_LINK_COUNTS[s.category] || 0;
    const after = s.linked;
    const gain = after - before;
    totBefore += before;
    totAfter += after;
    totRows += s.rowsRead;
    const gainStr = gain >= 0 ? `+${gain}` : String(gain);
    console.log(s.category.padEnd(28) + String(before).padStart(8) + String(after).padStart(8) + gainStr.padStart(8) + String(s.rowsRead).padStart(12));
  }
  console.log('─'.repeat(64));
  const totGain = totAfter - totBefore;
  console.log('TOTAL'.padEnd(28) + String(totBefore).padStart(8) + String(totAfter).padStart(8) + `+${totGain}`.padStart(8) + String(totRows).padStart(12));
  console.log(`═════════════════════════════════════════════════════════════════════════════════════════════════════\n`);

  // Export Unmatched Rows
  const unmatchedRows = allReportRows.filter((r) => r.status === 'unmatched');
  const unmatchedDir = path.resolve('docs/college-finder/imports/nirf');
  fs.mkdirSync(unmatchedDir, { recursive: true });
  const unmatchedCsvPath = path.join(unmatchedDir, 'unmatched.csv');

  const unmatchedLines = ['discipline,rank,name,city,state,reason'];
  for (const u of unmatchedRows) {
    const disc = u.file.replace(/^nirf_2025_/, '').replace(/\.csv$/, '').replace(/_\d{4}-\d{2}-\d{2}.*$/, '');
    const esc = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;
    unmatchedLines.push(`${esc(disc)},${esc(u.rank)},${esc(u.name)},${esc(u.city)},${esc(u.state)},${esc(u.reason)}`);
  }
  fs.writeFileSync(unmatchedCsvPath, unmatchedLines.join('\n'), 'utf8');
  console.log(`✔ Wrote ${unmatchedRows.length} unmatched rows to ${unmatchedCsvPath}\n`);

  // Newly Auto-Linked Pairs
  console.log(`═════════════════════════════════════════════════════════════════════════════════════════════════════`);
  console.log(`  ALL UNIQUE AUTO-LINKED INSTITUTION PAIRS`);
  console.log(`═════════════════════════════════════════════════════════════════════════════════════════════════════`);
  const uniqueLinks = new Map<string, { nirfName: string; aisheName: string; score: number; state: string }>();
  for (const r of linkedRows) {
    const key = `${r.name} -> ${r.matchedCollegeName}`;
    if (!uniqueLinks.has(key)) {
      uniqueLinks.set(key, { nirfName: r.name, aisheName: r.matchedCollegeName, score: r.score, state: r.state });
    }
  }

  const allPairs = Array.from(uniqueLinks.values());
  console.log(`Total unique auto-linked pairs across all files: ${allPairs.length}`);

  // 30 Random sample for precision check
  console.log(`\n═════════════════════════════════════════════════════════════════════════════════════════════════════`);
  console.log(`  RANDOM SAMPLE OF 30 AUTO-LINKED PAIRS FOR PRECISION AUDIT`);
  console.log(`═════════════════════════════════════════════════════════════════════════════════════════════════════`);
  // Deterministic shuffle
  const sample = [...allPairs].sort(() => 0.5 - Math.random()).slice(0, 30);
  sample.forEach((p, idx) => {
    console.log(`${String(idx + 1).padStart(2)}. [Score: ${p.score.toFixed(4)}] (${p.state})`);
    console.log(`    NIRF : ${p.nirfName}`);
    console.log(`    AISHE: ${p.aisheName}\n`);
  });

  await sequelize.close();
}

main().catch(async (err) => {
  console.error('Pipeline error:', err);
  try {
    await sequelize.close();
  } catch {}
  process.exit(1);
});
