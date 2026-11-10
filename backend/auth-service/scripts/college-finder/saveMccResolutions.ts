import * as fs from 'fs';
import * as path from 'path';
import sequelize from '../../src/config/database';
import { resolveMccInstitute } from './auditMccResolution';

interface MccRow {
  sno: number;
  rank: number;
  quota: string;
  institute: string;
  course: string;
  allotted_category: string;
  candidate_category: string;
  remarks: string;
}

async function main() {
  const jsonPath = path.resolve('docs/college-finder/imports/mcc/raw/2026/mcc_2026_round_1_rows.json');
  const rows: MccRow[] = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
  const uniqueInstitutes = Array.from(new Set(rows.map(r => r.institute)));

  console.log(`Resolving ${uniqueInstitutes.length} unique MCC institutes...`);
  const resultMap: Record<string, any> = {};

  for (const inst of uniqueInstitutes) {
    const res = await resolveMccInstitute(inst);
    resultMap[inst] = res;
  }

  const outPath = path.resolve('docs/college-finder/imports/mcc/raw/2026/mcc_resolved_institutes.json');
  fs.writeFileSync(outPath, JSON.stringify(resultMap, null, 2), 'utf-8');
  console.log(`Saved resolutions to ${outPath}`);

  await sequelize.close();
}

main().catch(console.error);
