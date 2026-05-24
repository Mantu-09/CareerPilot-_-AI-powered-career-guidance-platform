import PaperCategory from './PaperCategory.model';
import Board from './Board.model';
import ExamType from './ExamType.model';
import Subject from './Subject.model';
import Paper from './Paper.model';
import PaperDownload from './PaperDownload.model';
import SavedPaper from './SavedPaper.model';
import PaperRating from './PaperRating.model';
import PaperQuestion from './PaperQuestion.model';
import ExamAttempt from './ExamAttempt.model';
import PaperBookmark from './PaperBookmark.model';
import PaperRequest from './PaperRequest.model';

// ============================================================
// Define Associations
// ============================================================

// Category -> ExamType (One-to-Many)
PaperCategory.hasMany(ExamType, {
  foreignKey: 'categoryId',
  as: 'examTypes',
});
ExamType.belongsTo(PaperCategory, {
  foreignKey: 'categoryId',
  as: 'category',
});

// Category -> Paper (One-to-Many)
PaperCategory.hasMany(Paper, {
  foreignKey: 'categoryId',
  as: 'papers',
});
Paper.belongsTo(PaperCategory, {
  foreignKey: 'categoryId',
  as: 'category',
});

// ExamType -> Paper (One-to-Many)
ExamType.hasMany(Paper, {
  foreignKey: 'examTypeId',
  as: 'papers',
});
Paper.belongsTo(ExamType, {
  foreignKey: 'examTypeId',
  as: 'examType',
});

// Board -> Paper (One-to-Many)
Board.hasMany(Paper, {
  foreignKey: 'boardId',
  as: 'papers',
});
Paper.belongsTo(Board, {
  foreignKey: 'boardId',
  as: 'board',
});

// Subject -> Paper (One-to-Many)
Subject.hasMany(Paper, {
  foreignKey: 'subjectId',
  as: 'papers',
});
Paper.belongsTo(Subject, {
  foreignKey: 'subjectId',
  as: 'subject',
});

// Paper -> PaperDownload (One-to-Many)
Paper.hasMany(PaperDownload, {
  foreignKey: 'paperId',
  as: 'downloads',
});
PaperDownload.belongsTo(Paper, {
  foreignKey: 'paperId',
  as: 'paper',
});

// Paper -> SavedPaper (One-to-Many)
Paper.hasMany(SavedPaper, {
  foreignKey: 'paperId',
  as: 'savedBy',
});
SavedPaper.belongsTo(Paper, {
  foreignKey: 'paperId',
  as: 'paper',
});

// Paper -> PaperRating (One-to-Many)
Paper.hasMany(PaperRating, {
  foreignKey: 'paperId',
  as: 'ratings',
});
PaperRating.belongsTo(Paper, {
  foreignKey: 'paperId',
  as: 'paper',
});

// Paper -> PaperQuestion (One-to-Many)
Paper.hasMany(PaperQuestion, {
  foreignKey: 'paperId',
  as: 'questions',
});
PaperQuestion.belongsTo(Paper, {
  foreignKey: 'paperId',
  as: 'paper',
});

// Paper -> ExamAttempt (One-to-Many)
Paper.hasMany(ExamAttempt, {
  foreignKey: 'paperId',
  as: 'attempts',
});
ExamAttempt.belongsTo(Paper, {
  foreignKey: 'paperId',
  as: 'paper',
});

// Paper -> PaperBookmark (One-to-Many)
Paper.hasMany(PaperBookmark, {
  foreignKey: 'paperId',
  as: 'bookmarks',
});
PaperBookmark.belongsTo(Paper, {
  foreignKey: 'paperId',
  as: 'paper',
});

export {
  PaperCategory,
  Board,
  ExamType,
  Subject,
  Paper,
  PaperDownload,
  SavedPaper,
  PaperRating,
  PaperQuestion,
  ExamAttempt,
  PaperBookmark,
  PaperRequest,
};

export default {
  PaperCategory,
  Board,
  ExamType,
  Subject,
  Paper,
  PaperDownload,
  SavedPaper,
  PaperRating,
  PaperQuestion,
  ExamAttempt,
  PaperBookmark,
  PaperRequest,
};
