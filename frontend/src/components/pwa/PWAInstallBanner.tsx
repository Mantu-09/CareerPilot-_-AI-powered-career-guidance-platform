import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X, Share, MoreHorizontal, Plus, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

// ──────────────────────────────────────────────────────────────────────────────
// PWAInstallBanner
//
// Shows a sticky bottom install banner on mobile browsers (not in the
// installed PWA). Handles two cases:
//   1. Android/Desktop Chrome — uses native beforeinstallprompt
//   2. iOS Safari — shows manual "Add to Home Screen" instructions
//
// Hidden automatically when:
//   - App is already installed (running as standalone)
//   - User dismissed it (for 3 days)
//   - On desktop (banner is mobile-only; desktop uses navbar button)
// ──────────────────────────────────────────────────────────────────────────────

const PWAInstallBanner: React.FC = () => {
  const { canInstall, isInstalled, isIOS, install, dismiss } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [installing, setInstalling] = useState(false);

  // Don't render if already installed or nothing to show
  if (isInstalled || !canInstall) return null;

  const handleInstall = async () => {
    if (isIOS) {
      setShowIOSGuide(true);
      return;
    }
    setInstalling(true);
    await install();
    setInstalling(false);
  };

  return (
    <>
      {/* ── Sticky Bottom Banner ─────────────────────────────────────────── */}
      <AnimatePresence>
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed bottom-[68px] left-3 right-3 z-[9998] md:hidden"
        >
          <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 rounded-2xl p-4 shadow-2xl shadow-purple-900/40 border border-white/10 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              {/* Icon */}
              <div className="w-11 h-11 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <img src="/favicon.ico" alt="CareerPilot" className="w-7 h-7 rounded-lg" />
              </div>

              {/* Text */}
              <div className="flex-1 min-w-0">
                <p className="text-white font-bold text-sm leading-tight">
                  Install CareerPilot
                </p>
                <p className="text-white/75 text-xs mt-0.5">
                  Fast • Works offline • No App Store needed
                </p>
              </div>

              {/* Install Button */}
              <button
                onClick={handleInstall}
                disabled={installing}
                className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 bg-white text-violet-700 rounded-xl font-bold text-sm shadow-lg hover:bg-violet-50 active:scale-95 transition-all disabled:opacity-70"
              >
                <Download className="w-4 h-4" />
                {installing ? 'Installing…' : 'Install'}
              </button>

              {/* Dismiss */}
              <button
                onClick={dismiss}
                className="flex-shrink-0 p-1.5 text-white/60 hover:text-white transition-colors"
                aria-label="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* ── iOS Manual Guide Modal ───────────────────────────────────────── */}
      <AnimatePresence>
        {showIOSGuide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[10000] flex items-end justify-center md:items-center"
            onClick={() => setShowIOSGuide(false)}
          >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

            {/* Sheet */}
            <motion.div
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 80, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md bg-white dark:bg-gray-900 rounded-t-3xl md:rounded-3xl p-6 shadow-2xl"
            >
              {/* Handle */}
              <div className="w-10 h-1 bg-gray-300 dark:bg-gray-600 rounded-full mx-auto mb-6 md:hidden" />

              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-purple-500/30">
                  <Smartphone className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  Add to Home Screen
                </h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">
                  Follow these 3 easy steps in Safari
                </p>
              </div>

              {/* Steps */}
              <div className="space-y-4 mb-6">
                {[
                  {
                    step: 1,
                    icon: <Share className="w-5 h-5 text-blue-500" />,
                    text: <>Tap the <strong>Share</strong> button <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-xs font-mono"><Share className="w-3 h-3" /></span> at the bottom of Safari</>,
                  },
                  {
                    step: 2,
                    icon: <MoreHorizontal className="w-5 h-5 text-gray-500" />,
                    text: <>Scroll down and tap <strong>"Add to Home Screen"</strong> <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-xs"><Plus className="w-3 h-3" /> Add</span></>,
                  },
                  {
                    step: 3,
                    icon: <Plus className="w-5 h-5 text-green-500" />,
                    text: <>Tap <strong>"Add"</strong> in the top right corner — done! 🎉</>,
                  },
                ].map(({ step, icon, text }) => (
                  <div key={step} className="flex items-start gap-4">
                    <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-900/40 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-indigo-600 dark:text-indigo-400 text-sm font-bold">{step}</span>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed pt-1">
                      {text}
                    </p>
                  </div>
                ))}
              </div>

              <button
                onClick={() => { setShowIOSGuide(false); dismiss(); }}
                className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold shadow-lg hover:opacity-90 transition-opacity"
              >
                Got it!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default PWAInstallBanner;
