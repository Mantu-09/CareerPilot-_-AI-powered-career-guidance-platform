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
import { QueryTypes } from 'sequelize';

async function main() {
  await assertAllowedDb('tagNonNirfFixtures');

  // Add column is_fixture to cf_rankings additively
  await sequelize.query('ALTER TABLE cf_rankings ADD COLUMN IF NOT EXISTS is_fixture BOOLEAN NOT NULL DEFAULT FALSE;');

  // Populate source_ref for rows inserted from NIRF CSVs that currently have NULL source_ref
  await sequelize.query(`
    UPDATE cf_rankings
    SET source_ref = 'discipline=' || category || ';file=nirf_2025_' || LOWER(category) || '.csv'
    WHERE source_ref IS NULL AND ranking_body = 'NIRF' AND year = 2025 AND created_at > '2026-11-06'
  `, { type: QueryTypes.UPDATE });

  // Now find the non-NIRF import rows (seeded on 2026-11-05 during Phase 0 bootstrap/fixtures)
  const nonImportRows = await selectRows<any>(
    sequelize,
    `SELECT r.id, r.category, r.rank, r.college_id, c.name, c.aishe_code, r.created_at
     FROM cf_rankings r
     LEFT JOIN cf_colleges c ON r.college_id = c.id
     WHERE r.created_at < '2026-11-06' OR c.is_fixture = true`
  );

  console.log(`Found ${nonImportRows.length} non-NIRF/fixture ranking rows:`);
  console.log(JSON.stringify(nonImportRows, null, 2));

  // Mark them is_fixture = true
  if (nonImportRows.length > 0) {
    const fixtureIds = nonImportRows.map((r: any) => r.id);
    await sequelize.query(
      `UPDATE cf_rankings SET is_fixture = TRUE WHERE id IN (:fixtureIds)`,
      { replacements: { fixtureIds }, type: QueryTypes.UPDATE }
    );
  }

  // Count check
  const [fixturesCount] = await selectRows<{ count: string }>(
    sequelize,
    'SELECT count(*)::text as count FROM cf_rankings WHERE is_fixture = TRUE'
  );
  const [realCount] = await selectRows<{ count: string }>(
    sequelize,
    'SELECT count(*)::text as count FROM cf_rankings WHERE is_fixture = FALSE'
  );
  const [totalCount] = await selectRows<{ count: string }>(
    sequelize,
    'SELECT count(*)::text as count FROM cf_rankings'
  );

  // Group by discipline for real rankings
  const byDiscipline = await selectRows<{ category: string; count: string }>(
    sequelize,
    `SELECT category, count(*)::text as count
     FROM cf_rankings
     WHERE is_fixture = FALSE
     GROUP BY category
     ORDER BY count(*)::int DESC`
  );

  console.log(`\nReconciliation Result:`);
  console.log(`  Real NIRF 2025 Rankings: ${realCount.count}`);
  console.log(`  Test Fixture Rankings   : ${fixturesCount.count}`);
  console.log(`  Grand Total             : ${totalCount.count}`);
  console.log(`\nDiscipline Breakdown (Real Rankings):`);
  console.table(byDiscipline);

  await sequelize.close();
}

main().catch(console.error);
