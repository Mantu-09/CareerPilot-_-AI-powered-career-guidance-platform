import { sequelize } from '../../src/config/database';

async function main() {
  const [rows]: any = await sequelize.query(`
    SELECT date_trunc('minute', created_at) as minute, match_method, count(*)::int as count
    FROM cf_institute_codes
    WHERE scheme = 'JOSAA'
    GROUP BY 1, 2
    ORDER BY 1, 2;
  `);
  console.table(rows);
  await sequelize.close();
}

main().catch(console.error);
