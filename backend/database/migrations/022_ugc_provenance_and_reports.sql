-- Non-destructive migration 022: Add nullable provenance/rights fields to notes & papers
-- Safe to run repeatedly; does NOT alter existing rows or delete any columns/records.

ALTER TABLE IF EXISTS notes
  ADD COLUMN IF NOT EXISTS source VARCHAR(250),
  ADD COLUMN IF NOT EXISTS source_url TEXT,
  ADD COLUMN IF NOT EXISTS license VARCHAR(120),
  ADD COLUMN IF NOT EXISTS copyright_holder VARCHAR(200),
  ADD COLUMN IF NOT EXISTS uploader_attestation BOOLEAN;

ALTER TABLE IF EXISTS papers
  ADD COLUMN IF NOT EXISTS source VARCHAR(250),
  ADD COLUMN IF NOT EXISTS source_url TEXT,
  ADD COLUMN IF NOT EXISTS license VARCHAR(120),
  ADD COLUMN IF NOT EXISTS copyright_holder VARCHAR(200),
  ADD COLUMN IF NOT EXISTS uploader_attestation BOOLEAN;
