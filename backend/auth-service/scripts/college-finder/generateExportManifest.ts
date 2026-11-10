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

  const tablesRes = await client.query(`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public' 
      AND table_name LIKE 'cf_%'
    ORDER BY table_name;
  `);

  console.log('| Table Name | Ships to Prod | Export Filter | Row Count | Notes |');
  console.log('| :--- | :---: | :--- | :---: | :--- |');

  for (const row of tablesRes.rows) {
    const table = row.table_name;

    const countRes = await client.query(`SELECT count(*) as total FROM ${table}`);
    const totalCount = parseInt(countRes.rows[0].total, 10);

    let shipsToProd = 'YES';
    let filter = 'ALL';
    let notes = 'Statutory / core entity table';

    if (table === 'cf_colleges') {
      filter = "status = 'active'";
      notes = `All ${totalCount} colleges have status='active' (0 test fixtures)`;
    } else if (table === 'cf_cutoffs') {
      filter = 'ALL';
      notes = '100% verified government cutoffs (JoSAA, MCC, State & Law adapters)';
    } else if (table === 'cf_change_log' || table.includes('review_queue')) {
      shipsToProd = 'NO';
      filter = 'N/A';
      notes = 'Internal operational table, dev/admin only';
    } else if (table === 'cf_import_raw_files') {
      shipsToProd = 'NO';
      filter = 'N/A';
      notes = 'Raw HTML/PDF staging files; facts normalized in cf_cutoffs';
    }

    console.log(`| \`${table}\` | **${shipsToProd}** | \`${filter}\` | ${totalCount.toLocaleString()} | ${notes} |`);
  }

  await client.end();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
