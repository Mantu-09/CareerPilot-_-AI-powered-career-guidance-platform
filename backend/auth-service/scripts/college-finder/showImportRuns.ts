#!/usr/bin/env node
/**
 * College Finder — Show cf_import_runs
 *
 * Connects to the DB and prints the last 10 import runs in a table.
 *
 * Usage:
 *   npx tsx backend/auth-service/scripts/college-finder/showImportRuns.ts \
 *     [--allow-production]
 *
 * Requires --allow-production + host confirmation for non-local DB hosts.
 *
 * CF_DB_BOOTSTRAP=true is set internally before any CF model imports.
 * O-8: raw SQL via selectRows from db-helpers.
 */

// Must be first
process.env.CF_DB_BOOTSTRAP = 'true';

import path from 'path';
import readline from 'readline';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../../.env') });

import { selectRows } from '../../src/models/college-finder/db-helpers';

// ── CLI args ──────────────────────────────────────────────────────────────────

const args     = process.argv.slice(2);
const allowProd = args.includes('--allow-production');

// ── DB host safety ────────────────────────────────────────────────────────────

const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = process.env.DB_PORT || '5432';
const dbName = process.env.DB_NAME || process.env.DB_DATABASE || 'postgres';
const LOCAL_HOSTS_SET = new Set(['localhost', '127.0.0.1', '::1']);
const isNonLocal = !LOCAL_HOSTS_SET.has((dbHost || 'localhost').trim().toLowerCase());

async function confirmHost(): Promise<boolean> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise(resolve => {
    rl.question(`\nType the DB host to confirm (${dbHost}): `, answer => {
      rl.close();
      resolve(answer.trim() === dbHost.trim());
    });
  });
}

async function hostSafetyCheck(): Promise<void> {
  console.log(`\n${'═'.repeat(60)}`);
  console.log('  Show Import Runs — Target Database');
  console.log(`  Host : ${dbHost}:${dbPort}`);
  console.log(`  DB   : ${dbName}`);
  console.log(`  Mode : READ-ONLY`);
  console.log(`${'═'.repeat(60)}\n`);

  if (isNonLocal || process.env.NODE_ENV === 'production') {
    if (!allowProd) {
      console.error(
        'REFUSED: DB host is non-local and --allow-production was not passed.\n' +
        'Add --allow-production and confirm the DB host interactively to proceed.'
      );
      process.exit(1);
    }
    const confirmed = await confirmHost();
    if (!confirmed) {
      console.error('REFUSED: DB host confirmation did not match. Aborting.');
      process.exit(1);
    }
    console.log('✅ Host confirmed. Proceeding…\n');
  }
}

// ── Table formatting ──────────────────────────────────────────────────────────

function pad(v: any, w: number): string {
  const s = v === null || v === undefined ? 'NULL' : String(v);
  return s.substring(0, w).padEnd(w);
}

function rpad(v: any, w: number): string {
  const s = v === null || v === undefined ? 'NULL' : String(v);
  return s.substring(0, w).padStart(w);
}

function fmtDate(v: any): string {
  if (v === null || v === undefined) return 'NULL';
  const d = new Date(v);
  if (isNaN(d.getTime())) return String(v);
  return d.toISOString().replace('T', ' ').substring(0, 19);
}

// ── Main ──────────────────────────────────────────────────────────────────────

interface ImportRunRow {
  id: string;
  source_type: string;
  file_name: string;
  status: string;
  dry_run: boolean;
  rows_read: number;
  inserted: number;
  updated: number;
  unchanged: number;
  skipped: number;
  errors: any;
  started_at: string;
  finished_at: string | null;
}

async function main() {
  await hostSafetyCheck();

  const seqModule = require('../../src/config/database');
  const seq = seqModule.default ?? seqModule;
  await seq.authenticate();

  const { initCollegeFinderDb } = await import('../../src/models/college-finder/index');
  await initCollegeFinderDb(seq);

  const rows = await selectRows<ImportRunRow>(
    seq,
    `SELECT id, source_type, file_name, status, dry_run,
            rows_read, inserted, updated, unchanged, skipped, errors,
            started_at, finished_at
     FROM cf_import_runs
     ORDER BY started_at DESC
     LIMIT 10`,
  );

  if (rows.length === 0) {
    console.log('No import runs found in cf_import_runs.\n');
    await seq.close();
    return;
  }

  // ── Formatted table ───────────────────────────────────────────────────────
  const COL = {
    id:           8,
    source_type:  10,
    file_name:    28,
    status:       10,
    dry:          3,
    read:         6,
    ins:          6,
    upd:          6,
    unch:         6,
    skp:          6,
    err:          4,
    started:      19,
    finished:     19,
  };

  const sep = '─'.repeat(
    COL.id + COL.source_type + COL.file_name + COL.status + COL.dry +
    COL.read + COL.ins + COL.upd + COL.unch + COL.skp + COL.err +
    COL.started + COL.finished + 14 // separators
  );

  const header = [
    pad('ID (short)', COL.id),
    pad('Src', COL.source_type),
    pad('File', COL.file_name),
    pad('Status', COL.status),
    pad('Dry', COL.dry),
    rpad('Read', COL.read),
    rpad('Ins', COL.ins),
    rpad('Upd', COL.upd),
    rpad('Unch', COL.unch),
    rpad('Skp', COL.skp),
    rpad('Err', COL.err),
    pad('Started', COL.started),
    pad('Finished', COL.finished),
  ].join(' │ ');

  console.log(`\n─── cf_import_runs (last ${rows.length}) ─────────────────────────────────`);
  console.log(header);
  console.log(sep);

  for (const r of rows) {
    const errCount = r.errors
      ? (Array.isArray(r.errors) ? r.errors.length : Object.keys(r.errors).length)
      : 0;
    const line = [
      pad(r.id.substring(0, 8), COL.id),
      pad(r.source_type, COL.source_type),
      pad(r.file_name, COL.file_name),
      pad(r.status, COL.status),
      pad(r.dry_run ? 'yes' : 'no', COL.dry),
      rpad(r.rows_read ?? 0, COL.read),
      rpad(r.inserted ?? 0, COL.ins),
      rpad(r.updated ?? 0, COL.upd),
      rpad(r.unchanged ?? 0, COL.unch),
      rpad(r.skipped ?? 0, COL.skp),
      rpad(errCount, COL.err),
      pad(fmtDate(r.started_at), COL.started),
      pad(fmtDate(r.finished_at), COL.finished),
    ].join(' │ ');
    console.log(line);
  }

  console.log(sep);
  console.log(`\n(${rows.length} row${rows.length !== 1 ? 's' : ''})\n`);

  await seq.close();
}

main().catch(e => { console.error('FATAL:', e.message ?? e); process.exit(1); });
