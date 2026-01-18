-- ============================================
-- Admin Dashboard Comprehensive Migration
-- ============================================
-- This migration adds all necessary tables for:
-- - Support Tickets
-- - Booking Management
-- - Teacher Applications
-- - Financial Transactions & Payouts
-- - Content Management (Announcements, FAQs, Careers)
-- ============================================

-- ============================================
-- SUPPORT TICKETS SYSTEM
-- ============================================

CREATE TABLE IF NOT EXISTS "support_tickets" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "ticket_number" VARCHAR(20) UNIQUE NOT NULL,
    "user_id" UUID NOT NULL,
    "user_email" VARCHAR(255) NOT NULL,
    "user_name" VARCHAR(200) NOT NULL,
    "subject" VARCHAR(255) NOT NULL,
    "description" TEXT NOT NULL,
    "category" VARCHAR(50) NOT NULL CHECK ("category" IN ('technical', 'billing', 'general', 'feedback', 'bug', 'feature_request')),
    "priority" VARCHAR(20) NOT NULL DEFAULT 'medium' CHECK ("priority" IN ('low', 'medium', 'high', 'urgent')),
    "status" VARCHAR(50) NOT NULL DEFAULT 'open' CHECK ("status" IN ('open', 'in_progress', 'waiting_customer', 'resolved', 'closed')),
    "assignee_id" UUID,
    "assignee_name" VARCHAR(200),
    "tags" JSONB DEFAULT '[]',
    "resolved_at" TIMESTAMP WITH TIME ZONE,
    "closed_at" TIMESTAMP WITH TIME ZONE,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "ticket_messages" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "ticket_id" UUID NOT NULL REFERENCES "support_tickets"("id") ON DELETE CASCADE,
    "sender_id" UUID NOT NULL,
    "sender_name" VARCHAR(200) NOT NULL,
    "sender_type" VARCHAR(20) NOT NULL CHECK ("sender_type" IN ('user', 'support')),
    "content" TEXT NOT NULL,
    "attachments" JSONB DEFAULT '[]',
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "idx_support_tickets_status" ON "support_tickets"("status");
CREATE INDEX IF NOT EXISTS "idx_support_tickets_priority" ON "support_tickets"("priority");
CREATE INDEX IF NOT EXISTS "idx_support_tickets_assignee" ON "support_tickets"("assignee_id");
CREATE INDEX IF NOT EXISTS "idx_support_tickets_created_at" ON "support_tickets"("created_at");
CREATE INDEX IF NOT EXISTS "idx_ticket_messages_ticket_id" ON "ticket_messages"("ticket_id");

-- ============================================
-- BOOKING MANAGEMENT SYSTEM
-- ============================================

CREATE TABLE IF NOT EXISTS "bookings" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "booking_id" VARCHAR(20) UNIQUE NOT NULL,
    "student_id" UUID NOT NULL,
    "student_name" VARCHAR(200) NOT NULL,
    "student_email" VARCHAR(255) NOT NULL,
    "student_phone" VARCHAR(50) NOT NULL,
    "counselor_id" UUID NOT NULL,
    "counselor_name" VARCHAR(200) NOT NULL,
    "counselor_specialization" VARCHAR(200) NOT NULL,
    "session_type" VARCHAR(20) NOT NULL DEFAULT 'video' CHECK ("session_type" IN ('video', 'audio', 'in_person')),
    "scheduled_date" DATE NOT NULL,
    "scheduled_time" VARCHAR(10) NOT NULL,
    "duration" INTEGER NOT NULL DEFAULT 60,
    "amount" DECIMAL(12, 2) NOT NULL,
    "currency" VARCHAR(3) NOT NULL DEFAULT 'INR',
    "status" VARCHAR(50) NOT NULL DEFAULT 'upcoming' CHECK ("status" IN ('upcoming', 'completed', 'cancelled', 'no_show', 'rescheduled')),
    "notes" TEXT,
    "meeting_link" VARCHAR(500),
    "location" VARCHAR(500),
    "cancellation_reason" TEXT,
    "rescheduled_from" UUID,
    "completed_at" TIMESTAMP WITH TIME ZONE,
    "cancelled_at" TIMESTAMP WITH TIME ZONE,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "booking_feedbacks" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "booking_id" UUID UNIQUE NOT NULL REFERENCES "bookings"("id") ON DELETE CASCADE,
    "student_id" UUID NOT NULL,
    "counselor_id" UUID NOT NULL,
    "rating" INTEGER NOT NULL CHECK ("rating" >= 1 AND "rating" <= 5),
    "comment" TEXT,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "idx_bookings_status" ON "bookings"("status");
CREATE INDEX IF NOT EXISTS "idx_bookings_date" ON "bookings"("scheduled_date");
CREATE INDEX IF NOT EXISTS "idx_bookings_student" ON "bookings"("student_id");
CREATE INDEX IF NOT EXISTS "idx_bookings_counselor" ON "bookings"("counselor_id");
CREATE INDEX IF NOT EXISTS "idx_booking_feedbacks_booking" ON "booking_feedbacks"("booking_id");

-- ============================================
-- TEACHER APPLICATION SYSTEM
-- ============================================

CREATE TABLE IF NOT EXISTS "teacher_applications" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "application_number" VARCHAR(20) UNIQUE NOT NULL,
    "user_id" UUID,
    "name" VARCHAR(200) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(50) NOT NULL,
    "avatar" VARCHAR(500),
    "specializations" JSONB NOT NULL DEFAULT '[]',
    "experience" INTEGER NOT NULL,
    "education" VARCHAR(200) NOT NULL,
    "institution" VARCHAR(200) NOT NULL,
    "city" VARCHAR(100) NOT NULL,
    "state" VARCHAR(100) NOT NULL,
    "bio" TEXT NOT NULL,
    "hourly_rate" DECIMAL(10, 2) NOT NULL,
    "certifications" JSONB NOT NULL DEFAULT '[]',
    "languages" JSONB NOT NULL DEFAULT '[]',
    "availability" JSONB NOT NULL DEFAULT '[]',
    "documents" JSONB NOT NULL DEFAULT '{}',
    "status" VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK ("status" IN ('pending', 'approved', 'rejected', 'under_review')),
    "review_notes" TEXT,
    "reviewed_by_id" UUID,
    "reviewed_by_name" VARCHAR(200),
    "reviewed_at" TIMESTAMP WITH TIME ZONE,
    "approved_at" TIMESTAMP WITH TIME ZONE,
    "rejected_at" TIMESTAMP WITH TIME ZONE,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "idx_teacher_applications_status" ON "teacher_applications"("status");
CREATE INDEX IF NOT EXISTS "idx_teacher_applications_email" ON "teacher_applications"("email");
CREATE INDEX IF NOT EXISTS "idx_teacher_applications_created_at" ON "teacher_applications"("created_at");

-- ============================================
-- FINANCIAL MANAGEMENT SYSTEM
-- ============================================

CREATE TABLE IF NOT EXISTS "transactions" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "transaction_id" VARCHAR(30) UNIQUE NOT NULL,
    "type" VARCHAR(50) NOT NULL CHECK ("type" IN ('payment', 'refund', 'payout', 'subscription', 'commission')),
    "status" VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK ("status" IN ('pending', 'completed', 'failed', 'refunded', 'cancelled')),
    "amount" DECIMAL(12, 2) NOT NULL,
    "currency" VARCHAR(3) NOT NULL DEFAULT 'INR',
    "description" TEXT NOT NULL,
    "user_id" UUID,
    "user_name" VARCHAR(200),
    "user_email" VARCHAR(255),
    "booking_id" UUID,
    "counselor_id" UUID,
    "counselor_name" VARCHAR(200),
    "payment_method" VARCHAR(50),
    "payment_gateway" VARCHAR(50),
    "gateway_transaction_id" VARCHAR(100),
    "metadata" JSONB DEFAULT '{}',
    "processed_at" TIMESTAMP WITH TIME ZONE,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "payouts" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "payout_id" VARCHAR(30) UNIQUE NOT NULL,
    "counselor_id" UUID NOT NULL,
    "counselor_name" VARCHAR(200) NOT NULL,
    "counselor_email" VARCHAR(255) NOT NULL,
    "amount" DECIMAL(12, 2) NOT NULL,
    "currency" VARCHAR(3) NOT NULL DEFAULT 'INR',
    "status" VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK ("status" IN ('pending', 'processing', 'completed', 'failed')),
    "bank_details" JSONB NOT NULL DEFAULT '{}',
    "transaction_ids" JSONB NOT NULL DEFAULT '[]',
    "processed_at" TIMESTAMP WITH TIME ZONE,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "idx_transactions_type" ON "transactions"("type");
CREATE INDEX IF NOT EXISTS "idx_transactions_status" ON "transactions"("status");
CREATE INDEX IF NOT EXISTS "idx_transactions_user" ON "transactions"("user_id");
CREATE INDEX IF NOT EXISTS "idx_transactions_created_at" ON "transactions"("created_at");
CREATE INDEX IF NOT EXISTS "idx_payouts_status" ON "payouts"("status");
CREATE INDEX IF NOT EXISTS "idx_payouts_counselor" ON "payouts"("counselor_id");

-- ============================================
-- CONTENT MANAGEMENT SYSTEM
-- ============================================

-- Announcements Table
CREATE TABLE IF NOT EXISTS "announcements" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "title" VARCHAR(255) NOT NULL,
    "content" TEXT NOT NULL,
    "type" VARCHAR(50) NOT NULL DEFAULT 'info' CHECK ("type" IN ('info', 'warning', 'success', 'promotion', 'maintenance')),
    "priority" VARCHAR(20) NOT NULL DEFAULT 'medium' CHECK ("priority" IN ('low', 'medium', 'high')),
    "target_audience" JSONB NOT NULL DEFAULT '["all"]',
    "is_active" BOOLEAN NOT NULL DEFAULT TRUE,
    "is_pinned" BOOLEAN NOT NULL DEFAULT FALSE,
    "start_date" TIMESTAMP WITH TIME ZONE NOT NULL,
    "end_date" TIMESTAMP WITH TIME ZONE,
    "created_by_id" UUID NOT NULL,
    "created_by_name" VARCHAR(200) NOT NULL,
    "view_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- FAQs Table
CREATE TABLE IF NOT EXISTS "faqs" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "category" VARCHAR(100) NOT NULL,
    "tags" JSONB DEFAULT '[]',
    "order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT TRUE,
    "view_count" INTEGER NOT NULL DEFAULT 0,
    "helpful_count" INTEGER NOT NULL DEFAULT 0,
    "not_helpful_count" INTEGER NOT NULL DEFAULT 0,
    "created_by_id" UUID NOT NULL,
    "created_by_name" VARCHAR(200) NOT NULL,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Careers Table
CREATE TABLE IF NOT EXISTS "careers" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "title" VARCHAR(200) NOT NULL,
    "slug" VARCHAR(200) UNIQUE NOT NULL,
    "description" TEXT NOT NULL,
    "category" VARCHAR(100) NOT NULL,
    "subcategory" VARCHAR(100),
    "overview" TEXT NOT NULL,
    "skills" JSONB NOT NULL DEFAULT '[]',
    "education_required" JSONB NOT NULL DEFAULT '[]',
    "average_salary" JSONB NOT NULL,
    "growth_prospects" TEXT NOT NULL,
    "work_environment" TEXT NOT NULL,
    "top_companies" JSONB NOT NULL DEFAULT '[]',
    "related_careers" JSONB NOT NULL DEFAULT '[]',
    "resources" JSONB NOT NULL DEFAULT '[]',
    "is_active" BOOLEAN NOT NULL DEFAULT TRUE,
    "is_featured" BOOLEAN NOT NULL DEFAULT FALSE,
    "view_count" INTEGER NOT NULL DEFAULT 0,
    "created_by_id" UUID NOT NULL,
    "created_by_name" VARCHAR(200) NOT NULL,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "idx_announcements_type" ON "announcements"("type");
CREATE INDEX IF NOT EXISTS "idx_announcements_active" ON "announcements"("is_active");
CREATE INDEX IF NOT EXISTS "idx_faqs_category" ON "faqs"("category");
CREATE INDEX IF NOT EXISTS "idx_faqs_active" ON "faqs"("is_active");
CREATE INDEX IF NOT EXISTS "idx_careers_category" ON "careers"("category");
CREATE INDEX IF NOT EXISTS "idx_careers_active" ON "careers"("is_active");
CREATE INDEX IF NOT EXISTS "idx_careers_featured" ON "careers"("is_featured");
CREATE INDEX IF NOT EXISTS "idx_careers_slug" ON "careers"("slug");

-- ============================================
-- SUCCESS MESSAGE
-- ============================================

DO $$
BEGIN
    RAISE NOTICE '✅ Admin Dashboard Comprehensive Migration Completed Successfully!';
    RAISE NOTICE '📊 Tables Created:';
    RAISE NOTICE '   - Support Tickets & Messages';
    RAISE NOTICE '   - Bookings & Feedback';
    RAISE NOTICE '   - Teacher Applications';
    RAISE NOTICE '   - Transactions & Payouts';
    RAISE NOTICE '   - Announcements, FAQs, Careers';
    RAISE NOTICE '🚀 Admin Dashboard is now fully comprehensive!';
END $$;

SELECT 'Migration completed successfully!' AS status;
