import { sequelize } from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';

async function main() {
  await assertAllowedDb('verifyApprovedLinksCandidates');

  console.log('=== VERIFYING APPROVED LINKS CANDIDATES IN cf_colleges ===\n');

  const searches = [
    { label: 'NIELIT Aurangabad', query: `SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE name ILIKE '%NIELIT%' AND state = 'maharashtra'` },
    { label: 'NIELIT Ropar', query: `SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE name ILIKE '%NIELIT%' AND state = 'punjab'` },
    { label: 'NIELIT Ajmer', query: `SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE name ILIKE '%NIELIT%' AND state = 'rajasthan'` },
    { label: 'NIELIT Gorakhpur', query: `SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE name ILIKE '%NIELIT%' AND state = 'uttar pradesh'` },
    { label: 'NIELIT Agartala', query: `SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE name ILIKE '%NIELIT%' AND state = 'tripura'` },
    { label: 'NIELIT Aizawl', query: `SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE name ILIKE '%NIELIT%' AND state = 'mizoram'` },
    { label: 'NIELIT Imphal', query: `SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE name ILIKE '%NIELIT%' AND state = 'manipur'` },
    { label: 'NIELIT Srinagar', query: `SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE name ILIKE '%NIELIT%' AND state = 'jammu and kashmir'` },
    { label: 'Ghani Khan Choudhary Institute', query: `SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE name ILIKE '%Ghani Khan%' AND state = 'west bengal'` },
    { label: 'Central Institute of Technology Kokrajhar', query: `SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE (name ILIKE '%Central Institute of Technology%' OR name ILIKE '%CIT%Kokrajhar%') AND state = 'assam'` },
    { label: 'CSVTU Bhilai', query: `SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE name ILIKE '%Swami Vivekanand Technical%' AND state = 'chhattisgarh'` },
    { label: 'Islamic University of Science and Technology', query: `SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE name ILIKE '%Islamic University of Science%' AND state = 'jammu and kashmir'` },
    { label: 'NIFTEM Kundli', query: `SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE name ILIKE '%Food Technology Entrepreneurship%' AND state = 'haryana'` },
    { label: 'NIFTEM Thanjavur (for comparison)', query: `SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE aishe_code = 'U-1317' OR (name ILIKE '%Food Technology%' AND state = 'tamil nadu')` },
  ];

  for (const s of searches) {
    const [rows]: any = await sequelize.query(s.query);
    console.log(`--- ${s.label} ---`);
    console.table(rows);
  }

  await sequelize.close();
}

main().catch(console.error);
