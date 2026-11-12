import { sequelize } from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';

async function main() {
  await assertAllowedDb('printAllJosaaLinks');

  const query = `
    SELECT 
      ic.code,
      ic.name_in_source,
      ic.college_id,
      c.aishe_code,
      c.name AS college_name,
      c.state,
      c.district,
      ic.match_method,
      ic.match_confidence,
      ic.created_at
    FROM cf_institute_codes ic
    LEFT JOIN cf_colleges c ON c.id = ic.college_id
    WHERE ic.scheme = 'JOSAA'
    ORDER BY ic.created_at ASC, ic.name_in_source ASC;
  `;

  const [rows]: any = await sequelize.query(query);
  console.log(`CURRENT cf_institute_codes COUNT (scheme='JOSAA'): ${rows.length}\n`);
  
  rows.forEach((r: any, idx: number) => {
    console.log(
      `[${idx + 1}] Code: "${r.code}" | Source: "${r.name_in_source}" | ID: ${r.college_id} | AISHE: ${r.aishe_code} | College: "${r.college_name}" | State: "${r.state}" | District: "${r.district}" | Method: ${r.match_method} | Created: ${r.created_at}`
    );
  });

  console.log('\n--- BREAKDOWN OF 19 ADDED INSTITUTES (after 99 initial) ---');
  const addedRows = rows.filter((r: any) => new Date(r.created_at).getTime() > new Date('2026-11-07T15:00:00Z').getTime());
  console.log(`Added count: ${addedRows.length}`);
  addedRows.forEach((r: any, idx: number) => {
    console.log(`  ${idx + 1}. "${r.name_in_source}" -> ${r.aishe_code} (${r.college_name}) via ${r.match_method} at ${r.created_at}`);
  });

  await sequelize.close();
}

main().catch(console.error);
