import { sequelize } from '../../src/config/database';

async function main() {
  const [rows]: any = await sequelize.query(`
    SELECT college_id, count(*) 
    FROM cf_institute_codes 
    WHERE scheme = 'JOSAA' 
    GROUP BY college_id 
    HAVING count(*) > 1;
  `);
  console.log('Colleges with >1 entries:', rows);
  for (const r of rows) {
    const [entries]: any = await sequelize.query(`
      SELECT ic.code, ic.name_in_source, c.name FROM cf_institute_codes ic JOIN cf_colleges c ON c.id = ic.college_id WHERE ic.college_id = :id;
    `, { replacements: { id: r.college_id } });
    console.table(entries);
  }
  await sequelize.close();
}

main().catch(console.error);
