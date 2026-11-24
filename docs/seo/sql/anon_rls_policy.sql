-- Additive-only: grant anon role SELECT on the minimum required columns
-- This allows college-profile.mjs to use the ANON key to look up colleges
-- RLS policy: anon can only read id, slug, aishe_code (column-level grant)

-- Grant SELECT on only the columns needed for slug resolution
GRANT SELECT (id, slug, aishe_code) ON cf_colleges TO anon;

-- Enable anon to SELECT rows (RLS policy - restricts to slug/code lookup)
CREATE POLICY "anon_read_college_lookup"
  ON cf_colleges
  FOR SELECT
  TO anon
  USING (true);
