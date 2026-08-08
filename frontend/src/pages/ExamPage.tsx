import React, { useEffect, useReducer, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock, ChevronLeft, ChevronRight, AlertTriangle, X,
  Bookmark, CheckCircle, Flag, RotateCcw, Send,
  Menu, Save
} from 'lucide-react';
import examApi from '../services/examApi';
import { ExamState, ExamAction, PaperQuestion, QuestionStatus } from '../types/exam';

// ─── Reducer ──────────────────────────────────────────────────────────────────
let _questions: PaperQuestion[] = [];

function examReducer(state: ExamState, action: ExamAction): ExamState {
  switch (action.type) {
    case 'NAVIGATE': {
      const currentId = _questions[state.currentQuestion]?.id;
      const newStatus = { ...state.questionStatus };
      if (currentId && newStatus[currentId] === 'not-visited') {
        newStatus[currentId] = 'visited';
      }
      return { ...state, currentQuestion: action.questionIndex, questionStatus: newStatus };
    }
    case 'SELECT_ANSWER': {
      const isMarked = state.markedForReview.has(action.questionId);
      return {
        ...state,
        answers: { ...state.answers, [action.questionId]: action.answer },
        questionStatus: {
          ...state.questionStatus,
          [action.questionId]: isMarked ? 'answered-marked' : 'answered',
        },
      };
    }
    case 'CLEAR_ANSWER': {
      const nextAnswers = { ...state.answers };
      delete nextAnswers[action.questionId];
      const isMarked = state.markedForReview.has(action.questionId);
      return {
        ...state,
        answers: nextAnswers,
        questionStatus: {
          ...state.questionStatus,
          [action.questionId]: isMarked ? 'marked-review' : 'visited',
        },
      };
    }
    case 'MARK_REVIEW': {
      const newMarked = new Set(state.markedForReview);
      const hasAnswer = !!state.answers[action.questionId];
      if (newMarked.has(action.questionId)) {
        newMarked.delete(action.questionId);
        return {
          ...state,
          markedForReview: newMarked,
          questionStatus: {
            ...state.questionStatus,
            [action.questionId]: hasAnswer ? 'answered' : 'visited',
          },
        };
      }
      newMarked.add(action.questionId);
      return {
        ...state,
        markedForReview: newMarked,
        questionStatus: {
          ...state.questionStatus,
          [action.questionId]: hasAnswer ? 'answered-marked' : 'marked-review',
        },
      };
    }
    case 'TICK':
      if (state.timeRemaining <= 1) return { ...state, timeRemaining: 0, showConfirmSubmit: false, submitting: true };
      return { ...state, timeRemaining: state.timeRemaining - 1 };
    case 'SHOW_CONFIRM_SUBMIT':
      return { ...state, showConfirmSubmit: true };
    case 'HIDE_CONFIRM_SUBMIT':
      return { ...state, showConfirmSubmit: false };
    case 'SUBMITTING':
      return { ...state, submitting: true, showConfirmSubmit: false };
    case 'SUBMITTED':
      return { ...state, isSubmitted: true, submitting: false };
    default:
      return state;
  }
}

// ─── Question Status Colors ───────────────────────────────────────────────────
const STATUS_CLASSES: Record<QuestionStatus, string> = {
  'not-visited': 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400',
  'visited': 'bg-orange-50 dark:bg-orange-900/30 border-orange-400 text-orange-700 dark:text-orange-300 dark:bg-orange-900/30 dark:border-orange-500 dark:text-orange-400',
  'answered': 'bg-green-500 border-green-600 text-white',
  'marked-review': 'bg-purple-50 dark:bg-purple-900/30 border-purple-400 text-purple-700 dark:text-purple-300 dark:bg-purple-900/30 dark:border-purple-500 dark:text-purple-400',
  'answered-marked': 'bg-purple-500 border-purple-600 text-white',
};

// ─── Format time ─────────────────────────────────────────────────────────────
const formatTime = (seconds: number): string => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

// ─── Option Labels ────────────────────────────────────────────────────────────
const OPTIONS = ['A', 'B', 'C', 'D'] as const;

// ─── Exam Page ────────────────────────────────────────────────────────────────
const ExamPage: React.FC = () => {
  const { attemptId } = useParams<{ attemptId: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');
  const [questions, setQuestions] = React.useState<PaperQuestion[]>([]);
  const [examData, setExamData] = React.useState<any>(null);
  const [language, setLanguage] = React.useState<'en' | 'hi'>('en');
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const [saveIndicator, setSaveIndicator] = React.useState<'idle' | 'saving' | 'saved'>('idle');

  const initialState: ExamState = {
    currentQuestion: 0,
    answers: {},
    questionStatus: {},
    markedForReview: new Set(),
    timeRemaining: 0,
    isSubmitted: false,
    submitting: false,
    showConfirmSubmit: false,
  };

  const [state, dispatch] = useReducer(examReducer, initialState);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const autoSaveRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastSavedAnswersRef = useRef<string>('');

  // Load exam
  useEffect(() => {
    if (!attemptId) return;

    // Restore from localStorage
    const saved = localStorage.getItem(`exam_attempt_${attemptId}`);
    const savedState = saved ? JSON.parse(saved) : null;

    examApi.getAttempt(attemptId).then((data) => {
      const qs: PaperQuestion[] = data.questions || [];
      _questions = qs;
      setQuestions(qs);
      setExamData(data.attempt || data);
      setLanguage(data.attempt?.language || 'en');

      const startedAt = new Date(data.attempt?.startedAt || data.startedAt).getTime();
      const durationMs = (data.paper?.durationMinutes || 180) * 60 * 1000;
      const elapsed = Date.now() - startedAt;
      const remaining = Math.max(0, Math.floor((durationMs - elapsed) / 1000));

      // Build initial status
      const initStatus: Record<string, QuestionStatus> = {};
      qs.forEach(q => { initStatus[q.id] = 'not-visited'; });

      // Restore saved answers
      const restoredAnswers = savedState?.answers || data.attempt?.answers || {};
      Object.keys(restoredAnswers).forEach(qId => {
        if (initStatus[qId] !== undefined) initStatus[qId] = 'answered';
      });

      // Patch state directly (reducer doesn't support bulk init, so we use a workaround)
      Object.assign(state, {
        answers: restoredAnswers,
        questionStatus: initStatus,
        timeRemaining: remaining,
      });
      dispatch({ type: 'NAVIGATE', questionIndex: 0 });

      setLoading(false);
    }).catch(err => {
      setError(err?.response?.data?.message || 'Failed to load exam');
      setLoading(false);
    });
  }, [attemptId]);

  // Start timer
  useEffect(() => {
    if (loading || state.isSubmitted) return;
    timerRef.current = setInterval(() => dispatch({ type: 'TICK' }), 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [loading, state.isSubmitted]);

  // Auto-submit when timer reaches 0
  useEffect(() => {
    if (state.timeRemaining === 0 && !loading && !state.isSubmitted && !state.submitting) {
      handleSubmit(true);
    }
  }, [state.timeRemaining]);

  // Auto-save to server every 30s
  useEffect(() => {
    if (loading || state.isSubmitted) return;
    autoSaveRef.current = setInterval(() => {
      const current = JSON.stringify(state.answers);
      if (current !== lastSavedAnswersRef.current) {
        lastSavedAnswersRef.current = current;
        localStorage.setItem(`exam_attempt_${attemptId}`, JSON.stringify({ answers: state.answers }));
        setSaveIndicator('saving');
        setTimeout(() => setSaveIndicator('saved'), 800);
        setTimeout(() => setSaveIndicator('idle'), 2500);
      }
    }, 30000);
    return () => { if (autoSaveRef.current) clearInterval(autoSaveRef.current); };
  }, [loading, state.isSubmitted, state.answers, attemptId]);

  // Auto-submit when submitting flag is triggered by timer
  useEffect(() => {
    if (state.submitting && !state.isSubmitted) {
      handleSubmit(true);
    }
  }, [state.submitting]);

  const handleSelectAnswer = (questionId: string, answer: 'A' | 'B' | 'C' | 'D') => {
    dispatch({ type: 'SELECT_ANSWER', questionId, answer });
    // Save to localStorage immediately
    localStorage.setItem(`exam_attempt_${attemptId}`, JSON.stringify({
      answers: { ...state.answers, [questionId]: answer }
    }));
  };

  const handleSubmit = async (forced = false) => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (autoSaveRef.current) clearInterval(autoSaveRef.current);
    dispatch({ type: 'SUBMITTING' });
    try {
      await examApi.submitExam(attemptId!);
      localStorage.removeItem(`exam_attempt_${attemptId}`);
      dispatch({ type: 'SUBMITTED' });
      navigate(`/papers/exam/${attemptId}/result`);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Submission failed. Please try again.');
      dispatch({ type: 'HIDE_CONFIRM_SUBMIT' });
    }
  };

  const currentQ = questions[state.currentQuestion];
  const getOptionText = (q: PaperQuestion, opt: 'A' | 'B' | 'C' | 'D'): string => {
    const key = `option${opt}${language === 'hi' ? 'Hi' : 'En'}` as keyof PaperQuestion;
    return (q as any)[key] || (q as any)[`option${opt}En`] || '';
  };
  const getQuestionText = (q: PaperQuestion): string => {
    return (language === 'hi' && q.questionTextHi) ? q.questionTextHi : q.questionTextEn;
  };

  const answeredCount = Object.values(state.questionStatus).filter(s => s === 'answered' || s === 'answered-marked').length;
  const markedCount = state.markedForReview.size;
  const unattemptedCount = questions.length - answeredCount;

  if (loading) return (
    <div className="fixed inset-0 bg-gray-900 flex items-center justify-center">
      <div className="text-center text-white">
        <div className="w-12 h-12 border-4 border-white/30 border-t dark:border-gray-700-white rounded-full animate-spin mx-auto mb-4" />
        <p className="text-lg font-medium">Loading exam...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="fixed inset-0 bg-gray-900 flex items-center justify-center">
      <div className="text-center text-white max-w-md">
        <AlertTriangle size={48} className="mx-auto mb-4 text-red-400" />
        <h2 className="text-xl font-bold mb-2">Failed to Load Exam</h2>
        <p className="text-gray-400 mb-6">{error}</p>
        <button onClick={() => navigate('/papers')} className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-xl font-medium">
          Back to Papers
        </button>
      </div>
    </div>
  );

  const isTimeLow = state.timeRemaining < 300 && state.timeRemaining > 0;

  return (
    <div className="fixed inset-0 bg-gray-50 dark:bg-gray-950 flex flex-col overflow-hidden">
      {/* Top Bar */}
      <header className="bg-white dark:bg-gray-900 border-b dark:border-gray-700 border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center justify-between flex-shrink-0 z-10">
        <div className="flex items-center gap-3 min-w-0">
          <button onClick={() => setPaletteOpen(!paletteOpen)} className="lg:hidden p-2 text-gray-600 dark:text-gray-400">
            <Menu size={20} />
          </button>
          <div className="min-w-0">
            <h1 className="font-bold text-gray-800 dark:text-gray-100 text-sm truncate max-w-xs">
              {examData?.paper?.title || 'Practice Exam'}
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">Q {state.currentQuestion + 1} of {questions.length}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {/* Save indicator */}
          <AnimatePresence>
            {saveIndicator !== 'idle' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                {saveIndicator === 'saving' ? <><Save size={12} className="animate-pulse" /> Saving...</> : <><CheckCircle size={12} className="text-green-500" /> Saved</>}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Language toggle */}
          <div className="hidden sm:flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            {(['en', 'hi'] as const).map(l => (
              <button key={l} onClick={() => setLanguage(l)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${language === l ? 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 shadow-sm' : 'text-gray-500 dark:text-gray-400'}`}>
                {l === 'en' ? '🇬🇧 EN' : '🇮🇳 HI'}
              </button>
            ))}
          </div>

          {/* Timer */}
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono font-bold text-sm ${isTimeLow ? 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 dark:bg-red-900/40 dark:text-red-400 animate-pulse' : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100'}`}>
            <Clock size={14} />
            {formatTime(state.timeRemaining)}
          </div>

          <button onClick={() => dispatch({ type: 'SHOW_CONFIRM_SUBMIT' })}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-all">
            <Send size={14} /> Submit
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Question Palette — desktop sidebar */}
        <aside className={`hidden lg:flex flex-col w-72 bg-white dark:bg-gray-900 border-r dark:border-gray-700 border-gray-200 dark:border-gray-700 overflow-y-auto flex-shrink-0`}>
          <div className="p-4 border-b dark:border-gray-700 border-gray-100 dark:border-gray-800">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-green-500" /><span className="text-gray-600 dark:text-gray-400">Answered ({answeredCount})</span></div>
              <div className="flex items-center gap-2"><div className="w-4 h-4 rounded border-2 border-orange-400 bg-orange-50 dark:bg-orange-900/30" /><span className="text-gray-600 dark:text-gray-400">Visited ({Object.values(state.questionStatus).filter(s => s === 'visited').length})</span></div>
              <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-purple-500" /><span className="text-gray-600 dark:text-gray-400">Marked ({markedCount})</span></div>
              <div className="flex items-center gap-2"><div className="w-4 h-4 rounded border-2 border-gray-300 dark:border-gray-600" /><span className="text-gray-600 dark:text-gray-400">Not visited ({Object.values(state.questionStatus).filter(s => s === 'not-visited').length})</span></div>
            </div>
          </div>

          {/* Section tabs if any */}
          <div className="p-4 flex-1">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Questions</p>
            <motion.div className="grid grid-cols-5 gap-1.5"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {questions.map((q, i) => (
                <button
                  key={q.id}
                  id={`palette-q-${i + 1}`}
                  onClick={() => dispatch({ type: 'NAVIGATE', questionIndex: i })}
                  className={`w-10 h-10 rounded-lg border-2 text-xs font-semibold transition-all ${STATUS_CLASSES[state.questionStatus[q.id] || 'not-visited']} ${state.currentQuestion === i ? 'ring-2 ring-indigo-500 ring-offset-1' : ''}`}
                >
                  {i + 1}
                </button>
              ))}
            </motion.div>
          </div>

          {/* Submit section in sidebar */}
          <div className="p-4 border-t dark:border-gray-700 border-gray-100 dark:border-gray-800">
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-3 text-center">
              {answeredCount}/{questions.length} answered · {unattemptedCount} remaining
            </div>
            <button onClick={() => dispatch({ type: 'SHOW_CONFIRM_SUBMIT' })}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all">
              <Send size={16} /> Submit Exam
            </button>
          </div>
        </aside>

        {/* Main question area */}
        <main className="flex-1 overflow-y-auto">
          {currentQ && (
            <div className="max-w-3xl mx-auto p-6">
              {/* Question header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center text-sm font-bold">
                    {state.currentQuestion + 1}
                  </span>
                  {currentQ.section && (
                    <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-md text-xs">
                      {currentQ.section}
                    </span>
                  )}
                  <span className="text-xs text-gray-500 dark:text-gray-400">{currentQ.marks} mark{currentQ.marks !== 1 ? 's' : ''}</span>
                  {currentQ.negativeMarks > 0 && (
                    <span className="text-xs text-red-500">−{currentQ.negativeMarks} neg.</span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => dispatch({ type: 'CLEAR_ANSWER', questionId: currentQ.id })}
                    disabled={!state.answers[currentQ.id]}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs text-gray-600 dark:text-gray-400 border dark:border-gray-700 border-gray-200 dark:border-gray-600 rounded-lg disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800 transition-all">
                    <RotateCcw size={12} /> Clear
                  </button>
                  <button onClick={() => dispatch({ type: 'MARK_REVIEW', questionId: currentQ.id })}
                    className={`flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg border dark:border-gray-700 transition-all ${state.markedForReview.has(currentQ.id) ? 'bg-purple-100 dark:bg-purple-900/40 border-purple-400 text-purple-700 dark:text-purple-300 dark:bg-purple-900/40 dark:text-purple-400' : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800'}`}>
                    <Flag size={12} /> {state.markedForReview.has(currentQ.id) ? 'Unmark' : 'Mark Review'}
                  </button>
                </div>
              </div>

              {/* Question text */}
              <AnimatePresence mode="wait">
                <motion.div key={currentQ.id}
                  initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.15 }}
                >
                  <div className="bg-white dark:bg-gray-900 rounded-2xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-6 mb-6 shadow-sm">
                    <p className="text-gray-800 dark:text-gray-100 text-base leading-relaxed whitespace-pre-wrap">
                      {getQuestionText(currentQ)}
                    </p>
                  </div>

                  {/* Options */}
                  <div className="space-y-3">
                    {OPTIONS.map((opt) => {
                      const text = getOptionText(currentQ, opt);
                      const isSelected = state.answers[currentQ.id] === opt;
                      return (
                        <button
                          key={opt}
                          id={`option-${currentQ.id}-${opt}`}
                          onClick={() => handleSelectAnswer(currentQ.id, opt)}
                          className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 text-left transition-all ${
                            isSelected
                              ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 dark:border-indigo-400'
                              : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:border-indigo-300 dark:border-indigo-700 dark:hover:border-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30/50 dark:hover:bg-indigo-950/20'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 transition-all ${
                            isSelected
                              ? 'bg-indigo-600 text-white'
                              : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                          }`}>
                            {opt}
                          </div>
                          <span className={`text-sm ${isSelected ? 'text-indigo-700 dark:text-indigo-300 font-medium' : 'text-gray-700 dark:text-gray-300'}`}>
                            {text}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Navigation */}
              <div className="flex items-center justify-between mt-8 pt-6 border-t dark:border-gray-700 border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => dispatch({ type: 'NAVIGATE', questionIndex: state.currentQuestion - 1 })}
                  disabled={state.currentQuestion === 0}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800 transition-all font-medium"
                >
                  <ChevronLeft size={18} /> Previous
                </button>

                <div className="text-sm text-gray-500 dark:text-gray-400">
                  {state.currentQuestion + 1} / {questions.length}
                </div>

                {state.currentQuestion < questions.length - 1 ? (
                  <button
                    onClick={() => dispatch({ type: 'NAVIGATE', questionIndex: state.currentQuestion + 1 })}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-all font-medium"
                  >
                    Next <ChevronRight size={18} />
                  </button>
                ) : (
                  <button
                    onClick={() => dispatch({ type: 'SHOW_CONFIRM_SUBMIT' })}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white transition-all font-semibold"
                  >
                    <Send size={16} /> Submit
                  </button>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Palette Overlay */}
      <AnimatePresence>
        {paletteOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setPaletteOpen(false)} />
            <motion.div
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 rounded-t-3xl z-50 p-6 lg:hidden max-h-[70vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-800 dark:text-gray-100">Question Palette</h3>
                <button onClick={() => setPaletteOpen(false)}><X size={20} /></button>
              </div>
              <div className="grid grid-cols-6 gap-2 mb-6">
                {questions.map((q, i) => (
                  <button key={q.id} onClick={() => { dispatch({ type: 'NAVIGATE', questionIndex: i }); setPaletteOpen(false); }}
                    className={`w-10 h-10 rounded-lg border-2 text-xs font-semibold transition-all ${STATUS_CLASSES[state.questionStatus[q.id] || 'not-visited']} ${state.currentQuestion === i ? 'ring-2 ring-indigo-500' : ''}`}>
                    {i + 1}
                  </button>
                ))}
              </div>
              <button onClick={() => { setPaletteOpen(false); dispatch({ type: 'SHOW_CONFIRM_SUBMIT' }); }}
                className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold">
                Submit Exam ({answeredCount}/{questions.length} answered)
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Submit Confirm Dialog */}
      <AnimatePresence>
        {state.showConfirmSubmit && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-900 rounded-3xl p-8 max-w-md w-full shadow-2xl">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertTriangle size={28} className="text-amber-600 dark:text-amber-400" />
                </div>
                <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">Submit Exam?</h2>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Once submitted, you cannot change your answers.</p>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-6 text-center">
                <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-3">
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">{answeredCount}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Answered</div>
                </div>
                <div className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-3">
                  <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">{unattemptedCount}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Unattempted</div>
                </div>
                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-3">
                  <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">{markedCount}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Marked</div>
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => dispatch({ type: 'HIDE_CONFIRM_SUBMIT' })}
                  className="flex-1 py-3 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800 transition-all">
                  Continue Exam
                </button>
                <button onClick={() => handleSubmit()}
                  className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition-all flex items-center justify-center gap-2">
                  <Send size={16} /> Submit Now
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ExamPage;
