import { Client } from 'pg';

async function main() {
  const client = new Client({
    host: '127.0.0.1',
    port: 5432,
    user: 'postgres',
    password: 'postgres',
    database: 'carrierpilot_dev'
  });

  await client.connect();

  console.log('===============================================================');
  console.log('           C2: DATA PROVENANCE & CLEANLINESS AUDIT             ');
  console.log('===============================================================');

  // 1. Total Cutoff Count
  const total = await client.query('SELECT count(*) FROM cf_cutoffs');
  console.log(`\n[1] TOTAL cf_cutoffs ROWS: ${total.rows[0].count}`);

  // 2. Cutoffs grouped by created_date and exam
  console.log('\n[2] cf_cutoffs BY CREATED_DATE AND EXAM:');
  const byDate = await client.query(`
    SELECT created_at::date as created_date, exam, count(*) as count
    FROM cf_cutoffs
    GROUP BY created_at::date, exam
    ORDER BY created_date, exam;
  `);
  console.table(byDate.rows);

  // 3. Cutoffs by source_id with source details
  console.log('\n[3] cf_cutoffs BY SOURCE_ID:');
  const bySource = await client.query(`
    SELECT c.source_id, s.source_name, s.academic_year, s.document_type, count(c.id) as cutoffs_count
    FROM cf_cutoffs c
    LEFT JOIN cf_sources s ON c.source_id = s.id
    GROUP BY c.source_id, s.source_name, s.academic_year, s.document_type
    ORDER BY cutoffs_count DESC;
  `);
  console.table(bySource.rows);

  // 4. Source_id IS NULL or invalid
  const nullSrc = await client.query('SELECT count(*) FROM cf_cutoffs WHERE source_id IS NULL');
  console.log(`\n[4] Cutoffs with source_id IS NULL: ${nullSrc.rows[0].count}`);

  // 5. Check if any cutoffs point to test/mock/fixture colleges
  console.log('\n[5] CUTOFFS LINKED TO TEST / SYNTHETIC COLLEGES:');
  const fixtureColleges = await client.query(`
    SELECT count(c.id) as cutoffs_on_fixture_colleges
    FROM cf_cutoffs c
    JOIN cf_colleges col ON c.college_id = col.id
    WHERE col.status = 'test' 
       OR col.name ILIKE '%test%' 
       OR col.name ILIKE '%mock%' 
       OR col.name ILIKE '%synthetic%'
       OR col.name ILIKE '%fixture%';
  `);
  console.log(`Cutoffs linked to colleges with test/mock names: ${fixtureColleges.rows[0].cutoffs_on_fixture_colleges}`);

  // 6. Round Label Distribution
  console.log('\n[6] ROUND LABEL DISTRIBUTION:');
  const roundDist = await client.query(`
    SELECT round, count(*) as count
    FROM cf_cutoffs
    GROUP BY round
    ORDER BY round;
  `);
  console.table(roundDist.rows);

  // 7. Opening Rank = Closing Rank Investigation
  console.log('\n[7] OPENING RANK = CLOSING RANK INVESTIGATION:');
  const eqRanks = await client.query(`
    SELECT exam, count(*) as equal_count,
           min(year) as min_year, max(year) as max_year
    FROM cf_cutoffs
    WHERE opening_rank IS NOT NULL 
      AND closing_rank IS NOT NULL 
      AND opening_rank = closing_rank
    GROUP BY exam
    ORDER BY equal_count DESC;
  `);
  console.table(eqRanks.rows);

  const sampleEq = await client.query(`
    SELECT c.exam, c.year, c.round, col.name as college_name, 
           c.quota, c.seat_category, c.gender_pool, c.opening_rank, c.closing_rank,
           c.seats_allotted, c.rank_basis
    FROM cf_cutoffs c
    JOIN cf_colleges col ON c.college_id = col.id
    WHERE c.opening_rank = c.closing_rank
    LIMIT 8;
  `);
  console.log('\nSample rows where opening_rank = closing_rank:');
  console.table(sampleEq.rows);

  // 8. cf_sources Audit (All 45 sources)
  console.log('\n[8] cf_sources AUDIT (ALL SOURCES):');
  const allSources = await client.query(`
    SELECT id, source_name, document_type, academic_year,
           CASE WHEN file_checksum IS NOT NULL AND file_checksum != '' THEN substring(file_checksum, 1, 16) || '...' ELSE 'NULL' END as checksum_prefix,
           created_at::date as created_date
    FROM cf_sources
    ORDER BY academic_year, source_name;
  `);
  console.log(`Total cf_sources rows: ${allSources.rows.length}`);
  console.table(allSources.rows);

  // 9. Check import_run_id / batch tracing
  console.log('\n[9] cf_cutoffs IMPORT RUNS / BATCHES:');
  const importRuns = await client.query(`
    SELECT c.import_run_id, ir.file_name, ir.source_type, count(c.id) as count, min(c.created_at)::date as min_date, max(c.created_at)::date as max_date
    FROM cf_cutoffs c
    LEFT JOIN cf_import_runs ir ON c.import_run_id = ir.id
    GROUP BY c.import_run_id, ir.file_name, ir.source_type
    ORDER BY count DESC;
  `);
  console.table(importRuns.rows);

  await client.end();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
