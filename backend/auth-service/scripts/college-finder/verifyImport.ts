/**
 * College Finder — Phase 2b Post-Import Verification
 *
 * Runs 7 DB checks via selectRows and prints results.
 * Run after the real import completes.
 *
 * Usage: npx tsx backend/auth-service/scripts/college-finder/verifyImport.ts
 * O-8: all SQL via selectRows/execStatement
 */

// Must be first
process.env.CF_DB_BOOTSTRAP = 'true';

import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../../.env') });

import { selectRows, assertAllowedDb } from '../../src/models/college-finder/db-helpers';

async function main() {
  assertAllowedDb('verifyImport');
  const seqModule = require('../../src/config/database');
  const seq = seqModule.default ?? seqModule;
  await seq.authenticate();

  const host   = process.env.DB_HOST ?? 'localhost';
  const dbName = process.env.DB_NAME ?? process.env.DB_DATABASE ?? 'postgres';
  console.log('\n══════════════════════════════════════════════════════');
  console.log('  College Finder — Phase 2b Import Verification');
  console.log(`  Host: ${host}  |  DB: ${dbName}`);
  console.log('══════════════════════════════════════════════════════\n');

  // 1. Total cf_colleges rows
  const totalRows = await selectRows<{ count: string }>(
    seq,
    `SELECT COUNT(*) AS count FROM cf_colleges`,
  );
  console.log(`1. Total cf_colleges rows: ${totalRows[0].count}`);

  // 2. Rows per state
  console.log('\n2. Rows per state:');
  const perState = await selectRows<{ state: string; cnt: string }>(
    seq,
    `SELECT state, COUNT(*) AS cnt FROM cf_colleges GROUP BY state ORDER BY COUNT(*) DESC`,
  );
  for (const { state, cnt } of perState) {
    console.log(`   ${state.padEnd(50)}: ${cnt}`);
  }

  // 3. Rows where streams_source = 'inferred_from_name'
  const inferred = await selectRows<{ count: string }>(
    seq,
    `SELECT COUNT(*) AS count FROM cf_colleges WHERE streams_source = 'inferred_from_name'`,
  );
  console.log(`\n3. Rows with streams_source='inferred_from_name': ${inferred[0].count}`);

  // 4. 10 random colleges with all fields
  console.log('\n4. 10 random colleges:');
  const random10 = await selectRows<{
    id: string; aishe_code: string; name: string; state: string; district: string;
    year_established: number | null; streams: string[]; streams_source: string;
    data_completeness_score: number; slug: string;
  }>(
    seq,
    `SELECT id, aishe_code, slug, name, state, district, year_established,
            streams, streams_source, data_completeness_score
     FROM cf_colleges ORDER BY RANDOM() LIMIT 10`,
  );
  for (const r of random10) {
    console.log(`   [${r.aishe_code ?? 'no-code'}] ${r.name.substring(0, 45)} | ${r.state} | ${r.district}`);
    console.log(`     slug: ${r.slug} | yr: ${r.year_established ?? 'N/A'} | streams: ${JSON.stringify(r.streams)} | score: ${r.data_completeness_score}`);
  }

  // 5. Duplicate slugs (must be 0)
  const dupSlugs = await selectRows<{ slug: string; c: string }>(
    seq,
    `SELECT slug, COUNT(*) AS c FROM cf_colleges GROUP BY slug HAVING COUNT(*) > 1`,
  );
  if (dupSlugs.length === 0) {
    console.log('\n5. Duplicate slugs: 0 ✅');
  } else {
    console.log(`\n5. ⚠️  Duplicate slugs found: ${dupSlugs.length}`);
    for (const { slug, c } of dupSlugs.slice(0, 10)) {
      console.log(`   "${slug}" × ${c}`);
    }
  }

  // 6. Rows with empty name or state (must be 0)
  const badRows = await selectRows<{ count: string }>(
    seq,
    `SELECT COUNT(*) AS count FROM cf_colleges
     WHERE name = '' OR name IS NULL OR state = '' OR state IS NULL`,
  );
  const badCount = Number(badRows[0].count);
  if (badCount === 0) {
    console.log('\n6. Rows with empty name or state: 0 ✅');
  } else {
    console.log(`\n6. ⚠️  Rows with empty name or state: ${badCount}`);
  }

  // 7. Source and import run records
  const sources = await selectRows<{ id: string; source_name: string; document_type: string; created_at: string }>(
    seq,
    `SELECT id, source_name, document_type, created_at FROM cf_sources ORDER BY created_at DESC LIMIT 5`,
  );
  console.log('\n7. cf_sources records (last 5):');
  for (const s of sources) {
    console.log(`   [${s.id.substring(0, 8)}] ${s.document_type ?? 'n/a'} — ${s.source_name} — ${s.created_at}`);
  }

  const runs = await selectRows<{
    id: string; status: string; rows_read: number; inserted: number;
    updated: number; skipped: number; finished_at: string;
  }>(
    seq,
    `SELECT id, status, rows_read, inserted, updated, skipped, finished_at
     FROM cf_import_runs ORDER BY created_at DESC LIMIT 5`,
  );
  console.log('\n   cf_import_runs records (last 5):');
  for (const r of runs) {
    console.log(`   [${r.id.substring(0, 8)}] ${r.status.padEnd(10)} read=${r.rows_read} ins=${r.inserted} upd=${r.updated} skp=${r.skipped} | ${r.finished_at}`);
  }

  console.log('\n══════════════════════════════════════════════════════\n');
  await seq.close();
}

main().catch(e => { console.error('FATAL:', e.message ?? e); process.exit(1); });
