-- ============================================
-- Roommate Feature - Migration Patch
-- Run this AFTER the initial rentmate-migration.sql
-- ============================================

-- Add initial_message column to roommate_matches (used by controller for first messages)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'roommate_matches' AND column_name = 'initial_message'
    ) THEN
        ALTER TABLE roommate_matches ADD COLUMN initial_message TEXT;
    END IF;
END $$;

-- Enforce normalized pair ordering so (A,B) and (B,A) always resolve to (A,B)
-- This prevents duplicate match rows for the same pair.
-- NOTE: This only works if the application always inserts with profileId1 < profileId2
-- (which the updated controller now does). Existing rows with wrong ordering should be fixed.
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'enforce_pair_order'
    ) THEN
        ALTER TABLE roommate_matches
            ADD CONSTRAINT enforce_pair_order CHECK (profile_id_1 < profile_id_2);
    END IF;
END $$;

-- Fix any existing rows where profile_id_1 > profile_id_2 by swapping them
-- This must run BEFORE the constraint is added, but wrapped safely
UPDATE roommate_matches
SET
    profile_id_1 = profile_id_2,
    profile_id_2 = profile_id_1,
    user_1_action = user_2_action,
    user_2_action = user_1_action,
    user_1_action_date = user_2_action_date,
    user_2_action_date = user_1_action_date,
    user_1_notes = user_2_notes,
    user_2_notes = user_1_notes
WHERE profile_id_1 > profile_id_2;

-- Remove duplicates that may have formed after swapping (keep the newest)
DELETE FROM roommate_matches a
USING roommate_matches b
WHERE a.id < b.id
AND a.profile_id_1 = b.profile_id_1
AND a.profile_id_2 = b.profile_id_2;

SELECT 'Roommate migration patch applied successfully' AS status;
