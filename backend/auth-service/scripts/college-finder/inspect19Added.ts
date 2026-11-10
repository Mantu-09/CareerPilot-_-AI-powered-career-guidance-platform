import { sequelize } from '../../src/config/database';

async function main() {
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
      AND ic.created_at > '2026-11-07 15:00:00+00'
    ORDER BY ic.created_at ASC;
  `;

  const [rows]: any = await sequelize.query(query);
  console.log(`Inspecting 19 added rows:`);
  console.table(rows);
  await sequelize.close();
}

main().catch(console.error);
