import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, UserPlus, Lock, Sparkles, ArrowRight } from 'lucide-react';

// ============================================
// RentMateGate
// Modal overlay that fires when a non-RentMate
// user tries a gated action.
// ============================================

interface RentMateGateProps {
  isOpen: boolean;
  onClose: () => void;
  action?: string; // e.g. 'send a connection request', 'view this profile'
}

const RentMateGate: React.FC<RentMateGateProps> = ({
  isOpen,
  onClose,
  action = 'perform this action',
}) => {
  const navigate = useNavigate();

  const handleCreate = () => {
    onClose();
    navigate('/rentmate/onboarding');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            className="fixed z-50 inset-0 flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="pointer-events-auto w-full max-w-sm bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border dark:border-gray-700 border-slate-100 dark:border-gray-700 overflow-hidden">

              {/* Purple gradient header */}
              <div className="relative bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 p-8 text-center">
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white dark:bg-gray-800/20 hover:bg-white dark:bg-gray-800/30 flex items-center justify-center text-white transition-colors"
                >
                  <X size={14} />
                </button>

                {/* Lock icon with glow */}
                <div className="relative inline-flex mb-4">
                  <div className="w-16 h-16 rounded-2xl bg-white dark:bg-gray-800/20 backdrop-blur flex items-center justify-center">
                    <Lock size={28} className="text-white" />
                  </div>
                  <span className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                    <Sparkles size={12} className="text-yellow-900 dark:text-yellow-200" />
                  </span>
                </div>

                <h2 className="text-xl font-bold text-white mb-1">RentMate Profile Required</h2>
                <p className="text-white/80 text-sm">
                  You need a RentMate profile to {action}.
                </p>
              </div>

              {/* Body */}
              <div className="p-6 space-y-4">
                {/* Features list */}
                <div className="space-y-2.5">
                  {[
                    'Send & receive connection requests',
                    'View detailed roommate profiles',
                    'Chat with matched roommates',
                    'Appear in Discover for others to find you',
                  ].map((feat) => (
                    <div key={feat} className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                        <span className="w-2 h-2 rounded-full bg-indigo-500" />
                      </span>
                      {feat}
                    </div>
                  ))}
                </div>

                {/* CTA */}
                <button
                  onClick={handleCreate}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold text-sm shadow-lg shadow-indigo-500/30 transition-all flex items-center justify-center gap-2"
                >
                  <UserPlus size={16} />
                  Create RentMate Profile
                  <ArrowRight size={14} />
                </button>

                <button
                  onClick={onClose}
                  className="w-full py-2.5 rounded-xl border dark:border-gray-700 border-slate-200 dark:border-gray-700 text-slate-500 dark:text-slate-400 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-900/30 dark:bg-slate-900/30 dark:hover:bg-gray-800 transition-colors"
                >
                  Maybe Later
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default RentMateGate;
