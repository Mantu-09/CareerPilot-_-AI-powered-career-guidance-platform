/**
 * Models Index
 * 
 * Central export for all database models with associations
 */

import User from './User.model';
import UserProfile from './UserProfile.model';
import PasswordReset from './PasswordReset.model';
import Employee from './Employee.model';
import AuditLog from './AuditLog.model';
import SupportTicket, { TicketMessage } from './SupportTicket.model';
import Booking, { BookingFeedback } from './Booking.model';
import TeacherApplication from './TeacherApplication.model';
import Transaction, { Payout } from './Transaction.model';
import { Announcement, FAQ, Career } from './Content.model';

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
  Transaction,
  Payout,
  Announcement,
  FAQ,
  Career,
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
  Transaction,
  Payout,
  Announcement,
  FAQ,
  Career,
};
