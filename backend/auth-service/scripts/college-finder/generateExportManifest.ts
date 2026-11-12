import { Client } from 'pg';

async function main() {
  const dbHost = process.env.DB_HOST || '127.0.0.1';
  const dbName = process.env.DB_NAME || 'carrierpilot_dev';
  console.log(`[generateExportManifest] Target DB Host: ${dbHost} | Database: ${dbName}\n`);

  const client = new Client({
    host: dbHost,
    port: parseInt(process.env.DB_PORT || '5432', 10),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: dbName,
  });

  await client.connect();

  const tablesRes = await client.query(`
    SELECT table_name, table_type 
    FROM information_schema.tables 
    WHERE table_schema = 'public' 
      AND table_name LIKE 'cf_%'
    ORDER BY table_name;
  `);

  console.log('| Table Name | Ships to Prod | Export Filter | Shipped Count (Dev Total) | Notes |');
  console.log('| :--- | :---: | :--- | :---: | :--- |');

  for (const row of tablesRes.rows) {
    const table = row.table_name;
    const isView = row.table_type === 'VIEW';

    const countRes = await client.query(`SELECT count(*) as total FROM ${table}`);
    const totalCount = parseInt(countRes.rows[0].total, 10);
    let shippedCountStr = totalCount.toLocaleString();

    let shipsToProd = 'YES (data)';
    let filter = 'ALL';
    let notes = 'Statutory / core entity table';

    const schemaOnlyTables = new Set([
      'cf_change_log',
      'cf_fee_submissions',
      'cf_correction_requests',
      'cf_student_insights',
      'cf_freshness_alerts',
      'cf_match_candidates',
      'cf_advisor_conversations',
      'cf_advisor_messages',
      'cf_ai_usage',
      'cf_choice_list_items',
      'cf_choice_lists',
      'cf_college_claims',
      'cf_counselling_alert_subscriptions',
      'cf_counselling_allotments',
      'cf_counselling_profiles',
      'cf_student_preferences',
      'cf_user_shortlists',
    ]);

    if (isView) {
      shipsToProd = 'VIEW (definition only)';
      filter = 'CREATE OR REPLACE VIEW';
      shippedCountStr = `0 (view: ${totalCount.toLocaleString()})`;
      notes = 'SQL view; computed at query time from base tables';
    } else if (table === 'cf_colleges') {
      const filteredRes = await client.query(`SELECT count(*) as shipped FROM cf_colleges WHERE is_fixture = FALSE AND status = 'active'`);
      const shippedCount = parseInt(filteredRes.rows[0].shipped, 10);
      filter = "is_fixture = FALSE AND status = 'active'";
      shippedCountStr = `${shippedCount.toLocaleString()} (dev: ${totalCount.toLocaleString()})`;
      notes = `Excludes is_fixture = TRUE fixtures and non-active/duplicate rows (e.g. SGSITS duplicate C-29898); ${shippedCount.toLocaleString()} active institutions shipped`;
    } else if (table === 'cf_cutoffs') {
      filter = 'ALL';
      notes = 'JoSAA, MCC (allotment-derived unverified), State & Law cutoffs parsed from archived HTML/JSON snapshots';
    } else if (table === 'cf_import_runs') {
      shipsToProd = 'YES (data)';
      filter = 'ALL';
      notes = `Full provenance audit log (${totalCount.toLocaleString()} import runs, 64 kB)`;
    } else if (table === 'cf_import_raw_files') {
      shipsToProd = 'YES (metadata/digests only)';
      filter = 'ALL';
      notes = `File paths, byte sizes, row counts & SHA-256 digests only — zero raw HTML/JSON bytes (${totalCount.toLocaleString()} rows, 160 kB)`;
    } else if (table === 'cf_cutoff_model_params') {
      shipsToProd = 'YES (data)';
      filter = 'ALL';
      shippedCountStr = totalCount.toLocaleString();
      notes = 'C6-calibrated predictor parameters (v2.1-calibrated-2026: k=1.55, PAV calibration; NEET-UG flagged insufficient_data)';
    } else if (schemaOnlyTables.has(table) || table.includes('review_queue')) {
      shipsToProd = 'SCHEMA ONLY';
      filter = 'EMPTY SCHEMA (0 rows)';
      shippedCountStr = totalCount > 0 ? `0 (dev: ${totalCount.toLocaleString()})` : '0';
      notes = table === 'cf_counselling_allotments'
        ? 'Empty (0 rows); never ships candidate allotment/student data'
        : table === 'cf_match_candidates'
          ? 'Internal entity resolution review queue; ships schema-only'
          : 'User-generated / operational / runtime table; ships schema-only';
    }

    console.log(`| \`${table}\` | **${shipsToProd}** | \`${filter}\` | ${shippedCountStr} | ${notes} |`);
  }

  await client.end();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
