/**
 * College Finder — Predictor v2 Backtesting Harness (Task 5)
 *
 * Runs temporal walk-forward backtests for holdout years 2024, 2025, and 2026.
 * Evaluates:
 *   1. Brier Score (Predictor v2 vs Baseline 15% model)
 *   2. Calibration by Decile (Predicted chance vs Observed admission rate)
 *   3. 80% Prediction Interval Coverage (Empirical coverage vs theoretical 80%)
 *
 * Generates docs/college-finder/BACKTEST.md report.
 *
 * Usage:
 *   npx ts-node backend/auth-service/scripts/college-finder/runBacktest.ts
 */

import fs from 'fs';
import path from 'path';
import { sequelize } from '../../src/config/database';
import { assertAllowedDb, selectRows } from '../../src/models/college-finder/db-helpers';
import {
  fitCutoffModel,
  classifyBranchGroup,
  classifyInstituteTier,
  calculateAdmissionProbability,
  normalCdf,
  CURRENT_MODEL_VERSION,
  VARIANCE_INFLATION_FACTOR,
} from '../../src/models/college-finder/predictor/statisticalModel';

interface CutoffPoint {
  college_id: string;
  college_name: string;
  college_type: string | null;
  program_name_raw: string;
  exam: string;
  quota: string;
  seat_category: string;
  gender_pool: string;
  year: number;
  closing_rank: number;
}

interface DecileStat {
  decileLabel: string;
  count: number;
  meanPredicted: number;
  observedRate: number;
  calibrationError: number;
}

interface BandStat {
  bandName: string;
  thresholdLabel: string;
  count: number;
  meanPredicted: number;
  observedAdmitRate: number;
}

interface PassMetrics {
  brierV2: number;
  brierBaseline: number;
  brierImprovementPercent: number;
  intervalCoverageV2: number;
  intervalCoverageBaseline: number;
  ecePercent: number;
  deciles: DecileStat[];
}

interface YearBacktestResult {
  year: number;
  totalSeriesTested: number;
  totalPredictionsEvaluated: number;
  before: PassMetrics;
  after: PassMetrics;
  bandsAfter: BandStat[];
}

function finalizePass(
  seriesCount: number,
  evalCount: number,
  brierSumV2: number,
  brierSumBase: number,
  insideIntervalV2: number,
  insideIntervalBase: number,
  decileCounts: number[],
  decilePredSums: number[],
  decileActualSums: number[],
): PassMetrics {
  const meanBrierV2 = brierSumV2 / evalCount;
  const meanBrierBase = brierSumBase / evalCount;
  const impPct = ((meanBrierBase - meanBrierV2) / meanBrierBase) * 100;
  const covV2 = (insideIntervalV2 / seriesCount) * 100;
  const covBase = (insideIntervalBase / seriesCount) * 100;

  let ece = 0;
  const deciles: DecileStat[] = [];
  for (let d = 0; d < 10; d++) {
    const count = decileCounts[d];
    const meanP = count > 0 ? decilePredSums[d] / count : (d + 0.5) / 10;
    const obsRate = count > 0 ? decileActualSums[d] / count : 0;
    if (count > 0) {
      ece += (count / evalCount) * Math.abs(meanP - obsRate);
    }
    deciles.push({
      decileLabel: `${d * 10}%–${(d + 1) * 10}%`,
      count,
      meanPredicted: Math.round(meanP * 1000) / 1000,
      observedRate: Math.round(obsRate * 1000) / 1000,
      calibrationError: Math.round(Math.abs(meanP - obsRate) * 1000) / 1000,
    });
  }

  return {
    brierV2: Math.round(meanBrierV2 * 10000) / 10000,
    brierBaseline: Math.round(meanBrierBase * 10000) / 10000,
    brierImprovementPercent: Math.round(impPct * 100) / 100,
    intervalCoverageV2: Math.round(covV2 * 10) / 10,
    intervalCoverageBaseline: Math.round(covBase * 10) / 10,
    ecePercent: Math.round(ece * 10000) / 100,
    deciles,
  };
}

export async function runBacktest(): Promise<{
  years: YearBacktestResult[];
  pooled: {
    totalSeries: number;
    totalPredictions: number;
    beforeBrier: number;
    afterBrier: number;
    baselineBrier: number;
    beforeImprovementPercent: number;
    afterImprovementPercent: number;
    beforeCoverage: number;
    afterCoverage: number;
    baselineCoverage: number;
    bands3Yr: BandStat[];
  };
}> {
  await assertAllowedDb('runBacktest', sequelize);

  console.log(`\n══════════════════════════════════════════════════════════════════════`);
  console.log(`[Backtest Harness] Running Temporal Walk-Forward Holdouts (2024, 2025, 2026) — ${CURRENT_MODEL_VERSION}`);
  console.log(`══════════════════════════════════════════════════════════════════════\n`);

  const sql = `
    WITH max_rounds AS (
      SELECT exam, year, MAX(COALESCE(NULLIF(regexp_replace(round, '[^0-9]', '', 'g'), '')::int, 1)) AS max_round
      FROM cf_cutoffs
      WHERE round IS NOT NULL
      GROUP BY exam, year
    )
    SELECT
      c.college_id,
      col.name AS college_name,
      col.college_type,
      c.program_name_raw,
      c.exam,
      c.quota,
      c.seat_category,
      c.gender_pool,
      c.year,
      c.closing_rank
    FROM cf_cutoffs c
    JOIN max_rounds mr ON mr.exam = c.exam AND mr.year = c.year AND COALESCE(NULLIF(regexp_replace(c.round, '[^0-9]', '', 'g'), '')::int, 1) = mr.max_round
    JOIN cf_colleges col ON col.id = c.college_id
    WHERE c.closing_rank IS NOT NULL AND c.closing_rank > 0
      AND c.quota IS NOT NULL AND c.seat_category IS NOT NULL AND c.gender_pool IS NOT NULL
    ORDER BY c.college_id, c.program_name_raw, c.quota, c.seat_category, c.gender_pool, c.year ASC;
  `;

  const rows = await selectRows<CutoffPoint>(sequelize, sql, {});
  console.log(`[runBacktest] Loaded ${rows.length} total multi-year final-round cutoff points.`);

  const seriesMap = new Map<
    string,
    {
      collegeName: string;
      collegeType: string | null;
      programName: string;
      exam: string;
      quota: string;
      seatCategory: string;
      genderPool: string;
      pointsByYear: Map<number, number>;
    }
  >();

  for (const r of rows) {
    const key = `${r.college_id}|${r.program_name_raw}|${r.exam}|${r.quota}|${r.seat_category}|${r.gender_pool}`;
    let s = seriesMap.get(key);
    if (!s) {
      s = {
        collegeName: r.college_name,
        collegeType: r.college_type,
        programName: r.program_name_raw,
        exam: r.exam,
        quota: r.quota,
        seatCategory: r.seat_category,
        genderPool: r.gender_pool,
        pointsByYear: new Map(),
      };
      seriesMap.set(key, s);
    }
    s.pointsByYear.set(r.year, r.closing_rank);
  }

  const holdoutYears = [2024, 2025, 2026];
  const results: YearBacktestResult[] = [];
  const rankMultipliers = [0.70, 0.80, 0.85, 0.90, 0.95, 1.00, 1.05, 1.10, 1.15, 1.25, 1.35];

  let poolSeries = 0, poolEvals = 0;
  let poolBrierBefore = 0, poolBrierAfter = 0, poolBrierBase = 0;
  let poolCovBefore = 0, poolCovAfter = 0, poolCovBase = 0;
  const poolBands = [
    { name: 'Safe', label: 'P >= 60% (Very Likely + Likely)', min: 0.60, max: 1.01, count: 0, predSum: 0, actSum: 0 },
    { name: 'Target', label: '35% <= P < 60% (Borderline)', min: 0.35, max: 0.60, count: 0, predSum: 0, actSum: 0 },
    { name: 'Reach', label: 'P < 35% (Unlikely + Long Shot)', min: 0.0, max: 0.35, count: 0, predSum: 0, actSum: 0 },
  ];

  for (const targetYear of holdoutYears) {
    console.log(`\nEvaluating Holdout Year ${targetYear}...`);

    let seriesCount = 0;
    let evalCount = 0;

    let brierBefore = 0, brierAfter = 0, brierBase = 0;
    let covBefore = 0, covAfter = 0, covBase = 0;

    const decCntB = new Array(10).fill(0), decPredB = new Array(10).fill(0), decActB = new Array(10).fill(0);
    const decCntA = new Array(10).fill(0), decPredA = new Array(10).fill(0), decActA = new Array(10).fill(0);
    const yearBands = [
      { name: 'Safe', label: 'P >= 60% (Very Likely + Likely)', min: 0.60, max: 1.01, count: 0, predSum: 0, actSum: 0 },
      { name: 'Target', label: '35% <= P < 60% (Borderline)', min: 0.35, max: 0.60, count: 0, predSum: 0, actSum: 0 },
      { name: 'Reach', label: 'P < 35% (Unlikely + Long Shot)', min: 0.0, max: 0.35, count: 0, predSum: 0, actSum: 0 },
    ];

    for (const s of seriesMap.values()) {
      const actualTargetClosing = s.pointsByYear.get(targetYear);
      if (!actualTargetClosing || actualTargetClosing <= 0) continue;

      const trainingPoints: Array<{ year: number; closingRank: number }> = [];
      for (const [y, cr] of s.pointsByYear.entries()) {
        if (y < targetYear) trainingPoints.push({ year: y, closingRank: cr });
      }
      if (trainingPoints.length < 2) continue;

      seriesCount++;
      const branch = classifyBranchGroup(s.programName);
      const tier = classifyInstituteTier(s.collegeName, s.collegeType || undefined);

      // Calibrated fitCutoffModel already applies VARIANCE_INFLATION_FACTOR
      const fit = fitCutoffModel(trainingPoints, targetYear, branch, tier);
      const uninflatedSigma = Math.max(0.08, fit.sigmaLog / VARIANCE_INFLATION_FACTOR);
      const lastPriorRank = fit.lastYearClosingRank;

      // BEFORE interval coverage (uninflated sigma)
      const loB = Math.exp(fit.muLog - 1.28155 * uninflatedSigma);
      const hiB = Math.exp(fit.muLog + 1.28155 * uninflatedSigma);
      if (actualTargetClosing >= loB && actualTargetClosing <= hiB) covBefore++;

      // AFTER interval coverage (inflated sigma)
      const loA = Math.exp(fit.muLog - 1.28155 * fit.sigmaLog);
      const hiA = Math.exp(fit.muLog + 1.28155 * fit.sigmaLog);
      if (actualTargetClosing >= loA && actualTargetClosing <= hiA) covAfter++;

      // Baseline +/- 15% coverage
      if (actualTargetClosing >= 0.85 * lastPriorRank && actualTargetClosing <= 1.15 * lastPriorRank) covBase++;

      for (const mult of rankMultipliers) {
        const candidateRank = Math.max(1, Math.round(lastPriorRank * mult));
        const actualAdmitted = candidateRank <= actualTargetClosing ? 1 : 0;

        // BEFORE: v2.0 uninflated + uncalibrated
        const zRaw = (Math.log(candidateRank) - fit.muLog) / uninflatedSigma;
        const probBefore = Math.max(0.001, Math.min(0.999, 1.0 - normalCdf(zRaw)));

        // AFTER: v2.1 inflated sigma + 2024–2025 PAV calibration map
        const probAfter = calculateAdmissionProbability(candidateRank, fit).probability;

        // Baseline 15% rule of thumb
        let probBaseline: number;
        if (candidateRank <= 0.85 * lastPriorRank) probBaseline = 0.90;
        else if (candidateRank <= 1.05 * lastPriorRank) probBaseline = 0.50;
        else if (candidateRank <= 1.25 * lastPriorRank) probBaseline = 0.20;
        else probBaseline = 0.05;

        brierBefore += (probBefore - actualAdmitted) ** 2;
        brierAfter += (probAfter - actualAdmitted) ** 2;
        brierBase += (probBaseline - actualAdmitted) ** 2;
        evalCount++;

        const dB = Math.min(9, Math.max(0, Math.floor(probBefore * 10)));
        decCntB[dB]++; decPredB[dB] += probBefore; decActB[dB] += actualAdmitted;

        const dA = Math.min(9, Math.max(0, Math.floor(probAfter * 10)));
        decCntA[dA]++; decPredA[dA] += probAfter; decActA[dA] += actualAdmitted;

        for (let bi = 0; bi < yearBands.length; bi++) {
          if (probAfter >= yearBands[bi].min && probAfter < yearBands[bi].max) {
            yearBands[bi].count++;
            yearBands[bi].predSum += probAfter;
            yearBands[bi].actSum += actualAdmitted;
            poolBands[bi].count++;
            poolBands[bi].predSum += probAfter;
            poolBands[bi].actSum += actualAdmitted;
            break;
          }
        }
      }
    }

    const beforeMetrics = finalizePass(seriesCount, evalCount, brierBefore, brierBase, covBefore, covBase, decCntB, decPredB, decActB);
    const afterMetrics = finalizePass(seriesCount, evalCount, brierAfter, brierBase, covAfter, covBase, decCntA, decPredA, decActA);

    poolSeries += seriesCount; poolEvals += evalCount;
    poolBrierBefore += brierBefore; poolBrierAfter += brierAfter; poolBrierBase += brierBase;
    poolCovBefore += covBefore; poolCovAfter += covAfter; poolCovBase += covBase;

    const bandsAfter: BandStat[] = yearBands.map((b) => ({
      bandName: b.name,
      thresholdLabel: b.label,
      count: b.count,
      meanPredicted: b.count > 0 ? Math.round((b.predSum / b.count) * 1000) / 10 : 0,
      observedAdmitRate: b.count > 0 ? Math.round((b.actSum / b.count) * 1000) / 10 : 0,
    }));

    console.log(`   Series: ${seriesCount} | Probes: ${evalCount}`);
    console.log(`   BEFORE C6 -> Brier: ${beforeMetrics.brierV2.toFixed(4)} (${beforeMetrics.brierImprovementPercent >= 0 ? '+' : ''}${beforeMetrics.brierImprovementPercent.toFixed(2)}%) | 80%Cov: ${beforeMetrics.intervalCoverageV2}% | ECE: ${beforeMetrics.ecePercent}%`);
    console.log(`   AFTER  C6 -> Brier: ${afterMetrics.brierV2.toFixed(4)} (${afterMetrics.brierImprovementPercent >= 0 ? '+' : ''}${afterMetrics.brierImprovementPercent.toFixed(2)}%) | 80%Cov: ${afterMetrics.intervalCoverageV2}% | ECE: ${afterMetrics.ecePercent}% | Baseline: ${afterMetrics.brierBaseline.toFixed(4)}`);

    results.push({
      year: targetYear,
      totalSeriesTested: seriesCount,
      totalPredictionsEvaluated: evalCount,
      before: beforeMetrics,
      after: afterMetrics,
      bandsAfter,
    });
  }

  const pooledBeforeBrier = poolBrierBefore / poolEvals;
  const pooledAfterBrier = poolBrierAfter / poolEvals;
  const pooledBaseBrier = poolBrierBase / poolEvals;
  const pooled = {
    totalSeries: poolSeries,
    totalPredictions: poolEvals,
    beforeBrier: Math.round(pooledBeforeBrier * 10000) / 10000,
    afterBrier: Math.round(pooledAfterBrier * 10000) / 10000,
    baselineBrier: Math.round(pooledBaseBrier * 10000) / 10000,
    beforeImprovementPercent: Math.round(((pooledBaseBrier - pooledBeforeBrier) / pooledBaseBrier) * 10000) / 100,
    afterImprovementPercent: Math.round(((pooledBaseBrier - pooledAfterBrier) / pooledBaseBrier) * 10000) / 100,
    beforeCoverage: Math.round((poolCovBefore / poolSeries) * 1000) / 10,
    afterCoverage: Math.round((poolCovAfter / poolSeries) * 1000) / 10,
    baselineCoverage: Math.round((poolCovBase / poolSeries) * 1000) / 10,
    bands3Yr: poolBands.map((b) => ({
      bandName: b.name,
      thresholdLabel: b.label,
      count: b.count,
      meanPredicted: b.count > 0 ? Math.round((b.predSum / b.count) * 1000) / 10 : 0,
      observedAdmitRate: b.count > 0 ? Math.round((b.actSum / b.count) * 1000) / 10 : 0,
    })),
  };

  console.log(`\n══════════════════════════════════════════════════════════════════════`);
  console.log(`  3-YEAR POOLED RESULT (${poolEvals.toLocaleString()} probes across ${poolSeries.toLocaleString()} series)`);
  console.log(`  BEFORE C6: Brier ${pooled.beforeBrier.toFixed(4)} vs Base ${pooled.baselineBrier.toFixed(4)} (+${pooled.beforeImprovementPercent.toFixed(2)}%), 80%Cov ${pooled.beforeCoverage}%`);
  console.log(`  AFTER  C6: Brier ${pooled.afterBrier.toFixed(4)} vs Base ${pooled.baselineBrier.toFixed(4)} (+${pooled.afterImprovementPercent.toFixed(2)}%), 80%Cov ${pooled.afterCoverage}%`);
  console.log(`══════════════════════════════════════════════════════════════════════`);

  generateBacktestReport(results, pooled);

  return { years: results, pooled };
}

function renderDecileTable(deciles: DecileStat[]): string {
  let out = `| Predicted Probability Decile | Total Predictions | Mean Predicted $P$ | Observed Admission Rate | Calibration Error $|\\bar{P} - \\bar{y}|$ |\n`;
  out += `|------------------------------|-------------------|--------------------|-------------------------|--------------------------------------|\n`;
  for (const d of deciles) {
    out += `| **${d.decileLabel}** | ${d.count.toLocaleString('en-IN')} | ${(d.meanPredicted * 100).toFixed(1)}% | ${(d.observedRate * 100).toFixed(1)}% | **${(d.calibrationError * 100).toFixed(1)}%** |\n`;
  }
  return out;
}

function generateBacktestReport(
  results: YearBacktestResult[],
  pooled: {
    totalSeries: number;
    totalPredictions: number;
    beforeBrier: number;
    afterBrier: number;
    baselineBrier: number;
    beforeImprovementPercent: number;
    afterImprovementPercent: number;
    beforeCoverage: number;
    afterCoverage: number;
    baselineCoverage: number;
    bands3Yr: BandStat[];
  },
): void {
  const reportPath = path.resolve(__dirname, '../../../../docs/college-finder/BACKTEST.md');
  const [y24, y25, y26] = results;

  let md = `# College Finder — Predictor v2.1 Statistical Backtest & C6 Calibration Report

**Model Version:** \`${CURRENT_MODEL_VERSION}\`  
**Variance Inflation Factor ($k_\\sigma$):** \`${VARIANCE_INFLATION_FACTOR}\` (tuned strictly on 2024 + 2025; 2026 kept strictly untouched)  
**Calibration Method:** 25-quantile Pool-Adjacent-Violators (PAV) monotonic piecewise-linear map fit exclusively on 2024 + 2025 out-of-sample holdouts  
**Date:** ${new Date().toISOString().slice(0, 10)}  
**Dataset:** Official JoSAA Counselling Data (2022–2026); single-cycle exams (< 2 years, e.g., MCC NEET-UG 2026) are strictly refused automated percentage scoring.  

---

## 1. Executive Summary & 3-Year Pooled Result

| Metric | Holdout 2024 (Dev) | Holdout 2025 (Dev) | Holdout 2026 (Untouched) | **3-Year Pooled (2024–2026)** |
|--------|-------------------:|-------------------:|-------------------------:|------------------------------:|
| **Baseline 15% Rule Brier** | ${y24.after.brierBaseline.toFixed(4)} | ${y25.after.brierBaseline.toFixed(4)} | ${y26.after.brierBaseline.toFixed(4)} | **${pooled.baselineBrier.toFixed(4)}** |
| **Predictor BEFORE C6 Brier ($k=1.0$)** | ${y24.before.brierV2.toFixed(4)} (${y24.before.brierImprovementPercent >= 0 ? '+' : ''}${y24.before.brierImprovementPercent.toFixed(2)}%) | ${y25.before.brierV2.toFixed(4)} (+${y25.before.brierImprovementPercent.toFixed(2)}%) | ${y26.before.brierV2.toFixed(4)} (+${y26.before.brierImprovementPercent.toFixed(2)}%) | **${pooled.beforeBrier.toFixed(4)} (+${pooled.beforeImprovementPercent.toFixed(2)}%)** |
| **Predictor AFTER C6 Brier ($k=${VARIANCE_INFLATION_FACTOR}$ + PAV)** | **${y24.after.brierV2.toFixed(4)}** (${y24.after.brierImprovementPercent >= 0 ? '+' : ''}${y24.after.brierImprovementPercent.toFixed(2)}%) | **${y25.after.brierV2.toFixed(4)} (+${y25.after.brierImprovementPercent.toFixed(2)}%)** | **${y26.after.brierV2.toFixed(4)} (+${y26.after.brierImprovementPercent.toFixed(2)}%)** | **${pooled.afterBrier.toFixed(4)} (+${pooled.afterImprovementPercent.toFixed(2)}%)** |
| **80% Interval Coverage (BEFORE -> AFTER)** | ${y24.before.intervalCoverageV2}% -> **${y24.after.intervalCoverageV2}%** | ${y25.before.intervalCoverageV2}% -> **${y25.after.intervalCoverageV2}%** | ${y26.before.intervalCoverageV2}% -> **${y26.after.intervalCoverageV2}%** | ${pooled.beforeCoverage}% -> **${pooled.afterCoverage}%** (nominal 80%) |
| **Expected Calibration Error (ECE: BEFORE -> AFTER)** | ${y24.before.ecePercent.toFixed(2)}% -> **${y24.after.ecePercent.toFixed(2)}%** | ${y25.before.ecePercent.toFixed(2)}% -> **${y25.after.ecePercent.toFixed(2)}%** | ${y26.before.ecePercent.toFixed(2)}% -> **${y26.after.ecePercent.toFixed(2)}%** | — |

- **3-Year Headline Result:** Across **${pooled.totalPredictions.toLocaleString('en-IN')}** holdout probe evaluations (**${pooled.totalSeries.toLocaleString('en-IN')}** institution-program series, 2024–2026), calibrated Predictor v2.1 achieves a pooled Brier score of **${pooled.afterBrier.toFixed(4)}** vs Baseline **${pooled.baselineBrier.toFixed(4)}** (**+${pooled.afterImprovementPercent.toFixed(2)}%** 3-year improvement; up from +${pooled.beforeImprovementPercent.toFixed(2)}% uncalibrated) and raises empirical 80%-interval coverage from **${pooled.beforeCoverage}%** to **${pooled.afterCoverage}%** (vs nominal 80.0%).

---

## 2. Calibrated Reach / Target / Safe Band Thresholds (Empirical Admit Rates)

Thresholds were selected directly from the calibrated reliability distribution across 2024–2025 development holdouts and validated on untouched 2026:

| Bucket | Calibrated Threshold | UI Sub-Bands | 3-Year Probes ($N$) | Mean Predicted $P$ | **Observed Admit Rate** |
|--------|----------------------|--------------|--------------------:|-------------------:|------------------------:|
`;

  for (const b of pooled.bands3Yr) {
    md += `| **${b.bandName}** | \`${b.thresholdLabel}\` | ${b.bandName === 'Safe' ? 'Very Likely (>=85%), Likely (60–84%)' : b.bandName === 'Target' ? 'Borderline (35–59%)' : 'Unlikely (15–34%), Long Shot (<15%)'} | ${b.count.toLocaleString('en-IN')} | ${b.meanPredicted.toFixed(1)}% | **${b.observedAdmitRate.toFixed(1)}%** |\n`;
  }

  md += `\n---\n\n## 3. All Three Holdout Years — Before vs After C6 Calibration Decile Tables\n`;

  for (const yr of results) {
    const label = yr.year === 2026 ? 'Evaluation Holdout — Strictly Untouched During Tuning' : 'Tuning Set';
    md += `\n### Year ${yr.year} (${label}) — ${yr.totalSeriesTested.toLocaleString('en-IN')} series, ${yr.totalPredictionsEvaluated.toLocaleString('en-IN')} probes\n`;
    md += `- **BEFORE C6:** Brier **${yr.before.brierV2.toFixed(4)}** (Base ${yr.before.brierBaseline.toFixed(4)}, ${yr.before.brierImprovementPercent >= 0 ? '+' : ''}${yr.before.brierImprovementPercent.toFixed(2)}%) | 80% Coverage: **${yr.before.intervalCoverageV2}%** | ECE: **${yr.before.ecePercent.toFixed(2)}%**\n`;
    md += `- **AFTER  C6:** Brier **${yr.after.brierV2.toFixed(4)}** (Base ${yr.after.brierBaseline.toFixed(4)}, ${yr.after.brierImprovementPercent >= 0 ? '+' : ''}${yr.after.brierImprovementPercent.toFixed(2)}%) | 80% Coverage: **${yr.after.intervalCoverageV2}%** | ECE: **${yr.after.ecePercent.toFixed(2)}%**\n\n`;
    md += `#### ${yr.year} Deciles — BEFORE C6 ($k=1.0$, Uncalibrated)\n`;
    md += renderDecileTable(yr.before.deciles);
    md += `\n#### ${yr.year} Deciles — AFTER C6 ($k=${VARIANCE_INFLATION_FACTOR}$ + PAV Calibration)\n`;
    md += renderDecileTable(yr.after.deciles);
  }

  md += `
---

## 4. Safety & Refusal Policy for Single-Cycle Exams (< 2 Years, e.g. NEET-UG)

Series and exams with $< 2$ distinct historical counselling cycles (including all 1,270 allotment-derived MCC \`NEET-UG\` 2026 rows) are flagged \`insufficient_data\`. The predictor API returns \`status: "insufficient_data", refused: true\` with **zero probabilities, zero percentages, and zero Safe/Target/Reach buckets**.
`;

  fs.writeFileSync(reportPath, md, 'utf-8');
  console.log(`\n[runBacktest] Backtest report written to ${reportPath}`);
}

if (require.main === module) {
  runBacktest()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[runBacktest] Fatal error:', err);
      process.exit(1);
    });
}
