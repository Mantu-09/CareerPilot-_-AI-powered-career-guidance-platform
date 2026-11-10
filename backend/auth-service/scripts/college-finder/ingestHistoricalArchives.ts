import path from 'path';
import { sequelize } from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';
import { runImportJosaa } from './importJosaa';
import { fetchArchiveRound, sleep } from './fetchJosaaHistoricalArchive';

interface YearConfig {
  year: number;
  rounds: number[];
}

const YEARS_TO_LOAD: YearConfig[] = [
  { year: 2024, rounds: [1, 2, 3, 4, 5] },
  { year: 2023, rounds: [1, 2, 3, 4, 5, 6] },
  { year: 2022, rounds: [1, 2, 3, 4, 5, 6] },
];

async function calculateRoundDrift(year: number, rA: number, rB: number) {
  const [rows]: any = await sequelize.query(`
    SELECT 
      count(*)::int as total_common,
      count(CASE WHEN a.closing_rank != b.closing_rank THEN 1 END)::int as drifted_rows,
      max(abs(a.closing_rank - b.closing_rank)) as max_rank_change
    FROM cf_cutoffs a
    JOIN cf_cutoffs b ON 
      a.college_id = b.college_id AND
      a.program_name_raw = b.program_name_raw AND
      a.quota = b.quota AND
      a.seat_type = b.seat_type AND
      a.gender_pool = b.gender_pool AND
      a.year = b.year AND
      a.exam_code = b.exam_code
    WHERE a.year = :year AND a.round = :rA AND b.round = :rB;
  `, { replacements: { year, rA: String(rA), rB: String(rB) } });

  return rows[0];
}

async function getSpotChecks(year: number, lastRound: number) {
  const [rows]: any = await sequelize.query(`
    SELECT 
      c.name as college_name,
      cut.program_name_raw,
      cut.quota,
      cut.seat_type,
      cut.gender_pool,
      cut.opening_rank,
      cut.closing_rank,
      cut.rank_basis,
      cut.round,
      cut.year
    FROM cf_cutoffs cut
    JOIN cf_colleges c ON c.id = cut.college_id
    WHERE cut.year = :year AND cut.round = :lastRound
      AND cut.seat_type = 'OPEN' AND cut.gender_pool = 'Gender-Neutral'
      AND (
        (c.name ILIKE '%Bombay%' AND cut.program_name_raw ILIKE '%Computer Science%') OR
        (c.name ILIKE '%Delhi%' AND cut.program_name_raw ILIKE '%Computer Science%' AND cut.exam_code = 'JEE-Advanced') OR
        (c.name ILIKE '%Tiruchirappalli%' AND cut.program_name_raw ILIKE '%Computer Science%' AND cut.quota = 'OS') OR
        (c.name ILIKE '%Madras%' AND cut.program_name_raw ILIKE '%Computer Science%') OR
        (c.name ILIKE '%Kanpur%' AND cut.program_name_raw ILIKE '%Computer Science%') OR
        (c.name ILIKE '%Surathkal%' AND cut.program_name_raw ILIKE '%Computer Science%' AND cut.quota = 'OS') OR
        (c.name ILIKE '%Warangal%' AND cut.program_name_raw ILIKE '%Computer Science%' AND cut.quota = 'OS') OR
        (c.name ILIKE '%Rourkela%' AND cut.program_name_raw ILIKE '%Computer Science%' AND cut.quota = 'OS') OR
        (c.name ILIKE '%Roorkee%' AND cut.program_name_raw ILIKE '%Computer Science%') OR
        (c.name ILIKE '%Kharagpur%' AND cut.program_name_raw ILIKE '%Computer Science%')
      )
    ORDER BY cut.closing_rank ASC
    LIMIT 10;
  `, { replacements: { year, lastRound: String(lastRound) } });

  return rows;
}

export async function ingestYear(config: YearConfig) {
  console.log(`\n══════════════════════════════════════════════════════════════════════`);
  console.log(`🚀 INGESTING HISTORICAL YEAR: ${config.year} (Rounds: ${config.rounds.join(', ')})`);
  console.log(`══════════════════════════════════════════════════════════════════════`);

  const roundResults: any[] = [];

  for (const r of config.rounds) {
    console.log(`\n--- Fetching / Verifying Year ${config.year} Round ${r} ---`);
    const fetchInfo = await fetchArchiveRound(config.year, r);

    console.log(`--- Ingesting Year ${config.year} Round ${r} into Dev DB ---`);
    const res = await runImportJosaa({
      filePath: fetchInfo.filePath,
      year: config.year,
      round: String(r),
      format: 'html',
    });

    roundResults.push({
      round: r,
      rawRows: fetchInfo.rows,
      inserted: res.inserted,
      updated: res.updated,
      rowsRead: res.rowsRead,
    });

    await sleep(4000);
  }

  // Verification & Drift check
  console.log(`\n📊 Checking Year ${config.year} Ingestion Integrity & Drift:`);
  console.table(roundResults);

  // Check 1: Identical counts across rounds?
  const rowCounts = roundResults.map((r) => r.rowsRead);
  const allIdentical = rowCounts.every((val) => val === rowCounts[0]);
  if (allIdentical) {
    throw new Error(
      `❌ HARD STOP BREACH: Year ${config.year} has identical rowsRead across all rounds (${rowCounts[0]}). Data may be templated or duplicate.`
    );
  }

  // Check 2: Drift between Round 1 and Final Round
  const firstRound = config.rounds[0];
  const lastRound = config.rounds[config.rounds.length - 1];
  const drift = await calculateRoundDrift(config.year, firstRound, lastRound);
  console.log(`\nRound Drift (R${firstRound} -> R${lastRound}):`);
  console.log(`   Common rows: ${drift.total_common}`);
  console.log(`   Drifted rows: ${drift.drifted_rows}`);
  console.log(`   Max closing rank change: ${drift.max_rank_change}`);

  if (drift.drifted_rows === 0) {
    throw new Error(
      `❌ HARD STOP BREACH: Year ${config.year} shows ZERO rank drift between Round ${firstRound} and Round ${lastRound}!`
    );
  }

  // Check 3: Resolved institutes count (Must be >= 80)
  const [instCountRow]: any = await sequelize.query(`
    SELECT count(DISTINCT college_id)::int as count
    FROM cf_cutoffs
    WHERE year = :year;
  `, { replacements: { year: config.year } });

  const resolvedCount = instCountRow[0].count;
  console.log(`\nResolved Institutes for ${config.year}: ${resolvedCount}`);
  if (resolvedCount < 80) {
    throw new Error(
      `❌ HARD STOP BREACH: Year ${config.year} has only ${resolvedCount} resolved institutes (< 80 threshold)!`
    );
  }

  // Check 4: Spot checks for last round
  const spotChecks = await getSpotChecks(config.year, lastRound);
  console.log(`\n🎯 10 High-Profile Spot Checks for ${config.year} Round ${lastRound}:`);
  console.table(
    spotChecks.map((s: any) => ({
      College: s.college_name.slice(0, 32),
      Program: s.program_name_raw.slice(0, 30),
      Quota: s.quota,
      Category: s.seat_type,
      OR: s.opening_rank,
      CR: s.closing_rank,
      Basis: s.rank_basis,
    }))
  );

  return {
    year: config.year,
    rounds: config.rounds,
    roundResults,
    drift,
    resolvedCount,
    spotChecks,
  };
}

async function main() {
  await assertAllowedDb('ingestHistoricalArchives');

  const targetYearArg = process.argv[2] ? parseInt(process.argv[2], 10) : null;
  const yearsToRun = targetYearArg
    ? YEARS_TO_LOAD.filter((y) => y.year === targetYearArg)
    : YEARS_TO_LOAD;

  for (const yr of yearsToRun) {
    await ingestYear(yr);
  }

  await sequelize.close();
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ Script failed:', err);
    process.exit(1);
  });
}
