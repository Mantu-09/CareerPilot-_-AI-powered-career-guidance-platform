import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

const devEnvLocal = path.join(__dirname, '../../.env.dev');
const devEnvRoot = path.join(__dirname, '../../../../.env.dev');
if (fs.existsSync(devEnvLocal)) dotenv.config({ path: devEnvLocal, override: true });
else if (fs.existsSync(devEnvRoot)) dotenv.config({ path: devEnvRoot, override: true });

import { assertAllowedDb, execStatement } from '../../src/models/college-finder/db-helpers';
import sequelize from '../../src/config/database';

async function main() {
  await assertAllowedDb();
  const sqlPath = path.resolve(__dirname, '../../../../docs/college-finder/sql/017_counselling_copilot.sql');
  const sql = fs.readFileSync(sqlPath, 'utf8');

  console.log('Applying 017_counselling_copilot.sql to dev database...');
  await execStatement(sequelize, sql);
  console.log('✅ Successfully applied 017_counselling_copilot.sql!');
  process.exit(0);
}

main().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
