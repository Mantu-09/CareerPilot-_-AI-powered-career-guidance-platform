import React, { useState } from 'react';
import { motion } from 'framer-motion';

// ─── Types ────────────────────────────────────────────────────────────────────
export interface InterviewReportCardProps {
  scores: {
    communication: number;
    subject_knowledge: number;
    confidence: number;
    overall: number;
  };
  strengths: string[];
  improvements: string[];
  next_steps: string[];
}

// ─── Circular gauge (CSS only, no chart lib) ─────────────────────────────────
const CircularGauge: React.FC<{ score: number; size?: number }> = ({ score, size = 100 }) => {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(10, score));
  const fraction = clamped / 10;
  const offset = circumference * (1 - fraction);

  const color =
    clamped >= 8 ? '#22c55e' :
    clamped >= 6 ? '#f59e0b' :
    '#ef4444';

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className="rotate-[-90deg]">
      {/* Track */}
      <circle
        cx="50" cy="50" r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth="10"
        className="text-gray-200 dark:text-gray-700 dark:text-gray-300"
      />
      {/* Fill */}
      <motion.circle
        cx="50" cy="50" r={radius}
        fill="none"
        stroke={color}
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
      />
    </svg>
  );
};

// ─── Horizontal score bar ─────────────────────────────────────────────────────
const ScoreBar: React.FC<{ label: string; score: number }> = ({ label, score }) => {
  const clamped = Math.max(0, Math.min(10, score));
  const pct = (clamped / 10) * 100;
  const color =
    clamped >= 8 ? 'from-green-500 to-emerald-400' :
    clamped >= 6 ? 'from-amber-500 to-yellow-400' :
    'from-red-500 to-orange-400';

  return (
    <div className="mb-3">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs font-medium text-gray-600 dark:text-gray-400">{label}</span>
        <span className="text-xs font-bold text-gray-800 dark:text-white">{clamped}/10</span>
      </div>
      <div className="h-2.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.4 }}
        />
      </div>
    </div>
  );
};

// ─── Main card ────────────────────────────────────────────────────────────────
const InterviewReportCard: React.FC<InterviewReportCardProps> = ({
  scores,
  strengths,
  improvements,
  next_steps,
}) => {
  const [copied, setCopied] = useState(false);

  const overallClamped = Math.max(0, Math.min(10, scores.overall));
  const overallLabel =
    overallClamped >= 8 ? 'Excellent' :
    overallClamped >= 6 ? 'Good' :
    overallClamped >= 4 ? 'Needs Work' :
    'Keep Practicing';

  const overallColor =
    overallClamped >= 8 ? 'text-green-600 dark:text-green-400' :
    overallClamped >= 6 ? 'text-amber-600 dark:text-amber-400' :
    'text-red-600 dark:text-red-400';

  const handleShare = () => {
    const text = [
      '📊 My Mock Interview Report — CareerPilot AI',
      '',
      `Overall Score: ${scores.overall}/10 (${overallLabel})`,
      `Communication: ${scores.communication}/10`,
      `Subject Knowledge: ${scores.subject_knowledge}/10`,
      `Confidence: ${scores.confidence}/10`,
      '',
      '✅ Strengths:',
      ...strengths.map((s) => `• ${s}`),
      '',
      '🔧 Areas to Improve:',
      ...improvements.map((im, i) => `${i + 1}. ${im}`),
      '',
      '🚀 Next Steps:',
      ...next_steps.map((ns) => `→ ${ns}`),
    ].join('\n');

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="my-4 rounded-2xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg overflow-hidden"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-4 flex items-center gap-3">
        <div className="text-2xl">🎤</div>
        <div>
          <h3 className="font-bold text-white text-base">Interview Report</h3>
          <p className="text-indigo-200 text-xs">AI Mock Interview — CareerPilot</p>
        </div>
      </div>

      <div className="p-5">
        {/* Overall score + sub-scores */}
        <div className="flex gap-6 mb-6">
          {/* Circular gauge */}
          <div className="flex flex-col items-center flex-shrink-0">
            <div className="relative">
              <CircularGauge score={scores.overall} size={96} />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-2xl font-black ${overallColor}`}>{scores.overall}</span>
                <span className="text-[9px] text-gray-500 dark:text-gray-400 font-medium">/10</span>
              </div>
            </div>
            <span className={`text-xs font-bold mt-1 ${overallColor}`}>{overallLabel}</span>
          </div>

          {/* Sub-score bars */}
          <div className="flex-1">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
              Detailed Scores
            </p>
            <ScoreBar label="Communication" score={scores.communication} />
            <ScoreBar label="Subject Knowledge" score={scores.subject_knowledge} />
            <ScoreBar label="Confidence" score={scores.confidence} />
          </div>
        </div>

        {/* Strengths */}
        {strengths.length > 0 && (
          <div className="mb-4">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
              ✅ Strengths
            </p>
            <div className="flex flex-wrap gap-2">
              {strengths.map((s, i) => (
                <span
                  key={i}
                  className="px-3 py-1 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 text-xs font-medium rounded-full border dark:border-gray-700 border-green-200 dark:border-green-800"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Improvements */}
        {improvements.length > 0 && (
          <div className="mb-4">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
              🔧 Areas to Improve
            </p>
            <ol className="space-y-1.5">
              {improvements.map((im, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-[10px] font-bold flex items-center justify-center mt-0.5">
                    {i + 1}
                  </span>
                  {im}
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Next steps */}
        {next_steps.length > 0 && (
          <div className="mb-5">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
              🚀 Next Steps
            </p>
            <div className="space-y-2">
              {next_steps.map((ns, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2.5 p-2.5 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl border dark:border-gray-700 border-indigo-100 dark:border-indigo-800"
                >
                  <span className="text-indigo-500 dark:text-indigo-400 font-bold text-sm flex-shrink-0">→</span>
                  <span className="text-sm text-gray-700 dark:text-gray-300">{ns}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Disclaimer */}
        <p className="mb-3 text-[10px] text-gray-400 dark:text-gray-500 dark:text-gray-400 leading-snug">
          ℹ️ This is an AI-generated practice assessment for learning purposes only. Scores do not reflect actual interview performance and should not be used as a professional evaluation.
        </p>

        {/* Action buttons */}
        <div className="flex gap-3 pt-2 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <button
            onClick={handleShare}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition-colors"
          >
            {copied ? '✅ Copied!' : '📋 Share Report'}
          </button>
          <button
            onClick={() => window.location.reload()}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-semibold hover:shadow-md hover:shadow-indigo-500/25 transition-all"
          >
            🎤 Practice Again
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default InterviewReportCard;
