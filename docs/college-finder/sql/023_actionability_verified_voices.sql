-- Migration 023: Phase 11 Actionability and Verified Voices
-- Database: carrierpilot_dev

DO $$
BEGIN
  -- 1. Create cf_official_links table
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_name = 'cf_official_links'
  ) THEN
    CREATE TABLE cf_official_links (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      college_id UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
      link_type VARCHAR(50) NOT NULL, -- 'website', 'admissions', 'helpline'
      url TEXT NULL,
      email TEXT NULL,
      phone TEXT NULL,
      source_url TEXT NOT NULL,
      checked_at TIMESTAMPTZ NULL,
      http_status INT NULL,
      is_redirect BOOLEAN NOT NULL DEFAULT FALSE,
      final_url TEXT NULL,
      tls_valid BOOLEAN NOT NULL DEFAULT TRUE,
      domain_consistent BOOLEAN NOT NULL DEFAULT TRUE,
      status VARCHAR(50) NOT NULL DEFAULT 'verified', -- 'verified', 'outdated', 'failed', 'queued_for_review'
      last_error TEXT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE UNIQUE INDEX idx_cf_official_links_college_type 
    ON cf_official_links (college_id, link_type);

    CREATE INDEX idx_cf_official_links_status 
    ON cf_official_links (status);
  END IF;

  -- 2. Create cf_campus_infrastructure table
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_name = 'cf_campus_infrastructure'
  ) THEN
    CREATE TABLE cf_campus_infrastructure (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      college_id UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
      campus_area_acres NUMERIC(7,2) NULL,
      boys_hostel_available BOOLEAN NULL,
      boys_hostel_capacity INT NULL,
      girls_hostel_available BOOLEAN NULL,
      girls_hostel_capacity INT NULL,
      mess_available BOOLEAN NULL,
      library_volumes INT NULL,
      sports_facilities_available BOOLEAN NULL,
      sports_facilities_details JSONB NULL DEFAULT '[]'::jsonb,
      medical_facility_available BOOLEAN NULL,
      transport_available BOOLEAN NULL,
      method VARCHAR(50) NOT NULL, -- 'institute_submitted', 'aicte_mandatory_disclosure', 'student_reported'
      verification_state VARCHAR(50) NOT NULL DEFAULT 'unverified', -- 'verified', 'unverified', 'flagged'
      verified_at TIMESTAMPTZ NULL,
      source_id UUID REFERENCES cf_sources(id) ON DELETE SET NULL,
      source_ref TEXT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE UNIQUE INDEX idx_cf_campus_infra_college_method 
    ON cf_campus_infrastructure (college_id, method);

    CREATE INDEX idx_cf_campus_infra_college 
    ON cf_campus_infrastructure (college_id);
  END IF;

  -- 3. Create cf_student_insights table
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_name = 'cf_student_insights'
  ) THEN
    CREATE TABLE cf_student_insights (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      college_id UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      is_verified_student BOOLEAN NOT NULL DEFAULT TRUE,
      enrollment_batch_year INT NULL,
      graduation_year INT NULL,
      program_name VARCHAR(255) NULL,
      hostel_rating INT NOT NULL CHECK (hostel_rating BETWEEN 1 AND 5),
      faculty_rating INT NOT NULL CHECK (faculty_rating BETWEEN 1 AND 5),
      placement_reality_rating INT NOT NULL CHECK (placement_reality_rating BETWEEN 1 AND 5),
      campus_safety_rating INT NOT NULL CHECK (campus_safety_rating BETWEEN 1 AND 5),
      cost_surprises_rating INT NOT NULL CHECK (cost_surprises_rating BETWEEN 1 AND 5),
      review_text TEXT NULL,
      display_attribution_consent BOOLEAN NOT NULL DEFAULT FALSE,
      moderation_status VARCHAR(50) NOT NULL DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
      moderated_by UUID NULL REFERENCES users(id) ON DELETE SET NULL,
      moderated_at TIMESTAMPTZ NULL,
      rejection_reason TEXT NULL,
      report_count INT NOT NULL DEFAULT 0,
      is_taken_down BOOLEAN NOT NULL DEFAULT FALSE,
      takedown_reason TEXT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE UNIQUE INDEX idx_cf_student_insights_college_user 
    ON cf_student_insights (college_id, user_id);

    CREATE INDEX idx_cf_student_insights_college_status 
    ON cf_student_insights (college_id, moderation_status);

    CREATE INDEX idx_cf_student_insights_moderation 
    ON cf_student_insights (moderation_status, report_count);
  END IF;

  -- 4. Create cf_application_deadlines table
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_name = 'cf_application_deadlines'
  ) THEN
    CREATE TABLE cf_application_deadlines (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      college_id UUID NOT NULL REFERENCES cf_colleges(id) ON DELETE CASCADE,
      admission_cycle VARCHAR(50) NOT NULL, -- e.g. '2025-2026'
      exam_name VARCHAR(100) NULL, -- e.g. 'BITSAT', 'VITEEE', 'MET'
      application_start_date DATE NULL,
      application_end_date DATE NOT NULL,
      exam_date DATE NULL,
      source_url TEXT NOT NULL,
      source_checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      notes TEXT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX idx_cf_app_deadlines_college 
    ON cf_application_deadlines (college_id);

    CREATE INDEX idx_cf_app_deadlines_end_date 
    ON cf_application_deadlines (application_end_date);
  END IF;

END $$;
