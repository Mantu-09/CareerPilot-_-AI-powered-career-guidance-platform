-- ============================================
-- COACHING INSTITUTE MANAGEMENT MIGRATION
-- CarrierPilot Database Setup
-- ============================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================
-- COACHING INSTITUTES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS coaching_institutes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Basic Information
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    short_name VARCHAR(50),
    tagline VARCHAR(255),
    type VARCHAR(50) NOT NULL CHECK (type IN ('iit_jee', 'neet', 'upsc', 'cat', 'gate', 'bank', 'ssc', 'state_psc', 'clat', 'nda', 'ca', 'cs', 'gmat', 'gre', 'ielts', 'toefl', 'class_11_12', 'class_9_10', 'foundation', 'multi_exam', 'other')),
    category VARCHAR(50) NOT NULL CHECK (category IN ('engineering', 'medical', 'civil_services', 'management', 'banking', 'law', 'defence', 'commerce', 'abroad_studies', 'school', 'competitive', 'skill_development', 'other')),
    
    -- Location
    address TEXT,
    landmark VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    country VARCHAR(100) DEFAULT 'India',
    pincode VARCHAR(10),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    
    -- Contact Information
    phone VARCHAR(20),
    alternate_phone VARCHAR(20),
    email VARCHAR(255),
    website VARCHAR(255),
    
    -- Description
    description TEXT,
    short_description VARCHAR(500),
    highlights JSONB DEFAULT '[]'::jsonb,
    usps JSONB DEFAULT '[]'::jsonb,
    
    -- Media
    logo VARCHAR(500),
    cover_image VARCHAR(500),
    gallery JSONB DEFAULT '[]'::jsonb,
    intro_video VARCHAR(500),
    virtual_tour VARCHAR(500),
    
    -- Establishment Details
    established_year INTEGER,
    founder_name VARCHAR(255),
    founder_background TEXT,
    
    -- Exams Covered
    exams_covered JSONB DEFAULT '[]'::jsonb,
    primary_exam VARCHAR(100),
    
    -- Courses & Programs
    courses_offered JSONB DEFAULT '[]'::jsonb,
    program_durations JSONB DEFAULT '{}'::jsonb,
    
    -- Batches
    batch_types JSONB DEFAULT '[]'::jsonb,
    batch_sizes JSONB DEFAULT '{}'::jsonb,
    current_batches INTEGER,
    upcoming_batches JSONB DEFAULT '[]'::jsonb,
    
    -- Mode of Learning
    course_mode VARCHAR(20) DEFAULT 'offline' CHECK (course_mode IN ('offline', 'online', 'hybrid')),
    has_online_classes BOOLEAN DEFAULT false,
    has_offline_classes BOOLEAN DEFAULT true,
    has_hybrid_mode BOOLEAN DEFAULT false,
    
    -- Faculty Information
    total_faculty INTEGER,
    senior_faculty INTEGER,
    faculty_from_iit INTEGER,
    faculty_from_aiims INTEGER,
    faculty_from_iim INTEGER,
    faculty_experience VARCHAR(100),
    star_faculty JSONB DEFAULT '[]'::jsonb,
    
    -- Infrastructure
    total_centers INTEGER,
    center_locations JSONB DEFAULT '[]'::jsonb,
    classroom_capacity INTEGER,
    has_library BOOLEAN DEFAULT false,
    has_study_room BOOLEAN DEFAULT false,
    has_doubt_clearing BOOLEAN DEFAULT true,
    has_test_center BOOLEAN DEFAULT false,
    has_hostel BOOLEAN DEFAULT false,
    has_transport BOOLEAN DEFAULT false,
    has_cafeteria BOOLEAN DEFAULT false,
    has_ac BOOLEAN DEFAULT false,
    has_wifi BOOLEAN DEFAULT false,
    infrastructure_highlights JSONB DEFAULT '[]'::jsonb,
    
    -- Fees Structure
    fee_range VARCHAR(100),
    average_fees INTEGER,
    min_fees INTEGER,
    max_fees INTEGER,
    fee_structure JSONB DEFAULT '{}'::jsonb,
    scholarship_available BOOLEAN DEFAULT false,
    scholarship_details TEXT,
    emi_available BOOLEAN DEFAULT false,
    emi_options TEXT,
    
    -- Results & Achievements
    total_selections INTEGER,
    yearly_selections JSONB DEFAULT '{}'::jsonb,
    top_rankers JSONB DEFAULT '[]'::jsonb,
    success_rate DECIMAL(5, 2),
    top_100_count INTEGER,
    top_1000_count INTEGER,
    air_count INTEGER,
    
    -- Awards & Recognition
    awards JSONB DEFAULT '[]'::jsonb,
    certifications JSONB DEFAULT '[]'::jsonb,
    affiliations JSONB DEFAULT '[]'::jsonb,
    media_features JSONB DEFAULT '[]'::jsonb,
    
    -- Study Material
    has_study_material BOOLEAN DEFAULT true,
    study_material_type VARCHAR(100),
    has_test_series BOOLEAN DEFAULT true,
    test_series_details TEXT,
    has_dpp BOOLEAN DEFAULT false,
    has_video_lectures BOOLEAN DEFAULT false,
    has_live_classes BOOLEAN DEFAULT false,
    has_mobile_app BOOLEAN DEFAULT false,
    app_details TEXT,
    
    -- Support Services
    has_personal_mentor BOOLEAN DEFAULT false,
    has_ptm BOOLEAN DEFAULT false,
    has_progress_tracking BOOLEAN DEFAULT false,
    has_career_counseling BOOLEAN DEFAULT false,
    has_motivational_sessions BOOLEAN DEFAULT false,
    support_features JSONB DEFAULT '[]'::jsonb,
    
    -- Timings
    operating_hours VARCHAR(100),
    weekday_timings VARCHAR(100),
    weekend_timings VARCHAR(100),
    is_24x7 BOOLEAN DEFAULT false,
    
    -- Ratings & Reviews
    overall_rating DECIMAL(3, 2) DEFAULT 0,
    total_reviews INTEGER DEFAULT 0,
    faculty_rating DECIMAL(3, 2),
    infrastructure_rating DECIMAL(3, 2),
    study_material_rating DECIMAL(3, 2),
    result_rating DECIMAL(3, 2),
    value_for_money_rating DECIMAL(3, 2),
    support_rating DECIMAL(3, 2),
    
    -- Rankings
    national_rank INTEGER,
    state_rank INTEGER,
    city_rank INTEGER,
    category_rank INTEGER,
    
    -- Social Media
    facebook VARCHAR(255),
    instagram VARCHAR(255),
    youtube VARCHAR(255),
    twitter VARCHAR(255),
    linkedin VARCHAR(255),
    telegram VARCHAR(255),
    youtube_subscribers INTEGER,
    
    -- Status Flags
    is_active BOOLEAN DEFAULT true,
    is_featured BOOLEAN DEFAULT false,
    is_verified BOOLEAN DEFAULT false,
    is_premium BOOLEAN DEFAULT false,
    verification_date TIMESTAMP,
    verified_by VARCHAR(255),
    
    -- SEO
    meta_title VARCHAR(255),
    meta_description TEXT,
    meta_keywords JSONB DEFAULT '[]'::jsonb,
    
    -- Admin Notes
    admin_notes TEXT,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- COACHING COURSES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS coaching_courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    coaching_id UUID NOT NULL REFERENCES coaching_institutes(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    exam_type VARCHAR(100) NOT NULL,
    duration VARCHAR(50) NOT NULL,
    duration_months INTEGER NOT NULL,
    mode VARCHAR(20) DEFAULT 'offline' CHECK (mode IN ('offline', 'online', 'hybrid')),
    batch_type VARCHAR(30) DEFAULT 'regular' CHECK (batch_type IN ('regular', 'weekend', 'crash', 'intensive', 'correspondence', 'test_series')),
    description TEXT,
    eligibility TEXT,
    syllabus JSONB DEFAULT '[]'::jsonb,
    features JSONB DEFAULT '[]'::jsonb,
    schedule VARCHAR(255),
    classes_per_week INTEGER,
    hours_per_day DECIMAL(4, 2),
    total_hours INTEGER,
    fees INTEGER NOT NULL,
    discounted_fees INTEGER,
    installment_available BOOLEAN DEFAULT false,
    installment_details TEXT,
    start_date DATE,
    end_date DATE,
    enrollment_open BOOLEAN DEFAULT true,
    seats_total INTEGER,
    seats_available INTEGER,
    is_popular BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- COACHING REVIEWS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS coaching_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    coaching_id UUID NOT NULL REFERENCES coaching_institutes(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_id UUID REFERENCES coaching_courses(id) ON DELETE SET NULL,
    
    -- Ratings (1-5)
    overall_rating DECIMAL(3, 2) NOT NULL,
    faculty_rating DECIMAL(3, 2),
    infrastructure_rating DECIMAL(3, 2),
    study_material_rating DECIMAL(3, 2),
    result_rating DECIMAL(3, 2),
    value_for_money_rating DECIMAL(3, 2),
    support_rating DECIMAL(3, 2),
    
    -- Review Content
    title VARCHAR(255),
    review TEXT NOT NULL,
    pros JSONB DEFAULT '[]'::jsonb,
    cons JSONB DEFAULT '[]'::jsonb,
    
    -- User Info (cached)
    user_name VARCHAR(255),
    user_photo VARCHAR(500),
    course_enrolled VARCHAR(255),
    year_enrolled INTEGER,
    exam_cleared VARCHAR(100),
    rank_achieved VARCHAR(50),
    
    -- Verification
    is_verified BOOLEAN DEFAULT false,
    is_approved BOOLEAN DEFAULT false,
    is_rejected BOOLEAN DEFAULT false,
    rejection_reason TEXT,
    
    -- Engagement
    helpful_count INTEGER DEFAULT 0,
    report_count INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- SAVED COACHING TABLE (Wishlist)
-- ============================================
CREATE TABLE IF NOT EXISTS saved_coachings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    coaching_id UUID NOT NULL REFERENCES coaching_institutes(id) ON DELETE CASCADE,
    notes TEXT,
    interested_course VARCHAR(255),
    priority INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, coaching_id)
);

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX IF NOT EXISTS idx_coaching_slug ON coaching_institutes(slug);
CREATE INDEX IF NOT EXISTS idx_coaching_type ON coaching_institutes(type);
CREATE INDEX IF NOT EXISTS idx_coaching_category ON coaching_institutes(category);
CREATE INDEX IF NOT EXISTS idx_coaching_city ON coaching_institutes(city);
CREATE INDEX IF NOT EXISTS idx_coaching_state ON coaching_institutes(state);
CREATE INDEX IF NOT EXISTS idx_coaching_active ON coaching_institutes(is_active);
CREATE INDEX IF NOT EXISTS idx_coaching_featured ON coaching_institutes(is_featured);
CREATE INDEX IF NOT EXISTS idx_coaching_verified ON coaching_institutes(is_verified);
CREATE INDEX IF NOT EXISTS idx_coaching_rating ON coaching_institutes(overall_rating);
CREATE INDEX IF NOT EXISTS idx_coaching_national_rank ON coaching_institutes(national_rank);
CREATE INDEX IF NOT EXISTS idx_coaching_primary_exam ON coaching_institutes(primary_exam);

CREATE INDEX IF NOT EXISTS idx_coaching_course_coaching ON coaching_courses(coaching_id);
CREATE INDEX IF NOT EXISTS idx_coaching_course_exam ON coaching_courses(exam_type);
CREATE INDEX IF NOT EXISTS idx_coaching_course_mode ON coaching_courses(mode);
CREATE INDEX IF NOT EXISTS idx_coaching_course_active ON coaching_courses(is_active);
CREATE INDEX IF NOT EXISTS idx_coaching_course_enrollment ON coaching_courses(enrollment_open);

CREATE INDEX IF NOT EXISTS idx_coaching_review_coaching ON coaching_reviews(coaching_id);
CREATE INDEX IF NOT EXISTS idx_coaching_review_user ON coaching_reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_coaching_review_approved ON coaching_reviews(is_approved);
CREATE INDEX IF NOT EXISTS idx_coaching_review_rating ON coaching_reviews(overall_rating);

CREATE INDEX IF NOT EXISTS idx_saved_coaching_user ON saved_coachings(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_coaching_coaching ON saved_coachings(coaching_id);

-- ============================================
-- TRIGGERS
-- ============================================
CREATE OR REPLACE FUNCTION update_coaching_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS coaching_institutes_updated_at ON coaching_institutes;
CREATE TRIGGER coaching_institutes_updated_at
    BEFORE UPDATE ON coaching_institutes
    FOR EACH ROW
    EXECUTE FUNCTION update_coaching_timestamp();

DROP TRIGGER IF EXISTS coaching_courses_updated_at ON coaching_courses;
CREATE TRIGGER coaching_courses_updated_at
    BEFORE UPDATE ON coaching_courses
    FOR EACH ROW
    EXECUTE FUNCTION update_coaching_timestamp();

DROP TRIGGER IF EXISTS coaching_reviews_updated_at ON coaching_reviews;
CREATE TRIGGER coaching_reviews_updated_at
    BEFORE UPDATE ON coaching_reviews
    FOR EACH ROW
    EXECUTE FUNCTION update_coaching_timestamp();

DROP TRIGGER IF EXISTS saved_coachings_updated_at ON saved_coachings;
CREATE TRIGGER saved_coachings_updated_at
    BEFORE UPDATE ON saved_coachings
    FOR EACH ROW
    EXECUTE FUNCTION update_coaching_timestamp();

-- ============================================
-- SAMPLE DATA - COACHING INSTITUTES
-- ============================================
INSERT INTO coaching_institutes (
    name, slug, short_name, tagline, type, category, city, state,
    address, phone, email, website, description, short_description,
    established_year, exams_covered, primary_exam, course_mode,
    has_online_classes, has_offline_classes, has_hybrid_mode,
    total_faculty, total_centers, has_library, has_study_room,
    has_doubt_clearing, has_test_center, has_hostel, has_ac, has_wifi,
    fee_range, average_fees, scholarship_available, emi_available,
    total_selections, success_rate, top_100_count, top_1000_count,
    has_study_material, has_test_series, has_dpp, has_video_lectures,
    has_live_classes, has_mobile_app, overall_rating, total_reviews,
    national_rank, is_active, is_featured, is_verified
) VALUES
-- Allen Career Institute
(
    'Allen Career Institute',
    'allen-career-institute-kota',
    'ALLEN',
    'Nurturing Talent Since 1988',
    'multi_exam',
    'engineering',
    'Kota',
    'Rajasthan',
    'Sankalp Tower, 25/2, Central Spine, Vigyan Nagar, Kota',
    '0744-2757575',
    'info@allen.ac.in',
    'https://www.allen.ac.in',
    'ALLEN Career Institute is one of India''s leading coaching institutes for competitive exams like JEE, NEET, NTSE, and Olympiads. Founded in 1988, it has produced numerous toppers and is known for its comprehensive study material and experienced faculty.',
    'India''s premier coaching institute for JEE & NEET with 35+ years of excellence',
    1988,
    '["JEE Main", "JEE Advanced", "NEET", "NTSE", "KVPY", "Olympiads"]',
    'JEE',
    'hybrid',
    true, true, true,
    2500, 65, true, true, true, true, true, true, true,
    '₹80,000 - ₹2,50,000',
    150000,
    true, true,
    50000, 85.50, 150, 2500,
    true, true, true, true, true, true,
    4.70, 12500,
    1, true, true, true
),

-- Aakash Institute
(
    'Aakash Educational Services Limited',
    'aakash-institute',
    'Aakash',
    'Leader in Test Prep',
    'multi_exam',
    'medical',
    'New Delhi',
    'Delhi',
    'Aakash Tower, Plot No. 4, Sector 11, Dwarka, New Delhi',
    '011-47623456',
    'info@aesl.in',
    'https://www.aakash.ac.in',
    'Aakash Educational Services Limited (AESL) is a leading educational services company in India providing comprehensive test preparatory services for students preparing for Medical and Engineering entrance examinations.',
    'Leading coaching for NEET & JEE with 200+ centers across India',
    1988,
    '["NEET", "JEE Main", "JEE Advanced", "Foundation", "NTSE"]',
    'NEET',
    'hybrid',
    true, true, true,
    3500, 200, true, true, true, true, false, true, true,
    '₹70,000 - ₹2,00,000',
    135000,
    true, true,
    45000, 82.30, 100, 2000,
    true, true, true, true, true, true,
    4.50, 18000,
    2, true, true, true
),

-- FIITJEE
(
    'FIITJEE Limited',
    'fiitjee',
    'FIITJEE',
    'For IITians by IITians',
    'iit_jee',
    'engineering',
    'New Delhi',
    'Delhi',
    '29-A, Kalu Sarai, Sarvapriya Vihar, New Delhi',
    '011-46106000',
    'info@fiitjee.com',
    'https://www.fiitjee.com',
    'FIITJEE was created in 1992 by the vision and toil of Mr. D. K. Goel, a Mechanical Engineering Graduate from IIT Delhi. It has grown to become one of the most trusted coaching institutes for IIT-JEE preparation.',
    'Pioneer in IIT-JEE coaching founded by IIT Delhi alumnus',
    1992,
    '["JEE Main", "JEE Advanced", "NTSE", "KVPY", "Olympiads", "SAT"]',
    'JEE',
    'hybrid',
    true, true, true,
    1800, 75, true, true, true, true, true, true, true,
    '₹1,00,000 - ₹3,50,000',
    200000,
    true, true,
    35000, 80.00, 120, 1800,
    true, true, true, true, true, true,
    4.60, 9500,
    3, true, true, true
),

-- Resonance
(
    'Resonance Eduventures Ltd',
    'resonance-kota',
    'Resonance',
    'Creating Future with Excellence',
    'multi_exam',
    'engineering',
    'Kota',
    'Rajasthan',
    'CG Tower, A-46 & 52, IPIA, Near City Mall, Jhalawar Road, Kota',
    '0744-3012222',
    'contact@resonance.ac.in',
    'https://www.resonance.ac.in',
    'Resonance Eduventures Limited is a premier educational organization offering comprehensive coaching for JEE, NEET, and various competitive examinations with a focus on result-oriented learning.',
    'Excellence in JEE & NEET coaching with innovative teaching methodology',
    2001,
    '["JEE Main", "JEE Advanced", "NEET", "AIIMS", "NTSE", "KVPY"]',
    'JEE',
    'hybrid',
    true, true, true,
    1200, 45, true, true, true, true, true, true, true,
    '₹85,000 - ₹2,20,000',
    160000,
    true, true,
    25000, 78.50, 80, 1500,
    true, true, true, true, true, true,
    4.40, 7200,
    4, true, true, true
),

-- Unacademy (Online)
(
    'Unacademy',
    'unacademy',
    'Unacademy',
    'India''s largest learning platform',
    'multi_exam',
    'competitive',
    'Bangalore',
    'Karnataka',
    'Tower D, IBC Knowledge Park, Bannerghatta Main Road, Bangalore',
    '080-46691200',
    'support@unacademy.com',
    'https://unacademy.com',
    'Unacademy is India''s largest online learning platform, offering live classes, courses, and test series for various competitive exams including UPSC, JEE, NEET, SSC, and more.',
    'India''s largest online learning platform for all competitive exams',
    2015,
    '["UPSC", "JEE", "NEET", "SSC", "Banking", "State PSC", "GATE", "CAT"]',
    'UPSC',
    'online',
    true, false, false,
    10000, 1, false, false, true, true, false, false, true,
    '₹15,000 - ₹1,50,000',
    50000,
    true, true,
    100000, 70.00, 200, 5000,
    true, true, true, true, true, true,
    4.30, 50000,
    5, true, true, true
),

-- Vajiram & Ravi (UPSC)
(
    'Vajiram & Ravi IAS Study Centre',
    'vajiram-ravi',
    'Vajiram & Ravi',
    'The Gateway to Civil Services',
    'upsc',
    'civil_services',
    'New Delhi',
    'Delhi',
    '9-B, Bada Bazar Road, Old Rajinder Nagar, New Delhi',
    '011-25820000',
    'info@vajiramandravi.com',
    'https://www.vajiramandravi.com',
    'Vajiram & Ravi is one of the oldest and most respected UPSC coaching institutes in India, known for producing the maximum number of IAS toppers. Established in 1976.',
    'Most trusted name in UPSC preparation since 1976',
    1976,
    '["UPSC CSE Prelims", "UPSC CSE Mains", "IAS Interview"]',
    'UPSC',
    'offline',
    false, true, false,
    150, 3, true, true, true, true, false, true, true,
    '₹80,000 - ₹1,80,000',
    130000,
    true, false,
    5000, 65.00, 50, 500,
    true, true, false, false, false, false,
    4.80, 3500,
    1, true, true, true
),

-- TIME (CAT)
(
    'Triumphant Institute of Management Education',
    'time-institute',
    'T.I.M.E.',
    'Training for IIMs & Excellence',
    'cat',
    'management',
    'Hyderabad',
    'Telangana',
    '95-B, Siddamsetty Complex, Secunderabad',
    '040-27898194',
    'info@time4education.com',
    'https://www.time4education.com',
    'T.I.M.E. is one of India''s leading test prep institutes for MBA entrance exams, known for its comprehensive CAT preparation programs and experienced faculty.',
    'Premier institute for CAT & MBA entrance preparation',
    1992,
    '["CAT", "XAT", "SNAP", "NMAT", "CMAT", "GRE", "GMAT", "Bank PO"]',
    'CAT',
    'hybrid',
    true, true, true,
    800, 250, true, true, true, true, false, true, true,
    '₹25,000 - ₹60,000',
    45000,
    true, true,
    20000, 75.00, 100, 1000,
    true, true, true, true, true, true,
    4.35, 8000,
    2, true, true, true
),

-- Career Launcher
(
    'Career Launcher India Ltd',
    'career-launcher',
    'CL',
    'Test Prep. Pair it with Passion.',
    'cat',
    'management',
    'Gurugram',
    'Haryana',
    'Plot No. 20, Sector 44, Gurugram',
    '0124-4628400',
    'info@careerlauncher.com',
    'https://www.careerlauncher.com',
    'Career Launcher is a leading test preparation company offering coaching for CAT, CLAT, Bank PO, SSC, and other competitive examinations across India.',
    'Comprehensive test prep for CAT, CLAT & competitive exams',
    1996,
    '["CAT", "CLAT", "Bank PO", "SSC", "IPM", "AILET"]',
    'CAT',
    'hybrid',
    true, true, true,
    600, 150, true, true, true, true, false, true, true,
    '₹30,000 - ₹75,000',
    50000,
    true, true,
    15000, 72.00, 80, 800,
    true, true, true, true, true, true,
    4.20, 6500,
    3, true, true, true
);

-- ============================================
-- SAMPLE COACHING COURSES
-- ============================================
INSERT INTO coaching_courses (
    coaching_id, name, slug, exam_type, duration, duration_months,
    mode, batch_type, description, eligibility, fees, discounted_fees,
    installment_available, enrollment_open, seats_total, seats_available,
    is_popular, is_active
)
SELECT 
    id,
    'Two Year Integrated Program (Class 11-12)',
    slug || '-two-year-integrated',
    'JEE Main + Advanced',
    '2 Years',
    24,
    'hybrid',
    'regular',
    'Comprehensive 2-year program covering Class 11-12 syllabus along with JEE preparation',
    'Class 10 passed students',
    195000,
    175000,
    true,
    true,
    500,
    150,
    true,
    true
FROM coaching_institutes WHERE type IN ('iit_jee', 'multi_exam') AND primary_exam = 'JEE' LIMIT 3;

INSERT INTO coaching_courses (
    coaching_id, name, slug, exam_type, duration, duration_months,
    mode, batch_type, description, eligibility, fees, discounted_fees,
    installment_available, enrollment_open, seats_total, seats_available,
    is_popular, is_active
)
SELECT 
    id,
    'One Year Dropper Batch',
    slug || '-dropper-batch',
    'JEE Advanced',
    '1 Year',
    12,
    'offline',
    'intensive',
    'Focused 1-year program for students who want to improve their JEE rank',
    'Class 12 passed/appearing students',
    150000,
    135000,
    true,
    true,
    300,
    80,
    true,
    true
FROM coaching_institutes WHERE type IN ('iit_jee', 'multi_exam') LIMIT 4;

INSERT INTO coaching_courses (
    coaching_id, name, slug, exam_type, duration, duration_months,
    mode, batch_type, description, eligibility, fees, discounted_fees,
    installment_available, enrollment_open, seats_total, seats_available,
    is_popular, is_active
)
SELECT 
    id,
    'NEET Complete Course',
    slug || '-neet-complete',
    'NEET',
    '2 Years',
    24,
    'hybrid',
    'regular',
    'Complete NEET preparation covering Physics, Chemistry, and Biology',
    'Class 10 passed students',
    180000,
    160000,
    true,
    true,
    600,
    200,
    true,
    true
FROM coaching_institutes WHERE primary_exam = 'NEET' OR category = 'medical' LIMIT 2;

INSERT INTO coaching_courses (
    coaching_id, name, slug, exam_type, duration, duration_months,
    mode, batch_type, description, eligibility, fees, discounted_fees,
    installment_available, enrollment_open, seats_total, seats_available,
    is_popular, is_active
)
SELECT 
    id,
    'UPSC CSE Foundation Course',
    slug || '-upsc-foundation',
    'UPSC CSE',
    '18 Months',
    18,
    'offline',
    'regular',
    'Comprehensive foundation course for UPSC Civil Services Examination',
    'Graduate or final year graduation students',
    145000,
    130000,
    true,
    true,
    200,
    50,
    true,
    true
FROM coaching_institutes WHERE type = 'upsc' LIMIT 1;

INSERT INTO coaching_courses (
    coaching_id, name, slug, exam_type, duration, duration_months,
    mode, batch_type, description, eligibility, fees, discounted_fees,
    installment_available, enrollment_open, seats_total, seats_available,
    is_popular, is_active
)
SELECT 
    id,
    'CAT Comprehensive Program',
    slug || '-cat-comprehensive',
    'CAT',
    '1 Year',
    12,
    'hybrid',
    'regular',
    'Complete CAT preparation covering QA, DILR, and VARC with mock tests',
    'Graduate or final year graduation students',
    55000,
    48000,
    true,
    true,
    400,
    120,
    true,
    true
FROM coaching_institutes WHERE primary_exam = 'CAT' LIMIT 2;

-- Print success message
DO $$
BEGIN
    RAISE NOTICE 'Coaching Institute Management migration completed successfully!';
    RAISE NOTICE 'Tables created: coaching_institutes, coaching_courses, coaching_reviews, saved_coachings';
    RAISE NOTICE 'Sample data inserted: 8 coaching institutes with courses';
END $$;
