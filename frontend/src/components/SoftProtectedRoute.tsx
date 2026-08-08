import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Lock, ArrowRight } from 'lucide-react';

interface SoftProtectedRouteProps {
  children: React.ReactNode;
}

/**
 * SoftProtectedRoute — SEO-friendly auth wrapper.
 * 
 * Unlike ProtectedRoute (which redirects to /login), this component:
 * - ALWAYS renders children so Google can crawl and index the page content
 * - Shows a login overlay for unauthenticated real users
 * 
 * Use this for SEO-important pages that also require login to interact:
 * /ai-chat, /assessment, /study-planner
 */
const SoftProtectedRoute: React.FC<SoftProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Show loading spinner while auth state resolves
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-200 dark:border-indigo-800 border-t dark:border-gray-700-indigo-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  // Authenticated → render page normally
  if (isAuthenticated) {
    return <>{children}</>;
  }

  // Not authenticated → render page content BEHIND a login overlay
  // This lets Google crawl the page while prompting real users to sign in
  const redirectTo = encodeURIComponent(location.pathname + location.search);

  return (
    <div className="relative">
      {/* Page content rendered for SEO — visible to crawlers */}
      <div className="pointer-events-none select-none" aria-hidden="false">
        {children}
      </div>

      {/* Login overlay for real users */}
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 mx-4 max-w-md w-full text-center transform animate-fadeIn">
          <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mx-auto mb-5">
            <Lock className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
          </div>
          
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Sign in to continue
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            Create a free account to access this feature and get personalized career guidance.
          </p>

          <button
            onClick={() => navigate(`/login?redirectTo=${redirectTo}`)}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-colors mb-3"
          >
            <LogIn size={18} />
            Sign In
            <ArrowRight size={16} />
          </button>

          <button
            onClick={() => navigate(`/register?redirectTo=${redirectTo}`)}
            className="w-full px-6 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 font-medium rounded-xl transition-colors"
          >
            Create Free Account
          </button>

          <button
            onClick={() => navigate(-1 as any)}
            className="mt-4 text-sm text-gray-400 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
          >
            ← Go back
          </button>
        </div>
      </div>
    </div>
  );
};

export default SoftProtectedRoute;
