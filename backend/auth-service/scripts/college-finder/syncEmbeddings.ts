/**
 * College Finder — Incremental Semantic Embeddings Synchronizer
 *
 * Implements Prompt 7 Step 4:
 *   • Incremental sync via SHA-256 data_hash
 *   • Batch upserts with exponential retry/backoff
 *   • Deletes vectors of hidden colleges (status = 'hidden')
 *   • Default scope: NIRF-ranked or AICTE-approved colleges only (keeps storage tight)
 *   • Full AISHE-wide embedding requires explicit opt-in flag (--all-aishe)
 *   • Prints vector count and cost/storage estimates before writing
 *   • Supports flags: --dry-run, --min-completeness N, --streams a,b, --nirf-only, --limit N, --yes
 */

import readline from 'readline';
import { sequelize } from '../../src/config/database';
import { selectRows, execStatement, assertAllowedDb } from '../../src/models/college-finder/db-helpers';
import { buildCollegeEmbeddingDocument, CollegeDocumentInput } from '../../src/services/college-finder/documentBuilder';
import { generateQueryEmbedding, CF_VECTOR_NAMESPACE_V2, CF_EMBEDDING_DIMENSIONS } from '../../src/services/college-finder/vectorStore.service';
import { logger } from '../../src/utils/logger';

interface SyncCliArgs {
  dryRun: boolean;
  minCompleteness?: number;
  streams?: string[];
  nirfOnly: boolean;
  limit?: number;
  allAishe: boolean;
  autoConfirm: boolean;
}

function parseCliArgs(): SyncCliArgs {
  const args = process.argv.slice(2);
  const result: SyncCliArgs = {
    dryRun: args.includes('--dry-run'),
    nirfOnly: args.includes('--nirf-only'),
    allAishe: args.includes('--all-aishe'),
    autoConfirm: args.includes('--yes') || args.includes('-y'),
  };

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--min-completeness' && args[i + 1]) {
      result.minCompleteness = parseInt(args[i + 1], 10);
    }
    if (args[i] === '--limit' && args[i + 1]) {
      result.limit = parseInt(args[i + 1], 10);
    }
    if (args[i] === '--streams' && args[i + 1]) {
      result.streams = args[i + 1].split(',').map((s) => s.trim());
    }
  }

  return result;
}

async function promptConfirmation(question: string): Promise<boolean> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(`${question} (y/N): `, (answer) => {
      rl.close();
      resolve(answer.trim().toLowerCase() === 'y' || answer.trim().toLowerCase() === 'yes');
    });
  });
}

export async function runSyncEmbeddings(): Promise<void> {
  const flags = parseCliArgs();
  if (!flags.dryRun) {
    await assertAllowedDb('syncEmbeddings', sequelize);
  }
  console.log('══════════════════════════════════════════════════════════════════════');
  console.log('  College Finder — Semantic Embeddings Synchronization');
  console.log(`  Namespace       : ${CF_VECTOR_NAMESPACE_V2}`);
  console.log(`  Model           : ${process.env.CF_EMBED_MODEL || process.env.CF_EMBEDDING_MODEL || 'gemini-embedding-2'} (${CF_EMBEDDING_DIMENSIONS} dimensions)`);
  console.log(`  Scope           : ${flags.allAishe ? 'FULL AISHE (Explicit opt-in)' : 'Curated (NIRF-ranked or AICTE-approved)'}`);
  console.log(`  Dry Run         : ${flags.dryRun}`);
  console.log('══════════════════════════════════════════════════════════════════════\n');

  // 1. Delete vectors for hidden colleges
  const deleteHiddenSql = `
    DELETE FROM cf_college_embeddings
    WHERE namespace = :namespace
      AND college_id IN (SELECT id FROM cf_colleges WHERE status = 'hidden');
  `;
  if (!flags.dryRun) {
    try {
      await execStatement(sequelize, deleteHiddenSql, { namespace: CF_VECTOR_NAMESPACE_V2 });
      console.log('✔ Cleaned up vectors for hidden/inactive institutions.');
    } catch (cleanErr: any) {
      console.warn('⚠ Could not delete hidden embeddings (table may not exist yet):', cleanErr.message);
    }
  }

  // 2. Query target candidates according to scope and filters
  let querySql = `
    SELECT 
      c.id,
      c.name,
      c.slug,
      c.state,
      c.district,
      c.city,
      c.college_type,
      c.management,
      c.institution_category,
      c.streams,
      c.aishe_code,
      c.latest_nirf_rank,
      NULL as nirf_category,
      c.latest_nirf_band as nirf_rank_band,
      c.aicte_approved,
      c.data_completeness_score as completeness_score,
      f.annual_fee,
      p.median_salary
    FROM cf_colleges c
    LEFT JOIN LATERAL (
      SELECT amount_inr as annual_fee FROM cf_fees
      WHERE college_id = c.id AND fee_type IN ('tuition', 'total_course')
      ORDER BY academic_year DESC LIMIT 1
    ) f ON true
    LEFT JOIN LATERAL (
      SELECT median_package_inr as median_salary FROM cf_placements
      WHERE college_id = c.id ORDER BY academic_year DESC LIMIT 1
    ) p ON true
    WHERE c.status = 'active'
  `;

  const replacements: Record<string, any> = {};

  if (!flags.allAishe) {
    // Default scope: NIRF-ranked or AICTE-approved only
    querySql += ` AND (c.latest_nirf_rank IS NOT NULL OR c.aicte_approved = true)`;
  }

  if (flags.nirfOnly) {
    querySql += ` AND c.latest_nirf_rank IS NOT NULL`;
  }

  if (flags.minCompleteness !== undefined) {
    querySql += ` AND c.data_completeness_score >= :minCompleteness`;
    replacements.minCompleteness = flags.minCompleteness;
  }

  if (flags.streams && flags.streams.length > 0) {
    querySql += ` AND c.streams && ARRAY[:streams]`;
    replacements.streams = flags.streams;
  }

  querySql += ` ORDER BY c.latest_nirf_rank ASC NULLS LAST, c.data_completeness_score DESC`;

  if (flags.limit) {
    querySql += ` LIMIT :limit`;
    replacements.limit = flags.limit;
  }

  const colleges = await selectRows<CollegeDocumentInput>(sequelize, querySql, replacements);
  console.log(`Candidate pool selected: ${colleges.length} institutions.`);

  // 3. Fetch existing hashes for incremental comparison
  const existingSql = `
    SELECT college_id, data_hash 
    FROM cf_college_embeddings 
    WHERE namespace = :namespace;
  `;
  const existingRows = await selectRows<{ college_id: string; data_hash: string }>(
    sequelize,
    existingSql,
    { namespace: CF_VECTOR_NAMESPACE_V2 },
  ).catch(() => []);

  const existingHashMap = new Map<string, string>();
  for (const r of existingRows) {
    existingHashMap.set(r.college_id, r.data_hash);
  }

  // 4. Determine what needs embedding
  const toUpsert: Array<{ doc: ReturnType<typeof buildCollegeEmbeddingDocument>; isUpdate: boolean }> = [];
  let unchangedCount = 0;

  for (const col of colleges) {
    const built = buildCollegeEmbeddingDocument(col);
    const existingHash = existingHashMap.get(col.id);

    if (existingHash && existingHash === built.data_hash) {
      unchangedCount++;
    } else {
      toUpsert.push({ doc: built, isUpdate: Boolean(existingHash) });
    }
  }

  const newCount = toUpsert.filter((u) => !u.isUpdate).length;
  const updateCount = toUpsert.filter((u) => u.isUpdate).length;

  // 5. Cost & Storage Estimation
  const bytesPerVector = CF_EMBEDDING_DIMENSIONS * 4 + 512; // 768 float4 + metadata overhead ~ 3.5 KB
  const totalStorageKb = Math.round((toUpsert.length * bytesPerVector) / 1024);
  const totalStorageMb = (totalStorageKb / 1024).toFixed(2);
  const estimatedCostUsd = '$0.00 (Google Gemini Free Tier / standard quota)';

  console.log('\n──────────────────────────────────────────────────────────────────────');
  console.log('  SYNC SUMMARY & RESOURCE ESTIMATE');
  console.log('──────────────────────────────────────────────────────────────────────');
  console.log(`  Total eligible colleges : ${colleges.length}`);
  console.log(`  Unchanged (skip)        : ${unchangedCount}`);
  console.log(`  New embeddings to create: ${newCount}`);
  console.log(`  Updates to re-embed     : ${updateCount}`);
  console.log(`  Total vectors to write  : ${toUpsert.length}`);
  console.log(`  Estimated DB storage    : ~${totalStorageMb} MB`);
  console.log(`  Estimated API cost      : ${estimatedCostUsd}`);
  console.log('──────────────────────────────────────────────────────────────────────\n');

  if (toUpsert.length === 0) {
    console.log('✔ All vector embeddings are up to date. Nothing to do.');
    return;
  }

  if (flags.dryRun) {
    console.log('✔ Dry run completed. No embeddings were written to the database.');
    return;
  }

  // 6. User confirmation
  if (!flags.autoConfirm) {
    const confirmed = await promptConfirmation(`Proceed with generating and writing ${toUpsert.length} vectors?`);
    if (!confirmed) {
      console.log('Operation aborted by user.');
      return;
    }
  }

  // 7. Batch Embedding and Upserting with Retry/Backoff
  console.log(`\nStarting batch embedding for ${toUpsert.length} colleges...`);
  const batchSize = 25;
  const modelName = process.env.CF_EMBED_MODEL || process.env.CF_EMBEDDING_MODEL || 'gemini-embedding-2';
  let processed = 0;

  for (let i = 0; i < toUpsert.length; i += batchSize) {
    const batch = toUpsert.slice(i, i + batchSize);

    for (const item of batch) {
      let attempts = 0;
      let success = false;
      let vector: number[] = [];

      while (attempts < 3 && !success) {
        attempts++;
        try {
          vector = await generateQueryEmbedding(item.doc.document_text);
          success = true;
        } catch (apiErr: any) {
          console.warn(`[Batch] Attempt ${attempts} failed for ${item.doc.college_id}: ${apiErr.message}`);
          await new Promise((r) => setTimeout(r, 1000 * Math.pow(2, attempts)));
        }
      }

      if (success && vector.length === CF_EMBEDDING_DIMENSIONS) {
        const upsertSql = `
          INSERT INTO cf_college_embeddings (
            college_id, namespace, document_text, embedding, model, data_hash, metadata, created_at, updated_at
          ) VALUES (
            :collegeId, :namespace, :docText, :vectorStr::vector, :model, :dataHash, :metadata::jsonb, NOW(), NOW()
          )
          ON CONFLICT (college_id, namespace) DO UPDATE SET
            document_text = EXCLUDED.document_text,
            embedding = EXCLUDED.embedding,
            model = EXCLUDED.model,
            data_hash = EXCLUDED.data_hash,
            metadata = EXCLUDED.metadata,
            updated_at = NOW();
        `;

        await execStatement(sequelize, upsertSql, {
          collegeId: item.doc.college_id,
          namespace: CF_VECTOR_NAMESPACE_V2,
          docText: item.doc.document_text,
          vectorStr: `[${vector.join(',')}]`,
          model: modelName,
          dataHash: item.doc.data_hash,
          metadata: JSON.stringify(item.doc.metadata),
        });
        processed++;
      }
    }

    console.log(`Progress: ${processed}/${toUpsert.length} vectors synced.`);
    // Modest delay between batches to respect rate limits
    await new Promise((r) => setTimeout(r, 200));
  }

  console.log(`\n✔ Synchronization complete! ${processed} vectors written successfully.`);
}

// Direct execution guard
if (require.main === module) {
  runSyncEmbeddings()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Sync failed:', err);
      process.exit(1);
    });
}
