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

interface DerivedCutoff {
  rawInstitute: string;
  collegeId?: string;
  collegeName?: string;
  aisheCode?: string;
  isResolved: boolean;
  course: string;
  quota: string;
  allottedCategory: string;
  openingRank: number;
  closingRank: number;
  seatsAllotted: number;
}

async function main() {
  const jsonPath = path.resolve('docs/college-finder/imports/mcc/raw/2026/mcc_2026_round_1_rows.json');
  const rows: MccRow[] = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));

  console.log(`Processing ${rows.length} rows from MCC 2026 Round 1...`);

  // First, resolve all unique institutes
  const uniqueInstitutes = Array.from(new Set(rows.map(r => r.institute)));
  console.log(`Resolving ${uniqueInstitutes.length} unique institutes...`);

  const resolutionMap = new Map<string, any>();
  for (const inst of uniqueInstitutes) {
    const res = await resolveMccInstitute(inst);
    resolutionMap.set(inst, res);
  }

  // Group candidate rows
  // Key: rawInstitute | course | quota | allotted_category
  const groups = new Map<string, {
    rawInstitute: string;
    course: string;
    quota: string;
    allottedCategory: string;
    ranks: number[];
  }>();

  for (const r of rows) {
    const key = `${r.institute}|||${r.course}|||${r.quota}|||${r.allotted_category}`;
    let g = groups.get(key);
    if (!g) {
      g = {
        rawInstitute: r.institute,
        course: r.course,
        quota: r.quota,
        allottedCategory: r.allotted_category,
        ranks: []
      };
      groups.set(key, g);
    }
    g.ranks.push(r.rank);
  }

  console.log(`Total derived cutoff groups (all institutes): ${groups.size}`);

  const derivedCutoffs: DerivedCutoff[] = [];
  let resolvedGroups = 0;
  let unresolvedGroups = 0;
  let resolvedCandidateRows = 0;
  let unresolvedCandidateRows = 0;

  for (const g of groups.values()) {
    const res = resolutionMap.get(g.rawInstitute);
    const isResolved = res && res.status === 'resolved';
    
    g.ranks.sort((a, b) => a - b);
    const openingRank = g.ranks[0];
    const closingRank = g.ranks[g.ranks.length - 1];
    const seatsAllotted = g.ranks.length;

    if (isResolved) {
      resolvedGroups++;
      resolvedCandidateRows += seatsAllotted;
      derivedCutoffs.push({
        rawInstitute: g.rawInstitute,
        collegeId: res.collegeId,
        collegeName: res.collegeName,
        aisheCode: res.aisheCode,
        isResolved: true,
        course: g.course,
        quota: g.quota,
        allottedCategory: g.allottedCategory,
        openingRank,
        closingRank,
        seatsAllotted
      });
    } else {
      unresolvedGroups++;
      unresolvedCandidateRows += seatsAllotted;
      derivedCutoffs.push({
        rawInstitute: g.rawInstitute,
        isResolved: false,
        course: g.course,
        quota: g.quota,
        allottedCategory: g.allottedCategory,
        openingRank,
        closingRank,
        seatsAllotted
      });
    }
  }

  console.log(`Resolved groups: ${resolvedGroups} (${resolvedCandidateRows} candidate allotments)`);
  console.log(`Unresolved groups: ${unresolvedGroups} (${unresolvedCandidateRows} candidate allotments)`);
  console.log(`Total allotments accounted for: ${resolvedCandidateRows + unresolvedCandidateRows} (must equal ${rows.length})`);

  // Target spot-check institutions
  const targetColleges = [
    { name: 'AIIMS New Delhi', pattern: 'ALL INDIA INSTITUTE OF MEDICAL SCIENCES, NEW DELHI' },
    { name: 'Maulana Azad Medical College', pattern: 'MAULANA AZAD MEDICAL COLLEGE' },
    { name: 'VMMC & Safdarjung Hospital', pattern: 'VARDHMAN MAHAVIR' },
    { name: 'JIPMER Puducherry', pattern: 'JAWAHARLAL INSTITUTE OF POST GRADUATE' },
    { name: 'Lady Hardinge Medical College', pattern: 'LADY HARDINGE' },
  ];

  console.log('\n================ SPOT-CHECK TARGET INSTITUTIONS ================');
  for (const target of targetColleges) {
    console.log(`\n--- Target: ${target.name} ---`);
    const matches = derivedCutoffs.filter(c => 
      c.isResolved && c.collegeName && c.collegeName.toUpperCase().includes(target.pattern) && c.course === 'MBBS'
    );
    if (matches.length === 0) {
      console.log(`No derived MBBS cutoffs found for ${target.name}`);
    } else {
      for (const m of matches) {
        console.log(`  [${m.aisheCode}] ${m.collegeName} | Course: ${m.course} | Quota: "${m.quota}" | Category: "${m.allottedCategory}" | OR: ${m.openingRank} | CR: ${m.closingRank} | Seats: ${m.seatsAllotted}`);
      }
    }
  }

  await sequelize.close();
}

main().catch(console.error);
