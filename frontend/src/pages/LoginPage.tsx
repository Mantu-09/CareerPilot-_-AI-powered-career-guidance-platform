import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  GraduationCap,
  CheckCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Admin role check helper
const isAdminRole = (role: string) => {
  const adminRoles = ['super_admin', 'platform_admin', 'developer', 'support', 'content_manager', 'moderator'];
  return adminRoles.includes(role);
};

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get('redirectTo') || '/';
  // Security: only allow same-origin relative paths — block protocol-relative (//evil.com) and absolute URLs
  const redirectTo = rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/';
  const { login, googleLogin, isAuthenticated, user } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [error, setError] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [pendingGoogleToken, setPendingGoogleToken] = useState<string | null>(null);
  const [googleOver16, setGoogleOver16] = useState(false);
  const [googleAgreeTerms, setGoogleAgreeTerms] = useState(false);

  // Show session-expired message if redirected from forceLogout
  useEffect(() => {
    const msg = sessionStorage.getItem('authMessage');
    if (msg) {
      setAuthMessage(msg);
      sessionStorage.removeItem('authMessage');
    }
  }, []);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      // Check if this is a new Google user returning from redirect
      const isNewGoogleUser = sessionStorage.getItem('google_new_user');
      if (isNewGoogleUser) {
        sessionStorage.removeItem('google_new_user');
        // Go to homepage — ProfileCompletionPrompt banner will nudge profile completion
        navigate('/');
        return;
      }
      // Role-based redirect after login
      if (isAdminRole(user.role)) {
        navigate(redirectTo !== '/' ? redirectTo : '/admin');
      } else if (user.role === 'teacher' || user.role === 'teacher_pending') {
        navigate(redirectTo !== '/' ? redirectTo : '/teacher');
      } else if (user.role === 'counselor') {
        navigate(redirectTo !== '/' ? redirectTo : '/counselor');
      } else if (user.role === 'pg_owner') {
        navigate(redirectTo !== '/' ? redirectTo : '/pg-owner');
      } else {
        navigate(redirectTo);
      }
    }
  }, [isAuthenticated, user, navigate, redirectTo]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const result = await login(formData.email, formData.password);
      
      if (result.success) {
        // Let the useEffect handle redirect (it checks admin role etc.)
        // This prevents double-navigation for admin users
      } else {
        setError(result.error || 'Invalid email or password');
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    'Access personalized career recommendations',
    'Track your assessment progress',
    'Book sessions with counselors',
    'Save favorite teachers and counselors'
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Side - Info */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="hidden lg:block"
          >
            <div className="bg-gradient-to-br from-primary-600 to-blue-700 rounded-3xl p-10 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-40 h-40 bg-white dark:bg-gray-800/10 rounded-full blur-3xl"></div>
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-400/20 rounded-full blur-2xl"></div>
              
              <div className="relative">
                <GraduationCap className="w-16 h-16 mb-6" />
                <h2 className="text-3xl font-bold mb-4">
                  Welcome Back to CareerPilot
                </h2>
                <p className="text-white/80 mb-8">
                  Continue your journey towards finding the perfect career path. 
                  Your personalized guidance awaits.
                </p>

                <div className="space-y-4">
                  {features.map((feature, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
                      className="flex items-center gap-3"
                    >
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <span className="text-white/90">{feature}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Side - Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft p-8 md:p-10 max-w-md mx-auto lg:mx-0 lg:ml-auto">
              <div className="text-center mb-8">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 mb-2">
                  Sign In
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  Enter your credentials to access your account
                </p>
              </div>

              {authMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-amber-50 dark:bg-amber-900/30 border dark:border-gray-700 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 rounded-xl p-4 mb-6 flex items-center gap-2"
                >
                  <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>{authMessage}</span>
                </motion.div>
              )}

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-50 dark:bg-red-900/30 border dark:border-gray-700 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-xl p-4 mb-6"
                >
                  {error}
                </motion.div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      autoComplete="email"
                      className="input-field pl-12"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      minLength={6}
                      autoComplete="current-password"
                      className="input-field pl-12 pr-12"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:text-gray-300"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      name="rememberMe"
                      checked={formData.rememberMe}
                      onChange={handleChange}
                      className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-primary-600 dark:text-primary-400 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-600 dark:text-gray-300">Remember me</span>
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-sm text-primary-600 dark:text-primary-400 hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary w-full flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <span className="loader-small"></span>
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign In
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-8">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t dark:border-gray-700 border-gray-200 dark:border-gray-700"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">Or continue with</span>
                  </div>
                </div>

                <div className="mt-6">
                  <button
                    type="button"
                    onClick={async () => {
                      setIsGoogleLoading(true);
                      setError('');
                      try {
                        const result = await googleLogin();
                        if (result.requiresAgeConfirmation && result.pendingIdToken) {
                          setPendingGoogleToken(result.pendingIdToken);
                          setError('');
                        } else if (result.success) {
                          if (result.isNewUser) {
                            sessionStorage.setItem('google_age_confirmed', 'true');
                            navigate('/profile/complete');
                          } else {
                            navigate(redirectTo);
                          }
                        } else if (result.error !== 'Redirecting to Google...') {
                          setError(result.error || 'Google sign-in failed');
                        }
                        // If redirecting, page will navigate away — no action needed
                      } catch (err) {
                        setError('Google sign-in failed. Please try again.');
                      } finally {
                        setIsGoogleLoading(false);
                      }
                    }}
                    disabled={isLoading || isGoogleLoading}
                    className="w-full flex items-center justify-center gap-3 px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 hover:border-gray-300 dark:border-gray-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isGoogleLoading ? (
                      <>
                        <span className="loader-small"></span>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Signing in...</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                        </svg>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Continue with Google</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <p className="mt-8 text-center text-gray-600 dark:text-gray-300">
                Don't have an account?{' '}
                <Link to={`/register${redirectTo !== '/' ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ''}`} className="text-primary-600 dark:text-primary-400 font-semibold hover:underline">
                  Sign up for free
                </Link>
              </p>

              {pendingGoogleToken && (
                <div
                  className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Age confirmation for new Google account"
                >
                  <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200 dark:border-gray-700 space-y-4">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Confirm Age &amp; Terms to Create Account</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      CareerPilot accounts require users to be at least 16 years old. Please confirm before creating your account with Google.
                    </p>
                    <label className="flex items-start gap-2.5 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={googleAgreeTerms}
                        onChange={(e) => setGoogleAgreeTerms(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded border-gray-300 text-primary-600"
                      />
                      <span>I agree to the Terms &amp; Privacy Policy.</span>
                    </label>
                    <label className="flex items-start gap-2.5 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={googleOver16}
                        onChange={(e) => setGoogleOver16(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded border-gray-300 text-primary-600"
                      />
                      <span>I confirm that I am 16 years of age or older.</span>
                    </label>
                    <div className="flex items-center justify-end gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => { setPendingGoogleToken(null); setGoogleOver16(false); setGoogleAgreeTerms(false); }}
                        className="px-4 py-2 text-sm rounded-xl border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={!googleOver16 || !googleAgreeTerms || isGoogleLoading}
                        onClick={async () => {
                          setIsGoogleLoading(true);
                          const confirmRes = await googleLogin({ ageConfirmed: true, pendingIdToken: pendingGoogleToken });
                          setIsGoogleLoading(false);
                          if (confirmRes.success) {
                            sessionStorage.setItem('google_age_confirmed', 'true');
                            setPendingGoogleToken(null);
                            navigate(confirmRes.isNewUser ? '/profile/complete' : redirectTo);
                          } else {
                            setPendingGoogleToken(null);
                            setError(confirmRes.error || 'Google registration failed');
                          }
                        }}
                        className="px-4 py-2 text-sm rounded-xl bg-primary-600 text-white font-semibold disabled:opacity-50"
                      >
                        Create Account
                      </button>
                    </div>
                  </div>
                </div>
              )}


            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
