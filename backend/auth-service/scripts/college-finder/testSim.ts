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
  await assertAllowedDb('testSim');

  const pairs = [
    { a: 'indian institute of technology patna', b: 'national institute of technology patna' },
    { a: 'indian institute of technology ropar', b: 'punjab institute of technology' },
    { a: 'indian institute of technology gandhinagar', b: 'national institute of fashion technology gandhinagar' },
    { a: 'indian institute of technology bhilai', b: 'bhilai institute of technology durg' }
  ];

  for (const p of pairs) {
    const [res] = await selectRows<{ sim: number }>(sequelize, `SELECT similarity(:a, :b) as sim`, { a: p.a, b: p.b });
    console.log(`sim("${p.a}", "${p.b}") = ${res.sim}`);
  }

  await sequelize.close();
}

main().catch(console.error);
