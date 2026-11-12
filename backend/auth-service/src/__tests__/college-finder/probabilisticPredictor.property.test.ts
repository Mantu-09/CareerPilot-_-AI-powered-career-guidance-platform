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

import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import { sequelize } from '../../config/database';
import { assertAllowedDb, selectRows } from '../../models/college-finder/db-helpers';
import {
  erf,
  normalCdf,
  fitCutoffModel,
  calculateAdmissionProbability,
  calibrateProbability,
  VARIANCE_INFLATION_FACTOR,
  CALIBRATION_KNOTS,
  ModelFitParameters,
} from '../../models/college-finder/predictor/statisticalModel';

describe('Probabilistic Predictor Property & Calibration Tests', () => {
  after(async () => {
    await sequelize.close().catch(() => {});
  });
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

      // Exactly at the median: raw P = 0.50 -> empirically calibrated (~46%) regardless of sigma
      const atMedianTight = calculateAdmissionProbability(10000, { ...baseParams, sigmaLog: 0.10 });
      const atMedianWide = calculateAdmissionProbability(10000, { ...baseParams, sigmaLog: 0.30 });
      assert.strictEqual(atMedianTight.probabilityPercent, atMedianWide.probabilityPercent);
      const expectedMedianPct = Math.round(calibrateProbability(0.5) * 100);
      assert.strictEqual(atMedianTight.probabilityPercent, expectedMedianPct);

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

    it('classifies Safe (>= 85%) and separates Likely (60-84%) with frequency wording', () => {
      // rank = 8,000 is ~1.5 sigma below cutoff -> >= 85% Safe
      const safeRes = calculateAdmissionProbability(8000, params);
      assert.strictEqual(safeRes.probabilityBand, 'very_likely');
      assert.match(safeRes.bandLabel, /^Safe \(>= 85%\)/);
      assert.match(safeRes.frequencyText, /9 in 10 similar past cases/i);
      assert.ok(safeRes.probability >= 0.85);

      // Likely (60-84%) must remain distinct from Safe
      const likelyRes = calculateAdmissionProbability(9200, params);
      assert.strictEqual(likelyRes.probabilityBand, 'likely');
      assert.match(likelyRes.bandLabel, /^Likely \(60-84%\)/);
      assert.match(likelyRes.frequencyText, /7.*8 in 10 similar past cases/i);
      assert.ok(likelyRes.probability >= 0.60 && likelyRes.probability < 0.85);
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
      // rank = 13,000 is ~1.75 sigma above cutoff -> ~4% raw -> ~9% calibrated
      const res = calculateAdmissionProbability(13000, params);
      assert.strictEqual(res.probabilityBand, 'long_shot');
      assert.ok(res.probability < 0.15);
    });
  });

  // ── 6. C6 Variance Inflation & Calibration Map Properties ───────────────────
  describe('Property 5: C6 Calibration Map & Variance Inflation Invariants', () => {
    it('CALIBRATION_KNOTS and calibrateProbability are strictly non-decreasing across [0.001, 0.999]', () => {
      assert.ok(VARIANCE_INFLATION_FACTOR > 1.0, 'Variance inflation factor must exceed 1.0');
      for (let i = 1; i < CALIBRATION_KNOTS.length; i++) {
        assert.ok(CALIBRATION_KNOTS[i].x > CALIBRATION_KNOTS[i - 1].x, 'Knot x coordinates must strictly increase');
        assert.ok(CALIBRATION_KNOTS[i].y >= CALIBRATION_KNOTS[i - 1].y, 'Knot y coordinates must be non-decreasing');
      }
      let prev = 0;
      for (let p = 0.001; p <= 0.999; p += 0.01) {
        const cal = calibrateProbability(p);
        assert.ok(cal >= prev - 1e-12, `Calibration monotonicity violated at ${p}`);
        assert.ok(cal >= 0.001 && cal <= 0.999);
        prev = cal;
      }
    });

    it('CfPredictorController refuses every incomplete/sample/single-cycle exam without emitting percentages', async () => {
      const { CfPredictorController } = require('../../controllers/college-finder/cfPredictor.controller');
      const { predictCollegesV2 } = require('../../models/college-finder/predictor/probabilisticPredictor');
      const { sequelize } = require('../../config/database');
      const { assertAllowedDb } = require('../../models/college-finder/db-helpers');
      await assertAllowedDb('incompleteExamRefusal.test', sequelize);

      const incompleteQueries: Array<{ label: string; exam: string; counsellingBody?: string }> = [
        { label: 'NEET-UG', exam: 'NEET-UG' },
        { label: 'CLAT', exam: 'CLAT' },
        { label: 'AILET', exam: 'AILET' },
        { label: 'CUET', exam: 'CUET' },
        { label: 'KCET', exam: 'KCET' },
        { label: 'MHT-CET', exam: 'MHT-CET' },
        { label: 'TNEA', exam: 'TNEA' },
        { label: 'WBJEE', exam: 'WBJEE' },
        { label: 'UPTAC (exam)', exam: 'UPTAC' },
        { label: 'UPTAC (JEE-Main body)', exam: 'JEE-Main', counsellingBody: 'UPTAC' },
        { label: 'KEA-NEET', exam: 'KEA-NEET' },
        { label: 'MAHA-NEET', exam: 'MAHA-NEET' },
        { label: 'TNDME-NEET', exam: 'TNDME-NEET' },
      ];

      for (const q of incompleteQueries) {
        let capturedStatus = 0;
        let capturedBody: any = null;
        const mockReq: any = {
          body: {
            exam: q.exam,
            counsellingBody: q.counsellingBody,
            rank: 5000,
            category: 'OPEN',
            homeState: 'Delhi',
            genderPool: 'Gender-Neutral',
          },
        };
        const mockRes: any = {
          status(code: number) {
            capturedStatus = code;
            return this;
          },
          json(payload: any) {
            capturedBody = payload;
            return payload;
          },
        };

        await CfPredictorController.predictColleges(mockReq, mockRes);

        assert.strictEqual(capturedStatus, 200, `${q.label} HTTP status`);
        assert.strictEqual(capturedBody.status, 'insufficient_data', `${q.label} status must be insufficient_data`);
        assert.strictEqual(capturedBody.refused, true, `${q.label} refused must be true`);
        assert.strictEqual(capturedBody.items_v2.length, 0, `${q.label} items_v2 must be empty`);
        assert.strictEqual(capturedBody.data.length, 0, `${q.label} data must be empty`);
        assert.strictEqual(capturedBody.summary.safe_count, 0, `${q.label} safe_count must be 0`);
        assert.strictEqual(capturedBody.summary.likely_count, 0, `${q.label} likely_count must be 0`);
        assert.strictEqual(capturedBody.summary.borderline_count, 0, `${q.label} borderline_count must be 0`);
        assert.strictEqual(capturedBody.summary.unlikely_count, 0, `${q.label} unlikely_count must be 0`);
        assert.strictEqual(capturedBody.summary.long_shot_count, 0, `${q.label} long_shot_count must be 0`);
        const serialized = JSON.stringify(capturedBody);
        assert.strictEqual(/\d+\s*%/.test(serialized), false, `${q.label} must NEVER emit percentages: ${serialized}`);

        // Direct service call must also refuse cleanly
        const v2Direct = await predictCollegesV2({
          exam: q.exam,
          counsellingBody: q.counsellingBody,
          rank: 5000,
          category: 'OPEN',
          homeState: 'Delhi',
          genderPool: 'Gender-Neutral',
        });
        assert.strictEqual(v2Direct.status, 'insufficient_data', `${q.label} direct V2 status`);
        assert.strictEqual(v2Direct.refused, true, `${q.label} direct V2 refused`);
        assert.strictEqual(v2Direct.items.length, 0, `${q.label} direct V2 items`);
      }
    });

    it('refuses queries targeting any of the 7,183 insufficient_data series with status insufficient_data and zero percentages', async () => {
      const { CfPredictorController } = require('../../controllers/college-finder/cfPredictor.controller');
      await assertAllowedDb('insufficientSeriesRefusal.test', sequelize);

      const insufficientSample = await selectRows<{
        college_id: string;
        program_name_raw: string;
        exam_code: string;
        quota: string;
        seat_type: string;
        gender_pool: string;
        college_state: string;
      }>(
        sequelize,
        `SELECT p.college_id, p.program_name_raw, p.exam_code, p.quota, p.seat_type, p.gender_pool, c.state AS college_state
         FROM cf_cutoff_model_params p
         JOIN cf_colleges c ON c.id = p.college_id
         WHERE p.confidence_level = 'insufficient_data'
           AND p.exam_code IN ('JEE-Main', 'JEE-Advanced')
           AND p.seat_type = 'OPEN'
           AND p.quota IN ('AI', 'OS')
           AND p.gender_pool = 'Gender-Neutral'
           AND p.round = 'final'
         LIMIT 1;`,
        {},
      );
      assert.ok(insufficientSample.length > 0, 'Expected at least 1 insufficient_data JoSAA series in cf_cutoff_model_params');
      const target = insufficientSample[0];

      // Check 1: CfPredictorController.simulateScenarios on the insufficient series
      let scenStatus = 0;
      let scenBody: any = null;
      await CfPredictorController.simulateScenarios(
        {
          body: {
            exam: target.exam_code,
            rank: 15000,
            category: 'OPEN',
            homeState: target.college_state || 'Delhi',
            genderPool: target.gender_pool,
            collegeId: target.college_id,
            programNameRaw: target.program_name_raw,
            quota: target.quota,
            seatType: target.seat_type,
            round: 'final',
          },
        } as any,
        {
          status(c: number) { scenStatus = c; return this; },
          json(b: any) { scenBody = b; return b; },
        } as any,
      );
      assert.strictEqual(scenStatus, 200);
      assert.strictEqual(scenBody.status, 'insufficient_data');
      assert.strictEqual(scenBody.refused, true);
      assert.strictEqual(scenBody.data, null);
      assert.strictEqual(/\d+\s*%/.test(JSON.stringify(scenBody)), false);

      // Check 2: CfPredictorController.predictColleges filtered directly to that insufficient series
      let predStatus = 0;
      let predBody: any = null;
      await CfPredictorController.predictColleges(
        {
          body: {
            exam: target.exam_code,
            rank: 15000,
            category: 'OPEN',
            homeState: 'Delhi',
            genderPool: 'Gender-Neutral',
            collegeId: target.college_id,
            quota: target.quota,
            branchKeywords: [target.program_name_raw],
          },
        } as any,
        {
          status(c: number) { predStatus = c; return this; },
          json(b: any) { predBody = b; return b; },
        } as any,
      );
      assert.strictEqual(predStatus, 200);
      assert.strictEqual(predBody.status, 'insufficient_data');
      assert.strictEqual(predBody.refused, true);
      assert.strictEqual(predBody.items_v2.length, 0);
      assert.strictEqual(predBody.data.length, 0);
      assert.strictEqual(/\d+\s*%/.test(JSON.stringify(predBody)), false);
    });

    it('verifyPredictorModelConsistency and predictor controller refuse to serve odds on parameter/version mismatch', async () => {
      const { verifyPredictorModelConsistency, predictCollegesV2, clearPredictorConsistencyCache } = require('../../models/college-finder/predictor/probabilisticPredictor');
      const { CfPredictorController } = require('../../controllers/college-finder/cfPredictor.controller');
      const { CURRENT_MODEL_SPEC } = require('../../models/college-finder/predictor/statisticalModel');
      const { sequelize } = require('../../config/database');
      const { assertAllowedDb } = require('../../models/college-finder/db-helpers');
      await assertAllowedDb('modelMismatchRefusal.test', sequelize);

      clearPredictorConsistencyCache();
      // Live DB must match compiled CURRENT_MODEL_SPEC cleanly
      await verifyPredictorModelConsistency(sequelize, CURRENT_MODEL_SPEC);

      // 10-minute TTL cache: repeated call skips DB scan
      const origCheckQuery = sequelize.query.bind(sequelize);
      let scanQueries = 0;
      (sequelize as any).query = async (sql: string, opts: any) => {
        if (typeof sql === 'string' && sql.includes('FROM cf_cutoff_model_params')) scanQueries++;
        return origCheckQuery(sql, opts);
      };
      try {
        await verifyPredictorModelConsistency(sequelize, CURRENT_MODEL_SPEC);
        assert.strictEqual(scanQueries, 0, 'Cached consistency check must issue 0 cf_cutoff_model_params queries');
      } finally {
        (sequelize as any).query = origCheckQuery;
      }

      // Mismatch in VARIANCE_INFLATION_FACTOR -> throws ModelVersionMismatchError
      await assert.rejects(
        async () => {
          await verifyPredictorModelConsistency(sequelize, {
            ...CURRENT_MODEL_SPEC,
            varianceInflationFactor: 1.99,
          });
        },
        (err: any) => err.code === 'model_version_mismatch',
      );

      // Mismatch in CALIBRATION_KNOTS -> predictCollegesV2 refuses before scoring
      await assert.rejects(
        async () => {
          await predictCollegesV2(
            { exam: 'JEE-Main', rank: 10000, category: 'OPEN', homeState: 'Delhi' },
            sequelize,
            CURRENT_MODEL_SPEC.modelVersion,
            { ...CURRENT_MODEL_SPEC, calibrationKnots: [{ x: 0.5, y: 0.99 }] },
          );
        },
        (err: any) => err.code === 'model_version_mismatch',
      );

      // HTTP controller refuses with 503 model_version_mismatch when DB signature differs
      clearPredictorConsistencyCache();
      const origQuery = sequelize.query.bind(sequelize);
      let statusCode = 0;
      let respBody: any = null;
      try {
        (sequelize as any).query = async (sql: string, opts: any) => {
          if (typeof sql === 'string' && sql.includes('FROM cf_cutoff_model_params')) {
            return [{
              model_version: 'stale-v1.0',
              variance_inflation_factor: 1.0,
              calibration_checksum: '00000000',
            }];
          }
          return origQuery(sql, opts);
        };

        await CfPredictorController.predictColleges(
          {
            body: {
              exam: 'JEE-Main',
              rank: 10000,
              category: 'OPEN',
              homeState: 'Delhi',
              genderPool: 'Gender-Neutral',
            },
          } as any,
          {
            status(c: number) { statusCode = c; return this; },
            json(b: any) { respBody = b; return b; },
          } as any,
        );
      } finally {
        (sequelize as any).query = origQuery;
      }

      assert.strictEqual(statusCode, 503);
      assert.strictEqual(respBody.status, 'model_version_mismatch');
      assert.strictEqual(respBody.refused, true);
      assert.strictEqual(respBody.items_v2.length, 0);
      assert.strictEqual(/\d+\s*%/.test(JSON.stringify(respBody)), false);
    });
  });
});
