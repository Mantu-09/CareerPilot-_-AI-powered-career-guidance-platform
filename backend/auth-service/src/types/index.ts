/**
 * User Role Enumeration
 */
export enum UserRole {
  STUDENT = 'student',
  PARENT = 'parent',
  COUNSELOR = 'counselor',
  ADMIN = 'admin',
  SCHOOL_ADMIN = 'school_admin',
  MENTOR = 'mentor',
  // Property/Accommodation Roles
  PG_OWNER = 'pg_owner',             // PG/Hostel property owner
  // Teacher Portal Roles
  TEACHER = 'teacher',               // Verified teacher with full portal access
  TEACHER_PENDING = 'teacher_pending', // Teacher awaiting verification
  // Counselor Portal Roles
  COUNSELOR_VERIFIED = 'counselor_verified',     // Verified counselor with full portal access
  COUNSELOR_PENDING = 'counselor_pending',       // Counselor awaiting verification
  CAREER_COUNSELOR = 'career_counselor',         // Career guidance specialist
  COLLEGE_COUNSELOR = 'college_counselor',       // College admission specialist
  MENTAL_HEALTH_COUNSELOR = 'mental_health_counselor', // Mental health support
  // Admin Dashboard Roles
  SUPER_ADMIN = 'super_admin',      // Platform owner - full access
  PLATFORM_ADMIN = 'platform_admin', // Manages platform operations
  DEVELOPER = 'developer',           // System access, logs, debugging
  SUPPORT = 'support',               // User support, limited data access
  CONTENT_MANAGER = 'content_manager', // Manage teachers, colleges, assessments
  MODERATOR = 'moderator'            // Review content, handle reports
}

/**
 * User Status
 */
export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING_VERIFICATION = 'pending_verification',
  TERMINATED = 'terminated'
}

/**
 * Subscription Tier
 */
export enum SubscriptionTier {
  FREE = 'free',
  PREMIUM = 'premium',
  PRO = 'pro'
}

/**
 * Admin Permissions
 */
export enum Permission {
  // User Management
  VIEW_USERS = 'view_users',
  EDIT_USERS = 'edit_users',
  DELETE_USERS = 'delete_users',
  MANAGE_USER_ROLES = 'manage_user_roles',
  
  // Employee Management
  VIEW_EMPLOYEES = 'view_employees',
  CREATE_EMPLOYEES = 'create_employees',
  EDIT_EMPLOYEES = 'edit_employees',
  DELETE_EMPLOYEES = 'delete_employees',
  
  // Content Management
  VIEW_CONTENT = 'view_content',
  CREATE_CONTENT = 'create_content',
  EDIT_CONTENT = 'edit_content',
  DELETE_CONTENT = 'delete_content',
  APPROVE_CONTENT = 'approve_content',
  
  // System Management
  VIEW_SYSTEM_HEALTH = 'view_system_health',
  MANAGE_SERVICES = 'manage_services',
  VIEW_LOGS = 'view_logs',
  MANAGE_SETTINGS = 'manage_settings',
  
  // Analytics
  VIEW_ANALYTICS = 'view_analytics',
  EXPORT_REPORTS = 'export_reports',
  
  // Audit
  VIEW_AUDIT_LOGS = 'view_audit_logs',
  
  // Support
  VIEW_SUPPORT_TICKETS = 'view_support_tickets',
  MANAGE_SUPPORT_TICKETS = 'manage_support_tickets',
  
  // Teacher Portal Permissions
  TEACHER_DASHBOARD = 'teacher_dashboard',
  MANAGE_CLASSES = 'manage_classes',
  MANAGE_STUDENTS = 'manage_students',
  VIEW_BOOKINGS = 'view_bookings',
  MANAGE_SCHEDULE = 'manage_schedule',
  VIEW_EARNINGS = 'view_earnings',
  MANAGE_MATERIALS = 'manage_materials',
  SEND_MESSAGES = 'send_messages',
  VIEW_TEACHER_ANALYTICS = 'view_teacher_analytics',
  
  // Counselor Portal Permissions
  COUNSELOR_DASHBOARD = 'counselor_dashboard',
  MANAGE_CLIENTS = 'manage_clients',
  MANAGE_APPOINTMENTS = 'manage_appointments',
  VIEW_COUNSELOR_BOOKINGS = 'view_counselor_bookings',
  MANAGE_COUNSELOR_SCHEDULE = 'manage_counselor_schedule',
  VIEW_COUNSELOR_EARNINGS = 'view_counselor_earnings',
  MANAGE_RESOURCES = 'manage_resources',
  SEND_COUNSELOR_MESSAGES = 'send_counselor_messages',
  VIEW_COUNSELOR_ANALYTICS = 'view_counselor_analytics',
  MANAGE_ASSESSMENTS = 'manage_assessments',
  VIEW_CLIENT_REPORTS = 'view_client_reports',
  
  // Full Access
  FULL_ACCESS = 'full_access'
}

/**
 * Role Permissions Mapping
 */
export const RolePermissions: Record<string, Permission[]> = {
  [UserRole.SUPER_ADMIN]: [Permission.FULL_ACCESS],

  // ADMIN role — full platform admin access (same as PLATFORM_ADMIN)
  [UserRole.ADMIN]: [
    Permission.VIEW_USERS, Permission.EDIT_USERS, Permission.DELETE_USERS, Permission.MANAGE_USER_ROLES,
    Permission.VIEW_EMPLOYEES, Permission.CREATE_EMPLOYEES, Permission.EDIT_EMPLOYEES, Permission.DELETE_EMPLOYEES,
    Permission.VIEW_CONTENT, Permission.CREATE_CONTENT, Permission.EDIT_CONTENT, Permission.DELETE_CONTENT, Permission.APPROVE_CONTENT,
    Permission.VIEW_SYSTEM_HEALTH, Permission.MANAGE_SERVICES, Permission.VIEW_LOGS, Permission.MANAGE_SETTINGS,
    Permission.VIEW_ANALYTICS, Permission.EXPORT_REPORTS,
    Permission.VIEW_AUDIT_LOGS,
    Permission.VIEW_SUPPORT_TICKETS, Permission.MANAGE_SUPPORT_TICKETS
  ],

  [UserRole.PLATFORM_ADMIN]: [
    Permission.VIEW_USERS, Permission.EDIT_USERS, Permission.DELETE_USERS,
    Permission.VIEW_EMPLOYEES, Permission.CREATE_EMPLOYEES, Permission.EDIT_EMPLOYEES,
    Permission.VIEW_CONTENT, Permission.CREATE_CONTENT, Permission.EDIT_CONTENT, Permission.DELETE_CONTENT, Permission.APPROVE_CONTENT,
    Permission.VIEW_SYSTEM_HEALTH, Permission.VIEW_LOGS,
    Permission.VIEW_ANALYTICS, Permission.EXPORT_REPORTS,
    Permission.VIEW_AUDIT_LOGS,
    Permission.VIEW_SUPPORT_TICKETS, Permission.MANAGE_SUPPORT_TICKETS
  ],
  
  [UserRole.DEVELOPER]: [
    Permission.VIEW_USERS,
    Permission.VIEW_SYSTEM_HEALTH, Permission.MANAGE_SERVICES, Permission.VIEW_LOGS,
    Permission.VIEW_ANALYTICS
  ],
  
  [UserRole.SUPPORT]: [
    Permission.VIEW_USERS, Permission.EDIT_USERS,
    Permission.VIEW_SUPPORT_TICKETS, Permission.MANAGE_SUPPORT_TICKETS
  ],
  
  [UserRole.CONTENT_MANAGER]: [
    Permission.VIEW_CONTENT, Permission.CREATE_CONTENT, Permission.EDIT_CONTENT, Permission.DELETE_CONTENT,
    Permission.VIEW_ANALYTICS
  ],
  
  [UserRole.MODERATOR]: [
    Permission.VIEW_USERS,
    Permission.VIEW_CONTENT, Permission.APPROVE_CONTENT,
    Permission.VIEW_SUPPORT_TICKETS
  ],
  
  [UserRole.TEACHER]: [
    Permission.TEACHER_DASHBOARD,
    Permission.MANAGE_CLASSES,
    Permission.MANAGE_STUDENTS,
    Permission.VIEW_BOOKINGS,
    Permission.MANAGE_SCHEDULE,
    Permission.VIEW_EARNINGS,
    Permission.MANAGE_MATERIALS,
    Permission.SEND_MESSAGES,
    Permission.VIEW_TEACHER_ANALYTICS
  ],
  
  [UserRole.TEACHER_PENDING]: [
    Permission.TEACHER_DASHBOARD
  ],
  
  [UserRole.COUNSELOR_VERIFIED]: [
    Permission.COUNSELOR_DASHBOARD,
    Permission.MANAGE_CLIENTS,
    Permission.MANAGE_APPOINTMENTS,
    Permission.VIEW_COUNSELOR_BOOKINGS,
    Permission.MANAGE_COUNSELOR_SCHEDULE,
    Permission.VIEW_COUNSELOR_EARNINGS,
    Permission.MANAGE_RESOURCES,
    Permission.SEND_COUNSELOR_MESSAGES,
    Permission.VIEW_COUNSELOR_ANALYTICS,
    Permission.MANAGE_ASSESSMENTS,
    Permission.VIEW_CLIENT_REPORTS
  ],
  
  [UserRole.COUNSELOR_PENDING]: [
    Permission.COUNSELOR_DASHBOARD
  ],
  
  [UserRole.CAREER_COUNSELOR]: [
    Permission.COUNSELOR_DASHBOARD,
    Permission.MANAGE_CLIENTS,
    Permission.MANAGE_APPOINTMENTS,
    Permission.VIEW_COUNSELOR_BOOKINGS,
    Permission.MANAGE_COUNSELOR_SCHEDULE,
    Permission.VIEW_COUNSELOR_EARNINGS,
    Permission.MANAGE_RESOURCES,
    Permission.SEND_COUNSELOR_MESSAGES,
    Permission.VIEW_COUNSELOR_ANALYTICS,
    Permission.MANAGE_ASSESSMENTS,
    Permission.VIEW_CLIENT_REPORTS
  ],
  
  [UserRole.COLLEGE_COUNSELOR]: [
    Permission.COUNSELOR_DASHBOARD,
    Permission.MANAGE_CLIENTS,
    Permission.MANAGE_APPOINTMENTS,
    Permission.VIEW_COUNSELOR_BOOKINGS,
    Permission.MANAGE_COUNSELOR_SCHEDULE,
    Permission.VIEW_COUNSELOR_EARNINGS,
    Permission.MANAGE_RESOURCES,
    Permission.SEND_COUNSELOR_MESSAGES,
    Permission.VIEW_COUNSELOR_ANALYTICS,
    Permission.VIEW_CLIENT_REPORTS
  ],
  
  [UserRole.MENTAL_HEALTH_COUNSELOR]: [
    Permission.COUNSELOR_DASHBOARD,
    Permission.MANAGE_CLIENTS,
    Permission.MANAGE_APPOINTMENTS,
    Permission.VIEW_COUNSELOR_BOOKINGS,
    Permission.MANAGE_COUNSELOR_SCHEDULE,
    Permission.VIEW_COUNSELOR_EARNINGS,
    Permission.MANAGE_RESOURCES,
    Permission.SEND_COUNSELOR_MESSAGES,
    Permission.VIEW_COUNSELOR_ANALYTICS,
    Permission.VIEW_CLIENT_REPORTS
  ]
};

/**
 * Check if role has permission
 */
export const hasPermission = (role: UserRole, permission: Permission): boolean => {
  const permissions = RolePermissions[role];
  if (!permissions) return false;
  return permissions.includes(Permission.FULL_ACCESS) || permissions.includes(permission);
};

/**
 * Check if role is admin type
 */
export const isAdminRole = (role: UserRole): boolean => {
  return [
    UserRole.SUPER_ADMIN,
    UserRole.PLATFORM_ADMIN,
    UserRole.DEVELOPER,
    UserRole.SUPPORT,
    UserRole.CONTENT_MANAGER,
    UserRole.MODERATOR,
    UserRole.ADMIN
  ].includes(role);
};

/**
 * Check if role is teacher type
 */
export const isTeacherRole = (role: UserRole): boolean => {
  return [UserRole.TEACHER, UserRole.TEACHER_PENDING].includes(role);
};

/**
 * Check if role is counselor type
 */
export const isCounselorRole = (role: UserRole): boolean => {
  return [
    UserRole.COUNSELOR,
    UserRole.COUNSELOR_VERIFIED,
    UserRole.COUNSELOR_PENDING,
    UserRole.CAREER_COUNSELOR,
    UserRole.COLLEGE_COUNSELOR,
    UserRole.MENTAL_HEALTH_COUNSELOR
  ].includes(role);
};

/**
 * Teacher verification status
 */
export enum TeacherVerificationStatus {
  PENDING = 'pending',
  UNDER_REVIEW = 'under_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  SUSPENDED = 'suspended'
}

/**
 * Class status
 */
export enum ClassStatus {
  SCHEDULED = 'scheduled',
  ONGOING = 'ongoing',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

/**
 * Booking status
 */
export enum BookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  NO_SHOW = 'no_show'
}

/**
 * Counselor verification status
 */
export enum CounselorVerificationStatus {
  PENDING = 'pending',
  UNDER_REVIEW = 'under_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  SUSPENDED = 'suspended'
}

/**
 * Counselor specialization
 */
export enum CounselorSpecialization {
  CAREER_GUIDANCE = 'career_guidance',
  COLLEGE_ADMISSION = 'college_admission',
  MENTAL_HEALTH = 'mental_health',
  ACADEMIC_COUNSELING = 'academic_counseling',
  STUDY_ABROAD = 'study_abroad',
  SCHOLARSHIP_GUIDANCE = 'scholarship_guidance',
  ENTRANCE_EXAM_PREP = 'entrance_exam_prep',
  PERSONALITY_DEVELOPMENT = 'personality_development'
}

/**
 * Appointment status
 */
export enum AppointmentStatus {
  SCHEDULED = 'scheduled',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  RESCHEDULED = 'rescheduled',
  NO_SHOW = 'no_show'
}

/**
 * Session type
 */
export enum SessionType {
  INITIAL_CONSULTATION = 'initial_consultation',
  FOLLOW_UP = 'follow_up',
  ASSESSMENT_REVIEW = 'assessment_review',
  CAREER_PLANNING = 'career_planning',
  COLLEGE_GUIDANCE = 'college_guidance',
  CRISIS_SUPPORT = 'crisis_support',
  GROUP_SESSION = 'group_session'
}
