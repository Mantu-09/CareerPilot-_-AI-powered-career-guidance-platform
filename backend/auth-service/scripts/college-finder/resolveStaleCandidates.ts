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
import { normalizeInstitutionName } from '../../src/models/college-finder/institutionNameMatcher';

async function main() {
  await assertAllowedDb('resolveStaleCandidates');

  // Idempotent column addition and constraint expansion
  await sequelize.query('ALTER TABLE cf_match_candidates ADD COLUMN IF NOT EXISTS resolved_at TIMESTAMPTZ;');
  await sequelize.query(`
    DO $$ BEGIN
      ALTER TABLE cf_match_candidates DROP CONSTRAINT IF EXISTS chk_cf_match_candidates_status;
      ALTER TABLE cf_match_candidates ADD CONSTRAINT chk_cf_match_candidates_status
        CHECK (status IN ('pending','approved','rejected','resolved'));
    END $$;
  `);

  // Before counts
  const beforeCounts = await selectRows<{ status: string; count: string }>(
    sequelize,
    'SELECT status, count(*)::text as count FROM cf_match_candidates GROUP BY status ORDER BY status'
  );
  console.log('Before status counts:', JSON.stringify(beforeCounts, null, 2));

  // Get ranked college IDs and normalized names
  const rankedColleges = await selectRows<{ college_id: string; college_name: string }>(
    sequelize,
    'SELECT DISTINCT r.college_id, c.name as college_name FROM cf_rankings r JOIN cf_colleges c ON r.college_id = c.id'
  );
  const rankedCollegeIdSet = new Set(rankedColleges.map(rc => rc.college_id));

  // Fetch pending candidates
  const pendingCandidates = await selectRows<any>(
    sequelize,
    "SELECT id, incoming_name, suggested_college_id FROM cf_match_candidates WHERE status = 'pending'"
  );

  const staleIds: string[] = [];
  for (const cand of pendingCandidates) {
    let isStale = false;
    if (cand.suggested_college_id && rankedCollegeIdSet.has(cand.suggested_college_id)) {
      isStale = true;
    } else {
      const normInc = normalizeInstitutionName(cand.incoming_name);
      for (const rc of rankedColleges) {
        if (normalizeInstitutionName(rc.college_name) === normInc) {
          isStale = true;
          break;
        }
      }
    }
    if (isStale) {
      staleIds.push(cand.id);
    }
  }

  console.log(`Found ${staleIds.length} stale candidates to mark resolved.`);

  if (staleIds.length > 0) {
    await sequelize.query(
      `UPDATE cf_match_candidates
       SET status = 'resolved',
           resolved_at = NOW(),
           reviewed_at = NOW()
       WHERE id IN (:staleIds)`,
      {
        replacements: { staleIds },
        type: QueryTypes.UPDATE
      }
    );
  }

  // After counts
  const afterCounts = await selectRows<{ status: string; count: string }>(
    sequelize,
    'SELECT status, count(*)::text as count FROM cf_match_candidates GROUP BY status ORDER BY status'
  );
  console.log('After status counts:', JSON.stringify(afterCounts, null, 2));

  await sequelize.close();
}

main().catch(console.error);
