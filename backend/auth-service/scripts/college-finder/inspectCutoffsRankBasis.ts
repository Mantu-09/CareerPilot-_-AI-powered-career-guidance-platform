import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../../.env') });
const devEnvLocal = path.join(__dirname, '../../.env.dev');
const devEnvRoot = path.join(__dirname, '../../../../.env.dev');
if (fs.existsSync(devEnvLocal)) dotenv.config({ path: devEnvLocal, override: true });
else if (fs.existsSync(devEnvRoot)) dotenv.config({ path: devEnvRoot, override: true });

import { assertAllowedDb, selectRows } from '../../src/models/college-finder/db-helpers';
import { sequelize } from '../../src/config/database';

async function main() {
  await assertAllowedDb('inspectCutoffsRankBasis');

  const rows = await selectRows<{ seat_type: string; rank_basis: string | null; count: string }>(
    sequelize,
    `SELECT seat_type, rank_basis, count(*)::text as count
     FROM cf_cutoffs
     GROUP BY seat_type, rank_basis
     ORDER BY seat_type, rank_basis`
  );

  console.log('\n📊 cf_cutoffs seat_type x rank_basis breakdown:');
  console.table(rows);

  await sequelize.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
