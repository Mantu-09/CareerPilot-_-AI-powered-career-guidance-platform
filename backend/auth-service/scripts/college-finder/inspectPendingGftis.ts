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
  await assertAllowedDb('inspectPendingGftis');

  const rows = await selectRows<{
    incoming_name: string;
    incoming_state: string | null;
    suggested_college_id: string | null;
    similarity: number | null;
    status: string;
  }>(
    sequelize,
    `SELECT incoming_name, incoming_state, suggested_college_id, similarity, status
     FROM cf_match_candidates
     WHERE incoming_source = 'josaa'
     ORDER BY incoming_name ASC`
  );

  console.log(`\nFound ${rows.length} pending JoSAA candidates in cf_match_candidates:`);
  console.table(rows.slice(0, 10));

  await sequelize.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
