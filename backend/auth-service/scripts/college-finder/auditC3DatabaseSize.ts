/**
 * C3: Database Size, Bloat Analysis & Column Width Audit
 *
 * Checks:
 * 1. 10 largest relations (table size vs index size vs total size)
 * 2. Largest indexes, index types, and usage count (pg_stat_user_indexes)
 * 3. cf_colleges column width breakdown (average length / byte size per column)
 * 4. Bloat measurement on tables & indexes
 */

import { Client } from 'pg';

const PG_CONFIG = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'carrierpilot_dev',
};

async function main() {
  const client = new Client(PG_CONFIG);
  await client.connect();
  console.log(`Connected to database ${PG_CONFIG.database} on ${PG_CONFIG.host}:${PG_CONFIG.port}\n`);

  try {
    // ══════════════════════════════════════════════════════════════════════════
    // PART 1: OVERALL DATABASE SIZE & 10 LARGEST RELATIONS
    // ══════════════════════════════════════════════════════════════════════════
    console.log('================================================================');
    console.log('PART 1: Overall Database Size & 10 Largest Relations');
    console.log('================================================================');

    const dbSizeRes = await client.query(`
      SELECT pg_database.datname,
             pg_size_pretty(pg_database_size(pg_database.datname)) AS db_size,
             pg_database_size(pg_database.datname) AS db_size_bytes
      FROM pg_database
      WHERE pg_database.datname = current_database();
    `);
    console.log(`Current DB: ${dbSizeRes.rows[0].datname} | Size: ${dbSizeRes.rows[0].db_size} (${dbSizeRes.rows[0].db_size_bytes} bytes)\n`);

    const topRelationsRes = await client.query(`
      SELECT 
        c.relname AS relation_name,
        pg_size_pretty(pg_table_size(c.oid)) AS table_size,
        pg_size_pretty(pg_indexes_size(c.oid)) AS indexes_size,
        pg_size_pretty(pg_total_relation_size(c.oid)) AS total_size,
        pg_table_size(c.oid) AS table_bytes,
        pg_indexes_size(c.oid) AS index_bytes,
        pg_total_relation_size(c.oid) AS total_bytes,
        reltuples::bigint AS approx_rows
      FROM pg_class c
      JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public' AND c.relkind = 'r'
      ORDER BY pg_total_relation_size(c.oid) DESC
      LIMIT 10;
    `);

    console.log('--- Top 10 Largest Relations (Table vs Index Size) ---');
    console.table(topRelationsRes.rows.map(r => ({
      relation: r.relation_name,
      rows: r.approx_rows,
      table_size: r.table_size,
      indexes_size: r.indexes_size,
      total_size: r.total_size,
      pct_index: `${((Number(r.index_bytes) / Number(r.total_bytes)) * 100).toFixed(1)}%`
    })));

    // ══════════════════════════════════════════════════════════════════════════
    // PART 2: LARGEST INDEXES & INDEX USAGE (pg_stat_user_indexes)
    // ══════════════════════════════════════════════════════════════════════════
    console.log('\n================================================================');
    console.log('PART 2: Largest Indexes & Usage Counts (pg_stat_user_indexes)');
    console.log('================================================================');

    const topIndexesRes = await client.query(`
      SELECT 
        s.schemaname,
        s.relname AS table_name,
        s.indexrelname AS index_name,
        pg_size_pretty(pg_relation_size(s.indexrelid)) AS index_size,
        pg_relation_size(s.indexrelid) AS index_bytes,
        s.idx_scan AS scan_count,
        s.idx_tup_read AS tuples_read,
        s.idx_tup_fetch AS tuples_fetched,
        am.amname AS index_type
      FROM pg_stat_user_indexes s
      JOIN pg_index i ON s.indexrelid = i.indexrelid
      JOIN pg_class c ON s.indexrelid = c.oid
      JOIN pg_am am ON c.relam = am.oid
      ORDER BY pg_relation_size(s.indexrelid) DESC
      LIMIT 15;
    `);

    console.table(topIndexesRes.rows.map(r => ({
      table: r.table_name,
      index_name: r.index_name,
      type: r.index_type,
      size: r.index_size,
      scans: r.scan_count,
      tup_read: r.tuples_read
    })));

    // ══════════════════════════════════════════════════════════════════════════
    // PART 3: COLUMN WIDTH AUDIT OF cf_colleges
    // ══════════════════════════════════════════════════════════════════════════
    console.log('\n================================================================');
    console.log('PART 3: cf_colleges Column Width & Storage Breakdown');
    console.log('================================================================');

    // Query column types and storage sizes
    const colListRes = await client.query(`
      SELECT column_name, data_type
      FROM information_schema.columns
      WHERE table_name = 'cf_colleges'
      ORDER BY ordinal_position;
    `);

    const colWidthQueries = colListRes.rows.map(c => 
      `avg(pg_column_size("${c.column_name}"))::numeric(10,2) as "avg_${c.column_name}", sum(pg_column_size("${c.column_name}")) as "sum_${c.column_name}"`
    ).join(',\n');

    const colWidthRes = await client.query(`
      SELECT 
        count(*) as total_rows,
        ${colWidthQueries}
      FROM cf_colleges;
    `);

    const totalRows = Number(colWidthRes.rows[0].total_rows);
    const colReport: any[] = [];

    for (const c of colListRes.rows) {
      const avgBytes = Number(colWidthRes.rows[0][`avg_${c.column_name}`] || 0);
      const sumBytes = Number(colWidthRes.rows[0][`sum_${c.column_name}`] || 0);
      colReport.push({
        column: c.column_name,
        type: c.data_type,
        avg_bytes: avgBytes,
        total_mb: (sumBytes / (1024 * 1024)).toFixed(2),
        pct_of_table_data: ((sumBytes / Number(topRelationsRes.rows.find(r => r.relation_name === 'cf_colleges')?.table_bytes || 1)) * 100).toFixed(1) + '%'
      });
    }

    colReport.sort((a, b) => Number(b.total_mb) - Number(a.total_mb));
    console.table(colReport.slice(0, 15));

    // ══════════════════════════════════════════════════════════════════════════
    // PART 4: DEAD TUPLES & BLOAT MEASUREMENT
    // ══════════════════════════════════════════════════════════════════════════
    console.log('\n================================================================');
    console.log('PART 4: Dead Tuples & Bloat Assessment');
    console.log('================================================================');

    const statTableRes = await client.query(`
      SELECT 
        relname,
        n_live_tup AS live_tuples,
        n_dead_tup AS dead_tuples,
        round(100.0 * n_dead_tup / nullif(n_dead_tup + n_live_tup, 0), 2) AS dead_tuple_pct,
        last_vacuum,
        last_autovacuum,
        last_analyze
      FROM pg_stat_user_tables
      WHERE relname IN ('cf_colleges', 'cf_cutoffs', 'cf_programs', 'cf_fees', 'cf_placements', 'cf_rankings')
      ORDER BY n_dead_tup DESC;
    `);

    console.table(statTableRes.rows);

  } finally {
    await client.end();
  }
}

main().catch(err => {
  console.error('Error executing C3 audit:', err);
  process.exit(1);
});
