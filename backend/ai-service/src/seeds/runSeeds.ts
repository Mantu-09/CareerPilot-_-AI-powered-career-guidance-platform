/**
 * RAG Knowledge Base Seeder
 * 
 * Seeds the content_embeddings table with curated Indian career guidance data
 * covering colleges, entrance exams, career paths, and student scenarios.
 * 
 * Usage:
 *   npm run seed:knowledge          — upserts only new/changed records
 *   npm run seed:knowledge -- --force  — forces re-embed ALL records
 * 
 * Safe to run multiple times — uses ON CONFLICT upsert keyed on (entity_type, entity_id).
 * Does NOT drop or modify any existing tables.
 */

import * as dotenv from 'dotenv';
dotenv.config();

import { query } from '../config/database';
import { generateEmbeddings } from '../services/gemini';
import { createHash } from 'crypto';

import { SeedDocument, collegeSeeds } from './colleges';
import { examSeeds } from './exams';
import { careerSeeds } from './careers';
import { studentScenarioSeeds } from './student_scenarios';

// ─── Config ──────────────────────────────────────────────────────────────────

const BATCH_SIZE = 10;          // embeddings per API call (stay under rate limits)
const INTER_BATCH_DELAY_MS = 6500; // stay strictly below 100 RPM free-tier embedding ceiling
const FORCE_RESEED = process.argv.includes('--force');

// ─── Helpers ─────────────────────────────────────────────────────────────────

function hashContent(text: string): string {
  return createHash('sha256').update(text).digest('hex');
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ─── Core upsert function ────────────────────────────────────────────────────

async function upsertDocument(doc: SeedDocument, embedding: number[]): Promise<void> {
  const embeddingStr = `[${embedding.join(',')}]`;
  const hash = hashContent(doc.contentText);

  await query(
    `INSERT INTO content_embeddings 
       (entity_type, entity_id, content_text, content_title, content_summary,
        embedding, metadata, url_path, content_hash, last_synced_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6::vector, $7, $8, $9, NOW(), NOW())
     ON CONFLICT (entity_type, entity_id) 
     DO UPDATE SET
       content_text     = EXCLUDED.content_text,
       content_title    = EXCLUDED.content_title,
       content_summary  = EXCLUDED.content_summary,
       embedding        = EXCLUDED.embedding,
       metadata         = EXCLUDED.metadata,
       url_path         = EXCLUDED.url_path,
       content_hash     = EXCLUDED.content_hash,
       last_synced_at   = NOW(),
       updated_at       = NOW()`,
    [
      doc.entityType,
      doc.entityId,
      doc.contentText,
      doc.contentTitle,
      doc.contentSummary,
      embeddingStr,
      JSON.stringify(doc.metadata),
      doc.urlPath,
      hash,
    ]
  );
}

// ─── Batch processor ─────────────────────────────────────────────────────────

async function seedBatch(
  docs: SeedDocument[],
  label: string
): Promise<{ seeded: number; skipped: number; errors: number }> {
  let seeded = 0;
  let skipped = 0;
  let errors = 0;

  // Filter docs that need upserting (hash changed or new)
  const toProcess: SeedDocument[] = [];

  if (!FORCE_RESEED) {
    for (const doc of docs) {
      const hash = hashContent(doc.contentText);
      const existing = await query(
        'SELECT content_hash FROM content_embeddings WHERE entity_type = $1 AND entity_id = $2',
        [doc.entityType, doc.entityId]
      );
      if (existing.rows.length === 0 || existing.rows[0].content_hash !== hash) {
        toProcess.push(doc);
      } else {
        skipped++;
      }
    }
  } else {
    toProcess.push(...docs);
  }

  if (toProcess.length === 0) {
    console.log(`  [${label}] ✓ All ${docs.length} records up to date (skipped)`);
    return { seeded: 0, skipped: docs.length, errors: 0 };
  }

  console.log(`  [${label}] Embedding ${toProcess.length}/${docs.length} records...`);

  // Process in batches
  for (let i = 0; i < toProcess.length; i += BATCH_SIZE) {
    const batch = toProcess.slice(i, i + BATCH_SIZE);
    const batchNum = Math.floor(i / BATCH_SIZE) + 1;
    const totalBatches = Math.ceil(toProcess.length / BATCH_SIZE);

    try {
      const texts = batch.map(d => `${d.contentTitle}\n\n${d.contentText}`);
      const embeddings = await generateEmbeddings(texts);

      for (let j = 0; j < batch.length; j++) {
        try {
          await upsertDocument(batch[j], embeddings[j]);
          seeded++;
        } catch (err) {
          console.error(`    ✗ Failed to upsert ${batch[j].entityId}:`, (err as Error).message);
          errors++;
        }
      }

      console.log(`    Batch ${batchNum}/${totalBatches} done (${Math.min(i + BATCH_SIZE, toProcess.length)}/${toProcess.length})`);
    } catch (err) {
      console.error(`    ✗ Embedding API error on batch ${batchNum}:`, (err as Error).message);
      errors += batch.length;
    }

    // Rate limit pause between batches
    if (i + BATCH_SIZE < toProcess.length) {
      await sleep(INTER_BATCH_DELAY_MS);
    }
  }

  return { seeded, skipped, errors };
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  console.log('');
  console.log('╔══════════════════════════════════════════════════════╗');
  console.log('║        CareerPilot RAG Knowledge Base Seeder         ║');
  console.log('╚══════════════════════════════════════════════════════╝');
  console.log('');

  if (FORCE_RESEED) {
    console.log('  ⚡ Force mode: re-embedding ALL records');
  } else {
    console.log('  🔄 Incremental mode: skipping unchanged records');
  }
  console.log('');

  // Verify DB connection
  try {
    await query('SELECT 1');
    console.log('  ✓ Database connected\n');
  } catch (err) {
    console.error('  ✗ Database connection failed:', (err as Error).message);
    process.exit(1);
  }

  // Verify content_embeddings table exists
  try {
    await query('SELECT COUNT(*) FROM content_embeddings LIMIT 1');
  } catch (err) {
    console.error('  ✗ content_embeddings table not found. Run migrations first.');
    process.exit(1);
  }

  const allSeedGroups: Array<{ label: string; docs: SeedDocument[] }> = [
    { label: 'Colleges (30)',         docs: collegeSeeds },
    { label: 'Exams (25)',            docs: examSeeds },
    { label: 'Careers (15)',          docs: careerSeeds },
    { label: 'Student Scenarios (10)', docs: studentScenarioSeeds },
  ];

  let totalSeeded = 0;
  let totalSkipped = 0;
  let totalErrors = 0;
  const startTime = Date.now();

  for (const group of allSeedGroups) {
    console.log(`\n📚 ${group.label}`);
    const result = await seedBatch(group.docs, group.label);
    totalSeeded += result.seeded;
    totalSkipped += result.skipped;
    totalErrors += result.errors;

    if (result.errors > 0) {
      console.warn(`  ⚠️  ${result.errors} errors in ${group.label}`);
    }
  }

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

  console.log('');
  console.log('╔══════════════════════════════════════════════════════╗');
  console.log(`║  ✅ Done in ${elapsed}s`);
  console.log(`║  📊 Seeded:  ${totalSeeded}`);
  console.log(`║  ⏭️  Skipped: ${totalSkipped}`);
  if (totalErrors > 0) {
    console.log(`║  ❌ Errors:  ${totalErrors}`);
  }
  console.log('╚══════════════════════════════════════════════════════╝');
  console.log('');

  // Final count in DB
  try {
    const countResult = await query(
      `SELECT entity_type, COUNT(*) as count 
       FROM content_embeddings 
       WHERE entity_type LIKE 'knowledge_%'
       GROUP BY entity_type ORDER BY entity_type`
    );
    if (countResult.rows.length > 0) {
      console.log('  Knowledge base totals in DB:');
      for (const row of countResult.rows) {
        console.log(`    ${row.entity_type}: ${row.count} records`);
      }
      console.log('');
    }
  } catch {
    // Non-critical
  }

  process.exit(totalErrors > 0 ? 1 : 0);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
