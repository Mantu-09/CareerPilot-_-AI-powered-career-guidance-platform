import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Sparkles } from 'lucide-react';
import { SuggestedPrompt } from '../../types/chat';

// ─── Props ────────────────────────────────────────────────────────────────────

export interface WelcomeScreenProps {
  suggestedPrompts: SuggestedPrompt[];
  onPromptClick: (text: string) => void;
  onInterviewClick: () => void;
}

// ─── Quick action cards ───────────────────────────────────────────────────────

const QUICK_PILLS = [
  {
    emoji: '🎓',
    label: 'Stream Selection',
    sub: 'Class 10 → PCM, PCB, Commerce, Arts',
    prompt: "I'm in Class 10, help me choose a stream",
    color: '#7c3aed',
    bg: 'rgba(124,58,237,0.08)',
    border: 'rgba(124,58,237,0.2)',
  },
  {
    emoji: '📚',
    label: 'Exam Prep',
    sub: 'JEE, NEET, CUET, CLAT & more',
    prompt: 'How to prepare for JEE Main in 6 months?',
    color: '#0ea5e9',
    bg: 'rgba(14,165,233,0.08)',
    border: 'rgba(14,165,233,0.2)',
  },
  {
    emoji: '🏛️',
    label: 'College Search',
    sub: 'Find best colleges for your profile',
    prompt: 'Best engineering colleges in India under ₹5L fees?',
    color: '#10b981',
    bg: 'rgba(16,185,129,0.08)',
    border: 'rgba(16,185,129,0.2)',
  },
  {
    emoji: '💼',
    label: 'Career Guidance',
    sub: 'Discover the right career path for you',
    prompt: "I'm confused about my career — I like both art and science",
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.08)',
    border: 'rgba(245,158,11,0.2)',
  },
  {
    emoji: '🎤',
    label: 'Mock Interview',
    sub: 'Practice with AI-powered interviewer',
    prompt: '__INTERVIEW__',
    color: '#ec4899',
    bg: 'rgba(236,72,153,0.08)',
    border: 'rgba(236,72,153,0.2)',
    isInterview: true,
  },
];

// ─── Component ────────────────────────────────────────────────────────────────

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  suggestedPrompts,
  onPromptClick,
  onInterviewClick,
}) => (
  <div
    className="flex flex-col items-center justify-center flex-1 px-4 pb-8 pt-4"
    style={{ minHeight: 0 }}
  >
    {/* ── Logo pulse ─────────────────────────────────────────────────────────── */}
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="mb-6 relative"
    >
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl relative"
        style={{
          background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
          boxShadow: '0 0 40px rgba(124,58,237,0.4)',
        }}
      >
        <Sparkles className="w-7 h-7 text-white" />
        {/* Pulse ring */}
        <span
          className="absolute inset-0 rounded-2xl animate-ping"
          style={{ background: 'rgba(124,58,237,0.3)', animationDuration: '2s' }}
        />
      </div>
    </motion.div>

    {/* ── Heading ───────────────────────────────────────────────────────────── */}
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="text-center mb-3"
    >
      <h1
        className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight"
        style={{
          background: 'linear-gradient(135deg, #ffffff 30%, #a78bfa 70%, #818cf8)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}
      >
        What's your next
        <br />
        career move?
      </h1>
    </motion.div>

    <motion.p
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.25, duration: 0.4 }}
      className="text-sm sm:text-base text-center mb-10 max-w-md"
      style={{ color: '#6b7280' }}
    >
      AI-powered guidance for every step — from Class 10 to your first job.
    </motion.p>

    {/* ── Action cards grid ─────────────────────────────────────────────────── */}
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 w-full max-w-2xl"
    >
      {QUICK_PILLS.map((pill, i) => (
        <motion.button
          key={pill.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 + i * 0.06, duration: 0.35 }}
          onClick={() => {
            if (pill.isInterview) {
              onInterviewClick();
            } else {
              onPromptClick(pill.prompt);
            }
          }}
          whileHover={{ scale: 1.02, y: -1 }}
          whileTap={{ scale: 0.97 }}
          className={`
            flex flex-col items-start gap-1.5 p-3.5 rounded-xl text-left
            transition-all duration-200 cursor-pointer
            ${pill.isInterview ? 'col-span-2 sm:col-span-1' : ''}
          `}
          style={{
            background: pill.bg,
            border: `1px solid ${pill.border}`,
          }}
        >
          <div className="flex items-center gap-2">
            <span
              className="w-8 h-8 rounded-lg flex items-center justify-center text-base flex-shrink-0"
              style={{ background: `${pill.color}20`, border: `1px solid ${pill.color}30` }}
            >
              {pill.isInterview ? (
                <Trophy className="w-4 h-4" style={{ color: pill.color }} />
              ) : (
                pill.emoji
              )}
            </span>
            <span className="text-sm font-semibold" style={{ color: '#e5e7eb' }}>
              {pill.label}
            </span>
          </div>
          <p className="text-xs leading-relaxed ml-0.5" style={{ color: '#6b7280' }}>
            {pill.sub}
          </p>
        </motion.button>
      ))}
    </motion.div>

    {/* ── Powered by badge ──────────────────────────────────────────────────── */}
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.7, duration: 0.4 }}
      className="mt-8 flex items-center gap-1.5"
    >
      <span className="text-xs" style={{ color: '#374151' }}>Powered by</span>
      <span
        className="text-xs font-semibold"
        style={{
          background: 'linear-gradient(90deg, #7c3aed, #4f46e5)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}
      >
        Gemini + RAG
      </span>
    </motion.div>
  </div>
);

export default WelcomeScreen;
