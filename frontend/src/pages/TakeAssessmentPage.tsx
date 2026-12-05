import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  Clock,
  Lightbulb,
  SlidersHorizontal,
  CheckCircle2,
  AlertTriangle,
  Target,
  Loader2,
} from 'lucide-react';
import { assessmentApi } from '../services/assessmentApi';

// ─── Constants ────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'careerpilot_assessment_v1';
const SECTION_NAMES = ['Career Interests', 'Aptitude Snapshot', 'Learning Style', 'Work Values'];
const SECTION_ICONS = [Brain, Target, Lightbulb, SlidersHorizontal];
const LIKERT_LABELS = ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'];
const APTITUDE_TIMER_SECONDS = 20 * 60; // 20 minutes

// ─── Question Data ────────────────────────────────────────────────────────────

// SECTION 1 — RIASEC (12 questions, 2 per dimension)
interface RiasecQuestion { id: string; text: string; dimension: 'R' | 'I' | 'A' | 'S' | 'E' | 'C' }
const RIASEC_QUESTIONS: RiasecQuestion[] = [
  { id: 'r1', text: 'I enjoy fixing or building things with my hands', dimension: 'R' },
  { id: 'r2', text: 'I like working with tools, machines, or physical materials', dimension: 'R' },
  { id: 'i1', text: 'I enjoy solving complex puzzles or brain teasers', dimension: 'I' },
  { id: 'i2', text: 'I like conducting experiments or researching topics deeply', dimension: 'I' },
  { id: 'a1', text: 'I enjoy creative activities like drawing, writing, or designing', dimension: 'A' },
  { id: 'a2', text: 'I like expressing myself through art, music, or storytelling', dimension: 'A' },
  { id: 's1', text: 'I enjoy helping, teaching, or counseling others', dimension: 'S' },
  { id: 's2', text: 'I like working in teams and resolving conflicts between people', dimension: 'S' },
  { id: 'e1', text: 'I enjoy leading groups and persuading people', dimension: 'E' },
  { id: 'e2', text: 'I like starting projects, businesses, or taking charge of situations', dimension: 'E' },
  { id: 'c1', text: 'I enjoy organizing files, data, or working with spreadsheets', dimension: 'C' },
  { id: 'c2', text: 'I like following clear procedures and maintaining detailed records', dimension: 'C' },
];

// SECTION 2 — Aptitude (15 questions: 5 logical, 5 verbal, 5 numerical)
interface AptitudeQuestion { id: string; type: 'logical' | 'verbal' | 'numerical'; question: string; options: string[]; correct: number }
const APTITUDE_QUESTIONS: AptitudeQuestion[] = [
  // Logical (5)
  { id: 'ap_l1', type: 'logical', question: 'Complete the series: 1, 4, 9, 16, 25, ?', options: ['30', '32', '34', '36'], correct: 3 },
  { id: 'ap_l2', type: 'logical', question: 'If all roses are flowers and all flowers are plants, then:', options: ['All plants are roses', 'All roses are plants', 'Some plants are roses', 'No roses are plants'], correct: 1 },
  { id: 'ap_l3', type: 'logical', question: 'What comes next? A, C, F, J, O, ?', options: ['S', 'T', 'U', 'V'], correct: 2 },
  { id: 'ap_l4', type: 'logical', question: 'Find the odd one out: 3, 5, 11, 14, 17, 21', options: ['3', '5', '14', '21'], correct: 2 },
  { id: 'ap_l5', type: 'logical', question: 'Bird : Nest :: Dog : ?', options: ['Kennel', 'Burrow', 'Den', 'Stable'], correct: 0 },
  // Verbal (5)
  { id: 'ap_v1', type: 'verbal', question: 'Choose the synonym of "HAPPY":', options: ['Sad', 'Joyful', 'Angry', 'Tired'], correct: 1 },
  { id: 'ap_v2', type: 'verbal', question: 'Choose the antonym of "COURAGE":', options: ['Bravery', 'Valor', 'Cowardice', 'Strength'], correct: 2 },
  { id: 'ap_v3', type: 'verbal', question: 'Complete the analogy: Doctor : Hospital :: Teacher : ?', options: ['Student', 'School', 'Book', 'Class'], correct: 1 },
  { id: 'ap_v4', type: 'verbal', question: 'Identify the correctly spelled word:', options: ['Occurence', 'Occurrence', 'Ocurrence', 'Occurrance'], correct: 1 },
  { id: 'ap_v5', type: 'verbal', question: 'What does "EPHEMERAL" mean?', options: ['Lasting for a very short time', 'Extremely important', 'Very beautiful', 'Highly intellectual'], correct: 0 },
  // Numerical (5)
  { id: 'ap_n1', type: 'numerical', question: 'If a book costs ₹450 after a 10% discount, what was its original price?', options: ['₹495', '₹500', '₹505', '₹510'], correct: 1 },
  { id: 'ap_n2', type: 'numerical', question: 'What is 15% of 240?', options: ['32', '34', '36', '38'], correct: 2 },
  { id: 'ap_n3', type: 'numerical', question: 'A train travels 60 km in 40 minutes. What is its speed in km/h?', options: ['80 km/h', '90 km/h', '100 km/h', '110 km/h'], correct: 1 },
  { id: 'ap_n4', type: 'numerical', question: 'If 5x + 3 = 23, what is the value of x?', options: ['2', '3', '4', '5'], correct: 2 },
  { id: 'ap_n5', type: 'numerical', question: 'The average of 5 numbers is 20. If one number is 30, what is the average of the remaining 4?', options: ['15', '17.5', '18', '20'], correct: 1 },
];

// SECTION 3 — Learning Style (8 questions)
interface LearningStyleQuestion { id: string; question: string; options: { label: string; style: 'visual' | 'auditory' | 'kinesthetic' | 'readwrite' }[] }
const LEARNING_STYLE_QUESTIONS: LearningStyleQuestion[] = [
  { id: 'ls1', question: 'When learning something new, I prefer:', options: [
    { label: 'Watching a video or diagram', style: 'visual' },
    { label: 'Listening to a podcast or lecture', style: 'auditory' },
    { label: 'Trying it out hands-on', style: 'kinesthetic' },
    { label: 'Reading a textbook or article', style: 'readwrite' },
  ]},
  { id: 'ls2', question: 'I remember information best when I:', options: [
    { label: 'See it in charts or pictures', style: 'visual' },
    { label: 'Hear it explained aloud', style: 'auditory' },
    { label: 'Practice or do it physically', style: 'kinesthetic' },
    { label: 'Write it down in notes', style: 'readwrite' },
  ]},
  { id: 'ls3', question: 'When solving a problem, I usually:', options: [
    { label: 'Draw a picture or map it out', style: 'visual' },
    { label: 'Talk through it with someone', style: 'auditory' },
    { label: 'Build a prototype or test it', style: 'kinesthetic' },
    { label: 'List the steps in writing', style: 'readwrite' },
  ]},
  { id: 'ls4', question: 'In a group project, I prefer to:', options: [
    { label: 'Create the presentation slides', style: 'visual' },
    { label: 'Lead the discussion', style: 'auditory' },
    { label: 'Handle the hands-on demo', style: 'kinesthetic' },
    { label: 'Write the report', style: 'readwrite' },
  ]},
  { id: 'ls5', question: 'My ideal study environment involves:', options: [
    { label: 'Color-coded notes and highlighters', style: 'visual' },
    { label: 'Study groups and verbal discussions', style: 'auditory' },
    { label: 'Walking around or using fidget tools', style: 'kinesthetic' },
    { label: 'Summarizing chapters in my own words', style: 'readwrite' },
  ]},
  { id: 'ls6', question: 'When giving directions, I tend to:', options: [
    { label: 'Draw a map or show on Google Maps', style: 'visual' },
    { label: 'Explain verbally with landmarks', style: 'auditory' },
    { label: 'Walk with the person to show the way', style: 'kinesthetic' },
    { label: 'Write step-by-step instructions', style: 'readwrite' },
  ]},
  { id: 'ls7', question: 'I find it easiest to follow:', options: [
    { label: 'Infographics and diagrams', style: 'visual' },
    { label: 'Audio instructions or voice notes', style: 'auditory' },
    { label: 'Live demonstrations', style: 'kinesthetic' },
    { label: 'Written manuals or guides', style: 'readwrite' },
  ]},
  { id: 'ls8', question: 'When preparing for exams, I:', options: [
    { label: 'Make mind maps and flowcharts', style: 'visual' },
    { label: 'Record myself and listen back', style: 'auditory' },
    { label: 'Practice problems and mock tests', style: 'kinesthetic' },
    { label: 'Re-read and rewrite key concepts', style: 'readwrite' },
  ]},
];

// SECTION 4 — Work Values (6 sliders)
interface WorkValueSlider { id: string; leftLabel: string; rightLabel: string; defaultValue: number }
const WORK_VALUE_SLIDERS: WorkValueSlider[] = [
  { id: 'wv1', leftLabel: 'Stability', rightLabel: 'Growth', defaultValue: 50 },
  { id: 'wv2', leftLabel: 'Solo work', rightLabel: 'Team collaboration', defaultValue: 50 },
  { id: 'wv3', leftLabel: 'Structured', rightLabel: 'Creative freedom', defaultValue: 50 },
  { id: 'wv4', leftLabel: 'Indoors', rightLabel: 'Outdoors', defaultValue: 50 },
  { id: 'wv5', leftLabel: 'Fixed hours', rightLabel: 'Flexible', defaultValue: 50 },
  { id: 'wv6', leftLabel: 'Domestic', rightLabel: 'International opportunities', defaultValue: 50 },
];

// ─── Types ────────────────────────────────────────────────────────────────────

interface AssessmentState {
  currentSection: number;
  riasec: Record<string, number>;
  aptitude: Record<string, number>;
  aptitudeTimeLeft: number;
  learningStyle: Record<string, string>;
  workValues: Record<string, number>;
  completedSections: boolean[];
}

const DEFAULT_STATE: AssessmentState = {
  currentSection: 0,
  riasec: {},
  aptitude: {},
  aptitudeTimeLeft: APTITUDE_TIMER_SECONDS,
  learningStyle: {},
  workValues: Object.fromEntries(WORK_VALUE_SLIDERS.map((s) => [s.id, s.defaultValue])),
  completedSections: [false, false, false, false],
};

// ─── Component ────────────────────────────────────────────────────────────────

const TakeAssessmentPage: React.FC = () => {
  const navigate = useNavigate();
  const [state, setState] = useState<AssessmentState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as AssessmentState;
    } catch { /* ignore parse errors */ }
    return { ...DEFAULT_STATE };
  });
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Auto-save to localStorage on every state change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // ─── Aptitude Timer ───────────────────────────────────────────────────────
  useEffect(() => {
    if (state.currentSection === 1 && !state.completedSections[1] && state.aptitudeTimeLeft > 0) {
      timerRef.current = setInterval(() => {
        setState((prev) => {
          const newTime = prev.aptitudeTimeLeft - 1;
          if (newTime <= 0) {
            // Auto-advance when timer expires
            if (timerRef.current) clearInterval(timerRef.current);
            return {
              ...prev,
              aptitudeTimeLeft: 0,
              completedSections: prev.completedSections.map((c, i) => (i === 1 ? true : c)),
              currentSection: 2,
            };
          }
          return { ...prev, aptitudeTimeLeft: newTime };
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [state.currentSection, state.completedSections, state.aptitudeTimeLeft]);

  // ─── Handlers ─────────────────────────────────────────────────────────────
  const setRiasec = useCallback((qId: string, value: number) => {
    setState((p) => ({ ...p, riasec: { ...p.riasec, [qId]: value } }));
  }, []);

  const setAptitude = useCallback((qId: string, value: number) => {
    setState((p) => ({ ...p, aptitude: { ...p.aptitude, [qId]: value } }));
  }, []);

  const setLearning = useCallback((qId: string, style: string) => {
    setState((p) => ({ ...p, learningStyle: { ...p.learningStyle, [qId]: style } }));
  }, []);

  const setWorkValue = useCallback((id: string, value: number) => {
    setState((p) => ({ ...p, workValues: { ...p.workValues, [id]: value } }));
  }, []);

  const canAdvance = (): boolean => {
    switch (state.currentSection) {
      case 0: return Object.keys(state.riasec).length === RIASEC_QUESTIONS.length;
      case 1: return Object.keys(state.aptitude).length === APTITUDE_QUESTIONS.length || state.aptitudeTimeLeft <= 0;
      case 2: return Object.keys(state.learningStyle).length === LEARNING_STYLE_QUESTIONS.length;
      case 3: return true; // sliders always have values
      default: return false;
    }
  };

  const goNext = () => {
    if (state.currentSection < 3) {
      setState((p) => ({
        ...p,
        completedSections: p.completedSections.map((c, i) => (i === p.currentSection ? true : c)),
        currentSection: p.currentSection + 1,
      }));
    }
  };

  const goBack = () => {
    if (state.currentSection > 0) {
      setState((p) => ({ ...p, currentSection: p.currentSection - 1 }));
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);

    // Build results object and save to localStorage
    const riasecScores = computeRiasecScores(state.riasec);
    const aptitudeScores = computeAptitudeScores(state.aptitude);
    const learningStyle = computeLearningStyle(state.learningStyle);
    const workValues = { ...state.workValues };

    const results = { riasecScores, aptitudeScores, learningStyle, workValues, completedAt: new Date().toISOString() };
    localStorage.setItem(STORAGE_KEY + '_results', JSON.stringify(results));

    // Sync to backend only when authenticated; localStorage holds full guest results
    const hasAuthToken = Boolean(localStorage.getItem('token') || localStorage.getItem('authToken'));
    if (hasAuthToken) {
      try {
        const startRes = await assessmentApi.startAssessment('holland');
        const attemptId = startRes.data?.attemptId;
        if (attemptId) {
          const backendResponses: Record<string, number> = {};
          Object.entries(state.riasec).forEach(([key, val]) => {
            backendResponses[key] = val;
          });
          Object.entries(state.aptitude).forEach(([key, val]) => {
            backendResponses[key] = val;
          });
          await assessmentApi.submitAssessment(attemptId, backendResponses, 0);
        }
      } catch {
        // Backend save failed — results still available from localStorage
        console.warn('Backend save failed — results saved locally');
      }
    }

    setSubmitting(false);
    navigate('/assessment/results');
  };

  // ─── Render ───────────────────────────────────────────────────────────────
  const totalProgress = (() => {
    const sectionWeights = [0.25, 0.25, 0.25, 0.25];
    let progress = 0;
    progress += sectionWeights[0] * (Object.keys(state.riasec).length / RIASEC_QUESTIONS.length);
    progress += sectionWeights[1] * (Object.keys(state.aptitude).length / APTITUDE_QUESTIONS.length);
    progress += sectionWeights[2] * (Object.keys(state.learningStyle).length / LEARNING_STYLE_QUESTIONS.length);
    progress += sectionWeights[3] * 1; // sliders always have values
    return Math.round(progress * 100);
  })();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Top Progress Bar */}
      <div className="sticky top-0 z-50 bg-white dark:bg-gray-800 border-b dark:border-gray-700 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-3">
          {/* Section pills */}
          <div className="flex items-center gap-2 mb-3">
            {SECTION_NAMES.map((name, i) => {
              const Icon = SECTION_ICONS[i];
              const isActive = state.currentSection === i;
              const isDone = state.completedSections[i];
              return (
                <button
                  key={i}
                  onClick={() => {
                    // Allow jumping back to completed sections, or the next uncompleted one
                    if (isDone || i <= state.currentSection) setState((p) => ({ ...p, currentSection: i }));
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-primary-600 text-white shadow-md'
                      : isDone
                      ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                  }`}
                >
                  {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">{name}</span>
                  <span className="sm:hidden">{i + 1}</span>
                </button>
              );
            })}
          </div>
          {/* Progress bar */}
          <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-primary-500 to-blue-500 rounded-full"
              initial={false}
              animate={{ width: `${totalProgress}%` }}
              transition={{ duration: 0.4, ease: 'easeInOut' }}
            />
          </div>
          <p className="text-[11px] text-gray-400 dark:text-gray-500 dark:text-gray-400 mt-1 text-right">{totalProgress}% complete</p>
        </div>
      </div>

      {/* Content Area */}
      <div className="max-w-3xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={state.currentSection}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3 }}
          >
            {state.currentSection === 0 && (
              <Section1Riasec answers={state.riasec} onAnswer={setRiasec} />
            )}
            {state.currentSection === 1 && (
              <Section2Aptitude
                answers={state.aptitude}
                onAnswer={setAptitude}
                timeLeft={state.aptitudeTimeLeft}
              />
            )}
            {state.currentSection === 2 && (
              <Section3LearningStyle answers={state.learningStyle} onAnswer={setLearning} />
            )}
            {state.currentSection === 3 && (
              <Section4WorkValues values={state.workValues} onChange={setWorkValue} />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-10 pb-10">
          <button
            onClick={goBack}
            disabled={state.currentSection === 0}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border dark:border-gray-700 border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>

          {state.currentSection < 3 ? (
            <button
              onClick={goNext}
              disabled={!canAdvance()}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-blue-600 text-white hover:shadow-lg hover:shadow-primary-500/25 transition-all disabled:opacity-40 disabled:cursor-not-allowed text-sm font-semibold active:scale-[0.98]"
            >
              Next <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex items-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:shadow-lg hover:shadow-green-500/25 transition-all disabled:opacity-60 text-sm font-semibold active:scale-[0.98]"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Submitting...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" /> Submit Assessment
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Section 1: RIASEC ────────────────────────────────────────────────────────

const Section1Riasec: React.FC<{ answers: Record<string, number>; onAnswer: (id: string, v: number) => void }> = ({
  answers,
  onAnswer,
}) => (
  <div>
    <div className="mb-8">
      <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-xs font-semibold mb-3">
        <Brain className="w-3.5 h-3.5" /> Section 1 of 4
      </div>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Career Interests (RIASEC)</h2>
      <p className="text-gray-500 dark:text-gray-400 text-sm">
        Rate how much each statement describes you. There are no right or wrong answers — go with your gut!
      </p>
    </div>

    <div className="space-y-5">
      {RIASEC_QUESTIONS.map((q, idx) => (
        <motion.div
          key={q.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.03 }}
          className="bg-white dark:bg-gray-800 rounded-xl p-5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 shadow-sm"
        >
          <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mb-3">
            {idx + 1}. {q.text}
          </p>
          <div className="flex flex-wrap gap-2">
            {LIKERT_LABELS.map((label, i) => {
              const value = i + 1;
              const isSelected = answers[q.id] === value;
              return (
                <button
                  key={value}
                  onClick={() => onAnswer(q.id, value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border dark:border-gray-700 ${
                    isSelected
                      ? 'bg-primary-600 text-white border-primary-600 shadow-md shadow-primary-500/20'
                      : 'bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-primary-300 dark:hover:border-primary-600'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </motion.div>
      ))}
    </div>
  </div>
);

// ─── Section 2: Aptitude ──────────────────────────────────────────────────────

const Section2Aptitude: React.FC<{
  answers: Record<string, number>;
  onAnswer: (id: string, v: number) => void;
  timeLeft: number;
}> = ({ answers, onAnswer, timeLeft }) => {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const isUrgent = timeLeft <= 120 && timeLeft > 0;

  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-full text-xs font-semibold">
            <Target className="w-3.5 h-3.5" /> Section 2 of 4
          </div>
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold ${
              isUrgent
                ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 animate-pulse'
                : timeLeft <= 0
                ? 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                : 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
            }`}
          >
            <Clock className="w-4 h-4" />
            {timeLeft <= 0 ? 'Time up' : `${minutes}:${seconds.toString().padStart(2, '0')}`}
          </div>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Aptitude Snapshot</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          15 questions · 20 minutes · Covers logical, verbal, and numerical reasoning
        </p>
        {isUrgent && (
          <div className="mt-2 flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400">
            <AlertTriangle className="w-3.5 h-3.5" /> Less than 2 minutes remaining!
          </div>
        )}
      </div>

      <div className="space-y-5">
        {APTITUDE_QUESTIONS.map((q, idx) => (
          <div
            key={q.id}
            className="bg-white dark:bg-gray-800 rounded-xl p-5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 shadow-sm"
          >
            <div className="flex items-center gap-2 mb-2">
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                  q.type === 'logical'
                    ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400'
                    : q.type === 'verbal'
                    ? 'bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400'
                    : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                }`}
              >
                {q.type}
              </span>
            </div>
            <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mb-3">
              {idx + 1}. {q.question}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {q.options.map((opt, i) => {
                const isSelected = answers[q.id] === i;
                return (
                  <button
                    key={i}
                    onClick={() => onAnswer(q.id, i)}
                    disabled={timeLeft <= 0}
                    className={`text-left px-3 py-2 rounded-lg text-sm border dark:border-gray-700 transition-all disabled:opacity-50 ${
                      isSelected
                        ? 'bg-primary-50 dark:bg-primary-900/30 border-primary-400 dark:border-primary-500 text-primary-700 dark:text-primary-300 font-medium'
                        : 'bg-gray-50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-primary-300'
                    }`}
                  >
                    <span className="font-mono text-xs text-gray-400 mr-1.5">{String.fromCharCode(65 + i)}.</span>
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── Section 3: Learning Style ────────────────────────────────────────────────

const Section3LearningStyle: React.FC<{
  answers: Record<string, string>;
  onAnswer: (id: string, style: string) => void;
}> = ({ answers, onAnswer }) => (
  <div>
    <div className="mb-8">
      <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full text-xs font-semibold mb-3">
        <Lightbulb className="w-3.5 h-3.5" /> Section 3 of 4
      </div>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Learning Style</h2>
      <p className="text-gray-500 dark:text-gray-400 text-sm">
        Pick the option that fits you best. This helps us understand how you learn most effectively.
      </p>
    </div>

    <div className="space-y-5">
      {LEARNING_STYLE_QUESTIONS.map((q, idx) => (
        <div
          key={q.id}
          className="bg-white dark:bg-gray-800 rounded-xl p-5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 shadow-sm"
        >
          <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mb-3">
            {idx + 1}. {q.question}
          </p>
          <div className="space-y-2">
            {q.options.map((opt) => {
              const isSelected = answers[q.id] === opt.style;
              return (
                <button
                  key={opt.style}
                  onClick={() => onAnswer(q.id, opt.style)}
                  className={`w-full text-left px-4 py-2.5 rounded-lg text-sm border dark:border-gray-700 transition-all ${
                    isSelected
                      ? 'bg-green-50 dark:bg-green-900/30 border-green-400 dark:border-green-500 text-green-700 dark:text-green-300 font-medium'
                      : 'bg-gray-50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-green-300 dark:border-green-700'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  </div>
);

// ─── Section 4: Work Values ───────────────────────────────────────────────────

const Section4WorkValues: React.FC<{
  values: Record<string, number>;
  onChange: (id: string, v: number) => void;
}> = ({ values, onChange }) => (
  <div>
    <div className="mb-8">
      <div className="inline-flex items-center gap-2 px-3 py-1 bg-violet-50 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 rounded-full text-xs font-semibold mb-3">
        <SlidersHorizontal className="w-3.5 h-3.5" /> Section 4 of 4
      </div>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Work Values</h2>
      <p className="text-gray-500 dark:text-gray-400 text-sm">
        Drag each slider to show where your preference lies on the spectrum. There are no wrong answers.
      </p>
    </div>

    <div className="space-y-6">
      {WORK_VALUE_SLIDERS.map((slider) => (
        <div
          key={slider.id}
          className="bg-white dark:bg-gray-800 rounded-xl p-5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 shadow-sm"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{slider.leftLabel}</span>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{slider.rightLabel}</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={values[slider.id] ?? slider.defaultValue}
            onChange={(e) => onChange(slider.id, parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 dark:bg-gray-600 rounded-full appearance-none cursor-pointer accent-violet-600"
          />
          <div className="flex justify-between mt-1">
            <span className="text-[10px] text-gray-400">0</span>
            <span className="text-xs font-semibold text-violet-600 dark:text-violet-400">{values[slider.id] ?? 50}</span>
            <span className="text-[10px] text-gray-400">100</span>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// ─── Scoring Helpers ──────────────────────────────────────────────────────────

function computeRiasecScores(answers: Record<string, number>): Record<string, number> {
  const scores: Record<string, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  RIASEC_QUESTIONS.forEach((q) => {
    if (answers[q.id]) scores[q.dimension] += answers[q.id];
  });
  // Normalize: each dimension has 2 questions, max score = 10, normalize to 0-100
  Object.keys(scores).forEach((k) => {
    scores[k] = Math.round((scores[k] / 10) * 100);
  });
  return scores;
}

function computeAptitudeScores(answers: Record<string, number>): Record<string, { correct: number; total: number; percentage: number }> {
  const buckets: Record<string, { correct: number; total: number }> = {
    logical: { correct: 0, total: 0 },
    verbal: { correct: 0, total: 0 },
    numerical: { correct: 0, total: 0 },
  };
  APTITUDE_QUESTIONS.forEach((q) => {
    buckets[q.type].total += 1;
    if (answers[q.id] === q.correct) buckets[q.type].correct += 1;
  });
  const result: Record<string, { correct: number; total: number; percentage: number }> = {};
  Object.entries(buckets).forEach(([type, data]) => {
    result[type] = { ...data, percentage: data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0 };
  });
  return result;
}

function computeLearningStyle(answers: Record<string, string>): string {
  const counts: Record<string, number> = { visual: 0, auditory: 0, kinesthetic: 0, readwrite: 0 };
  Object.values(answers).forEach((style) => {
    if (counts[style] !== undefined) counts[style]++;
  });
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
}

export default TakeAssessmentPage;
