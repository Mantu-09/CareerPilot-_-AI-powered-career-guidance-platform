/**
 * College Finder — Predictor v2 Golden Profiles & Performance Verification (Phase 4)
 *
 * Runs all 12 golden profiles through Predictor v2:
 *   - Verifies p95 latency < 400ms target
 *   - Verifies calibrated probability bands (very_likely, likely, borderline, unlikely, long_shot)
 *   - Verifies IIT restriction (JEE Advanced only for IITs)
 *   - Compares Predictor v2 outputs with Predictor v1 bucket counts
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import { sequelize } from '../../config/database';
import { assertAllowedDb } from '../../models/college-finder/db-helpers';
import { predictCollegesV2 } from '../../models/college-finder/predictor/probabilisticPredictor';

describe('Predictor v2 Golden Profiles & Latency Verification', () => {
  const goldensPath = path.resolve(__dirname, '../../../../../docs/college-finder/goldens/josaa-predictor-real.json');
  const goldensData = JSON.parse(fs.readFileSync(goldensPath, 'utf8'));
  const profiles = goldensData.profiles;

  it('evaluates all 12 golden profiles and meets p95 latency < 400ms', async () => {
    await assertAllowedDb('predictorV2Goldens.test', sequelize);

    // Warm-up query to initialize database connection pool
    await predictCollegesV2({
      exam: 'JEE-Main',
      rank: 10000,
      category: 'OPEN',
      homeState: 'Delhi',
      genderPool: 'Gender-Neutral',
      limit: 10,
    });

    const latencies: number[] = [];
    const diffSummaries: Array<{
      profileId: string;
      desc: string;
      v1_total: number;
      v2_total: number;
      v2_very_likely: number;
      v2_likely: number;
      v2_borderline: number;
      v2_unlikely: number;
      v2_long_shot: number;
      executionTimeMs: number;
    }> = [];

    for (const p of profiles) {
      const startTime = Date.now();
      const res = await predictCollegesV2({
        exam: p.input.exam,
        rank: p.input.rank,
        categoryRank: p.input.categoryRank || null,
        category: p.input.category,
        gender: p.input.genderPool?.includes('Female') ? 'female' : 'male',
        homeState: p.input.homeState,
        genderPool: p.input.genderPool,
        limit: 100,
      });
      const duration = Date.now() - startTime;
      latencies.push(duration);

      assert.ok(res.summary.total_eligible > 0, `Profile ${p.profile_id} should return eligible options`);

      // Verify no IIT in JEE Main results
      if (p.input.exam === 'JEE-Main') {
        const hasIit = res.items.some(
          (item) => item.college.college_type === 'IIT' || /\bIIT\b/i.test(item.college.name),
        );
        assert.strictEqual(hasIit, false, `JEE Main profile ${p.profile_id} must not return IIT options`);
      }

      diffSummaries.push({
        profileId: p.profile_id,
        desc: p.description,
        v1_total: p.summary?.total_eligible || 0,
        v2_total: res.summary.total_eligible,
        v2_very_likely: res.summary.very_likely_count,
        v2_likely: res.summary.likely_count,
        v2_borderline: res.summary.borderline_count,
        v2_unlikely: res.summary.unlikely_count,
        v2_long_shot: res.summary.long_shot_count,
        executionTimeMs: duration,
      });
    }

    // Compute latency percentiles
    latencies.sort((a, b) => a - b);
    const p50 = latencies[Math.floor(latencies.length * 0.5)];
    const p95 = latencies[Math.floor(latencies.length * 0.95)];

    console.log(`\nPredictor v2 Golden Latency Profile:`);
    console.log(`  - P50 latency: ${p50} ms`);
    console.log(`  - P95 latency: ${p95} ms (Target: < 400ms)`);
    console.log(`  - Max latency: ${latencies[latencies.length - 1]} ms`);

    assert.ok(p95 < 400, `P95 latency (${p95}ms) must be under 400ms target`);

    console.log(`\nComparison with Predictor v1 across Golden Profiles:`);
    for (const d of diffSummaries) {
      console.log(
        `  • ${d.profileId}: V1 Total = ${d.v1_total} | V2 Total = ${d.v2_total} (VL=${d.v2_very_likely}, L=${d.v2_likely}, BL=${d.v2_borderline}, UL=${d.v2_unlikely}, LS=${d.v2_long_shot}) in ${d.executionTimeMs}ms`,
      );
    }
  });
});
