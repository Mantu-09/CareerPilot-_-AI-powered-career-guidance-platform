import fs from 'fs';
import path from 'path';
import { sequelize } from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';
import { normalizeInstituteName } from '../../src/services/college-finder/josaaInstituteResolver';

function cleanHtml(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .trim();
}

function getInstitutesWithCounts(filePath: string): Map<string, number> {
  const content = fs.readFileSync(filePath, 'utf8');
  const matches = [...content.matchAll(/<tr[^>]*>[\s\S]*?<td[^>]*>(.*?)<\/td>/gi)]
    .map((m) => cleanHtml(m[1]))
    .filter((name) => name && name.length > 3 && !name.includes('Institute'));
  const counts = new Map<string, number>();
  for (const inst of matches) {
    counts.set(inst, (counts.get(inst) || 0) + 1);
  }
  return counts;
}

async function reportUnresolvedForYear(year: number, rawFilePath: string) {
  const instCounts = getInstitutesWithCounts(rawFilePath);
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
      WHERE name_normalized % :norm OR similarity(name_normalized, :norm) >= 0.35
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

  return { totalInstitutes, unresolved };
}

async function main() {
  await assertAllowedDb('generateUnresolvedReport');

  const file2026 = path.resolve('docs/college-finder/imports/josaa/raw/2026/josaa_2026_round_1.html');
  const file2025 = path.resolve('docs/college-finder/imports/josaa/raw/2025/josaa_2025_round_1.html');

  const rep2026 = await reportUnresolvedForYear(2026, file2026);
  const rep2025 = await reportUnresolvedForYear(2025, file2025);

  console.log(`\n══════════════════════════════════════════════════════════════════════`);
  console.log(`🏛️ JoSAA 2026 Unresolved Institutes (Total in file: ${rep2026.totalInstitutes}, Unresolved: ${rep2026.unresolved.length})`);
  console.log(`══════════════════════════════════════════════════════════════════════`);
  console.table(
    rep2026.unresolved.map((u) => ({
      'JoSAA Institute Name': u.rawName.slice(0, 42),
      'Rows in R1': u.rowCount,
      'Best AISHE Candidate': u.bestCandidate.slice(0, 35),
      State: u.bestCandidateState,
      Score: u.score,
    }))
  );

  console.log(`\n══════════════════════════════════════════════════════════════════════`);
  console.log(`🏛️ JoSAA 2025 Unresolved Institutes (Total in file: ${rep2025.totalInstitutes}, Unresolved: ${rep2025.unresolved.length})`);
  console.log(`══════════════════════════════════════════════════════════════════════`);
  console.table(
    rep2025.unresolved.map((u) => ({
      'JoSAA Institute Name': u.rawName.slice(0, 42),
      'Rows in R1': u.rowCount,
      'Best AISHE Candidate': u.bestCandidate.slice(0, 35),
      State: u.bestCandidateState,
      Score: u.score,
    }))
  );

  await sequelize.close();
}

main().catch(console.error);
