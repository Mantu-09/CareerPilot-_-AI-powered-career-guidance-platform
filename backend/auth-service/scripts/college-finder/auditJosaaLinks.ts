import { sequelize } from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';

async function main() {
  await assertAllowedDb('auditJosaaLinks');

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
    ORDER BY ic.name_in_source, ic.code;
  `;

  const [rows]: any = await sequelize.query(query);
  console.log(`Total cf_institute_codes rows with scheme JOSAA: ${rows.length}`);
  console.table(
    rows.map((r: any) => ({
      code: r.code,
      name_in_source: r.name_in_source,
      college_id: r.college_id,
      aishe_code: r.aishe_code,
      college_name: r.college_name?.slice(0, 35),
      state: r.state,
      district: r.district,
      method: r.match_method,
      confidence: r.match_confidence,
      created_at: r.created_at,
    }))
  );

  // Group by match_method
  const [methods]: any = await sequelize.query(`
    SELECT match_method, count(*)::int as count 
    FROM cf_institute_codes 
    WHERE scheme = 'JOSAA' 
    GROUP BY match_method;
  `);
  console.log('\nBreakdown by match_method:');
  console.table(methods);

  await sequelize.close();
}

main().catch(console.error);
