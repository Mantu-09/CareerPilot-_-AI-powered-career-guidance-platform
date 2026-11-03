#!/usr/bin/env node
/**
 * College Finder — Part C Verification
 *
 * Checks (run after importing universities + standalone):
 *  1. Total cf_colleges rows
 *  2. Counts by institution_category
 *  3. aishe_code duplicates across categories (must be 0)
 *  4. Duplicate slugs (must be 0)
 *  5. Rows with empty name or state (must be 0)
 *  6. streams_source distribution across all categories
 *  7. Well-known institutions: IIT Delhi, NIT Warangal, AIIMS Delhi, IIM Ahmedabad, LPU
 *  8. 10 sample university rows
 *  9. 10 sample standalone rows
 * 10. Idempotency flag (placeholder — run separately)
 *
 * Usage:
 *   echo "$DB_HOST" | npx tsx backend/auth-service/scripts/college-finder/verifyPartC.ts --allow-production
 */

process.env.CF_DB_BOOTSTRAP = 'true';

import path from 'path';
import readline from 'readline';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../../.env') });

import { selectRows, assertAllowedDb } from '../../src/models/college-finder/db-helpers';

const args = process.argv.slice(2);
const allowProd = args.includes('--allow-production');

const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = process.env.DB_PORT || '5432';
const dbName = process.env.DB_NAME || process.env.DB_DATABASE || 'postgres';
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1']);
const isNonLocal = !LOCAL_HOSTS.has((dbHost || 'localhost').trim().toLowerCase());

async function confirmHost(): Promise<boolean> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise(resolve => {
    rl.question(`\nType the DB host to confirm (${dbHost}): `, answer => {
      rl.close();
      resolve(answer.trim() === dbHost.trim());
    });
  });
}

const SEP = '─'.repeat(60);

async function main() {
  assertAllowedDb('verifyPartC');
  console.log(`\n${'═'.repeat(60)}`);
  console.log('  Part C Verification — cf_colleges');
  console.log(`  Host : ${dbHost}:${dbPort}  DB: ${dbName}`);
  console.log(`${'═'.repeat(60)}\n`);

  if (isNonLocal || process.env.NODE_ENV === 'production') {
    if (!allowProd) { console.error('REFUSED: pass --allow-production'); process.exit(1); }
    const ok = await confirmHost();
    if (!ok) { console.error('REFUSED: host mismatch'); process.exit(1); }
    console.log('✅ Host confirmed.\n');
  }

  // Need Sequelize for selectRows
  const seqModule = require('../../src/config/database');
  const seq = seqModule.default ?? seqModule;
  await seq.authenticate();

  // ── O-9: run bootstrap before any queries ────────────────────────────────
  const { initCollegeFinderDb } = require('../../src/models/college-finder/index');
  await initCollegeFinderDb(seq);

  // ── 1. Total rows ─────────────────────────────────────────────────────────
  const [totRow] = await selectRows<{ total: string }>(seq, `SELECT COUNT(*) AS total FROM cf_colleges`);
  console.log(`1. Total cf_colleges rows : ${totRow.total}`);

  // ── 2. Counts by institution_category ────────────────────────────────────
  console.log(`\n2. Counts by institution_category:`);
  const catRows = await selectRows<{ institution_category: string; cnt: string }>(
    seq,
    `SELECT institution_category, COUNT(*) AS cnt FROM cf_colleges GROUP BY institution_category ORDER BY cnt DESC`
  );
  for (const r of catRows) console.log(`   ${r.institution_category.padEnd(12)} : ${r.cnt}`);

  // ── 3. aishe_code duplicates across categories (must be 0) ───────────────
  const dupRows = await selectRows<{ aishe_code: string; cats: string; cnt: string }>(
    seq,
    `SELECT aishe_code, string_agg(DISTINCT institution_category, ',') AS cats, COUNT(*) AS cnt
     FROM cf_colleges WHERE aishe_code IS NOT NULL
     GROUP BY aishe_code HAVING COUNT(DISTINCT institution_category) > 1`
  );
  console.log(`\n3. aishe_code duplicates across categories : ${dupRows.length} ${dupRows.length === 0 ? '✅' : '❌'}`);
  if (dupRows.length > 0) {
    dupRows.slice(0, 5).forEach(r => console.log(`   ${r.aishe_code} in categories: ${r.cats}`));
  }

  // ── 4. Duplicate slugs (must be 0) ───────────────────────────────────────
  const slugDups = await selectRows<{ slug: string; cnt: string }>(
    seq,
    `SELECT slug, COUNT(*) AS cnt FROM cf_colleges GROUP BY slug HAVING COUNT(*) > 1 LIMIT 10`
  );
  console.log(`\n4. Duplicate slugs : ${slugDups.length} ${slugDups.length === 0 ? '✅' : '❌'}`);
  if (slugDups.length > 0) slugDups.forEach(r => console.log(`   '${r.slug}' × ${r.cnt}`));

  // ── 5. Rows with empty name or state (must be 0) ─────────────────────────
  const [emptyRow] = await selectRows<{ cnt: string }>(
    seq,
    `SELECT COUNT(*) AS cnt FROM cf_colleges WHERE name = '' OR name IS NULL OR state = '' OR state IS NULL`
  );
  console.log(`\n5. Rows with empty name or state : ${emptyRow.cnt} ${emptyRow.cnt === '0' ? '✅' : '❌'}`);

  // ── 6. streams_source distribution ───────────────────────────────────────
  console.log(`\n6. streams_source distribution:`);
  const ssRows = await selectRows<{ institution_category: string; streams_source: string; cnt: string }>(
    seq,
    `SELECT institution_category, streams_source, COUNT(*) AS cnt
     FROM cf_colleges GROUP BY institution_category, streams_source ORDER BY institution_category, cnt DESC`
  );
  for (const r of ssRows) {
    console.log(`   ${r.institution_category.padEnd(12)} | ${String(r.streams_source).padEnd(22)} : ${r.cnt}`);
  }

  // ── 7. Well-known institutions ───────────────────────────────────────────
  console.log(`\n7. Well-known institution checks:`);
  const searches = [
    { label: 'IIT Delhi',     name: 'indian institute of technology delhi',     state: 'delhi' },
    { label: 'NIT Warangal',  name: 'national institute of technology warangal', state: 'telangana' },
    { label: 'AIIMS Delhi',   name: 'all india institute of medical sciences',   state: 'delhi' },
    { label: 'IIM Ahmedabad', name: 'indian institute of management ahmedabad',  state: 'gujarat' },
    { label: 'LPU',           name: 'lovely professional university',            state: 'punjab' },
  ];
  for (const s of searches) {
    const rows = await selectRows<{ name: string; institution_category: string; state: string; aishe_code: string }>(
      seq,
      `SELECT name, institution_category, state, aishe_code FROM cf_colleges
       WHERE name_normalized ILIKE :pattern AND state = :state LIMIT 3`,
      { pattern: `%${s.name}%`, state: s.state }
    );
    if (rows.length > 0) {
      console.log(`   ✅ ${s.label}: "${rows[0].name}" [${rows[0].institution_category}] (${rows[0].aishe_code})`);
    } else {
      // Try without state filter
      const rows2 = await selectRows<{ name: string; institution_category: string; state: string; aishe_code: string }>(
        seq,
        `SELECT name, institution_category, state, aishe_code FROM cf_colleges
         WHERE name_normalized ILIKE :pattern LIMIT 3`,
        { pattern: `%${s.name}%` }
      );
      if (rows2.length > 0) {
        console.log(`   ⚠️  ${s.label} (wrong state?): "${rows2[0].name}" [${rows2[0].institution_category}] state=${rows2[0].state}`);
      } else {
        console.log(`   ❌ ${s.label}: NOT FOUND`);
      }
    }
  }

  // ── 8. 10 sample university rows ─────────────────────────────────────────
  console.log(`\n8. 10 sample university rows:`);
  const univSamples = await selectRows<{ aishe_code: string; name: string; state: string; slug: string }>(
    seq,
    `SELECT aishe_code, name, state, slug FROM cf_colleges WHERE institution_category = 'university' ORDER BY RANDOM() LIMIT 10`
  );
  univSamples.forEach((r, i) =>
    console.log(`   ${String(i+1).padStart(2)}. [${r.aishe_code}] ${r.name} | ${r.state} | slug: ${r.slug}`)
  );

  // ── 9. 10 sample standalone rows ─────────────────────────────────────────
  console.log(`\n9. 10 sample standalone rows (once import completes):`);
  const standSamples = await selectRows<{ aishe_code: string; name: string; state: string; slug: string }>(
    seq,
    `SELECT aishe_code, name, state, slug FROM cf_colleges WHERE institution_category = 'standalone' ORDER BY RANDOM() LIMIT 10`
  );
  if (standSamples.length === 0) {
    console.log('   (standalone import still running — re-run after it completes)');
  } else {
    standSamples.forEach((r, i) =>
      console.log(`   ${String(i+1).padStart(2)}. [${r.aishe_code}] ${r.name} | ${r.state} | slug: ${r.slug}`)
    );
  }

  console.log(`\n${'═'.repeat(60)}\n`);
  await seq.close();
}

main().catch(e => { console.error('FATAL:', e); process.exit(1); });
