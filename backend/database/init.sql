-- ============================================
-- CareerPilot PostgreSQL Database Setup Script
-- ============================================
-- Run this script to create the database and user
-- Execute as PostgreSQL superuser (postgres)

-- Create database
CREATE DATABASE carrierpilot
    WITH 
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'en_US.UTF-8'
    LC_CTYPE = 'en_US.UTF-8'
    TABLESPACE = pg_default
    CONNECTION LIMIT = -1;

-- Connect to the database
\c carrierpilot

-- Create application user (optional - for security)
CREATE USER carrierpilot_user WITH PASSWORD 'your_secure_password';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE carrierpilot TO carrierpilot_user;
GRANT ALL ON SCHEMA public TO carrierpilot_user;

-- Create ENUM types used across tables
CREATE TYPE user_role AS ENUM ('student', 'parent', 'teacher', 'counselor', 'admin');
CREATE TYPE user_status AS ENUM ('active', 'inactive', 'suspended', 'pending');
CREATE TYPE gender_type AS ENUM ('male', 'female', 'other');
CREATE TYPE teacher_type AS ENUM ('teacher', 'counselor');
CREATE TYPE teaching_mode AS ENUM ('online', 'offline', 'both');
CREATE TYPE college_type AS ENUM ('government', 'private', 'deemed', 'autonomous');
CREATE TYPE college_category AS ENUM ('engineering', 'medical', 'law', 'management', 'arts', 'science', 'commerce', 'pharmacy', 'architecture', 'design', 'other');
CREATE TYPE booking_status AS ENUM ('pending', 'confirmed', 'completed', 'cancelled', 'no_show');
CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'refunded', 'failed');
CREATE TYPE task_priority AS ENUM ('low', 'medium', 'high', 'urgent');
CREATE TYPE task_status AS ENUM ('pending', 'in_progress', 'completed', 'skipped');
CREATE TYPE contact_category AS ENUM ('general', 'technical', 'feedback', 'partnership', 'complaint', 'other');
CREATE TYPE contact_status AS ENUM ('new', 'in_progress', 'resolved', 'closed');
CREATE TYPE ticket_category AS ENUM ('account', 'payment', 'technical', 'content', 'feature_request', 'bug', 'other');
CREATE TYPE ticket_status AS ENUM ('open', 'in_progress', 'pending_user', 'resolved', 'closed');
CREATE TYPE sender_type AS ENUM ('user', 'support', 'system');

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- Create indexes for performance
-- ============================================

-- Note: Sequelize will create tables automatically
-- These are additional performance indexes

-- After tables are created by Sequelize, run:
-- CREATE INDEX idx_users_email ON users(email);
-- CREATE INDEX idx_users_role ON users(role);
-- CREATE INDEX idx_teachers_city ON teachers(city);
-- CREATE INDEX idx_teachers_type ON teachers(type);
-- CREATE INDEX idx_colleges_category ON colleges(category);
-- CREATE INDEX idx_colleges_state ON colleges(state);
-- CREATE INDEX idx_study_goals_user ON study_goals(user_id);
-- CREATE INDEX idx_tasks_goal ON tasks(goal_id);
-- CREATE INDEX idx_contact_status ON contact_submissions(status);

COMMENT ON DATABASE carrierpilot IS 'CareerPilot - Career Guidance Platform Database';
