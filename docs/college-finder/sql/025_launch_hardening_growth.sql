-- Migration 025: Launch Hardening and Growth (Freshness Monitors & Performance Indexes)
-- Phase 13: Additive only, idempotent DDL

-- 1. Additive columns on cf_sources to track HTTP headers and hash changes
ALTER TABLE cf_sources 
  ADD COLUMN IF NOT EXISTS last_checked_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS content_hash VARCHAR(128),
  ADD COLUMN IF NOT EXISTS last_http_status INTEGER,
  ADD COLUMN IF NOT EXISTS last_modified_header VARCHAR(128),
  ADD COLUMN IF NOT EXISTS etag_header VARCHAR(128),
  ADD COLUMN IF NOT EXISTS domain VARCHAR(50) DEFAULT 'general';

CREATE INDEX IF NOT EXISTS idx_cf_sources_domain ON cf_sources(domain);

-- 2. Freshness alerts table for alerting operator upon new releases from JoSAA, MCC, NIRF, AICTE, NAAC
CREATE TABLE IF NOT EXISTS cf_freshness_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID REFERENCES cf_sources(id) ON DELETE SET NULL,
  source_name VARCHAR(255) NOT NULL,
  domain VARCHAR(50) NOT NULL,
  alert_type VARCHAR(50) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'unread',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_cf_freshness_alerts_domain_status ON cf_freshness_alerts(domain, status);
CREATE INDEX IF NOT EXISTS idx_cf_freshness_alerts_created_at ON cf_freshness_alerts(created_at DESC);

-- 3. Compound performance indexes for high-throughput predictor and catalog queries
CREATE INDEX IF NOT EXISTS idx_cf_colleges_status_completeness 
  ON cf_colleges(status, data_completeness_score);

CREATE INDEX IF NOT EXISTS idx_cf_cutoffs_exam_year_round 
  ON cf_cutoffs(exam, year, round);
