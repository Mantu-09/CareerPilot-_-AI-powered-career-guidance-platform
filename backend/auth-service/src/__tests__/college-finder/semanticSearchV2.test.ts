/**
 * College Finder — Semantic Search v2 & Empty Fallback Test Suite
 *
 * Verifies Phase 0 Task 3:
 *   1. Confirms college-finder-v2 namespace contains embeddings with gemini-embedding-2 (768 dims).
 *   2. Semantic search against college-finder-v2 returns similarity scores and ranked results.
 *   3. Clean fallback to SQL filtering when v2 or vector retrieval is empty:
 *      - Mode degrades to 'sql_only'
 *      - RRF scores computed from SQL rank (1 / (60 + rank))
 *      - Results are never blank, null, or broken
 *   4. Graceful handling when CF_SEMANTIC_ENABLED=false
 */

import assert from 'node:assert/strict';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

dotenv.config({ path: path.join(__dirname, '../../../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../.env') });

const testDevEnv = path.join(__dirname, '../../../.env.dev');
const testDevEnvRoot = path.join(__dirname, '../../../../.env.dev');
if (fs.existsSync(testDevEnv)) dotenv.config({ path: testDevEnv, override: true });
else if (fs.existsSync(testDevEnvRoot)) dotenv.config({ path: testDevEnvRoot, override: true });

if (process.env.NODE_ENV === 'test') {
  process.env.DB_NAME = process.env.DB_NAME_TEST || 'carrierpilot_test';
}

import { assertAllowedDb, selectRows } from '../../models/college-finder/db-helpers';
import {
  queryVectorStore,
  CF_VECTOR_NAMESPACE_V2,
  CF_EMBEDDING_DIMENSIONS,
  generateQueryEmbedding,
} from '../../services/college-finder/vectorStore.service';
import {
  executeHybridSearch,
  reciprocalRankFusion,
} from '../../services/college-finder/hybridSearch';
import { ParsedCollegeQuery } from '../../services/college-finder/parseCollegeQuery';

let totalTests = 0;
let passed = 0;
let failed = 0;

async function runTest(label: string, fn: () => void | Promise<void>) {
  totalTests++;
  try {
    await fn();
    passed++;
    console.log(`  ✅ ${label}`);
  } catch (err: any) {
    failed++;
    console.error(`  ❌ ${label}: ${err.message}`);
  }
}

async function main() {
  assertAllowedDb('semanticSearchV2.test');
  console.log('\n🧪 College Finder — Semantic Search v2 & Fallback Tests\n');

  const seq = require('../../config/database').default;
  await seq.authenticate();

  // Test 1: Verify college-finder-v2 namespace has populated embeddings
  await runTest('college-finder-v2 namespace contains populated embeddings in dev DB', async () => {
    const rows = await selectRows<{ count: string | number }>(
      seq,
      `SELECT count(*)::int as count FROM cf_college_embeddings WHERE namespace = :ns`,
      { ns: CF_VECTOR_NAMESPACE_V2 },
    );
    const count = Number(rows[0]?.count || 0);
    assert.ok(count >= 5, `Expected at least 5 embeddings in ${CF_VECTOR_NAMESPACE_V2}, found: ${count}`);

    const sample = await selectRows<{ model: string; dim: number }>(
      seq,
      `SELECT model, vector_dims(embedding) as dim 
       FROM cf_college_embeddings 
       WHERE namespace = :ns 
       LIMIT 1`,
      { ns: CF_VECTOR_NAMESPACE_V2 },
    );
    assert.strictEqual(sample[0]?.model, 'gemini-embedding-2', 'Expected model to be gemini-embedding-2');
    assert.strictEqual(Number(sample[0]?.dim), CF_EMBEDDING_DIMENSIONS, `Expected dimension ${CF_EMBEDDING_DIMENSIONS}`);
  });

  // Test 2: Semantic retrieval against college-finder-v2 returns matches
  await runTest('queryVectorStore against college-finder-v2 returns ranked semantic matches', async () => {
    // Generate real or test embedding vector
    const embedding = await generateQueryEmbedding('top engineering college in madras chennai');
    assert.strictEqual(embedding.length, CF_EMBEDDING_DIMENSIONS);

    const matches = await queryVectorStore({
      queryVector: embedding,
      namespace: CF_VECTOR_NAMESPACE_V2,
      limit: 5,
      threshold: -1.0, // Match all ranked candidates in test fixture
      customSeq: seq,
    });

    assert.ok(matches.length > 0, 'Expected at least 1 match from vector store');
    assert.ok(typeof matches[0].similarity === 'number', 'Expected numerical similarity score');
    assert.ok(matches[0].similarity <= 1.0 && matches[0].similarity >= -1.0, 'Similarity in [-1, 1]');
    assert.ok(matches[0].college_id, 'Expected college_id in result');
  });

  // Test 3: executeHybridSearch returns hybrid mode when vector results exist
  await runTest('executeHybridSearch returns mode: hybrid when vector candidates present', async () => {
    const filters: ParsedCollegeQuery = {
      states: [],
      stream: 'Engineering',
      keywords: ['IIT'],
      intent: 'find_colleges',
      budgetMaxInr: null,
      collegeType: null,
      exam: null,
      rank: null,
      };

    const sample = await selectRows<{ college_id: string }>(
      seq,
      `SELECT college_id FROM cf_college_embeddings WHERE namespace = :ns LIMIT 3`,
      { ns: CF_VECTOR_NAMESPACE_V2 },
    );
    const mockVectorCandidates = sample.map((s, idx) => ({
      college_id: s.college_id,
      score: 0.9 - idx * 0.1,
    }));

    const result = await executeHybridSearch('Indian Institute of Technology', filters, {
      mockVectorCandidates,
      limit: 5,
    });

    assert.ok(result.collegeIds.length > 0, 'Expected candidate colleges returned');
    assert.strictEqual(result.mode, 'hybrid', 'Expected mode to be hybrid');
    assert.ok(result.mergedRanks[0].rrf_score > 0, 'RRF score should be positive');
    assert.ok(result.mergedRanks.every((r) => r.college_id), 'All results must have college_id');
  });

  // Test 4: Empty vector namespace cleanly falls back to sql_only
  await runTest('executeHybridSearch cleanly falls back to sql_only when vector store is empty', async () => {
    const emptyFilters: ParsedCollegeQuery = {
      states: [],
      stream: null,
      keywords: ['Technology'],
      intent: 'find_colleges',
      budgetMaxInr: null,
      collegeType: null,
      exam: null,
      rank: null,
      };

    // Provide empty vector candidates to simulate an empty vector namespace
    const result = await executeHybridSearch('Technology', emptyFilters, {
      mockVectorCandidates: [],
      limit: 5,
    });

    assert.strictEqual(result.mode, 'sql_only', 'Must fall back to sql_only mode');
    assert.ok(result.collegeIds.length > 0, 'Must return SQL colleges, never empty when matches exist');
    assert.strictEqual(result.mergedRanks[0].semantic_rank, null, 'Semantic rank must be null in fallback');
    assert.strictEqual(result.mergedRanks[0].sql_rank, 1, 'First SQL candidate should have sql_rank 1');
    assert.strictEqual(result.mergedRanks[0].rrf_score, parseFloat((1 / (60 + 1)).toFixed(6)));
  });

  // Test 5: Direct query to non-existent namespace returns empty array gracefully without error
  await runTest('queryVectorStore on non-existent/empty namespace returns empty array without throwing', async () => {
    const dummyVector = new Array(768).fill(0.01);
    const results = await queryVectorStore({
      queryVector: dummyVector,
      namespace: 'college-finder-non-existent-namespace-999',
      customSeq: seq,
    });

    assert.ok(Array.isArray(results), 'Expected array');
    assert.strictEqual(results.length, 0, 'Expected 0 results for non-existent namespace');
  });

  // Test 6: Graceful degradation when CF_SEMANTIC_ENABLED=false
  await runTest('executeHybridSearch respects CF_SEMANTIC_ENABLED=false gracefully', async () => {
    const oldVal = process.env.CF_SEMANTIC_ENABLED;
    process.env.CF_SEMANTIC_ENABLED = 'false';

    try {
      const filters: ParsedCollegeQuery = {
        states: [],
        stream: null,
        keywords: ['Institute'],
        intent: 'find_colleges',
        budgetMaxInr: null,
        collegeType: null,
        exam: null,
        rank: null,
        };

      const result = await executeHybridSearch('Institute', filters, { limit: 5 });
      assert.strictEqual(result.mode, 'sql_only', 'Mode must be sql_only when semantic search is disabled');
      assert.ok(result.collegeIds.length > 0, 'Must return colleges from SQL filtering');
    } finally {
      if (oldVal !== undefined) {
        process.env.CF_SEMANTIC_ENABLED = oldVal;
      } else {
        delete process.env.CF_SEMANTIC_ENABLED;
      }
    }
  });

  await seq.close();

  console.log(`\nResults: ${passed}/${totalTests} tests passed.`);
  if (failed > 0) {
    console.error(`💥 ${failed} test(s) failed.`);
    process.exit(1);
  } else {
    console.log('🎉 All semanticSearchV2 tests passed!');
  }
}

main().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
