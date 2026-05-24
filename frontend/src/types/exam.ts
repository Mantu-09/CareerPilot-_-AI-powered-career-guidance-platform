// Exam-related TypeScript types

export type QuestionStatus =
  | 'not-visited'
  | 'visited'
  | 'answered'
  | 'marked-review'
  | 'answered-marked';

export interface PaperQuestion {
  id: string;
  questionNumber: number;
  questionTextEn: string;
  questionTextHi?: string;
  optionAEn: string;
  optionBEn: string;
  optionCEn: string;
  optionDEn: string;
  optionAHi?: string;
  optionBHi?: string;
  optionCHi?: string;
  optionDHi?: string;
  correctOption?: 'A' | 'B' | 'C' | 'D'; // only visible after submission
  explanationEn?: string;
  explanationHi?: string;
  marks: number;
  negativeMarks: number;
  section?: string;
}

export interface ExamState {
  currentQuestion: number;
  answers: Record<string, 'A' | 'B' | 'C' | 'D'>;
  questionStatus: Record<string, QuestionStatus>;
  markedForReview: Set<string>;
  timeRemaining: number;
  isSubmitted: boolean;
  submitting: boolean;
  showConfirmSubmit: boolean;
}

export type ExamAction =
  | { type: 'NAVIGATE'; questionIndex: number }
  | { type: 'SELECT_ANSWER'; questionId: string; answer: 'A' | 'B' | 'C' | 'D' }
  | { type: 'CLEAR_ANSWER'; questionId: string }
  | { type: 'MARK_REVIEW'; questionId: string }
  | { type: 'TICK' }
  | { type: 'SHOW_CONFIRM_SUBMIT' }
  | { type: 'HIDE_CONFIRM_SUBMIT' }
  | { type: 'SUBMITTING' }
  | { type: 'SUBMITTED' };

export interface SectionScore {
  score: number;
  totalMarks: number;
  correct: number;
  wrong: number;
  unattempted: number;
}

export interface ExamResult {
  id: string;
  userId: string;
  paperId: string;
  language: 'en' | 'hi';
  startedAt: string;
  submittedAt: string;
  totalTimeSeconds?: number;
  answers: Record<string, string>;
  score: number;
  totalMarks: number;
  correctCount: number;
  wrongCount: number;
  unattemptedCount: number;
  percentage?: number;
  grade?: string;
  sectionScores?: Record<string, SectionScore>;
  isCompleted: boolean;
  paper?: {
    id: string;
    title: string;
    year: number;
    durationMinutes?: number;
    category?: { slug: string; name: string };
    subject?: { name: string };
    examType?: { name: string };
    board?: { shortName: string };
  };
  questions?: PaperQuestion[];
}

export interface ExamAttemptSummary {
  id: string;
  paperId: string;
  paper: {
    title: string;
    year: number;
    subject?: { name: string };
    category?: { name: string };
  };
  score: number;
  totalMarks: number;
  percentage: number;
  grade: string;
  correctCount: number;
  wrongCount: number;
  unattemptedCount: number;
  totalTimeSeconds?: number;
  submittedAt: string;
  isCompleted: boolean;
  language: 'en' | 'hi';
}
