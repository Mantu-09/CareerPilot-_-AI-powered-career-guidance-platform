import * as fs from 'fs';
import * as path from 'path';
import sequelize from '../../src/config/database';
import { matchInstitution, isGenericInstitutionName, normalizeInstitutionName } from '../../src/models/college-finder/institutionNameMatcher';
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

// Indian Pin prefix to State map
const PIN_PREFIX_MAP: Record<string, string> = {
  '11': 'delhi',
  '12': 'haryana', '13': 'haryana',
  '14': 'punjab', '15': 'punjab',
  '16': 'chandigarh',
  '17': 'himachal pradesh',
  '18': 'jammu and kashmir', '19': 'jammu and kashmir',
  '20': 'uttar pradesh', '21': 'uttar pradesh', '22': 'uttar pradesh', '23': 'uttar pradesh',
  '24': 'uttarakhand', '25': 'uttar pradesh', '26': 'uttar pradesh', '27': 'uttar pradesh', '28': 'uttar pradesh',
  '30': 'rajasthan', '31': 'rajasthan', '32': 'rajasthan', '33': 'rajasthan', '34': 'rajasthan',
  '36': 'gujarat', '37': 'gujarat', '38': 'gujarat', '39': 'gujarat',
  '40': 'maharashtra', '41': 'maharashtra', '42': 'maharashtra', '43': 'maharashtra', '44': 'maharashtra',
  '45': 'madhya pradesh', '46': 'madhya pradesh', '47': 'madhya pradesh', '48': 'madhya pradesh', '49': 'chhattisgarh',
  '50': 'telangana', '51': 'andhra pradesh', '52': 'andhra pradesh', '53': 'andhra pradesh',
  '56': 'karnataka', '57': 'karnataka', '58': 'karnataka', '59': 'karnataka',
  '60': 'tamil nadu', '61': 'tamil nadu', '62': 'tamil nadu', '63': 'tamil nadu', '64': 'tamil nadu',
  '67': 'kerala', '68': 'kerala', '69': 'kerala',
  '70': 'west bengal', '71': 'west bengal', '72': 'west bengal', '73': 'west bengal', '74': 'west bengal',
  '75': 'odisha', '76': 'odisha', '77': 'odisha',
  '78': 'assam',
  '79': 'meghalaya', // and other NE states
  '80': 'bihar', '81': 'jharkhand', '82': 'jharkhand', '83': 'jharkhand', '84': 'bihar', '85': 'bihar'
};

const ALL_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'
];

async function detectState(parts: string[], city?: string): Promise<string | undefined> {
  const fullText = parts.join(' ');

  // 1. Check explicit state names in address parts (from end to start)
  for (let i = parts.length - 1; i >= 0; i--) {
    const part = parts[i];
    for (const st of ALL_STATES) {
      const canonical = normalizeStateName(st);
      if (!canonical) continue;
      const re = new RegExp(`\\b${canonical}\\b`, 'i');
      if (re.test(part)) return canonical;
    }
  }

  // 2. Check if city is a state/UT
  if (city) {
    const normCityAsState = normalizeStateName(city);
    if (normCityAsState) return normCityAsState;
  }

  // 3. Extract 6-digit PIN code
  const pinMatch = fullText.match(/\b([1-8][0-9]{5})\b/);
  if (pinMatch) {
    const prefix = pinMatch[1].substring(0, 2);
    if (PIN_PREFIX_MAP[prefix]) {
      return PIN_PREFIX_MAP[prefix];
    }
  }

  // 4. Look up city in cf_colleges
  if (city && city.length >= 3) {
    const normCity = normalizeInstitutionName(city);
    const [dbRows]: any = await sequelize.query(`
      SELECT state, COUNT(*) as cnt
      FROM cf_colleges
      WHERE lower(district) = :city OR lower(city) = :city
      GROUP BY state
      ORDER BY cnt DESC
      LIMIT 1
    `, { replacements: { city: normCity } });
    if (dbRows && dbRows.length > 0) {
      return dbRows[0].state;
    }
  }

  return undefined;
}

export async function resolveMccInstitute(raw: string) {
  const parts = raw.split(',').map(p => p.trim()).filter(Boolean);
  let instName = parts[0] || raw;
  let city = parts[1] || undefined;

  // If part 1 looks like an address line rather than a city, or if parts[0] is just "AIIMS", "Government Medical College"
  const isGeneric = isGenericInstitutionName(normalizeInstitutionName(instName)) || instName.toUpperCase() === 'AIIMS';
  let searchName = instName;
  if (isGeneric && city && !instName.toLowerCase().includes(city.toLowerCase())) {
    searchName = `${instName} ${city}`;
  }

  const detectedState = await detectState(parts, city);
  if (!detectedState) {
    return {
      status: 'unresolved',
      raw,
      reason: 'Could not determine state',
    };
  }

  const match = await matchInstitution(sequelize, {
    name: searchName,
    state: detectedState,
    city: city,
    category: 'Medical',
  });

  if (match.status === 'linked' && match.college) {
    // If name is generic, apply the rule: match ONLY when both city/district and state match
    if (isGeneric) {
      const collegeCity = match.college.city ? normalizeInstitutionName(match.college.city) : '';
      const collegeDist = match.college.district ? normalizeInstitutionName(match.college.district) : '';
      const inputCity = city ? normalizeInstitutionName(city) : '';
      
      const cityMatches = inputCity && (
        collegeCity.includes(inputCity) ||
        collegeDist.includes(inputCity) ||
        inputCity.includes(collegeCity) ||
        inputCity.includes(collegeDist)
      );

      if (!cityMatches) {
        return {
          status: 'quarantined',
          raw,
          reason: `Generic name "${searchName}" matched college "${match.college.name}" but city "${city}" does not match college district/city (${collegeDist}/${collegeCity})`,
          score: match.score,
          candidate: match.college.name,
        };
      }
    }

    return {
      status: 'resolved',
      raw,
      collegeId: match.college.id,
      aisheCode: match.college.aisheCode,
      collegeName: match.college.name,
      score: match.score,
      state: detectedState,
      city: city,
    };
  } else if (match.status === 'candidate') {
    return {
      status: 'candidate',
      raw,
      reason: `Score ${match.score} in review range [0.60, 0.88)`,
      score: match.score,
      topCandidate: match.candidates[0]?.name,
    };
  } else {
    return {
      status: 'unmatched',
      raw,
      reason: match.reason || 'Similarity below 0.60',
      score: match.score,
    };
  }
}

async function main() {
  const jsonPath = path.resolve('docs/college-finder/imports/mcc/raw/2026/mcc_2026_round_1_rows.json');
  const rows: MccRow[] = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
  const uniqueInstitutes = Array.from(new Set(rows.map(r => r.institute)));

  console.log(`Auditing ${uniqueInstitutes.length} unique MCC institutes with deterministic matcher...`);
  
  let resolvedCount = 0;
  let quarantinedCount = 0;
  let candidateCount = 0;
  let unmatchedCount = 0;

  const resolvedList: any[] = [];
  const unresolvedList: any[] = [];

  for (const inst of uniqueInstitutes) {
    const res = await resolveMccInstitute(inst);
    if (res.status === 'resolved') {
      resolvedCount++;
      resolvedList.push(res);
    } else if (res.status === 'quarantined') {
      quarantinedCount++;
      unresolvedList.push(res);
    } else if (res.status === 'candidate') {
      candidateCount++;
      unresolvedList.push(res);
    } else {
      unmatchedCount++;
      unresolvedList.push(res);
    }
  }

  console.log('\n================ RESOLUTION AUDIT SUMMARY ================');
  console.log(`Total Unique MCC Institutes: ${uniqueInstitutes.length}`);
  console.log(`Resolved (Auto-linked, score >= 0.88): ${resolvedCount}`);
  console.log(`Quarantined (Generic name city mismatch): ${quarantinedCount}`);
  console.log(`Candidate (Review Queue 0.60 <= score < 0.88): ${candidateCount}`);
  console.log(`Unmatched (score < 0.60 or no candidates): ${unmatchedCount}`);
  console.log(`Total Unresolved: ${quarantinedCount + candidateCount + unmatchedCount}`);

  console.log('\n--- SAMPLE RESOLVED INSTITUTES (FIRST 15) ---');
  resolvedList.slice(0, 15).forEach((r, i) => {
    console.log(`${i + 1}. [${r.aisheCode}] ${r.collegeName} (Score: ${r.score}) <- "${r.raw.substring(0, 60)}..."`);
  });

  console.log('\n--- SAMPLE UNRESOLVED INSTITUTES (FIRST 15) ---');
  unresolvedList.slice(0, 15).forEach((u, i) => {
    console.log(`${i + 1}. [${u.status.toUpperCase()}] "${u.raw.substring(0, 60)}..." -> ${u.reason || u.candidate || u.topCandidate}`);
  });

  await sequelize.close();
}

if (require.main === module) {
  main().catch(console.error);
}
