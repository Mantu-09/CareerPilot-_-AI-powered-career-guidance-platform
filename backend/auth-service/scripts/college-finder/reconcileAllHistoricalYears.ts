import path from 'path';
import { sequelize } from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';
import { runImportJosaa } from './importJosaa';
import { clearResolutionCache } from '../../src/services/college-finder/josaaInstituteResolver';

interface YearConfig {
  year: number;
  rounds: number[];
}

const YEARS_TO_RUN: YearConfig[] = [
  { year: 2026, rounds: [1, 2, 3, 4, 5] },
  { year: 2025, rounds: [1, 2, 3, 4, 5, 6] },
  { year: 2024, rounds: [1, 2, 3, 4, 5] },
  { year: 2023, rounds: [1, 2, 3, 4, 5, 6] },
  { year: 2022, rounds: [1, 2, 3, 4, 5, 6] },
];

async function main() {
  await assertAllowedDb('reconcileAllHistoricalYears');

  console.log('══════════════════════════════════════════════════════════════════════');
  console.log('🔄 RE-RUNNING ALL 5 YEARS JOSAA INGESTION & AUDITING RECONCILIATION');
  console.log('══════════════════════════════════════════════════════════════════════\n');

  const yearSummary: any[] = [];

  for (const yc of YEARS_TO_RUN) {
    console.log(`\n======================================================================`);
    console.log(`🚀 INGESTING YEAR ${yc.year} (Rounds: ${yc.rounds.join(', ')})`);
    console.log(`======================================================================`);

    let yearRaw = 0;
    let yearLoaded = 0;
    let yearQuarantined = 0;

    for (const r of yc.rounds) {
      const rawPath = path.resolve(
        process.cwd(),
        `docs/college-finder/imports/josaa/raw/${yc.year}/josaa_${yc.year}_round_${r}.html`
      );

      const res = await runImportJosaa({
        filePath: rawPath,
        year: yc.year,
        round: String(r),
        format: 'html',
      });

      const quarantined = res.rowsRead - res.inserted;
      yearRaw += res.rowsRead;
      yearLoaded += res.inserted;
      yearQuarantined += quarantined;

      console.log(
        `  -> Year ${yc.year} Round ${r}: Read=${res.rowsRead}, Loaded=${res.inserted}, Quarantined=${quarantined}`
      );
    }

    // Live SQL check for year
    const [sqlCount]: any = await sequelize.query(`
      SELECT count(*)::int as db_count, count(DISTINCT college_id)::int as distinct_colleges
      FROM cf_cutoffs
      WHERE year = :year;
    `, { replacements: { year: yc.year } });

    const dbLoaded = sqlCount[0].db_count;
    const dbColleges = sqlCount[0].distinct_colleges;
    const reconciles = yearRaw === (dbLoaded + yearQuarantined);

    yearSummary.push({
      Year: yc.year,
      'Rounds': yc.rounds.length,
      'Raw Rows': yearRaw,
      'Loaded (SQL)': dbLoaded,
      'Quarantined': yearQuarantined,
      'Sum (Loaded+Quar)': dbLoaded + yearQuarantined,
      'Reconciled?': reconciles ? '✅ YES' : '❌ NO',
      'Distinct Colleges': dbColleges,
    });
  }

  console.log('\n══════════════════════════════════════════════════════════════════════');
  console.log('📊 FINAL 5-YEAR RECONCILIATION AUDIT (RAW = LOADED + QUARANTINED)');
  console.log('══════════════════════════════════════════════════════════════════════\n');
  console.table(yearSummary);

  const totalRaw = yearSummary.reduce((sum, r) => sum + r['Raw Rows'], 0);
  const totalLoaded = yearSummary.reduce((sum, r) => sum + r['Loaded (SQL)'], 0);
  const totalQuarantined = yearSummary.reduce((sum, r) => sum + r['Quarantined'], 0);

  console.log(`\nGRAND TOTALS:`);
  console.log(`  Total Raw Rows Parsed : ${totalRaw}`);
  console.log(`  Total Loaded into DB  : ${totalLoaded}`);
  console.log(`  Total Quarantined     : ${totalQuarantined}`);
  console.log(`  Reconciliation Check  : ${totalLoaded} + ${totalQuarantined} = ${totalLoaded + totalQuarantined} (${totalRaw === totalLoaded + totalQuarantined ? 'MATCH 100%' : 'MISMATCH'})`);

  await sequelize.close();
}

main().catch(console.error);
