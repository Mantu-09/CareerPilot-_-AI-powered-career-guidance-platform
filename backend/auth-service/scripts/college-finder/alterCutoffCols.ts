import sequelize from '../../src/config/database';
import { assertAllowedDb, execStatement } from '../../src/models/college-finder/db-helpers';

async function main() {
  await assertAllowedDb('alterCutoffCols');

  console.log('Altering column lengths for quota, seat_category, seat_type on cf_cutoffs...');
  await execStatement(sequelize, `ALTER TABLE cf_cutoffs ALTER COLUMN quota TYPE character varying(200);`);
  await execStatement(sequelize, `ALTER TABLE cf_cutoffs ALTER COLUMN seat_category TYPE character varying(100);`);
  await execStatement(sequelize, `ALTER TABLE cf_cutoffs ALTER COLUMN seat_type TYPE character varying(100);`);
  console.log('Successfully altered columns to VARCHAR(200) / VARCHAR(100)!');

  await sequelize.close();
}

main().catch(console.error);
