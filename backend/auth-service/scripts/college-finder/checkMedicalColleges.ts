import { sequelize } from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';

async function main() {
  await assertAllowedDb('checkMedicalColleges');
  const targets = [
    { name: 'AIIMS New Delhi', pattern: '%all india institute of medical sciences%delhi%' },
    { name: 'Maulana Azad Medical College', pattern: '%maulana azad medical college%' },
    { name: 'VMMC / Safdarjung', pattern: '%vardhman mahavir%' },
    { name: 'JIPMER Puducherry', pattern: '%jawaharlal institute of post%medical%puducherry%' },
    { name: 'Lady Hardinge Medical College', pattern: '%lady hardinge%' },
  ];

  console.log('=== MEDICAL COLLEGES IN cf_colleges ===\n');

  for (const t of targets) {
    const [rows]: any = await sequelize.query(`
      SELECT id, aishe_code, name, state, district
      FROM cf_colleges
      WHERE name_normalized LIKE :pattern OR name ILIKE :pattern
      LIMIT 5;
    `, { replacements: { pattern: t.pattern } });

    console.log(`Target: ${t.name} (Matched: ${rows.length})`);
    for (const r of rows) {
      console.log(`  -> ID: ${r.id} | AISHE: ${r.aishe_code} | Name: ${r.name} | State: ${r.state} | District: ${r.district}`);
    }
    console.log('');
  }

  await sequelize.close();
}

main().catch(console.error);
