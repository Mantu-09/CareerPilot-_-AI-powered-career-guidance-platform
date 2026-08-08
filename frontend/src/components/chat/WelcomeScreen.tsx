import React from 'react';
import { motion } from 'framer-motion';
import { Trophy } from 'lucide-react';
import { SuggestedPrompt } from '../../types/chat';

// ─── Props ────────────────────────────────────────────────────────────────────

export interface WelcomeScreenProps {
  suggestedPrompts: SuggestedPrompt[];
  onPromptClick: (text: string) => void;
  onInterviewClick: () => void;
}

// ─── Pill labels shown below the input (Claude-style) ─────────────────────────

const QUICK_PILLS = [
  { label: '🎓 Stream Selection', prompt: "I'm in Class 10, help me choose a stream" },
  { label: '📚 Exam Prep', prompt: 'How to prepare for JEE Main in 6 months?' },
  { label: '🏛️ College Search', prompt: 'Best engineering colleges in India under ₹5L fees?' },
  { label: '💼 Career Guidance', prompt: "I'm confused about my career — I like both art and science" },
  { label: '🎤 Mock Interview', prompt: '__INTERVIEW__' },
];

// ─── Component ────────────────────────────────────────────────────────────────

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  suggestedPrompts,
  onPromptClick,
  onInterviewClick,
}) => (
  <div className="flex flex-col items-center justify-center flex-1 px-4 pb-4" style={{ minHeight: 0 }}>
    {/* Heading */}
    <motion.h1
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="text-[2rem] sm:text-[2.6rem] font-bold text-white text-center mb-8 leading-tight tracking-tight"
      style={{ fontFamily: "'Georgia', 'Cambria', serif" }}
    >
      What's your next career move?
    </motion.h1>

    {/* Quick pills */}
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15, duration: 0.4 }}
      className="flex flex-wrap gap-2 justify-center max-w-2xl"
    >
      {QUICK_PILLS.map((pill) => (
        <button
          key={pill.label}
          onClick={() => {
            if (pill.prompt === '__INTERVIEW__') {
              onInterviewClick();
            } else {
              onPromptClick(pill.prompt);
            }
          }}
          className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200
            bg-[#2a2a2a] hover:bg-[#333] text-gray-300 hover:text-white
            border dark:border-gray-700 border-[#3a3a3a] hover:border-[#555]
            active:scale-95"
        >
          {pill.label === '🎤 Mock Interview' && (
            <Trophy className="w-3.5 h-3.5 text-yellow-400 flex-shrink-0" />
          )}
          {pill.label}
        </button>
      ))}
    </motion.div>
  </div>
);

export default WelcomeScreen;
