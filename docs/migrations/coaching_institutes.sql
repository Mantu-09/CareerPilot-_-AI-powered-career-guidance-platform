-- Idempotent migration: coaching_institutes and supporting tables
-- File: docs/migrations/coaching_institutes.sql
-- Run order: after main schema, before seed data
-- All statements use IF NOT EXISTS / IF NOT EXISTS-equivalent patterns

-- ─── Main table ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS coaching_institutes (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                 VARCHAR(255) NOT NULL,
  slug                 VARCHAR(255) NOT NULL UNIQUE,
  short_name           VARCHAR(100),
  tagline              TEXT,
  type                 VARCHAR(50) NOT NULL DEFAULT 'offline',   -- offline|online|hybrid
  category             VARCHAR(100),                              -- IIT-JEE, NEET, UPSC, etc.
  city                 VARCHAR(100),
  state                VARCHAR(100),
  address              TEXT,
  phone                VARCHAR(30),
  email                VARCHAR(255),
  website              VARCHAR(500),
  logo_url             TEXT,
  cover_image_url      TEXT,
  description          TEXT,
  short_description    VARCHAR(500),
  established_year     INTEGER,
  primary_exam         VARCHAR(100),
  exams_covered        TEXT[] DEFAULT '{}',
  course_mode          VARCHAR(50) DEFAULT 'offline',
  has_online_classes   BOOLEAN NOT NULL DEFAULT FALSE,
  has_offline_classes  BOOLEAN NOT NULL DEFAULT TRUE,
  has_hybrid_mode      BOOLEAN NOT NULL DEFAULT FALSE,
  total_faculty        INTEGER,
  total_centers        INTEGER,
  has_library          BOOLEAN NOT NULL DEFAULT FALSE,
  has_study_room       BOOLEAN NOT NULL DEFAULT FALSE,
  has_hostel           BOOLEAN NOT NULL DEFAULT FALSE,
  has_ac               BOOLEAN NOT NULL DEFAULT FALSE,
  has_wifi             BOOLEAN NOT NULL DEFAULT FALSE,
  fee_range            VARCHAR(100),
  average_fees         INTEGER,
  scholarship_available BOOLEAN NOT NULL DEFAULT FALSE,
  total_selections     INTEGER,
  success_rate         DECIMAL(5,2),
  overall_rating       DECIMAL(3,2) NOT NULL DEFAULT 0,
  total_reviews        INTEGER NOT NULL DEFAULT 0,
  national_rank        INTEGER,
  has_study_material   BOOLEAN NOT NULL DEFAULT FALSE,
  has_test_series      BOOLEAN NOT NULL DEFAULT FALSE,
  has_video_lectures   BOOLEAN NOT NULL DEFAULT FALSE,
  has_live_classes     BOOLEAN NOT NULL DEFAULT FALSE,
  has_mobile_app       BOOLEAN NOT NULL DEFAULT FALSE,
  is_featured          BOOLEAN NOT NULL DEFAULT FALSE,
  is_verified          BOOLEAN NOT NULL DEFAULT FALSE,
  is_premium           BOOLEAN NOT NULL DEFAULT FALSE,
  is_active            BOOLEAN NOT NULL DEFAULT TRUE,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Indexes ───────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_coaching_city     ON coaching_institutes(city);
CREATE INDEX IF NOT EXISTS idx_coaching_state    ON coaching_institutes(state);
CREATE INDEX IF NOT EXISTS idx_coaching_category ON coaching_institutes(category);
CREATE INDEX IF NOT EXISTS idx_coaching_type     ON coaching_institutes(type);
CREATE INDEX IF NOT EXISTS idx_coaching_active   ON coaching_institutes(is_active);
CREATE INDEX IF NOT EXISTS idx_coaching_featured ON coaching_institutes(is_featured);
CREATE INDEX IF NOT EXISTS idx_coaching_rating   ON coaching_institutes(overall_rating DESC);

-- ─── Courses sub-table ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS coaching_courses (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coaching_id        UUID NOT NULL REFERENCES coaching_institutes(id) ON DELETE CASCADE,
  name               VARCHAR(255) NOT NULL,
  exam_type          VARCHAR(100),
  duration           VARCHAR(100),
  duration_months    INTEGER,
  mode               VARCHAR(50) DEFAULT 'offline',
  batch_type         VARCHAR(100),
  fees               INTEGER NOT NULL DEFAULT 0,
  discounted_fees    INTEGER,
  enrollment_open    BOOLEAN NOT NULL DEFAULT TRUE,
  seats_available    INTEGER,
  is_popular         BOOLEAN NOT NULL DEFAULT FALSE,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_coaching_courses_coaching_id ON coaching_courses(coaching_id);

-- ─── Reviews sub-table ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS coaching_reviews (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coaching_id      UUID NOT NULL REFERENCES coaching_institutes(id) ON DELETE CASCADE,
  user_id          UUID REFERENCES users(id) ON DELETE SET NULL,
  overall_rating   INTEGER NOT NULL CHECK (overall_rating BETWEEN 1 AND 5),
  title            VARCHAR(255),
  review           TEXT NOT NULL,
  user_name        VARCHAR(255),
  course_enrolled  VARCHAR(255),
  year_enrolled    INTEGER,
  is_verified      BOOLEAN NOT NULL DEFAULT FALSE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_coaching_reviews_coaching_id ON coaching_reviews(coaching_id);

-- Additive column guard (idempotent via DO block)
DO \$\$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name='coaching_institutes' AND column_name='meta_title') THEN
    ALTER TABLE coaching_institutes ADD COLUMN meta_title VARCHAR(255);
    ALTER TABLE coaching_institutes ADD COLUMN meta_description TEXT;
  END IF;
END \$\$;