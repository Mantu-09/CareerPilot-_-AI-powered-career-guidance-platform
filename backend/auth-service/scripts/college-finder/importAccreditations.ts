/**
 * College Finder — Accreditation Ingestion Script (Phase 7)
 *
 * Ingests official NAAC, NBA, and Statutory Council accreditation data
 * into cf_accreditations with full provenance and strict database safety.
 *
 * Usage:
 *   npx tsx backend/auth-service/scripts/college-finder/importAccreditations.ts [--dry-run]
 */

process.env.CF_DB_BOOTSTRAP = 'true';

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { sequelize } from '../../src/config/database';
import { assertAllowedDb, execStatement, selectRows } from '../../src/models/college-finder/db-helpers';

interface NaacEntry {
  aishe_code: string;
  name: string;
  state: string;
  framework: 'naac_legacy' | 'naac_binary' | 'naac_mbgl';
  grade?: string | null;
  cgpa?: number | null;
  status: 'accredited' | 'not_accredited' | 'awaiting';
  mbgl_level?: number | null;
  cycle?: number | null;
  valid_from: string;
  valid_to: string;
  source_ref: string;
}

interface NbaEntry {
  aishe_code: string;
  college_name: string;
  program_name: string;
  tier: 'Tier-I' | 'Tier-II';
  status: 'accredited' | 'not_accredited';
  valid_from: string;
  valid_to: string;
  washington_accord_eligible: boolean;
  statement: string;
  source_ref: string;
}

interface StatutoryEntry {
  aishe_code: string;
  college_name: string;
  state: string;
  body: 'NMC' | 'DCI' | 'BCI' | 'PCI' | 'COA' | 'INC';
  framework: 'statutory';
  status: 'accredited' | 'not_accredited';
  grade: string;
  intake?: number;
  valid_from: string;
  valid_to: string;
  source_ref: string;
}

function computeSha256(content: string): string {
  return crypto.createHash('sha256').update(content).digest('hex');
}

export async function runAccreditationsImport(options: { dryRun?: boolean } = {}) {
  await assertAllowedDb('importAccreditations', sequelize);

  const dryRun = !!options.dryRun;
  console.log(`[importAccreditations] Starting (dryRun = ${dryRun})...`);

  const basePath = path.resolve(__dirname, '../../../../docs/college-finder/imports/accreditation');
  const naacFile = path.join(basePath, 'naac_directory.json');
  const nbaFile = path.join(basePath, 'nba_programs.json');
  const statutoryFile = path.join(basePath, 'statutory_councils.json');

  if (!fs.existsSync(naacFile) || !fs.existsSync(nbaFile) || !fs.existsSync(statutoryFile)) {
    throw new Error(`Accreditation import files missing from ${basePath}`);
  }

  // Fetch sources
  const naacSources = await selectRows<{ id: string }>(
    sequelize,
    `SELECT id FROM cf_sources WHERE source_name ILIKE '%NAAC%' LIMIT 1`
  );
  const nbaSources = await selectRows<{ id: string }>(
    sequelize,
    `SELECT id FROM cf_sources WHERE source_name ILIKE '%NBA%' LIMIT 1`
  );
  const nmcSources = await selectRows<{ id: string }>(
    sequelize,
    `SELECT id FROM cf_sources WHERE source_name ILIKE '%NMC%' LIMIT 1`
  );

  const naacSourceId = naacSources[0]?.id || null;
  const nbaSourceId = nbaSources[0]?.id || null;
  const nmcSourceId = nmcSources[0]?.id || null;

  let insertedCount = 0;
  let updatedCount = 0;
  let skippedCount = 0;

  // 1. Ingest NAAC Directory
  const naacContent = fs.readFileSync(naacFile, 'utf8');
  const naacHash = computeSha256(naacContent);
  const naacData: NaacEntry[] = JSON.parse(naacContent);

  console.log(`[importAccreditations] Ingesting ${naacData.length} NAAC records...`);
  for (const entry of naacData) {
    const colleges = await selectRows<{ id: string; name: string }>(
      sequelize,
      `SELECT id, name FROM cf_colleges WHERE UPPER(aishe_code) = UPPER(:aishe) LIMIT 1`,
      { aishe: entry.aishe_code }
    );
    if (!colleges.length) {
      console.warn(`[importAccreditations] College not found for AISHE ${entry.aishe_code} (${entry.name})`);
      skippedCount++;
      continue;
    }
    const college = colleges[0];

    if (!dryRun) {
      await execStatement(
        sequelize,
        `DELETE FROM cf_accreditations 
         WHERE college_id = :collegeId AND body = 'NAAC' AND framework = :framework`,
        { collegeId: college.id, framework: entry.framework }
      );

      await execStatement(
        sequelize,
        `INSERT INTO cf_accreditations (
           college_id, program_id, body, framework, grade, cgpa, status,
           mbgl_level, cycle, valid_from, valid_to, source_id, doc_hash,
           source_ref, method, confidence, verified_status, retrieved_at
         ) VALUES (
           :collegeId, NULL, 'NAAC', :framework, :grade, :cgpa, :status,
           :mbglLevel, :cycle, :validFrom, :validTo, :sourceId, :docHash,
           :sourceRef, 'official_table', 1.0, 'verified', NOW()
         )`,
        {
          collegeId: college.id,
          framework: entry.framework,
          grade: entry.grade || null,
          cgpa: entry.cgpa || null,
          status: entry.status,
          mbglLevel: entry.mbgl_level || null,
          cycle: entry.cycle || null,
          validFrom: entry.valid_from,
          validTo: entry.valid_to,
          sourceId: naacSourceId,
          docHash: naacHash,
          sourceRef: entry.source_ref,
        }
      );
      insertedCount++;
    } else {
      insertedCount++;
    }
  }

  // 2. Ingest NBA Programs
  const nbaContent = fs.readFileSync(nbaFile, 'utf8');
  const nbaHash = computeSha256(nbaContent);
  const nbaData: NbaEntry[] = JSON.parse(nbaContent);

  console.log(`[importAccreditations] Ingesting ${nbaData.length} NBA records...`);
  for (const entry of nbaData) {
    const colleges = await selectRows<{ id: string; name: string }>(
      sequelize,
      `SELECT id, name FROM cf_colleges WHERE UPPER(aishe_code) = UPPER(:aishe) LIMIT 1`,
      { aishe: entry.aishe_code }
    );
    if (!colleges.length) {
      console.warn(`[importAccreditations] NBA college not found for AISHE ${entry.aishe_code}`);
      skippedCount++;
      continue;
    }
    const college = colleges[0];

    // Find program in cf_programs
    const progs = await selectRows<{ id: string }>(
      sequelize,
      `SELECT id FROM cf_programs 
       WHERE college_id = :collegeId 
         AND (program_name ILIKE :pName OR program_name ILIKE :pNamePrefix)
       LIMIT 1`,
      {
        collegeId: college.id,
        pName: entry.program_name,
        pNamePrefix: `${entry.program_name.split('(')[0].trim()}%`,
      }
    );
    const programId = progs[0]?.id || null;

    if (!dryRun) {
      if (programId) {
        await execStatement(
          sequelize,
          `DELETE FROM cf_accreditations WHERE college_id = :collegeId AND program_id = :programId AND body = 'NBA'`,
          { collegeId: college.id, programId }
        );
      }

      await execStatement(
        sequelize,
        `INSERT INTO cf_accreditations (
           college_id, program_id, body, framework, grade, cgpa, status,
           mbgl_level, cycle, valid_from, valid_to, source_id, doc_hash,
           source_ref, method, confidence, verified_status, retrieved_at
         ) VALUES (
           :collegeId, :programId, 'NBA', 'nba', :tier, NULL, :status,
           NULL, 1, :validFrom, :validTo, :sourceId, :docHash,
           :sourceRef, 'official_table', 1.0, 'verified', NOW()
         )`,
        {
          collegeId: college.id,
          programId,
          tier: entry.tier,
          status: entry.status,
          validFrom: entry.valid_from,
          validTo: entry.valid_to,
          sourceId: nbaSourceId,
          docHash: nbaHash,
          sourceRef: `${entry.source_ref} | WashingtonAccord: ${entry.washington_accord_eligible ? 'Yes' : 'No'} | ${entry.statement}`,
        }
      );
      insertedCount++;
    } else {
      insertedCount++;
    }
  }

  // 3. Ingest Statutory Councils
  const statutoryContent = fs.readFileSync(statutoryFile, 'utf8');
  const statutoryHash = computeSha256(statutoryContent);
  const statutoryData: StatutoryEntry[] = JSON.parse(statutoryContent);

  console.log(`[importAccreditations] Ingesting ${statutoryData.length} Statutory Council records...`);
  for (const entry of statutoryData) {
    const colleges = await selectRows<{ id: string; name: string }>(
      sequelize,
      `SELECT id, name FROM cf_colleges WHERE UPPER(aishe_code) = UPPER(:aishe) LIMIT 1`,
      { aishe: entry.aishe_code }
    );
    if (!colleges.length) {
      console.warn(`[importAccreditations] Statutory college not found for AISHE ${entry.aishe_code}`);
      skippedCount++;
      continue;
    }
    const college = colleges[0];

    if (!dryRun) {
      await execStatement(
        sequelize,
        `DELETE FROM cf_accreditations WHERE college_id = :collegeId AND body = :body`,
        { collegeId: college.id, body: entry.body }
      );

      await execStatement(
        sequelize,
        `INSERT INTO cf_accreditations (
           college_id, program_id, body, framework, grade, cgpa, status,
           mbgl_level, cycle, valid_from, valid_to, source_id, doc_hash,
           source_ref, method, confidence, verified_status, retrieved_at
         ) VALUES (
           :collegeId, NULL, :body, 'statutory', :grade, NULL, :status,
           NULL, 1, :validFrom, :validTo, :sourceId, :docHash,
           :sourceRef, 'official_table', 1.0, 'verified', NOW()
         )`,
        {
          collegeId: college.id,
          body: entry.body,
          grade: entry.grade,
          status: entry.status,
          validFrom: entry.valid_from,
          validTo: entry.valid_to,
          sourceId: entry.body === 'NMC' ? nmcSourceId : null,
          docHash: statutoryHash,
          sourceRef: entry.intake ? `${entry.source_ref} | Approved Intake: ${entry.intake}` : entry.source_ref,
        }
      );
      insertedCount++;
    } else {
      insertedCount++;
    }
  }

  console.log(`[importAccreditations] Finished! Inserted/Refreshed: ${insertedCount}, Skipped: ${skippedCount}`);
  return { insertedCount, skippedCount };
}

if (require.main === module) {
  const isDryRun = process.argv.includes('--dry-run');
  runAccreditationsImport({ dryRun: isDryRun })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[importAccreditations] Failed:', err);
      process.exit(1);
    });
}
