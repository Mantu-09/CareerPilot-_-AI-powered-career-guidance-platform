-- Admin Dashboard Database Migration
-- Run this script to add Employee and AuditLog tables

-- Create Employees table
CREATE TABLE IF NOT EXISTS "employees" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL REFERENCES "Users"("id") ON DELETE CASCADE,
    "employeeId" VARCHAR(50) UNIQUE NOT NULL,
    "firstName" VARCHAR(100) NOT NULL,
    "lastName" VARCHAR(100) NOT NULL,
    "email" VARCHAR(255) UNIQUE NOT NULL,
    "phone" VARCHAR(50),
    "role" VARCHAR(50) NOT NULL DEFAULT 'support',
    "department" VARCHAR(100) NOT NULL,
    "position" VARCHAR(100) NOT NULL,
    "hireDate" DATE NOT NULL DEFAULT CURRENT_DATE,
    "terminationDate" DATE,
    "salary" DECIMAL(12, 2),
    "status" VARCHAR(20) NOT NULL DEFAULT 'active',
    "reportingTo" UUID,
    "permissions" JSONB DEFAULT '[]',
    "notes" TEXT,
    "createdBy" UUID REFERENCES "Users"("id"),
    "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "employees_status_check" CHECK ("status" IN ('active', 'inactive', 'terminated')),
    CONSTRAINT "employees_role_check" CHECK ("role" IN ('super_admin', 'platform_admin', 'developer', 'support', 'content_manager', 'moderator'))
);

-- Create AuditLogs table
CREATE TABLE IF NOT EXISTS "audit_logs" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" UUID REFERENCES "Users"("id") ON DELETE SET NULL,
    "userEmail" VARCHAR(255) NOT NULL,
    "action" VARCHAR(100) NOT NULL,
    "resource" VARCHAR(100) NOT NULL,
    "resourceId" VARCHAR(255),
    "description" TEXT NOT NULL,
    "previousValue" JSONB,
    "newValue" JSONB,
    "ipAddress" VARCHAR(100),
    "userAgent" TEXT,
    "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS "idx_employees_user_id" ON "employees"("userId");
CREATE INDEX IF NOT EXISTS "idx_employees_status" ON "employees"("status");
CREATE INDEX IF NOT EXISTS "idx_employees_department" ON "employees"("department");
CREATE INDEX IF NOT EXISTS "idx_employees_role" ON "employees"("role");
CREATE INDEX IF NOT EXISTS "idx_audit_logs_user_id" ON "audit_logs"("userId");
CREATE INDEX IF NOT EXISTS "idx_audit_logs_action" ON "audit_logs"("action");
CREATE INDEX IF NOT EXISTS "idx_audit_logs_resource" ON "audit_logs"("resource");
CREATE INDEX IF NOT EXISTS "idx_audit_logs_created_at" ON "audit_logs"("createdAt");

-- Add new columns to Users table for admin roles
ALTER TABLE "Users" 
ADD COLUMN IF NOT EXISTS "role" VARCHAR(50) DEFAULT 'student',
ADD COLUMN IF NOT EXISTS "lastLoginAt" TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS "loginCount" INTEGER DEFAULT 0;

-- Update existing role check constraint (drop if exists first)
ALTER TABLE "Users" DROP CONSTRAINT IF EXISTS "users_role_check";
ALTER TABLE "Users" ADD CONSTRAINT "users_role_check" 
CHECK ("role" IN ('student', 'teacher', 'parent', 'counselor', 'super_admin', 'platform_admin', 'developer', 'support', 'content_manager', 'moderator'));

-- Function to generate employee ID
CREATE OR REPLACE FUNCTION generate_employee_id() RETURNS TRIGGER AS $$
DECLARE
    next_id INTEGER;
BEGIN
    SELECT COALESCE(MAX(CAST(SUBSTRING("employeeId" FROM 4) AS INTEGER)), 0) + 1 
    INTO next_id 
    FROM "employees";
    
    NEW."employeeId" := 'EMP' || LPAD(next_id::TEXT, 5, '0');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate employee ID
DROP TRIGGER IF EXISTS "trigger_generate_employee_id" ON "employees";
CREATE TRIGGER "trigger_generate_employee_id"
BEFORE INSERT ON "employees"
FOR EACH ROW
WHEN (NEW."employeeId" IS NULL)
EXECUTE FUNCTION generate_employee_id();

-- Create a super_admin user (platform owner)
-- Password: admin@123 (bcrypt hash)
DO $$
DECLARE
    admin_user_id UUID;
BEGIN
    -- Check if super admin already exists
    IF NOT EXISTS (SELECT 1 FROM "Users" WHERE "email" = 'admin@careerpilot.com') THEN
        -- Create the admin user
        INSERT INTO "Users" ("id", "email", "password", "firstName", "lastName", "role", "status", "emailVerified", "createdAt", "updatedAt")
        VALUES (
            gen_random_uuid(),
            'admin@careerpilot.com',
            '$2a$10$x72hw04o/VZG5aGeP9ZI0OC9v/ndZCWQ92JXAUUd.m9.07qcwQFwS',
            'Super',
            'Admin',
            'super_admin',
            'active',
            true,
            CURRENT_TIMESTAMP,
            CURRENT_TIMESTAMP
        )
        RETURNING "id" INTO admin_user_id;
        
        -- Create employee record for super admin
        INSERT INTO "employees" ("userId", "firstName", "lastName", "email", "role", "department", "position", "status")
        VALUES (
            admin_user_id,
            'Super',
            'Admin',
            'admin@careerpilot.com',
            'super_admin',
            'Executive',
            'Platform Owner',
            'active'
        );
        
        RAISE NOTICE 'Super admin user created: admin@careerpilot.com';
    ELSE
        RAISE NOTICE 'Super admin user already exists';
    END IF;
END $$;

-- Log the migration
INSERT INTO "audit_logs" ("userId", "userEmail", "action", "resource", "description")
VALUES (
    NULL,
    'system',
    'system_migration',
    'database',
    'Admin dashboard tables and super_admin user created'
);

-- Success message
SELECT 'Migration completed successfully!' AS status;
