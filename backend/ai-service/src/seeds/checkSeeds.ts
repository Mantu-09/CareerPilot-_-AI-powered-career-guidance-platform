/**
 * checkSeeds.ts
 * Run with: npm run seed:check
 *
 * Queries the content_embeddings table and warns if the knowledge base looks empty.
 * Uses the same database config as the rest of the service.
 */

import * as dotenv from 'dotenv';
dotenv.config(); // loads from CWD (ai-service/) — falls back to backend/.env via ts-node-dev

import { query } from '../config/database';

// ── Seed entity types (from runSeeds.ts) ─────────────────────────────────────
const SEED_ENTITY_TYPES = [
  'knowledge_college', 'knowledge_exam', 'knowledge_career', 'knowledge_scenario',
];
// ── Platform sync entity types (from embeddingSync.ts / fullSync) ────────────
const PLATFORM_ENTITY_TYPES = [
  'college', 'coaching', 'career', 'job', 'paper', 'tutor', 'accommodation', 'counselor', 'faq',
];
const ALL_ENTITY_TYPES = [...SEED_ENTITY_TYPES, ...PLATFORM_ENTITY_TYPES];
const WARN_THRESHOLD = 50; // seeds alone give ~81; warn only if truly missing


async function checkSeeds(): Promise<void> {
  console.log('\n🔍  CareerPilot Knowledge Base — Seed Check\n' + '─'.repeat(50));

  // Verify DB connection
  try {
    await query('SELECT 1');
  } catch (err) {
    console.error('✗ Database connection failed:', (err as Error).message);
    process.exit(1);
  }

  // Per-entity-type counts
  const perTypeResult = await query(
    `SELECT entity_type, COUNT(*) AS count
     FROM content_embeddings
     WHERE entity_type = ANY($1::text[])
     GROUP BY entity_type
     ORDER BY count DESC`,
    [ALL_ENTITY_TYPES],
  );

  const counts: Record<string, number> = {};
  for (const row of perTypeResult.rows) {
    counts[row.entity_type] = parseInt(row.count, 10);
  }

  let total = 0;

  console.log('  📚 Seed knowledge (runSeeds.ts):');
  for (const entityType of SEED_ENTITY_TYPES) {
    const count = counts[entityType] ?? 0;
    total += count;
    const icon = count === 0 ? '❌' : '✅';
    console.log(`    ${icon}  ${entityType.padEnd(24)} ${count} embeddings`);
  }

  console.log('\n  🔄 Platform entities (embeddingSync):');
  for (const entityType of PLATFORM_ENTITY_TYPES) {
    const count = counts[entityType] ?? 0;
    total += count;
    const icon = count === 0 ? '⚪' : count < 10 ? '⚠️ ' : '✅';
    console.log(`    ${icon}  ${entityType.padEnd(24)} ${count} embeddings`);
  }

  console.log('\n' + '─'.repeat(50));
  console.log(`  TOTAL: ${total} embeddings\n`);


  // Overall assessment
  if (total === 0) {
    console.error(
      '🚨  CRITICAL: Knowledge base is completely empty!\n' +
      '   Run:  npm run seed:knowledge\n' +
      '   Then: npm run sync:embeddings\n',
    );
    process.exit(1);
  } else if (total < WARN_THRESHOLD) {
    console.warn(
      `⚠️   WARNING: Only ${total} embeddings found (threshold: ${WARN_THRESHOLD}).\n` +
      '   The AI responses may lack knowledge base context.\n' +
      '   Consider running:  npm run seed:knowledge && npm run sync:embeddings\n',
    );
  } else {
    console.log(`✅  Knowledge base healthy — ${total} embeddings across all types.\n`);
  }

  // Last sync time (non-fatal if table missing)
  try {
    const syncResult = await query(
      `SELECT entity_type, last_full_sync_at, total_embedded
       FROM embedding_sync_status
       ORDER BY last_full_sync_at DESC NULLS LAST`,
    );
    if (syncResult.rows.length > 0) {
      console.log('📅  Last embedding sync times:');
      for (const row of syncResult.rows) {
        const syncTime = row.last_full_sync_at
          ? new Date(row.last_full_sync_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
          : 'never';
        console.log(`   ${row.entity_type.padEnd(22)} ${syncTime}  (${row.total_embedded ?? 0} embedded)`);
      }
      console.log('');
    }
  } catch {
    // non-fatal
  }

  process.exit(0);
}

checkSeeds().catch((err) => {
  console.error('Seed check failed:', err);
  process.exit(1);
});
