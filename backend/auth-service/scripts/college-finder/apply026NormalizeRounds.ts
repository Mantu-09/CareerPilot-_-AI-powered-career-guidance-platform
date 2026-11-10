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

  console.log('=== BEFORE NORMALIZATION: ROUND LABEL COUNTS ===');
  const beforeRes = await client.query(`
    SELECT round, count(*) as count
    FROM cf_cutoffs
    GROUP BY round
    ORDER BY round;
  `);
  console.table(beforeRes.rows);

  console.log('\nExecuting 026_normalize_cutoff_rounds migration...');
  const res1 = await client.query("UPDATE cf_cutoffs SET round = '1' WHERE round = 'Round 1'");
  console.log(`Updated 'Round 1' -> '1': ${res1.rowCount} rows`);

  const res2 = await client.query("UPDATE cf_cutoffs SET round = '2' WHERE round = 'Round 2'");
  console.log(`Updated 'Round 2' -> '2': ${res2.rowCount} rows`);

  console.log('\n=== AFTER NORMALIZATION: ROUND LABEL COUNTS ===');
  const afterRes = await client.query(`
    SELECT round, count(*) as count
    FROM cf_cutoffs
    GROUP BY round
    ORDER BY round;
  `);
  console.table(afterRes.rows);

  await client.end();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
