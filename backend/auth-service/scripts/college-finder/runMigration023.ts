import sequelize from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';
import { runCfBootstrap } from '../../src/models/college-finder/bootstrap';

async function main() {
  await assertAllowedDb('Migration 023');
  console.log('[Migration 023] Running bootstrap DDL for Phase 11...');
  await runCfBootstrap(sequelize);
  console.log('[Migration 023] Successfully applied.');
  await sequelize.close();
}

main().catch((err) => {
  console.error('[Migration 023] Error:', err);
  process.exit(1);
});
