import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  /** Optional: restrict to specific roles */
  allowedRoles?: string[];
}

/**
 * ProtectedRoute - Wraps routes that require authentication.
 * 
 * If user is not logged in → redirects to /login?redirectTo=<current_path>
 * After login, user is sent back to the original page they wanted.
 * 
 * If allowedRoles is specified, also checks the user's role.
 */
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  // Show nothing while auth state is loading (prevents flash of login page)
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

  // Not authenticated → redirect to login with return URL
  if (!isAuthenticated) {
    const redirectTo = location.pathname + location.search;
    return <Navigate to={`/login?redirectTo=${encodeURIComponent(redirectTo)}`} replace />;
  }

  // Role check (if allowedRoles specified)
  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;

/**
 * useAuthGuard - Hook for guarding individual actions (buttons, forms).
 * 
 * Usage:
 *   const { requireAuth } = useAuthGuard();
 *   
 *   <button onClick={() => requireAuth(() => setShowInquiryModal(true))}>
 *     Send Inquiry
 *   </button>
 * 
 * If user is not logged in, they'll be redirected to login.
 * After login, they'll return to the current page.
 */
export const useAuthGuard = () => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  const requireAuth = (action: () => void) => {
    if (isAuthenticated) {
      action();
    } else {
      const redirectTo = location.pathname + location.search;
      // Use window.location for immediate redirect
      window.location.href = `/login?redirectTo=${encodeURIComponent(redirectTo)}`;
    }
  };

  return { requireAuth, isAuthenticated };
};
