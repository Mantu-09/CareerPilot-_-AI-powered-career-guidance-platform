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
  await assertAllowedDb('inspectEarlyRankingsDetails');

  const rows = await selectRows<any>(
    sequelize,
    `SELECT r.id as ranking_id, r.category, r.rank, r.college_id, c.name, c.aishe_code, c.is_fixture
     FROM cf_rankings r
     JOIN cf_colleges c ON r.college_id = c.id
     WHERE r.created_at < '2026-11-06'
     ORDER BY r.created_at`
  );
  console.log(`Early rankings count: ${rows.length}`);
  console.log(JSON.stringify(rows, null, 2));

  await sequelize.close();
}

main().catch(console.error);
