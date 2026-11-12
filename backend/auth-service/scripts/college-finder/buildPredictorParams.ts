/**
 * College Finder — Build Precomputed Predictor v2 Parameters (Task 4)
 *
 * Runs offline to fit log-normal location (mu), scale (sigma), and trend
 * across multi-year counselling cycles (2022-2026) for JoSAA and MCC NEET UG.
 *
 * Populates cf_cutoff_model_params for sub-millisecond predictor queries.
 *
 * Usage:
 *   npx ts-node backend/auth-service/scripts/college-finder/buildPredictorParams.ts
 */

import { sequelize } from '../../src/config/database';
import { assertAllowedDb, execStatement, selectRows } from '../../src/models/college-finder/db-helpers';
import {
  fitCutoffModel,
  classifyBranchGroup,
  classifyInstituteTier,
  HistoricalDataPoint,
  CURRENT_MODEL_VERSION,
  VARIANCE_INFLATION_FACTOR,
  EXPECTED_MODEL_CHECKSUM,
} from '../../src/models/college-finder/predictor/statisticalModel';

export { CURRENT_MODEL_VERSION };

interface RawSeriesRow {
  college_id: string;
  college_name: string;
  college_type: string | null;
  program_name_raw: string;
  exam: string;
  quota: string;
  seat_category: string;
  gender_pool: string;
  round_target: string; // 'final' or specific round
  year: number;
  closing_rank: number;
  seats_allotted: number | null;
}

export async function buildPredictorParams(targetModelVersion: string = CURRENT_MODEL_VERSION): Promise<{
  totalSeries: number;
  totalInserted: number;
  confidenceBreakdown: Record<string, number>;
}> {
  await assertAllowedDb('buildPredictorParams', sequelize);

  console.log(`\n══════════════════════════════════════════════════════════════════════`);
  console.log(`[Predictor v2] Building Precomputed Parameters for ${targetModelVersion}`);
  console.log(`══════════════════════════════════════════════════════════════════════\n`);

  // Ensure tables and indexes exist
  await sequelize.query(`
    CREATE TABLE IF NOT EXISTS cf_cutoff_model_params (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      model_version VARCHAR(50) NOT NULL,
      college_id UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
      program_name_raw VARCHAR(500) NOT NULL,
      exam_code VARCHAR(50) NOT NULL,
      quota VARCHAR(100) NOT NULL,
      seat_type VARCHAR(100) NOT NULL,
      gender_pool VARCHAR(100) NOT NULL,
      round VARCHAR(30) NOT NULL,
      data_points_count INT NOT NULL,
      year_min INT NOT NULL,
      year_max INT NOT NULL,
      mu_log DOUBLE PRECISION NOT NULL,
      sigma_log DOUBLE PRECISION NOT NULL,
      trend_log DOUBLE PRECISION NOT NULL,
      is_shrunk BOOLEAN NOT NULL DEFAULT FALSE,
      confidence_score DOUBLE PRECISION NOT NULL,
      confidence_level VARCHAR(30) NOT NULL,
      last_year_closing_rank INT,
      intake_seats INT,
      variance_inflation_factor DOUBLE PRECISION,
      calibration_checksum VARCHAR(64),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    ALTER TABLE cf_cutoff_model_params
      ADD COLUMN IF NOT EXISTS variance_inflation_factor DOUBLE PRECISION,
      ADD COLUMN IF NOT EXISTS calibration_checksum VARCHAR(64);

    CREATE UNIQUE INDEX IF NOT EXISTS idx_cf_model_params_key ON cf_cutoff_model_params (
      model_version, college_id, program_name_raw, exam_code, quota, seat_type, gender_pool, round
    );

    CREATE INDEX IF NOT EXISTS idx_cf_model_params_exam_college ON cf_cutoff_model_params(exam_code, college_id);
    CREATE INDEX IF NOT EXISTS idx_cf_model_params_confidence ON cf_cutoff_model_params(confidence_level);
    CREATE INDEX IF NOT EXISTS idx_cf_model_params_version_sig ON cf_cutoff_model_params(model_version, variance_inflation_factor, calibration_checksum);
  `);

  // 1. Query all final-round cutoffs across all years
  console.log('[buildPredictorParams] Fetching final-round multi-year cutoff series...');
  const finalRoundSql = `
    WITH max_rounds AS (
      SELECT exam, year, MAX(round::int) AS max_round
      FROM cf_cutoffs
      WHERE round ~ '^[0-9]+$'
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
      'final' AS round_target,
      c.year,
      c.closing_rank,
      c.seats_allotted
    FROM cf_cutoffs c
    JOIN max_rounds mr ON mr.exam = c.exam AND mr.year = c.year AND c.round::int = mr.max_round
    JOIN cf_colleges col ON col.id = c.college_id
    WHERE c.closing_rank IS NOT NULL AND c.closing_rank > 0
      AND c.quota IS NOT NULL AND c.seat_category IS NOT NULL AND c.gender_pool IS NOT NULL
    ORDER BY c.college_id, c.program_name_raw, c.quota, c.seat_category, c.gender_pool, c.year ASC;
  `;

  const finalRows = await selectRows<RawSeriesRow>(sequelize, finalRoundSql, {});
  console.log(`[buildPredictorParams] Loaded ${finalRows.length} final-round cutoff data points.`);

  // 2. Also query Round 1 cutoffs across all years (for round-wise admission progression)
  console.log('[buildPredictorParams] Fetching Round 1 multi-year cutoff series...');
  const round1Sql = `
    SELECT
      c.college_id,
      col.name AS college_name,
      col.college_type,
      c.program_name_raw,
      c.exam,
      c.quota,
      c.seat_category,
      c.gender_pool,
      '1' AS round_target,
      c.year,
      c.closing_rank,
      c.seats_allotted
    FROM cf_cutoffs c
    JOIN cf_colleges col ON col.id = c.college_id
    WHERE c.round = '1' AND c.closing_rank IS NOT NULL AND c.closing_rank > 0
      AND c.quota IS NOT NULL AND c.seat_category IS NOT NULL AND c.gender_pool IS NOT NULL
    ORDER BY c.college_id, c.program_name_raw, c.quota, c.seat_category, c.gender_pool, c.year ASC;
  `;

  const round1Rows = await selectRows<RawSeriesRow>(sequelize, round1Sql, {});
  console.log(`[buildPredictorParams] Loaded ${round1Rows.length} Round 1 cutoff data points.`);

  const allRows = [...finalRows, ...round1Rows];

  // 3. Group by series key
  type SeriesKey = string;
  const seriesMap = new Map<
    SeriesKey,
    {
      collegeId: string;
      collegeName: string;
      collegeType: string | null;
      programNameRaw: string;
      examCode: string;
      quota: string;
      seatType: string;
      genderPool: string;
      round: string;
      points: HistoricalDataPoint[];
    }
  >();

  for (const r of allRows) {
    const key = `${r.college_id}|${r.program_name_raw}|${r.exam}|${r.quota}|${r.seat_category}|${r.gender_pool}|${r.round_target}`;
    let existing = seriesMap.get(key);
    if (!existing) {
      existing = {
        collegeId: r.college_id,
        collegeName: r.college_name,
        collegeType: r.college_type,
        programNameRaw: r.program_name_raw,
        examCode: r.exam,
        quota: r.quota,
        seatType: r.seat_category,
        genderPool: r.gender_pool,
        round: r.round_target,
        points: [],
      };
      seriesMap.set(key, existing);
    }
    existing.points.push({
      year: r.year,
      closingRank: r.closing_rank,
      intakeSeats: r.seats_allotted,
    });
  }

  console.log(`[buildPredictorParams] Grouped into ${seriesMap.size} distinct series.`);

  // 4. Fit statistical models and prepare batch insert
  const confidenceBreakdown: Record<string, number> = {
    high: 0,
    medium: 0,
    low: 0,
    insufficient_data: 0,
  };

  const recordsToInsert: Array<{
    modelVersion: string;
    collegeId: string;
    programNameRaw: string;
    examCode: string;
    quota: string;
    seatType: string;
    genderPool: string;
    round: string;
    dataPointsCount: number;
    yearMin: number;
    yearMax: number;
    muLog: number;
    sigmaLog: number;
    trendLog: number;
    isShrunk: boolean;
    confidenceScore: number;
    confidenceLevel: string;
    lastYearClosingRank: number;
    intakeSeats: number | null;
  }> = [];

  for (const series of seriesMap.values()) {
    const branch = classifyBranchGroup(series.programNameRaw);
    const tier = classifyInstituteTier(series.collegeName, series.collegeType || undefined);

    const fit = fitCutoffModel(series.points, undefined, branch, tier);
    confidenceBreakdown[fit.confidenceLevel] = (confidenceBreakdown[fit.confidenceLevel] || 0) + 1;

    recordsToInsert.push({
      modelVersion: targetModelVersion,
      collegeId: series.collegeId,
      programNameRaw: series.programNameRaw,
      examCode: series.examCode,
      quota: series.quota,
      seatType: series.seatType,
      genderPool: series.genderPool,
      round: series.round,
      dataPointsCount: fit.dataPointsCount,
      yearMin: fit.yearMin,
      yearMax: fit.yearMax,
      muLog: fit.muLog,
      sigmaLog: fit.sigmaLog,
      trendLog: fit.trendLog,
      isShrunk: fit.isShrunk,
      confidenceScore: fit.confidenceScore,
      confidenceLevel: fit.confidenceLevel,
      lastYearClosingRank: fit.lastYearClosingRank,
      intakeSeats: fit.intakeSeats || null,
    });
  }

  // 5. Batch upsert into cf_cutoff_model_params in chunks of 500
  console.log(`[buildPredictorParams] Upserting ${recordsToInsert.length} fitted parameter records...`);
  const chunkSize = 500;
  let totalInserted = 0;

  for (let i = 0; i < recordsToInsert.length; i += chunkSize) {
    const chunk = recordsToInsert.slice(i, i + chunkSize);

    const valueRows: string[] = [];
    const replacements: Record<string, any> = {};

    chunk.forEach((rec, idx) => {
      valueRows.push(`(
        :mv_${idx}, :cid_${idx}, :pnr_${idx}, :ec_${idx}, :q_${idx}, :st_${idx}, :gp_${idx}, :r_${idx},
        :dpc_${idx}, :ymin_${idx}, :ymax_${idx}, :mu_${idx}, :sig_${idx}, :tr_${idx}, :shrunk_${idx},
        :cs_${idx}, :cl_${idx}, :lycr_${idx}, :is_${idx}, :vif_${idx}, :chk_${idx}, NOW(), NOW()
      )`);

      replacements[`mv_${idx}`] = rec.modelVersion;
      replacements[`cid_${idx}`] = rec.collegeId;
      replacements[`pnr_${idx}`] = rec.programNameRaw;
      replacements[`ec_${idx}`] = rec.examCode;
      replacements[`q_${idx}`] = rec.quota;
      replacements[`st_${idx}`] = rec.seatType;
      replacements[`gp_${idx}`] = rec.genderPool;
      replacements[`r_${idx}`] = rec.round;
      replacements[`dpc_${idx}`] = rec.dataPointsCount;
      replacements[`ymin_${idx}`] = rec.yearMin;
      replacements[`ymax_${idx}`] = rec.yearMax;
      replacements[`mu_${idx}`] = rec.muLog;
      replacements[`sig_${idx}`] = rec.sigmaLog;
      replacements[`tr_${idx}`] = rec.trendLog;
      replacements[`shrunk_${idx}`] = rec.isShrunk;
      replacements[`cs_${idx}`] = rec.confidenceScore;
      replacements[`cl_${idx}`] = rec.confidenceLevel;
      replacements[`lycr_${idx}`] = rec.lastYearClosingRank;
      replacements[`is_${idx}`] = rec.intakeSeats;
      replacements[`vif_${idx}`] = VARIANCE_INFLATION_FACTOR;
      replacements[`chk_${idx}`] = EXPECTED_MODEL_CHECKSUM;
    });

    const upsertSql = `
      INSERT INTO cf_cutoff_model_params (
        model_version, college_id, program_name_raw, exam_code, quota, seat_type, gender_pool, round,
        data_points_count, year_min, year_max, mu_log, sigma_log, trend_log, is_shrunk,
        confidence_score, confidence_level, last_year_closing_rank, intake_seats,
        variance_inflation_factor, calibration_checksum, created_at, updated_at
      ) VALUES ${valueRows.join(',\n')}
      ON CONFLICT (model_version, college_id, program_name_raw, exam_code, quota, seat_type, gender_pool, round)
      DO UPDATE SET
        data_points_count = EXCLUDED.data_points_count,
        year_min = EXCLUDED.year_min,
        year_max = EXCLUDED.year_max,
        mu_log = EXCLUDED.mu_log,
        sigma_log = EXCLUDED.sigma_log,
        trend_log = EXCLUDED.trend_log,
        is_shrunk = EXCLUDED.is_shrunk,
        confidence_score = EXCLUDED.confidence_score,
        confidence_level = EXCLUDED.confidence_level,
        last_year_closing_rank = EXCLUDED.last_year_closing_rank,
        intake_seats = EXCLUDED.intake_seats,
        variance_inflation_factor = EXCLUDED.variance_inflation_factor,
        calibration_checksum = EXCLUDED.calibration_checksum,
        updated_at = NOW();
    `;

    await execStatement(sequelize, upsertSql, replacements);
    totalInserted += chunk.length;
  }

  // Prune superseded prior model versions so production exports only calibrated C6 parameters
  await execStatement(
    sequelize,
    `DELETE FROM cf_cutoff_model_params WHERE model_version != :targetModelVersion;`,
    { targetModelVersion },
  );

  console.log(`\n✅ Finished precomputing parameters for ${targetModelVersion}:`);
  console.log(`   Total series processed: ${seriesMap.size}`);
  console.log(`   Total parameters stored: ${totalInserted}`);
  console.log(`   Confidence breakdown:`);
  console.log(`     - High (>= 4 yrs): ${confidenceBreakdown.high}`);
  console.log(`     - Medium (3 yrs):   ${confidenceBreakdown.medium}`);
  console.log(`     - Low (2 yrs):      ${confidenceBreakdown.low}`);
  console.log(`     - Insufficient (<2): ${confidenceBreakdown.insufficient_data}\n`);

  return {
    totalSeries: seriesMap.size,
    totalInserted,
    confidenceBreakdown,
  };
}

if (require.main === module) {
  buildPredictorParams()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[buildPredictorParams] Fatal error:', err);
      process.exit(1);
    });
}
