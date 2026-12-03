/**
 * Models Index
 * 
 * Central export for all database models with associations
 */

import { sequelize } from '../config/database';
import User from './User.model';
import UserProfile from './UserProfile.model';
import PasswordReset from './PasswordReset.model';
import Employee from './Employee.model';
import AuditLog from './AuditLog.model';
import SupportTicket, { TicketMessage } from './SupportTicket.model';
import Booking, { BookingFeedback } from './Booking.model';
import TeacherApplication from './TeacherApplication.model';
import CounselorApplication from './CounselorApplication.model';
import PGOwnerApplication from './PGOwnerApplication.model';
import RoommateProfile from './RoommateProfile.model';
import RoommateMatch from './RoommateMatch.model';
import Transaction, { Payout } from './Transaction.model';
import { Announcement, FAQ, Career } from './Content.model';
import { Job, JobApplication } from './Job.model';
import { College, CollegeCourse, CollegeReview, SavedCollege } from './College.model';
import { Coaching, CoachingCourse, CoachingReview, SavedCoaching, initCoachingModels } from './Coaching.model';
if (!Coaching.sequelize) {
  initCoachingModels(sequelize);
}
import HomeTutor from './HomeTutor.model';
import TutorContactRequest from './TutorContactRequest.model';
import TutorReview from './TutorReview.model';

// Define Associations
User.hasOne(UserProfile, {
  foreignKey: 'userId',
  as: 'profile',
  onDelete: 'CASCADE',
});

UserProfile.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
});

User.hasMany(PasswordReset, {
  foreignKey: 'userId',
  as: 'passwordResets',
  onDelete: 'CASCADE',
});

PasswordReset.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
});

// Employee - User Association
User.hasOne(Employee, {
  foreignKey: 'userId',
  as: 'employee',
  onDelete: 'CASCADE',
});

Employee.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
});

// Roommate Profile - User Association
User.hasOne(RoommateProfile, {
  foreignKey: 'userId',
  as: 'roommateProfile',
  onDelete: 'CASCADE',
});

RoommateProfile.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
});

// Roommate Matches
RoommateProfile.hasMany(RoommateMatch, {
  foreignKey: 'profileId1',
  as: 'matchesSent',
});

RoommateProfile.hasMany(RoommateMatch, {
  foreignKey: 'profileId2',
  as: 'matchesReceived',
});

RoommateMatch.belongsTo(RoommateProfile, {
  foreignKey: 'profileId1',
  as: 'profile1',
});

RoommateMatch.belongsTo(RoommateProfile, {
  foreignKey: 'profileId2',
  as: 'profile2',
});

// College associations are defined in College.model.ts
// Coaching associations are defined in Coaching.model.ts

// HomeTutor - User Association
User.hasOne(HomeTutor, {
  foreignKey: 'user_id',
  as: 'homeTutorProfile',
  onDelete: 'CASCADE',
});

HomeTutor.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

// TutorContactRequest associations
HomeTutor.hasMany(TutorContactRequest, {
  foreignKey: 'tutor_id',
  as: 'contactRequests',
});

TutorContactRequest.belongsTo(HomeTutor, {
  foreignKey: 'tutor_id',
  as: 'tutor',
});

User.hasMany(TutorContactRequest, {
  foreignKey: 'parent_user_id',
  as: 'tutorContactRequests',
});

TutorContactRequest.belongsTo(User, {
  foreignKey: 'parent_user_id',
  as: 'parent',
});

// TutorReview associations
HomeTutor.hasMany(TutorReview, {
  foreignKey: 'tutor_id',
  as: 'reviews',
});

TutorReview.belongsTo(HomeTutor, {
  foreignKey: 'tutor_id',
  as: 'tutor',
});

User.hasMany(TutorReview, {
  foreignKey: 'user_id',
  as: 'tutorReviews',
});

TutorReview.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'reviewer',
});

export {
  User,
  UserProfile,
  PasswordReset,
  Employee,
  AuditLog,
  SupportTicket,
  TicketMessage,
  Booking,
  BookingFeedback,
  TeacherApplication,
  CounselorApplication,
  Transaction,
  Payout,
  Announcement,
  FAQ,
  Career,
  PGOwnerApplication,
  RoommateProfile,
  RoommateMatch,
  Job,
  JobApplication,
  College,
  CollegeCourse,
  CollegeReview,
  SavedCollege,
  Coaching,
  CoachingCourse,
  CoachingReview,
  SavedCoaching,
  HomeTutor,
  TutorContactRequest,
  TutorReview,
};

export default {
  User,
  UserProfile,
  PasswordReset,
  Employee,
  AuditLog,
  SupportTicket,
  TicketMessage,
  Booking,
  BookingFeedback,
  TeacherApplication,
  CounselorApplication,
  PGOwnerApplication,
  RoommateProfile,
  RoommateMatch,
  Transaction,
  Payout,
  Announcement,
  FAQ,
  Career,
  Job,
  JobApplication,
  
  
  
};
