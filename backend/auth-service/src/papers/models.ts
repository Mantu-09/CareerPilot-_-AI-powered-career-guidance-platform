/**
 * Papers models — defined using auth-service's sequelize instance.
 *
 * IMPORTANT: timestamps: false on all models because the production tables
 * were created by an older papers-service without Sequelize auto-timestamps.
 * The migration handles created_at/updated_at via DEFAULT NOW() at DB level.
 */
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database';

// Shared options: no auto-timestamps (avoids "column created_at does not exist" on old tables)
const baseOpts = { sequelize, underscored: true, timestamps: false } as const;

// ─── PaperCategory ────────────────────────────────────────────────────────────
export class PaperCategory extends Model {
  declare id: string;
  declare name: string;
  declare slug: string;
  declare description: string;
  declare icon: string;
  declare order: number;
  declare isActive: boolean;
}
PaperCategory.init({
  id:          { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name:        { type: DataTypes.STRING(100), allowNull: false },
  slug:        { type: DataTypes.STRING(100), allowNull: false, unique: true },
  description: { type: DataTypes.TEXT },
  icon:        { type: DataTypes.STRING(50), defaultValue: '📄' },
  order:       { type: DataTypes.INTEGER, defaultValue: 0 },
  isActive:    { type: DataTypes.BOOLEAN, defaultValue: true },
}, { ...baseOpts, modelName: 'PaperCategory', tableName: 'paper_categories' });

// ─── Board ────────────────────────────────────────────────────────────────────
export class Board extends Model {
  declare id: string;
  declare name: string;
  declare slug: string;
  declare shortName: string;
  declare type: string;
  declare state: string;
  declare isActive: boolean;
}
Board.init({
  id:        { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name:      { type: DataTypes.STRING(100), allowNull: false },
  slug:      { type: DataTypes.STRING(100), allowNull: false, unique: true },
  shortName: { type: DataTypes.STRING(20) },
  type:      { type: DataTypes.STRING(50) },
  state:     { type: DataTypes.STRING(100) },
  isActive:  { type: DataTypes.BOOLEAN, defaultValue: true },
}, { ...baseOpts, modelName: 'Board', tableName: 'boards' });

// ─── Subject ──────────────────────────────────────────────────────────────────
export class Subject extends Model {
  declare id: string;
  declare name: string;
  declare slug: string;
  declare code: string;
  declare icon: string;
  declare color: string;
  declare isActive: boolean;
}
Subject.init({
  id:       { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name:     { type: DataTypes.STRING(100), allowNull: false },
  slug:     { type: DataTypes.STRING(100), allowNull: false, unique: true },
  code:     { type: DataTypes.STRING(20) },
  icon:     { type: DataTypes.STRING(50), defaultValue: '📚' },
  color:    { type: DataTypes.STRING(20), defaultValue: '#6366f1' },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
}, { ...baseOpts, modelName: 'Subject', tableName: 'subjects' });

// ─── ExamType ─────────────────────────────────────────────────────────────────
export class ExamType extends Model {
  declare id: string;
  declare categoryId: string;
  declare name: string;
  declare slug: string;
  declare difficulty: string;
  declare duration: string;
  declare totalMarks: number;
  declare isActive: boolean;
}
ExamType.init({
  id:          { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  categoryId:  { type: DataTypes.UUID, allowNull: true },
  name:        { type: DataTypes.STRING(100), allowNull: false },
  slug:        { type: DataTypes.STRING(100), allowNull: false, unique: true },
  difficulty:  { type: DataTypes.STRING(50) },
  duration:    { type: DataTypes.STRING(50) },
  totalMarks:  { type: DataTypes.INTEGER },
  isActive:    { type: DataTypes.BOOLEAN, defaultValue: true },
}, { ...baseOpts, modelName: 'ExamType', tableName: 'exam_types' });

// ─── Paper ────────────────────────────────────────────────────────────────────
export class Paper extends Model {
  declare id: string;
  declare categoryId: string;
  declare examTypeId: string;
  declare boardId: string;
  declare subjectId: string;
  declare title: string;
  declare slug: string;
  declare year: number;
  declare fileUrl: string;
  declare fileType: string;
  declare hasSolution: boolean;
  declare solutionUrl: string;
  declare language: string;
  declare difficulty: string;
  declare duration: string;
  declare durationMinutes: number;
  declare totalMarks: number;
  declare downloadCount: number;
  declare viewCount: number;
  declare rating: number;
  declare ratingCount: number;
  declare isVerified: boolean;
  declare isFeatured: boolean;
  declare isActive: boolean;
  declare hasDigitalExam: boolean;
  declare languageEnUrl: string;
  declare languageHiUrl: string;
  declare solutionEnUrl: string;
  declare solutionHiUrl: string;
  declare classLevel: string;
  declare stream: string;
  declare tags: string;
  declare source: string | null;
  declare sourceUrl: string | null;
  declare license: string | null;
  declare copyrightHolder: string | null;
  declare uploaderAttestation: boolean | null;
  declare createdAt: Date;
}
Paper.init({
  id:              { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  categoryId:      { type: DataTypes.UUID, allowNull: true },
  examTypeId:      { type: DataTypes.UUID, allowNull: true },
  boardId:         { type: DataTypes.UUID, allowNull: true },
  subjectId:       { type: DataTypes.UUID, allowNull: true },
  title:           { type: DataTypes.STRING(500), allowNull: false },
  slug:            { type: DataTypes.STRING(500), allowNull: true },
  description:     { type: DataTypes.TEXT },
  year:            { type: DataTypes.INTEGER, allowNull: true },
  classLevel:      { type: DataTypes.STRING(20) },
  stream:          { type: DataTypes.STRING(100) },
  semester:        { type: DataTypes.INTEGER },
  course:          { type: DataTypes.STRING(200) },
  specialization:  { type: DataTypes.STRING(200) },
  examSession:     { type: DataTypes.STRING(100) },
  fileUrl:         { type: DataTypes.TEXT },
  fileType:        { type: DataTypes.STRING(20), defaultValue: 'pdf' },
  hasSolution:     { type: DataTypes.BOOLEAN, defaultValue: false },
  solutionUrl:     { type: DataTypes.TEXT },
  language:        { type: DataTypes.STRING(20), defaultValue: 'en' },
  difficulty:      { type: DataTypes.STRING(50), defaultValue: 'medium' },
  duration:        { type: DataTypes.STRING(50) },
  durationMinutes: { type: DataTypes.INTEGER },
  totalMarks:      { type: DataTypes.INTEGER },
  downloadCount:   { type: DataTypes.INTEGER, defaultValue: 0 },
  viewCount:       { type: DataTypes.INTEGER, defaultValue: 0 },
  rating:          { type: DataTypes.FLOAT, defaultValue: 0 },
  ratingCount:     { type: DataTypes.INTEGER, defaultValue: 0 },
  tags:            { type: DataTypes.TEXT },
  isVerified:      { type: DataTypes.BOOLEAN, defaultValue: true },
  isFeatured:      { type: DataTypes.BOOLEAN, defaultValue: false },
  isActive:        { type: DataTypes.BOOLEAN, defaultValue: true },
  hasDigitalExam:  { type: DataTypes.BOOLEAN, defaultValue: false },
  languageEnUrl:   { type: DataTypes.STRING(500) },
  languageHiUrl:   { type: DataTypes.STRING(500) },
  solutionEnUrl:   { type: DataTypes.STRING(500) },
  solutionHiUrl:   { type: DataTypes.STRING(500) },
  source:          { type: DataTypes.STRING(250), allowNull: true },
  sourceUrl:       { type: DataTypes.TEXT, allowNull: true },
  license:         { type: DataTypes.STRING(120), allowNull: true },
  copyrightHolder: { type: DataTypes.STRING(200), allowNull: true },
  uploaderAttestation: { type: DataTypes.BOOLEAN, allowNull: true },
  createdBy:       { type: DataTypes.UUID },
  createdAt:       { type: DataTypes.DATE },
}, { ...baseOpts, modelName: 'Paper', tableName: 'papers' });

// ─── PaperQuestion ────────────────────────────────────────────────────────────
export class PaperQuestion extends Model {
  declare id: string;
  declare paperId: string;
  declare questionNumber: number;
  declare questionTextEn: string;
  declare questionTextHi: string;
  declare optionAEn: string; declare optionBEn: string;
  declare optionCEn: string; declare optionDEn: string;
  declare optionAHi: string; declare optionBHi: string;
  declare optionCHi: string; declare optionDHi: string;
  declare correctOption: string;
  declare explanationEn: string;
  declare marks: number;
  declare negativeMarks: number;
  declare section: string;
}
PaperQuestion.init({
  id:             { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  paperId:        { type: DataTypes.UUID, allowNull: false },
  questionNumber: { type: DataTypes.INTEGER, allowNull: false },
  questionTextEn: { type: DataTypes.TEXT, allowNull: false },
  questionTextHi: { type: DataTypes.TEXT },
  optionAEn:      { type: DataTypes.TEXT, allowNull: false },
  optionBEn:      { type: DataTypes.TEXT, allowNull: false },
  optionCEn:      { type: DataTypes.TEXT, allowNull: false },
  optionDEn:      { type: DataTypes.TEXT, allowNull: false },
  optionAHi:      { type: DataTypes.TEXT },
  optionBHi:      { type: DataTypes.TEXT },
  optionCHi:      { type: DataTypes.TEXT },
  optionDHi:      { type: DataTypes.TEXT },
  correctOption:  { type: DataTypes.CHAR(1), allowNull: false },
  explanationEn:  { type: DataTypes.TEXT },
  explanationHi:  { type: DataTypes.TEXT },
  marks:          { type: DataTypes.INTEGER, defaultValue: 1 },
  negativeMarks:  { type: DataTypes.FLOAT, defaultValue: 0 },
  section:        { type: DataTypes.STRING(100) },
}, { ...baseOpts, modelName: 'PaperQuestion', tableName: 'paper_questions' });

// ─── ExamAttempt ──────────────────────────────────────────────────────────────
export class ExamAttempt extends Model {
  declare id: string;
  declare userId: string;
  declare paperId: string;
  declare language: string;
  declare startedAt: Date;
  declare submittedAt: Date;
  declare totalTimeSeconds: number;
  declare answers: object;
  declare score: number;
  declare totalMarks: number;
  declare correctCount: number;
  declare wrongCount: number;
  declare unattemptedCount: number;
  declare sectionScores: object;
  declare isCompleted: boolean;
}
ExamAttempt.init({
  id:                 { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId:             { type: DataTypes.UUID, allowNull: false },
  paperId:            { type: DataTypes.UUID, allowNull: false },
  language:           { type: DataTypes.STRING(5), defaultValue: 'en' },
  startedAt:          { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  submittedAt:        { type: DataTypes.DATE },
  totalTimeSeconds:   { type: DataTypes.INTEGER },
  answers:            { type: DataTypes.JSONB, defaultValue: {} },
  score:              { type: DataTypes.FLOAT },
  totalMarks:         { type: DataTypes.INTEGER, defaultValue: 0 },
  correctCount:       { type: DataTypes.INTEGER, defaultValue: 0 },
  wrongCount:         { type: DataTypes.INTEGER, defaultValue: 0 },
  unattemptedCount:   { type: DataTypes.INTEGER, defaultValue: 0 },
  sectionScores:      { type: DataTypes.JSONB },
  isCompleted:        { type: DataTypes.BOOLEAN, defaultValue: false },
}, { ...baseOpts, modelName: 'ExamAttempt', tableName: 'exam_attempts' });

// ─── PaperBookmark ────────────────────────────────────────────────────────────
export class PaperBookmark extends Model {
  declare id: string;
  declare userId: string;
  declare paperId: string;
}
PaperBookmark.init({
  id:      { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId:  { type: DataTypes.UUID, allowNull: false },
  paperId: { type: DataTypes.UUID, allowNull: false },
}, { ...baseOpts, modelName: 'PaperBookmark', tableName: 'paper_bookmarks',
    indexes: [{ unique: true, fields: ['user_id', 'paper_id'] }] });

// ─── PaperRequest (upvote board) ──────────────────────────────────────────────
export class PaperRequest extends Model {
  declare id: string;
  declare title: string;
  declare description: string;
  declare category: string;
  declare examType: string;
  declare year: number;
  declare subject: string;
  declare requestedBy: string;
  declare requesterName: string;
  declare upvoteCount: number;
  declare upvotedBy: string[];
  declare status: string;
}
PaperRequest.init({
  id:             { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  title:          { type: DataTypes.STRING(500), allowNull: false },
  description:    { type: DataTypes.TEXT },
  category:       { type: DataTypes.STRING(100) },
  examType:       { type: DataTypes.STRING(100) },
  year:           { type: DataTypes.INTEGER },
  subject:        { type: DataTypes.STRING(100) },
  requestedBy:    { type: DataTypes.UUID },
  requesterName:  { type: DataTypes.STRING(200), defaultValue: 'Anonymous' },
  requesterEmail: { type: DataTypes.STRING(200) },
  upvoteCount:    { type: DataTypes.INTEGER, defaultValue: 0 },
  upvotedBy:      { type: DataTypes.JSONB, defaultValue: [] },
  status:         { type: DataTypes.STRING(50), defaultValue: 'pending' },
  adminNote:      { type: DataTypes.TEXT },
}, { ...baseOpts, modelName: 'PaperRequest', tableName: 'paper_request_boards' });

// ─── Associations ─────────────────────────────────────────────────────────────
PaperCategory.hasMany(ExamType, { foreignKey: 'categoryId', as: 'examTypes' });
ExamType.belongsTo(PaperCategory, { foreignKey: 'categoryId', as: 'category' });

PaperCategory.hasMany(Paper, { foreignKey: 'categoryId', as: 'papers' });
Paper.belongsTo(PaperCategory, { foreignKey: 'categoryId', as: 'category' });

ExamType.hasMany(Paper, { foreignKey: 'examTypeId', as: 'papers' });
Paper.belongsTo(ExamType, { foreignKey: 'examTypeId', as: 'examType' });

Board.hasMany(Paper, { foreignKey: 'boardId', as: 'papers' });
Paper.belongsTo(Board, { foreignKey: 'boardId', as: 'board' });

Subject.hasMany(Paper, { foreignKey: 'subjectId', as: 'papers' });
Paper.belongsTo(Subject, { foreignKey: 'subjectId', as: 'subject' });

Paper.hasMany(PaperQuestion, { foreignKey: 'paperId', as: 'questions' });
PaperQuestion.belongsTo(Paper, { foreignKey: 'paperId', as: 'paper' });

Paper.hasMany(ExamAttempt, { foreignKey: 'paperId', as: 'attempts' });
ExamAttempt.belongsTo(Paper, { foreignKey: 'paperId', as: 'paper' });

Paper.hasMany(PaperBookmark, { foreignKey: 'paperId', as: 'bookmarks' });
PaperBookmark.belongsTo(Paper, { foreignKey: 'paperId', as: 'paper' });

export const paperModels = { PaperCategory, Board, Subject, ExamType, Paper, PaperQuestion, ExamAttempt, PaperBookmark, PaperRequest };
export default paperModels;
