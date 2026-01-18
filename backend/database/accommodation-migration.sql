-- ============================================
-- CareerPilot - Accommodation/PG Finder Module
-- Database Migration Script
-- ============================================
-- Run this script after the main init.sql
-- Execute as PostgreSQL superuser (postgres)

\c carrierpilot

-- ============================================
-- ENUM Types for Accommodation Module
-- ============================================

-- Property Types
DO $$ BEGIN
    CREATE TYPE property_type AS ENUM ('pg', 'hostel', 'flat', 'room', 'shared_room', 'apartment');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Gender Preference
DO $$ BEGIN
    CREATE TYPE gender_preference AS ENUM ('male', 'female', 'coed');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Occupancy Types
DO $$ BEGIN
    CREATE TYPE occupancy_type AS ENUM ('single', 'sharing_2', 'sharing_3', 'sharing_4', 'dormitory');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Property Status
DO $$ BEGIN
    CREATE TYPE property_status AS ENUM ('active', 'inactive', 'under_review', 'suspended', 'draft');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Owner Verification Status
DO $$ BEGIN
    CREATE TYPE verification_status AS ENUM ('pending', 'verified', 'rejected', 'expired');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Booking Status
DO $$ BEGIN
    CREATE TYPE accommodation_booking_status AS ENUM ('pending', 'confirmed', 'active', 'completed', 'cancelled', 'rejected');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Inquiry Types
DO $$ BEGIN
    CREATE TYPE inquiry_type AS ENUM ('visit_request', 'booking', 'information', 'callback');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Inquiry Status
DO $$ BEGIN
    CREATE TYPE inquiry_status AS ENUM ('pending', 'responded', 'scheduled', 'completed', 'cancelled');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Image Types
DO $$ BEGIN
    CREATE TYPE property_image_type AS ENUM ('exterior', 'room', 'bathroom', 'kitchen', 'common_area', 'entrance', 'terrace', 'other');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Amenity Categories
DO $$ BEGIN
    CREATE TYPE amenity_category AS ENUM ('basic', 'comfort', 'security', 'food', 'study', 'entertainment', 'parking', 'other');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Food Types
DO $$ BEGIN
    CREATE TYPE food_type AS ENUM ('veg', 'non_veg', 'both', 'jain');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- ============================================
-- Property Owners Table
-- ============================================
CREATE TABLE IF NOT EXISTS property_owners (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    owner_name VARCHAR(100) NOT NULL,
    owner_type VARCHAR(50) DEFAULT 'individual', -- individual, company, agent
    company_name VARCHAR(200),
    phone VARCHAR(15) NOT NULL,
    alternate_phone VARCHAR(15),
    email VARCHAR(100) NOT NULL,
    whatsapp_number VARCHAR(15),
    
    -- Address
    address_line1 VARCHAR(255),
    address_line2 VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(100),
    pincode VARCHAR(10),
    
    -- Verification
    aadhar_number VARCHAR(12),
    pan_number VARCHAR(10),
    gst_number VARCHAR(20),
    is_verified BOOLEAN DEFAULT FALSE,
    verification_status verification_status DEFAULT 'pending',
    verified_at TIMESTAMP,
    verification_notes TEXT,
    
    -- Stats
    rating DECIMAL(2,1) DEFAULT 0,
    total_reviews INTEGER DEFAULT 0,
    total_properties INTEGER DEFAULT 0,
    response_rate INTEGER DEFAULT 0, -- Percentage
    response_time_hours INTEGER DEFAULT 24,
    
    -- Profile
    profile_image VARCHAR(500),
    bio TEXT,
    languages VARCHAR(255), -- JSON array of languages spoken
    
    -- Subscription
    subscription_plan VARCHAR(50) DEFAULT 'free', -- free, premium, business
    subscription_expires_at TIMESTAMP,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    last_active_at TIMESTAMP DEFAULT NOW(),
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- Properties/PGs Table
-- ============================================
CREATE TABLE IF NOT EXISTS properties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id UUID NOT NULL REFERENCES property_owners(id) ON DELETE CASCADE,
    
    -- Basic Info
    property_name VARCHAR(200) NOT NULL,
    property_slug VARCHAR(250) UNIQUE,
    property_type property_type NOT NULL DEFAULT 'pg',
    gender_preference gender_preference NOT NULL DEFAULT 'coed',
    description TEXT,
    highlights TEXT, -- JSON array of key highlights
    
    -- Location Details
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    landmark VARCHAR(200),
    locality VARCHAR(100),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    country VARCHAR(100) DEFAULT 'India',
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    google_maps_link VARCHAR(500),
    
    -- Nearby Places (JSON)
    nearby_colleges TEXT, -- JSON: [{college_id, name, distance_km}]
    nearby_metro VARCHAR(200),
    metro_distance_km DECIMAL(5,2),
    nearby_bus_stand VARCHAR(200),
    bus_distance_km DECIMAL(5,2),
    nearby_railway VARCHAR(200),
    railway_distance_km DECIMAL(5,2),
    nearby_market VARCHAR(200),
    nearby_hospital VARCHAR(200),
    
    -- Pricing
    min_rent DECIMAL(10,2) NOT NULL,
    max_rent DECIMAL(10,2) NOT NULL,
    security_deposit DECIMAL(10,2) DEFAULT 0,
    security_deposit_months INTEGER DEFAULT 2,
    maintenance_charges DECIMAL(10,2) DEFAULT 0,
    electricity_charges VARCHAR(50) DEFAULT 'extra', -- included, extra, fixed
    water_charges VARCHAR(50) DEFAULT 'included',
    notice_period_days INTEGER DEFAULT 30,
    lock_in_period_months INTEGER DEFAULT 0,
    
    -- Capacity
    total_rooms INTEGER DEFAULT 1,
    available_rooms INTEGER DEFAULT 1,
    total_beds INTEGER DEFAULT 1,
    available_beds INTEGER DEFAULT 1,
    total_floors INTEGER DEFAULT 1,
    
    -- Timings
    gate_closing_time TIME,
    visitor_allowed BOOLEAN DEFAULT TRUE,
    visitor_timing VARCHAR(100),
    opposite_gender_allowed BOOLEAN DEFAULT FALSE,
    
    -- Food Options
    food_available BOOLEAN DEFAULT FALSE,
    food_type food_type DEFAULT 'veg',
    meals_provided TEXT, -- JSON: {breakfast: true, lunch: false, dinner: true}
    food_charges DECIMAL(10,2) DEFAULT 0,
    food_optional BOOLEAN DEFAULT TRUE,
    
    -- Status & Visibility
    status property_status DEFAULT 'draft',
    is_featured BOOLEAN DEFAULT FALSE,
    is_verified BOOLEAN DEFAULT FALSE,
    verified_at TIMESTAMP,
    
    -- Analytics
    views_count INTEGER DEFAULT 0,
    inquiries_count INTEGER DEFAULT 0,
    bookings_count INTEGER DEFAULT 0,
    wishlist_count INTEGER DEFAULT 0,
    
    -- SEO
    meta_title VARCHAR(200),
    meta_description VARCHAR(500),
    
    -- Timestamps
    available_from DATE DEFAULT CURRENT_DATE,
    listed_at TIMESTAMP,
    last_updated_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- Rooms Table (Individual Room Details)
-- ============================================
CREATE TABLE IF NOT EXISTS property_rooms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    
    room_number VARCHAR(20),
    room_name VARCHAR(100),
    floor_number INTEGER DEFAULT 0,
    room_type occupancy_type NOT NULL DEFAULT 'single',
    
    -- Capacity
    total_beds INTEGER DEFAULT 1,
    available_beds INTEGER DEFAULT 1,
    
    -- Size
    room_size_sqft INTEGER,
    
    -- Pricing
    rent_per_bed DECIMAL(10,2) NOT NULL,
    rent_per_room DECIMAL(10,2),
    
    -- Features
    is_attached_bathroom BOOLEAN DEFAULT FALSE,
    is_balcony BOOLEAN DEFAULT FALSE,
    is_ac BOOLEAN DEFAULT FALSE,
    is_furnished BOOLEAN DEFAULT TRUE,
    furnishing_details TEXT, -- JSON array
    
    -- Availability
    is_available BOOLEAN DEFAULT TRUE,
    available_from DATE DEFAULT CURRENT_DATE,
    
    -- Images
    images TEXT, -- JSON array of image URLs
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- Amenities Master Table
-- ============================================
CREATE TABLE IF NOT EXISTS amenities (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    icon VARCHAR(50),
    category amenity_category NOT NULL DEFAULT 'basic',
    description VARCHAR(255),
    is_popular BOOLEAN DEFAULT FALSE,
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Insert Default Amenities
INSERT INTO amenities (name, display_name, icon, category, is_popular, display_order) VALUES
-- Basic Amenities
('wifi', 'WiFi/Internet', 'wifi', 'basic', true, 1),
('power_backup', 'Power Backup', 'zap', 'basic', true, 2),
('water_supply', '24x7 Water Supply', 'droplet', 'basic', true, 3),
('geyser', 'Geyser/Hot Water', 'thermometer', 'basic', true, 4),
('washing_machine', 'Washing Machine', 'shirt', 'basic', false, 5),
('fridge', 'Refrigerator', 'box', 'basic', false, 6),
('tv', 'TV', 'tv', 'basic', false, 7),
('microwave', 'Microwave', 'box', 'basic', false, 8),
('iron', 'Iron', 'box', 'basic', false, 9),

-- Comfort Amenities
('ac', 'Air Conditioning', 'snowflake', 'comfort', true, 10),
('cooler', 'Air Cooler', 'wind', 'comfort', false, 11),
('fan', 'Ceiling Fan', 'fan', 'comfort', true, 12),
('attached_bathroom', 'Attached Bathroom', 'bath', 'comfort', true, 13),
('attached_balcony', 'Attached Balcony', 'square', 'comfort', false, 14),
('furnished', 'Fully Furnished', 'sofa', 'comfort', true, 15),
('wardrobe', 'Wardrobe', 'archive', 'comfort', true, 16),
('study_table', 'Study Table', 'square', 'comfort', true, 17),
('bed', 'Bed with Mattress', 'bed-double', 'comfort', true, 18),

-- Security Amenities
('cctv', 'CCTV Surveillance', 'camera', 'security', true, 19),
('security_guard', 'Security Guard', 'shield', 'security', true, 20),
('biometric_entry', 'Biometric Entry', 'fingerprint', 'security', false, 21),
('fire_safety', 'Fire Safety', 'flame', 'security', false, 22),
('first_aid', 'First Aid Kit', 'cross', 'security', false, 23),

-- Food Amenities
('breakfast', 'Breakfast Included', 'coffee', 'food', false, 24),
('lunch', 'Lunch Included', 'utensils', 'food', false, 25),
('dinner', 'Dinner Included', 'utensils', 'food', false, 26),
('kitchen_access', 'Kitchen Access', 'chef-hat', 'food', true, 27),
('mess_facility', 'Mess Facility', 'utensils', 'food', true, 28),
('ro_water', 'RO Drinking Water', 'droplet', 'food', true, 29),

-- Study Amenities
('study_room', 'Study Room', 'book', 'study', true, 30),
('reading_area', 'Reading Area', 'book-open', 'study', false, 31),
('library', 'Library', 'library', 'study', false, 32),
('quiet_hours', 'Quiet Hours Policy', 'volume-x', 'study', false, 33),

-- Entertainment
('gym', 'Gym', 'dumbbell', 'entertainment', false, 34),
('indoor_games', 'Indoor Games', 'gamepad-2', 'entertainment', false, 35),
('common_room', 'Common Room', 'users', 'entertainment', true, 36),
('rooftop_access', 'Rooftop Access', 'sun', 'entertainment', false, 37),
('garden', 'Garden Area', 'trees', 'entertainment', false, 38),

-- Parking
('two_wheeler_parking', 'Two Wheeler Parking', 'bike', 'parking', true, 39),
('four_wheeler_parking', 'Car Parking', 'car', 'parking', false, 40),
('covered_parking', 'Covered Parking', 'warehouse', 'parking', false, 41),

-- Other
('laundry_service', 'Laundry Service', 'shirt', 'other', false, 42),
('housekeeping', 'Housekeeping', 'sparkles', 'other', true, 43),
('lift', 'Lift/Elevator', 'arrow-up', 'other', false, 44),
('wheelchair_access', 'Wheelchair Accessible', 'accessibility', 'other', false, 45),
('pet_friendly', 'Pet Friendly', 'dog', 'other', false, 46)
ON CONFLICT (name) DO NOTHING;

-- ============================================
-- Property Amenities Mapping Table
-- ============================================
CREATE TABLE IF NOT EXISTS property_amenities (
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    amenity_id INTEGER NOT NULL REFERENCES amenities(id) ON DELETE CASCADE,
    additional_info VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (property_id, amenity_id)
);

-- ============================================
-- Property Images Table
-- ============================================
CREATE TABLE IF NOT EXISTS property_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    image_url VARCHAR(500) NOT NULL,
    thumbnail_url VARCHAR(500),
    image_type property_image_type DEFAULT 'room',
    caption VARCHAR(255),
    is_primary BOOLEAN DEFAULT FALSE,
    display_order INTEGER DEFAULT 0,
    file_size INTEGER, -- in KB
    dimensions VARCHAR(20), -- e.g., "1920x1080"
    uploaded_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- Property Rules Table
-- ============================================
CREATE TABLE IF NOT EXISTS property_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    rule_category VARCHAR(50) NOT NULL, -- timing, visitors, noise, smoking, alcohol, pets, etc.
    rule_title VARCHAR(100) NOT NULL,
    rule_description TEXT,
    is_strict BOOLEAN DEFAULT FALSE,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- Property Inquiries Table
-- ============================================
CREATE TABLE IF NOT EXISTS property_inquiries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    student_id UUID REFERENCES users(id) ON DELETE SET NULL,
    
    -- Guest User Info (if not logged in)
    guest_name VARCHAR(100),
    guest_email VARCHAR(100),
    guest_phone VARCHAR(15),
    
    inquiry_type inquiry_type NOT NULL DEFAULT 'information',
    
    -- Visit Details
    preferred_visit_date DATE,
    preferred_time_slot VARCHAR(50),
    
    -- Message
    message TEXT NOT NULL,
    
    -- Response
    status inquiry_status DEFAULT 'pending',
    owner_response TEXT,
    responded_at TIMESTAMP,
    scheduled_visit_datetime TIMESTAMP,
    
    -- Source Tracking
    source VARCHAR(50) DEFAULT 'website', -- website, mobile, referral
    utm_source VARCHAR(100),
    
    -- Follow-up
    follow_up_required BOOLEAN DEFAULT FALSE,
    follow_up_date DATE,
    follow_up_notes TEXT,
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- Bookings Table
-- ============================================
CREATE TABLE IF NOT EXISTS accommodation_bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_number VARCHAR(20) UNIQUE NOT NULL,
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    room_id UUID REFERENCES property_rooms(id) ON DELETE SET NULL,
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Booking Details
    check_in_date DATE NOT NULL,
    check_out_date DATE,
    occupancy_type occupancy_type,
    
    -- Pricing
    monthly_rent DECIMAL(10,2) NOT NULL,
    security_deposit DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(10,2),
    
    -- Payment
    payment_status payment_status DEFAULT 'pending',
    payment_method VARCHAR(50),
    payment_reference VARCHAR(100),
    paid_amount DECIMAL(10,2) DEFAULT 0,
    
    -- Status
    booking_status accommodation_booking_status DEFAULT 'pending',
    confirmation_code VARCHAR(20),
    
    -- Cancellation
    cancelled_at TIMESTAMP,
    cancellation_reason TEXT,
    refund_amount DECIMAL(10,2),
    refund_status VARCHAR(50),
    
    -- Agreement
    agreement_signed BOOLEAN DEFAULT FALSE,
    agreement_signed_at TIMESTAMP,
    agreement_document_url VARCHAR(500),
    
    -- Notes
    student_notes TEXT,
    owner_notes TEXT,
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- Property Reviews Table
-- ============================================
CREATE TABLE IF NOT EXISTS property_reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    booking_id UUID REFERENCES accommodation_bookings(id) ON DELETE SET NULL,
    
    -- Ratings (1-5)
    overall_rating INTEGER NOT NULL CHECK (overall_rating BETWEEN 1 AND 5),
    cleanliness_rating INTEGER CHECK (cleanliness_rating BETWEEN 1 AND 5),
    food_rating INTEGER CHECK (food_rating BETWEEN 1 AND 5),
    location_rating INTEGER CHECK (location_rating BETWEEN 1 AND 5),
    value_rating INTEGER CHECK (value_rating BETWEEN 1 AND 5),
    safety_rating INTEGER CHECK (safety_rating BETWEEN 1 AND 5),
    amenities_rating INTEGER CHECK (amenities_rating BETWEEN 1 AND 5),
    owner_rating INTEGER CHECK (owner_rating BETWEEN 1 AND 5),
    
    -- Review Content
    review_title VARCHAR(200),
    review_text TEXT,
    pros TEXT,
    cons TEXT,
    
    -- Review Images
    images TEXT, -- JSON array of image URLs
    
    -- Verification
    is_verified_stay BOOLEAN DEFAULT FALSE,
    stay_duration_months INTEGER,
    stayed_from DATE,
    stayed_until DATE,
    
    -- Engagement
    helpful_count INTEGER DEFAULT 0,
    not_helpful_count INTEGER DEFAULT 0,
    
    -- Owner Response
    owner_response TEXT,
    owner_responded_at TIMESTAMP,
    
    -- Moderation
    is_approved BOOLEAN DEFAULT TRUE,
    is_flagged BOOLEAN DEFAULT FALSE,
    flag_reason VARCHAR(255),
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- Saved/Wishlist Properties Table
-- ============================================
CREATE TABLE IF NOT EXISTS saved_properties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    notes TEXT,
    saved_at TIMESTAMP DEFAULT NOW(),
    UNIQUE (student_id, property_id)
);

-- ============================================
-- Search History Table (for Analytics & Recommendations)
-- ============================================
CREATE TABLE IF NOT EXISTS accommodation_search_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    session_id VARCHAR(100),
    
    -- Search Parameters
    search_city VARCHAR(100),
    search_state VARCHAR(100),
    search_locality VARCHAR(100),
    search_college_id UUID,
    search_college_name VARCHAR(200),
    search_keyword VARCHAR(255),
    
    -- Filters Applied
    filters_applied TEXT, -- JSON
    price_range_min DECIMAL(10,2),
    price_range_max DECIMAL(10,2),
    property_types TEXT, -- JSON array
    gender_filter VARCHAR(20),
    amenities_filter TEXT, -- JSON array
    
    -- Results
    results_count INTEGER,
    
    -- User Action
    clicked_property_ids TEXT, -- JSON array
    time_spent_seconds INTEGER,
    
    -- Device Info
    device_type VARCHAR(50),
    user_agent TEXT,
    ip_address VARCHAR(50),
    
    searched_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- Property Views Table (Analytics)
-- ============================================
CREATE TABLE IF NOT EXISTS property_views (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    session_id VARCHAR(100),
    
    -- View Details
    view_duration_seconds INTEGER,
    scroll_depth_percent INTEGER,
    sections_viewed TEXT, -- JSON array
    
    -- Source
    referrer_url VARCHAR(500),
    source VARCHAR(50), -- search, direct, recommendation, ad
    
    -- Device
    device_type VARCHAR(50),
    browser VARCHAR(50),
    ip_address VARCHAR(50),
    
    viewed_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- Indexes for Performance
-- ============================================

-- Property Owners
CREATE INDEX IF NOT EXISTS idx_property_owners_user ON property_owners(user_id);
CREATE INDEX IF NOT EXISTS idx_property_owners_city ON property_owners(city);
CREATE INDEX IF NOT EXISTS idx_property_owners_verification ON property_owners(verification_status);

-- Properties
CREATE INDEX IF NOT EXISTS idx_properties_owner ON properties(owner_id);
CREATE INDEX IF NOT EXISTS idx_properties_city ON properties(city);
CREATE INDEX IF NOT EXISTS idx_properties_state ON properties(state);
CREATE INDEX IF NOT EXISTS idx_properties_locality ON properties(locality);
CREATE INDEX IF NOT EXISTS idx_properties_pincode ON properties(pincode);
CREATE INDEX IF NOT EXISTS idx_properties_type ON properties(property_type);
CREATE INDEX IF NOT EXISTS idx_properties_gender ON properties(gender_preference);
CREATE INDEX IF NOT EXISTS idx_properties_status ON properties(status);
CREATE INDEX IF NOT EXISTS idx_properties_rent ON properties(min_rent, max_rent);
CREATE INDEX IF NOT EXISTS idx_properties_location ON properties(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_properties_featured ON properties(is_featured) WHERE is_featured = TRUE;
CREATE INDEX IF NOT EXISTS idx_properties_slug ON properties(property_slug);

-- Property Rooms
CREATE INDEX IF NOT EXISTS idx_rooms_property ON property_rooms(property_id);
CREATE INDEX IF NOT EXISTS idx_rooms_available ON property_rooms(is_available) WHERE is_available = TRUE;
CREATE INDEX IF NOT EXISTS idx_rooms_rent ON property_rooms(rent_per_bed);

-- Property Amenities
CREATE INDEX IF NOT EXISTS idx_property_amenities_property ON property_amenities(property_id);
CREATE INDEX IF NOT EXISTS idx_property_amenities_amenity ON property_amenities(amenity_id);

-- Property Images
CREATE INDEX IF NOT EXISTS idx_property_images_property ON property_images(property_id);
CREATE INDEX IF NOT EXISTS idx_property_images_primary ON property_images(property_id, is_primary) WHERE is_primary = TRUE;

-- Inquiries
CREATE INDEX IF NOT EXISTS idx_inquiries_property ON property_inquiries(property_id);
CREATE INDEX IF NOT EXISTS idx_inquiries_student ON property_inquiries(student_id);
CREATE INDEX IF NOT EXISTS idx_inquiries_status ON property_inquiries(status);

-- Bookings
CREATE INDEX IF NOT EXISTS idx_bookings_property ON accommodation_bookings(property_id);
CREATE INDEX IF NOT EXISTS idx_bookings_student ON accommodation_bookings(student_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON accommodation_bookings(booking_status);
CREATE INDEX IF NOT EXISTS idx_bookings_number ON accommodation_bookings(booking_number);

-- Reviews
CREATE INDEX IF NOT EXISTS idx_reviews_property ON property_reviews(property_id);
CREATE INDEX IF NOT EXISTS idx_reviews_student ON property_reviews(student_id);
CREATE INDEX IF NOT EXISTS idx_reviews_rating ON property_reviews(overall_rating);

-- Saved Properties
CREATE INDEX IF NOT EXISTS idx_saved_student ON saved_properties(student_id);
CREATE INDEX IF NOT EXISTS idx_saved_property ON saved_properties(property_id);

-- Search History
CREATE INDEX IF NOT EXISTS idx_search_user ON accommodation_search_history(user_id);
CREATE INDEX IF NOT EXISTS idx_search_city ON accommodation_search_history(search_city);
CREATE INDEX IF NOT EXISTS idx_search_date ON accommodation_search_history(searched_at);

-- Property Views
CREATE INDEX IF NOT EXISTS idx_views_property ON property_views(property_id);
CREATE INDEX IF NOT EXISTS idx_views_date ON property_views(viewed_at);

-- ============================================
-- Full Text Search Index
-- ============================================

-- Create GIN index for full text search on properties
CREATE INDEX IF NOT EXISTS idx_properties_search ON properties 
USING GIN (to_tsvector('english', 
    COALESCE(property_name, '') || ' ' || 
    COALESCE(description, '') || ' ' || 
    COALESCE(locality, '') || ' ' || 
    COALESCE(city, '') || ' ' ||
    COALESCE(landmark, '')
));

-- ============================================
-- Comments
-- ============================================

COMMENT ON TABLE property_owners IS 'PG/Hostel owners and property managers';
COMMENT ON TABLE properties IS 'PG, Hostels, Rooms, and Accommodation listings';
COMMENT ON TABLE property_rooms IS 'Individual room details within a property';
COMMENT ON TABLE amenities IS 'Master list of all available amenities';
COMMENT ON TABLE property_amenities IS 'Mapping of amenities to properties';
COMMENT ON TABLE property_images IS 'Property photos and images';
COMMENT ON TABLE property_rules IS 'House rules and policies for properties';
COMMENT ON TABLE property_inquiries IS 'Student inquiries and visit requests';
COMMENT ON TABLE accommodation_bookings IS 'Room bookings and reservations';
COMMENT ON TABLE property_reviews IS 'Student reviews and ratings';
COMMENT ON TABLE saved_properties IS 'Student wishlist/saved properties';
COMMENT ON TABLE accommodation_search_history IS 'Search analytics and history';
COMMENT ON TABLE property_views IS 'Property view analytics';

-- ============================================
-- Grant Permissions
-- ============================================

GRANT ALL ON ALL TABLES IN SCHEMA public TO carrierpilot_user;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO carrierpilot_user;

-- Done
SELECT 'Accommodation module migration completed successfully!' as status;
