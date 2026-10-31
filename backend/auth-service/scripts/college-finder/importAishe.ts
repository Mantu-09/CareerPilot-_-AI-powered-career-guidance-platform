#!/usr/bin/env node
/**
 * College Finder — AISHE College Importer
 *
 * Idempotent import of AISHE college data from an Excel (.xlsx) file into
 * cf_colleges.  Uses the ExcelJS streaming WorkbookReader so the entire
 * workbook is never loaded into memory.
 *
 * Usage:
 *   npx tsx backend/auth-service/scripts/college-finder/importAishe.ts \
 *     --file data/raw/aishe/aishe_colleges.xlsx \
 *     [--category college|university|standalone] \
 *     [--dry-run] \
 *     [--limit N] \
 *     [--batch-size N]
 *
 * Production safety:
 *   The script refuses to run unless --allow-production is passed AND the
 *   operator confirms the DB host name interactively, whenever:
 *   - DB host is not localhost/127.0.0.1/::1, OR
 *   - NODE_ENV === 'production'
 *
 * CF_DB_BOOTSTRAP is set to 'true' before any CF model imports so the rollout
 * gate in index.ts is satisfied regardless of NODE_ENV.
 *
 * Overrides observed:
 *   O-5: ExcelJS streaming reader; hashed with stream (never readFileSync all);
 *        batched upserts; no unbounded in-memory caches.
 *   O-8: All raw SQL via selectRows / execStatement from db-helpers.
 *   O-9: CF_DB_BOOTSTRAP=true is set internally; never removed.
 */

// ─── MUST be first — before any CF model imports ────────────────────────────
process.env.CF_DB_BOOTSTRAP = 'true';

import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import readline from 'readline';
import dotenv from 'dotenv';

// Load env: auth-service root first, then project root
dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../../.env') });

import ExcelJS from 'exceljs';
import slugify from 'slugify';
import { v4 as uuidv4 } from 'uuid';

import { normalizeName } from '../../src/models/college-finder/normalizeName';
import { normalizeStateName } from '../../src/models/college-finder/constants';
import { selectRows, execStatement } from '../../src/models/college-finder/db-helpers';

// ─── CLI arg parsing ─────────────────────────────────────────────────────────

const args = process.argv.slice(2);

function getArg(flag: string): string | undefined {
  const idx = args.indexOf(flag);
  return idx !== -1 ? args[idx + 1] : undefined;
}
function hasFlag(flag: string): boolean { return args.includes(flag); }

const filePath    = getArg('--file');
const categoryArg = (getArg('--category') ?? 'college') as 'college' | 'university' | 'standalone';
const dryRun      = hasFlag('--dry-run');
const limitArg    = getArg('--limit');
const batchArg    = getArg('--batch-size');
const allowProd   = hasFlag('--allow-production');

const LIMIT      = limitArg ? parseInt(limitArg, 10) : Infinity;
const BATCH_SIZE = batchArg ? parseInt(batchArg, 10) : 500;

if (!filePath) {
  console.error('ERROR: --file <path> is required');
  process.exit(1);
}
if (!fs.existsSync(filePath)) {
  console.error(`ERROR: file not found: ${filePath}`);
  process.exit(1);
}
if (!(['college', 'university', 'standalone'] as string[]).includes(categoryArg)) {
  console.error('ERROR: --category must be one of college|university|standalone');
  process.exit(1);
}

// ─── DB config ───────────────────────────────────────────────────────────────

const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = process.env.DB_PORT || '5432';
const dbName = process.env.DB_NAME || process.env.DB_DATABASE || 'postgres';
const LOCAL_HOSTS_SET = new Set(['localhost', '127.0.0.1', '::1']);
const isNonLocal = !LOCAL_HOSTS_SET.has((dbHost || 'localhost').trim().toLowerCase());

// ─── Production safety ────────────────────────────────────────────────────────

async function confirmHost(): Promise<boolean> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise(resolve => {
    rl.question(`\nType the DB host to confirm (${dbHost}): `, answer => {
      rl.close();
      resolve(answer.trim() === dbHost.trim());
    });
  });
}

async function productionSafetyCheck(): Promise<void> {
  console.log(`\n${'═'.repeat(60)}`);
  console.log('  AISHE Importer — Target Database');
  console.log(`  Host : ${dbHost}:${dbPort}`);
  console.log(`  DB   : ${dbName}`);
  console.log(`  Mode : ${dryRun ? 'DRY-RUN (no writes)' : 'LIVE WRITE'}`);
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


// ─── Streaming file hash ─────────────────────────────────────────────────────

/** Compute sha256 of a file using a stream — never loads whole file (O-5). */
function hashFileStream(fp: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    fs.createReadStream(fp)
      .on('data', d => hash.update(d))
      .on('end', () => resolve(hash.digest('hex')))
      .on('error', reject);
  });
}

// ─── Header mapping ───────────────────────────────────────────────────────────

/**
 * Tolerant column key — trim, lowercase, strip all non-alphanumeric.
 * Handles column name variants across AISHE releases.
 */
function colKey(raw: string): string {
  return String(raw).trim().toLowerCase().replace(/[^a-z0-9]/g, '');
}

interface HeaderMap {
  aisheCode:          number | null;
  name:               number | null;
  state:              number | null;
  district:           number | null;
  yearEstablished:    number | null;
  location:           number | null;
  collegeType:        number | null;
  management:         number | null;
  affiliatedUnivName: number | null;
  affiliatedUnivType: number | null;
  websiteUrl:         number | null;
}

/** Ordered patterns — first match wins.
 *  Keys are produced by colKey() = trim+lowercase+strip non-alphanumeric.
 *  Patterns must match after that transformation.
 *
 *  Known quirks in AISHE data:
 *    "Manegement"         → colKey = "manegement"  (typo in source)
 *    "University Name"    → colKey = "universityname"
 *    "University Type"    → colKey = "universitytype"
 *    "University Aishe Code" → colKey = "universityaishecode" (skip — not needed)
 */
const HEADER_PATTERNS: Array<[RegExp, keyof HeaderMap]> = [
  // AISHE Code — must come before generic 'aishe' to avoid matching univ AISHE code
  [/^aishecode$|^collegecode$|^institutioncode$/, 'aisheCode'],
  // Name
  [/^institutionname$|^collegename$|^name$|^college$/, 'name'],
  // State
  [/^statename$|^state$/,                               'state'],
  // District
  [/^districtname$|^district$/,                         'district'],
  // Year
  [/yearofestablish|yearestab|^estd$|^established$/,   'yearEstablished'],
  // Location
  [/^locationtype$|^location$/,                         'location'],
  // College type
  [/collegetype|institutiontype|standalonetype|^type$/, 'collegeType'],
  // Management — includes "manegement" typo variant (colKey strips spaces/symbols)
  [/^managementtype$|^management$|^manegement$|^managment$/,  'management'],
  // Affiliated university name — "University Name" in AISHE
  [/affiliateduniversityname|affiliatedunivname|^universityname$/,  'affiliatedUnivName'],
  // Affiliated university type — "University Type" in AISHE
  [/affiliateduniversitytype|affiliatedunivtype|^universitytype$/,  'affiliatedUnivType'],
  // Website URL (store for future use; not imported to DB today)
  [/^website$|^websiteurl$|^url$/,                      'websiteUrl'],
];

function mapHeaders(row: ExcelJS.Row): HeaderMap {
  const map: HeaderMap = {
    aisheCode: null, name: null, state: null, district: null,
    yearEstablished: null, location: null, collegeType: null,
    management: null, affiliatedUnivName: null, affiliatedUnivType: null,
    websiteUrl: null,
  };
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

/** Returns a list of column names that failed to map. */
function validateHeaders(map: HeaderMap): { fatal: string[]; warn: string[] } {
  const fatal: string[] = [];
  const warn:  string[] = [];
  if (map.name  === null) fatal.push('Name (Institution Name / College Name)');
  if (map.state === null) fatal.push('State (State Name)');
  if (map.aisheCode === null) warn.push('AISHE Code');
  return { fatal, warn };
}

// ─── Stream inference ─────────────────────────────────────────────────────────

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

// ─── Slug generation ──────────────────────────────────────────────────────────

function makeBaseSlug(name: string): string {
  const s = slugify(name, { lower: true, strict: true });
  return s || 'college';
}

function buildUniqueSlug(base: string, aisheCode: string | null, usedSlugs: Set<string>): string {
  if (!usedSlugs.has(base)) return base;
  // First collision: try appending aishe_code
  if (aisheCode) {
    const withCode = `${base}-${slugify(aisheCode, { lower: true, strict: true })}`;
    if (!usedSlugs.has(withCode)) return withCode;
  }
  // Numeric suffix fallback
  for (let i = 2; i < 10_000; i++) {
    const candidate = `${base}-${i}`;
    if (!usedSlugs.has(candidate)) return candidate;
  }
  return `${base}-${Date.now()}`;
}

// ─── Row parsing ──────────────────────────────────────────────────────────────

interface ParsedRow {
  aisheCode:          string | null;
  name:               string;
  nameNormalized:     string;
  state:              string;
  district:           string;
  yearEstablished:    number | null;
  collegeType:        string | null;
  management:         string | null;
  affiliatedUnivName: string | null;
  affiliatedUnivType: string | null;
  streams:            string[];
  streamsSource:      'verified' | 'inferred_from_name';
  rowIndex:           number;
}

function cellStr(row: ExcelJS.Row, col: number | null): string {
  if (col === null) return '';
  const v = row.getCell(col).value;
  if (v === null || v === undefined) return '';
  return String(v).trim().replace(/\s+/g, ' ');
}

function parseRow(row: ExcelJS.Row, headers: HeaderMap, rowIndex: number): ParsedRow | null {
  const name     = cellStr(row, headers.name);
  const rawState = cellStr(row, headers.state);
  const district = cellStr(row, headers.district);

  // Required: name and state must be non-empty
  if (!name || !rawState) return null;

  const state = normalizeStateName(rawState) ?? rawState.trim();

  const aisheCodeRaw = cellStr(row, headers.aisheCode);
  const aisheCode    = aisheCodeRaw || null;

  const yearRaw = cellStr(row, headers.yearEstablished);
  const yearInt = yearRaw ? parseInt(yearRaw, 10) : NaN;
  const yearEstablished = (!isNaN(yearInt) && yearInt > 1700 && yearInt <= new Date().getFullYear())
    ? yearInt : null;

  return {
    aisheCode,
    name,
    nameNormalized:  normalizeName(name),
    state,
    district,
    yearEstablished,
    collegeType:        cellStr(row, headers.collegeType)    || null,
    management:         cellStr(row, headers.management)     || null,
    affiliatedUnivName: cellStr(row, headers.affiliatedUnivName) || null,
    affiliatedUnivType: cellStr(row, headers.affiliatedUnivType) || null,
    streams:      inferStreams(name),
    streamsSource: 'inferred_from_name',
    rowIndex,
  };
}

// ─── Completeness score ───────────────────────────────────────────────────────

function computeScore(r: ParsedRow): number {
  let s = 0;
  if (r.aisheCode)          s += 20;
  if (r.state)              s += 10;
  if (r.district)           s += 10;
  if (r.yearEstablished)    s += 10;
  if (r.collegeType)        s += 10;
  if (r.management)         s += 10;
  if (r.affiliatedUnivName) s += 10;
  if (!r.streams.includes('other')) s += 10;
  if (r.name.length > 5)   s += 10;
  return Math.min(s, 100);
}

// ─── Array helpers ────────────────────────────────────────────────────────────

/**
 * Convert a JS string array to a PostgreSQL array literal, e.g.:
 *   ['engineering', 'medical'] → '{engineering,medical}'
 * Used for text[] columns (cf_colleges.streams) in raw SQL replacements.
 * Values are escaped by replacing backslashes and double-quotes.
 */
function toPostgresArray(arr: string[]): string {
  const escaped = arr.map(s => `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`);
  return `{${escaped.join(',')}}`;
}

// ─── Diff ─────────────────────────────────────────────────────────────────────

function diffFields(
  existing: Record<string, any>,
  incoming: Record<string, any>,
): Record<string, any> {
  const changed: Record<string, any> = {};
  for (const [key, newVal] of Object.entries(incoming)) {
    const oldVal = existing[key];
    if (Array.isArray(newVal)) {
      if (JSON.stringify(oldVal) !== JSON.stringify(newVal)) changed[key] = newVal;
    } else if (oldVal !== newVal) {
      changed[key] = newVal;
    }
  }
  return changed;
}

// ─── Upsert ───────────────────────────────────────────────────────────────────

interface UpsertResult {
  action: 'inserted' | 'updated' | 'skipped';
  id: string;
  slug: string;
}

const SELECT_COLS = `
  id, slug, name, name_normalized, state, district,
  year_established, college_type, management,
  affiliated_university_name, affiliated_university_type,
  streams, streams_source, institution_category, data_completeness_score
`.trim();

async function upsertCollege(
  seq: any,
  row: ParsedRow,
  category: string,
  dryRun: boolean,
  usedSlugs: Set<string>,
): Promise<UpsertResult> {
  // 1. Look up by aishe_code
  let existingRows: any[] = [];
  if (row.aisheCode) {
    existingRows = await selectRows<any>(
      seq,
      `SELECT ${SELECT_COLS} FROM cf_colleges WHERE aishe_code = :code LIMIT 1`,
      { code: row.aisheCode },
    );
  }

  // 2. Fallback: match by name_normalized + state
  if (existingRows.length === 0) {
    existingRows = await selectRows<any>(
      seq,
      `SELECT ${SELECT_COLS} FROM cf_colleges
       WHERE name_normalized = :norm AND state = :state LIMIT 1`,
      { norm: row.nameNormalized, state: row.state },
    );
  }

  const incoming: Record<string, any> = {
    name:                       row.name,
    name_normalized:            row.nameNormalized,
    state:                      row.state,
    district:                   row.district,
    year_established:           row.yearEstablished,
    college_type:               row.collegeType,
    management:                 row.management,
    affiliated_university_name: row.affiliatedUnivName,
    affiliated_university_type: row.affiliatedUnivType,
    streams:                    row.streams,
    streams_source:             row.streamsSource,
    institution_category:       category,
    data_completeness_score:    computeScore(row),
  };

  if (existingRows.length > 0) {
    const existing = existingRows[0];
    const changed  = diffFields(existing, incoming);

    usedSlugs.add(existing.slug);

    if (Object.keys(changed).length === 0) {
      return { action: 'skipped', id: existing.id, slug: existing.slug };
    }

    if (!dryRun) {
      // Build parameterised SET clause — text[] columns need explicit cast
      const ARRAY_COLS = new Set(['streams']);
      const setClauses = Object.keys(changed)
        .map(k => ARRAY_COLS.has(k) ? `"${k}" = :p_${k}::text[]` : `"${k}" = :p_${k}`)
        .join(', ');
      const replacements: Record<string, any> = { p_id: existing.id };
      for (const [k, v] of Object.entries(changed)) {
        replacements[`p_${k}`] = Array.isArray(v) ? toPostgresArray(v) : v;
      }
      await execStatement(
        seq,
        `UPDATE cf_colleges SET ${setClauses}, updated_at = NOW() WHERE id = :p_id`,
        replacements,
      );
    }
    return { action: 'updated', id: existing.id, slug: existing.slug };
  }

  // INSERT
  const slugBase = makeBaseSlug(row.name);
  const slug     = buildUniqueSlug(slugBase, row.aisheCode, usedSlugs);
  const id       = uuidv4();
  usedSlugs.add(slug);

  if (!dryRun) {
    await execStatement(
      seq,
      `INSERT INTO cf_colleges (
        id, aishe_code, slug, name, name_normalized,
        state, district, year_established,
        institution_category, college_type, management,
        affiliated_university_name, affiliated_university_type,
        streams, streams_source, data_completeness_score,
        status, is_nirf_ranked, created_at, updated_at
      ) VALUES (
        :id, :aisheCode, :slug, :name, :nameNormalized,
        :state, :district, :yearEstablished,
        :institutionCategory, :collegeType, :management,
        :affiliatedUnivName, :affiliatedUnivType,
        :streams::text[], :streamsSource, :dataCompletenessScore,
        'active', false, NOW(), NOW()
      )`,
      {
        id,
        aisheCode:             row.aisheCode,
        slug,
        name:                  row.name,
        nameNormalized:        row.nameNormalized,
        state:                 row.state,
        district:              row.district,
        yearEstablished:       row.yearEstablished,
        institutionCategory:   category,
        collegeType:           row.collegeType,
        management:            row.management,
        affiliatedUnivName:    row.affiliatedUnivName,
        affiliatedUnivType:    row.affiliatedUnivType,
        streams:               toPostgresArray(row.streams),
        streamsSource:         row.streamsSource,
        dataCompletenessScore: computeScore(row),
      },
    );
  }

  return { action: 'inserted', id, slug };
}


// ─── Batch Upsert Acceleration ────────────────────────────────────────────────

async function processBatch(
  seq: any,
  batchRows: ParsedRow[],
  category: string,
  dryRun: boolean,
  usedSlugs: Set<string>,
): Promise<{
  inserted: number;
  updated: number;
  unchanged: number;
  skipped: number;
  errors: Array<{ row: number; message: string }>;
}> {
  let inserted  = 0;
  let updated   = 0;
  let unchanged = 0;
  let skipped   = 0;
  const errors: Array<{ row: number; message: string }> = [];

  if (batchRows.length === 0) {
    return { inserted, updated, unchanged, skipped, errors };
  }

  // 1. Bulk lookup by aishe_code
  const validCodes = batchRows.map(r => r.aisheCode).filter((c): c is string => Boolean(c));
  const existingMapByAishe = new Map<string, any>();

  if (validCodes.length > 0) {
    const existingByAishe = await selectRows<any>(
      seq,
      `SELECT ${SELECT_COLS} FROM cf_colleges WHERE aishe_code = ANY(:codes::text[])`,
      { codes: toPostgresArray(validCodes) },
    );
    for (const ex of existingByAishe) {
      existingMapByAishe.set(ex.aishe_code, ex);
    }
  }

  // 2. Fallback lookup by name_normalized + state for rows not matched by aishe_code
  const existingMapByNameState = new Map<string, any>();
  const notFoundByAishe = batchRows.filter(r => !r.aisheCode || !existingMapByAishe.has(r.aisheCode));

  if (notFoundByAishe.length > 0) {
    const names = Array.from(new Set(notFoundByAishe.map(r => r.nameNormalized)));
    try {
      const nameMatches = await selectRows<any>(
        seq,
        `SELECT ${SELECT_COLS} FROM cf_colleges WHERE name_normalized = ANY(:names::text[])`,
        { names: toPostgresArray(names) },
      );
      for (const ex of nameMatches) {
        existingMapByNameState.set(`${ex.name_normalized}:::${ex.state}`, ex);
      }
    } catch (err: any) {
      if (errors.length < 100) errors.push({ row: notFoundByAishe[0].rowIndex, message: err.message ?? String(err) });
    }
  }

  // 3. Classify each row
  const toInsert: Array<{ row: ParsedRow; id: string; slug: string }> = [];
  const toUpdate: Array<{ id: string; changed: Record<string, any>; row: ParsedRow }> = [];

  for (const row of batchRows) {
    const existing = (row.aisheCode ? existingMapByAishe.get(row.aisheCode) : null) ||
      existingMapByNameState.get(`${row.nameNormalized}:::${row.state}`);

    const incoming: Record<string, any> = {
      name:                       row.name,
      name_normalized:            row.nameNormalized,
      state:                      row.state,
      district:                   row.district,
      year_established:           row.yearEstablished,
      college_type:               row.collegeType,
      management:                 row.management,
      affiliated_university_name: row.affiliatedUnivName,
      affiliated_university_type: row.affiliatedUnivType,
      streams:                    row.streams,
      streams_source:             row.streamsSource,
      institution_category:       category,
      data_completeness_score:    computeScore(row),
    };

    if (existing) {
      usedSlugs.add(existing.slug);
      const changed = diffFields(existing, incoming);
      if (Object.keys(changed).length === 0) {
        unchanged++;
      } else {
        updated++;
        toUpdate.push({ id: existing.id, changed, row });
      }
    } else {
      const slugBase = makeBaseSlug(row.name);
      const slug     = buildUniqueSlug(slugBase, row.aisheCode, usedSlugs);
      const id       = uuidv4();
      usedSlugs.add(slug);
      inserted++;
      toInsert.push({ row, id, slug });
    }
  }

  // 4. Execute updates (if not dry-run)
  if (!dryRun && toUpdate.length > 0) {
    for (const u of toUpdate) {
      try {
        const ARRAY_COLS = new Set(['streams']);
        const setClauses = Object.keys(u.changed)
          .map(k => ARRAY_COLS.has(k) ? `"${k}" = :p_${k}::text[]` : `"${k}" = :p_${k}`)
          .join(', ');
        const replacements: Record<string, any> = { p_id: u.id };
        for (const [k, v] of Object.entries(u.changed)) {
          replacements[`p_${k}`] = Array.isArray(v) ? toPostgresArray(v) : v;
        }
        await execStatement(
          seq,
          `UPDATE cf_colleges SET ${setClauses}, updated_at = NOW() WHERE id = :p_id`,
          replacements,
        );
      } catch (err: any) {
        updated--;
        skipped++;
        if (errors.length < 100) errors.push({ row: u.row.rowIndex, message: err.message ?? String(err) });
      }
    }
  }

  // 5. Execute bulk inserts in chunks of 100 (if not dry-run)
  if (!dryRun && toInsert.length > 0) {
    const CHUNK_SIZE = 100;
    for (let c = 0; c < toInsert.length; c += CHUNK_SIZE) {
      const chunk = toInsert.slice(c, c + CHUNK_SIZE);
      const valuePlaceholders: string[] = [];
      const replacements: Record<string, any> = {};

      chunk.forEach((item, i) => {
        const { row, id, slug } = item;
        valuePlaceholders.push(`(
          :id_${i}, :aishe_${i}, :slug_${i}, :name_${i}, :norm_${i},
          :state_${i}, :dist_${i}, :yr_${i},
          :cat_${i}, :type_${i}, :mgmt_${i},
          :affN_${i}, :affT_${i},
          :str_${i}::text[], :strS_${i}, :score_${i},
          'active', false, NOW(), NOW()
        )`);
        replacements[`id_${i}`]   = id;
        replacements[`aishe_${i}`] = row.aisheCode;
        replacements[`slug_${i}`]  = slug;
        replacements[`name_${i}`]  = row.name;
        replacements[`norm_${i}`]  = row.nameNormalized;
        replacements[`state_${i}`] = row.state;
        replacements[`dist_${i}`]  = row.district;
        replacements[`yr_${i}`]    = row.yearEstablished;
        replacements[`cat_${i}`]   = category;
        replacements[`type_${i}`]  = row.collegeType;
        replacements[`mgmt_${i}`]  = row.management;
        replacements[`affN_${i}`]  = row.affiliatedUnivName;
        replacements[`affT_${i}`]  = row.affiliatedUnivType;
        replacements[`str_${i}`]   = toPostgresArray(row.streams);
        replacements[`strS_${i}`]  = row.streamsSource;
        replacements[`score_${i}`] = computeScore(row);
      });

      const sql = `INSERT INTO cf_colleges (
        id, aishe_code, slug, name, name_normalized,
        state, district, year_established,
        institution_category, college_type, management,
        affiliated_university_name, affiliated_university_type,
        streams, streams_source, data_completeness_score,
        status, is_nirf_ranked, created_at, updated_at
      ) VALUES ${valuePlaceholders.join(', ')}`;

      try {
        await execStatement(seq, sql, replacements);
      } catch (err: any) {
        // Fall back to row-by-row on error
        for (const item of chunk) {
          try {
            await upsertCollege(seq, item.row, category, dryRun, usedSlugs);
          } catch (rErr: any) {
            inserted--;
            skipped++;
            if (errors.length < 100) errors.push({ row: item.row.rowIndex, message: rErr.message ?? String(rErr) });
          }
        }
      }
    }
  }

  return { inserted, updated, unchanged, skipped, errors };
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  await productionSafetyCheck();

  // Load models (CF_DB_BOOTSTRAP is already 'true' from line 1 of this file)
  const seqModule = require('../../src/config/database');
  const seq = seqModule.default ?? seqModule;
  seq.options.logging = false;

  const { initCollegeFinderDb, CfSource, CfImportRun } =
    await import('../../src/models/college-finder/index');
  await initCollegeFinderDb(seq);

  // Streaming hash — never readFileSync the whole xlsx (O-5)
  const fileHash = await hashFileStream(filePath!);
  const fileName = path.basename(filePath!);

  const source = await CfSource.create({
    sourceName:   `AISHE ${categoryArg} import — ${fileName}`,
    documentType: 'aishe_college_list',
    retrievedAt:  new Date(),
    licenseNote:  'AISHE data released by Ministry of Education, Government of India',
    fileChecksum: fileHash,
  });

  const run = await CfImportRun.create({
    sourceType: 'aishe',
    fileName,
    status:     'running',
    dryRun,
  });

  console.log(`📂 File    : ${filePath}`);
  console.log(`📋 Category: ${categoryArg}`);
  console.log(`🔁 Batch   : ${BATCH_SIZE}`);
  console.log(`🔍 Limit   : ${LIMIT === Infinity ? 'none' : LIMIT}`);
  console.log(`✏️  Dry-run : ${dryRun}\n`);

  let rowsRead = 0;
  let inserted  = 0;
  let updated   = 0;
  let unchanged = 0;
  let skipped   = 0;  // parse failures + errors
  const errors: Array<{ row: number; message: string }> = [];

  // Pre-load existing slugs for collision detection
  const existingSlugs = await selectRows<{ slug: string }>(
    seq,
    'SELECT slug FROM cf_colleges',
  );
  const usedSlugs = new Set(existingSlugs.map(r => r.slug));

  // ── Phase 1: Synchronous streaming — collect all ParsedRow objects ───────
  // The row handler MUST be synchronous (no async/await inside).
  // reader.read() resolves when all xlsx bytes are consumed; wsReader 'end'
  // does NOT fire on this ExcelJS version (confirmed by _test_stream.ts).
  // ~52 k rows × ~200 bytes ≈ 10 MB — well within RAM budget (O-5).
  const allParsed: ParsedRow[] = [];
  let headerMap: HeaderMap | null = null;
  let headerRowNum = -1;
  let done = false; // set true when LIMIT reached

  await new Promise<void>((resolve, reject) => {
    const reader = new (ExcelJS.stream.xlsx.WorkbookReader as any)(filePath!, {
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

      // ── SYNCHRONOUS row handler — no async, no await ──────────────────
      wsReader.on('row', (row: ExcelJS.Row) => {
        if (done) return;
        const rn = row.number;

        if (headerMap === null) {
          // Scan up to row 10 for the real header row.
          // AISHE university/standalone files have a 2-row preamble
          // (row 1 = title, row 2 = export date) before actual column headers.
          const MAX_HEADER_SCAN = 10;
          const candidate = mapHeaders(row);
          const { fatal, warn } = validateHeaders(candidate);
          if (fatal.length > 0) {
            if (rn >= MAX_HEADER_SCAN) {
              reject(new Error(`No valid header row found in first ${MAX_HEADER_SCAN} rows. Missing: ${fatal.join(', ')}`));
            }
            // Preamble row — keep scanning for the real header
            return;
          }
          if (warn.length > 0) console.warn(`WARN: optional columns not found: ${warn.join(', ')}`);
          headerMap    = candidate;
          headerRowNum = rn;
          console.log(`📊 Header row detected at row ${rn}`);
          return;
        }

        if (rn === headerRowNum) return;

        if (rowsRead >= LIMIT) { done = true; return; }
        rowsRead++;

        const parsed = parseRow(row, headerMap!, rn);
        if (!parsed) { skipped++; return; }

        allParsed.push(parsed);
      });

      wsReader.on('error', reject);
    });

    reader.on('error', reject);

    // reader.read() resolves when all bytes consumed (wsReader 'end' never fires)
    reader.read().then(() => resolve()).catch(reject);
  });

  // ── Phase 2: Sequential batch processing (after streaming completes) ─────
  const totalBatches = Math.ceil(allParsed.length / BATCH_SIZE);
  process.stdout.write(
    `\n📦 Collected ${allParsed.length} valid rows. Processing in ${totalBatches} batch(es) of ${BATCH_SIZE}…\n`
  );

  for (let start = 0; start < allParsed.length; start += BATCH_SIZE) {
    const batchRows = allParsed.slice(start, start + BATCH_SIZE);
    const batchNum  = Math.floor(start / BATCH_SIZE) + 1;
    const res = await processBatch(seq, batchRows, categoryArg, dryRun, usedSlugs);
    inserted  += res.inserted;
    updated   += res.updated;
    unchanged += res.unchanged;
    skipped   += res.skipped;
    if (res.errors.length > 0 && errors.length < 100) {
      errors.push(...res.errors.slice(0, 100 - errors.length));
    }
    process.stdout.write(
      `\r  Batch ${batchNum}/${totalBatches} — read=${rowsRead} ins=${inserted} upd=${updated} unch=${unchanged} skp=${skipped} err=${errors.length}  `
    );
  }
  process.stdout.write('\n');

  // ── Row-accounting invariant ──────────────────────────────────────────────
  // rowsRead = rows attempted in streaming phase (parse failures already in skipped)
  // After batch processing: inserted + updated + unchanged + skipped = allParsed.length
  // Total: rowsRead = allParsed.length + (parse failures)
  // The invariant: inserted + updated + unchanged + skipped === rowsRead
  const accountedFor = inserted + updated + unchanged + skipped;
  const invariantOk  = accountedFor === rowsRead;
  if (!invariantOk) {
    console.error(
      `INVARIANT VIOLATION: rows_read=${rowsRead} !== ` +
      `inserted=${inserted} + updated=${updated} + unchanged=${unchanged} + skipped=${skipped} = ${accountedFor}`
    );
  }

  // Finalize run record
  const finalStatus: 'completed' | 'failed' =
    errors.length > 0 && inserted + updated === 0 ? 'failed' : 'completed';

  await run.update({
    status:     finalStatus,
    rowsRead,
    inserted,
    updated,
    unchanged,
    skipped,
    errors:     errors.length > 0 ? errors : null,
    finishedAt: new Date(),
  });

  const w = 50;
  console.log(`\n${'═'.repeat(w)}`);
  console.log(`  Import ${dryRun ? '(DRY-RUN) ' : ''}Summary`);
  console.log(`${'─'.repeat(w)}`);
  console.log(`  Rows read : ${rowsRead}`);
  console.log(`  Inserted  : ${inserted}`);
  console.log(`  Updated   : ${updated}`);
  console.log(`  Unchanged : ${unchanged}  (existed, no changes)`);
  console.log(`  Skipped   : ${skipped}  (parse failures + errors)`);
  console.log(`  Errors    : ${errors.length}`);
  console.log(`  Invariant : rows_read = inserted + updated + unchanged + skipped ${invariantOk ? '✅' : '❌'}`);
  console.log(`  Status    : ${finalStatus}`);
  console.log(`  Run ID    : ${run.id}`);
  console.log(`  Source ID : ${source.id}`);
  console.log(`${'═'.repeat(w)}\n`);

  if (errors.length > 0) {
    console.warn('First errors:');
    errors.slice(0, 5).forEach(e => console.warn(`  Row ${e.row}: ${e.message}`));
  }

  await seq.close();
  process.exit(finalStatus === 'failed' ? 1 : 0);
}

main().catch(err => {
  console.error('FATAL:', err);
  process.exit(1);
});
