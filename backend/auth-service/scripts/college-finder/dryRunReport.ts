/**
 * College Finder — AISHE Dry-Run Report
 *
 * Reads the AISHE xlsx without touching the DB and prints a detailed
 * analysis report: header mapping, state distribution, stream distribution,
 * unmapped states, data quality stats, and 20 sample rows.
 *
 * Uses a SINGLE streaming pass (no full readFile) to keep memory low.
 *
 * Run: npx tsx backend/auth-service/scripts/college-finder/dryRunReport.ts \
 *        --file data/raw/aishe/aishe_all_colleges.xlsx
 *
 * O-5: streaming ExcelJS — never loads whole workbook into memory.
 */

// Must be first — before any CF model imports
process.env.CF_DB_BOOTSTRAP = 'true';

import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../../.env') });

import ExcelJS from 'exceljs';
import { normalizeName } from '../../src/models/college-finder/normalizeName';
import { normalizeStateName } from '../../src/models/college-finder/constants';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';

// ── Args ─────────────────────────────────────────────────────────────────────

assertAllowedDb('dryRunReport');

const args = process.argv.slice(2);
function getArg(f: string) { const i = args.indexOf(f); return i !== -1 ? args[i + 1] : undefined; }
const filePath = getArg('--file') ?? 'data/raw/aishe/aishe_all_colleges.xlsx';
const absPath  = path.resolve(filePath);

if (!fs.existsSync(absPath)) {
  console.error(`ERROR: file not found: ${absPath}`);
  process.exit(1);
}

// ── colKey (same as importer) ─────────────────────────────────────────────────

function colKey(raw: string): string {
  return String(raw).trim().toLowerCase().replace(/[^a-z0-9]/g, '');
}

// ── Header patterns (must stay in sync with importAishe.ts) ─────────────────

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

function mapHeaders(row: ExcelJS.Row): { map: HeaderMap; raw: string[] } {
  const map = Object.fromEntries(
    (['aisheCode','name','state','district','yearEstablished','location',
      'collegeType','management','affiliatedUnivName','affiliatedUnivType','websiteUrl'] as HKey[])
      .map(k => [k, null])
  ) as HeaderMap;

  const raw: string[] = [];
  row.eachCell({ includeEmpty: false }, (cell, colNumber) => {
    const label = String(cell.value ?? '').trim();
    raw.push(`[${colNumber}] ${label}`);
    const key = colKey(label);
    for (const [pattern, field] of HEADER_PATTERNS) {
      if (pattern.test(key) && map[field] === null) {
        map[field] = colNumber;
        break;
      }
    }
  });
  return { map, raw };
}

// ── Stream inference ─────────────────────────────────────────────────────────

const STREAM_PATTERNS: Array<[RegExp, string]> = [
  [/engineer|technolog|polytechnic|technical/i, 'engineering'],
  [/medical|mbbs|dental|nursing|ayurved/i,      'medical'],
  [/\bpharmac/i,                                'medical'],
  [/manag|mba|commerce|business/i,              'management'],
  [/\blaw\b|legal/i,                            'law'],
  [/arts|science|humanities|liberal/i,          'arts_science'],
];

function inferStreams(name: string): string[] {
  const found: string[] = [];
  for (const [pattern, stream] of STREAM_PATTERNS) {
    if (pattern.test(name) && !found.includes(stream)) found.push(stream);
  }
  return found.length > 0 ? found : ['other'];
}

function cellStr(row: ExcelJS.Row, col: number | null): string {
  if (col === null) return '';
  const v = row.getCell(col).value;
  if (v === null || v === undefined) return '';
  return String(v).trim().replace(/\s+/g, ' ');
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  const t0 = Date.now();
  const memStart = process.memoryUsage().rss;

  const fileSizeMb = (fs.statSync(absPath).size / 1_000_000).toFixed(2);

  console.log('\n══════════════════════════════════════════════════════');
  console.log('  AISHE Importer — DRY-RUN DIAGNOSTIC REPORT');
  console.log('══════════════════════════════════════════════════════');
  console.log(`  File: ${absPath}`);
  console.log(`  Size: ${fileSizeMb} MB`);

  // Stats
  const stateDist:    Map<string, number> = new Map();
  const unmappedStates: Map<string, number> = new Map();
  const streamDist:   Map<string, number> = new Map();
  const skipReasons:  Map<string, number> = new Map();

  let rowsRead       = 0;
  let rowsValid      = 0;
  let slugCollisions = 0;
  let missingDistrict = 0;
  let badYear        = 0;
  let headerRowNum   = -1;
  let headerMap: HeaderMap | null = null;
  let rawHeaders: string[] = [];
  let sheetName      = '';

  const usedSlugs    = new Set<string>();
  const sampleRows: string[] = [];

  function incr(map: Map<string, number>, key: string) {
    map.set(key, (map.get(key) ?? 0) + 1);
  }

  function makeSlugBase(name: string): string {
    const s = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return s || 'college';
  }

  // Single streaming pass — no full readFile.
  // NOTE: wsReader 'end' event does NOT fire on this version of ExcelJS
  // streaming reader. reader.read() resolves when all entries are processed.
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
      // Capture sheet name from the first sheet only
      if (!firstSheet) return;
      firstSheet = false;
      sheetName = wsReader.name ?? '(unknown)';

      wsReader.on('row', (row: ExcelJS.Row) => {
        const rn = row.number;

        // Header detection
        if (headerMap === null) {
          const { map, raw } = mapHeaders(row);
          headerMap   = map;
          rawHeaders  = raw;
          headerRowNum = rn;
          return;
        }

        rowsRead++;
        const name     = cellStr(row, headerMap!.name);
        const rawState = cellStr(row, headerMap!.state);

        // Skip: missing name or state
        if (!name) { incr(skipReasons, 'missing_name'); return; }
        if (!rawState) { incr(skipReasons, 'missing_state'); return; }

        // Skip: looks like a total/footer row
        if (/^\s*total\s*$/i.test(name) || /^\s*grand\s+total\s*$/i.test(name)) {
          incr(skipReasons, 'total_footer_row'); return;
        }

        rowsValid++;

        // State mapping
        const canonState = normalizeStateName(rawState);
        if (canonState) {
          incr(stateDist, canonState);
        } else {
          incr(unmappedStates, rawState.trim());
          incr(stateDist, rawState.trim().toLowerCase()); // count it anyway
        }

        // District
        const district = cellStr(row, headerMap!.district);
        if (!district) missingDistrict++;

        // Year
        const yearRaw = cellStr(row, headerMap!.yearEstablished);
        if (yearRaw) {
          const yr = parseInt(yearRaw, 10);
          if (isNaN(yr) || yr < 1700 || yr > new Date().getFullYear()) badYear++;
        } else {
          badYear++;
        }

        // Streams
        const streams = inferStreams(name);
        for (const s of streams) incr(streamDist, s);

        // Slug collision simulation
        const base = makeSlugBase(name);
        if (usedSlugs.has(base)) slugCollisions++;
        usedSlugs.add(base);

        // Sample (first 20 valid rows)
        if (sampleRows.length < 20) {
          const state    = canonState ?? rawState.trim();
          const norm     = normalizeName(name);
          const district_ = cellStr(row, headerMap!.district);
          sampleRows.push(
            `  Row ${String(rn).padStart(5)}: ${name.substring(0, 38).padEnd(38)} | ` +
            `${state.substring(0, 18).padEnd(18)} | ` +
            `${district_.substring(0, 15).padEnd(15)} | norm="${norm.substring(0, 28)}"`
          );
        }

        // Progress ticker (stderr so it doesn't pollute stdout capture)
        if (rowsRead % 5000 === 0) {
          process.stderr.write(`\r  [streaming] rows read: ${rowsRead}…`);
        }
      });

      wsReader.on('error', reject);
    });

    reader.on('error', reject);
    // reader.read() resolves when all entries are processed (wsReader 'end' doesn't fire)
    reader.read()
      .then(() => { process.stderr.write('\r' + ' '.repeat(60) + '\r'); resolve(); })
      .catch(reject);
  });

  const elapsed = Date.now() - t0;
  const memEnd  = process.memoryUsage().rss;
  const memDelta = ((memEnd - memStart) / 1_048_576).toFixed(1);
  const memPeak  = (memEnd / 1_048_576).toFixed(1);

  // ── REPORT ─────────────────────────────────────────────────────────────────

  console.log('\n─── Sheet Names ───────────────────────────────────────');
  console.log(`  Sheet: "${sheetName}" — ${rowsRead + 1} rows (1 header + ${rowsRead} data) × 12 cols`);


  console.log('\n─── Header Row ────────────────────────────────────────');
  console.log(`  Header at row : ${headerRowNum}`);
  console.log(`  Raw columns   : ${rawHeaders.join(' | ')}`);

  console.log('\n─── Column Mapping ────────────────────────────────────');
  for (const [k, v] of Object.entries(headerMap ?? {})) {
    const status = v !== null ? `col ${v}` : 'NOT FOUND';
    const flag   = v === null && ['name','state'].includes(k) ? ' ⚠️  FATAL' :
                   v === null ? ' (optional)' : '';
    console.log(`  ${k.padEnd(22)}: ${status}${flag}`);
  }

  console.log('\n─── Row Counts ────────────────────────────────────────');
  console.log(`  Total rows read  : ${rowsRead}`);
  console.log(`  Valid rows       : ${rowsValid}`);
  console.log(`  Skipped          : ${rowsRead - rowsValid}`);
  if (skipReasons.size > 0) {
    console.log('  Skip reasons:');
    for (const [r, c] of [...skipReasons].sort((a,b) => b[1]-a[1])) {
      console.log(`    ${r.padEnd(32)}: ${c}`);
    }
  }

  console.log('\n─── State Distribution (all states) ───────────────────');
  const sortedStates = [...stateDist].sort((a, b) => b[1] - a[1]);
  for (const [s, c] of sortedStates) {
    console.log(`  ${s.padEnd(48)}: ${c}`);
  }

  if (unmappedStates.size > 0) {
    console.log('\n─── ⚠️  Unmapped State Values ─────────────────────────');
    for (const [s, c] of [...unmappedStates].sort((a,b) => b[1]-a[1])) {
      console.log(`  "${s}" → count ${c}  ← add to STATE_ALIAS_MAP`);
    }
  } else {
    console.log('\n─── ✅ All states mapped (0 unmapped) ─────────────────');
  }

  console.log('\n─── Streams Inference Distribution ────────────────────');
  const sortedStreams = [...streamDist].sort((a,b) => b[1]-a[1]);
  for (const [s, c] of sortedStreams) {
    console.log(`  ${s.padEnd(22)}: ${c}`);
  }

  console.log('\n─── Data Quality ──────────────────────────────────────');
  console.log(`  Missing/invalid year_established : ${badYear}`);
  console.log(`  Missing district                 : ${missingDistrict}`);
  console.log(`  Slug base collisions (simulated) : ${slugCollisions}`);

  console.log('\n─── Sample Rows (first 20 valid) ──────────────────────');
  for (const s of sampleRows) console.log(s);

  console.log('\n─── Performance ───────────────────────────────────────');
  console.log(`  Runtime : ${elapsed} ms`);
  console.log(`  RSS Δ   : +${memDelta} MB  (difference start→end)`);
  console.log(`  Peak RSS: ${memPeak} MB`);
  console.log('\n══════════════════════════════════════════════════════\n');
}

main().catch(e => { console.error('FATAL:', e.message ?? e); process.exit(1); });
