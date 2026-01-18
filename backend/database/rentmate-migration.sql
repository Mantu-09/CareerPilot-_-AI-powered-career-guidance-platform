-- ============================================
-- RentMate - Roommate Matching System
-- Database Migration Script
-- CarrierPilot Accommodation Service
-- ============================================

-- Drop existing tables if recreating
-- DROP TABLE IF EXISTS roommate_matches CASCADE;
-- DROP TABLE IF EXISTS roommate_profiles CASCADE;

-- ============================================
-- Roommate Profile Table
-- Stores all user preferences for matching
-- ============================================
CREATE TABLE IF NOT EXISTS roommate_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE,
    
    -- Basic Info
    display_name VARCHAR(100) NOT NULL,
    age INTEGER NOT NULL CHECK (age >= 18 AND age <= 100),
    gender VARCHAR(20) NOT NULL CHECK (gender IN ('male', 'female', 'non_binary', 'prefer_not_to_say')),
    occupation VARCHAR(30) NOT NULL CHECK (occupation IN ('student', 'working_professional', 'freelancer', 'business_owner', 'other')),
    institution_or_company VARCHAR(200),
    
    -- Location Preferences
    preferred_cities JSONB DEFAULT '[]'::jsonb,
    preferred_localities JSONB DEFAULT '[]'::jsonb,
    preferred_city VARCHAR(100), -- Primary preference for filtering
    preferred_locality VARCHAR(100),
    budget_min INTEGER NOT NULL DEFAULT 5000,
    budget_max INTEGER NOT NULL DEFAULT 20000,
    move_in_date DATE,
    stay_duration VARCHAR(20) DEFAULT 'flexible' CHECK (stay_duration IN ('short_term', 'long_term', 'flexible')),
    
    -- Lifestyle & Habits
    sleep_schedule VARCHAR(20) DEFAULT 'flexible' CHECK (sleep_schedule IN ('early_bird', 'night_owl', 'flexible')),
    wake_up_time TIME,
    sleep_time TIME,
    work_from_home BOOLEAN DEFAULT false,
    
    cleanliness_level INTEGER DEFAULT 3 CHECK (cleanliness_level >= 1 AND cleanliness_level <= 5),
    noise_tolerance INTEGER DEFAULT 3 CHECK (noise_tolerance >= 1 AND noise_tolerance <= 5),
    guest_frequency VARCHAR(20) DEFAULT 'sometimes' CHECK (guest_frequency IN ('never', 'rarely', 'sometimes', 'frequently')),
    party_habits VARCHAR(20) DEFAULT 'occasionally' CHECK (party_habits IN ('never', 'occasionally', 'weekends', 'frequently')),
    
    -- Food & Kitchen
    food_preference VARCHAR(20) DEFAULT 'no_preference' CHECK (food_preference IN ('vegetarian', 'non_vegetarian', 'vegan', 'eggetarian', 'no_preference')),
    cooking_frequency VARCHAR(20) DEFAULT 'few_times_week' CHECK (cooking_frequency IN ('daily', 'few_times_week', 'rarely', 'never')),
    shared_groceries BOOLEAN DEFAULT false,
    
    -- Smoking & Drinking
    smoking VARCHAR(20) DEFAULT 'never' CHECK (smoking IN ('never', 'outside_only', 'sometimes', 'regularly')),
    drinking VARCHAR(20) DEFAULT 'socially' CHECK (drinking IN ('never', 'socially', 'regularly')),
    
    -- Pets
    has_pets BOOLEAN DEFAULT false,
    pet_type VARCHAR(100),
    pet_friendly BOOLEAN DEFAULT true,
    
    -- Personality & Social
    personality_type VARCHAR(20) DEFAULT 'ambivert' CHECK (personality_type IN ('introvert', 'extrovert', 'ambivert')),
    social_level INTEGER DEFAULT 3 CHECK (social_level >= 1 AND social_level <= 5),
    
    -- Study/Work Habits
    study_music BOOLEAN DEFAULT false,
    common_area_usage VARCHAR(20) DEFAULT 'moderate' CHECK (common_area_usage IN ('minimal', 'moderate', 'frequent')),
    
    -- Additional Preferences
    ac_preference BOOLEAN DEFAULT false,
    room_temperature VARCHAR(20) DEFAULT 'moderate' CHECK (room_temperature IN ('cold', 'moderate', 'warm')),
    
    -- Looking For
    looking_for_gender VARCHAR(20) DEFAULT 'any' CHECK (looking_for_gender IN ('male', 'female', 'any', 'same_gender')),
    
    -- Bio & Interests
    bio TEXT,
    interests JSONB DEFAULT '[]'::jsonb,
    languages JSONB DEFAULT '[]'::jsonb,
    
    -- Profile Media
    profile_photo_url TEXT,
    photos JSONB DEFAULT '[]'::jsonb,
    
    -- Verification & Trust
    is_verified BOOLEAN DEFAULT false,
    verification_type VARCHAR(30),
    verification_date TIMESTAMP,
    trust_score INTEGER DEFAULT 50 CHECK (trust_score >= 0 AND trust_score <= 100),
    
    -- Privacy Settings
    privacy_level VARCHAR(20) DEFAULT 'public' CHECK (privacy_level IN ('public', 'matches_only', 'hidden')),
    show_photo_to VARCHAR(30) DEFAULT 'everyone' CHECK (show_photo_to IN ('everyone', 'matches_only', 'no_one', 'verified_only')),
    show_contact_to VARCHAR(30) DEFAULT 'matches_only' CHECK (show_contact_to IN ('no_one', 'matches_only', 'connected_only')),
    show_institution BOOLEAN DEFAULT true,
    show_exact_location BOOLEAN DEFAULT false,
    anonymous_until_match BOOLEAN DEFAULT false,
    
    -- Matching
    is_actively_searching BOOLEAN DEFAULT true,
    is_profile_complete BOOLEAN DEFAULT false,
    last_active TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    match_score_threshold INTEGER DEFAULT 50 CHECK (match_score_threshold >= 0 AND match_score_threshold <= 100),
    
    -- Stats
    profile_views INTEGER DEFAULT 0,
    matches_count INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- Roommate Matches Table
-- Stores matching interactions between users
-- ============================================
CREATE TABLE IF NOT EXISTS roommate_matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id_1 UUID NOT NULL REFERENCES roommate_profiles(id) ON DELETE CASCADE,
    profile_id_2 UUID NOT NULL REFERENCES roommate_profiles(id) ON DELETE CASCADE,
    
    -- Match Score Details
    overall_score INTEGER NOT NULL DEFAULT 0 CHECK (overall_score >= 0 AND overall_score <= 100),
    lifestyle_score INTEGER DEFAULT 0 CHECK (lifestyle_score >= 0 AND lifestyle_score <= 100),
    habits_score INTEGER DEFAULT 0 CHECK (habits_score >= 0 AND habits_score <= 100),
    social_score INTEGER DEFAULT 0 CHECK (social_score >= 0 AND social_score <= 100),
    preferences_score INTEGER DEFAULT 0 CHECK (preferences_score >= 0 AND preferences_score <= 100),
    
    -- Match Status
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'liked', 'passed', 'mutual', 'connected', 'blocked')),
    
    -- Actions by each user
    user_1_action VARCHAR(20) DEFAULT 'none' CHECK (user_1_action IN ('none', 'liked', 'super_liked', 'passed', 'blocked')),
    user_1_action_date TIMESTAMP,
    user_2_action VARCHAR(20) DEFAULT 'none' CHECK (user_2_action IN ('none', 'liked', 'super_liked', 'passed', 'blocked')),
    user_2_action_date TIMESTAMP,
    
    -- Connection (when both like)
    is_mutual BOOLEAN DEFAULT false,
    mutual_date TIMESTAMP,
    
    -- Communication
    chat_enabled BOOLEAN DEFAULT false,
    contact_shared BOOLEAN DEFAULT false,
    contact_shared_date TIMESTAMP,
    
    -- Premium Features
    is_super_like BOOLEAN DEFAULT false,
    super_like_by UUID,
    
    -- Notes (private to each user)
    user_1_notes TEXT,
    user_2_notes TEXT,
    
    -- Compatibility Breakdown
    compatibility_details JSONB DEFAULT '{}'::jsonb,
    
    -- Reporting
    reported BOOLEAN DEFAULT false,
    reported_by UUID,
    report_reason TEXT,
    report_reviewed BOOLEAN DEFAULT false,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Ensure unique match pairs
    CONSTRAINT unique_match_pair UNIQUE (profile_id_1, profile_id_2),
    CONSTRAINT different_profiles CHECK (profile_id_1 != profile_id_2)
);

-- ============================================
-- Roommate Chat Messages Table (Optional - for future)
-- ============================================
CREATE TABLE IF NOT EXISTS roommate_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    match_id UUID NOT NULL REFERENCES roommate_matches(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES roommate_profiles(id) ON DELETE CASCADE,
    
    message_type VARCHAR(20) DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'contact_shared', 'system')),
    content TEXT NOT NULL,
    
    is_read BOOLEAN DEFAULT false,
    read_at TIMESTAMP,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- Indexes for Performance
-- ============================================

-- Profile lookups
CREATE INDEX IF NOT EXISTS idx_roommate_profiles_user_id ON roommate_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_roommate_profiles_preferred_city ON roommate_profiles(preferred_city);
CREATE INDEX IF NOT EXISTS idx_roommate_profiles_gender ON roommate_profiles(gender);
CREATE INDEX IF NOT EXISTS idx_roommate_profiles_occupation ON roommate_profiles(occupation);
CREATE INDEX IF NOT EXISTS idx_roommate_profiles_budget ON roommate_profiles(budget_min, budget_max);
CREATE INDEX IF NOT EXISTS idx_roommate_profiles_active ON roommate_profiles(is_actively_searching, is_profile_complete);
CREATE INDEX IF NOT EXISTS idx_roommate_profiles_last_active ON roommate_profiles(last_active DESC);

-- Match lookups
CREATE INDEX IF NOT EXISTS idx_roommate_matches_profile_1 ON roommate_matches(profile_id_1);
CREATE INDEX IF NOT EXISTS idx_roommate_matches_profile_2 ON roommate_matches(profile_id_2);
CREATE INDEX IF NOT EXISTS idx_roommate_matches_mutual ON roommate_matches(is_mutual) WHERE is_mutual = true;
CREATE INDEX IF NOT EXISTS idx_roommate_matches_status ON roommate_matches(status);

-- Message lookups
CREATE INDEX IF NOT EXISTS idx_roommate_messages_match ON roommate_messages(match_id);
CREATE INDEX IF NOT EXISTS idx_roommate_messages_unread ON roommate_messages(is_read) WHERE is_read = false;

-- ============================================
-- Triggers for Updated Timestamps
-- ============================================

-- Update timestamp function (if not exists)
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for roommate_profiles
DROP TRIGGER IF EXISTS update_roommate_profiles_modtime ON roommate_profiles;
CREATE TRIGGER update_roommate_profiles_modtime
    BEFORE UPDATE ON roommate_profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_modified_column();

-- Trigger for roommate_matches
DROP TRIGGER IF EXISTS update_roommate_matches_modtime ON roommate_matches;
CREATE TRIGGER update_roommate_matches_modtime
    BEFORE UPDATE ON roommate_matches
    FOR EACH ROW
    EXECUTE FUNCTION update_modified_column();

-- ============================================
-- Sample Data (for testing)
-- ============================================

-- Insert sample profiles
INSERT INTO roommate_profiles (
    id, user_id, display_name, age, gender, occupation,
    institution_or_company, preferred_city, budget_min, budget_max,
    sleep_schedule, cleanliness_level, noise_tolerance,
    food_preference, smoking, drinking, personality_type,
    social_level, bio, interests, is_verified, is_actively_searching,
    is_profile_complete
) VALUES 
(
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    '11111111-1111-1111-1111-111111111111',
    'Priya S.',
    23,
    'female',
    'student',
    'IIT Delhi',
    'Delhi',
    8000,
    15000,
    'night_owl',
    4,
    3,
    'vegetarian',
    'never',
    'socially',
    'ambivert',
    3,
    'CS student who loves coding, chai, and late-night study sessions. Looking for a chill roommate who understands the grind! 💻☕',
    '["Coding", "Reading", "Music", "Travel"]'::jsonb,
    true,
    true,
    true
),
(
    'b2c3d4e5-f6a7-8901-bcde-f23456789012',
    '22222222-2222-2222-2222-222222222222',
    'Rahul M.',
    25,
    'male',
    'working_professional',
    'Google India',
    'Bangalore',
    15000,
    25000,
    'early_bird',
    5,
    2,
    'non_vegetarian',
    'never',
    'socially',
    'introvert',
    2,
    'Software engineer who values peace and quiet. Early riser, gym enthusiast, and weekend chef. Looking for a responsible roommate.',
    '["Fitness", "Cooking", "Gaming", "Movies"]'::jsonb,
    true,
    true,
    true
),
(
    'c3d4e5f6-a7b8-9012-cdef-345678901234',
    '33333333-3333-3333-3333-333333333333',
    'Ananya K.',
    22,
    'female',
    'student',
    'Delhi University',
    'Delhi',
    6000,
    12000,
    'flexible',
    3,
    4,
    'no_preference',
    'never',
    'never',
    'extrovert',
    5,
    'Life of the party! 🎉 Love hosting friends, spontaneous plans, and good vibes. Have a cute cat named Whiskers. Looking for someone fun!',
    '["Dancing", "Music", "Photography", "Pets"]'::jsonb,
    false,
    true,
    true
)
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- Grant Permissions
-- ============================================
-- GRANT SELECT, INSERT, UPDATE, DELETE ON roommate_profiles TO accommodation_service;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON roommate_matches TO accommodation_service;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON roommate_messages TO accommodation_service;

-- ============================================
-- Migration Complete
-- ============================================
SELECT 'RentMate migration completed successfully!' as status;
