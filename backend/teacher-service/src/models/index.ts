/**
 * Teacher Service Models Index
 * 
 * Central export for all database models with associations
 */

import Teacher from './Teacher.model';
import CoachingInstitute from './CoachingInstitute.model';
import Review from './Review.model';
import Booking from './Booking.model';
import TeacherProfile from './TeacherProfile.model';
import Class from './Class.model';
import StudentEnrollment from './StudentEnrollment.model';

// Define Associations

// Teacher has many Bookings
Teacher.hasMany(Booking, {
  foreignKey: 'teacher_id',
  as: 'bookings',
});

Booking.belongsTo(Teacher, {
  foreignKey: 'teacher_id',
  as: 'teacher',
});

// TeacherProfile belongs to Teacher
TeacherProfile.belongsTo(Teacher, {
  foreignKey: 'teacherId',
  as: 'teacher',
});

Teacher.hasOne(TeacherProfile, {
  foreignKey: 'teacherId',
  as: 'profile',
});

// Class belongs to Teacher
Class.belongsTo(Teacher, {
  foreignKey: 'teacherId',
  as: 'teacher',
});

Teacher.hasMany(Class, {
  foreignKey: 'teacherId',
  as: 'classes',
});

// StudentEnrollment associations
StudentEnrollment.belongsTo(Class, {
  foreignKey: 'classId',
  as: 'class',
});

Class.hasMany(StudentEnrollment, {
  foreignKey: 'classId',
  as: 'enrollments',
});

StudentEnrollment.belongsTo(Teacher, {
  foreignKey: 'teacherId',
  as: 'teacher',
});

Teacher.hasMany(StudentEnrollment, {
  foreignKey: 'teacherId',
  as: 'studentEnrollments',
});

// Teacher has many Reviews (polymorphic)
// Reviews are polymorphic - they can belong to Teacher, CoachingInstitute, or College
// So we don't define direct associations here, but use scopes

export {
  Teacher,
  CoachingInstitute,
  Review,
  Booking,
  TeacherProfile,
  Class,
  StudentEnrollment,
};

export default {
  Teacher,
  CoachingInstitute,
  Review,
  Booking,
  TeacherProfile,
  Class,
  StudentEnrollment,
};
