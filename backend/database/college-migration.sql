-- ================================================
-- College/University Management Database Migration
-- ================================================

-- Create college type enum
DO $$ BEGIN
    CREATE TYPE enum_colleges_v2_type AS ENUM (
        'university', 'college', 'iit', 'iim', 'nit', 'iiit', 
        'medical', 'law', 'arts', 'deemed', 'autonomous', 'private'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create college category enum
DO $$ BEGIN
    CREATE TYPE enum_colleges_v2_category AS ENUM (
        'engineering', 'medical', 'management', 'law', 'arts', 'science', 
        'commerce', 'pharmacy', 'architecture', 'design', 'hospitality', 
        'agriculture', 'education', 'other'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create course level enum
DO $$ BEGIN
    CREATE TYPE enum_college_courses_v2_level AS ENUM (
        'undergraduate', 'postgraduate', 'diploma', 'doctorate', 'certificate'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- ================================================
-- Colleges Table
-- ================================================

CREATE TABLE IF NOT EXISTS colleges_v2 (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(300) NOT NULL,
    slug VARCHAR(350) NOT NULL UNIQUE,
    short_name VARCHAR(50),
    type enum_colleges_v2_type NOT NULL,
    category enum_colleges_v2_category NOT NULL,
    affiliation VARCHAR(200),
    
    -- Location
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    country VARCHAR(100) NOT NULL DEFAULT 'India',
    pincode VARCHAR(10),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    
    -- Contact
    email VARCHAR(200),
    phone VARCHAR(20),
    alternate_phone VARCHAR(20),
    website VARCHAR(300),
    
    -- Description
    description TEXT NOT NULL,
    short_description VARCHAR(500),
    vision TEXT,
    mission TEXT,
    highlights JSONB,
    
    -- Media
    logo VARCHAR(500),
    cover_image VARCHAR(500),
    gallery JSONB,
    virtual_tour_url VARCHAR(500),
    video_url VARCHAR(500),
    
    -- Details
    established_year INTEGER,
    approval_body VARCHAR(200),
    accreditations JSONB,
    affiliated_to VARCHAR(300),
    
    -- Rankings
    nirf_ranking INTEGER,
    nirf_category VARCHAR(50),
    nirf_year INTEGER,
    ranking_india INTEGER,
    ranking_global INTEGER,
    ranking_source VARCHAR(100),
    
    -- Stats
    total_students INTEGER,
    total_faculty INTEGER,
    student_faculty_ratio VARCHAR(20),
    campus_size_acres DECIMAL(10, 2),
    number_of_departments INTEGER,
    number_of_courses INTEGER DEFAULT 0,
    
    -- Admission
    admission_process TEXT,
    entrance_exams JSONB,
    application_start_date DATE,
    application_end_date DATE,
    application_fee DECIMAL(10, 2),
    application_url VARCHAR(500),
    
    -- Fees
    average_fees DECIMAL(12, 2),
    fees_range VARCHAR(100),
    scholarships_available BOOLEAN DEFAULT false,
    scholarship_details TEXT,
    
    -- Placements
    placement_percentage DECIMAL(5, 2),
    average_package DECIMAL(12, 2),
    highest_package DECIMAL(12, 2),
    median_package DECIMAL(12, 2),
    top_recruiters JSONB,
    placement_year INTEGER,
    
    -- Facilities
    facilities JSONB,
    hostel_available BOOLEAN DEFAULT false,
    hostel_fees_boys DECIMAL(10, 2),
    hostel_fees_girls DECIMAL(10, 2),
    hostel_capacity INTEGER,
    mess_available BOOLEAN DEFAULT false,
    transport_available BOOLEAN DEFAULT false,
    library_books INTEGER,
    sports_available BOOLEAN DEFAULT false,
    sports_facilities JSONB,
    wifi_available BOOLEAN DEFAULT false,
    medical_facility BOOLEAN DEFAULT false,
    canteen BOOLEAN DEFAULT false,
    
    -- Ratings
    overall_rating DECIMAL(3, 2) DEFAULT 0,
    academics_rating DECIMAL(3, 2),
    faculty_rating DECIMAL(3, 2),
    infrastructure_rating DECIMAL(3, 2),
    placements_rating DECIMAL(3, 2),
    campus_life_rating DECIMAL(3, 2),
    value_for_money_rating DECIMAL(3, 2),
    total_reviews INTEGER DEFAULT 0,
    
    -- Social
    facebook_url VARCHAR(300),
    twitter_url VARCHAR(300),
    linkedin_url VARCHAR(300),
    instagram_url VARCHAR(300),
    youtube_url VARCHAR(300),
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    is_featured BOOLEAN DEFAULT false,
    is_verified BOOLEAN DEFAULT false,
    verified_at TIMESTAMP WITH TIME ZONE,
    verified_by UUID,
    
    -- SEO
    meta_title VARCHAR(200),
    meta_description VARCHAR(500),
    keywords JSONB,
    
    -- Admin
    created_by UUID,
    updated_by UUID,
    notes TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ================================================
-- College Courses Table
-- ================================================

CREATE TABLE IF NOT EXISTS college_courses_v2 (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    college_id UUID NOT NULL REFERENCES colleges_v2(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    short_name VARCHAR(50),
    department VARCHAR(100) NOT NULL,
    level enum_college_courses_v2_level NOT NULL,
    duration VARCHAR(50) NOT NULL,
    duration_months INTEGER NOT NULL,
    specialization VARCHAR(200),
    description TEXT,
    eligibility TEXT,
    entrance_exam VARCHAR(100),
    total_seats INTEGER,
    fees DECIMAL(12, 2),
    fees_per_semester DECIMAL(12, 2),
    total_fees DECIMAL(12, 2),
    scholarship_available BOOLEAN DEFAULT false,
    placement_percentage DECIMAL(5, 2),
    average_package DECIMAL(12, 2),
    highest_package DECIMAL(12, 2),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ================================================
-- College Reviews Table
-- ================================================

CREATE TABLE IF NOT EXISTS college_reviews_v2 (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    college_id UUID NOT NULL REFERENCES colleges_v2(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    course_id UUID REFERENCES college_courses_v2(id) ON DELETE SET NULL,
    title VARCHAR(200) NOT NULL,
    review TEXT NOT NULL,
    overall_rating DECIMAL(3, 2) NOT NULL,
    academics_rating DECIMAL(3, 2),
    faculty_rating DECIMAL(3, 2),
    infrastructure_rating DECIMAL(3, 2),
    placements_rating DECIMAL(3, 2),
    campus_life_rating DECIMAL(3, 2),
    value_for_money_rating DECIMAL(3, 2),
    pros JSONB,
    cons JSONB,
    graduation_year INTEGER,
    is_verified BOOLEAN DEFAULT false,
    is_approved BOOLEAN DEFAULT false,
    approved_at TIMESTAMP WITH TIME ZONE,
    approved_by UUID,
    helpful_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ================================================
-- Saved Colleges (Wishlist) Table
-- ================================================

CREATE TABLE IF NOT EXISTS saved_colleges_v2 (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    college_id UUID NOT NULL REFERENCES colleges_v2(id) ON DELETE CASCADE,
    notes TEXT,
    priority INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, college_id)
);

-- ================================================
-- Indexes
-- ================================================

-- Colleges indexes
CREATE INDEX IF NOT EXISTS idx_colleges_v2_slug ON colleges_v2(slug);
CREATE INDEX IF NOT EXISTS idx_colleges_v2_type ON colleges_v2(type);
CREATE INDEX IF NOT EXISTS idx_colleges_v2_category ON colleges_v2(category);
CREATE INDEX IF NOT EXISTS idx_colleges_v2_state ON colleges_v2(state);
CREATE INDEX IF NOT EXISTS idx_colleges_v2_city ON colleges_v2(city);
CREATE INDEX IF NOT EXISTS idx_colleges_v2_nirf_ranking ON colleges_v2(nirf_ranking);
CREATE INDEX IF NOT EXISTS idx_colleges_v2_is_active ON colleges_v2(is_active);
CREATE INDEX IF NOT EXISTS idx_colleges_v2_is_featured ON colleges_v2(is_featured);
CREATE INDEX IF NOT EXISTS idx_colleges_v2_overall_rating ON colleges_v2(overall_rating);
CREATE INDEX IF NOT EXISTS idx_colleges_v2_name_search ON colleges_v2 USING gin(to_tsvector('english', name));

-- Courses indexes
CREATE INDEX IF NOT EXISTS idx_college_courses_v2_college_id ON college_courses_v2(college_id);
CREATE INDEX IF NOT EXISTS idx_college_courses_v2_level ON college_courses_v2(level);
CREATE INDEX IF NOT EXISTS idx_college_courses_v2_department ON college_courses_v2(department);

-- Reviews indexes
CREATE INDEX IF NOT EXISTS idx_college_reviews_v2_college_id ON college_reviews_v2(college_id);
CREATE INDEX IF NOT EXISTS idx_college_reviews_v2_user_id ON college_reviews_v2(user_id);
CREATE INDEX IF NOT EXISTS idx_college_reviews_v2_is_approved ON college_reviews_v2(is_approved);

-- Saved colleges indexes
CREATE INDEX IF NOT EXISTS idx_saved_colleges_v2_user_id ON saved_colleges_v2(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_colleges_v2_college_id ON saved_colleges_v2(college_id);

-- ================================================
-- Sample Data - Top Indian Colleges
-- ================================================

INSERT INTO colleges_v2 (
    name, slug, short_name, type, category, affiliation,
    address, city, state, country,
    email, phone, website,
    description, short_description,
    established_year, approval_body, accreditations, affiliated_to,
    nirf_ranking, nirf_category, nirf_year,
    total_students, total_faculty, campus_size_acres,
    entrance_exams,
    average_fees, fees_range, scholarships_available,
    placement_percentage, average_package, highest_package, median_package,
    top_recruiters,
    facilities, hostel_available, mess_available, transport_available,
    library_books, sports_available, wifi_available, medical_facility, canteen,
    overall_rating, total_reviews,
    is_active, is_featured, is_verified
) VALUES
-- IIT Bombay
(
    'Indian Institute of Technology Bombay',
    'iit-bombay',
    'IIT-B',
    'iit',
    'engineering',
    'Autonomous',
    'Powai, Mumbai',
    'Mumbai',
    'Maharashtra',
    'India',
    'admin@iitb.ac.in',
    '+91-22-25722545',
    'https://www.iitb.ac.in',
    'Indian Institute of Technology Bombay (IIT Bombay) is a public technical and research university located in Powai, Mumbai. It is one of the premier engineering institutes in India and is known for its excellent academic programs, world-class faculty, and cutting-edge research facilities. IIT Bombay offers undergraduate, postgraduate, and doctoral programs in various disciplines of engineering, science, design, and management.',
    'Premier engineering institute in India known for excellence in education and research.',
    1958,
    'UGC, AICTE',
    '["NAAC A++", "NBA", "ABET"]',
    'Autonomous Institute under MHRD',
    3,
    'Engineering',
    2024,
    12000,
    650,
    545,
    '["JEE Advanced", "GATE", "CAT"]',
    250000,
    '₹2-3 Lakh per year',
    true,
    95.50,
    2500000,
    27000000,
    2000000,
    '["Google", "Microsoft", "Goldman Sachs", "Amazon", "McKinsey", "Boston Consulting Group", "Uber", "Facebook", "Apple", "Intel"]',
    '["Library", "Sports Complex", "Gymnasium", "Swimming Pool", "Auditorium", "Research Labs", "Incubation Center", "Hospital"]',
    true, true, true,
    500000, true, true, true, true,
    4.80, 856,
    true, true, true
),
-- IIT Delhi
(
    'Indian Institute of Technology Delhi',
    'iit-delhi',
    'IIT-D',
    'iit',
    'engineering',
    'Autonomous',
    'Hauz Khas, New Delhi',
    'New Delhi',
    'Delhi',
    'India',
    'webmaster@iitd.ac.in',
    '+91-11-26597135',
    'https://www.iitd.ac.in',
    'Indian Institute of Technology Delhi is one of the 23 IITs created to be Centres of Excellence for training, research and development in science, engineering and technology in India. Established in 1961, IIT Delhi is recognized worldwide for its outstanding academic programs and research initiatives.',
    'Leading technology institute offering world-class engineering education.',
    1961,
    'UGC, AICTE',
    '["NAAC A++", "NBA"]',
    'Autonomous Institute under MHRD',
    2,
    'Engineering',
    2024,
    11000,
    600,
    325,
    '["JEE Advanced", "GATE", "CAT", "JAM"]',
    225000,
    '₹2-2.5 Lakh per year',
    true,
    94.80,
    2400000,
    28000000,
    1900000,
    '["Google", "Microsoft", "Amazon", "Samsung", "Qualcomm", "Adobe", "Goldman Sachs", "Morgan Stanley"]',
    '["Central Library", "Sports Complex", "Swimming Pool", "Hospital", "Guest House", "Shopping Complex"]',
    true, true, true,
    450000, true, true, true, true,
    4.75, 923,
    true, true, true
),
-- IIM Ahmedabad
(
    'Indian Institute of Management Ahmedabad',
    'iim-ahmedabad',
    'IIM-A',
    'iim',
    'management',
    'Autonomous',
    'Vastrapur, Ahmedabad',
    'Ahmedabad',
    'Gujarat',
    'India',
    'info@iima.ac.in',
    '+91-79-66324600',
    'https://www.iima.ac.in',
    'Indian Institute of Management Ahmedabad is a public business school located in Ahmedabad, Gujarat. IIMA is one of the premier management schools in Asia and is consistently ranked among the top business schools in the world. Founded in 1961, it offers flagship MBA (PGP), Executive MBA (PGPX), and doctoral (FPM) programs.',
    'Premier business school in India, known for producing industry leaders.',
    1961,
    'AICTE',
    '["AACSB", "EQUIS", "AMBA"]',
    'Autonomous Institute under MHRD',
    1,
    'Management',
    2024,
    1200,
    120,
    106,
    '["CAT", "GMAT", "GRE"]',
    2800000,
    '₹25-30 Lakh total',
    true,
    100.00,
    3200000,
    75000000,
    2800000,
    '["McKinsey", "BCG", "Bain", "Goldman Sachs", "Morgan Stanley", "Amazon", "Google", "P&G", "Unilever"]',
    '["Louis Kahn Plaza", "Library", "Sports Complex", "Swimming Pool", "Healthcare Center", "Vikram Sarabhai Library"]',
    true, true, true,
    100000, true, true, true, true,
    4.90, 654,
    true, true, true
),
-- AIIMS Delhi
(
    'All India Institute of Medical Sciences, New Delhi',
    'aiims-delhi',
    'AIIMS Delhi',
    'medical',
    'medical',
    'Autonomous',
    'Ansari Nagar, New Delhi',
    'New Delhi',
    'Delhi',
    'India',
    'director@aiims.edu',
    '+91-11-26588500',
    'https://www.aiims.edu',
    'All India Institute of Medical Sciences (AIIMS), New Delhi, is a medical college and medical research public university. It was established in 1956 and operates autonomously under the Ministry of Health and Family Welfare. AIIMS Delhi is the forerunner of six AIIMS and is the oldest of all AIIMS institutes.',
    'India''s premier medical institution known for excellence in healthcare education and research.',
    1956,
    'NMC, UGC',
    '["NAAC A++"]',
    'Autonomous under Ministry of Health',
    1,
    'Medical',
    2024,
    6500,
    800,
    250,
    '["NEET UG", "NEET PG", "INI CET"]',
    8000,
    '₹1,000-8,000 per year',
    true,
    100.00,
    1500000,
    5000000,
    1200000,
    '["AIIMS Hospital", "Government Hospitals", "Private Hospitals", "Research Institutes"]',
    '["Hospital", "Library", "Research Labs", "Hostels", "Sports Ground", "Auditorium"]',
    true, true, true,
    200000, true, true, true, true,
    4.95, 1205,
    true, true, true
),
-- NIT Trichy
(
    'National Institute of Technology Tiruchirappalli',
    'nit-tiruchirappalli',
    'NIT Trichy',
    'nit',
    'engineering',
    'Autonomous',
    'Tanjore Main Road, Tiruchirappalli',
    'Tiruchirappalli',
    'Tamil Nadu',
    'India',
    'director@nitt.edu',
    '+91-431-2503000',
    'https://www.nitt.edu',
    'National Institute of Technology Tiruchirappalli (NIT Trichy) is a premier engineering institute in India. It was founded in 1964 as a Regional Engineering College and later upgraded to the status of NIT in 2003. NIT Trichy is known for its excellent academic programs and research output.',
    'Leading NIT known for quality engineering education and strong placements.',
    1964,
    'UGC, AICTE',
    '["NAAC A++", "NBA"]',
    'Autonomous under MHRD',
    9,
    'Engineering',
    2024,
    6500,
    320,
    800,
    '["JEE Main", "GATE"]',
    175000,
    '₹1.5-2 Lakh per year',
    true,
    92.00,
    1600000,
    5700000,
    1400000,
    '["Microsoft", "Amazon", "Google", "Oracle", "TCS", "Infosys", "L&T", "Deloitte"]',
    '["Central Library", "Sports Complex", "Swimming Pool", "Gymnasium", "Hospital", "Bank", "Post Office"]',
    true, true, true,
    180000, true, true, true, true,
    4.55, 432,
    true, true, true
),
-- BITS Pilani
(
    'Birla Institute of Technology and Science, Pilani',
    'bits-pilani',
    'BITS Pilani',
    'deemed',
    'engineering',
    'Deemed University',
    'Vidya Vihar, Pilani',
    'Pilani',
    'Rajasthan',
    'India',
    'admissions@pilani.bits-pilani.ac.in',
    '+91-1596-242192',
    'https://www.bits-pilani.ac.in',
    'Birla Institute of Technology and Science (BITS) Pilani is one of India''s leading private engineering institutes. Established in 1964, BITS is a deemed university with campuses in Pilani, Goa, Hyderabad, and Dubai. Known for its practice school program and industry collaboration.',
    'Top private engineering university with strong industry connections.',
    1964,
    'UGC',
    '["NAAC A", "NBA"]',
    'Deemed to be University',
    27,
    'Engineering',
    2024,
    4500,
    280,
    1200,
    '["BITSAT"]',
    600000,
    '₹5-6 Lakh per year',
    true,
    95.00,
    2100000,
    18000000,
    1800000,
    '["Google", "Microsoft", "Goldman Sachs", "JP Morgan", "DE Shaw", "Amazon", "Sprinklr", "Uber"]',
    '["Library", "Sports Complex", "Swimming Pool", "Hospital", "Shopping Complex", "Banks", "Post Office"]',
    true, true, true,
    250000, true, true, true, true,
    4.60, 567,
    true, true, true
);

-- Insert sample courses for IIT Bombay
INSERT INTO college_courses_v2 (
    college_id, name, short_name, department, level, duration, duration_months,
    eligibility, entrance_exam, total_seats, total_fees, scholarship_available,
    placement_percentage, average_package, highest_package, is_active
)
SELECT 
    id as college_id,
    course_name,
    short_name,
    department,
    level::enum_college_courses_v2_level,
    duration,
    duration_months,
    eligibility,
    entrance_exam,
    seats,
    total_fees,
    true,
    placement_pct,
    avg_package,
    highest_package,
    true
FROM colleges_v2, (VALUES
    ('Bachelor of Technology in Computer Science', 'B.Tech CS', 'Computer Science', 'undergraduate', '4 Years', 48, '10+2 with PCM, min 75%', 'JEE Advanced', 120, 800000, 98.5, 2800000, 27000000),
    ('Bachelor of Technology in Electrical Engineering', 'B.Tech EE', 'Electrical Engineering', 'undergraduate', '4 Years', 48, '10+2 with PCM, min 75%', 'JEE Advanced', 100, 800000, 95.0, 2200000, 18000000),
    ('Bachelor of Technology in Mechanical Engineering', 'B.Tech ME', 'Mechanical Engineering', 'undergraduate', '4 Years', 48, '10+2 with PCM, min 75%', 'JEE Advanced', 110, 800000, 92.0, 1800000, 12000000),
    ('Master of Technology in Computer Science', 'M.Tech CS', 'Computer Science', 'postgraduate', '2 Years', 24, 'B.Tech in relevant field', 'GATE', 80, 400000, 100.0, 2500000, 25000000),
    ('Master of Business Administration', 'MBA', 'School of Management', 'postgraduate', '2 Years', 24, 'Bachelor''s degree, min 60%', 'CAT/GMAT', 50, 1200000, 100.0, 2800000, 35000000)
) AS courses(course_name, short_name, department, level, duration, duration_months, eligibility, entrance_exam, seats, total_fees, placement_pct, avg_package, highest_package)
WHERE colleges_v2.slug = 'iit-bombay';

-- ================================================
-- Triggers for updated_at
-- ================================================

CREATE OR REPLACE FUNCTION update_colleges_v2_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_colleges_v2_updated_at ON colleges_v2;
CREATE TRIGGER update_colleges_v2_updated_at
    BEFORE UPDATE ON colleges_v2
    FOR EACH ROW
    EXECUTE FUNCTION update_colleges_v2_updated_at();

DROP TRIGGER IF EXISTS update_college_courses_v2_updated_at ON college_courses_v2;
CREATE TRIGGER update_college_courses_v2_updated_at
    BEFORE UPDATE ON college_courses_v2
    FOR EACH ROW
    EXECUTE FUNCTION update_colleges_v2_updated_at();

DROP TRIGGER IF EXISTS update_college_reviews_v2_updated_at ON college_reviews_v2;
CREATE TRIGGER update_college_reviews_v2_updated_at
    BEFORE UPDATE ON college_reviews_v2
    FOR EACH ROW
    EXECUTE FUNCTION update_colleges_v2_updated_at();

-- Final status
SELECT 'College/University management migration completed successfully!' as status;
