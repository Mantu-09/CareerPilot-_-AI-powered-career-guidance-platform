-- Jobs and Internships Migration
-- Creates tables for job listings and applications

-- Create ENUM types
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'job_type') THEN
        CREATE TYPE job_type AS ENUM ('full-time', 'part-time', 'internship', 'contract', 'freelance');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'salary_type') THEN
        CREATE TYPE salary_type AS ENUM ('monthly', 'yearly', 'hourly', 'stipend');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'location_type') THEN
        CREATE TYPE location_type AS ENUM ('remote', 'onsite', 'hybrid');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'job_status') THEN
        CREATE TYPE job_status AS ENUM ('active', 'inactive', 'closed', 'draft', 'expired');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'application_status') THEN
        CREATE TYPE application_status AS ENUM ('pending', 'reviewing', 'shortlisted', 'interviewed', 'offered', 'hired', 'rejected', 'withdrawn');
    END IF;
END$$;

-- Create jobs table
CREATE TABLE IF NOT EXISTS jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    company VARCHAR(255) NOT NULL,
    company_logo VARCHAR(500),
    company_website VARCHAR(500),
    type job_type NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    responsibilities JSONB NOT NULL DEFAULT '[]',
    requirements JSONB NOT NULL DEFAULT '[]',
    skills JSONB NOT NULL DEFAULT '[]',
    qualifications JSONB NOT NULL DEFAULT '[]',
    experience VARCHAR(100) NOT NULL,
    salary_min INTEGER,
    salary_max INTEGER,
    salary_type salary_type NOT NULL DEFAULT 'monthly',
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    location VARCHAR(255) NOT NULL,
    location_type location_type NOT NULL DEFAULT 'onsite',
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100) NOT NULL DEFAULT 'India',
    duration VARCHAR(100),
    openings INTEGER NOT NULL DEFAULT 1,
    application_deadline TIMESTAMP WITH TIME ZONE,
    start_date TIMESTAMP WITH TIME ZONE,
    benefits JSONB NOT NULL DEFAULT '[]',
    perks JSONB NOT NULL DEFAULT '[]',
    working_days VARCHAR(100),
    working_hours VARCHAR(100),
    industry VARCHAR(100) NOT NULL,
    department VARCHAR(100),
    education_level JSONB NOT NULL DEFAULT '[]',
    target_courses JSONB NOT NULL DEFAULT '[]',
    eligibility_criteria TEXT,
    application_process TEXT,
    contact_email VARCHAR(255),
    contact_phone VARCHAR(20),
    apply_link VARCHAR(500),
    status job_status NOT NULL DEFAULT 'draft',
    is_featured BOOLEAN NOT NULL DEFAULT false,
    is_urgent BOOLEAN NOT NULL DEFAULT false,
    view_count INTEGER NOT NULL DEFAULT 0,
    application_count INTEGER NOT NULL DEFAULT 0,
    tags JSONB NOT NULL DEFAULT '[]',
    created_by_id UUID NOT NULL,
    created_by_name VARCHAR(200) NOT NULL,
    published_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create job_applications table
CREATE TABLE IF NOT EXISTS job_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    applicant_name VARCHAR(200) NOT NULL,
    applicant_email VARCHAR(255) NOT NULL,
    applicant_phone VARCHAR(20),
    resume_url VARCHAR(500),
    cover_letter TEXT,
    portfolio VARCHAR(500),
    linkedin VARCHAR(500),
    github VARCHAR(500),
    experience VARCHAR(100) NOT NULL,
    current_education VARCHAR(200),
    college VARCHAR(255),
    graduation_year INTEGER,
    cgpa DECIMAL(3, 2),
    skills JSONB NOT NULL DEFAULT '[]',
    why_interested TEXT,
    expected_salary INTEGER,
    notice_period VARCHAR(50),
    availability VARCHAR(100),
    additional_info TEXT,
    status application_status NOT NULL DEFAULT 'pending',
    review_notes TEXT,
    reviewed_by_id UUID,
    reviewed_by_name VARCHAR(200),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Ensure unique application per user per job
    UNIQUE(job_id, user_id)
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status);
CREATE INDEX IF NOT EXISTS idx_jobs_type ON jobs(type);
CREATE INDEX IF NOT EXISTS idx_jobs_category ON jobs(category);
CREATE INDEX IF NOT EXISTS idx_jobs_location_type ON jobs(location_type);
CREATE INDEX IF NOT EXISTS idx_jobs_company ON jobs(company);
CREATE INDEX IF NOT EXISTS idx_jobs_created_at ON jobs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_jobs_published_at ON jobs(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_jobs_is_featured ON jobs(is_featured) WHERE is_featured = true;
CREATE INDEX IF NOT EXISTS idx_jobs_application_deadline ON jobs(application_deadline);
CREATE INDEX IF NOT EXISTS idx_jobs_search ON jobs USING gin(to_tsvector('english', title || ' ' || company || ' ' || description));

CREATE INDEX IF NOT EXISTS idx_applications_job_id ON job_applications(job_id);
CREATE INDEX IF NOT EXISTS idx_applications_user_id ON job_applications(user_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON job_applications(status);
CREATE INDEX IF NOT EXISTS idx_applications_created_at ON job_applications(created_at DESC);

-- Insert sample jobs
INSERT INTO jobs (
    title, company, type, category, description, 
    responsibilities, requirements, skills, qualifications,
    experience, salary_min, salary_max, salary_type, currency,
    location, location_type, city, state, country,
    industry, education_level, target_courses, benefits, perks,
    status, is_featured, created_by_id, created_by_name, published_at
) VALUES 
(
    'Software Development Intern',
    'TechCorp Solutions',
    'internship',
    'Technology',
    'Join our dynamic team as a Software Development Intern. You will work on cutting-edge projects, learn from experienced developers, and contribute to real products used by thousands of users.',
    '["Write clean, maintainable code", "Participate in code reviews", "Debug and troubleshoot issues", "Collaborate with team members", "Document technical specifications"]',
    '["Currently pursuing B.Tech/B.E. in CS/IT", "Strong fundamentals in programming", "Eagerness to learn", "Good communication skills"]',
    '["JavaScript", "Python", "React", "Node.js", "Git", "SQL"]',
    '["B.Tech/B.E. in Computer Science", "BCA/MCA", "Related technical degree"]',
    '0-1 years',
    15000,
    25000,
    'monthly',
    'INR',
    'Bangalore, Karnataka',
    'hybrid',
    'Bangalore',
    'Karnataka',
    'India',
    'Information Technology',
    '["Undergraduate", "Graduate"]',
    '["Computer Science", "Information Technology", "Software Engineering"]',
    '["Mentorship program", "Certificate on completion", "PPO opportunity", "Flexible hours"]',
    '["Free snacks", "Gaming zone", "Team outings", "Learning resources"]',
    'active',
    true,
    '00000000-0000-0000-0000-000000000001',
    'System Admin',
    CURRENT_TIMESTAMP
),
(
    'Full Stack Developer',
    'InnovateTech Pvt Ltd',
    'full-time',
    'Technology',
    'We are looking for a passionate Full Stack Developer to join our growing team. You will be responsible for developing and maintaining web applications using modern technologies.',
    '["Design and develop web applications", "Build RESTful APIs", "Optimize application performance", "Write unit and integration tests", "Participate in agile ceremonies"]',
    '["2+ years of experience in web development", "Strong knowledge of JavaScript/TypeScript", "Experience with React and Node.js", "Understanding of databases and ORM"]',
    '["TypeScript", "React", "Node.js", "PostgreSQL", "MongoDB", "Docker", "AWS"]',
    '["B.Tech/B.E. in CS/IT", "MCA", "Equivalent experience"]',
    '2-4 years',
    800000,
    1500000,
    'yearly',
    'INR',
    'Mumbai, Maharashtra',
    'onsite',
    'Mumbai',
    'Maharashtra',
    'India',
    'Information Technology',
    '["Graduate", "Post Graduate"]',
    '["Computer Science", "Information Technology"]',
    '["Health insurance", "Annual bonus", "Remote work options", "Professional development budget"]',
    '["Gym membership", "Team events", "Free lunch", "Work from home Fridays"]',
    'active',
    true,
    '00000000-0000-0000-0000-000000000001',
    'System Admin',
    CURRENT_TIMESTAMP
),
(
    'Data Science Intern',
    'Analytics Pro',
    'internship',
    'Data Science',
    'Exciting opportunity for aspiring data scientists! Work on real-world data problems, build ML models, and gain hands-on experience with big data technologies.',
    '["Analyze large datasets", "Build predictive models", "Create data visualizations", "Present findings to stakeholders", "Automate data pipelines"]',
    '["Pursuing degree in Statistics/Math/CS", "Knowledge of Python and SQL", "Understanding of ML algorithms", "Strong analytical skills"]',
    '["Python", "Pandas", "NumPy", "Scikit-learn", "TensorFlow", "SQL", "Tableau"]',
    '["B.Tech/M.Tech in relevant field", "B.Sc/M.Sc in Statistics/Mathematics"]',
    '0 years',
    20000,
    35000,
    'monthly',
    'INR',
    'Remote',
    'remote',
    NULL,
    NULL,
    'India',
    'Data Analytics',
    '["Undergraduate", "Graduate", "Post Graduate"]',
    '["Data Science", "Statistics", "Mathematics", "Computer Science"]',
    '["Remote work", "Flexible timing", "Certificate", "Full-time opportunity"]',
    '["Learning stipend", "Mentorship", "Project based work"]',
    'active',
    false,
    '00000000-0000-0000-0000-000000000001',
    'System Admin',
    CURRENT_TIMESTAMP
),
(
    'Marketing Manager',
    'BrandBoost Agency',
    'full-time',
    'Marketing',
    'Lead our marketing initiatives and drive brand growth. We need a creative marketer who can develop strategies, manage campaigns, and analyze market trends.',
    '["Develop marketing strategies", "Manage digital campaigns", "Analyze campaign performance", "Lead marketing team", "Coordinate with sales team"]',
    '["5+ years in marketing", "Experience with digital marketing", "Strong leadership skills", "Data-driven approach"]',
    '["Digital Marketing", "SEO/SEM", "Social Media", "Analytics", "Content Strategy", "Brand Management"]',
    '["MBA in Marketing", "Graduate with relevant experience"]',
    '5-8 years',
    1500000,
    2500000,
    'yearly',
    'INR',
    'Delhi NCR',
    'hybrid',
    'Gurgaon',
    'Haryana',
    'India',
    'Marketing & Advertising',
    '["Post Graduate", "MBA"]',
    '["Marketing", "Business Administration", "Mass Communication"]',
    '["Health insurance", "Performance bonus", "Car allowance", "Stock options"]',
    '["Flexible hours", "International exposure", "Leadership training"]',
    'active',
    false,
    '00000000-0000-0000-0000-000000000001',
    'System Admin',
    CURRENT_TIMESTAMP
);

-- Add trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_jobs_updated_at ON jobs;
CREATE TRIGGER update_jobs_updated_at
    BEFORE UPDATE ON jobs
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_applications_updated_at ON job_applications;
CREATE TRIGGER update_applications_updated_at
    BEFORE UPDATE ON job_applications
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Grant permissions if needed
-- GRANT ALL PRIVILEGES ON TABLE jobs TO your_app_user;
-- GRANT ALL PRIVILEGES ON TABLE job_applications TO your_app_user;

SELECT 'Jobs and internships migration completed successfully!' as status;
