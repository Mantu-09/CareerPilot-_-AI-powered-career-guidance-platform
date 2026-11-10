/**
 * Rollback Script for JoSAA Synthetic Ingestion
 * Gated by assertAllowedDb() to ensure dev DB only.
 * Deletes all synthetic cutoffs, programs, institute codes, raw file logs, and import runs.
 */

import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../../.env.dev') });
dotenv.config({ path: path.join(__dirname, '../../.env') });

import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';
import { recomputeCompleteness } from '../../src/models/college-finder/recomputeCompleteness';

async function rollback() {
  assertAllowedDb();

  const sequelize = new Sequelize(
    process.env.DB_NAME || 'carrierpilot_dev',
    process.env.DB_USER || 'postgres',
    process.env.DB_PASSWORD || 'postgres',
    {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432', 10),
      dialect: 'postgres',
      logging: false,
    }
  );

  await sequelize.authenticate();
  console.log('Connected to dev database. Beginning rollback audit & execution...\n');

  // 1. BEFORE counts
  const [bCutoffs] = await sequelize.query('SELECT count(*) as c FROM cf_cutoffs');
  const [bPrograms] = await sequelize.query('SELECT count(*) as c FROM cf_programs');
  const [bInstCodes] = await sequelize.query("SELECT count(*) as c FROM cf_institute_codes WHERE scheme = 'JOSAA'");
  const [bRawFiles] = await sequelize.query('SELECT count(*) as c FROM cf_import_raw_files');
  const [bRuns] = await sequelize.query("SELECT count(*) as c FROM cf_import_runs WHERE source_type = 'csv_cutoffs'");

  console.log('══════════════════════════════════════════════════════════════');
  console.log('BEFORE ROLLBACK ROW COUNTS:');
  console.log(`  cf_cutoffs                     : ${bCutoffs[0].c}`);
  console.log(`  cf_programs                    : ${bPrograms[0].c}`);
  console.log(`  cf_institute_codes (JOSAA)     : ${bInstCodes[0].c}`);
  console.log(`  cf_import_raw_files            : ${bRawFiles[0].c}`);
  console.log(`  cf_import_runs (csv_cutoffs)   : ${bRuns[0].c}`);
  console.log('══════════════════════════════════════════════════════════════\n');

  const tx = await sequelize.transaction();
  try {
    // A. Delete cutoffs
    await sequelize.query("DELETE FROM cf_cutoffs WHERE method = 'official_table' OR import_run_id IN (SELECT id FROM cf_import_runs WHERE source_type = 'csv_cutoffs')", { transaction: tx });
    
    // B. Delete programs created with official_table
    await sequelize.query("DELETE FROM cf_programs WHERE method = 'official_table'", { transaction: tx });

    // C. Delete JOSAA institute codes
    await sequelize.query("DELETE FROM cf_institute_codes WHERE scheme = 'JOSAA'", { transaction: tx });

    // D. Delete raw file records linked to csv_cutoffs runs
    await sequelize.query("DELETE FROM cf_import_raw_files WHERE import_run_id IN (SELECT id FROM cf_import_runs WHERE source_type = 'csv_cutoffs')", { transaction: tx });

    // E. Delete the import runs themselves
    await sequelize.query("DELETE FROM cf_import_runs WHERE source_type = 'csv_cutoffs'", { transaction: tx });

    await tx.commit();
    console.log('✅ Database deletions committed successfully.\n');
  } catch (err) {
    await tx.rollback();
    console.error('❌ Rollback failed; transaction aborted:', err);
    process.exit(1);
  }

  // 2. AFTER counts
  const [aCutoffs] = await sequelize.query('SELECT count(*) as c FROM cf_cutoffs');
  const [aPrograms] = await sequelize.query('SELECT count(*) as c FROM cf_programs');
  const [aInstCodes] = await sequelize.query("SELECT count(*) as c FROM cf_institute_codes WHERE scheme = 'JOSAA'");
  const [aRawFiles] = await sequelize.query('SELECT count(*) as c FROM cf_import_raw_files');
  const [aRuns] = await sequelize.query("SELECT count(*) as c FROM cf_import_runs WHERE source_type = 'csv_cutoffs'");

  console.log('══════════════════════════════════════════════════════════════');
  console.log('AFTER ROLLBACK ROW COUNTS:');
  console.log(`  cf_cutoffs                     : ${aCutoffs[0].c}`);
  console.log(`  cf_programs                    : ${aPrograms[0].c}`);
  console.log(`  cf_institute_codes (JOSAA)     : ${aInstCodes[0].c}`);
  console.log(`  cf_import_raw_files            : ${aRawFiles[0].c}`);
  console.log(`  cf_import_runs (csv_cutoffs)   : ${aRuns[0].c}`);
  console.log('══════════════════════════════════════════════════════════════\n');

  // 3. Recompute completeness scores so score_cutoffs resets to 0
  console.log('Recomputing completeness scores across all colleges...');
  const compResult = await recomputeCompleteness(sequelize);
  console.log(`✅ Completeness score recomputation finished: ${compResult.total_colleges} colleges recalculated.`);

  const [topColleges] = await sequelize.query(`
    SELECT name, score_overall_v2, score_cutoffs, score_identity, score_ranking
    FROM cf_colleges
    ORDER BY score_overall_v2 DESC LIMIT 5
  `);
  console.log('\nTop 5 colleges by completeness score post-rollback:');
  topColleges.forEach(c => {
    console.log(`  ${c.name}: score_overall_v2=${c.score_overall_v2}, score_cutoffs=${c.score_cutoffs}`);
  });

  await sequelize.close();
}

rollback().catch(err => {
  console.error('Fatal error during rollback:', err);
  process.exit(1);
});
