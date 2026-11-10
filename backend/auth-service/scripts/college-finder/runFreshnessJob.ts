/**
 * College Finder — Run Freshness Job CLI Script (Prompt 13)
 *
 * Usage:
 *   npx tsx backend/auth-service/scripts/college-finder/runFreshnessJob.ts [--dry-run]
 */

import { runFreshnessJob } from '../../src/services/college-finder/freshnessJob';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';
import { sequelize } from '../../src/config/database';

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');

  console.log('══════════════════════════════════════════════════════════════════════');
  console.log('  College Finder — Weekly Data Freshness & Completeness Job');
  console.log(`  Mode: ${dryRun ? 'DRY RUN (No database updates)' : 'LIVE EXECUTION'}`);
  console.log('══════════════════════════════════════════════════════════════════════\n');

  if (!dryRun) {
    await assertAllowedDb('runFreshnessJob', sequelize);
  }
  const report = await runFreshnessJob({ dryRun });

  console.log('\n───────────────── FRESHNESS SUMMARY ─────────────────');
  console.log(`Status                  : ${report.status}`);
  console.log(`Execution Time          : ${report.executed_at}`);
  console.log(`Duration                : ${report.duration_ms} ms`);
  console.log(`Completeness Updated    : ${report.completeness_recomputed}`);
  console.log(`Stale Facts (>12 months):`);
  console.log(`  • Rankings            : ${report.stale_facts.rankings_older_than_12m}`);
  console.log(`  • Fees                : ${report.stale_facts.fees_older_than_12m}`);
  console.log(`  • Placements          : ${report.stale_facts.placements_older_than_12m}`);
  console.log(`  • Cutoffs             : ${report.stale_facts.cutoffs_older_than_12m}`);
  console.log(`  • Total Stale         : ${report.stale_facts.total_stale_facts}`);
  console.log(`Embeddings Cleaned/Sync : ${report.embeddings_synced}`);
  if (report.error) {
    console.log(`Error                   : ${report.error}`);
  }
  console.log('─────────────────────────────────────────────────────\n');

  process.exit(report.status === 'failed' ? 1 : 0);
}

if (require.main === module) {
  main().catch((err) => {
    console.error('Fatal Freshness Job Error:', err);
    process.exit(1);
  });
}
