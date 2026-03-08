-- PG Owner Applications Migration
-- This table stores PG owner verification applications

CREATE TABLE IF NOT EXISTS pg_owner_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_number VARCHAR(20) UNIQUE NOT NULL,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Owner Personal Info
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    owner_aadhar VARCHAR(12),
    owner_pan VARCHAR(10),
    experience INTEGER DEFAULT 0,
    
    -- PG Details
    pg_name VARCHAR(255) NOT NULL,
    pg_type VARCHAR(20) NOT NULL DEFAULT 'boys', -- boys, girls, co-ed
    property_type VARCHAR(50) NOT NULL DEFAULT 'apartment', -- apartment, independent_house, villa, hostel
    
    -- Address
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    landmark VARCHAR(255),
    
    -- Property Details
    total_rooms INTEGER NOT NULL DEFAULT 0,
    available_rooms INTEGER NOT NULL DEFAULT 0,
    amenities TEXT[] DEFAULT '{}',
    food_included BOOLEAN DEFAULT false,
    meal_types TEXT[] DEFAULT '{}',
    room_types TEXT[] DEFAULT '{}',
    price_range_min DECIMAL(10, 2) DEFAULT 0,
    price_range_max DECIMAL(10, 2) DEFAULT 0,
    
    -- Additional Info
    bio TEXT,
    rules TEXT[] DEFAULT '{}',
    nearby_places TEXT[] DEFAULT '{}',
    
    -- Documents (stored as JSON)
    documents JSONB DEFAULT '{}',
    
    -- Application Status
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    review_notes TEXT,
    reviewed_by UUID REFERENCES users(id),
    reviewed_at TIMESTAMPTZ,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_pg_owner_applications_user_id ON pg_owner_applications(user_id);
CREATE INDEX IF NOT EXISTS idx_pg_owner_applications_status ON pg_owner_applications(status);
CREATE INDEX IF NOT EXISTS idx_pg_owner_applications_city ON pg_owner_applications(city);
CREATE INDEX IF NOT EXISTS idx_pg_owner_applications_state ON pg_owner_applications(state);
CREATE INDEX IF NOT EXISTS idx_pg_owner_applications_pg_type ON pg_owner_applications(pg_type);
CREATE INDEX IF NOT EXISTS idx_pg_owner_applications_created_at ON pg_owner_applications(created_at);

-- Add pg_owner_verified column to users table if not exists
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'users' AND column_name = 'pg_owner_verified') THEN
        ALTER TABLE users ADD COLUMN pg_owner_verified BOOLEAN DEFAULT false;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'users' AND column_name = 'teacher_verified') THEN
        ALTER TABLE users ADD COLUMN teacher_verified BOOLEAN DEFAULT false;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'users' AND column_name = 'counselor_verified') THEN
        ALTER TABLE users ADD COLUMN counselor_verified BOOLEAN DEFAULT false;
    END IF;
END $$;

-- Migration: Replace total_beds with total_rooms and available_rooms
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'pg_owner_applications' AND column_name = 'total_rooms') THEN
        ALTER TABLE pg_owner_applications ADD COLUMN total_rooms INTEGER NOT NULL DEFAULT 0;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'pg_owner_applications' AND column_name = 'available_rooms') THEN
        ALTER TABLE pg_owner_applications ADD COLUMN available_rooms INTEGER NOT NULL DEFAULT 0;
    END IF;
END $$;

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_pg_owner_applications_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_pg_owner_applications_updated_at ON pg_owner_applications;
CREATE TRIGGER trigger_update_pg_owner_applications_updated_at
    BEFORE UPDATE ON pg_owner_applications
    FOR EACH ROW
    EXECUTE FUNCTION update_pg_owner_applications_updated_at();

-- Grant permissions (adjust as needed for your database user)
-- GRANT ALL PRIVILEGES ON TABLE pg_owner_applications TO your_db_user;

COMMENT ON TABLE pg_owner_applications IS 'Stores PG/Hostel owner verification applications for platform approval';
COMMENT ON COLUMN pg_owner_applications.application_number IS 'Unique application number with format PGO followed by date and sequence';
COMMENT ON COLUMN pg_owner_applications.pg_type IS 'Type of PG: boys, girls, or co-ed';
COMMENT ON COLUMN pg_owner_applications.property_type IS 'Type of property: apartment, independent_house, villa, or hostel';
COMMENT ON COLUMN pg_owner_applications.status IS 'Application status: pending, under_review, approved, or rejected';
