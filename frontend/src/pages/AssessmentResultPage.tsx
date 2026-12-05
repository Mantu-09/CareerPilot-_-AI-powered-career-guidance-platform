import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import {
  Brain,
  MessageCircle,
  RotateCcw,
  Award,
  BookOpen,
  Briefcase,
  GraduationCap,
  Sparkles,
  Eye,
  Headphones,
  Hand,
  PenTool,
  TrendingUp,
  Loader2,
} from 'lucide-react';
import { assessmentApi } from '../services/assessmentApi';

// ─── Constants ────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'careerpilot_assessment_v1';

const RIASEC_FULL_NAMES: Record<string, string> = {
  R: 'Realistic', I: 'Investigative', A: 'Artistic',
  S: 'Social', E: 'Enterprising', C: 'Conventional',
};

// All 15 two-code combos → career clusters
const CAREER_CLUSTER_MAP: Record<string, string[]> = {
  RI: ['Engineering', 'Technology', 'Architecture'],
  IR: ['Engineering', 'Technology', 'Architecture'],
  IA: ['Research', 'Medicine', 'Data Science'],
  AI: ['Research', 'Medicine', 'Data Science'],
  AS: ['Design', 'Media', 'Architecture'],
  SA: ['Design', 'Media', 'Architecture'],
  SE: ['Teaching', 'Counseling', 'HR', 'Social Work'],
  ES: ['Teaching', 'Counseling', 'HR', 'Social Work'],
  EC: ['Business', 'Management', 'Law', 'Finance'],
  CE: ['Business', 'Management', 'Law', 'Finance'],
  CR: ['Administration', 'Accounting', 'Operations'],
  RC: ['Administration', 'Accounting', 'Operations'],
  RE: ['Technical Management', 'Construction', 'Manufacturing'],
  ER: ['Technical Management', 'Construction', 'Manufacturing'],
  RA: ['Industrial Design', 'Game Development', 'UX Engineering'],
  AR: ['Industrial Design', 'Game Development', 'UX Engineering'],
  IS: ['Healthcare', 'Psychology', 'Education Research'],
  SI: ['Healthcare', 'Psychology', 'Education Research'],
  IC: ['Data Analytics', 'Financial Analysis', 'Actuarial Science'],
  CI: ['Data Analytics', 'Financial Analysis', 'Actuarial Science'],
  AE: ['Creative Entrepreneurship', 'Content Creation', 'Marketing'],
  EA: ['Creative Entrepreneurship', 'Content Creation', 'Marketing'],
  AC: ['Publishing', 'Technical Writing', 'Archiving'],
  CA: ['Publishing', 'Technical Writing', 'Archiving'],
  SC: ['Human Services', 'Public Administration', 'NGO Management'],
  CS: ['Human Services', 'Public Administration', 'NGO Management'],
};

// Stream recommendations for Class 10 students
const STREAM_MAP: Record<string, { stream: string; subjects: string; color: string }> = {
  RI: { stream: 'PCM', subjects: 'Physics, Chemistry, Math', color: 'blue' },
  IR: { stream: 'PCM', subjects: 'Physics, Chemistry, Math', color: 'blue' },
  RC: { stream: 'PCM', subjects: 'Physics, Chemistry, Math', color: 'blue' },
  CR: { stream: 'PCM', subjects: 'Physics, Chemistry, Math', color: 'blue' },
  RE: { stream: 'PCM', subjects: 'Physics, Chemistry, Math', color: 'blue' },
  ER: { stream: 'PCM', subjects: 'Physics, Chemistry, Math', color: 'blue' },
  IA: { stream: 'PCB', subjects: 'Physics, Chemistry, Biology', color: 'green' },
  AI: { stream: 'PCB', subjects: 'Physics, Chemistry, Biology', color: 'green' },
  IS: { stream: 'PCB', subjects: 'Physics, Chemistry, Biology', color: 'green' },
  SI: { stream: 'PCB', subjects: 'Physics, Chemistry, Biology', color: 'green' },
  AS: { stream: 'Arts / Humanities', subjects: 'English, History, Political Science, Psychology', color: 'purple' },
  SA: { stream: 'Arts / Humanities', subjects: 'English, History, Political Science, Psychology', color: 'purple' },
  AE: { stream: 'Arts / Humanities', subjects: 'English, Fine Arts, Mass Communication', color: 'purple' },
  EA: { stream: 'Arts / Humanities', subjects: 'English, Fine Arts, Mass Communication', color: 'purple' },
  EC: { stream: 'Commerce', subjects: 'Accountancy, Business Studies, Economics, Math', color: 'amber' },
  CE: { stream: 'Commerce', subjects: 'Accountancy, Business Studies, Economics, Math', color: 'amber' },
  SE: { stream: 'Commerce', subjects: 'Business Studies, Economics, Psychology', color: 'amber' },
  ES: { stream: 'Commerce', subjects: 'Business Studies, Economics, Psychology', color: 'amber' },
};

const LEARNING_STYLE_META: Record<string, { label: string; icon: React.ReactNode; description: string }> = {
  visual: { label: 'Visual Learner', icon: <Eye className="w-5 h-5" />, description: 'You learn best through images, diagrams, and spatial understanding.' },
  auditory: { label: 'Auditory Learner', icon: <Headphones className="w-5 h-5" />, description: 'You learn best through listening, discussions, and verbal explanations.' },
  kinesthetic: { label: 'Kinesthetic Learner', icon: <Hand className="w-5 h-5" />, description: 'You learn best through hands-on practice and physical engagement.' },
  readwrite: { label: 'Read-Write Learner', icon: <PenTool className="w-5 h-5" />, description: 'You learn best through reading, writing, and note-taking.' },
};

// ─── Types ────────────────────────────────────────────────────────────────────

interface AssessmentResults {
  riasecScores: Record<string, number>;
  aptitudeScores: Record<string, { correct: number; total: number; percentage: number }>;
  learningStyle: string;
  workValues: Record<string, number>;
  completedAt: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

const AssessmentResultPage: React.FC = () => {
  const navigate = useNavigate();
  const [results, setResults] = useState<AssessmentResults | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadResults = async () => {
      // 1. Try localStorage first (offline-first)
      try {
        const localData = localStorage.getItem(STORAGE_KEY + '_results');
        if (localData) {
          setResults(JSON.parse(localData));
          setLoading(false);
          return;
        }
      } catch { /* ignore */ }

      // 2. Try backend only when signed in
      const hasAuthToken = Boolean(localStorage.getItem('token') || localStorage.getItem('authToken'));
      if (hasAuthToken) {
        try {
          const res = await assessmentApi.getResults();
        if (res.success && res.data) {
          // Convert backend format to our format
          const backendData = res.data;
          if (backendData.hollandScores) {
            const normalized: Record<string, number> = {};
            Object.entries(backendData.hollandScores as Record<string, number>).forEach(([k, v]) => {
              normalized[k] = Math.round((v / 50) * 100); // backend max is 50 per dimension
            });
            setResults({
              riasecScores: normalized,
              aptitudeScores: backendData.aptitudeScores || {},
              learningStyle: 'visual', // default if not in backend
              workValues: {},
              completedAt: new Date().toISOString(),
            });
            setLoading(false);
            return;
          }
        }
        } catch { /* Backend unavailable */ }
      }

      setLoading(false);
    };
    loadResults();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600 dark:text-primary-400 mx-auto mb-3" />
          <p className="text-gray-500 dark:text-gray-400 text-sm">Loading your results...</p>
        </div>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
        <div className="text-center max-w-md">
          <Brain className="w-16 h-16 text-gray-300 dark:text-gray-600 dark:text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">No Results Found</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">
            You haven't completed an assessment yet. Take one now to discover your career path!
          </p>
          <button
            onClick={() => navigate('/assessment/take')}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-blue-600 text-white font-semibold text-sm hover:shadow-lg transition-all"
          >
            Start Assessment
          </button>
        </div>
      </div>
    );
  }

  // Compute derived data
  const sortedRiasec = Object.entries(results.riasecScores).sort((a, b) => b[1] - a[1]);
  const topTwo = sortedRiasec.slice(0, 2).map(([k]) => k);
  const twoCode = topTwo.join('');
  const careerClusters = CAREER_CLUSTER_MAP[twoCode] || ['Explore diverse career paths'];
  const streamInfo = STREAM_MAP[twoCode];
  const learningMeta = LEARNING_STYLE_META[results.learningStyle] || LEARNING_STYLE_META.visual;

  // Radar chart data
  const radarData = ['R', 'I', 'A', 'S', 'E', 'C'].map((key) => ({
    subject: RIASEC_FULL_NAMES[key],
    score: results.riasecScores[key] || 0,
    fullMark: 100,
  }));

  // Best aptitude area
  const aptitudeEntries = Object.entries(results.aptitudeScores || {});
  const bestAptitude = aptitudeEntries.length > 0
    ? aptitudeEntries.sort((a, b) => b[1].percentage - a[1].percentage)[0]
    : null;

  // Build AI chat pre-fill message
  const topWorkValue = results.workValues
    ? Object.entries(results.workValues).sort((a, b) => Math.abs(b[1] - 50) - Math.abs(a[1] - 50))[0]
    : null;

  const aiMessage = `I just completed my CareerPilot assessment. My top RIASEC codes are ${RIASEC_FULL_NAMES[topTwo[0]]} and ${RIASEC_FULL_NAMES[topTwo[1]]}, my aptitude is strongest in ${bestAptitude ? bestAptitude[0] : 'general'} reasoning, and I value ${topWorkValue ? (topWorkValue[1] > 50 ? 'flexibility and growth' : 'stability and structure') : 'a balanced approach'}. What careers and education paths would you recommend for me?`;

  const handleRetake = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEY + '_results');
    navigate('/assessment/take');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      {/* Hero Header */}
      <div className="bg-gradient-to-br from-primary-600 via-blue-600 to-indigo-700 py-12 px-4 relative overflow-hidden">
        <div className="absolute top-10 left-10 w-32 h-32 bg-white dark:bg-gray-800/10 rounded-full blur-2xl" />
        <div className="absolute bottom-10 right-10 w-40 h-40 bg-blue-400/20 rounded-full blur-3xl" />
        <div className="relative max-w-4xl mx-auto text-center text-white">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white dark:bg-gray-800/15 backdrop-blur-sm rounded-full text-sm mb-4">
              <Sparkles className="w-4 h-4" /> Your Assessment Results
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">Your Career DNA</h1>
            <p className="text-white/80 text-lg max-w-xl mx-auto">
              Here's what we discovered about your interests, abilities, and work style
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 -mt-6">
        {/* ── 1. RIASEC Radar Chart ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 mb-6"
        >
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
            <Brain className="w-5 h-5 text-primary-600 dark:text-primary-400" /> RIASEC Interest Profile
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
            Your scores across the six Holland Code dimensions
          </p>

          <div className="flex flex-col md:flex-row items-center gap-6">
            {/* Chart */}
            <div className="w-full md:w-1/2 h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="75%">
                  {/* @ts-ignore recharts type issue with TS5 */}
                  <PolarGrid stroke="#e5e7eb" />
                  {/* @ts-ignore recharts type issue with TS5 */}
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#6b7280' }} />
                  {/* @ts-ignore recharts type issue with TS5 */}
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                  {/* @ts-ignore recharts type issue with TS5 */}
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(17,24,39,0.9)',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                    formatter={(value: any) => [`${value}%`, 'Score']}
                  />
                  {/* @ts-ignore recharts type issue with TS5 */}
                  <Radar
                    name="Score"
                    dataKey="score"
                    stroke="#6366f1"
                    fill="#6366f1"
                    fillOpacity={0.25}
                    strokeWidth={2}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Scores list */}
            <div className="w-full md:w-1/2 space-y-2">
              {sortedRiasec.map(([key, score], i) => (
                <div key={key} className="flex items-center gap-3">
                  <div className="w-7 text-center">
                    {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : <span className="text-xs text-gray-400">{i + 1}</span>}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-0.5">
                      <span className="font-medium text-gray-800 dark:text-gray-200">
                        {RIASEC_FULL_NAMES[key]} <span className="text-gray-400">({key})</span>
                      </span>
                      <span className="text-gray-500 dark:text-gray-400 text-xs">{score}%</span>
                    </div>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full ${i === 0 ? 'bg-indigo-500' : i === 1 ? 'bg-blue-500' : 'bg-gray-400 dark:bg-gray-500'}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${score}%` }}
                        transition={{ delay: 0.3 + i * 0.1, duration: 0.6 }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* ── 2. Top 3 Career Clusters ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 mb-6"
        >
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-blue-600 dark:text-blue-400" /> Recommended Career Clusters
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
            Based on your top codes: <span className="font-semibold text-primary-600 dark:text-primary-400">{RIASEC_FULL_NAMES[topTwo[0]]}</span> + <span className="font-semibold text-primary-600 dark:text-primary-400">{RIASEC_FULL_NAMES[topTwo[1]]}</span>
          </p>
          <div className="grid sm:grid-cols-3 gap-3">
            {careerClusters.map((cluster, i) => (
              <div
                key={cluster}
                className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 rounded-xl p-4 border dark:border-gray-700 border-blue-200 dark:border-blue-800/50"
              >
                <div className="flex items-center gap-2 mb-1">
                  <Award className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span className="text-xs text-blue-600 dark:text-blue-400 font-semibold">#{i + 1} Match</span>
                </div>
                <p className="font-semibold text-gray-900 dark:text-white text-sm">{cluster}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* ── 3. Stream Recommendation (for Class 10) ── */}
        {streamInfo && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 mb-6"
          >
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-green-600 dark:text-green-400" /> Stream Recommendation (Class 10)
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
              If you're choosing a stream after Class 10, we recommend:
            </p>
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 rounded-xl p-5 border dark:border-gray-700 border-green-200 dark:border-green-800/50">
              <p className="text-2xl font-bold text-green-700 dark:text-green-300 mb-1">{streamInfo.stream}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">{streamInfo.subjects}</p>
            </div>
          </motion.div>
        )}

        {/* ── 4. Aptitude Scores ── */}
        {aptitudeEntries.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 mb-6"
          >
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-orange-600 dark:text-orange-400" /> Aptitude Snapshot
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">Your performance across reasoning types</p>
            <div className="grid sm:grid-cols-3 gap-3">
              {aptitudeEntries.map(([type, data]) => (
                <div key={type} className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 text-center">
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1">{type}</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white">{data.percentage}%</p>
                  <p className="text-[11px] text-gray-400">{data.correct}/{data.total} correct</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* ── 5. Learning Style ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 mb-6"
        >
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-teal-600 dark:text-teal-400" /> Learning Style
          </h2>
          <div className="flex items-center gap-4 mt-4 bg-teal-50 dark:bg-teal-950/30 rounded-xl p-4 border dark:border-gray-700 border-teal-200 dark:border-teal-800/50">
            <div className="w-12 h-12 rounded-xl bg-teal-100 dark:bg-teal-900/50 flex items-center justify-center text-teal-600 dark:text-teal-400">
              {learningMeta.icon}
            </div>
            <div>
              <p className="font-bold text-gray-900 dark:text-white">{learningMeta.label}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">{learningMeta.description}</p>
            </div>
          </div>
        </motion.div>

        {/* ── Action Buttons ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <button
            onClick={() => navigate(`/ai-chat?q=${encodeURIComponent(aiMessage)}`)}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-primary-600 to-blue-600 text-white font-semibold text-sm hover:shadow-xl hover:shadow-primary-500/25 transition-all active:scale-[0.98]"
          >
            <MessageCircle className="w-5 h-5" /> Discuss with CareerPilot AI
          </button>
          <button
            onClick={handleRetake}
            className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 font-semibold text-sm transition-all"
          >
            <RotateCcw className="w-4 h-4" /> Retake Assessment
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default AssessmentResultPage;
