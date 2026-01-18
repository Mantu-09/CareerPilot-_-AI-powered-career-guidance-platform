/**
 * Study Planner Service Models Index
 * 
 * Central export for all database models with associations
 */

import StudyTemplate from './StudyTemplate.model';
import StudyGoal from './StudyGoal.model';
import Milestone from './Milestone.model';
import Task from './Task.model';
import StudySession from './StudySession.model';

// Define Associations

// StudyTemplate has many StudyGoals
StudyTemplate.hasMany(StudyGoal, {
  foreignKey: 'template_id',
  as: 'goals',
});

StudyGoal.belongsTo(StudyTemplate, {
  foreignKey: 'template_id',
  as: 'template',
});

// StudyGoal has many Milestones
StudyGoal.hasMany(Milestone, {
  foreignKey: 'goal_id',
  as: 'milestones',
  onDelete: 'CASCADE',
});

Milestone.belongsTo(StudyGoal, {
  foreignKey: 'goal_id',
  as: 'goal',
});

// StudyGoal has many Tasks
StudyGoal.hasMany(Task, {
  foreignKey: 'goal_id',
  as: 'tasks',
  onDelete: 'CASCADE',
});

Task.belongsTo(StudyGoal, {
  foreignKey: 'goal_id',
  as: 'goal',
});

// Milestone has many Tasks
Milestone.hasMany(Task, {
  foreignKey: 'milestone_id',
  as: 'tasks',
});

Task.belongsTo(Milestone, {
  foreignKey: 'milestone_id',
  as: 'milestone',
});

// StudyGoal has many StudySessions
StudyGoal.hasMany(StudySession, {
  foreignKey: 'goal_id',
  as: 'sessions',
});

StudySession.belongsTo(StudyGoal, {
  foreignKey: 'goal_id',
  as: 'goal',
});

// Task has many StudySessions
Task.hasMany(StudySession, {
  foreignKey: 'task_id',
  as: 'sessions',
});

StudySession.belongsTo(Task, {
  foreignKey: 'task_id',
  as: 'task',
});

export {
  StudyTemplate,
  StudyGoal,
  Milestone,
  Task,
  StudySession,
};

export default {
  StudyTemplate,
  StudyGoal,
  Milestone,
  Task,
  StudySession,
};
