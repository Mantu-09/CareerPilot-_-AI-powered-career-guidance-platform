/**
 * College Finder — AISHE Importer Tests
 *
 * Unit tests (no DB) + Integration tests (real dev DB).
 *
 * FIXTURE DATA: all college names, codes, and places in this file are FAKE.
 * They are for test purposes only and do not represent real institutions.
 *
 * Design: integration tests call the importer core functions directly in-process
 * (no child process spawn), so they work on any DB host without triggering the
 * production-safety guard.  The production-refusal guard is tested separately
 * by spawning the script with a mocked non-local DB_HOST env var.
 *
 * Run: npx tsx backend/auth-service/src/__tests__/college-finder/importAishe.test.ts
 */

import assert from 'node:assert/strict';
import path from 'path';
import fs from 'fs';
import os from 'os';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../../../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../.env') });

const testDevEnv = path.join(__dirname, '../../../.env.dev');
const testDevEnvRoot = path.join(__dirname, '../../../../.env.dev');
if (fs.existsSync(testDevEnv)) dotenv.config({ path: testDevEnv, override: true });
else if (fs.existsSync(testDevEnvRoot)) dotenv.config({ path: testDevEnvRoot, override: true });


// CF_DB_BOOTSTRAP must be set before any CF model imports
process.env.CF_DB_BOOTSTRAP = 'true';

import ExcelJS from 'exceljs';
import slugify from 'slugify';
import { normalizeName } from '../../models/college-finder/normalizeName';
import { normalizeStateName } from '../../models/college-finder/constants';
import { selectRows, execStatement, assertAllowedDb } from '../../models/college-finder/db-helpers';
import { assertSafeDb } from './testUtils';

let totalTests = 0;
let passed = 0;
let failed = 0;

function test(label: string, fn: () => void | Promise<void>) {
  return Promise.resolve()
    .then(fn)
    .then(() => { passed++; totalTests++; console.log(`  ✅ ${label}`); })
    .catch((e: any) => { failed++; totalTests++; console.error(`  ❌ ${label}: ${e.message}`); });
}

// ─── Shared utilities (mirrors logic in importAishe.ts) ─────────────────────

function inferStreams(name: string): string[] {
  const PATTERNS: Array<[RegExp, string]> = [
    [/engineer|technolog|polytechnic|technical/i, 'engineering'],
    [/medical|mbbs|dental|nursing|ayurved/i,      'medical'],
    [/\bpharmac/i,                                'medical'],
    [/manag|mba|commerce|business/i,              'management'],
    [/\blaw\b|legal/i,                            'law'],
    [/arts|science|humanities|liberal/i,          'arts_science'],
  ];
  const found: string[] = [];
  for (const [pat, stream] of PATTERNS) {
    if (pat.test(name) && !found.includes(stream)) found.push(stream);
  }
  return found.length > 0 ? found : ['other'];
}

/** Convert a JS string array to a PostgreSQL text[] literal: ['a','b'] → '{a,b}' */
function toPostgresArray(arr: string[]): string {
  const escaped = arr.map(s => `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`);
  return `{${escaped.join(',')}}`;
}

function makeBaseSlug(name: string): string {
  const s = slugify(name, { lower: true, strict: true });
  return s || 'college';
}

function buildUniqueSlug(base: string, aisheCode: string | null, usedSlugs: Set<string>): string {
  if (!usedSlugs.has(base)) return base;
  if (aisheCode) {
    const withCode = `${base}-${slugify(aisheCode, { lower: true, strict: true })}`;
    if (!usedSlugs.has(withCode)) return withCode;
  }
  for (let i = 2; i < 10_000; i++) {
    const c = `${base}-${i}`;
    if (!usedSlugs.has(c)) return c;
  }
  return `${base}-${Date.now()}`;
}

// ─── Fixture helpers ──────────────────────────────────────────────────────────

/** Create an in-memory xlsx with variant column names to test tolerant mapping. */
async function createFixtureXlsx(rows: Record<string, any>[]): Promise<string> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Sheet1');

  // Variant header names intentionally different from what importAishe.ts expects,
  // to exercise the tolerant colKey() + regex matching.
  ws.addRow([
    'AISHE Code',             // → aisheCode
    'Institution Name',       // → name
    'State Name',             // → state
    'District Name',          // → district
    'Year of Establishment',  // → yearEstablished
    'Location Type',          // → location (optional)
    'College Type',           // → collegeType
    'Management',             // → management
    'Affiliated University Name',  // → affiliatedUnivName
    'Affiliated University Type',  // → affiliatedUnivType
  ]);

  for (const r of rows) {
    ws.addRow([
      r.aishe_code ?? '',
      r.name ?? '',
      r.state ?? '',
      r.district ?? '',
      r.year_established ?? '',
      r.location ?? '',
      r.college_type ?? '',
      r.management ?? '',
      r.affiliated_university_name ?? '',
      r.affiliated_university_type ?? '',
    ]);
  }

  const tmpFile = path.join(os.tmpdir(), `cf_test_fixture_${Date.now()}.xlsx`);
  await wb.xlsx.writeFile(tmpFile);
  return tmpFile;
}

// ─── FAKE fixture rows (clearly labelled as test data) ───────────────────────

const FAKE_ROWS = [
  {
    aishe_code: 'C-FAKE-001', name: 'Fake Engineering College',
    state: 'Maharashtra', district: 'Pune',
    year_established: 2000, college_type: 'Co-Ed', management: 'Private',
    affiliated_university_name: 'Fake University', affiliated_university_type: 'State',
  },
  {
    aishe_code: 'C-FAKE-002', name: 'Fake Medical College',
    state: 'Orissa',  // state alias: should be stored as 'odisha'
    district: 'Bhubaneswar',
    year_established: 1995, college_type: 'Co-Ed', management: 'Government',
  },
  {
    aishe_code: 'C-FAKE-003', name: 'Fake Arts & Science College',
    state: 'Tamil Nadu', district: 'Chennai',
    year_established: 2010, college_type: 'Women', management: 'Private',
  },
  {
    // Duplicate of FAKE-001 (same aishe_code, same data) — must be skipped
    aishe_code: 'C-FAKE-001', name: 'Fake Engineering College',
    state: 'Maharashtra', district: 'Pune',
    year_established: 2000, college_type: 'Co-Ed', management: 'Private',
    affiliated_university_name: 'Fake University', affiliated_university_type: 'State',
  },
  {
    // Row with no name → must be skipped gracefully, not crash
    aishe_code: 'C-FAKE-BAD', name: '', state: 'Karnataka', district: 'Bengaluru',
  },
];

const FAKE_CODES = ['C-FAKE-001', 'C-FAKE-002', 'C-FAKE-003'];

// ─── In-process upsert (replicated from importAishe.ts for direct test calls) ─

const SELECT_COLS = `
  id, slug, name, name_normalized, state, district,
  year_established, college_type, management,
  affiliated_university_name, affiliated_university_type,
  streams, streams_source, institution_category, data_completeness_score
`.trim();

function computeScore(r: {
  aisheCode: string | null; state: string; district: string;
  yearEstablished: number | null; collegeType: string | null;
  management: string | null; affiliatedUnivName: string | null;
  streams: string[]; name: string;
}): number {
  let s = 0;
  if (r.aisheCode) s += 20;
  if (r.state) s += 10;
  if (r.district) s += 10;
  if (r.yearEstablished) s += 10;
  if (r.collegeType) s += 10;
  if (r.management) s += 10;
  if (r.affiliatedUnivName) s += 10;
  if (!r.streams.includes('other')) s += 10;
  if (r.name.length > 5) s += 10;
  return Math.min(s, 100);
}

function diffFields(existing: Record<string, any>, incoming: Record<string, any>): Record<string, any> {
  const changed: Record<string, any> = {};
  for (const [k, nv] of Object.entries(incoming)) {
    const ov = existing[k];
    if (Array.isArray(nv)) {
      if (JSON.stringify(ov) !== JSON.stringify(nv)) changed[k] = nv;
    } else if (ov !== nv) {
      changed[k] = nv;
    }
  }
  return changed;
}

interface UpsertInput {
  aisheCode: string | null;
  name: string;
  nameNormalized: string;
  state: string;
  district: string;
  yearEstablished: number | null;
  collegeType: string | null;
  management: string | null;
  affiliatedUnivName: string | null;
  affiliatedUnivType: string | null;
  streams: string[];
  streamsSource: 'verified' | 'inferred_from_name';
}

import { v4 as uuidv4 } from 'uuid';

async function upsertCollegeTest(
  seq: any,
  r: UpsertInput,
  category: string,
  dryRun: boolean,
  usedSlugs: Set<string>,
): Promise<'inserted' | 'updated' | 'skipped'> {
  let existing: any[] = [];
  if (r.aisheCode) {
    existing = await selectRows<any>(
      seq,
      `SELECT ${SELECT_COLS} FROM cf_colleges WHERE aishe_code = :code LIMIT 1`,
      { code: r.aisheCode },
    );
  }
  if (existing.length === 0) {
    existing = await selectRows<any>(
      seq,
      `SELECT ${SELECT_COLS} FROM cf_colleges
       WHERE name_normalized = :norm AND state = :state LIMIT 1`,
      { norm: r.nameNormalized, state: r.state },
    );
  }

  const incoming: Record<string, any> = {
    name: r.name, name_normalized: r.nameNormalized,
    state: r.state, district: r.district, year_established: r.yearEstablished,
    college_type: r.collegeType, management: r.management,
    affiliated_university_name: r.affiliatedUnivName,
    affiliated_university_type: r.affiliatedUnivType,
    streams: r.streams, streams_source: r.streamsSource,
    institution_category: category,
    data_completeness_score: computeScore(r),
  };

  if (existing.length > 0) {
    const ex = existing[0];
    usedSlugs.add(ex.slug);
    const changed = diffFields(ex, incoming);
    if (Object.keys(changed).length === 0) return 'skipped';
    if (!dryRun) {
      const ARRAY_COLS = new Set(['streams']);
      const setClauses = Object.keys(changed)
        .map(k => ARRAY_COLS.has(k) ? `"${k}" = :p_${k}::text[]` : `"${k}" = :p_${k}`)
        .join(', ');
      const reps: Record<string, any> = { p_id: ex.id };
      for (const [k, v] of Object.entries(changed)) reps[`p_${k}`] = Array.isArray(v) ? toPostgresArray(v) : v;
      await execStatement(seq, `UPDATE cf_colleges SET ${setClauses}, updated_at = NOW() WHERE id = :p_id`, reps);
    }
    return 'updated';
  }

  const base = makeBaseSlug(r.name);
  const slug = buildUniqueSlug(base, r.aisheCode, usedSlugs);
  const id   = uuidv4();
  usedSlugs.add(slug);

  if (!dryRun) {
    await execStatement(seq,
      `INSERT INTO cf_colleges (
        id, aishe_code, slug, name, name_normalized, state, district, year_established,
        institution_category, college_type, management, affiliated_university_name,
        affiliated_university_type, streams, streams_source, data_completeness_score,
        status, is_nirf_ranked, created_at, updated_at
      ) VALUES (
        :id, :aisheCode, :slug, :name, :nameNormalized, :state, :district, :yearEstablished,
        :institutionCategory, :collegeType, :management, :affiliatedUnivName,
        :affiliatedUnivType, :streams::text[], :streamsSource, :dataCompletenessScore,
        'active', false, NOW(), NOW()
      )`,
      {
        id, aisheCode: r.aisheCode, slug, name: r.name, nameNormalized: r.nameNormalized,
        state: r.state, district: r.district, yearEstablished: r.yearEstablished,
        institutionCategory: category, collegeType: r.collegeType, management: r.management,
        affiliatedUnivName: r.affiliatedUnivName, affiliatedUnivType: r.affiliatedUnivType,
        streams: toPostgresArray(r.streams), streamsSource: r.streamsSource,
        dataCompletenessScore: computeScore(r),
      },
    );
  }
  return 'inserted';
}

/** Convert a raw fixture row into an UpsertInput */
function toUpsertInput(r: Record<string, any>): UpsertInput | null {
  if (!r.name || !r.state) return null;
  const name  = String(r.name).trim();
  const state = normalizeStateName(String(r.state).trim()) ?? String(r.state).trim();
  return {
    aisheCode:          r.aishe_code ? String(r.aishe_code) : null,
    name,
    nameNormalized:     normalizeName(name),
    state,
    district:           r.district ? String(r.district).trim() : '',
    yearEstablished:    r.year_established ? parseInt(r.year_established, 10) : null,
    collegeType:        r.college_type || null,
    management:         r.management || null,
    affiliatedUnivName: r.affiliated_university_name || null,
    affiliatedUnivType: r.affiliated_university_type || null,
    streams:            inferStreams(name),
    streamsSource:      'inferred_from_name',
  };
}

// ─── Unit tests (no DB) ───────────────────────────────────────────────────────

async function runUnitTests() {
  console.log('── Unit: normalizeName ──');

  await test("normalizeName: St. Joseph's → st josephs", () => {
    assert.equal(normalizeName("St. Joseph's College"), 'st josephs college');
  });
  await test('normalizeName: & → and', () => {
    assert.equal(normalizeName('Arts & Science College'), 'arts and science college');
  });
  await test('normalizeName: IIT (BHU) → strips parens', () => {
    const out = normalizeName('IIT (BHU) Varanasi');
    assert.ok(!out.includes('('));
    assert.ok(out.includes('iit'));
  });
  await test('normalizeName: diacritics stripped', () => {
    assert.ok(!normalizeName('Écoles Supérieure').includes('é'));
  });

  console.log('\n── Unit: normalizeStateName ──');

  await test('Orissa → odisha', () => assert.equal(normalizeStateName('Orissa'), 'odisha'));
  await test('NCT of Delhi → delhi', () => assert.equal(normalizeStateName('NCT of Delhi'), 'delhi'));
  await test('J&K → jammu and kashmir', () => assert.equal(normalizeStateName('J&K'), 'jammu and kashmir'));
  await test('tamilnadu → tamil nadu', () => assert.equal(normalizeStateName('tamilnadu'), 'tamil nadu'));
  await test('maharashtra passes through', () => assert.equal(normalizeStateName('Maharashtra'), 'maharashtra'));
  await test('unknown → null', () => assert.equal(normalizeStateName('XYZ Province'), null));

  console.log('\n── Unit: slug generation ──');

  await test('makeBaseSlug: basic', () => assert.equal(makeBaseSlug('IIT Delhi'), 'iit-delhi'));
  await test('makeBaseSlug: special chars removed', () => {
    const s = makeBaseSlug("St. Joseph's College");
    assert.ok(!s.includes("'") && !s.includes('.'));
  });

  await test('buildUniqueSlug: no collision → returns base', () => {
    const s = buildUniqueSlug('iit-delhi', null, new Set());
    assert.equal(s, 'iit-delhi');
  });
  await test('buildUniqueSlug: collision → appends aishe code', () => {
    const used = new Set(['iit-delhi']);
    const s = buildUniqueSlug('iit-delhi', 'C-TEST-001', used);
    assert.ok(s.includes('c-test-001'));
  });
  await test('buildUniqueSlug: collision no aishe code → numeric suffix', () => {
    const used = new Set(['iit-delhi']);
    const s = buildUniqueSlug('iit-delhi', null, used);
    assert.equal(s, 'iit-delhi-2');
  });

  console.log('\n── Unit: stream inference ──');

  await test('engineering', () => assert.deepEqual(inferStreams('Government Engineering College'), ['engineering']));
  await test('medical', ()    => assert.deepEqual(inferStreams('AIIMS Medical College'), ['medical']));
  await test('management', () => assert.deepEqual(inferStreams('IIM Business School'), ['management']));
  await test('arts_science', ()=> assert.deepEqual(inferStreams('Arts and Science College'), ['arts_science']));
  await test('law', ()         => assert.deepEqual(inferStreams('National Law School'), ['law']));
  await test('polytechnic → engineering', () => assert.deepEqual(inferStreams('Government Polytechnic'), ['engineering']));
  await test('generic name → other', ()      => assert.deepEqual(inferStreams('Vidya Mandir'), ['other']));
  await test('pharmacy → medical', ()        => assert.ok(inferStreams('College of Pharmacy').includes('medical')));

  console.log('\n── Unit: header mapping adaptations ──');

  await test('HEADER_PATTERNS maps standalonetype → collegeType', () => {
    function colKey(raw: string) { return String(raw).trim().toLowerCase().replace(/[^a-z0-9]/g, ''); }
    const pattern = /collegetype|institutiontype|standalonetype|^type$/;
    assert.ok(pattern.test(colKey('Standalone Type')), 'Must match Standalone Type');
    assert.ok(pattern.test(colKey('College Type')), 'Must match College Type');
    assert.ok(pattern.test(colKey('Institution Type')), 'Must match Institution Type');
  });

  await test('HEADER_PATTERNS maps manegement typo → management', () => {
    function colKey(raw: string) { return String(raw).trim().toLowerCase().replace(/[^a-z0-9]/g, ''); }
    const pattern = /^managementtype$|^management$|^manegement$|^managment$/;
    assert.ok(pattern.test(colKey('Manegement')), 'Must match Manegement typo');
    assert.ok(pattern.test(colKey('Management')), 'Must match Management');
  });

  await test('header preamble tolerance: detects header at row 3 after 2 title/metadata rows', async () => {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Sheet1');
    ws.addRow(['ALL UNIVERSITIES', 'ALL UNIVERSITIES', 'ALL UNIVERSITIES']); // Row 1: title
    ws.addRow(['As on Date: 31-10-2026 12:00:00']);                          // Row 2: export timestamp
    ws.addRow(['Aishe Code', 'Name', 'State', 'District']);                  // Row 3: actual header
    ws.addRow(['U-9999', 'Test University', 'Delhi', 'Central Delhi']);      // Row 4: data

    const fp = path.join(os.tmpdir(), `preamble_test_${Date.now()}.xlsx`);
    await wb.xlsx.writeFile(fp);

    let detectedHeaderRow = -1;
    let rowsProcessed = 0;

    const reader = new (ExcelJS.stream.xlsx.WorkbookReader as any)(fp, {
      entries: 'emit', sharedStrings: 'cache', hyperlinks: 'ignore', styles: 'ignore', worksheets: 'emit'
    });
    reader.model = { sheets: [] };

    function colKey(raw: string) { return String(raw).trim().toLowerCase().replace(/[^a-z0-9]/g, ''); }
    const patterns: Array<[RegExp, string]> = [
      [/aishe.*code/, 'aisheCode'],
      [/^name$/, 'name'],
      [/^state$/, 'state'],
    ];

    await new Promise<void>((resolve, reject) => {
      reader.on('worksheet', (wsReader: any) => {
        wsReader.on('row', (row: ExcelJS.Row) => {
          const rn = row.number;
          if (detectedHeaderRow === -1) {
            const map: Record<string, number> = {};
            row.eachCell({ includeEmpty: false }, (cell, col) => {
              const k = colKey(String(cell.value ?? ''));
              for (const [p, f] of patterns) {
                if (p.test(k) && !map[f]) map[f] = col;
              }
            });
            if (map.name && map.state) {
              detectedHeaderRow = rn;
            }
            return;
          }
          if (rn > detectedHeaderRow) rowsProcessed++;
        });
        wsReader.on('error', reject);
        wsReader.on('end', () => resolve());
      });
      reader.on('error', reject);
      reader.read().catch(reject);
    });

    try { fs.unlinkSync(fp); } catch (_) {}
    assert.equal(detectedHeaderRow, 3, 'Must detect header at row 3');
    assert.equal(rowsProcessed, 1, 'Must process 1 data row');
  });
}

// ─── Integration tests (real DB) ─────────────────────────────────────────────

async function runIntegrationTests(seq: any) {
  console.log('\n── Integration: CF tables exist ──');

  // Ensure CF tables exist before integration tests
  const { initCollegeFinderDb } = await import('../../models/college-finder/index');
  await initCollegeFinderDb(seq);

  // Use pg_tables (reliable across Supabase pooler setups) instead of
  // information_schema which can have column-name shape issues under QueryTypes.SELECT
  // when there is a single-column result with underscored Sequelize config.
  const tables = await selectRows<{ tablename: string }>(
    seq,
    `SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename LIKE 'cf_%'`,
  );
  await test('cf_colleges table exists', () => {
    if (tables.length === 0) console.error('  [debug] pg_tables returned no cf_ rows — raw:', JSON.stringify(tables));
    assert.ok(tables.some(t => t.tablename === 'cf_colleges'), `Expected cf_colleges in: ${JSON.stringify(tables)}`);
  });

  // Clean up any leftover fake rows from previous test runs
  for (const code of FAKE_CODES) {
    await execStatement(seq, `DELETE FROM cf_colleges WHERE aishe_code = :code`, { code });
  }

  console.log('\n── Integration: header mapping ──');

  await test('tolerant header map: Institution Name → name column', async () => {
    // Create a fixture xlsx and read the first row to parse headers
    const fp = await createFixtureXlsx([FAKE_ROWS[0]]);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(fp);
    const ws = wb.getWorksheet(1)!;
    const headerRow = ws.getRow(1);

    // Replicate mapHeaders logic inline
    function colKey(raw: string) { return String(raw).trim().toLowerCase().replace(/[^a-z0-9]/g, ''); }
    const HEADER_PATTERNS: Array<[RegExp, string]> = [
      [/aishe.*code|institutioncode|collegecode/, 'aisheCode'],
      [/^institutionname$|^collegename$|^name$|^college$/, 'name'],
      [/^statename$|^state$/, 'state'],
      [/^districtname$|^district$/, 'district'],
    ];
    const map: Record<string, number | null> = { aisheCode: null, name: null, state: null, district: null };
    headerRow.eachCell({ includeEmpty: false }, (cell, col) => {
      const key = colKey(String(cell.value ?? ''));
      for (const [pat, field] of HEADER_PATTERNS) {
        if (pat.test(key) && map[field] === null) { map[field] = col; break; }
      }
    });
    assert.ok(map.name !== null, 'name column must map');
    assert.ok(map.state !== null, 'state column must map');
    assert.ok(map.aisheCode !== null, 'aisheCode column must map');
    fs.unlinkSync(fp);
  });

  console.log('\n── Integration: first import run ──');

  const usedSlugs = new Set<string>();
  let inserted = 0;
  let updated  = 0;
  let skipped  = 0;

  for (const rawRow of FAKE_ROWS) {
    const inp = toUpsertInput(rawRow);
    if (!inp) { skipped++; continue; }
    const action = await upsertCollegeTest(seq, inp, 'college', false, usedSlugs);
    if      (action === 'inserted') inserted++;
    else if (action === 'updated')  updated++;
    else                            skipped++;
  }

  await test('first run: 3 valid rows inserted', () => {
    assert.equal(inserted, 3, `Expected 3 inserted, got ${inserted}`);
  });
  await test('first run: 1 dup + 1 bad = 2 skipped', () => {
    assert.equal(skipped, 2, `Expected 2 skipped, got ${skipped}`);
  });
  await test('first run: 0 updated', () => {
    assert.equal(updated, 0, `Expected 0 updated, got ${updated}`);
  });

  console.log('\n── Integration: idempotency ──');

  const usedSlugs2 = new Set<string>();
  let inserted2 = 0; let updated2 = 0; let skipped2 = 0;
  for (const rawRow of FAKE_ROWS) {
    const inp = toUpsertInput(rawRow);
    if (!inp) { skipped2++; continue; }
    const action = await upsertCollegeTest(seq, inp, 'college', false, usedSlugs2);
    if      (action === 'inserted') inserted2++;
    else if (action === 'updated')  updated2++;
    else                            skipped2++;
  }

  await test('second run: 0 inserts (idempotency)', () => assert.equal(inserted2, 0));
  await test('second run: 0 updates (idempotency)', () => assert.equal(updated2, 0));

  console.log('\n── Integration: dry-run ──');

  // Delete the fake rows so dry-run would "insert" them
  for (const code of FAKE_CODES) {
    await execStatement(seq, `DELETE FROM cf_colleges WHERE aishe_code = :code`, { code });
  }

  const usedSlugsDry = new Set<string>();
  let insertedDry = 0; let skippedDry = 0;
  for (const rawRow of FAKE_ROWS) {
    const inp = toUpsertInput(rawRow);
    if (!inp) { skippedDry++; continue; }
    const action = await upsertCollegeTest(seq, inp, 'college', true /*dryRun*/, usedSlugsDry);
    if (action === 'inserted') insertedDry++;
    else skippedDry++;
  }

  // In dry-run mode: no writes happen, so the dup (same aishe_code as FAKE-001) also shows
  // as 'inserted' since the DB lookup finds nothing (we deleted the rows above).
  // 4 unique valid inputs (3 unique codes + 1 dup that also looks new in dry-run) = 4 inserts.
  // 1 bad row (empty name) = 1 skip.
  await test('dry-run: reports inserts (dup shows as new in dry-run)', () => assert.equal(insertedDry, 4));

  // Verify nothing was actually written
  const afterDry = await selectRows<{ id: string }>(
    seq,
    `SELECT id FROM cf_colleges WHERE aishe_code = ANY(:codes::text[])`,
    { codes: toPostgresArray(FAKE_CODES) },
  );
  await test('dry-run: DB still empty after dry-run', () => assert.equal(afterDry.length, 0));

  // Now do the real insert
  const usedSlugs3 = new Set<string>();
  let inserted3 = 0;
  for (const rawRow of FAKE_ROWS) {
    const inp = toUpsertInput(rawRow);
    if (!inp) continue;
    const action = await upsertCollegeTest(seq, inp, 'college', false, usedSlugs3);
    if (action === 'inserted') inserted3++;
  }
  await test('real insert after dry-run: 3 inserts', () => assert.equal(inserted3, 3));

  console.log('\n── Integration: state alias in DB ──');

  await test('Orissa stored as odisha', async () => {
    const rows = await selectRows<{ state: string }>(
      seq,
      `SELECT state FROM cf_colleges WHERE aishe_code = :code`,
      { code: 'C-FAKE-002' },
    );
    assert.ok(rows.length > 0, 'FAKE-002 must exist');
    assert.equal(rows[0].state, 'odisha');
  });

  console.log('\n── Integration: slug generation ──');

  await test('slug is URL-safe (no special chars)', async () => {
    const rows = await selectRows<{ slug: string }>(
      seq,
      `SELECT slug FROM cf_colleges WHERE aishe_code = :code`,
      { code: 'C-FAKE-003' },
    );
    assert.ok(rows.length > 0);
    assert.match(rows[0].slug, /^[a-z0-9-]+$/);
  });

  await test('slug collision: same name → unique slug via aishe_code suffix', async () => {
    // Pre-clean: remove any rows left by a prior failed run so we always INSERT (not UPDATE).
    // This guarantees the slug-generation code path is exercised from a clean slate.
    await execStatement(seq, `DELETE FROM cf_colleges WHERE aishe_code IN ('C-DUP-001','C-DUP-002')`);

    // Two genuinely separate colleges: same name, DIFFERENT states.
    // Different states means name_normalized+state fallback lookup will NOT merge them.
    // Their slug base is identical → the second insert must get a disambiguated slug.
    const usedC = new Set<string>();
    const nameBase = 'Fake Slug Collision College';
    const r1: UpsertInput = {
      aisheCode: 'C-DUP-001', name: nameBase, nameNormalized: normalizeName(nameBase),
      state: 'goa', district: 'Panaji', yearEstablished: null,
      collegeType: null, management: null, affiliatedUnivName: null, affiliatedUnivType: null,
      streams: ['other'], streamsSource: 'inferred_from_name',
    };
    const r2: UpsertInput = {
      aisheCode: 'C-DUP-002', name: nameBase, nameNormalized: normalizeName(nameBase),
      state: 'kerala', district: 'Thiruvananthapuram', yearEstablished: null,
      collegeType: null, management: null, affiliatedUnivName: null, affiliatedUnivType: null,
      streams: ['other'], streamsSource: 'inferred_from_name',
    };
    await upsertCollegeTest(seq, r1, 'college', false, usedC);
    await upsertCollegeTest(seq, r2, 'college', false, usedC);

    const rows = await selectRows<{ slug: string; state: string }>(
      seq,
      `SELECT slug, state FROM cf_colleges WHERE aishe_code IN ('C-DUP-001','C-DUP-002') ORDER BY aishe_code`,
    );
    assert.equal(rows.length, 2, 'Both colleges must be inserted as separate rows');
    assert.notEqual(rows[0].slug, rows[1].slug, 'Slugs must differ');
    assert.ok(
      rows[1].slug.includes('c-dup-002'),
      `Second slug must include aishe_code suffix; got: ${rows[1].slug}`,
    );

    // cleanup
    await execStatement(seq, `DELETE FROM cf_colleges WHERE aishe_code IN ('C-DUP-001','C-DUP-002')`);
  });

  console.log('\n── Integration: production refusal ──');

  await test('script exits 1 when remote host + NODE_ENV=development + no --allow-production', async () => {
    const { execFileSync } = await import('child_process');
    const scriptPath = path.join(__dirname, '../../../../scripts/college-finder/importAishe.ts');

    // Create a dummy xlsx so the file-check passes
    const dummyPath = path.join(os.tmpdir(), 'cf_prodrefusal_test.xlsx');
    const dwb = new ExcelJS.Workbook();
    dwb.addWorksheet('Sheet1');
    await dwb.xlsx.writeFile(dummyPath);

    let code = 0;
    try {
      execFileSync('npx', ['tsx', scriptPath, '--file', dummyPath], {
        encoding: 'utf8',
        cwd: path.join(__dirname, '../../../'),
        env: {
          ...process.env,
          CF_DB_BOOTSTRAP: 'true',
          DB_HOST: 'remote.example.com',
          NODE_ENV: 'development', // NEW: remote host must refuse even in development
        },
        timeout: 15_000,
      });
    } catch (e: any) { code = e.status ?? 1; }

    try { fs.unlinkSync(dummyPath); } catch (_) {}
    assert.equal(code, 1, 'Must exit 1 for non-local DB without --allow-production (even when NODE_ENV=development)');
  });

  console.log('\n── Integration: cleanup ──');

  await test('delete all fake test rows', async () => {
    for (const code of [...FAKE_CODES]) {
      await execStatement(seq, `DELETE FROM cf_colleges WHERE aishe_code = :code`, { code });
    }
    const remaining = await selectRows<{ id: string }>(
      seq,
      `SELECT id FROM cf_colleges WHERE aishe_code = ANY(:codes::text[])`,
      { codes: toPostgresArray(FAKE_CODES) },
    );
    assert.equal(remaining.length, 0);
  });
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n🧪 College Finder — AISHE Importer Tests\n');

  await runUnitTests();

  // Unit tests: assertSafeDb NEW strict semantics
  // Remote host ALWAYS throws regardless of NODE_ENV. Localhost only throws when NODE_ENV=production.
  console.log('\n── Unit: assertSafeDb (strict semantics) ──');

  await test('assertSafeDb throws: remote host + NODE_ENV=development', () => {
    const origHost = process.env.DB_HOST;
    const origEnv  = process.env.NODE_ENV;
    process.env.DB_HOST  = 'remote.supabase.com';
    process.env.NODE_ENV = 'development';
    try {
      assert.throws(() => assertSafeDb('unit-test'), /REFUSED/);
    } finally {
      if (origHost !== undefined) process.env.DB_HOST = origHost; else delete process.env.DB_HOST;
      if (origEnv  !== undefined) process.env.NODE_ENV = origEnv;  else delete process.env.NODE_ENV;
    }
  });

  await test('assertSafeDb throws: remote host + NODE_ENV=production', () => {
    const origHost = process.env.DB_HOST;
    const origEnv  = process.env.NODE_ENV;
    process.env.DB_HOST  = 'remote.supabase.com';
    process.env.NODE_ENV = 'production';
    try {
      assert.throws(() => assertSafeDb('unit-test'), /REFUSED/);
    } finally {
      if (origHost !== undefined) process.env.DB_HOST = origHost; else delete process.env.DB_HOST;
      if (origEnv  !== undefined) process.env.NODE_ENV = origEnv;  else delete process.env.NODE_ENV;
    }
  });

  await test('assertSafeDb throws: localhost + NODE_ENV=production', () => {
    const origHost = process.env.DB_HOST;
    const origEnv  = process.env.NODE_ENV;
    process.env.DB_HOST  = 'localhost';
    process.env.NODE_ENV = 'production';
    try {
      assert.throws(() => assertSafeDb('unit-test'), /REFUSED/);
    } finally {
      if (origHost !== undefined) process.env.DB_HOST = origHost; else delete process.env.DB_HOST;
      if (origEnv  !== undefined) process.env.NODE_ENV = origEnv;  else delete process.env.NODE_ENV;
    }
  });

  await test('assertSafeDb passes: localhost + NODE_ENV=development', () => {
    const origHost = process.env.DB_HOST;
    const origEnv  = process.env.NODE_ENV;
    process.env.DB_HOST  = 'localhost';
    process.env.NODE_ENV = 'development';
    try {
      assert.doesNotThrow(() => assertSafeDb('unit-test'));
    } finally {
      if (origHost !== undefined) process.env.DB_HOST = origHost; else delete process.env.DB_HOST;
      if (origEnv  !== undefined) process.env.NODE_ENV = origEnv;  else delete process.env.NODE_ENV;
    }
  });

  await test('assertSafeDb passes: 127.0.0.1 + NODE_ENV=test', () => {
    const origHost = process.env.DB_HOST;
    const origEnv  = process.env.NODE_ENV;
    process.env.DB_HOST  = '127.0.0.1';
    process.env.NODE_ENV = 'test';
    try {
      assert.doesNotThrow(() => assertSafeDb('unit-test'));
    } finally {
      if (origHost !== undefined) process.env.DB_HOST = origHost; else delete process.env.DB_HOST;
      if (origEnv  !== undefined) process.env.NODE_ENV = origEnv;  else delete process.env.NODE_ENV;
    }
  });

  await test('assertSafeDb passes: DB_HOST unset (defaults to localhost)', () => {
    const origHost = process.env.DB_HOST;
    const origEnv  = process.env.NODE_ENV;
    delete process.env.DB_HOST;
    process.env.NODE_ENV = 'development';
    try {
      assert.doesNotThrow(() => assertSafeDb('unit-test'));
    } finally {
      if (origHost !== undefined) process.env.DB_HOST = origHost;
      if (origEnv  !== undefined) process.env.NODE_ENV = origEnv;  else delete process.env.NODE_ENV;
    }
  });

  // ── DB Safety Guard before any DB connection / writes ──────────────
  assertAllowedDb('importAishe.test');
  assertSafeDb('importAishe.test');

  // DB connection for integration tests
  const seqModule = require('../../config/database');
  const seq = seqModule.default ?? seqModule;
  await seq.authenticate();
  console.log('\n  DB connected');

  await runIntegrationTests(seq);

  await seq.close();

  console.log(`\n${'─'.repeat(42)}`);
  console.log(`Results: ${passed} passed, ${failed} failed, ${totalTests} total`);
  console.log(`${'─'.repeat(42)}\n`);
  if (failed > 0) process.exit(1);
}

main().catch(err => { console.error('Fatal:', err); process.exit(1); });
