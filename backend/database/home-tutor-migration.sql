-- =========================================================================
-- Home Tutor Migration
-- Creates tables for home tutor registration and contact requests
-- =========================================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =========================================================================
-- 1. Home Tutors Table
-- =========================================================================
CREATE TABLE IF NOT EXISTS home_tutors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Personal Information
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    alternate_phone VARCHAR(20),
    gender VARCHAR(10) NOT NULL CHECK (gender IN ('male', 'female', 'other')),
    date_of_birth DATE,
    profile_image TEXT,
    
    -- Tutor Type & Background
    tutor_type VARCHAR(50) NOT NULL CHECK (tutor_type IN ('student', 'professional', 'retired', 'homemaker', 'working')),
    current_occupation VARCHAR(255),
    institution_name VARCHAR(255),
    
    -- Location Details
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    area VARCHAR(255) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    full_address TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    service_radius_km INTEGER DEFAULT 5,
    
    -- Teaching Information (stored as JSON arrays)
    subjects TEXT NOT NULL,            -- JSON array: ["Mathematics", "Physics"]
    classes TEXT NOT NULL,             -- JSON array: ["Class 9", "Class 10"]
    boards TEXT NOT NULL,              -- JSON array: ["CBSE", "ICSE"]
    languages TEXT NOT NULL,           -- JSON array: ["English", "Hindi"]
    experience_years INTEGER DEFAULT 0,
    total_students_taught INTEGER DEFAULT 0,
    
    -- Qualifications
    highest_qualification VARCHAR(100) NOT NULL,
    qualification_details TEXT,
    specializations TEXT,              -- JSON array
    achievements TEXT,
    
    -- Documents for Verification
    id_proof_type VARCHAR(50),
    id_proof_number VARCHAR(50),
    id_proof_image TEXT,
    education_proof_image TEXT,
    address_proof_image TEXT,
    
    -- Fees & Availability
    hourly_rate INTEGER NOT NULL,
    monthly_rate INTEGER,
    is_negotiable BOOLEAN DEFAULT TRUE,
    demo_class_free BOOLEAN DEFAULT TRUE,
    available_days TEXT NOT NULL,      -- JSON array: ["monday", "tuesday"]
    available_time_slots TEXT NOT NULL, -- JSON: {"morning": true, "afternoon": false, "evening": true}
    max_students INTEGER DEFAULT 10,
    current_students INTEGER DEFAULT 0,
    
    -- Profile
    bio TEXT NOT NULL,
    teaching_methodology TEXT,
    why_choose_me TEXT,
    
    -- Verification
    verification_status VARCHAR(20) NOT NULL DEFAULT 'pending' 
        CHECK (verification_status IN ('pending', 'under_review', 'approved', 'rejected', 'suspended')),
    verified_at TIMESTAMP WITH TIME ZONE,
    verified_by UUID REFERENCES users(id),
    rejection_reason TEXT,
    admin_notes TEXT,
    
    -- Ratings & Reviews
    rating DECIMAL(3, 2) DEFAULT 0.00,
    total_reviews INTEGER DEFAULT 0,
    
    -- Activity
    is_active BOOLEAN DEFAULT TRUE,
    is_available BOOLEAN DEFAULT FALSE,
    last_active_at TIMESTAMP WITH TIME ZONE,
    profile_views INTEGER DEFAULT 0,
    contact_requests INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Unique constraint
    CONSTRAINT unique_user_tutor UNIQUE (user_id)
);

-- Indexes for home_tutors
CREATE INDEX idx_home_tutors_user_id ON home_tutors(user_id);
CREATE INDEX idx_home_tutors_verification_status ON home_tutors(verification_status);
CREATE INDEX idx_home_tutors_city ON home_tutors(city);
CREATE INDEX idx_home_tutors_area ON home_tutors(area);
CREATE INDEX idx_home_tutors_pincode ON home_tutors(pincode);
CREATE INDEX idx_home_tutors_tutor_type ON home_tutors(tutor_type);
CREATE INDEX idx_home_tutors_is_available ON home_tutors(is_available);
CREATE INDEX idx_home_tutors_rating ON home_tutors(rating DESC);
CREATE INDEX idx_home_tutors_hourly_rate ON home_tutors(hourly_rate);
CREATE INDEX idx_home_tutors_created_at ON home_tutors(created_at DESC);

-- Full text search index for subjects, bio
CREATE INDEX idx_home_tutors_subjects_gin ON home_tutors USING gin(to_tsvector('english', subjects));
CREATE INDEX idx_home_tutors_bio_gin ON home_tutors USING gin(to_tsvector('english', bio));

-- =========================================================================
-- 2. Tutor Contact Requests Table
-- =========================================================================
CREATE TABLE IF NOT EXISTS tutor_contact_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tutor_id UUID NOT NULL REFERENCES home_tutors(id) ON DELETE CASCADE,
    parent_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Parent/Student Details
    parent_name VARCHAR(255) NOT NULL,
    parent_phone VARCHAR(20) NOT NULL,
    parent_email VARCHAR(255) NOT NULL,
    student_name VARCHAR(255) NOT NULL,
    student_class VARCHAR(50) NOT NULL,
    student_board VARCHAR(50) NOT NULL,
    
    -- Request Details
    subjects_needed TEXT NOT NULL,     -- JSON array
    preferred_days TEXT NOT NULL,      -- JSON array
    preferred_time VARCHAR(100) NOT NULL,
    location TEXT NOT NULL,
    message TEXT,
    
    -- Status
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'accepted', 'rejected', 'contacted', 'demo_scheduled', 'enrolled', 'cancelled')),
    tutor_response TEXT,
    demo_scheduled_at TIMESTAMP WITH TIME ZONE,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for tutor_contact_requests
CREATE INDEX idx_tutor_contact_requests_tutor_id ON tutor_contact_requests(tutor_id);
CREATE INDEX idx_tutor_contact_requests_parent_user_id ON tutor_contact_requests(parent_user_id);
CREATE INDEX idx_tutor_contact_requests_status ON tutor_contact_requests(status);
CREATE INDEX idx_tutor_contact_requests_created_at ON tutor_contact_requests(created_at DESC);

-- =========================================================================
-- 3. Tutor Reviews Table (Optional for future)
-- =========================================================================
CREATE TABLE IF NOT EXISTS tutor_reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tutor_id UUID NOT NULL REFERENCES home_tutors(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    
    -- Verified review (from enrolled student)
    is_verified BOOLEAN DEFAULT FALSE,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- One review per user per tutor
    CONSTRAINT unique_user_tutor_review UNIQUE (user_id, tutor_id)
);

-- Indexes for tutor_reviews
CREATE INDEX idx_tutor_reviews_tutor_id ON tutor_reviews(tutor_id);
CREATE INDEX idx_tutor_reviews_user_id ON tutor_reviews(user_id);
CREATE INDEX idx_tutor_reviews_rating ON tutor_reviews(rating);

-- =========================================================================
-- 4. Function to update tutor rating on new review
-- =========================================================================
CREATE OR REPLACE FUNCTION update_tutor_rating()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE home_tutors
    SET rating = (
        SELECT COALESCE(AVG(rating), 0)
        FROM tutor_reviews
        WHERE tutor_id = NEW.tutor_id
    ),
    total_reviews = (
        SELECT COUNT(*)
        FROM tutor_reviews
        WHERE tutor_id = NEW.tutor_id
    ),
    updated_at = NOW()
    WHERE id = NEW.tutor_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update rating after review insert/update/delete
DROP TRIGGER IF EXISTS trigger_update_tutor_rating ON tutor_reviews;
CREATE TRIGGER trigger_update_tutor_rating
AFTER INSERT OR UPDATE OR DELETE ON tutor_reviews
FOR EACH ROW
EXECUTE FUNCTION update_tutor_rating();

-- =========================================================================
-- 5. Function to update updated_at timestamp
-- =========================================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
DROP TRIGGER IF EXISTS trigger_home_tutors_updated_at ON home_tutors;
CREATE TRIGGER trigger_home_tutors_updated_at
BEFORE UPDATE ON home_tutors
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trigger_tutor_contact_requests_updated_at ON tutor_contact_requests;
CREATE TRIGGER trigger_tutor_contact_requests_updated_at
BEFORE UPDATE ON tutor_contact_requests
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- =========================================================================
-- Done
-- =========================================================================
COMMENT ON TABLE home_tutors IS 'Home tutors who provide tuition services at students homes';
COMMENT ON TABLE tutor_contact_requests IS 'Contact requests from parents to home tutors';
COMMENT ON TABLE tutor_reviews IS 'Reviews and ratings for home tutors';
