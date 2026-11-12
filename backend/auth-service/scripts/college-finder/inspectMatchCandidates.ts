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
  await assertAllowedDb('inspectMatchCandidates');

  const cols = await selectRows<{ column_name: string; data_type: string }>(
    sequelize,
    "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'cf_match_candidates'"
  );
  console.log('Columns of cf_match_candidates:\n', JSON.stringify(cols, null, 2));

  const [total] = await selectRows<{ count: string }>(
    sequelize,
    'SELECT count(*)::text as count FROM cf_match_candidates'
  );
  console.log(`Total rows in cf_match_candidates: ${total.count}`);

  const sample = await selectRows<any>(
    sequelize,
    'SELECT * FROM cf_match_candidates LIMIT 3'
  );
  console.log('Sample rows:\n', JSON.stringify(sample, null, 2));

  await sequelize.close();
}

main().catch(console.error);
