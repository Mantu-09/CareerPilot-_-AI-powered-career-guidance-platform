import fs from 'fs';
import path from 'path';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';
import sequelize from '../../src/config/database';

async function main() {
  assertAllowedDb('apply021Migration');
  const sqlFile = path.resolve(__dirname, '../../../../docs/college-finder/sql/021_state_counselling_adapters.sql');
  const sql = fs.readFileSync(sqlFile, 'utf8');

  console.log('Applying Migration 021: State Exam Engines, Wave 1...');
  await sequelize.query(sql);
  console.log('Migration 021 applied successfully.');
  await sequelize.close();
}

main().catch((err) => {
  console.error('Failed to apply migration 021:', err);
  process.exit(1);
});
