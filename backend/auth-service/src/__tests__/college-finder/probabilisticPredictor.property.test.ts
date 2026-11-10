/**
 * College Finder — Probabilistic Predictor Property & Calibration Tests (Phase 4)
 *
 * Mathematically verifies:
 *   1. Monotonicity Property: For any model parameters, better rank (smaller R) NEVER lowers admission chance.
 *   2. Spread Property: Spread (sigma) captures volatility correctly without uncalibrated borderline amplification.
 *   3. Insufficient Data Property: < 2 years data strictly flags 'insufficient_data' without guessing numbers.
 *   4. Band Classification Invariants: Probability bands strictly follow definition thresholds.
 *   5. High-precision erf / normalCdf numerical correctness.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  erf,
  normalCdf,
  fitCutoffModel,
  calculateAdmissionProbability,
  ModelFitParameters,
} from '../../models/college-finder/predictor/statisticalModel';

describe('Probabilistic Predictor Property & Calibration Tests', () => {
  // ── 1. Numerical CDF Accuracy ───────────────────────────────────────────────
  describe('Standard Normal CDF Numerical Correctness', () => {
    it('erf(0) === 0, erf(-x) === -erf(x)', () => {
      assert.strictEqual(erf(0), 0);
      assert.ok(Math.abs(erf(1.0) + erf(-1.0)) < 1e-7);
    });

    it('normalCdf(0) === 0.50', () => {
      assert.ok(Math.abs(normalCdf(0) - 0.5) < 1e-6);
    });

    it('normalCdf(1.95996) ~= 0.975 (95% two-sided z-score)', () => {
      assert.ok(Math.abs(normalCdf(1.95996) - 0.975) < 1e-4);
    });

    it('normalCdf(-1.95996) ~= 0.025', () => {
      assert.ok(Math.abs(normalCdf(-1.95996) - 0.025) < 1e-4);
    });

    it('normalCdf(-1.28155) ~= 0.10, normalCdf(1.28155) ~= 0.90 (80% coverage interval)', () => {
      assert.ok(Math.abs(normalCdf(-1.28155) - 0.10) < 1e-4);
      assert.ok(Math.abs(normalCdf(1.28155) - 0.90) < 1e-4);
    });
  });

  // ── 2. Monotonicity Property ────────────────────────────────────────────────
  describe('Property 1: Monotonicity — Better rank NEVER lowers admission chance', () => {
    const testCases: Array<{ name: string; params: ModelFitParameters }> = [
      {
        name: 'Top Tier CSE (low volatility)',
        params: {
          muLog: Math.log(1200),
          sigmaLog: 0.12,
          trendLog: -0.02,
          isShrunk: false,
          dataPointsCount: 5,
          yearMin: 2022,
          yearMax: 2026,
          confidenceScore: 0.95,
          confidenceLevel: 'high',
          lastYearClosingRank: 1210,
        },
      },
      {
        name: 'Mid Tier Mechanical (moderate volatility)',
        params: {
          muLog: Math.log(18500),
          sigmaLog: 0.22,
          trendLog: 0.04,
          isShrunk: false,
          dataPointsCount: 4,
          yearMin: 2023,
          yearMax: 2026,
          confidenceScore: 0.95,
          confidenceLevel: 'high',
          lastYearClosingRank: 19100,
        },
      },
      {
        name: 'High Volatility Shrunk Series',
        params: {
          muLog: Math.log(65000),
          sigmaLog: 0.35,
          trendLog: 0.08,
          isShrunk: true,
          dataPointsCount: 3,
          yearMin: 2024,
          yearMax: 2026,
          confidenceScore: 0.75,
          confidenceLevel: 'medium',
          lastYearClosingRank: 64200,
        },
      },
    ];

    for (const tc of testCases) {
      it(`holds across 500 ascending ranks for ${tc.name}`, () => {
        const median = Math.exp(tc.params.muLog);
        const startRank = Math.max(1, Math.round(median * 0.2));
        const endRank = Math.round(median * 3.0);
        const step = Math.max(1, Math.round((endRank - startRank) / 500));

        let previousProb = 1.0;
        for (let r = startRank; r <= endRank; r += step) {
          const res = calculateAdmissionProbability(r, tc.params);
          assert.ok(
            res.probability <= previousProb + 1e-9,
            `Monotonicity violation at rank ${r}: prob ${res.probability} > previous ${previousProb}`,
          );
          previousProb = res.probability;
        }
      });
    }
  });

  // ── 3. Spread Property ──────────────────────────────────────────────────────
  describe('Property 2: Spread Impact on Borderline vs Tail Ranks', () => {
    it('increasing sigma flattens probabilities towards 50% at median', () => {
      const baseParams: ModelFitParameters = {
        muLog: Math.log(10000),
        sigmaLog: 0.15,
        trendLog: 0,
        isShrunk: false,
        dataPointsCount: 5,
        yearMin: 2022,
        yearMax: 2026,
        confidenceScore: 0.95,
        confidenceLevel: 'high',
        lastYearClosingRank: 10000,
      };

      // Exactly at the median: P should be ~50% regardless of sigma
      const atMedianTight = calculateAdmissionProbability(10000, { ...baseParams, sigmaLog: 0.10 });
      const atMedianWide = calculateAdmissionProbability(10000, { ...baseParams, sigmaLog: 0.30 });
      assert.strictEqual(atMedianTight.probabilityPercent, 50);
      assert.strictEqual(atMedianWide.probabilityPercent, 50);

      // Slightly above median (borderline safe, rank 9,000):
      // A tighter sigma yields higher confidence of admission than a noisy wide sigma
      const probTightSafe = calculateAdmissionProbability(9000, { ...baseParams, sigmaLog: 0.10 }).probability;
      const probWideSafe = calculateAdmissionProbability(9000, { ...baseParams, sigmaLog: 0.30 }).probability;
      assert.ok(probTightSafe > probWideSafe, 'Tighter sigma should give higher certainty for safe rank');

      // Far reach (rank 15,000, 50% beyond cutoff):
      // A wide sigma gives higher tail probability than an impossible tight distribution
      const probTightReach = calculateAdmissionProbability(15000, { ...baseParams, sigmaLog: 0.10 }).probability;
      const probWideReach = calculateAdmissionProbability(15000, { ...baseParams, sigmaLog: 0.30 }).probability;
      assert.ok(probWideReach > probTightReach, 'Wider volatility should properly capture long-shot tail risk');
      assert.ok(probWideReach < 0.20, 'Even with wide volatility, 15,000 against 10,000 cutoff should remain unlikely/reach');
    });
  });

  // ── 4. Insufficient Data Property ───────────────────────────────────────────
  describe('Property 3: Insufficient Data Safety Guard', () => {
    it('returns insufficient_data and null probabilityPercent when series < 2 years', () => {
      const singleYearFit = fitCutoffModel([{ year: 2026, closingRank: 4500 }]);
      assert.strictEqual(singleYearFit.confidenceLevel, 'insufficient_data');

      const res = calculateAdmissionProbability(4000, singleYearFit);
      assert.strictEqual(res.probabilityBand, 'insufficient_data');
      assert.strictEqual(res.probabilityPercent, null);
      assert.strictEqual(res.isSufficientData, false);
      assert.match(res.howWeCalculated, /insufficient/i);
    });

    it('promotes to low confidence when series has 2 years', () => {
      const twoYearFit = fitCutoffModel([
        { year: 2025, closingRank: 4400 },
        { year: 2026, closingRank: 4500 },
      ]);
      assert.strictEqual(twoYearFit.confidenceLevel, 'low');

      const res = calculateAdmissionProbability(4000, twoYearFit);
      assert.ok(res.isSufficientData);
      assert.notStrictEqual(res.probabilityPercent, null);
    });
  });

  // ── 5. Probability Band Invariant Tests ─────────────────────────────────────
  describe('Property 4: Probability Band Invariants', () => {
    const params: ModelFitParameters = {
      muLog: Math.log(10000),
      sigmaLog: 0.15,
      trendLog: 0,
      isShrunk: false,
      dataPointsCount: 5,
      yearMin: 2022,
      yearMax: 2026,
      confidenceScore: 0.95,
      confidenceLevel: 'high',
      lastYearClosingRank: 10000,
    };

    it('classifies Very Likely for P >= 85%', () => {
      // rank = 8,000 is ~1.5 sigma below cutoff -> ~93%
      const res = calculateAdmissionProbability(8000, params);
      assert.strictEqual(res.probabilityBand, 'very_likely');
      assert.ok(res.probability >= 0.85);
    });

    it('classifies Likely for 60% <= P < 85%', () => {
      // rank = 9,200 is ~0.55 sigma below cutoff -> ~71%
      const res = calculateAdmissionProbability(9200, params);
      assert.strictEqual(res.probabilityBand, 'likely');
      assert.ok(res.probability >= 0.60 && res.probability < 0.85);
    });

    it('classifies Borderline for 35% <= P < 60%', () => {
      // rank = 10,200 is close to cutoff -> ~45%
      const res = calculateAdmissionProbability(10200, params);
      assert.strictEqual(res.probabilityBand, 'borderline');
      assert.ok(res.probability >= 0.35 && res.probability < 0.60);
    });

    it('classifies Unlikely for 15% <= P < 35%', () => {
      // rank = 11,200 is ~0.75 sigma above cutoff -> ~22%
      const res = calculateAdmissionProbability(11200, params);
      assert.strictEqual(res.probabilityBand, 'unlikely');
      assert.ok(res.probability >= 0.15 && res.probability < 0.35);
    });

    it('classifies Long shot for P < 15%', () => {
      // rank = 13,000 is ~1.75 sigma above cutoff -> ~4%
      const res = calculateAdmissionProbability(13000, params);
      assert.strictEqual(res.probabilityBand, 'long_shot');
      assert.ok(res.probability < 0.15);
    });
  });
});
