/**
 * Applies migration 018_aicte_programs_seat_matrix.sql to dev database.
 */
import fs from 'fs';
import path from 'path';
import { sequelize } from '../../src/config/database';
import { assertAllowedDb, execStatement } from '../../src/models/college-finder/db-helpers';

async function main() {
  await assertAllowedDb('apply018Migration', sequelize);
  const sqlFile = path.resolve(__dirname, '../../../../docs/college-finder/sql/018_aicte_programs_seat_matrix.sql');
  const sql = fs.readFileSync(sqlFile, 'utf8');

  console.log('Executing 018_aicte_programs_seat_matrix.sql on carrierpilot_dev...');
  await sequelize.query(sql);
  console.log('018 migration successfully applied.');
  process.exit(0);
}

main().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
