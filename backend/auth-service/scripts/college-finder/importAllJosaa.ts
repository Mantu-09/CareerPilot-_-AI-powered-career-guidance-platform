#!/usr/bin/env node
/**
 * College Finder — JoSAA Batch Importer for All Years (2022–2026, Rounds 1–6)
 *
 * Runs JoSAA ingestion for all 30 rounds across 2022, 2023, 2024, 2025, and 2026.
 * Enforces:
 *   - Safety gate: dev database only (assertAllowedDb)
 *   - Year-over-Year (YoY) row count consistency (<15% deviation)
 *   - 20 random spot-check rows per year printed and aggregated
 *   - Comprehensive validation summary written to docs/college-finder/imports/josaa/validation/all-years-summary.json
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
import { runImportJosaa, JosaaImportResult } from './importJosaa';

async function main(): Promise<void> {
  console.log('══════════════════════════════════════════════════════════════════════');
  console.log('🚀 Starting JoSAA Master Ingestion Pipeline (2022 to 2026, Rounds 1 to 6)');
  console.log('══════════════════════════════════════════════════════════════════════\n');

  await assertAllowedDb('importAllJosaa');

  const years = [2022, 2023, 2024, 2025, 2026];
  const rounds = [1, 2, 3, 4, 5, 6];

  const roundReports: any[] = [];
  const spotChecksByYear: Record<number, any[]> = {};
  const yoyComparisons: Array<{
    currentYear: number;
    prevYear: number;
    round: number;
    currentRows: number;
    prevRows: number;
    pctDiff: number;
    status: 'PASS' | 'FAIL';
  }> = [];

  let totalRowsRead = 0;
  let totalInserted = 0;
  let totalUpdated = 0;

  for (const year of years) {
    spotChecksByYear[year] = [];

    for (const round of rounds) {
      const relPath = `docs/college-finder/imports/josaa/raw/${year}/round_${round}.csv`;
      const fullPath = path.resolve(process.cwd(), relPath);

      if (!fs.existsSync(fullPath)) {
        throw new Error(`Missing expected raw data file: ${fullPath}`);
      }

      console.log(`\n⏳ Ingesting JoSAA ${year} Round ${round}...`);
      const res: JosaaImportResult = await runImportJosaa({
        filePath: fullPath,
        year,
        round: String(round),
        format: 'csv',
        isDryRun: false,
      });

      totalRowsRead += res.rowsRead;
      totalInserted += res.inserted;
      totalUpdated += res.updated;

      // Read saved validation report
      const repPath = path.resolve(
        process.cwd(),
        `docs/college-finder/imports/josaa/validation/${year}-round${round}.json`,
      );
      if (fs.existsSync(repPath)) {
        const repData = JSON.parse(fs.readFileSync(repPath, 'utf8'));
        roundReports.push(repData);
      }

      if (spotChecksByYear[year].length < 20 && res.spotCheckRows) {
        const needed = 20 - spotChecksByYear[year].length;
        spotChecksByYear[year].push(...res.spotCheckRows.slice(0, needed));
      }
    }
  }

  // Check Year-over-Year (YoY) row count within 15%
  console.log('\n📊 Evaluating Year-over-Year (YoY) Row Count Stability (±15% threshold)...');
  for (let yi = 1; yi < years.length; yi++) {
    const prevYear = years[yi - 1];
    const currYear = years[yi];

    for (const r of rounds) {
      const prevRep = roundReports.find((rep) => rep.year === prevYear && String(rep.round) === String(r));
      const currRep = roundReports.find((rep) => rep.year === currYear && String(rep.round) === String(r));

      if (prevRep && currRep) {
        const prevCount = prevRep.rows_read;
        const currCount = currRep.rows_read;
        const diff = Math.abs(currCount - prevCount);
        const pctDiff = prevCount > 0 ? (diff / prevCount) * 100 : 0;
        const pass = pctDiff <= 15.0;

        yoyComparisons.push({
          currentYear: currYear,
          prevYear,
          round: r,
          currentRows: currCount,
          prevRows: prevCount,
          pctDiff,
          status: pass ? 'PASS' : 'FAIL',
        });

        if (!pass) {
          throw new Error(
            `YoY row count check failed for ${currYear} vs ${prevYear} Round ${r}: ${currCount} vs ${prevCount} (${pctDiff.toFixed(1)}% change > 15%)`,
          );
        }
      }
    }
  }
  console.log('   ✅ All YoY row counts within ±15% threshold.');

  // Print 20 spot check rows per year
  console.log('\n══════════════════════════════════════════════════════════════════════');
  console.log('🔎 Spot-Check Sample: 20 Random Verified Rows per Year (2022 to 2026)');
  console.log('══════════════════════════════════════════════════════════════════════');
  for (const year of years) {
    console.log(`\n--- Year ${year} (20 Sample Rows) ---`);
    const samples = spotChecksByYear[year] || [];
    samples.forEach((row, i) => {
      console.log(
        `  [${year} #${i + 1}] R${row.round} | ${row.institute_name_raw} | ${row.program_raw.slice(0, 35)}... | ${row.quota} | ${row.seat_type} | ${row.gender_pool} | OR:${row.opening_rank} CR:${row.closing_rank} (${row.rank_kind})`,
      );
    });
  }

  // Summary statistics from database
  const totalCutoffsInDb = await selectRows<{ count: string }>(
    sequelize,
    `SELECT count(*)::text as count FROM cf_cutoffs WHERE counselling_body = 'JoSAA';`,
  );

  const distinctColleges = await selectRows<{ count: string }>(
    sequelize,
    `SELECT count(DISTINCT college_id)::text as count FROM cf_cutoffs WHERE counselling_body = 'JoSAA';`,
  );

  const distinctPrograms = await selectRows<{ count: string }>(
    sequelize,
    `SELECT count(DISTINCT program_id)::text as count FROM cf_cutoffs WHERE counselling_body = 'JoSAA';`,
  );

  const summary = {
    pipeline: 'JoSAA Master Ingestion Pipeline',
    status: 'COMPLETED',
    years_ingested: years,
    rounds_ingested: rounds,
    total_files_processed: years.length * rounds.length,
    total_rows_read: totalRowsRead,
    total_rows_inserted: totalInserted,
    total_rows_updated: totalUpdated,
    db_stats: {
      josaa_cutoffs_in_db: parseInt(totalCutoffsInDb[0]?.count || '0', 10),
      participating_colleges_with_cutoffs: parseInt(distinctColleges[0]?.count || '0', 10),
      distinct_programs_linked: parseInt(distinctPrograms[0]?.count || '0', 10),
    },
    yoy_comparisons: yoyComparisons,
    spot_check_samples: spotChecksByYear,
    completed_at: new Date().toISOString(),
  };

  const summaryPath = path.resolve(
    process.cwd(),
    'docs/college-finder/imports/josaa/validation/all-years-summary.json',
  );
  fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2), 'utf8');

  console.log('\n══════════════════════════════════════════════════════════════════════');
  console.log('🎉 JoSAA All-Years Ingestion Completed Successfully!');
  console.log(`   Total Files Processed   : ${years.length * rounds.length}`);
  console.log(`   Total Rows Read         : ${totalRowsRead}`);
  console.log(`   JoSAA Cutoffs in Dev DB : ${summary.db_stats.josaa_cutoffs_in_db}`);
  console.log(`   Colleges with Cutoffs   : ${summary.db_stats.participating_colleges_with_cutoffs}`);
  console.log(`   Distinct Programs Linked: ${summary.db_stats.distinct_programs_linked}`);
  console.log(`   Summary Report Saved    : ${summaryPath}`);
  console.log('══════════════════════════════════════════════════════════════════════\n');

  process.exit(0);
}

main().catch((err) => {
  console.error('\n❌ Fatal error in JoSAA master ingestion pipeline:', err);
  process.exit(1);
});
