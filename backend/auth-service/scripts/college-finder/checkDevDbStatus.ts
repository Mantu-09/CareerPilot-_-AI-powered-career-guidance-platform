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
  await assertAllowedDb('checkDevDbStatus');

  console.log('\n📊 Checking Current Dev Database Row Counts:');
  console.log('────────────────────────────────────────────────────────────');

  const [colleges] = await selectRows<{ count: string }>(sequelize, 'SELECT count(*)::text as count FROM cf_colleges');
  const [rankings] = await selectRows<{ count: string }>(sequelize, 'SELECT count(*)::text as count FROM cf_rankings');
  const [sources] = await selectRows<{ count: string }>(sequelize, 'SELECT count(*)::text as count FROM cf_sources');
  const [embeddings] = await selectRows<{ count: string }>(sequelize, 'SELECT count(*)::text as count FROM cf_college_embeddings');
  const embeddingsByNamespace = await selectRows<{ namespace: string; count: string }>(
    sequelize,
    'SELECT namespace, count(*)::text as count FROM cf_college_embeddings GROUP BY namespace'
  );

  console.log(`  cf_colleges            : ${colleges.count}`);
  console.log(`  cf_rankings            : ${rankings.count}`);
  console.log(`  cf_sources             : ${sources.count}`);
  console.log(`  cf_college_embeddings  : ${embeddings.count}`);
  embeddingsByNamespace.forEach((ns) => {
    console.log(`    - namespace [${ns.namespace}] : ${ns.count}`);
  });

  const [matches] = await selectRows<{ count: string }>(sequelize, 'SELECT count(*)::text as count FROM cf_match_candidates');
  console.log(`  cf_match_candidates    : ${matches.count}`);

  await sequelize.close();
}

main().catch((err) => {
  console.error('Failed to check dev DB status:', err);
  process.exit(1);
});
