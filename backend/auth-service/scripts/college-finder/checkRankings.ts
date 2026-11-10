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
  await assertAllowedDb('checkRankings');

  const names = ['%Gandhinagar%', '%Patna%', '%Ropar%', '%Bhilai%'];
  for (const n of names) {
    const rows = await selectRows<any>(
      sequelize,
      `SELECT r.id, r.college_id, c.name, c.aishe_code, r.category, r.rank, r.source_ref
       FROM cf_rankings r
       JOIN cf_colleges c ON r.college_id = c.id
       WHERE c.name ILIKE '%Technology%' AND c.name ILIKE :n`,
      { n }
    );
    console.log(`Rankings for ${n}:`, JSON.stringify(rows, null, 2));
  }

  // Also check cf_match_candidates for Gandhinagar, Patna, Ropar, Bhilai
  const candidates = await selectRows<any>(
    sequelize,
    `SELECT * FROM cf_match_candidates WHERE incoming_name ILIKE '%Technology%' AND (incoming_name ILIKE '%Gandhinagar%' OR incoming_name ILIKE '%Patna%' OR incoming_name ILIKE '%Ropar%' OR incoming_name ILIKE '%Bhilai%')`
  );
  console.log(`Match candidates for these:`, JSON.stringify(candidates, null, 2));

  await sequelize.close();
}

main().catch(console.error);
