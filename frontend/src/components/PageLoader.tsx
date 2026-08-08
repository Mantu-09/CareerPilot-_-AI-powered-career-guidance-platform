import React from 'react';
import { motion } from 'framer-motion';

/**
 * PageLoader — shown while React.lazy() chunks are loading.
 * Appears between route transitions on slow 4G connections.
 */
const PageLoader: React.FC = () => {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900">
      {/* Logo mark */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="flex flex-col items-center gap-5"
      >
        {/* Brand icon */}
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <svg viewBox="0 0 32 32" className="w-9 h-9 text-white" fill="none">
              {/* Compass / career guidance icon */}
              <circle cx="16" cy="16" r="11" stroke="currentColor" strokeWidth="2" />
              <path
                d="M16 5v2M16 25v2M5 16H7M25 16h2"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M20 12l-5 2-2 5 5-2 2-5Z"
                fill="currentColor"
              />
            </svg>
          </div>

          {/* Orbit ring */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0 rounded-2xl"
            style={{ padding: 3 }}
          >
            <div className="w-full h-full rounded-2xl border-2 border-transparent border-t dark:border-gray-700-indigo-500 border-r dark:border-gray-700-violet-500" />
          </motion.div>
        </div>

        {/* Wordmark */}
        <div className="text-center">
          <p className="text-lg font-bold text-gray-800 dark:text-white tracking-tight">
            Career<span className="text-indigo-600 dark:text-indigo-400">Pilot</span>
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400 mt-0.5 tracking-wide">
            Loading...
          </p>
        </div>

        {/* Progress bar */}
        <div className="w-40 h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full"
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
      </motion.div>
    </div>
  );
};

export default PageLoader;
