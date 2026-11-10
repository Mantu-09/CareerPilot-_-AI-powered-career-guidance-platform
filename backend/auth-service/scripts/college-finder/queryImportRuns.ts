import { sequelize } from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';

async function main() {
  await assertAllowedDb('queryImportRuns');

  const [runs]: any = await sequelize.query(`
    SELECT 
      ir.id,
      ir.source_type,
      ir.file_name,
      ir.rows_read,
      ir.inserted,
      ir.updated,
      ir.skipped,
      ir.status,
      ir.created_at
    FROM cf_import_runs ir
    WHERE ir.source_type = 'josaa' OR ir.file_name ILIKE '%josaa%'
    ORDER BY ir.created_at DESC;
  `);

  console.log('All JoSAA cf_import_runs:');
  console.table(runs);

  await sequelize.close();
}

main().catch(console.error);
