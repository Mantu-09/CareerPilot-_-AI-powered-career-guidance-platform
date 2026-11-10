import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../../.env') });
const devEnvLocal = path.join(__dirname, '../../.env.dev');
const devEnvRoot = path.join(__dirname, '../../../../.env.dev');
if (fs.existsSync(devEnvLocal)) dotenv.config({ path: devEnvLocal, override: true });
else if (fs.existsSync(devEnvRoot)) dotenv.config({ path: devEnvRoot, override: true });

import { assertAllowedDb, selectRows, execStatement } from '../../src/models/college-finder/db-helpers';
import { sequelize } from '../../src/config/database';

async function main() {
  await assertAllowedDb('correctCutoffsRankBasis');

  console.log('\n🔧 Correcting rank_basis in cf_cutoffs according to official JoSAA footnote:');

  // Check how many rows will be updated
  const beforeCount = await selectRows<{ count: string }>(
    sequelize,
    `SELECT count(*)::text as count
     FROM cf_cutoffs
     WHERE (seat_type ILIKE '%pwd%' OR seat_type NOT IN ('OPEN', 'EWS', 'OBC-NCL', 'SC', 'ST'))
       AND rank_basis IS NOT NULL`
  );
  console.log(`  Rows to update (PwD/unstated with non-null rank_basis): ${beforeCount[0].count}`);

  const updateResult = await execStatement(
    sequelize,
    `UPDATE cf_cutoffs
     SET rank_basis = NULL
     WHERE (seat_type ILIKE '%pwd%' OR seat_type NOT IN ('OPEN', 'EWS', 'OBC-NCL', 'SC', 'ST'))
       AND rank_basis IS NOT NULL`
  );
  console.log(`  Updated rows: ${updateResult}`);

  const breakdown = await selectRows<{ seat_type: string; rank_basis: string | null; count: string }>(
    sequelize,
    `SELECT seat_type, rank_basis, count(*)::text as count
     FROM cf_cutoffs
     GROUP BY seat_type, rank_basis
     ORDER BY seat_type, rank_basis`
  );
  console.log('\n📊 Updated cf_cutoffs breakdown:');
  console.table(breakdown);

  await sequelize.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
