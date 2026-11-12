import * as fs from 'fs';
import * as path from 'path';
import sequelize from '../../src/config/database';
import { matchInstitution } from '../../src/models/college-finder/institutionNameMatcher';
import { normalizeStateName } from '../../src/models/college-finder/constants';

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

// All known states in India for detection from address
const ALL_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'
];

function extractInstituteComponents(raw: string): { rawName: string; city?: string; state?: string } {
  const parts = raw.split(',').map(p => p.trim()).filter(Boolean);
  const rawName = parts[0] || raw;
  const city = parts[1] || undefined;
  
  // Try to find state from the address parts
  let foundState: string | undefined = undefined;
  for (let i = parts.length - 1; i >= 0; i--) {
    const part = parts[i];
    for (const st of ALL_STATES) {
      const canonical = normalizeStateName(st);
      if (!canonical) continue;
      // Match word boundaries of state name
      const re = new RegExp(`\\b${canonical}\\b`, 'i');
      if (re.test(part)) {
        foundState = canonical;
        break;
      }
    }
    if (foundState) break;
  }

  // Also check if city itself is a known state/UT (e.g. Delhi, Puducherry, Chandigarh)
  if (!foundState && city) {
    const normCityAsState = normalizeStateName(city);
    if (normCityAsState) {
      foundState = normCityAsState;
    }
  }

  return { rawName, city, state: foundState };
}

async function main() {
  const jsonPath = path.resolve('docs/college-finder/imports/mcc/raw/2026/mcc_2026_round_1_rows.json');
  const rows: MccRow[] = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
  
  const uniqueInstitutes = Array.from(new Set(rows.map(r => r.institute)));
  console.log(`Total unique institutes: ${uniqueInstitutes.length}`);

  let resolved = 0;
  let candidates = 0;
  let unmatched = 0;
  let missingState = 0;

  const resolvedList: any[] = [];
  const candidateList: any[] = [];
  const unmatchedList: any[] = [];

  for (const inst of uniqueInstitutes) {
    const comp = extractInstituteComponents(inst);
    if (!comp.state) {
      missingState++;
      unmatchedList.push({ inst, reason: 'State not detected from address' });
      continue;
    }

    const match = await matchInstitution(sequelize, {
      name: comp.rawName,
      state: comp.state,
      city: comp.city,
      category: 'Medical',
    });

    if (match.status === 'linked' && match.college) {
      resolved++;
      resolvedList.push({
        raw: inst,
        cleanName: comp.rawName,
        city: comp.city,
        state: comp.state,
        matchedId: match.college.id,
        matchedName: match.college.name,
        aishe: match.college.aisheCode,
        score: match.score,
      });
    } else if (match.status === 'candidate') {
      candidates++;
      candidateList.push({
        raw: inst,
        cleanName: comp.rawName,
        city: comp.city,
        state: comp.state,
        topScore: match.score,
        topCandidate: match.candidates[0]?.name,
      });
    } else {
      unmatched++;
      unmatchedList.push({
        raw: inst,
        cleanName: comp.rawName,
        city: comp.city,
        state: comp.state,
        reason: match.reason,
      });
    }
  }

  console.log('\n--- MATCHING SUMMARY ---');
  console.log(`Total Unique Institutes: ${uniqueInstitutes.length}`);
  console.log(`Missing State: ${missingState}`);
  console.log(`Resolved (status=linked, score>=0.88): ${resolved}`);
  console.log(`Candidate (status=candidate, 0.60-0.88): ${candidates}`);
  console.log(`Unmatched (score < 0.60 or no candidates): ${unmatched}`);

  console.log('\n--- FIRST 15 RESOLVED EXAMPLES ---');
  resolvedList.slice(0, 15).forEach(r => {
    console.log(`[Resolved] "${r.cleanName}" (${r.city}, ${r.state}) -> "${r.matchedName}" (AISHE: ${r.aishe}, Score: ${r.score})`);
  });

  console.log('\n--- FIRST 10 CANDIDATE EXAMPLES ---');
  candidateList.slice(0, 10).forEach(c => {
    console.log(`[Candidate] "${c.cleanName}" (${c.city}, ${c.state}) -> Top: "${c.topCandidate}" (Score: ${c.topScore})`);
  });

  console.log('\n--- FIRST 10 UNMATCHED EXAMPLES ---');
  unmatchedList.slice(0, 10).forEach(u => {
    console.log(`[Unmatched] "${u.raw || u.inst}" -> Reason: ${u.reason}`);
  });

  await sequelize.close();
}

main().catch(console.error);
