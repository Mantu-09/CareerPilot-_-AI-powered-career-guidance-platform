import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Loader2 } from 'lucide-react';

// ─── Props ────────────────────────────────────────────────────────────────────

export interface OnboardingModalProps {
  step: number;
  data: { currentClass: string; targetExams: string; city: string };
  saving: boolean;
  userName: string;
  onSelect: (field: string, value: string) => void;
  onBack: () => void;
  onSubmit: () => void;
  onSkip: () => void;
}

// ─── Static data ──────────────────────────────────────────────────────────────

const stageOptions = [
  { value: '9', label: 'Class 9/10', emoji: '📚', desc: 'Exploring streams' },
  { value: '11', label: 'Class 11/12', emoji: '🎯', desc: 'Preparing for exams' },
  { value: 'dropper', label: 'Dropper', emoji: '🔄', desc: 'Gap year / retaking' },
  { value: 'graduate', label: 'Graduate', emoji: '🎓', desc: 'College student / passed out' },
];

const goalOptions = [
  { value: 'JEE', label: 'JEE / Engineering', emoji: '⚙️', desc: 'IITs, NITs, BITS' },
  { value: 'NEET', label: 'NEET / Medical', emoji: '🩺', desc: 'MBBS, BDS, BAMS' },
  { value: 'Other', label: 'Other Exam', emoji: '📝', desc: 'CLAT, CAT, UPSC, etc.' },
  { value: 'Not sure', label: 'Not Sure Yet', emoji: '🤔', desc: "Let's figure it out!" },
];

// ─── Component ────────────────────────────────────────────────────────────────

const OnboardingModal: React.FC<OnboardingModalProps> = ({
  step,
  data,
  saving,
  userName,
  onSelect,
  onBack,
  onSubmit,
  onSkip,
}) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 z-50 flex items-center justify-center p-4"
  >
    {/* Backdrop */}
    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onSkip} />

    {/* Modal */}
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92, y: 20 }}
      transition={{ type: 'spring', damping: 25, stiffness: 300 }}
      className="relative bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 w-full max-w-md overflow-hidden"
    >
      {/* Progress bar */}
      <div className="h-1 bg-gray-100 dark:bg-gray-800">
        <motion.div
          className="h-full bg-gradient-to-r from-primary-500 to-blue-600 rounded-r-full"
          initial={{ width: 0 }}
          animate={{ width: `${(step / 3) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <div className="p-6 pt-5">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-primary-500/25">
            <Sparkles className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-xl font-bold text-gray-800 dark:text-white">
            {step === 1 && `Hey${userName ? ` ${userName}` : ''}! 👋`}
            {step === 2 && "What's your goal?"}
            {step === 3 && 'Almost done!'}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {step === 1 && 'Quick setup so I can give you personalized guidance'}
            {step === 2 && 'This helps me tailor my advice for you'}
            {step === 3 && 'One last thing — totally optional'}
          </p>
        </div>

        {/* Step content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {step === 1 && (
              <div className="grid grid-cols-2 gap-3">
                {stageOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => onSelect('currentClass', opt.value)}
                    className={`p-4 rounded-2xl border-2 transition-all text-left hover:scale-[1.02] active:scale-[0.98] ${
                      data.currentClass === opt.value
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 shadow-md shadow-primary-500/10'
                        : 'border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 bg-white dark:bg-gray-800'
                    }`}
                  >
                    <span className="text-2xl mb-2 block">{opt.emoji}</span>
                    <span className="font-semibold text-sm text-gray-800 dark:text-white block">{opt.label}</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">{opt.desc}</span>
                  </button>
                ))}
              </div>
            )}

            {step === 2 && (
              <div className="grid grid-cols-2 gap-3">
                {goalOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => onSelect('targetExams', opt.value)}
                    className={`p-4 rounded-2xl border-2 transition-all text-left hover:scale-[1.02] active:scale-[0.98] ${
                      data.targetExams === opt.value
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 shadow-md shadow-primary-500/10'
                        : 'border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 bg-white dark:bg-gray-800'
                    }`}
                  >
                    <span className="text-2xl mb-2 block">{opt.emoji}</span>
                    <span className="font-semibold text-sm text-gray-800 dark:text-white block">{opt.label}</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">{opt.desc}</span>
                  </button>
                ))}
              </div>
            )}

            {step === 3 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Which city are you from? <span className="text-gray-400">(optional)</span>
                </label>
                <input
                  type="text"
                  value={data.city}
                  onChange={(e) => onSelect('city', e.target.value)}
                  placeholder="e.g., Mumbai, Delhi, Kota..."
                  className="w-full px-4 py-3 rounded-xl border dark:border-gray-700 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all text-sm"
                  autoFocus
                />
                <button
                  onClick={onSubmit}
                  disabled={saving}
                  className="w-full mt-4 py-3 px-6 bg-gradient-to-r from-primary-600 to-blue-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-primary-500/25 active:scale-[0.98] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Start My Journey
                    </>
                  )}
                </button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Footer */}
        <div className="flex items-center justify-between mt-5 pt-4 border-t dark:border-gray-700 border-gray-100 dark:border-gray-800">
          {step > 1 ? (
            <button
              onClick={onBack}
              className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
            >
              ← Back
            </button>
          ) : (
            <div />
          )}
          <button
            onClick={onSkip}
            className="text-sm text-gray-400 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
          >
            Skip for now
          </button>
        </div>
      </div>
    </motion.div>
  </motion.div>
);

export default OnboardingModal;
