import path from 'path';
import { sequelize } from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';
import { runImportJosaa } from './importJosaa';

async function main() {
  await assertAllowedDb('import2025Archive');

  console.log('\n🚀 Starting JoSAA 2025 Ingestion (Rounds 1 to 6)...');
  const importResults: any[] = [];

  for (let r = 1; r <= 6; r++) {
    const rawFile = path.resolve(
      process.cwd(),
      `docs/college-finder/imports/josaa/raw/2025/josaa_2025_round_${r}.html`
    );
    console.log(`\n📥 Ingesting JoSAA 2025 Round ${r}...`);
    console.log(`   Source file: ${rawFile}`);

    const res = await runImportJosaa({
      filePath: rawFile,
      year: 2025,
      round: String(r),
      format: 'html',
    });

    console.log(`   Round ${r} Result: inserted=${res.inserted}, updated=${res.updated}, rowsRead=${res.rowsRead}`);
    importResults.push({
      round: r,
      inserted: res.inserted,
      updated: res.updated,
      rowsRead: res.rowsRead,
    });
  }

  console.log('\n══════════════════════════════════════════════════════════════════════');
  console.log('📊 JoSAA 2025 Import Summary:');
  console.log('══════════════════════════════════════════════════════════════════════');
  console.table(importResults);

  const [stats]: any = await sequelize.query(`
    SELECT round, count(*)::int as cutoffs, count(DISTINCT college_id)::int as institutes
    FROM cf_cutoffs
    WHERE year = 2025
    GROUP BY round
    ORDER BY round::int;
  `);
  console.log('\nDatabase Cutoffs Breakdown for 2025:');
  console.table(stats);

  const [totalRow]: any = await sequelize.query(`SELECT count(*)::int as total FROM cf_cutoffs WHERE year = 2025;`);
  console.log(`Total 2025 cutoffs loaded: ${totalRow[0].total}`);

  await sequelize.close();
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ Import failed:', err);
    process.exit(1);
  });
}
