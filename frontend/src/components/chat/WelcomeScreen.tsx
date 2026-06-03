import React from 'react';
import { motion } from 'framer-motion';
import { Bot, Search, Sparkles, Zap, Trophy, ChevronRight } from 'lucide-react';
import { SuggestedPrompt } from '../../types/chat';

// ─── Props ────────────────────────────────────────────────────────────────────

export interface WelcomeScreenProps {
  suggestedPrompts: SuggestedPrompt[];
  onPromptClick: (text: string) => void;
  onInterviewClick: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ suggestedPrompts, onPromptClick, onInterviewClick }) => (
  <div className="max-w-3xl mx-auto px-4 py-10">
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
      <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-primary-500/25">
        <Bot className="w-10 h-10 text-white" />
      </div>
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-3">
        Welcome to{' '}
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-blue-600">
          CareerPilot AI
        </span>
      </h1>
      <p className="text-base text-gray-600 dark:text-gray-400 max-w-xl mx-auto leading-relaxed">
        Your AI career counselor for Indian students — Class 10 to first job.
        I search across <strong>all platform data</strong> and give you{' '}
        <strong>personalized guidance</strong> with direct links.
      </p>
    </motion.div>

    {/* Feature pills */}
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="grid grid-cols-3 gap-3 mb-6"
    >
      {[
        { icon: <Search className="w-5 h-5 text-blue-600" />, bg: 'bg-blue-50 dark:bg-blue-900/20', label: 'Platform-Wide Search', desc: 'Colleges, coaching, jobs, papers, tutors' },
        { icon: <Sparkles className="w-5 h-5 text-purple-600" />, bg: 'bg-purple-50 dark:bg-purple-900/20', label: 'AI-Powered Guidance', desc: 'Personalized to your profile & goals' },
        { icon: <Zap className="w-5 h-5 text-green-600" />, bg: 'bg-green-50 dark:bg-green-900/20', label: 'Real-Time Streaming', desc: 'Answers appear token by token' },
      ].map((f, i) => (
        <div
          key={i}
          className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-soft border border-gray-100 dark:border-gray-700"
        >
          <div className={`w-10 h-10 ${f.bg} rounded-xl flex items-center justify-center mb-3`}>
            {f.icon}
          </div>
          <h3 className="font-semibold text-gray-800 dark:text-white text-sm mb-1">{f.label}</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">{f.desc}</p>
        </div>
      ))}
    </motion.div>

    {/* Mock Interview CTA */}
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className="mb-8"
    >
      <motion.button
        whileHover={{ scale: 1.01, y: -2 }}
        whileTap={{ scale: 0.98 }}
        onClick={onInterviewClick}
        className="w-full flex items-center gap-4 p-4 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl shadow-lg shadow-indigo-500/20 hover:shadow-xl hover:shadow-indigo-500/30 transition-all text-white group"
      >
        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-white/30 transition-colors">
          <Trophy className="w-6 h-6 text-yellow-300" />
        </div>
        <div className="text-left">
          <p className="font-bold text-base">Mock Interview Mode</p>
          <p className="text-indigo-200 text-sm">Practice for IIT/NIT admissions, placements, UPSC viva & more</p>
        </div>
        <ChevronRight className="w-5 h-5 text-indigo-300 ml-auto flex-shrink-0 group-hover:translate-x-1 transition-transform" />
      </motion.button>
    </motion.div>

    {/* Suggested prompts */}
    <div>
      <h2 className="text-base font-semibold text-gray-700 dark:text-gray-300 mb-4 text-center">
        Try asking me...
      </h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {suggestedPrompts.map((prompt, i) => (
          <motion.button
            key={prompt.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.05 * i }}
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onPromptClick(prompt.text)}
            className="flex items-start gap-3 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-md hover:shadow-primary-500/10 transition-all text-left group"
          >
            <div className="w-9 h-9 bg-primary-50 dark:bg-primary-900/30 group-hover:bg-primary-100 dark:group-hover:bg-primary-900/50 rounded-lg flex items-center justify-center text-primary-600 flex-shrink-0 transition-colors">
              {prompt.icon}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-primary-600 dark:text-primary-400 mb-0.5">
                {prompt.category}
              </p>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-snug">{prompt.text}</p>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  </div>
);

export default WelcomeScreen;
