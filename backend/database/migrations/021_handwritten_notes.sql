-- =============================================================================
-- Migration 021 — Handwritten Notes Module (Phase 1: Schema Only)
-- CareerPilot · careerpilot.software
--
-- Creates 5 brand-new tables. Zero changes to any existing table.
-- Safe to re-run: every CREATE / INDEX statement uses IF NOT EXISTS.
-- Wrapped in a transaction so all-or-nothing on first run.
--
-- Dependency order:
--   1. streams
--   2. note_subjects   → streams
--   3. notes           → note_subjects
--   4. note_purchases  → notes, users
--   5. app_settings    (standalone KV store)
-- =============================================================================

BEGIN;

-- ---------------------------------------------------------------------------
-- 1. streams
--    Top-level grouping for notes: e.g. "Engineering", "Medical", "Arts"
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS streams (
  id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(150) NOT NULL,
  slug        VARCHAR(150) NOT NULL,
  icon        VARCHAR(100),              -- icon name / URL (optional)
  description TEXT,
  "order"     SMALLINT     NOT NULL DEFAULT 0,  -- display sort order
  is_active   BOOLEAN      NOT NULL DEFAULT TRUE,

  CONSTRAINT streams_slug_unique UNIQUE (slug)
);

COMMENT ON TABLE  streams           IS 'Top-level academic streams for the Handwritten Notes module (e.g. Engineering, Medical).';
COMMENT ON COLUMN streams.slug      IS 'URL-safe, lowercase, hyphenated identifier.';
COMMENT ON COLUMN streams."order"   IS 'Ascending sort order; lower value = displayed first.';
COMMENT ON COLUMN streams.is_active IS 'Soft toggle — inactive streams are hidden from the app without deletion.';


-- ---------------------------------------------------------------------------
-- 2. note_subjects
--    Subjects within a stream: e.g. stream=Engineering → "Maths", "Physics"
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS note_subjects (
  id        UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  stream_id UUID         NOT NULL
              REFERENCES streams(id)
              ON DELETE RESTRICT
              ON UPDATE CASCADE,
  name      VARCHAR(200) NOT NULL,
  slug      VARCHAR(200) NOT NULL,

  CONSTRAINT note_subjects_stream_slug_unique UNIQUE (stream_id, slug)
);

COMMENT ON TABLE  note_subjects           IS 'Subjects belonging to a stream in the Handwritten Notes module.';
COMMENT ON COLUMN note_subjects.stream_id IS 'FK → streams.id. RESTRICT prevents deleting a stream that still has subjects.';
COMMENT ON COLUMN note_subjects.slug      IS 'URL-safe identifier; unique per stream, not globally.';

CREATE INDEX IF NOT EXISTS idx_note_subjects_stream_id
  ON note_subjects (stream_id);


-- ---------------------------------------------------------------------------
-- 3. notes
--    The core content record.
--
--    pdf_url MUST be a private storage key (e.g. Supabase Storage private
--    bucket path like "notes/uuid.pdf"), NEVER a public URL.
--    The application backend generates a short-lived signed URL on each
--    in-app viewer request. This ensures notes cannot be downloaded directly.
-- ---------------------------------------------------------------------------

DO $$ BEGIN
  CREATE TYPE note_status AS ENUM ('draft', 'published', 'archived');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS notes (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id       UUID        NOT NULL
                     REFERENCES note_subjects(id)
                     ON DELETE RESTRICT
                     ON UPDATE CASCADE,

  title            VARCHAR(300) NOT NULL,
  description      TEXT,
  thumbnail_url    TEXT,                  -- public CDN URL for cover image in listings
  pdf_url          TEXT         NOT NULL, -- PRIVATE storage key only (see above)

  pages            SMALLINT,              -- approximate page count
  semester_or_year VARCHAR(50),           -- e.g. "Semester 3", "2nd Year"
  language         VARCHAR(80)  NOT NULL DEFAULT 'English',

  status           note_status  NOT NULL DEFAULT 'draft',

  view_count       INTEGER      NOT NULL DEFAULT 0,
  download_count   INTEGER      NOT NULL DEFAULT 0,

  created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE  notes               IS 'Handwritten notes catalogue. Each row represents one uploadable PDF note asset.';
COMMENT ON COLUMN notes.pdf_url       IS 'Private Supabase Storage key (e.g. notes/uuid.pdf). NEVER a public URL. Backend must generate a signed URL for each view request.';
COMMENT ON COLUMN notes.thumbnail_url IS 'Public CDN URL for the note cover image shown in listing cards.';
COMMENT ON COLUMN notes.status        IS 'draft → not visible; published → live in app; archived → hidden but retained.';
COMMENT ON COLUMN notes.semester_or_year IS 'Freeform label, e.g. "Semester 3", "Year 2", "All Semesters".';

CREATE INDEX IF NOT EXISTS idx_notes_subject_id
  ON notes (subject_id);

CREATE INDEX IF NOT EXISTS idx_notes_status
  ON notes (status);

-- Hot composite for the standard listing query: published notes in a subject
CREATE INDEX IF NOT EXISTS idx_notes_subject_status
  ON notes (subject_id, status);


-- ---------------------------------------------------------------------------
-- 4. note_purchases
--    One row per payment attempt.
--
--    amount captures the price at purchase time so audit history is preserved
--    even after the global flat price in app_settings is changed.
-- ---------------------------------------------------------------------------

DO $$ BEGIN
  CREATE TYPE note_payment_status AS ENUM ('pending', 'paid', 'expired', 'failed');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS note_purchases (
  id                   UUID        PRIMARY KEY DEFAULT gen_random_uuid(),

  user_id              UUID        NOT NULL
                         REFERENCES users(id)
                         ON DELETE RESTRICT
                         ON UPDATE CASCADE,

  note_id              UUID        NOT NULL
                         REFERENCES notes(id)
                         ON DELETE RESTRICT
                         ON UPDATE CASCADE,

  amount               INTEGER     NOT NULL,   -- paise at purchase time (₹49 = 4900)
  razorpay_qr_code_id  VARCHAR(100),           -- Razorpay QR Code / Payment Link ID
  razorpay_payment_id  VARCHAR(100),           -- Razorpay Payment ID (on webhook confirm)
  payment_status       note_payment_status NOT NULL DEFAULT 'pending',

  purchased_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE  note_purchases                     IS 'Purchase records for paid note downloads. One row per Razorpay QR payment attempt.';
COMMENT ON COLUMN note_purchases.amount              IS 'Amount in paise charged at purchase time. Immutable audit snapshot — survives global price changes.';
COMMENT ON COLUMN note_purchases.razorpay_qr_code_id IS 'Razorpay QR Code or Payment Link ID displayed to the user for payment.';
COMMENT ON COLUMN note_purchases.razorpay_payment_id IS 'Razorpay Payment ID captured via webhook when payment is confirmed.';
COMMENT ON COLUMN note_purchases.payment_status      IS 'pending → QR shown; paid → confirmed; expired → QR timed out; failed → payment error.';

CREATE INDEX IF NOT EXISTS idx_note_purchases_user_id
  ON note_purchases (user_id);

CREATE INDEX IF NOT EXISTS idx_note_purchases_note_id
  ON note_purchases (note_id);

-- Gate-check composite: "has this user paid for this note?"
CREATE INDEX IF NOT EXISTS idx_note_purchases_user_note_status
  ON note_purchases (user_id, note_id, payment_status);


-- ---------------------------------------------------------------------------
-- 5. app_settings
--    Global key-value configuration store.
--    Pricing lives here so it can be changed without a migration.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS app_settings (
  key         VARCHAR(100) PRIMARY KEY,
  value       TEXT         NOT NULL,
  description TEXT,                      -- human-readable label for admin UI
  updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE  app_settings IS 'Global application configuration. One row per setting. Safe to extend with new keys at any time.';
COMMENT ON COLUMN app_settings.key   IS 'Unique setting identifier. Use snake_case with a feature prefix, e.g. notes_*.';
COMMENT ON COLUMN app_settings.value IS 'String-encoded value. App layer parses to the correct type (integer, boolean, JSON, etc.).';

-- Seed: flat download price (4900 paise = ₹49)
-- ON CONFLICT DO NOTHING: safe to re-run — never overwrites an existing value.
INSERT INTO app_settings (key, value, description)
VALUES (
  'notes_download_price_paise',
  '4900',
  'Flat price in paise for downloading a handwritten note via Razorpay QR. 4900 = ₹49. Update this single row to change the price globally across the app.'
)
ON CONFLICT (key) DO NOTHING;

-- =============================================================================
-- Verification query (run manually after migration to confirm all 5 tables):
--
--   SELECT table_name
--   FROM   information_schema.tables
--   WHERE  table_schema = 'public'
--     AND  table_name IN (
--            'streams', 'note_subjects', 'notes',
--            'note_purchases', 'app_settings'
--          )
--   ORDER  BY table_name;
--
-- Expected output: 5 rows.
-- =============================================================================

COMMIT;
