-- Create CareerPilot Database
CREATE DATABASE careerpilot;

-- Connect to the database
\c careerpilot;

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  "fullName" VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  "phoneNumber" VARCHAR(20),
  "dateOfBirth" DATE,
  "educationLevel" VARCHAR(100),
  role VARCHAR(50) DEFAULT 'student',
  password VARCHAR(255) NOT NULL,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index on email for faster lookups
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Display success message
SELECT 'Database and tables created successfully!' AS status;
