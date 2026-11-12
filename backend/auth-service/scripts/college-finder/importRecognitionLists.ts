/**
 * College Finder — Recognition Alert Lists Ingestion Script (Phase 7)
 *
 * Ingests official UGC Fake Universities (Feb 2026) and AICTE Unapproved Institutions
 * into cf_recognition_lists with strict conservative matching and full provenance.
 *
 * Usage:
 *   npx tsx backend/auth-service/scripts/college-finder/importRecognitionLists.ts [--dry-run]
 */

process.env.CF_DB_BOOTSTRAP = 'true';

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { sequelize } from '../../src/config/database';
import { assertAllowedDb, execStatement, selectRows } from '../../src/models/college-finder/db-helpers';

interface RecognitionEntry {
  name: string;
  state: string;
  address?: string;
  list_type: 'fake_university' | 'unapproved_institute' | 'derecognised';
  listed_on: string;
  source_ref: string;
}

function computeSha256(content: string): string {
  return crypto.createHash('sha256').update(content).digest('hex');
}

function normalizeName(str: string): string {
  return str
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function runRecognitionListsImport(options: { dryRun?: boolean } = {}) {
  await assertAllowedDb('importRecognitionLists', sequelize);

  const dryRun = !!options.dryRun;
  console.log(`[importRecognitionLists] Starting (dryRun = ${dryRun})...`);

  const basePath = path.resolve(__dirname, '../../../../docs/college-finder/imports/recognition');
  const ugcFile = path.join(basePath, 'ugc_fake_universities_2026.json');
  const aicteFile = path.join(basePath, 'aicte_unapproved_institutions.json');

  if (!fs.existsSync(ugcFile) || !fs.existsSync(aicteFile)) {
    throw new Error(`Recognition import files missing from ${basePath}`);
  }

  // Fetch sources
  const ugcSources = await selectRows<{ id: string }>(
    sequelize,
    `SELECT id FROM cf_sources WHERE source_name ILIKE '%Fake%' LIMIT 1`
  );
  const aicteSources = await selectRows<{ id: string }>(
    sequelize,
    `SELECT id FROM cf_sources WHERE source_name ILIKE '%AICTE%Approved%' LIMIT 1`
  );

  const ugcSourceId = ugcSources[0]?.id || null;
  const aicteSourceId = aicteSources[0]?.id || null;

  const entries: RecognitionEntry[] = [
    ...JSON.parse(fs.readFileSync(ugcFile, 'utf8')),
    ...JSON.parse(fs.readFileSync(aicteFile, 'utf8')),
  ];

  console.log(`[importRecognitionLists] Processing ${entries.length} recognition alert entries...`);

  let matchedCollegeCount = 0;
  let insertedCount = 0;

  if (!dryRun) {
    // Clear previous import
    await execStatement(sequelize, `DELETE FROM cf_recognition_lists`);
  }

  for (const entry of entries) {
    const normEntryName = normalizeName(entry.name);
    const entryState = entry.state.toLowerCase().trim();

    // Conservative matching: EXACT normalized name + state constraint
    const matches = await selectRows<{ id: string; name: string }>(
      sequelize,
      `SELECT id, name FROM cf_colleges 
       WHERE name_normalized = :normName AND LOWER(state) = :state
       LIMIT 1`,
      { normName: normEntryName, state: entryState }
    );

    let matchedCollegeId: string | null = null;
    let matchConfidence: number | null = null;

    if (matches.length > 0) {
      matchedCollegeId = matches[0].id;
      matchConfidence = 1.0;
      matchedCollegeCount++;
      console.log(`[importRecognitionLists] EXACT MATCH: "${entry.name}" -> ${matches[0].name} (${matchedCollegeId})`);
    }

    const sourceId = entry.list_type === 'fake_university' ? ugcSourceId : aicteSourceId;

    if (!dryRun) {
      await execStatement(
        sequelize,
        `INSERT INTO cf_recognition_lists (
           list_type, name_in_list, state, list_source_id, listed_on,
           matched_college_id, match_confidence, source_id, retrieved_at,
           verified_status
         ) VALUES (
           :listType, :nameInList, :state, :listSourceId, :listedOn,
           :matchedCollegeId, :matchConfidence, :sourceId, NOW(), 'verified'
         )`,
        {
          listType: entry.list_type,
          nameInList: entry.name,
          state: entry.state,
          listSourceId: sourceId,
          listedOn: entry.listed_on,
          matchedCollegeId,
          matchConfidence,
          sourceId,
        }
      );
      insertedCount++;
    } else {
      insertedCount++;
    }
  }

  console.log(`[importRecognitionLists] Finished! Total entries inserted: ${insertedCount}, Exact DB college matches: ${matchedCollegeCount}`);
  return { insertedCount, matchedCollegeCount };
}

if (require.main === module) {
  const isDryRun = process.argv.includes('--dry-run');
  runRecognitionListsImport({ dryRun: isDryRun })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[importRecognitionLists] Failed:', err);
      process.exit(1);
    });
}
