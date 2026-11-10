import * as fs from 'fs';
import * as path from 'path';

interface MccRow {
  sno: number;
  rank: number;
  quota: string;
  institute: string;
  course: string;
  allotted_category: string;
  candidate_category: string;
  remarks: string;
  page?: number;
}

const jsonPath = path.resolve('docs/college-finder/imports/mcc/raw/2026/mcc_2026_round_1_rows.json');
const rawData: MccRow[] = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));

console.log(`Loaded ${rawData.length} rows from ${jsonPath}`);

let minRank = Infinity;
let maxRank = -Infinity;
let invalidRanks = 0;
let blankInstitutes = 0;
let blankCourses = 0;
const quotas = new Set<string>();
const allottedCategories = new Set<string>();
const candidateCategories = new Set<string>();
const courses = new Set<string>();
const institutes = new Set<string>();

for (const row of rawData) {
  if (typeof row.rank !== 'number' || isNaN(row.rank) || row.rank <= 0) {
    invalidRanks++;
  } else {
    if (row.rank < minRank) minRank = row.rank;
    if (row.rank > maxRank) maxRank = row.rank;
  }

  if (!row.institute || row.institute.trim() === '') {
    blankInstitutes++;
  } else {
    institutes.add(row.institute.trim());
  }

  if (!row.course || row.course.trim() === '') {
    blankCourses++;
  } else {
    courses.add(row.course.trim());
  }

  quotas.add(row.quota);
  allottedCategories.add(row.allotted_category);
  candidateCategories.add(row.candidate_category);
}

console.log('\n--- VALIDATION RESULTS ---');
console.log(`Total rows: ${rawData.length}`);
console.log(`Rank range: ${minRank} to ${maxRank}`);
console.log(`Invalid ranks: ${invalidRanks}`);
console.log(`Blank institutes: ${blankInstitutes}`);
console.log(`Blank courses: ${blankCourses}`);
console.log(`Unique institutes: ${institutes.size}`);
console.log(`Unique courses: ${courses.size}`);
console.log(`Courses:`, Array.from(courses));
console.log(`Unique Quotas (${quotas.size}):`, Array.from(quotas));
console.log(`Allotted Categories (${allottedCategories.size}):`, Array.from(allottedCategories));
console.log(`Candidate Categories (${candidateCategories.size}):`, Array.from(candidateCategories));

// Find 10 sample rows across AIIMS New Delhi, Maulana Azad, a state GMC, a private institute, and a dental college
console.log('\n--- 10 SAMPLE ROWS ACROSS REPRESENTATIVE INSTITUTIONS ---');
const samples: { category: string; row: MccRow }[] = [];

// 1 & 2: AIIMS New Delhi
const aiimsRows = rawData.filter(r => r.institute.toUpperCase().includes('AIIMS') && r.institute.toUpperCase().includes('NEW DELHI'));
if (aiimsRows.length > 0) {
  samples.push({ category: 'AIIMS New Delhi (Open)', row: aiimsRows[0] });
  const res = aiimsRows.find(r => r.allotted_category !== 'Open') || aiimsRows[1];
  samples.push({ category: 'AIIMS New Delhi (Reserved)', row: res });
}

// 3 & 4: Maulana Azad Medical College
const mamcRows = rawData.filter(r => r.institute.toUpperCase().includes('MAULANA AZAD'));
if (mamcRows.length > 0) {
  samples.push({ category: 'Maulana Azad Medical College (All India)', row: mamcRows[0] });
  const duQuota = mamcRows.find(r => r.quota.toLowerCase().includes('delhi')) || mamcRows[mamcRows.length - 1];
  samples.push({ category: 'Maulana Azad Medical College (Delhi NCR / Internal Quota)', row: duQuota });
}

// 5 & 6: State GMC (e.g., SMS Medical College Jaipur or Bangalore Medical College)
const gmcRows = rawData.filter(r => r.institute.toUpperCase().includes('SMS MEDICAL COLLEGE') || r.institute.toUpperCase().includes('BANGALORE MEDICAL COLLEGE'));
if (gmcRows.length > 0) {
  samples.push({ category: 'State GMC (SMS Jaipur / BMCRI)', row: gmcRows[0] });
  const res = gmcRows.find(r => r.allotted_category !== 'Open') || gmcRows[gmcRows.length - 1];
  samples.push({ category: 'State GMC (SMS Jaipur / BMCRI - Reserved)', row: res });
}

// 7 & 8: Private / Deemed Institute (e.g. KMC Manipal or Hamdard)
const deemedRows = rawData.filter(r => r.quota.toLowerCase().includes('deemed') || r.institute.toUpperCase().includes('KASTURBA MEDICAL COLLEGE'));
if (deemedRows.length > 0) {
  samples.push({ category: 'Deemed/Private Institute (KMC / Deemed)', row: deemedRows[0] });
  samples.push({ category: 'Deemed/Private Institute (Deemed Quota)', row: deemedRows[Math.floor(deemedRows.length / 2)] });
}

// 9 & 10: Dental College (BDS)
const bdsRows = rawData.filter(r => r.course.toUpperCase().includes('BDS'));
if (bdsRows.length > 0) {
  samples.push({ category: 'Dental College (Govt BDS)', row: bdsRows[0] });
  samples.push({ category: 'Dental College (BDS - Reserved/Deemed)', row: bdsRows[Math.floor(bdsRows.length / 2)] });
}

samples.slice(0, 10).forEach((s, idx) => {
  console.log(`\n[Sample ${idx + 1}] Type: ${s.category}`);
  console.log(`  SNo: ${s.row.sno}`);
  console.log(`  Rank: ${s.row.rank}`);
  console.log(`  Quota: "${s.row.quota}"`);
  console.log(`  Institute: "${s.row.institute}"`);
  console.log(`  Course: "${s.row.course}"`);
  console.log(`  Allotted Category: "${s.row.allotted_category}"`);
  console.log(`  Candidate Category: "${s.row.candidate_category}"`);
  console.log(`  Remarks: "${s.row.remarks}"`);
});
