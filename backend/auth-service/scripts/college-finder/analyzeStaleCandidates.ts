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
import { normalizeInstitutionName } from '../../src/models/college-finder/institutionNameMatcher';

async function main() {
  await assertAllowedDb('analyzeStaleCandidates');

  // Let's get all cf_match_candidates where status = 'pending'
  const pendingCandidates = await selectRows<any>(
    sequelize,
    "SELECT id, incoming_name, incoming_state, incoming_source, incoming_payload, suggested_college_id, status FROM cf_match_candidates WHERE status = 'pending'"
  );

  console.log(`Total pending candidates: ${pendingCandidates.length}`);

  // Fetch all distinct colleges in cf_rankings
  const rankedColleges = await selectRows<{ college_id: string; college_name: string }>(
    sequelize,
    "SELECT DISTINCT r.college_id, c.name as college_name FROM cf_rankings r JOIN cf_colleges c ON r.college_id = c.id"
  );
  const rankedCollegeIdSet = new Set(rankedColleges.map(rc => rc.college_id));

  // Let's also check all source_ref in cf_rankings
  const rankedRefs = await selectRows<{ source_ref: string }>(
    sequelize,
    "SELECT DISTINCT source_ref FROM cf_rankings WHERE source_ref IS NOT NULL"
  );

  let staleById = 0;
  let staleByName = 0;
  const staleIds: string[] = [];

  for (const cand of pendingCandidates) {
    let isStale = false;
    let reason = '';

    // Check 1: If suggested_college_id is now in cf_rankings
    if (cand.suggested_college_id && rankedCollegeIdSet.has(cand.suggested_college_id)) {
      isStale = true;
      staleById++;
      reason = `suggested_college_id is in cf_rankings`;
    } else {
      // Check 2: Check by normalized name
      const normInc = normalizeInstitutionName(cand.incoming_name);
      for (const rc of rankedColleges) {
        if (normalizeInstitutionName(rc.college_name) === normInc) {
          isStale = true;
          staleByName++;
          reason = `matched by normalized name to ranked college "${rc.college_name}"`;
          break;
        }
      }
    }

    if (isStale) {
      staleIds.push(cand.id);
      console.log(`Stale candidate: "${cand.incoming_name}" (${cand.id}) - Reason: ${reason}`);
    }
  }

  console.log(`\nFound ${staleIds.length} stale candidates (${staleById} by ID, ${staleByName} by Name).`);
  await sequelize.close();
}

main().catch(console.error);
