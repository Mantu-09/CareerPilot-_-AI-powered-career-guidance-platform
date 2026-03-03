"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationType = exports.ApplicationStatus = exports.AssessmentType = exports.SubscriptionTier = exports.UserStatus = exports.UserRole = void 0;
/**
 * User Role Enumeration
 */
var UserRole;
(function (UserRole) {
    UserRole["STUDENT"] = "student";
    UserRole["PARENT"] = "parent";
    UserRole["COUNSELOR"] = "counselor";
    UserRole["ADMIN"] = "admin";
    UserRole["SCHOOL_ADMIN"] = "school_admin";
    UserRole["MENTOR"] = "mentor";
    UserRole["PG_OWNER"] = "pg_owner";
    UserRole["TEACHER"] = "teacher";
})(UserRole || (exports.UserRole = UserRole = {}));
/**
 * User Status
 */
var UserStatus;
(function (UserStatus) {
    UserStatus["ACTIVE"] = "active";
    UserStatus["INACTIVE"] = "inactive";
    UserStatus["SUSPENDED"] = "suspended";
    UserStatus["PENDING_VERIFICATION"] = "pending_verification";
})(UserStatus || (exports.UserStatus = UserStatus = {}));
/**
 * Subscription Tier
 */
var SubscriptionTier;
(function (SubscriptionTier) {
    SubscriptionTier["FREE"] = "free";
    SubscriptionTier["PREMIUM"] = "premium";
    SubscriptionTier["PRO"] = "pro";
})(SubscriptionTier || (exports.SubscriptionTier = SubscriptionTier = {}));
/**
 * Assessment Types
 */
var AssessmentType;
(function (AssessmentType) {
    AssessmentType["BIG_FIVE"] = "big_five";
    AssessmentType["HOLLAND_CODE"] = "holland_code";
    AssessmentType["APTITUDE_QUANTITATIVE"] = "aptitude_quantitative";
    AssessmentType["APTITUDE_LOGICAL"] = "aptitude_logical";
    AssessmentType["APTITUDE_VERBAL"] = "aptitude_verbal";
    AssessmentType["APTITUDE_SPATIAL"] = "aptitude_spatial";
})(AssessmentType || (exports.AssessmentType = AssessmentType = {}));
/**
 * Application Status
 */
var ApplicationStatus;
(function (ApplicationStatus) {
    ApplicationStatus["DRAFT"] = "draft";
    ApplicationStatus["SUBMITTED"] = "submitted";
    ApplicationStatus["UNDER_REVIEW"] = "under_review";
    ApplicationStatus["ACCEPTED"] = "accepted";
    ApplicationStatus["REJECTED"] = "rejected";
    ApplicationStatus["WAITLISTED"] = "waitlisted";
})(ApplicationStatus || (exports.ApplicationStatus = ApplicationStatus = {}));
/**
 * Notification Type
 */
var NotificationType;
(function (NotificationType) {
    NotificationType["EMAIL"] = "email";
    NotificationType["SMS"] = "sms";
    NotificationType["PUSH"] = "push";
    NotificationType["IN_APP"] = "in_app";
})(NotificationType || (exports.NotificationType = NotificationType = {}));
