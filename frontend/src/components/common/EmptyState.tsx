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
  actions?: React.ReactNode;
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
  actions,
  showNotifyButton = false,
  featureName = 'This section',
  launchInfo = 'Listings are currently unavailable from the directory service'
}) => {
  if (type === 'coming-soon') {
    return (
      <div className="text-center py-16 px-6 bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-800 dark:via-gray-800 dark:to-gray-800 rounded-3xl border dark:border-gray-700 border-indigo-100 dark:border-gray-700 shadow-lg dark:shadow-gray-900/30">
        {/* Status Icon */}
        <div className="relative mx-auto mb-6">
          <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center shadow-xl dark:shadow-gray-900/40">
            <Rocket className="w-12 h-12 text-white" />
          </div>
          <div className="absolute -top-2 -right-2">
            <Sparkles className="w-6 h-6 text-yellow-400" />
          </div>
          <div className="absolute -bottom-1 -left-3">
            <Sparkles className="w-5 h-5 text-purple-400" />
          </div>
        </div>

        {/* Title */}
        <h3
          className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-3"
        >
          {title || 'Directory Listings Unavailable'}
        </h3>

        {/* Description */}
        <p
          className="text-gray-600 dark:text-gray-300 max-w-md mx-auto mb-6 text-lg"
        >
          {description || `${featureName} listings are temporarily unavailable. ${launchInfo}.`}
        </p>

        {/* Info Badge */}
        <div
          className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 rounded-full shadow-md border dark:border-gray-700 border-gray-100 dark:border-gray-700 mb-6"
        >
          <Clock className="w-4 h-4 text-indigo-500" />
          <span className="text-sm text-gray-600 dark:text-gray-300">Explore our public guides and exam resources while live feeds reconnect</span>
        </div>

        {/* Action Buttons */}
        <div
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
        </div>

        {/* Progress indicator */}
        <div
          className="mt-8 max-w-xs mx-auto"
        >
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-2">
            <span>Building...</span>
            <span>Almost there!</span>
          </div>
          <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  // No Results - User searched but nothing matches filters
  if (type === 'no-results') {
    return (
      <div className="text-center py-16 px-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg dark:shadow-gray-900/30 border dark:border-gray-700 border-gray-100 dark:border-gray-700">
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
      </div>
    );
  }

  // No Data - Generic empty state
  return (
    <div className="text-center py-16 px-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg dark:shadow-gray-900/30 border dark:border-gray-700 border-gray-100 dark:border-gray-700">
      <div className="w-20 h-20 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
        {icon || <Search className="w-10 h-10 text-gray-400" />}
      </div>
      
      <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-2">
        {title || 'No Data Available'}
      </h3>
      
      <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">
        {description || 'Check back later for updates.'}
      </p>

      {(onRefresh || actions) && (
        <div className="flex flex-wrap justify-center gap-3">
          {onRefresh && (
            <button
              onClick={onRefresh}
              className="px-6 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
          )}
          {actions}
        </div>
      )}
    </div>
  );
};

export default EmptyState;
