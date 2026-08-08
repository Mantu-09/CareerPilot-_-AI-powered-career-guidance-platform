import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, X } from 'lucide-react';
import { InterviewConfig } from '../../services/aiApi';

// ─── Props ────────────────────────────────────────────────────────────────────

export interface InterviewSetupModalProps {
  onStart: (config: InterviewConfig) => void;
  onClose: () => void;
}

// ─── Static data ──────────────────────────────────────────────────────────────

const INTERVIEW_TYPES = [
  { value: 'College Admission', label: 'College Admission', emoji: '🎓', desc: 'IIT, NIT, BITS, private college' },
  { value: 'Campus Placement', label: 'Campus Placement', emoji: '💼', desc: 'TCS, Infosys, Google, startup, etc.' },
  { value: 'Competitive Exam Viva', label: 'Exam Viva', emoji: '📋', desc: 'UPSC, GATE, medical, law' },
  { value: 'General HR', label: 'General HR', emoji: '🤝', desc: 'Strengths, goals, situational questions' },
];

const DURATIONS = [
  { count: 5, label: 'Short', sub: '5 questions, ~10 min' },
  { count: 10, label: 'Medium', sub: '10 questions, ~20 min' },
  { count: 20, label: 'Full', sub: '20 questions, ~40 min' },
];

// ─── Component ────────────────────────────────────────────────────────────────

const InterviewSetupModal: React.FC<InterviewSetupModalProps> = ({ onStart, onClose }) => {
  const [interviewType, setInterviewType] = React.useState('College Admission');
  const [target, setTarget] = React.useState('');
  const [questionCount, setQuestionCount] = React.useState(10);

  const placeholders: Record<string, string> = {
    'College Admission': 'e.g., IIT Delhi CSE, NIT Trichy ECE, BITS Pilani',
    'Campus Placement': 'e.g., Google SWE, TCS, Infosys, Zepto',
    'Competitive Exam Viva': 'e.g., UPSC Geography Optional, GATE CS, NEET Biology',
    'General HR': 'e.g., Software Engineer, Marketing Intern, Analyst',
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 24 }}
        transition={{ type: 'spring', damping: 25, stiffness: 280 }}
        className="relative bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 w-full max-w-lg overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white dark:bg-gray-800/20 rounded-xl flex items-center justify-center">
              <Trophy className="w-5 h-5 text-yellow-300" />
            </div>
            <div>
              <h2 className="font-bold text-white text-lg">Mock Interview Setup</h2>
              <p className="text-indigo-200 text-xs">Configure your practice session</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 bg-white dark:bg-gray-800/20 hover:bg-white dark:bg-gray-800/30 rounded-lg flex items-center justify-center transition-colors">
            <X className="w-4 h-4 text-white" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Interview type */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              What type of interview?
            </label>
            <div className="grid grid-cols-2 gap-2">
              {INTERVIEW_TYPES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setInterviewType(t.value)}
                  className={`p-3 rounded-xl border-2 text-left transition-all hover:scale-[1.02] active:scale-[0.98] ${
                    interviewType === t.value
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                      : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                  }`}
                >
                  <span className="text-xl block mb-1">{t.emoji}</span>
                  <span className="text-sm font-semibold text-gray-800 dark:text-white block">{t.label}</span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">{t.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Target input */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Specific target <span className="text-gray-400 font-normal">(helps AI tailor questions)</span>
            </label>
            <input
              type="text"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder={placeholders[interviewType]}
              className="w-full px-4 py-3 rounded-xl border dark:border-gray-700 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-sm"
            />
          </div>

          {/* Duration */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Duration
            </label>
            <div className="flex gap-2">
              {DURATIONS.map((d) => (
                <button
                  key={d.count}
                  onClick={() => setQuestionCount(d.count)}
                  className={`flex-1 py-2.5 px-3 rounded-xl border-2 transition-all text-center hover:scale-[1.02] active:scale-[0.98] ${
                    questionCount === d.count
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                      : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                  }`}
                >
                  <span className="text-sm font-bold text-gray-800 dark:text-white block">{d.label}</span>
                  <span className="text-[10px] text-gray-500 dark:text-gray-400">{d.sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Start button */}
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onStart({ interviewType, target: target.trim() || interviewType, questionCount })}
            className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-indigo-500/25 transition-all flex items-center justify-center gap-2"
          >
            <Trophy className="w-5 h-5 text-yellow-300" />
            Start Interview
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default InterviewSetupModal;
