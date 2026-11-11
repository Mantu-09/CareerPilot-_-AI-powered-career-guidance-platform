-- College Finder Phase 4: Predictor v2 Precomputed Parameters Table
-- Idempotent DDL for cf_cutoff_model_params

CREATE TABLE IF NOT EXISTS cf_cutoff_model_params (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  model_version VARCHAR(50) NOT NULL,
  college_id UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
  program_name_raw VARCHAR(500) NOT NULL,
  exam_code VARCHAR(50) NOT NULL,
  quota VARCHAR(100) NOT NULL,
  seat_type VARCHAR(100) NOT NULL,
  gender_pool VARCHAR(100) NOT NULL,
  round VARCHAR(30) NOT NULL, -- 'final' or specific round like '1'
  data_points_count INT NOT NULL,
  year_min INT NOT NULL,
  year_max INT NOT NULL,
  mu_log DOUBLE PRECISION NOT NULL,
  sigma_log DOUBLE PRECISION NOT NULL,
  trend_log DOUBLE PRECISION NOT NULL,
  is_shrunk BOOLEAN NOT NULL DEFAULT FALSE,
  confidence_score DOUBLE PRECISION NOT NULL, -- 0.0 to 1.0
  confidence_level VARCHAR(30) NOT NULL, -- 'high', 'medium', 'low', 'insufficient_data'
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

CREATE INDEX IF NOT EXISTS idx_cf_model_params_exam_college ON cf_cutoff_model_params (
  exam_code, college_id
);

CREATE INDEX IF NOT EXISTS idx_cf_model_params_lookup ON cf_cutoff_model_params (
  model_version, exam_code, round
);

CREATE INDEX IF NOT EXISTS idx_cf_model_params_confidence ON cf_cutoff_model_params (
  confidence_level
);

CREATE INDEX IF NOT EXISTS idx_cf_model_params_version_sig ON cf_cutoff_model_params (
  model_version, variance_inflation_factor, calibration_checksum
);
