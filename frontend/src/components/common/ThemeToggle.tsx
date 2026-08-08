import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

interface ThemeToggleProps {
  variant?: 'button' | 'switch' | 'dropdown';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({ 
  variant = 'button', 
  size = 'md',
  showLabel = false,
  className = '' 
}) => {
  const { toggleTheme, isDark } = useTheme();

  const sizeClasses = {
    sm: 'w-8 h-8 p-1.5',
    md: 'w-10 h-10 p-2',
    lg: 'w-12 h-12 p-2.5',
  };

  const iconSizes = {
    sm: 16,
    md: 20,
    lg: 24,
  };

  if (variant === 'switch') {
    return (
      <button
        onClick={toggleTheme}
        className={`relative inline-flex items-center h-8 w-16 rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 ${
          isDark ? 'bg-primary-600' : 'bg-gray-300'
        } ${className}`}
        aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      >
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className={`inline-flex items-center justify-center w-6 h-6 rounded-full bg-white dark:bg-gray-800 shadow-md transform transition-transform ${
            isDark ? 'translate-x-9' : 'translate-x-1'
          }`}
        >
          {isDark ? (
            <Moon className="w-4 h-4 text-primary-600 dark:text-primary-400" />
          ) : (
            <Sun className="w-4 h-4 text-yellow-500" />
          )}
        </motion.span>
      </button>
    );
  }

  // Default button variant
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={toggleTheme}
      className={`${sizeClasses[size]} rounded-xl flex items-center justify-center gap-2 transition-all duration-300 
        bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-700 
        text-gray-700 dark:text-gray-200 border dark:border-gray-700 border-gray-200 dark:border-gray-700
        focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900 ${className}`}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      <motion.div
        initial={false}
        animate={{ 
          rotate: isDark ? 360 : 0,
          scale: [1, 1.2, 1]
        }}
        transition={{ duration: 0.5, ease: 'easeInOut' }}
      >
        {isDark ? (
          <Moon className={`w-${iconSizes[size] / 4} h-${iconSizes[size] / 4}`} style={{ width: iconSizes[size], height: iconSizes[size] }} />
        ) : (
          <Sun className={`w-${iconSizes[size] / 4} h-${iconSizes[size] / 4}`} style={{ width: iconSizes[size], height: iconSizes[size] }} />
        )}
      </motion.div>
      {showLabel && (
        <span className="text-sm font-medium">
          {isDark ? 'Dark' : 'Light'}
        </span>
      )}
    </motion.button>
  );
};

// Compact toggle for mobile menus
export const ThemeToggleCompact: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { toggleTheme, isDark } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className={`flex items-center gap-3 w-full px-4 py-3 text-left rounded-xl transition-colors
        hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 ${className}`}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      <div className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700">
        {isDark ? (
          <Moon className="w-5 h-5 text-primary-500" />
        ) : (
          <Sun className="w-5 h-5 text-yellow-500" />
        )}
      </div>
      <div>
        <p className="font-medium">{isDark ? 'Dark Mode' : 'Light Mode'}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Click to switch to {isDark ? 'light' : 'dark'} mode
        </p>
      </div>
    </button>
  );
};

export default ThemeToggle;
