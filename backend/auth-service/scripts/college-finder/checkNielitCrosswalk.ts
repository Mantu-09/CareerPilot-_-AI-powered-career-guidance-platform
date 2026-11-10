import { sequelize } from '../../src/config/database';

async function main() {
  const [rows]: any = await sequelize.query(`
    SELECT ic.code, ic.name_in_source, ic.college_id, c.aishe_code, c.name, ic.match_method, ic.created_at
    FROM cf_institute_codes ic
    LEFT JOIN cf_colleges c ON c.id = ic.college_id
    WHERE ic.scheme = 'JOSAA' AND (
      ic.code ILIKE '%nielit%' OR ic.name_in_source ILIKE '%electronics and information technology%'
    );
  `);
  console.log(`NIELIT rows in cf_institute_codes:`, rows);
  await sequelize.close();
}

main().catch(console.error);
