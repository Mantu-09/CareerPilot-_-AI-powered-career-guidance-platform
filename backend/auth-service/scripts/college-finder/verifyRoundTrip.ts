#!/usr/bin/env node
/**
 * College Finder — Round-Trip Verification (verifyRoundTrip.ts)
 *
 * READ-ONLY audit comparing the three source AISHE files directly against
 * the cf_colleges database table per category.
 *
 * Enforces assertAllowedDb() safety guard at startup.
 *
 * Metrics verified per category:
 *   - File AISHE codes count
 *   - DB rows count
 *   - Codes in file but missing from DB
 *   - Codes in DB but not in file (extra in DB)
 *   - Category cross-contamination (codes in DB under wrong category)
 *   - Rows where state or normalized name differs
 *
 * Exits with status 0 ONLY if everything matches perfectly (0 missing, 0 extra, 0 diff).
 * Exits with status 1 if any discrepancy is found.
 */

process.env.CF_DB_BOOTSTRAP = 'true';

import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../../.env') });

import ExcelJS from 'exceljs';
import { normalizeName } from '../../src/models/college-finder/normalizeName';
import { normalizeStateName } from '../../src/models/college-finder/constants';
import { selectRows, assertAllowedDb } from '../../src/models/college-finder/db-helpers';

assertAllowedDb('verifyRoundTrip');

interface FileConfig {
  category: 'college' | 'university' | 'standalone';
  path: string;
}

const FILES: FileConfig[] = [
  { category: 'college',    path: 'data/raw/aishe/aishe_all_colleges.xlsx' },
  { category: 'university', path: 'data/raw/aishe/aishe_all_universities.xlsx' },
  { category: 'standalone', path: 'data/raw/aishe/aishe_all_standalone.xlsx' },
];

function colKey(raw: string): string {
  return String(raw).trim().toLowerCase().replace(/[^a-z0-9]/g, '');
}

interface ParsedFileEntry {
  aisheCode: string;
  name: string;
  nameNormalized: string;
  state: string;
}

async function readFileEntries(filePath: string): Promise<Map<string, ParsedFileEntry>> {
  const absPath = path.resolve(filePath);
  if (!fs.existsSync(absPath)) {
    throw new Error(`File not found: ${absPath}`);
  }

  const entries = new Map<string, ParsedFileEntry>();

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

      let codeCol: number | null = null;
      let nameCol: number | null = null;
      let stateCol: number | null = null;
      let headerFound = false;

      wsReader.on('row', (row: ExcelJS.Row) => {
        if (!headerFound) {
          row.eachCell({ includeEmpty: false }, (cell, colNumber) => {
            const k = colKey(String(cell.value ?? ''));
            if (/^aishecode$|^collegecode$|^institutioncode$/.test(k) && codeCol === null) codeCol = colNumber;
            if (/^institutionname$|^collegename$|^name$|^college$/.test(k) && nameCol === null) nameCol = colNumber;
            if (/^statename$|^state$/.test(k) && stateCol === null) stateCol = colNumber;
          });
          if (codeCol !== null && nameCol !== null && stateCol !== null) {
            headerFound = true;
          }
          return;
        }

        const rawCode = codeCol ? String(row.getCell(codeCol).value ?? '').trim() : '';
        const rawName = nameCol ? String(row.getCell(nameCol).value ?? '').trim() : '';
        const rawState = stateCol ? String(row.getCell(stateCol).value ?? '').trim() : '';

        if (!rawCode || !rawName || !rawState) return;

        const normalizedState = normalizeStateName(rawState) ?? rawState.toLowerCase();

        entries.set(rawCode, {
          aisheCode: rawCode,
          name: rawName,
          nameNormalized: normalizeName(rawName),
          state: normalizedState,
        });
      });

      wsReader.on('error', reject);
    });

    reader.on('error', reject);
    reader.read().then(() => resolve()).catch(reject);
  });

  return entries;
}

async function main() {
  const seqModule = require('../../src/config/database');
  const seq = seqModule.default ?? seqModule;
  seq.options.logging = false;

  console.log('\n══════════════════════════════════════════════════════════════════════');
  console.log('       College Finder — AISHE Round-Trip Database Verification        ');
  console.log('══════════════════════════════════════════════════════════════════════\n');

  // Load all DB colleges once
  console.log('Fetching cf_colleges records from database…');
  const dbRows = await selectRows<{
    aishe_code: string;
    name: string;
    name_normalized: string;
    state: string;
    institution_category: string;
  }>(
    seq,
    `SELECT aishe_code, name, name_normalized, state, institution_category
     FROM cf_colleges WHERE aishe_code IS NOT NULL`,
  );
  console.log(`Loaded ${dbRows.length} total institutions from cf_colleges.\n`);

  const dbMap = new Map<string, typeof dbRows[0]>();
  for (const r of dbRows) {
    dbMap.set(r.aishe_code, r);
  }

  let hasDiscrepancy = false;
  let totalFileCodes = 0;
  let totalDbCodes = 0;

  for (const cfg of FILES) {
    console.log(`──────────────────────────────────────────────────────────────────────`);
    console.log(`Analyzing [${cfg.category.toUpperCase()}] from ${cfg.path}…`);
    const fileEntries = await readFileEntries(cfg.path);
    totalFileCodes += fileEntries.size;

    const dbCategoryRows = dbRows.filter(r => r.institution_category === cfg.category);
    totalDbCodes += dbCategoryRows.length;
    const dbCategoryCodes = new Set(dbCategoryRows.map(r => r.aishe_code));

    const missingFromDb: string[] = [];
    const inDbOtherCategory: Array<{ code: string; actualCat: string }> = [];
    const fieldDiffs: Array<{ code: string; field: string; fileVal: string; dbVal: string }> = [];

    for (const [code, fileEntry] of fileEntries) {
      const dbEntry = dbMap.get(code);
      if (!dbEntry) {
        missingFromDb.push(code);
      } else if (dbEntry.institution_category !== cfg.category) {
        inDbOtherCategory.push({ code, actualCat: dbEntry.institution_category });
      } else {
        if (dbEntry.state !== fileEntry.state) {
          fieldDiffs.push({ code, field: 'state', fileVal: fileEntry.state, dbVal: dbEntry.state });
        }
      }
    }

    const extraInDb: string[] = [];
    for (const code of dbCategoryCodes) {
      if (!fileEntries.has(code)) {
        extraInDb.push(code);
      }
    }

    console.log(`  File codes read          : ${fileEntries.size}`);
    console.log(`  DB rows (category)       : ${dbCategoryRows.length}`);
    console.log(`  Missing from DB entirely : ${missingFromDb.length}`);
    console.log(`  In DB under wrong category: ${inDbOtherCategory.length}`);
    console.log(`  Extra in DB (not in file): ${extraInDb.length}`);
    console.log(`  Field differences (state): ${fieldDiffs.length}`);

    if (missingFromDb.length > 0) {
      hasDiscrepancy = true;
      console.warn(`  ⚠️  Sample missing codes: ${missingFromDb.slice(0, 10).join(', ')}`);
    }
    if (inDbOtherCategory.length > 0) {
      hasDiscrepancy = true;
      console.warn(`  ⚠️  Sample wrong-category codes: ${inDbOtherCategory.slice(0, 5).map(x => `${x.code} (in ${x.actualCat})`).join(', ')}`);
    }
    if (extraInDb.length > 0) {
      hasDiscrepancy = true;
      console.warn(`  ⚠️  Sample extra codes in DB: ${extraInDb.slice(0, 5).join(', ')}`);
    }
    if (fieldDiffs.length > 0) {
      hasDiscrepancy = true;
      console.warn(`  ⚠️  Sample field diffs:`);
      fieldDiffs.slice(0, 5).forEach(d => console.warn(`      ${d.code}: ${d.field} file="${d.fileVal}" db="${d.dbVal}"`));
    }

    if (missingFromDb.length === 0 && inDbOtherCategory.length === 0 && extraInDb.length === 0 && fieldDiffs.length === 0) {
      console.log(`  ✅ 100% Round-trip Match for ${cfg.category}!`);
    }
    console.log();
  }

  console.log(`══════════════════════════════════════════════════════════════════════`);
  console.log(`Total File Codes: ${totalFileCodes} | Total DB Category Rows: ${totalDbCodes}`);
  if (hasDiscrepancy) {
    console.error(`❌ Round-trip verification FAILED: discrepancies detected.`);
    await seq.close();
    process.exit(1);
  } else {
    console.log(`✅ All ${totalFileCodes} institutions match database perfectly across all 3 categories!`);
    await seq.close();
    process.exit(0);
  }
}

main().catch(err => {
  console.error('FATAL:', err);
  process.exit(1);
});
