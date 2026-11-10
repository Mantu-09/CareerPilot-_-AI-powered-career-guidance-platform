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
  await assertAllowedDb('findMissing');

  const pant = await selectRows<any>(sequelize, "SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE state ILIKE '%Uttarakhand%' AND name ILIKE '%Agriculture%'");
  console.log('Pant:', JSON.stringify(pant, null, 2));

  const nalsar = await selectRows<any>(sequelize, "SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE state ILIKE '%Telangana%' AND (name ILIKE '%NALSAR%' OR name ILIKE '%Legal%')");
  console.log('NALSAR:', JSON.stringify(nalsar, null, 2));

  const nujs = await selectRows<any>(sequelize, "SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE state ILIKE '%West Bengal%' AND (name ILIKE '%Juridical%' OR name ILIKE '%National University%')");
  console.log('NUJS:', JSON.stringify(nujs, null, 2));

  await sequelize.close();
}

main().catch(console.error);
