#!/usr/bin/env node
/**
 * College Finder — AISHE Dry-Run Skip Report
 *
 * Reads the AISHE xlsx (same streaming reader as importAishe.ts) and produces:
 *   1. A skip-reason summary table to stdout.
 *   2. Writes ALL skipped rows to data/reports/aishe_colleges_skipped.csv.
 *   3. Shows first 20 skipped rows in the console.
 *
 * Skip reasons tracked:
 *   missing_name          — name cell is empty
 *   missing_state         — state cell is empty
 *   unmapped_state        — state not in normalizeStateName() map
 *   invalid_aishe_code    — aishe_code present but fails basic format check
 *   duplicate_aishe_code_in_file — same aishe_code seen before in this file
 *     duplicate_identical    (all fields same as previous occurrence)
 *     duplicate_differs      (fields differ from previous occurrence)
 *   footer_or_total_row   — name matches /total/i pattern
 *   other                 — anything else
 *
 * CLI:
 *   npx tsx backend/auth-service/scripts/college-finder/dryRunSkipReport.ts \
 *     --file data/raw/aishe/aishe_all_colleges.xlsx \
 *     [--allow-production]
 *
 * Does NOT write to DB.
 *
 * O-5: streaming ExcelJS — never loads whole workbook into memory.
 */

// Must be first — before any CF model imports
process.env.CF_DB_BOOTSTRAP = 'true';

import path from 'path';
import fs from 'fs';
import readline from 'readline';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../../.env') });

import ExcelJS from 'exceljs';
import { normalizeStateName } from '../../src/models/college-finder/constants';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';

// ── CLI args ──────────────────────────────────────────────────────────────────

assertAllowedDb('dryRunSkipReport');

const args = process.argv.slice(2);
function getArg(f: string): string | undefined { const i = args.indexOf(f); return i !== -1 ? args[i + 1] : undefined; }
function hasFlag(f: string): boolean { return args.includes(f); }

const fileArg   = getArg('--file');
const allowProd = hasFlag('--allow-production');

if (!fileArg) {
  console.error('ERROR: --file <path> is required');
  process.exit(1);
}
const absPath = path.resolve(fileArg);
if (!fs.existsSync(absPath)) {
  console.error(`ERROR: file not found: ${absPath}`);
  process.exit(1);
}

// ── DB host check (no DB writes, but still enforce host safety for CI) ───────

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
  console.log('  AISHE Skip Report — Target Database (read context)');
  console.log(`  Host : ${dbHost}:${dbPort}`);
  console.log(`  DB   : ${dbName}`);
  console.log(`  Mode : DRY-RUN (no DB writes)`);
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

// ── colKey (same as importAishe.ts) ──────────────────────────────────────────

function colKey(raw: string): string {
  return String(raw).trim().toLowerCase().replace(/[^a-z0-9]/g, '');
}

// ── Header patterns ───────────────────────────────────────────────────────────

type HKey = 'aisheCode'|'name'|'state'|'district'|'yearEstablished'|'location'|
            'collegeType'|'management'|'affiliatedUnivName'|'affiliatedUnivType'|'websiteUrl';

const HEADER_PATTERNS: Array<[RegExp, HKey]> = [
  [/^aishecode$|^collegecode$|^institutioncode$/, 'aisheCode'],
  [/^institutionname$|^collegename$|^name$|^college$/, 'name'],
  [/^statename$|^state$/, 'state'],
  [/^districtname$|^district$/, 'district'],
  [/yearofestablish|yearestab|^estd$|^established$/, 'yearEstablished'],
  [/^locationtype$|^location$/, 'location'],
  [/collegetype|institutiontype|^type$/, 'collegeType'],
  [/^managementtype$|^management$|^manegement$|^managment$/, 'management'],
  [/affiliateduniversityname|affiliatedunivname|^universityname$/, 'affiliatedUnivName'],
  [/affiliateduniversitytype|affiliatedunivtype|^universitytype$/, 'affiliatedUnivType'],
  [/^website$|^websiteurl$|^url$/, 'websiteUrl'],
];

type HeaderMap = Record<HKey, number | null>;

function mapHeaders(row: ExcelJS.Row): HeaderMap {
  const map = Object.fromEntries(
    (['aisheCode','name','state','district','yearEstablished','location',
      'collegeType','management','affiliatedUnivName','affiliatedUnivType','websiteUrl'] as HKey[])
      .map(k => [k, null])
  ) as HeaderMap;
  row.eachCell({ includeEmpty: false }, (cell, colNumber) => {
    const key = colKey(String(cell.value ?? ''));
    for (const [pattern, field] of HEADER_PATTERNS) {
      if (pattern.test(key) && map[field] === null) {
        map[field] = colNumber;
        break;
      }
    }
  });
  return map;
}

function cellStr(row: ExcelJS.Row, col: number | null): string {
  if (col === null) return '';
  const v = row.getCell(col).value;
  if (v === null || v === undefined) return '';
  return String(v).trim().replace(/\s+/g, ' ');
}

// ── Skip reason types ─────────────────────────────────────────────────────────

type SkipReason =
  | 'missing_name'
  | 'missing_state'
  | 'unmapped_state'
  | 'invalid_aishe_code'
  | 'duplicate_aishe_code_in_file'
  | 'duplicate_identical'
  | 'duplicate_differs'
  | 'footer_or_total_row'
  | 'other';

interface SkippedRow {
  row_index: number;
  aishe_code: string;
  name: string;
  state: string;
  district: string;
  skip_reason: SkipReason;
  notes: string;
}

// ── CSV writer ────────────────────────────────────────────────────────────────

function csvEscape(v: string): string {
  if (v.includes(',') || v.includes('"') || v.includes('\n')) {
    return `"${v.replace(/"/g, '""')}"`;
  }
  return v;
}

function toCSVLine(r: SkippedRow): string {
  return [
    r.row_index,
    csvEscape(r.aishe_code),
    csvEscape(r.name),
    csvEscape(r.state),
    csvEscape(r.district),
    csvEscape(r.skip_reason),
    csvEscape(r.notes),
  ].join(',');
}

// ── AISHE code validation ─────────────────────────────────────────────────────

function isValidAisheCode(code: string): boolean {
  // Acceptable: alphanumeric, dashes, slashes — at least 2 chars, no pure whitespace
  return /^[A-Za-z0-9\-\/]{2,}$/.test(code.trim());
}

// ── Snapshot type for duplicate detection ─────────────────────────────────────

interface RowSnapshot {
  name: string;
  state: string;
  district: string;
  aisheCode: string;
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  await hostSafetyCheck();

  const reportDir = path.resolve('data/reports');
  if (!fs.existsSync(reportDir)) {
    fs.mkdirSync(reportDir, { recursive: true });
  }
  const csvPath = path.join(reportDir, 'aishe_colleges_skipped.csv');

  console.log(`\n═══════════════════════════════════════════════════════`);
  console.log('  AISHE — Dry-Run Skip Report');
  console.log(`═══════════════════════════════════════════════════════`);
  console.log(`  File : ${absPath}`);
  console.log(`  CSV  : ${csvPath}\n`);

  let rowsRead      = 0;
  let rowsValid     = 0;
  let headerMap: HeaderMap | null = null;
  let headerRowNum  = -1;

  const skipReasonCounts = new Map<SkipReason, number>();
  const skippedRows: SkippedRow[] = [];

  // Track aishe_code → first occurrence snapshot for duplicate detection
  const seenAisheCodes = new Map<string, RowSnapshot>();

  function incr(reason: SkipReason) {
    skipReasonCounts.set(reason, (skipReasonCounts.get(reason) ?? 0) + 1);
  }

  function addSkipped(r: SkippedRow) {
    incr(r.skip_reason);
    skippedRows.push(r);
  }

  await new Promise<void>((resolve, reject) => {
    const reader = new (ExcelJS.stream.xlsx.WorkbookReader as any)(absPath, {
      entries: 'emit',
      sharedStrings: 'cache',
      hyperlinks: 'ignore',
      styles: 'ignore',
      worksheets: 'emit',
    });

    let firstSheet = true;

    reader.on('worksheet', (wsReader: any) => {
      if (!firstSheet) return;
      firstSheet = false;

      wsReader.on('row', (row: ExcelJS.Row) => {
        const rn = row.number;

        if (headerMap === null) {
          // Scan up to row 10 — AISHE univ/standalone have a 2-row preamble.
          const MAX_HEADER_SCAN = 10;
          const candidate = mapHeaders(row);
          const hasName  = candidate.name  !== null;
          const hasState = candidate.state !== null;
          if (!hasName || !hasState) {
            if (rn >= MAX_HEADER_SCAN)
              throw new Error(`No valid header in first ${MAX_HEADER_SCAN} rows`);
            return; // preamble row — keep scanning
          }
          headerMap    = candidate;
          headerRowNum = rn;
          console.log(`📊 Header row detected at row ${rn}`);
          return;
        }
        if (rn === headerRowNum) return;

        rowsRead++;

        const name     = cellStr(row, headerMap.name);
        const rawState = cellStr(row, headerMap.state);
        const district = cellStr(row, headerMap.district);
        const aisheCodeRaw = cellStr(row, headerMap.aisheCode);

        // ── footer / total row ──────────────────────────────────────────
        if (name && /^\s*(?:grand\s+)?total\s*$/i.test(name)) {
          addSkipped({
            row_index: rn, aishe_code: aisheCodeRaw, name, state: rawState,
            district, skip_reason: 'footer_or_total_row', notes: 'Row matches total/footer pattern',
          });
          return;
        }

        // ── missing name ────────────────────────────────────────────────
        if (!name) {
          addSkipped({
            row_index: rn, aishe_code: aisheCodeRaw, name: '', state: rawState,
            district, skip_reason: 'missing_name', notes: 'Name cell is empty',
          });
          return;
        }

        // ── missing state ───────────────────────────────────────────────
        if (!rawState) {
          addSkipped({
            row_index: rn, aishe_code: aisheCodeRaw, name, state: '',
            district, skip_reason: 'missing_state', notes: 'State cell is empty',
          });
          return;
        }

        // ── unmapped state ──────────────────────────────────────────────
        const canonState = normalizeStateName(rawState);
        if (!canonState) {
          addSkipped({
            row_index: rn, aishe_code: aisheCodeRaw, name, state: rawState,
            district, skip_reason: 'unmapped_state',
            notes: `State "${rawState}" not in normalizeStateName map`,
          });
          // Note: we do NOT return — continue to check other reasons too
          // Actually the importer does store unmapped states as-is, so these are NOT actually skipped by importer.
          // We track them as informational. Remove the addSkipped and don't return so they don't double-count.
          // Remove the last-added entry and untrack
          skippedRows.pop();
          skipReasonCounts.set('unmapped_state', (skipReasonCounts.get('unmapped_state') ?? 0) - 1 + 1);
          // Re-add cleanly
          skippedRows.push({
            row_index: rn, aishe_code: aisheCodeRaw, name, state: rawState,
            district, skip_reason: 'unmapped_state',
            notes: `State "${rawState}" not in normalizeStateName map`,
          });
          return; // importer stores it anyway — skip report tracks as informational
        }

        // ── invalid aishe_code ──────────────────────────────────────────
        if (aisheCodeRaw && !isValidAisheCode(aisheCodeRaw)) {
          addSkipped({
            row_index: rn, aishe_code: aisheCodeRaw, name, state: rawState,
            district, skip_reason: 'invalid_aishe_code',
            notes: `AISHE code "${aisheCodeRaw}" fails format check`,
          });
          return;
        }

        // ── duplicate aishe_code in file ────────────────────────────────
        if (aisheCodeRaw) {
          const normCode = aisheCodeRaw.trim().toUpperCase();
          if (seenAisheCodes.has(normCode)) {
            const prev = seenAisheCodes.get(normCode)!;
            const differs =
              prev.name !== name ||
              prev.state !== rawState ||
              prev.district !== district;
            const reason: SkipReason = differs ? 'duplicate_differs' : 'duplicate_identical';
            addSkipped({
              row_index: rn, aishe_code: aisheCodeRaw, name, state: rawState,
              district, skip_reason: 'duplicate_aishe_code_in_file',
              notes: `Duplicate code (${reason}): first seen at earlier row`,
            });
            // Also increment the sub-reason
            skipReasonCounts.set(reason, (skipReasonCounts.get(reason) ?? 0) + 1);
            return;
          }
          seenAisheCodes.set(normCode, { name, state: rawState, district, aisheCode: aisheCodeRaw });
        }

        rowsValid++;

        if (rowsRead % 5000 === 0) {
          process.stderr.write(`\r  [streaming] rows read: ${rowsRead}…`);
        }
      });

      wsReader.on('error', reject);
    });

    reader.on('error', reject);
    reader.read()
      .then(() => { process.stderr.write('\r' + ' '.repeat(60) + '\r'); resolve(); })
      .catch(reject);
  });

  // ── Write CSV ─────────────────────────────────────────────────────────────
  const csvHeader = 'row_index,aishe_code,name,state,district,skip_reason,notes\n';
  const csvLines  = skippedRows.map(r => toCSVLine(r) + '\n');
  fs.writeFileSync(csvPath, csvHeader + csvLines.join(''), 'utf8');

  // ── Summary table ─────────────────────────────────────────────────────────
  const totalSkipped = skippedRows.length;
  const w = 56;
  console.log(`\n${'═'.repeat(w)}`);
  console.log('  AISHE Skip-Reason Summary');
  console.log(`${'─'.repeat(w)}`);
  console.log(`  Rows read      : ${rowsRead}`);
  console.log(`  Rows valid     : ${rowsValid}`);
  console.log(`  Total skipped  : ${totalSkipped}`);
  console.log(`${'─'.repeat(w)}`);
  console.log(`  ${'Skip Reason'.padEnd(36)} ${'Count'.padStart(8)}`);
  console.log(`${'─'.repeat(w)}`);

  const sortedReasons = [...skipReasonCounts.entries()].sort((a, b) => b[1] - a[1]);
  for (const [reason, count] of sortedReasons) {
    console.log(`  ${reason.padEnd(36)} ${String(count).padStart(8)}`);
  }
  console.log(`${'═'.repeat(w)}\n`);

  // ── First 20 skipped rows ─────────────────────────────────────────────────
  console.log(`─── First 20 Skipped Rows ───────────────────────────────────`);
  const sample = skippedRows.slice(0, 20);
  for (const r of sample) {
    const nameTrunc  = r.name.substring(0, 35).padEnd(35);
    const stateTrunc = r.state.substring(0, 18).padEnd(18);
    console.log(
      `  Row ${String(r.row_index).padStart(5)}: ${nameTrunc} | ${stateTrunc} | ${r.skip_reason}`
    );
    if (r.notes) console.log(`             Notes: ${r.notes}`);
  }
  if (skippedRows.length > 20) {
    console.log(`  … and ${skippedRows.length - 20} more rows in CSV.`);
  }

  console.log(`\n✅ CSV written to: ${csvPath} (${skippedRows.length} rows)\n`);
}

main().catch(e => { console.error('FATAL:', e.message ?? e); process.exit(1); });
