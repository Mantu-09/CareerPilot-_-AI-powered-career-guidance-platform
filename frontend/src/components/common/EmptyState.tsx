import React from 'react';
import { motion } from 'framer-motion';
import { 
  Rocket, 
  Search, 
  RefreshCw,
  Bell,
  Clock,
  Sparkles
} from 'lucide-react';

interface EmptyStateProps {
  // Type of empty state
  type: 'coming-soon' | 'no-results' | 'no-data';
  
  // Custom content
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  
  // Actions
  onClearFilters?: () => void;
  onRefresh?: () => void;
  showNotifyButton?: boolean;
  
  // Feature name for coming soon
  featureName?: string;
  
  // Expected launch info
  launchInfo?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  type,
  title,
  description,
  icon,
  onClearFilters,
  onRefresh,
  showNotifyButton = false,
  featureName = 'This feature',
  launchInfo = 'We\'re working hard to bring you the best experience'
}) => {
  // Coming Soon State - Platform is new, no data yet
  if (type === 'coming-soon') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-16 px-6 bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-800 dark:via-gray-800 dark:to-gray-800 rounded-3xl border dark:border-gray-700 border-indigo-100 dark:border-gray-700 shadow-lg dark:shadow-gray-900/30"
      >
        {/* Animated Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', duration: 0.6 }}
          className="relative mx-auto mb-6"
        >
          <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center shadow-xl dark:shadow-gray-900/40">
            <Rocket className="w-12 h-12 text-white" />
          </div>
          {/* Sparkle decorations */}
          <motion.div
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.5, 1, 0.5]
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
            className="absolute -top-2 -right-2"
          >
            <Sparkles className="w-6 h-6 text-yellow-400" />
          </motion.div>
          <motion.div
            animate={{ 
              scale: [1, 1.3, 1],
              opacity: [0.5, 1, 0.5]
            }}
            transition={{ 
              duration: 2.5,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 0.5
            }}
            className="absolute -bottom-1 -left-3"
          >
            <Sparkles className="w-5 h-5 text-purple-400" />
          </motion.div>
        </motion.div>

        {/* Title */}
        <motion.h3
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-3"
        >
          {title || 'Coming Soon!'}
        </motion.h3>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-gray-600 dark:text-gray-300 max-w-md mx-auto mb-6 text-lg"
        >
          {description || `${featureName} is launching soon. ${launchInfo}.`}
        </motion.p>

        {/* Info Badge */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 rounded-full shadow-md border dark:border-gray-700 border-gray-100 dark:border-gray-700 mb-6"
        >
          <Clock className="w-4 h-4 text-indigo-500" />
          <span className="text-sm text-gray-600 dark:text-gray-300">We're collecting data to provide you the best results</span>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex flex-wrap justify-center gap-3"
        >
          {showNotifyButton && (
            <button className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-xl hover:shadow-lg dark:shadow-gray-900/30 hover:scale-105 transition-all flex items-center gap-2">
              <Bell className="w-4 h-4" />
              Notify Me When Available
            </button>
          )}
          {onRefresh && (
            <button
              onClick={onRefresh}
              className="px-6 py-3 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 hover:shadow transition-all flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Check Again
            </button>
          )}
        </motion.div>

        {/* Progress indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-8 max-w-xs mx-auto"
        >
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-2">
            <span>Building...</span>
            <span>Almost there!</span>
          </div>
          <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: '75%' }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
            />
          </div>
        </motion.div>
      </motion.div>
    );
  }

  // No Results - User searched but nothing matches filters
  if (type === 'no-results') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-16 px-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg dark:shadow-gray-900/30 border dark:border-gray-700 border-gray-100 dark:border-gray-700"
      >
        <div className="w-20 h-20 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
          {icon || <Search className="w-10 h-10 text-gray-400" />}
        </div>
        
        <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-2">
          {title || 'No Results Found'}
        </h3>
        
        <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">
          {description || 'Try adjusting your filters or search query to find what you\'re looking for.'}
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          {onClearFilters && (
            <button
              onClick={onClearFilters}
              className="px-6 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition flex items-center gap-2"
            >
              Clear Filters
            </button>
          )}
          {onRefresh && (
            <button
              onClick={onRefresh}
              className="px-6 py-2.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
          )}
        </div>
      </motion.div>
    );
  }

  // No Data - Generic empty state
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center py-16 px-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg dark:shadow-gray-900/30 border dark:border-gray-700 border-gray-100 dark:border-gray-700"
    >
      <div className="w-20 h-20 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
        {icon || <Search className="w-10 h-10 text-gray-400" />}
      </div>
      
      <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-2">
        {title || 'No Data Available'}
      </h3>
      
      <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">
        {description || 'Check back later for updates.'}
      </p>

      {onRefresh && (
        <button
          onClick={onRefresh}
          className="px-6 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition flex items-center gap-2 mx-auto"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      )}
    </motion.div>
  );
};

export default EmptyState;
