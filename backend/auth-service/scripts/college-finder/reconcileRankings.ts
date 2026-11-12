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
  await assertAllowedDb('reconcileRankings');

  // Check columns of cf_rankings
  const cols = await selectRows<{ column_name: string }>(
    sequelize,
    "SELECT column_name FROM information_schema.columns WHERE table_name = 'cf_rankings'"
  );
  console.log('Columns of cf_rankings:', cols.map(c => c.column_name).join(', '));

  // Recompute auto-linked rows per discipline directly from SQL
  const nirfRows = await selectRows<{ category: string; count: string }>(
    sequelize,
    `SELECT category, count(*)::text as count
     FROM cf_rankings
     WHERE source_ref LIKE 'discipline=%'
     GROUP BY category
     ORDER BY count(*)::int DESC`
  );
  console.log('NIRF 2025 rows by discipline in cf_rankings:\n', JSON.stringify(nirfRows, null, 2));

  const [nirfTotal] = await selectRows<{ count: string }>(
    sequelize,
    "SELECT count(*)::text as count FROM cf_rankings WHERE source_ref LIKE 'discipline=%'"
  );
  const [grandTotal] = await selectRows<{ count: string }>(
    sequelize,
    "SELECT count(*)::text as count FROM cf_rankings"
  );
  console.log(`NIRF Total: ${nirfTotal.count}, Grand Total: ${grandTotal.count}`);

  // Inspect the non-NIRF rows
  const nonNirfRows = await selectRows<any>(
    sequelize,
    "SELECT r.*, c.name as college_name, c.aishe_code FROM cf_rankings r LEFT JOIN cf_colleges c ON r.college_id = c.id WHERE source_ref NOT LIKE 'discipline=%' OR source_ref IS NULL"
  );
  console.log('Non-NIRF rows in cf_rankings:\n', JSON.stringify(nonNirfRows, null, 2));

  await sequelize.close();
}

main().catch(console.error);
