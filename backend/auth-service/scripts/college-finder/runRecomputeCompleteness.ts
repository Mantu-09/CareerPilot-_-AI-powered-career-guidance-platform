#!/usr/bin/env node
/**
 * College Finder — Run Recompute Completeness
 *
 * Runs recomputeCompleteness across all colleges in the dev database.
 * Reports counts and percentages of colleges crossing the 40/100 SEO indexability threshold,
 * specifically noting the boost from JoSAA 2022-2026 cutoffs.
 */

process.env.CF_DB_BOOTSTRAP = 'true';

import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

// Load env
dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../../.env') });

const devEnvLocal = path.join(__dirname, '../../.env.dev');
const devEnvRoot = path.join(__dirname, '../../../../.env.dev');
if (fs.existsSync(devEnvLocal)) dotenv.config({ path: devEnvLocal, override: true });
else if (fs.existsSync(devEnvRoot)) dotenv.config({ path: devEnvRoot, override: true });

import { assertAllowedDb, selectRows } from '../../src/models/college-finder/db-helpers';
import { sequelize } from '../../src/config/database';
import { recomputeCompleteness } from '../../src/models/college-finder/recomputeCompleteness';

async function main(): Promise<void> {
  console.log('══════════════════════════════════════════════════════════════════════');
  console.log('📊 Recomputing Data Completeness Scores (v1 legacy + v2 weighted)');
  console.log('══════════════════════════════════════════════════════════════════════\n');

  await assertAllowedDb('runRecomputeCompleteness');

  const startTime = Date.now();
  const affected = await recomputeCompleteness(sequelize);
  const duration = ((Date.now() - startTime) / 1000).toFixed(2);

  console.log(`✅ Recomputed completeness for ${affected} colleges in ${duration}s.\n`);

  // Query stats
  const totalCollegesRow = await selectRows<{ count: string }>(
    sequelize,
    `SELECT count(*)::text as count FROM cf_colleges;`,
  );
  const totalColleges = parseInt(totalCollegesRow[0]?.count || '0', 10);

  const cutoffsScoreRow = await selectRows<{ count: string }>(
    sequelize,
    `SELECT count(*)::text as count FROM cf_colleges WHERE score_cutoffs > 0;`,
  );
  const collegesWithCutoffScore = parseInt(cutoffsScoreRow[0]?.count || '0', 10);

  const indexableV2Row = await selectRows<{ count: string }>(
    sequelize,
    `SELECT count(*)::text as count FROM cf_colleges WHERE score_overall_v2 >= 40;`,
  );
  const indexableV2Count = parseInt(indexableV2Row[0]?.count || '0', 10);

  const indexableLegacyRow = await selectRows<{ count: string }>(
    sequelize,
    `SELECT count(*)::text as count FROM cf_colleges WHERE data_completeness_score >= 40;`,
  );
  const indexableLegacyCount = parseInt(indexableLegacyRow[0]?.count || '0', 10);

  console.log('══════════════════════════════════════════════════════════════════════');
  console.log('📈 Completeness & Indexability Report (Dev Database)');
  console.log('══════════════════════════════════════════════════════════════════════');
  console.log(`   Total Colleges in DB          : ${totalColleges}`);
  console.log(`   Colleges with Cutoffs Score>0 : ${collegesWithCutoffScore} (${((collegesWithCutoffScore / totalColleges) * 100).toFixed(1)}%)`);
  console.log(`   Colleges with Score v2 >= 40  : ${indexableV2Count} (${((indexableV2Count / totalColleges) * 100).toFixed(1)}%)`);
  console.log(`   Colleges with Legacy >= 40    : ${indexableLegacyCount} (${((indexableLegacyCount / totalColleges) * 100).toFixed(1)}%)`);

  // Sample top colleges
  const sampleTop = await selectRows<{
    name: string;
    state: string;
    score_identity: number;
    score_cutoffs: number;
    score_ranking: number;
    score_overall_v2: number;
    data_completeness_score: number;
  }>(
    sequelize,
    `SELECT name, state, score_identity, score_cutoffs, score_ranking, score_overall_v2, data_completeness_score
     FROM cf_colleges
     WHERE score_cutoffs > 0
     ORDER BY score_overall_v2 DESC, name ASC
     LIMIT 10;`,
  );

  console.log('\nTop 10 Colleges with Cutoffs & Overall Score v2:');
  sampleTop.forEach((c, idx) => {
    console.log(
      `  [#${idx + 1}] ${c.name} (${c.state}) | v2 Overall: ${c.score_overall_v2}/100 | Cutoffs: ${c.score_cutoffs} | Identity: ${c.score_identity} | Legacy: ${c.data_completeness_score}`,
    );
  });
  console.log('══════════════════════════════════════════════════════════════════════\n');
}

main().catch((err) => {
  console.error('\n❌ Fatal error running recomputeCompleteness:', err);
  process.exit(1);
});
