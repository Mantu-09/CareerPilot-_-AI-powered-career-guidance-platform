import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { 
  Home, 
  Search, 
  BookOpen, 
  GraduationCap, 
  Layers, 
  HelpCircle, 
  ArrowLeft 
} from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center px-4 py-20 text-center">
      <Helmet>
        <title>Page Not Found (404) | CareerPilot</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="description" content="The page you requested could not be found on CareerPilot. Explore our entrance exam hubs, college predictor, or previous papers." />
      </Helmet>

      <div className="max-w-md w-full">
        {/* 404 Badge */}
        <div className="text-7xl sm:text-8xl font-black bg-gradient-to-r from-primary-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
          404
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white mb-3">
          Page Not Found
        </h1>

        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
          The link you followed may be broken, or the page may have been relocated. Use the verified links below to navigate back to our academic guides.
        </p>

        {/* Primary CTA */}
        <div className="mb-8">
          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-sm shadow-sm transition-colors"
          >
            <Home className="w-4 h-4" />
            Back to Homepage
          </Link>
        </div>

        {/* Quick Links Cluster */}
        <div className="border-t border-gray-200 dark:border-gray-800 pt-6">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
            Popular Educational Hubs
          </p>
          <div className="grid grid-cols-2 gap-3 text-left">
            <Link
              to="/exam-calendar"
              className="p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-500 text-xs font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2 transition-colors"
            >
              <BookOpen className="w-4 h-4 text-primary-500 flex-shrink-0" />
              <span>Exam Calendar</span>
            </Link>

            <Link
              to="/colleges/predictor"
              className="p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-500 text-xs font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2 transition-colors"
            >
              <GraduationCap className="w-4 h-4 text-primary-500 flex-shrink-0" />
              <span>Cutoff Predictor</span>
            </Link>

            <Link
              to="/papers"
              className="p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-500 text-xs font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2 transition-colors"
            >
              <Search className="w-4 h-4 text-primary-500 flex-shrink-0" />
              <span>Previous Papers</span>
            </Link>

            <Link
              to="/career-roadmaps"
              className="p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-500 text-xs font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2 transition-colors"
            >
              <Layers className="w-4 h-4 text-primary-500 flex-shrink-0" />
              <span>Career Roadmaps</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
