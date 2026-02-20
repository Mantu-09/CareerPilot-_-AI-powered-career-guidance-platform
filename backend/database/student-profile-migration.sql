-- =====================================================
-- Student Profile Enhancement Migration
-- For AI-Powered RAG-based Career Guidance System
-- =====================================================

-- Add new columns to user_profiles table for comprehensive student data
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS profile_completed BOOLEAN DEFAULT FALSE;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS profile_completion_percentage INTEGER DEFAULT 0;

-- Educational Background
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS education_level VARCHAR(50); -- '10th', '12th', 'graduation', 'postgraduation'
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS board VARCHAR(100); -- CBSE, ICSE, State Board, etc.
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS percentage_10th DECIMAL(5,2);
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS percentage_12th DECIMAL(5,2);
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS graduation_cgpa DECIMAL(4,2);
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS graduation_field VARCHAR(100);
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS graduation_year INTEGER;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS postgraduation_field VARCHAR(100);
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS postgraduation_cgpa DECIMAL(4,2);

-- Subject & Academic Strengths
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS strong_subjects TEXT; -- JSON array: ['Mathematics', 'Physics']
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS weak_subjects TEXT; -- JSON array
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS favorite_subjects TEXT; -- JSON array
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS learning_style VARCHAR(50); -- 'visual', 'auditory', 'kinesthetic', 'reading_writing'

-- Career Aspirations
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS career_goals TEXT; -- Long text describing career goals
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS preferred_careers TEXT; -- JSON array of preferred career paths
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS dream_companies TEXT; -- JSON array
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS work_preference VARCHAR(50); -- 'remote', 'office', 'hybrid', 'field'
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS preferred_job_locations TEXT; -- JSON array of cities

-- Competitive Exams
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS exams_appeared TEXT; -- JSON array with scores: [{"name": "JEE Main", "score": 95, "percentile": 98.5, "year": 2024}]
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS exams_preparing TEXT; -- JSON array: ['JEE Advanced', 'NEET']
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS exam_preparation_duration VARCHAR(50); -- '6 months', '1 year', etc.

-- Skills & Extracurriculars
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS technical_skills TEXT; -- JSON array
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS soft_skills TEXT; -- JSON array
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS languages_known TEXT; -- JSON array with proficiency: [{"language": "English", "proficiency": "fluent"}]
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS hobbies TEXT; -- JSON array
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS extracurricular_activities TEXT; -- JSON array with details
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS achievements TEXT; -- JSON array of achievements/awards
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS certifications TEXT; -- JSON array of certifications

-- Personal & Background
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS category VARCHAR(20); -- 'General', 'OBC', 'SC', 'ST', 'EWS'
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS is_pwd BOOLEAN DEFAULT FALSE; -- Person with Disability
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS family_income_range VARCHAR(50); -- 'below_1_lakh', '1_to_3_lakh', '3_to_6_lakh', '6_to_10_lakh', 'above_10_lakh'
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS parent_occupation VARCHAR(200);
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS parent_education VARCHAR(100);

-- Financial Preferences
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS budget_for_education VARCHAR(50); -- 'below_50k', '50k_to_2_lakh', '2_to_5_lakh', '5_to_10_lakh', 'above_10_lakh'
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS need_scholarship BOOLEAN DEFAULT FALSE;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS need_education_loan BOOLEAN DEFAULT FALSE;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS can_relocate BOOLEAN DEFAULT TRUE;

-- Personality & Work Style (from assessments)
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS personality_type VARCHAR(20); -- MBTI type
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS holland_code VARCHAR(6); -- RIASEC code
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS big_five_scores TEXT; -- JSON object

-- AI Guidance Preferences
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS guidance_areas TEXT; -- JSON array: ['career_selection', 'college_selection', 'exam_preparation', 'skill_development']
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS communication_preference VARCHAR(20); -- 'detailed', 'concise', 'visual'
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS mentorship_needed BOOLEAN DEFAULT FALSE;

-- Metadata
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS last_profile_update TIMESTAMP;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN DEFAULT FALSE;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS onboarding_step INTEGER DEFAULT 0;

-- =====================================================
-- Assessment History Tracking Table
-- =====================================================

CREATE TABLE IF NOT EXISTS student_assessment_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Assessment Type
    assessment_type VARCHAR(50) NOT NULL, -- 'big_five', 'holland_code', 'aptitude', 'career_interest', 'subject_aptitude'
    assessment_name VARCHAR(200) NOT NULL,
    
    -- Scores & Results
    raw_scores TEXT, -- JSON object with detailed scores
    processed_results TEXT, -- JSON object with interpreted results
    percentile DECIMAL(5,2),
    
    -- Analysis
    strengths TEXT, -- JSON array
    improvement_areas TEXT, -- JSON array
    recommendations TEXT, -- JSON array of AI-generated recommendations
    
    -- Metadata
    time_taken_minutes INTEGER,
    completed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_valid BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_assessment_history_user ON student_assessment_history(user_id);
CREATE INDEX IF NOT EXISTS idx_assessment_history_type ON student_assessment_history(assessment_type);
CREATE INDEX IF NOT EXISTS idx_assessment_history_completed ON student_assessment_history(completed_at);

-- =====================================================
-- Student Activity Tracking for RAG Context
-- =====================================================

CREATE TABLE IF NOT EXISTS student_activity_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Activity Details
    activity_type VARCHAR(50) NOT NULL, -- 'search', 'view_college', 'view_career', 'chat', 'assessment', 'bookmark'
    activity_data TEXT, -- JSON object with activity-specific data
    
    -- Context for RAG
    search_query VARCHAR(500),
    entity_type VARCHAR(50), -- 'college', 'career', 'exam', 'coaching'
    entity_id VARCHAR(100),
    entity_name VARCHAR(300),
    
    -- Session Info
    session_id VARCHAR(100),
    device_type VARCHAR(50),
    
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_activity_log_user ON student_activity_log(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_type ON student_activity_log(activity_type);
CREATE INDEX IF NOT EXISTS idx_activity_log_created ON student_activity_log(created_at);

-- =====================================================
-- AI Guidance Session Table
-- =====================================================

CREATE TABLE IF NOT EXISTS ai_guidance_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Session Details
    session_type VARCHAR(50) NOT NULL, -- 'career_guidance', 'college_recommendation', 'exam_strategy', 'general'
    session_title VARCHAR(300),
    
    -- Conversation
    messages TEXT NOT NULL, -- JSON array of messages
    
    -- RAG Context Used
    rag_documents_used TEXT, -- JSON array of document references
    profile_context_used TEXT, -- JSON snapshot of profile used
    
    -- Analysis
    key_insights TEXT, -- JSON array of insights generated
    action_items TEXT, -- JSON array of recommended actions
    follow_up_topics TEXT, -- JSON array
    
    -- Satisfaction
    user_feedback INTEGER, -- 1-5 rating
    feedback_text TEXT,
    
    -- Metadata
    started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMP,
    total_messages INTEGER DEFAULT 0,
    
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_guidance_sessions_user ON ai_guidance_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_guidance_sessions_type ON ai_guidance_sessions(session_type);

-- =====================================================
-- Profile Completion Tracking View
-- =====================================================

CREATE OR REPLACE VIEW student_profile_completion AS
SELECT 
    up.id,
    up.user_id,
    u.email,
    up.first_name,
    up.last_name,
    -- Calculate completion percentage based on filled fields
    CAST(
        (
            CASE WHEN up.first_name IS NOT NULL AND up.first_name != '' THEN 5 ELSE 0 END +
            CASE WHEN up.last_name IS NOT NULL AND up.last_name != '' THEN 5 ELSE 0 END +
            CASE WHEN up.date_of_birth IS NOT NULL THEN 5 ELSE 0 END +
            CASE WHEN up.city IS NOT NULL AND up.city != '' THEN 5 ELSE 0 END +
            CASE WHEN up.state IS NOT NULL AND up.state != '' THEN 5 ELSE 0 END +
            CASE WHEN up.current_class IS NOT NULL AND up.current_class != '' THEN 5 ELSE 0 END +
            CASE WHEN up.school_college IS NOT NULL AND up.school_college != '' THEN 5 ELSE 0 END +
            CASE WHEN up.education_level IS NOT NULL AND up.education_level != '' THEN 5 ELSE 0 END +
            CASE WHEN up.strong_subjects IS NOT NULL THEN 10 ELSE 0 END +
            CASE WHEN up.career_goals IS NOT NULL AND up.career_goals != '' THEN 10 ELSE 0 END +
            CASE WHEN up.target_exams IS NOT NULL THEN 10 ELSE 0 END +
            CASE WHEN up.interests IS NOT NULL THEN 10 ELSE 0 END +
            CASE WHEN up.category IS NOT NULL THEN 5 ELSE 0 END +
            CASE WHEN up.budget_for_education IS NOT NULL THEN 5 ELSE 0 END +
            CASE WHEN up.guidance_areas IS NOT NULL THEN 10 ELSE 0 END
        ) AS INTEGER
    ) as completion_percentage,
    up.onboarding_completed,
    up.created_at,
    up.updated_at
FROM user_profiles up
JOIN users u ON up.user_id = u.id;

-- =====================================================
-- Function to update profile completion percentage
-- =====================================================

CREATE OR REPLACE FUNCTION update_profile_completion()
RETURNS TRIGGER AS $$
BEGIN
    NEW.profile_completion_percentage := (
        CASE WHEN NEW.first_name IS NOT NULL AND NEW.first_name != '' THEN 5 ELSE 0 END +
        CASE WHEN NEW.last_name IS NOT NULL AND NEW.last_name != '' THEN 5 ELSE 0 END +
        CASE WHEN NEW.date_of_birth IS NOT NULL THEN 5 ELSE 0 END +
        CASE WHEN NEW.city IS NOT NULL AND NEW.city != '' THEN 5 ELSE 0 END +
        CASE WHEN NEW.state IS NOT NULL AND NEW.state != '' THEN 5 ELSE 0 END +
        CASE WHEN NEW.current_class IS NOT NULL AND NEW.current_class != '' THEN 5 ELSE 0 END +
        CASE WHEN NEW.school_college IS NOT NULL AND NEW.school_college != '' THEN 5 ELSE 0 END +
        CASE WHEN NEW.education_level IS NOT NULL AND NEW.education_level != '' THEN 5 ELSE 0 END +
        CASE WHEN NEW.strong_subjects IS NOT NULL THEN 10 ELSE 0 END +
        CASE WHEN NEW.career_goals IS NOT NULL AND NEW.career_goals != '' THEN 10 ELSE 0 END +
        CASE WHEN NEW.target_exams IS NOT NULL THEN 10 ELSE 0 END +
        CASE WHEN NEW.interests IS NOT NULL THEN 10 ELSE 0 END +
        CASE WHEN NEW.category IS NOT NULL THEN 5 ELSE 0 END +
        CASE WHEN NEW.budget_for_education IS NOT NULL THEN 5 ELSE 0 END +
        CASE WHEN NEW.guidance_areas IS NOT NULL THEN 10 ELSE 0 END
    );
    
    NEW.profile_completed := (NEW.profile_completion_percentage >= 70);
    NEW.last_profile_update := CURRENT_TIMESTAMP;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
DROP TRIGGER IF EXISTS trigger_update_profile_completion ON user_profiles;
CREATE TRIGGER trigger_update_profile_completion
    BEFORE INSERT OR UPDATE ON user_profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_profile_completion();
