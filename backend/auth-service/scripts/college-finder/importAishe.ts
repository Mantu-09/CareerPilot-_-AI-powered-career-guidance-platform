#!/usr/bin/env node
/**
 * College Finder — AISHE College Importer
 *
 * Idempotent import of AISHE college data from an Excel (.xlsx) file into
 * cf_colleges. Uses the ExcelJS streaming WorkbookReader so the entire
 * workbook is never loaded into memory.
 *
 * Usage:
 *   npx tsx backend/auth-service/scripts/college-finder/importAishe.ts \
 *     --file data/raw/aishe/aishe_all_colleges.xlsx \
 *     [--category college|university|standalone] \
 *     [--dry-run] \
 *     [--limit N] \
 *     [--batch-size N]
 *
 * Hard Database Safety Guard (Part A):
 *   assertAllowedDb() is enforced at startup. It verifies process.env.DB_HOST
 *   against CF_ALLOWED_DB_HOSTS. If unset, empty, or unlisted, it THROWS.
 *
 * Matching Rule (Part B):
 *   Every row is identified EXCLUSIVELY by aishe_code.
 *   - aishe_code exists in DB: update only fields that changed (or mark unchanged)
 *   - aishe_code does NOT exist in DB: INSERT new institution
 *   - aishe_code is empty: skipped with reason "missing_aishe_code"
 *   - category conflict: if existing row has a different institution_category,
 *     skip the row with reason "category_conflict" (never change category).
 *
 * Invariant:
 *   rows_read === inserted + updated + unchanged + skipped
 */

// ─── MUST be first — before any CF model imports ────────────────────────────
process.env.CF_DB_BOOTSTRAP = 'true';

import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import dotenv from 'dotenv';

// Load env: auth-service root first, then project root
dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../../.env') });

const devEnvLocal = path.join(__dirname, '../../.env.dev');
const devEnvRoot = path.join(__dirname, '../../../../.env.dev');
if (fs.existsSync(devEnvLocal)) dotenv.config({ path: devEnvLocal, override: true });
else if (fs.existsSync(devEnvRoot)) dotenv.config({ path: devEnvRoot, override: true });

import ExcelJS from 'exceljs';
import slugify from 'slugify';
import { v4 as uuidv4 } from 'uuid';

import { normalizeName } from '../../src/models/college-finder/normalizeName';
import { normalizeStateName } from '../../src/models/college-finder/constants';
import { selectRows, execStatement, assertAllowedDb } from '../../src/models/college-finder/db-helpers';

// ─── CLI helper functions ──────────────────────────────────────────────────
function getArg(flag: string): string | undefined {
  const a = process.argv.slice(2);
  const idx = a.indexOf(flag);
  return idx !== -1 ? a[idx + 1] : undefined;
}
function hasFlag(flag: string): boolean { return process.argv.slice(2).includes(flag); }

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

export interface HeaderMap {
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
  // Management — includes "manegement" typo variant
  [/^managementtype$|^management$|^manegement$|^managment$/,  'management'],
  // Affiliated university name — "University Name" in AISHE
  [/affiliateduniversityname|affiliatedunivname|^universityname$/,  'affiliatedUnivName'],
  // Affiliated university type — "University Type" in AISHE
  [/affiliateduniversitytype|affiliatedunivtype|^universitytype$/,  'affiliatedUnivType'],
  // Website URL (store for future use)
  [/^website$|^websiteurl$|^url$/,                      'websiteUrl'],
];

export function mapHeaders(row: ExcelJS.Row): HeaderMap {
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

export function validateHeaders(map: HeaderMap): { fatal: string[]; warn: string[] } {
  const fatal: string[] = [];
  const warn:  string[] = [];
  if (map.name  === null) fatal.push('Name (Institution Name / College Name)');
  if (map.state === null) fatal.push('State (State Name)');
  if (map.aisheCode === null) fatal.push('AISHE Code');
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

export function inferStreams(name: string): string[] {
  const found: string[] = [];
  for (const [pattern, stream] of STREAM_PATTERNS) {
    if (pattern.test(name) && !found.includes(stream)) found.push(stream);
  }
  return found.length > 0 ? found : ['other'];
}

// ─── Slug generation ──────────────────────────────────────────────────────────

export function makeBaseSlug(name: string): string {
  const s = slugify(name, { lower: true, strict: true });
  return s || 'college';
}

export function buildUniqueSlug(base: string, aisheCode: string | null, usedSlugs: Set<string>): string {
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

export interface ParsedRow {
  aisheCode:          string;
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

export type ParseRowResult =
  | { row: ParsedRow }
  | { skipped: true; reason: string };

function cellStr(row: ExcelJS.Row, col: number | null): string {
  if (col === null) return '';
  const v = row.getCell(col).value;
  if (v === null || v === undefined) return '';
  return String(v).trim().replace(/\s+/g, ' ');
}

export function parseRow(row: ExcelJS.Row, headers: HeaderMap, rowIndex: number): ParseRowResult {
  const name     = cellStr(row, headers.name);
  const rawState = cellStr(row, headers.state);
  const district = cellStr(row, headers.district);

  if (!name) return { skipped: true, reason: 'missing_name' };
  if (!rawState) return { skipped: true, reason: 'missing_state' };

  const aisheCodeRaw = cellStr(row, headers.aisheCode);
  if (!aisheCodeRaw || aisheCodeRaw.trim() === '') {
    return { skipped: true, reason: 'missing_aishe_code' };
  }

  const state = normalizeStateName(rawState) ?? rawState.trim();

  const yearRaw = cellStr(row, headers.yearEstablished);
  const yearInt = yearRaw ? parseInt(yearRaw, 10) : NaN;
  const yearEstablished = (!isNaN(yearInt) && yearInt > 1700 && yearInt <= new Date().getFullYear())
    ? yearInt : null;

  return {
    row: {
      aisheCode: aisheCodeRaw.trim(),
      name,
      nameNormalized: normalizeName(name),
      state,
      district,
      yearEstablished,
      collegeType: cellStr(row, headers.collegeType) || null,
      management: cellStr(row, headers.management) || null,
      affiliatedUnivName: cellStr(row, headers.affiliatedUnivName) || null,
      affiliatedUnivType: cellStr(row, headers.affiliatedUnivType) || null,
      streams: inferStreams(name),
      streamsSource: 'inferred_from_name',
      rowIndex,
    },
  };
}

// ─── Completeness score ───────────────────────────────────────────────────────

export function computeScore(r: ParsedRow): number {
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

export function toPostgresArray(arr: string[]): string {
  const escaped = arr.map(s => `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`);
  return `{${escaped.join(',')}}`;
}

// ─── Diff ─────────────────────────────────────────────────────────────────────

export function diffFields(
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

export interface UpsertResult {
  action: 'inserted' | 'updated' | 'unchanged' | 'skipped';
  id: string;
  slug: string;
  reason?: string;
}

const SELECT_COLS = `
  id, aishe_code, slug, name, name_normalized, state, district,
  year_established, college_type, management,
  affiliated_university_name, affiliated_university_type,
  streams, streams_source, institution_category, data_completeness_score
`.trim();

export async function upsertCollege(
  seq: any,
  row: ParsedRow,
  category: string,
  dryRun: boolean,
  usedSlugs: Set<string>,
  skipReasons?: Record<string, number>,
): Promise<UpsertResult> {
  // Look up EXCLUSIVELY by aishe_code — NEVER by name_normalized
  let existingRows: any[] = [];
  if (row.aisheCode) {
    existingRows = await selectRows<any>(
      seq,
      `SELECT ${SELECT_COLS} FROM cf_colleges WHERE aishe_code = :code LIMIT 1`,
      { code: row.aisheCode },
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

    // Category conflict check: NEVER change institution_category of an existing row
    if (existing.institution_category && existing.institution_category !== category) {
      if (skipReasons) skipReasons['category_conflict'] = (skipReasons['category_conflict'] || 0) + 1;
      return { action: 'skipped', id: existing.id, slug: existing.slug, reason: 'category_conflict' };
    }

    usedSlugs.add(existing.slug);
    const changed = diffFields(existing, incoming);

    if (Object.keys(changed).length === 0) {
      return { action: 'unchanged', id: existing.id, slug: existing.slug };
    }

    if (!dryRun) {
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

export async function processBatch(
  seq: any,
  batchRows: ParsedRow[],
  category: string,
  dryRun: boolean,
  usedSlugs: Set<string>,
  skipReasons: Record<string, number>,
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

  // 1. Bulk lookup EXCLUSIVELY by aishe_code
  const validCodes = batchRows.map(r => r.aisheCode).filter(Boolean);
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

  // 2. Classify each row (no fallback to name_normalized)
  const toInsert: Array<{ row: ParsedRow; id: string; slug: string }> = [];
  const toUpdate: Array<{ id: string; changed: Record<string, any>; row: ParsedRow }> = [];

  for (const row of batchRows) {
    const existing = existingMapByAishe.get(row.aisheCode);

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
      // Category conflict: NEVER overwrite an institution with a different category
      if (existing.institution_category && existing.institution_category !== category) {
        skipped++;
        skipReasons['category_conflict'] = (skipReasons['category_conflict'] || 0) + 1;
        continue;
      }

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

  // 3. Execute updates (if not dry-run)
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
        skipReasons['error'] = (skipReasons['error'] || 0) + 1;
        if (errors.length < 100) errors.push({ row: u.row.rowIndex, message: err.message ?? String(err) });
      }
    }
  }

  // 4. Execute bulk inserts in chunks of 100 (if not dry-run)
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
            const res = await upsertCollege(seq, item.row, category, dryRun, usedSlugs, skipReasons);
            if (res.action === 'skipped') {
              inserted--;
              skipped++;
            }
          } catch (rErr: any) {
            inserted--;
            skipped++;
            skipReasons['error'] = (skipReasons['error'] || 0) + 1;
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
  assertAllowedDb("AISHE Importer");

  const filePath    = getArg("--file");
  const categoryArg = (getArg("--category") ?? "college") as "college" | "university" | "standalone";
  const dryRun      = hasFlag("--dry-run");
  const limitArg    = getArg("--limit");
  const batchArg    = getArg("--batch-size");

  const LIMIT      = limitArg ? parseInt(limitArg, 10) : Infinity;
  const BATCH_SIZE = batchArg ? parseInt(batchArg, 10) : 500;

  if (!filePath) {
    console.error("ERROR: --file [path] is required");
    process.exit(1);
  }
  if (!fs.existsSync(filePath)) {
    console.error(`ERROR: file not found: ${filePath}`);
    process.exit(1);
  }
  if (!(['college', 'university', 'standalone'] as string[]).includes(categoryArg)) {
    console.error("ERROR: --category must be one of college|university|standalone");
    process.exit(1);
  }
  const seqModule = require('../../src/config/database');
  const seq = seqModule.default ?? seqModule;
  seq.options.logging = false;

  const { initCollegeFinderDb, CfSource, CfImportRun } =
    await import('../../src/models/college-finder/index');
  await initCollegeFinderDb(seq);

  // Streaming hash — never readFileSync the whole xlsx (O-5)
  const fileHash = await hashFileStream(filePath!);
  const fileName = path.basename(filePath!);

  let source = await CfSource.findOne({
    where: { authorityRole: 'survey' },
  });
  if (!source) {
    source = await CfSource.findOne({
      where: { sourceName: 'AISHE — All India Survey on Higher Education' },
    });
  }
  if (!source) {
    source = await CfSource.create({
      sourceName: 'AISHE — All India Survey on Higher Education',
      authorityRole: 'survey',
      authorityName: 'Ministry of Education, Government of India',
      baseUrl: 'https://aishe.gov.in',
      sourceUrl: 'https://aishe.gov.in/aishe/home',
      documentType: 'xlsx',
      license: 'GODL-India',
      robotsAllowed: 'unknown',
      fetchMethod: 'manual_upload',
      refreshCadence: 'annual',
      notes: 'Primary institution master list. Colleges keyed by AISHE code.',
    });
  }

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
  let skipped   = 0;
  const skipReasons: Record<string, number> = {
    missing_aishe_code: 0,
    category_conflict: 0,
    missing_name: 0,
    missing_state: 0,
    error: 0,
  };
  const errors: Array<{ row: number; message: string }> = [];

  // Pre-load existing slugs for collision detection
  const existingSlugs = await selectRows<{ slug: string }>(
    seq,
    'SELECT slug FROM cf_colleges',
  );
  const usedSlugs = new Set(existingSlugs.map(r => r.slug));

  // ── Phase 1: Synchronous streaming — collect all ParsedRow objects ───────
  const allParsed: ParsedRow[] = [];
  let headerMap: HeaderMap | null = null;
  let headerRowNum = -1;
  let done = false;

  await new Promise<void>((resolve, reject) => {
    const reader = new (ExcelJS.stream.xlsx.WorkbookReader as any)(filePath!, {
      entries: 'emit',
      sharedStrings: 'cache',
      hyperlinks: 'ignore',
      styles: 'ignore',
      worksheets: 'emit',
    });
    reader.model = { sheets: [] };

    let firstSheet = true;

    reader.on('worksheet', (wsReader: any) => {
      if (!firstSheet) return;
      firstSheet = false;

      wsReader.on('row', (row: ExcelJS.Row) => {
        if (done) return;
        const rn = row.number;

        if (headerMap === null) {
          const MAX_HEADER_SCAN = 10;
          const candidate = mapHeaders(row);
          const { fatal, warn } = validateHeaders(candidate);
          if (fatal.length > 0) {
            if (rn >= MAX_HEADER_SCAN) {
              reject(new Error(`No valid header row found in first ${MAX_HEADER_SCAN} rows. Missing: ${fatal.join(', ')}`));
            }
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

        const res = parseRow(row, headerMap!, rn);
        if ('skipped' in res) {
          skipped++;
          skipReasons[res.reason] = (skipReasons[res.reason] || 0) + 1;
          return;
        }

        allParsed.push(res.row);
      });

      wsReader.on('error', reject);
    });

    reader.on('error', reject);
    reader.read().then(() => resolve()).catch(reject);
  });

  // ── Phase 2: Sequential batch processing ──────────────────────────────────
  const totalBatches = Math.ceil(allParsed.length / BATCH_SIZE);
  process.stdout.write(
    `\n📦 Collected ${allParsed.length} valid rows. Processing in ${totalBatches} batch(es) of ${BATCH_SIZE}…\n`
  );

  for (let start = 0; start < allParsed.length; start += BATCH_SIZE) {
    const batchRows = allParsed.slice(start, start + BATCH_SIZE);
    const batchNum  = Math.floor(start / BATCH_SIZE) + 1;
    const res = await processBatch(seq, batchRows, categoryArg, dryRun, usedSlugs, skipReasons);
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

  // ── Invariant Check ───────────────────────────────────────────────────────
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

  const w = 55;
  console.log(`\n${'═'.repeat(w)}`);
  console.log(`  Import ${dryRun ? '(DRY-RUN) ' : ''}Summary`);
  console.log(`${'─'.repeat(w)}`);
  console.log(`  Rows read : ${rowsRead}`);
  console.log(`  Inserted  : ${inserted}`);
  console.log(`  Updated   : ${updated}`);
  console.log(`  Unchanged : ${unchanged}  (existed, no changes)`);
  console.log(`  Skipped   : ${skipped}  (parse failures + conflicts)`);
  console.log(`  Errors    : ${errors.length}`);
  console.log(`  Invariant : rows_read = inserted + updated + unchanged + skipped ${invariantOk ? '✅' : '❌'}`);
  console.log(`  Status    : ${finalStatus}`);
  console.log(`  Run ID    : ${run.id}`);
  console.log(`  Source ID : ${source.id}`);
  console.log(`  Skip Breakdown:`);
  for (const [r, count] of Object.entries(skipReasons)) {
    if (count > 0) {
      console.log(`    - ${r.padEnd(20)}: ${count}`);
    }
  }
  console.log(`${'═'.repeat(w)}\n`);

  if (errors.length > 0) {
    console.warn('First errors:');
    errors.slice(0, 5).forEach(e => console.warn(`  Row ${e.row}: ${e.message}`));
  }

  await seq.close();
  process.exit(finalStatus === 'failed' ? 1 : 0);
}

// Only invoke main when run as CLI script directly
if (require.main === module) {
  main().catch(err => {
    console.error('FATAL:', err);
    process.exit(1);
  });
}
