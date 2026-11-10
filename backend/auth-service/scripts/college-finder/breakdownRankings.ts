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
  await assertAllowedDb('breakdownRankings');

  const groups = await selectRows<any>(
    sequelize,
    `SELECT ranking_body, year, count(*)::text as count
     FROM cf_rankings
     GROUP BY ranking_body, year`
  );
  console.log('Group by ranking_body, year:', JSON.stringify(groups, null, 2));

  // Check how many have ranking_body = 'NIRF' and year = 2025
  const [nirf2025] = await selectRows<{ count: string }>(
    sequelize,
    "SELECT count(*)::text as count FROM cf_rankings WHERE ranking_body = 'NIRF' AND year = 2025"
  );
  console.log(`NIRF 2025 rows count: ${nirf2025.count}`);

  // Are there any that are NOT NIRF 2025?
  const nonNirf2025 = await selectRows<any>(
    sequelize,
    "SELECT * FROM cf_rankings WHERE ranking_body != 'NIRF' OR year != 2025"
  );
  console.log('Not NIRF 2025:', JSON.stringify(nonNirf2025, null, 2));

  // Also check if there were 13 fixtures or seed rows before
  const createdAts = await selectRows<any>(
    sequelize,
    "SELECT date_trunc('minute', created_at) as created_minute, count(*)::text as count FROM cf_rankings GROUP BY date_trunc('minute', created_at) ORDER BY created_minute"
  );
  console.log('Created at breakdown:', JSON.stringify(createdAts, null, 2));

  await sequelize.close();
}

main().catch(console.error);
