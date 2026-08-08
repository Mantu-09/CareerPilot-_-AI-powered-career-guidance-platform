import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Download, RefreshCw, ArrowLeft, CheckCircle,
  XCircle, MinusCircle, Clock, Award, TrendingUp,
  ChevronDown, ChevronUp, BookOpen, Target, BarChart2
} from 'lucide-react';
import examApi from '../services/examApi';
import { ExamResult, PaperQuestion } from '../types/exam';

// ─── SVG Score Ring ───────────────────────────────────────────────────────────
const ScoreRing: React.FC<{ score: number; totalMarks: number; percentage: number }> = ({
  score, totalMarks, percentage
}) => {
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const [animPct, setAnimPct] = useState(0);

  useEffect(() => {
    const timeout = setTimeout(() => setAnimPct(percentage), 300);
    return () => clearTimeout(timeout);
  }, [percentage]);

  const strokeDashoffset = circumference - (animPct / 100) * circumference;
  const color = percentage >= 70 ? '#10b981' : percentage >= 50 ? '#f59e0b' : '#ef4444';

  return (
    <svg viewBox="0 0 200 200" className="w-48 h-48 drop-shadow-lg">
      <circle cx="100" cy="100" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="16" className="dark:stroke-gray-700" />
      <circle
        cx="100" cy="100" r={radius}
        fill="none" stroke={color} strokeWidth="16"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        transform="rotate(-90 100 100)"
        style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
      />
      <text x="100" y="90" textAnchor="middle" fontSize="32" fontWeight="800" fill="currentColor" className="text-gray-800 dark:text-white">
        {score}
      </text>
      <text x="100" y="112" textAnchor="middle" fontSize="13" fill="#9ca3af">
        out of {totalMarks}
      </text>
      <text x="100" y="132" textAnchor="middle" fontSize="18" fontWeight="700" fill={color}>
        {percentage.toFixed(1)}%
      </text>
    </svg>
  );
};

// ─── Section Bar Chart ────────────────────────────────────────────────────────
const SectionBarChart: React.FC<{ sections: Record<string, any> }> = ({ sections }) => {
  const entries = Object.entries(sections);
  if (entries.length === 0) return null;

  return (
    <div className="space-y-4">
      {entries.map(([name, data]) => {
        const pct = data.totalMarks > 0 ? Math.max(0, (data.score / data.totalMarks) * 100) : 0;
        const color = pct >= 70 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-red-500';
        return (
          <div key={name}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{name}</span>
              <span className="text-sm text-gray-500 dark:text-gray-400">{data.score}/{data.totalMarks} ({pct.toFixed(0)}%)</span>
            </div>
            <div className="h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
              <motion.div
                className={`h-full ${color} rounded-full`}
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
              />
            </div>
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>✓ {data.correct} correct</span>
              <span>✗ {data.wrong} wrong</span>
              <span>— {data.unattempted} skip</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ─── Answer Review Item ───────────────────────────────────────────────────────
const AnswerReviewItem: React.FC<{
  question: PaperQuestion;
  userAnswer?: string;
  index: number;
  language: 'en' | 'hi';
}> = ({ question, userAnswer, index, language }) => {
  const [expanded, setExpanded] = useState(false);

  const getText = (en: string, hi?: string) => (language === 'hi' && hi) ? hi : en;
  const isCorrect = userAnswer === question.correctOption;
  const isUnattempted = !userAnswer;
  const options = ['A', 'B', 'C', 'D'] as const;

  const getOptionText = (opt: typeof options[number]) => {
    const hi = (question as any)[`option${opt}Hi`];
    const en = (question as any)[`option${opt}En`];
    return getText(en, hi);
  };

  return (
    <div className={`rounded-2xl border-2 overflow-hidden ${
      isUnattempted ? 'border-gray-200 dark:border-gray-700' :
      isCorrect ? 'border-emerald-200 dark:border-emerald-800' :
      'border-red-200 dark:border-red-800'
    }`}>
      {/* Header */}
      <div
        className={`flex items-center gap-3 p-4 cursor-pointer ${
          isUnattempted ? 'bg-gray-50 dark:bg-gray-800/50' :
          isCorrect ? 'bg-emerald-50 dark:bg-emerald-950/30' :
          'bg-red-50 dark:bg-red-950/30'
        }`}
        onClick={() => setExpanded(!expanded)}
      >
        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
          isUnattempted ? 'bg-gray-200 dark:bg-gray-700' :
          isCorrect ? 'bg-emerald-500' : 'bg-red-500'
        } text-white font-bold text-sm`}>
          {index + 1}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">
            {getText(question.questionTextEn, question.questionTextHi)}
          </p>
          <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-500 dark:text-gray-400">
            {isUnattempted ? (
              <span className="flex items-center gap-1 text-gray-500 dark:text-gray-400"><MinusCircle size={11} /> Not attempted</span>
            ) : isCorrect ? (
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400"><CheckCircle size={11} /> Correct</span>
            ) : (
              <span className="flex items-center gap-1 text-red-600 dark:text-red-400"><XCircle size={11} /> Wrong</span>
            )}
            {!isUnattempted && <span>Your: {userAnswer}</span>}
            <span className="text-emerald-600 dark:text-emerald-400">Correct: {question.correctOption}</span>
          </div>
        </div>
        {expanded ? <ChevronUp size={16} className="text-gray-400 flex-shrink-0" /> : <ChevronDown size={16} className="text-gray-400 flex-shrink-0" />}
      </div>

      {/* Expanded content */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-4 bg-white dark:bg-gray-900 space-y-3">
              {/* Full question text */}
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                {getText(question.questionTextEn, question.questionTextHi)}
              </p>

              {/* Options */}
              <div className="grid grid-cols-1 gap-2">
                {options.map(opt => {
                  const text = getOptionText(opt);
                  const isUserChoice = userAnswer === opt;
                  const isCorrectOpt = question.correctOption === opt;
                  return (
                    <div key={opt} className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm ${
                      isCorrectOpt ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300' :
                      isUserChoice && !isCorrectOpt ? 'bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300' :
                      'text-gray-600 dark:text-gray-400'
                    }`}>
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                        isCorrectOpt ? 'bg-emerald-500 text-white' :
                        isUserChoice ? 'bg-red-500 text-white' :
                        'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                      }`}>{opt}</span>
                      {text}
                      {isCorrectOpt && <CheckCircle size={14} className="ml-auto text-emerald-500" />}
                      {isUserChoice && !isCorrectOpt && <XCircle size={14} className="ml-auto text-red-500" />}
                    </div>
                  );
                })}
              </div>

              {/* Explanation */}
              {(question.explanationEn || question.explanationHi) && (
                <div className="bg-blue-50 dark:bg-blue-950/30 rounded-xl p-3 mt-2">
                  <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 mb-1">💡 Explanation</p>
                  <p className="text-sm text-blue-800 dark:text-blue-300">
                    {getText(question.explanationEn || '', question.explanationHi)}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ─── Grade Badge ──────────────────────────────────────────────────────────────
const GRADE_CONFIG: Record<string, { bg: string; text: string; label: string }> = {
  'A+': { bg: 'bg-emerald-500', text: 'text-white', label: 'Outstanding! 🌟' },
  'A': { bg: 'bg-green-500', text: 'text-white', label: 'Excellent! 💪' },
  'B': { bg: 'bg-blue-500', text: 'text-white', label: 'Great Work! 👍' },
  'C': { bg: 'bg-yellow-500', text: 'text-white', label: 'Good Effort! 📚' },
  'D': { bg: 'bg-orange-500', text: 'text-white', label: 'Keep Going! 🎯' },
  'F': { bg: 'bg-red-500', text: 'text-white', label: "Don't Give Up! 💪" },
};

// ─── Exam Result Page ─────────────────────────────────────────────────────────
const ExamResultPage: React.FC = () => {
  const { attemptId } = useParams<{ attemptId: string }>();
  const navigate = useNavigate();

  const [result, setResult] = useState<ExamResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'all' | 'correct' | 'wrong' | 'unattempted'>('all');
  const [language, setLanguage] = useState<'en' | 'hi'>('en');
  useEffect(() => {
    if (!attemptId) return;
    examApi.getResult(attemptId).then((data) => {
      setResult(data);
      setLanguage(data.language || 'en');
      setLoading(false);
    }).catch(err => {
      setError(err?.response?.data?.message || 'Failed to load result');
      setLoading(false);
    });
  }, [attemptId]);

  const handleShareTwitter = () => {
    if (!result) return;
    const pct = percentage.toFixed(1);
    const paperName = result.paper?.title || 'a practice exam';
    const text = `🎯 I just scored ${result.score}/${result.totalMarks} (${pct}%) — Grade ${grade} on "${paperName}" on CareerPilot!\n\nTry it yourself 👇`;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(window.location.href)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleShareWhatsApp = () => {
    if (!result) return;
    const pct = percentage.toFixed(1);
    const paperName = result.paper?.title || 'a practice exam';
    const text = `🎯 *CareerPilot Practice Exam Result*\n\nI scored *${result.score}/${result.totalMarks} (${pct}%)* — Grade *${grade}* on:\n📚 ${paperName}\n✅ Correct: ${result.correctCount} | ❌ Wrong: ${result.wrongCount}\n\nTake the same test here: ${window.location.href}`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleDownload = () => {
    if (attemptId) examApi.downloadResultCard(attemptId);
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-indigo-200 dark:border-indigo-800 border-t dark:border-gray-700-indigo-600 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-600 dark:text-gray-400">Loading your results...</p>
      </div>
    </div>
  );

  if (error || !result) return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
      <div className="text-center max-w-md">
        <XCircle size={48} className="text-red-400 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">Result Not Found</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6">{error}</p>
        <button onClick={() => navigate('/papers')} className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium">
          Back to Papers
        </button>
      </div>
    </div>
  );

  const percentage = result.percentage ?? (result.totalMarks > 0 ? ((result.score || 0) / result.totalMarks) * 100 : 0);
  const grade = result.grade ?? (percentage >= 90 ? 'A+' : percentage >= 80 ? 'A' : percentage >= 70 ? 'B' : percentage >= 60 ? 'C' : percentage >= 50 ? 'D' : 'F');
  const gradeConfig = GRADE_CONFIG[grade] || GRADE_CONFIG.F;
  const questions: PaperQuestion[] = result.questions || [];

  const filteredQuestions = questions.filter(q => {
    const ua = result.answers?.[q.id];
    if (filter === 'correct') return ua === q.correctOption;
    if (filter === 'wrong') return ua && ua !== q.correctOption;
    if (filter === 'unattempted') return !ua;
    return true;
  });

  const formatTime = (sec?: number) => {
    if (!sec) return '—';
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}m ${s}s`;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Hero Result Header */}
      <div className="bg-gradient-to-br from-indigo-900 via-purple-900 to-gray-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-400 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-400 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-4xl mx-auto px-4 py-10">
          <button onClick={() => navigate('/papers')} className="flex items-center gap-1.5 text-white/60 hover:text-white mb-6 text-sm transition-colors">
            <ArrowLeft size={16} /> Back to Papers
          </button>

          {/* Main result display */}
          <div className="flex flex-col md:flex-row items-center gap-10">
            {/* Score ring */}
            <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 150, damping: 20 }}>
              <ScoreRing score={result.score || 0} totalMarks={result.totalMarks} percentage={percentage} />
            </motion.div>

            {/* Details */}
            <motion.div initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="text-white text-center md:text-left">
              <div className={`inline-block px-4 py-1.5 rounded-full text-sm font-bold mb-3 ${gradeConfig.bg}`}>
                Grade {grade} — {gradeConfig.label}
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold mb-1">{result.paper?.title || 'Exam Result'}</h1>
              <p className="text-white/60 text-sm mb-4">{result.paper?.year} · {result.paper?.subject?.name || ''}</p>

              {/* Stats row */}
              <div className="grid grid-cols-4 gap-3">
                {[
                  { icon: CheckCircle, label: 'Correct', value: result.correctCount, color: 'text-emerald-400' },
                  { icon: XCircle, label: 'Wrong', value: result.wrongCount, color: 'text-red-400' },
                  { icon: MinusCircle, label: 'Skipped', value: result.unattemptedCount, color: 'text-gray-400' },
                  { icon: Clock, label: 'Time', value: formatTime(result.totalTimeSeconds), color: 'text-blue-400' },
                ].map(({ icon: Icon, label, value, color }) => (
                  <div key={label} className="bg-white dark:bg-gray-800/10 rounded-xl p-3 text-center">
                    <Icon size={16} className={`${color} mx-auto mb-1`} />
                    <div className="text-lg font-bold">{value}</div>
                    <div className="text-xs text-white/50">{label}</div>
                  </div>
                ))}
              </div>

              {/* Action buttons */}
              <div className="flex flex-wrap gap-3 mt-6">
                <button onClick={handleDownload}
                  className="flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-all">
                  <Download size={16} /> Result Card
                </button>
                <button onClick={handleShareTwitter}
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#1DA1F2] hover:bg-[#1a91d9] text-white rounded-xl font-semibold transition-all">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.737-8.835L1.254 2.25H8.08l4.259 5.63L18.244 2.25Zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                  Share on X
                </button>
                <button onClick={handleShareWhatsApp}
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#25D366] hover:bg-[#20bd59] text-white rounded-xl font-semibold transition-all">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  WhatsApp
                </button>
                <button onClick={() => navigate(`/papers/${result.paper?.category?.slug || 'school'}`)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold transition-all">
                  <RefreshCw size={16} /> Try Again
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
        {/* Section performance */}
        {result.sectionScores && Object.keys(result.sectionScores).length > 0 && (
          <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="bg-white dark:bg-gray-900 rounded-3xl border dark:border-gray-700 border-gray-100 dark:border-gray-800 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-6 flex items-center gap-2">
              <BarChart2 size={20} className="text-indigo-600 dark:text-indigo-400" /> Section-wise Performance
            </h2>
            <SectionBarChart sections={result.sectionScores} />
          </motion.section>
        )}

        {/* Answer Review */}
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
              <BookOpen size={20} className="text-indigo-600 dark:text-indigo-400" /> Answer Review
            </h2>
            <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
              {(['en', 'hi'] as const).map(l => (
                <button key={l} onClick={() => setLanguage(l)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${language === l ? 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 shadow-sm' : 'text-gray-500 dark:text-gray-400'}`}>
                  {l === 'en' ? '🇬🇧 EN' : '🇮🇳 HI'}
                </button>
              ))}
            </div>
          </div>

          {/* Filter tabs */}
          <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
            {([
              { key: 'all', label: `All (${questions.length})` },
              { key: 'correct', label: `✓ Correct (${result.correctCount})` },
              { key: 'wrong', label: `✗ Wrong (${result.wrongCount})` },
              { key: 'unattempted', label: `— Skipped (${result.unattemptedCount})` },
            ] as const).map(({ key, label }) => (
              <button key={key} onClick={() => setFilter(key)}
                className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === key ? 'bg-indigo-600 text-white shadow-md' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border dark:border-gray-700 border-gray-200 dark:border-gray-700 hover:border-indigo-300 dark:border-indigo-700'}`}>
                {label}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredQuestions.length === 0 ? (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                <Target size={32} className="mx-auto mb-3 opacity-50" />
                <p>No questions in this category</p>
              </div>
            ) : (
              filteredQuestions.map((q, i) => (
                <AnswerReviewItem
                  key={q.id}
                  question={q}
                  userAnswer={result.answers?.[q.id]}
                  index={questions.indexOf(q)}
                  language={language}
                />
              ))
            )}
          </div>
        </motion.section>

        {/* Bottom CTA */}
        <div className="flex flex-wrap gap-4 justify-center pb-8">
          <button onClick={() => navigate(`/papers/${result.paper?.category?.slug || 'school'}`)}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold flex items-center gap-2 transition-all">
            <ArrowLeft size={16} /> Browse More Papers
          </button>
          <button onClick={handleDownload}
            className="px-6 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-semibold flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800 transition-all">
            <Download size={16} /> Download Result Card
          </button>
          <button onClick={handleShareTwitter}
            className="px-6 py-3 bg-[#1DA1F2] hover:bg-[#1a91d9] text-white rounded-xl font-semibold flex items-center gap-2 transition-all">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.737-8.835L1.254 2.25H8.08l4.259 5.63L18.244 2.25Zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            Share on X
          </button>
          <button onClick={handleShareWhatsApp}
            className="px-6 py-3 bg-[#25D366] hover:bg-[#20bd59] text-white rounded-xl font-semibold flex items-center gap-2 transition-all">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExamResultPage;
