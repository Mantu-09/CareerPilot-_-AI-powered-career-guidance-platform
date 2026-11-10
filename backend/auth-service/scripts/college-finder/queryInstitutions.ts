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
  await assertAllowedDb('queryInstitutions');

  console.log('Searching for NIT Trichy & PGIMER:');
  const trichy = await selectRows<any>(
    sequelize,
    "SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE (name ILIKE '%National Institute of Technology%' AND state ILIKE '%Tamil%') OR (name ILIKE '%Tiruchirappalli%' AND name ILIKE '%Technology%')"
  );
  console.log('NIT Trichy results:', JSON.stringify(trichy, null, 2));

  const pgimer = await selectRows<any>(
    sequelize,
    "SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE (state ILIKE '%Chandigarh%' AND name ILIKE '%Medical%') OR (name ILIKE '%Post%Graduate%Institute%')"
  );
  console.log('PGIMER results:', JSON.stringify(pgimer, null, 2));

  await sequelize.close();
  process.exit(0);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
