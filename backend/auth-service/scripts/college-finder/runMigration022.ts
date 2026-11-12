import sequelize from '../../src/config/database';
import { assertAllowedDb, execStatement } from '../../src/models/college-finder/db-helpers';
import { runCfBootstrap } from '../../src/models/college-finder/bootstrap';

async function main() {
  await assertAllowedDb('Migration 022');
  console.log('[Migration 022] Running bootstrap DDL...');
  await runCfBootstrap(sequelize);
  console.log('[Migration 022] Successfully applied.');
  await sequelize.close();
}

main().catch((err) => {
  console.error('[Migration 022] Error:', err);
  process.exit(1);
});
