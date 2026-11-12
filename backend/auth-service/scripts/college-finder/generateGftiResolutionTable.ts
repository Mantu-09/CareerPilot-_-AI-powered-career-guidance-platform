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

interface PendingGfti {
  incoming_name: string;
}

interface BestCandidate {
  id: string;
  aishe_code: string;
  name: string;
  state: string;
  district: string | null;
  similarity: number;
}

async function main() {
  await assertAllowedDb('generateGftiResolutionTable');

  // 1. Fetch the 39 distinct JoSAA GFTI names pending resolution
  const gftis = await selectRows<PendingGfti>(
    sequelize,
    `SELECT DISTINCT incoming_name
     FROM cf_match_candidates
     WHERE incoming_source = 'josaa'
     ORDER BY incoming_name ASC`
  );

  console.log(`\n📋 Found ${gftis.length} distinct pending GFTIs.\n`);

  const results: Array<{
    num: number;
    josaaName: string;
    aisheId: string;
    aisheCode: string;
    aisheName: string;
    state: string;
    district: string;
    score: number;
    reason: string;
  }> = [];

  for (let i = 0; i < gftis.length; i++) {
    const rawName = gftis[i].incoming_name;

    // Search top candidate using pg_trgm similarity on name_normalized or name
    const topCandidates = await selectRows<BestCandidate>(
      sequelize,
      `SELECT
         id,
         aishe_code,
         name,
         state,
         district,
         ROUND(similarity(name, :rawName)::numeric, 4)::float as similarity
       FROM cf_colleges
       WHERE status != 'hidden'
       ORDER BY similarity(name, :rawName) DESC, data_completeness_score DESC
       LIMIT 1;`,
      { rawName }
    );

    const top = topCandidates[0];
    if (top) {
      let reason = '';
      if (top.similarity < 0.50) {
        reason = `Very low similarity (${top.similarity}) — likely missing from AISHE or specialized standalone unit`;
      } else if (top.similarity < 0.88) {
        if (/off-campus|extension|campus/i.test(rawName)) {
          reason = `Off-campus / Extension center of parent institution (score ${top.similarity} < 0.88 threshold)`;
        } else if (/deemed|university|institute/i.test(rawName)) {
          reason = `Name wording variation / acronym expansion (score ${top.similarity} < 0.88 threshold)`;
        } else {
          reason = `Below auto-link threshold (score ${top.similarity} < 0.88)`;
        }
      } else {
        reason = `GFTI safety quarantine: manual verification required prior to crosswalk insert (score ${top.similarity})`;
      }

      results.push({
        num: i + 1,
        josaaName: rawName,
        aisheId: top.id,
        aisheCode: top.aishe_code || 'N/A',
        aisheName: top.name,
        state: top.state || 'N/A',
        district: top.district || 'N/A',
        score: top.similarity,
        reason,
      });
    } else {
      results.push({
        num: i + 1,
        josaaName: rawName,
        aisheId: 'None',
        aisheCode: 'None',
        aisheName: 'No match found',
        state: 'N/A',
        district: 'N/A',
        score: 0.0,
        reason: 'Zero candidates found in catalog',
      });
    }
  }

  // Print Markdown Table
  console.log('| # | JoSAA GFTI Name | Best AISHE Candidate | AISHE Code | State | District | Score | Reason Not Auto-Linked |');
  console.log('|---|-----------------|----------------------|------------|-------|----------|-------|------------------------|');
  for (const r of results) {
    console.log(
      `| ${r.num} | ${r.josaaName.replace(/\|/g, '')} | ${r.aisheName.replace(/\|/g, '')} | ${r.aisheCode} | ${r.state} | ${r.district} | ${r.score.toFixed(4)} | ${r.reason.replace(/\|/g, '')} |`
    );
  }

  await sequelize.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
