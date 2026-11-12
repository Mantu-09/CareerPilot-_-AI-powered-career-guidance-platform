import * as fs from 'fs';
import * as path from 'path';

const resolutions = JSON.parse(fs.readFileSync('docs/college-finder/imports/mcc/raw/2026/mcc_resolved_institutes.json', 'utf-8'));
const rows = JSON.parse(fs.readFileSync('docs/college-finder/imports/mcc/raw/2026/mcc_2026_round_1_rows.json', 'utf-8'));

// First group candidate rows into derived cutoffs
const groups = new Map<string, {
  institute: string;
  course: string;
  quota: string;
  category: string;
  ranks: number[];
}>();

for (const r of rows) {
  const key = `${r.institute}|||${r.course}|||${r.quota}|||${r.allotted_category}`;
  let g = groups.get(key);
  if (!g) {
    g = { institute: r.institute, course: r.course, quota: r.quota, category: r.allotted_category, ranks: [] };
    groups.set(key, g);
  }
  g.ranks.push(r.rank);
}

console.log(`Total groups: ${groups.size}`);

const keySet = new Set<string>();
let collisions = 0;
const collisionExamples: any[] = [];

for (const g of groups.values()) {
  const res = resolutions[g.institute];
  if (!res || res.status !== 'resolved') continue;

  const naturalKey = `${res.collegeId}|||2026|||Round 1|||${g.quota}|||${g.category}|||Gender-Neutral`;
  if (keySet.has(naturalKey)) {
    collisions++;
    collisionExamples.push({ naturalKey, college: res.collegeName, course: g.course });
  } else {
    keySet.add(naturalKey);
  }
}

console.log(`Collisions among GROUPED cutoffs on natural key: ${collisions}`);
console.log('Sample collisions:', collisionExamples);
