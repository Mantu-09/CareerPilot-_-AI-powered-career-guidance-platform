/**
 * College Service Models Index
 * 
 * Central export for all database models with associations
 */

import College from './College.model';
import CollegeCourse from './CollegeCourse.model';
import CollegePlacement from './CollegePlacement.model';
import SavedCollege from './SavedCollege.model';

// Define Associations

// College has many Courses
College.hasMany(CollegeCourse, {
  foreignKey: 'college_id',
  as: 'courses',
  onDelete: 'CASCADE',
});

CollegeCourse.belongsTo(College, {
  foreignKey: 'college_id',
  as: 'college',
});

// College has many Placements
College.hasMany(CollegePlacement, {
  foreignKey: 'college_id',
  as: 'placements',
  onDelete: 'CASCADE',
});

CollegePlacement.belongsTo(College, {
  foreignKey: 'college_id',
  as: 'college',
});

// Course has many Placements (optional)
CollegeCourse.hasMany(CollegePlacement, {
  foreignKey: 'course_id',
  as: 'placements',
});

CollegePlacement.belongsTo(CollegeCourse, {
  foreignKey: 'course_id',
  as: 'course',
});

// College has many SavedColleges
College.hasMany(SavedCollege, {
  foreignKey: 'college_id',
  as: 'savedBy',
  onDelete: 'CASCADE',
});

SavedCollege.belongsTo(College, {
  foreignKey: 'college_id',
  as: 'college',
});

export {
  College,
  CollegeCourse,
  CollegePlacement,
  SavedCollege,
};

export default {
  College,
  CollegeCourse,
  CollegePlacement,
  SavedCollege,
};
