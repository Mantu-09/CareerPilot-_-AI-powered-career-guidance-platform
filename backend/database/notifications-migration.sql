-- ============================================================
-- CareerPilot: User Notifications Migration
-- Run against Supabase PostgreSQL
-- ============================================================

-- Notification type enum (idempotent — safe to re-run)
DO $$ BEGIN
  CREATE TYPE notification_type AS ENUM (
    'deadline_alert',
    're_engagement',
    'study_reminder'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Main notifications table
CREATE TABLE IF NOT EXISTS user_notifications (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type           notification_type NOT NULL DEFAULT 'deadline_alert',
  title          VARCHAR(200) NOT NULL,
  message        TEXT NOT NULL,
  action_prompt  TEXT,           -- pre-filled chat message for "Ask AI" button
  is_read        BOOLEAN NOT NULL DEFAULT false,
  created_at     TIMESTAMP NOT NULL DEFAULT NOW(),
  expires_at     TIMESTAMP               -- auto-expire old alerts
);

-- Index: fast unread lookup per user (most common query)
CREATE INDEX IF NOT EXISTS idx_notifs_user
  ON user_notifications(user_id, is_read, created_at DESC);

-- Index: expiry cleanup
CREATE INDEX IF NOT EXISTS idx_notifs_expires
  ON user_notifications(expires_at)
  WHERE expires_at IS NOT NULL;

-- ============================================================
-- Exam Deadlines: Curated 2025/2026 Dates
-- Used by deadlineAlertJob cron (exam seeds have no date fields)
-- ============================================================

CREATE TABLE IF NOT EXISTS exam_deadlines (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id          VARCHAR(100) NOT NULL,   -- matches seeds entityId
  exam_name        VARCHAR(200) NOT NULL,
  registration_start DATE,
  registration_end   DATE NOT NULL,         -- the deadline we alert on
  exam_date          DATE,
  keywords           TEXT[] NOT NULL,       -- matches against user targetExams (case-insensitive)
  active             BOOLEAN NOT NULL DEFAULT true,
  created_at         TIMESTAMP DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_exam_deadlines_exam_id
  ON exam_deadlines(exam_id);

-- 2025/2026 curated deadline data
INSERT INTO exam_deadlines (exam_id, exam_name, registration_start, registration_end, exam_date, keywords) VALUES
  ('jee-main-jan-2026',    'JEE Main January 2026',        '2025-10-01', '2025-11-05', '2026-01-22', ARRAY['JEE', 'JEE Main', 'jee main', 'engineering']),
  ('jee-main-apr-2026',    'JEE Main April 2026',          '2026-02-01', '2026-03-10', '2026-04-02', ARRAY['JEE', 'JEE Main', 'jee main', 'engineering']),
  ('jee-advanced-2026',    'JEE Advanced 2026',            '2026-04-23', '2026-05-05', '2026-05-24', ARRAY['JEE', 'JEE Advanced', 'jee advanced', 'IIT', 'engineering']),
  ('neet-2026',            'NEET UG 2026',                 '2026-02-01', '2026-03-31', '2026-05-03', ARRAY['NEET', 'neet', 'medical', 'MBBS']),
  ('clat-2026',            'CLAT 2026',                    '2025-07-15', '2025-11-15', '2025-12-01', ARRAY['CLAT', 'clat', 'law', 'NLU', 'legal']),
  ('cat-2025',             'CAT 2025',                     '2025-07-15', '2025-09-13', '2025-11-24', ARRAY['CAT', 'cat', 'MBA', 'management', 'IIM']),
  ('gate-2026',            'GATE 2026',                    '2025-08-28', '2025-09-26', '2026-02-01', ARRAY['GATE', 'gate', 'M.Tech', 'MTech', 'engineering postgrad']),
  ('upsc-cse-2026',        'UPSC CSE Prelims 2026',        '2026-01-22', '2026-02-11', '2026-05-24', ARRAY['UPSC', 'upsc', 'IAS', 'Civil Services', 'government']),
  ('bitsat-2026',          'BITSAT 2026',                  '2025-12-01', '2026-03-20', '2026-05-20', ARRAY['BITSAT', 'bitsat', 'BITS', 'bits pilani', 'engineering']),
  ('nda-1-2026',           'NDA I 2026',                   '2025-12-11', '2025-12-31', '2026-04-13', ARRAY['NDA', 'nda', 'defence', 'military', 'army', 'navy', 'air force']),
  ('cuet-2026',            'CUET UG 2026',                 '2026-02-01', '2026-03-22', '2026-05-01', ARRAY['CUET', 'cuet', 'DU', 'Delhi University', 'JNU', 'central university']),
  ('snap-2025',            'SNAP 2025',                    '2025-07-22', '2025-11-22', '2025-12-07', ARRAY['SNAP', 'snap', 'SIBM', 'Symbiosis', 'MBA']),
  ('nmat-2025',            'NMAT 2025',                    '2025-07-01', '2025-11-14', '2025-10-10', ARRAY['NMAT', 'nmat', 'NMIMS', 'MBA']),
  ('ipmat-2026',           'IPMAT 2026 (IIM Indore)',       '2026-01-15', '2026-03-31', '2026-05-15', ARRAY['IPMAT', 'ipmat', 'IIM', 'BBA', 'management']),
  ('mht-cet-2026',         'MHT CET 2026',                 '2026-01-15', '2026-02-28', '2026-04-20', ARRAY['MHT CET', 'mht cet', 'Maharashtra', 'engineering', 'COEP', 'VJTI']),
  ('viteee-2026',          'VITEEE 2026',                  '2025-10-01', '2026-03-31', '2026-04-19', ARRAY['VITEEE', 'viteee', 'VIT', 'engineering']),
  ('srmjeee-2026',         'SRMJEEE 2026',                 '2025-11-01', '2026-03-15', '2026-03-25', ARRAY['SRMJEEE', 'srmjeee', 'SRM', 'engineering']),
  ('kcet-2026',            'KCET 2026',                    '2026-01-10', '2026-02-28', '2026-04-19', ARRAY['KCET', 'kcet', 'Karnataka', 'engineering']),
  ('ibps-po-2025',         'IBPS PO 2025',                 '2025-07-01', '2025-07-21', '2025-10-04', ARRAY['IBPS', 'ibps', 'banking', 'bank', 'PO']),
  ('ssc-cgl-2025',         'SSC CGL 2025',                 '2025-06-24', '2025-07-25', '2025-09-13', ARRAY['SSC', 'ssc', 'CGL', 'government job'])
ON CONFLICT (exam_id) DO NOTHING;
