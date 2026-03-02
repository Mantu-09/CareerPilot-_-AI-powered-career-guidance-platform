-- ============================================
-- Roommate Feature - Migration Patch
-- Run this AFTER the initial rentmate-migration.sql
-- ============================================

-- Step 1: Add all missing columns to roommate_matches
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='roommate_matches' AND column_name='initial_message') THEN
        ALTER TABLE roommate_matches ADD COLUMN initial_message TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='roommate_matches' AND column_name='user_1_notes') THEN
        ALTER TABLE roommate_matches ADD COLUMN user_1_notes TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='roommate_matches' AND column_name='user_2_notes') THEN
        ALTER TABLE roommate_matches ADD COLUMN user_2_notes TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='roommate_matches' AND column_name='compatibility_details') THEN
        ALTER TABLE roommate_matches ADD COLUMN compatibility_details JSONB;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='roommate_matches' AND column_name='reported') THEN
        ALTER TABLE roommate_matches ADD COLUMN reported BOOLEAN DEFAULT false;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='roommate_matches' AND column_name='reported_by') THEN
        ALTER TABLE roommate_matches ADD COLUMN reported_by UUID;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='roommate_matches' AND column_name='report_reason') THEN
        ALTER TABLE roommate_matches ADD COLUMN report_reason TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='roommate_matches' AND column_name='report_reviewed') THEN
        ALTER TABLE roommate_matches ADD COLUMN report_reviewed BOOLEAN DEFAULT false;
    END IF;
END $$;

-- Step 2: Fix rows where profile_id_1 > profile_id_2 by swapping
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

-- Step 3: Remove duplicates after swapping (keep newest)
DELETE FROM roommate_matches a
USING roommate_matches b
WHERE a.id < b.id
AND a.profile_id_1 = b.profile_id_1
AND a.profile_id_2 = b.profile_id_2;

-- Step 4: Add pair ordering constraint
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='enforce_pair_order') THEN
        ALTER TABLE roommate_matches ADD CONSTRAINT enforce_pair_order CHECK (profile_id_1 < profile_id_2);
    END IF;
END $$;

SELECT 'Roommate migration patch applied successfully!' AS status;
