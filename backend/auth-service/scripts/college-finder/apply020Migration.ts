import fs from 'fs';
import path from 'path';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';
import sequelize from '../../src/config/database';

async function main() {
  assertAllowedDb('apply020Migration');
  const sqlFile = path.resolve(__dirname, '../../../../docs/college-finder/sql/020_true_cost_roi.sql');
  const sql = fs.readFileSync(sqlFile, 'utf8');

  console.log('Applying Migration 020: True Cost and ROI...');
  await sequelize.query(sql);
  console.log('Migration 020 applied successfully.');
  await sequelize.close();
}

main().catch((err) => {
  console.error('Failed to apply migration 020:', err);
  process.exit(1);
});
