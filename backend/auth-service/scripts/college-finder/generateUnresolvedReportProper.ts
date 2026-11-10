import fs from 'fs';
import path from 'path';
import { sequelize } from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';
import { parseJosaaHtml } from '../../src/services/college-finder/josaaParser';
import { normalizeInstituteName } from '../../src/services/college-finder/josaaInstituteResolver';

async function reportUnresolvedForYear(year: number, rawFilePath: string) {
  const content = fs.readFileSync(rawFilePath, 'utf8');
  const rows = parseJosaaHtml(content, { defaultYear: year, defaultRound: '1' });
  
  const instCounts = new Map<string, number>();
  for (const r of rows) {
    instCounts.set(r.institute_name_raw, (instCounts.get(r.institute_name_raw) || 0) + 1);
  }
  const totalInstitutes = instCounts.size;

  const [codes]: any = await sequelize.query(`
    SELECT code, name_in_source, college_id FROM cf_institute_codes WHERE scheme = 'JOSAA';
  `);
  const resolvedCodeSet = new Set(codes.map((c: any) => c.code.toLowerCase().trim()));
  const resolvedNameSet = new Set(codes.map((c: any) => c.name_in_source.toLowerCase().trim()));

  const unresolved: any[] = [];
  for (const [rawName, count] of instCounts.entries()) {
    const norm = normalizeInstituteName(rawName);
    const lowerRaw = rawName.toLowerCase().trim();
    if (resolvedCodeSet.has(norm) || resolvedNameSet.has(lowerRaw)) {
      continue;
    }

    // Find best candidate in cf_colleges
    const [cands]: any = await sequelize.query(`
      SELECT id, aishe_code, name, state, similarity(name_normalized, :norm) as sim
      FROM cf_colleges
      WHERE name_normalized % :norm OR similarity(name_normalized, :norm) >= 0.30
      ORDER BY sim DESC
      LIMIT 1;
    `, { replacements: { norm } });

    unresolved.push({
      year,
      rawName,
      rowCount: count,
      bestCandidate: cands.length > 0 ? `${cands[0].name} (${cands[0].aishe_code})` : 'None',
      bestCandidateState: cands.length > 0 ? cands[0].state : '-',
      score: cands.length > 0 ? Number(cands[0].sim).toFixed(3) : '0.000',
    });
  }

  // Sort descending by row count
  unresolved.sort((a, b) => b.rowCount - a.rowCount);

  return { totalInstitutes, unresolved, totalRows: rows.length };
}

async function main() {
  await assertAllowedDb('generateUnresolvedReportProper');

  const file2026 = path.resolve('docs/college-finder/imports/josaa/raw/2026/josaa_2026_round_1.html');
  const file2025 = path.resolve('docs/college-finder/imports/josaa/raw/2025/josaa_2025_round_1.html');

  const rep2026 = await reportUnresolvedForYear(2026, file2026);
  const rep2025 = await reportUnresolvedForYear(2025, file2025);

  console.log(`\n══════════════════════════════════════════════════════════════════════`);
  console.log(`🏛️ JoSAA 2026 Unresolved Institutes (Total in file: ${rep2026.totalInstitutes}, Total Rows: ${rep2026.totalRows}, Unresolved: ${rep2026.unresolved.length})`);
  console.log(`══════════════════════════════════════════════════════════════════════`);
  console.table(
    rep2026.unresolved.map((u) => ({
      'JoSAA Institute Name': u.rawName.slice(0, 45),
      'Rows in R1': u.rowCount,
      'Best AISHE Candidate': u.bestCandidate.slice(0, 40),
      State: u.bestCandidateState,
      Score: u.score,
    }))
  );

  console.log(`\n══════════════════════════════════════════════════════════════════════`);
  console.log(`🏛️ JoSAA 2025 Unresolved Institutes (Total in file: ${rep2025.totalInstitutes}, Total Rows: ${rep2025.totalRows}, Unresolved: ${rep2025.unresolved.length})`);
  console.log(`══════════════════════════════════════════════════════════════════════`);
  console.table(
    rep2025.unresolved.map((u) => ({
      'JoSAA Institute Name': u.rawName.slice(0, 45),
      'Rows in R1': u.rowCount,
      'Best AISHE Candidate': u.bestCandidate.slice(0, 40),
      State: u.bestCandidateState,
      Score: u.score,
    }))
  );

  await sequelize.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
