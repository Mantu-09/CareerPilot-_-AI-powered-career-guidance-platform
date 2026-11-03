/**
 * CLI script to recompute data_completeness_score for cf_colleges.
 * Usage:
 *   npx tsx backend/auth-service/scripts/college-finder/recompute.ts
 */

process.env.CF_DB_BOOTSTRAP = 'true';

import { sequelize } from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';
import { recomputeCompleteness } from '../../src/models/college-finder/recomputeCompleteness';

async function main() {
  await assertAllowedDb('recomputeCompleteness', sequelize);

  console.log('Recomputing data_completeness_score across all cf_colleges...');
  const start = Date.now();
  const updatedCount = await recomputeCompleteness(sequelize);
  const elapsed = ((Date.now() - start) / 1000).toFixed(2);
  console.log(`✅ Successfully updated ${updatedCount} colleges in ${elapsed}s.`);

  await sequelize.close();
}

main().catch(async (err) => {
  console.error('Fatal error in recompute CLI:', err);
  try {
    await sequelize.close();
  } catch {}
  process.exit(1);
});
