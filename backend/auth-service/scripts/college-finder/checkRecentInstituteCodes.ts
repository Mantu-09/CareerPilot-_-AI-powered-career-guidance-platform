import { sequelize } from '../../src/config/database';

async function main() {
  const [rows]: any = await sequelize.query(`
    SELECT code, name_in_source, college_id, match_method, created_at, updated_at
    FROM cf_institute_codes
    WHERE scheme = 'JOSAA'
    ORDER BY created_at DESC
    LIMIT 5;
  `);
  console.log('Most recently created/updated in cf_institute_codes:');
  console.table(rows);
  await sequelize.close();
}

main().catch(console.error);
