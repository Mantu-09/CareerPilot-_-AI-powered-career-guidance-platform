import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  User,
  CheckCircle,
  Sparkles,
  GraduationCap,
  Users,
  BookOpen,
  Home,
  HeartHandshake,
  Compass,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { useAuth } from '../context/AuthContext';

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get('redirectTo') || '/';
  // Security: only allow same-origin relative paths — block protocol-relative (//evil.com) and absolute URLs
  const redirectTo = rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/';
  const { register, googleLogin, isAuthenticated } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    role: '',
    agreeTerms: false, over16: false
  });

  const roleOptions = [
    { value: 'student', label: 'Student', icon: GraduationCap, desc: 'Access career guidance & study tools' },
    { value: 'parent', label: 'Parent', icon: Users, desc: 'Monitor your child\'s progress' },
    { value: 'teacher', label: 'Teacher', icon: BookOpen, desc: 'Offer home tutoring services' },
    { value: 'counselor', label: 'Counselor', icon: Compass, desc: 'Provide career counseling' },
    { value: 'pg_owner', label: 'PG Owner', icon: Home, desc: 'List your accommodation' },
    { value: 'mentor', label: 'Mentor', icon: HeartHandshake, desc: 'Guide & mentor students' },
  ];
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [registrationComplete, setRegistrationComplete] = useState(false);

  // Redirect if already authenticated (but not if we just completed registration)
  useEffect(() => {
    if (isAuthenticated && !registrationComplete) {
      const isNewGoogleUser = sessionStorage.getItem('google_new_user');
      if (isNewGoogleUser) {
        sessionStorage.removeItem('google_new_user');
        navigate('/');
      } else {
        navigate(redirectTo);
      }
    }
  }, [isAuthenticated, navigate, registrationComplete, redirectTo]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.fullName.trim()) newErrors.fullName = 'Name is required';
    if (!formData.role) newErrors.role = 'Please select who you are';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Invalid email format';
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 10) newErrors.password = 'Must be at least 10 characters';
    else if (!/[A-Z]/.test(formData.password) || !/[a-z]/.test(formData.password) || !/\d/.test(formData.password) || !/[^A-Za-z0-9]/.test(formData.password)) {
      newErrors.password = 'Use uppercase, lowercase, number, and special character';
    }
    if (!formData.agreeTerms) newErrors.agreeTerms = 'You must agree to continue';
    if (!formData.over16) newErrors.over16 = `Please confirm you are ${SITE_CONFIG.minAge} years of age or older`;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);

    try {
      // Split full name into first + last
      const nameParts = formData.fullName.trim().split(/\s+/);
      const firstName = nameParts[0];
      const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';

      const result = await register({
        firstName,
        lastName,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        ageConfirmed: formData.over16,
      });

      if (result.success) {
        setRegistrationComplete(true);
        // Role-based redirect to onboarding/portal
        const roleRedirects: Record<string, string> = {
          teacher: '/teacher/onboarding',
          counselor: '/counselor/onboarding',
          pg_owner: '/pg-owner/onboarding',
          mentor: '/profile/complete',
          parent: '/profile/complete',
          student: '/',
        };
        navigate(roleRedirects[formData.role] || '/');
      } else {
        setErrors({ submit: result.error || 'Registration failed. Please try again.' });
      }
    } catch {
      setErrors({ submit: 'Registration failed. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const passwordStrength = () => {
    const p = formData.password;
    let s = 0;
    if (p.length >= 10) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[a-z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  };

  const getStrengthColor = () => {
    const s = passwordStrength();
    if (s <= 2) return 'bg-red-500';
    if (s <= 3) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getStrengthWidthClass = () => {
    const s = passwordStrength();
    if (s <= 0) return 'w-0';
    if (s === 1) return 'w-[20%]';
    if (s === 2) return 'w-[40%]';
    if (s === 3) return 'w-[60%]';
    if (s === 4) return 'w-[80%]';
    return 'w-full';
  };

  const getStrengthText = () => {
    const s = passwordStrength();
    if (s <= 2) return 'Weak';
    if (s <= 3) return 'Medium';
    return 'Strong';
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel — Gradient branding */}
      <div className="hidden lg:flex lg:w-[45%] relative bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute inset-0">
          <div className="absolute top-20 -left-10 w-72 h-72 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-60 h-60 bg-pink-400/20 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/3 w-40 h-40 bg-indigo-300/10 rounded-full blur-2xl" />
          {/* Grid pattern overlay */}
          <div className="absolute inset-0 opacity-[0.04] bg-[radial-gradient(circle,_white_1px,_transparent_1px)] bg-[length:24px_24px]" />
        </div>

        <div className="relative flex flex-col justify-center px-12 xl:px-16 py-12 w-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/15 backdrop-blur-sm rounded-full text-sm text-white/90 mb-8 border border-white/20">
              <Sparkles className="w-4 h-4" />
              Free AI-powered career platform
            </div>

            <h1 className="text-4xl xl:text-5xl font-bold text-white mb-4 leading-tight">
              Your Career,<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-pink-200">Reimagined.</span>
            </h1>
            <p className="text-white/70 text-lg mb-10 max-w-md">
              AI-powered guidance, expert mentors, and everything you need — all in one place.
            </p>

            <div className="space-y-4">
              {[
                { icon: '🎯', text: 'Personalized career roadmaps' },
                { icon: '🧠', text: 'AI-powered assessments & insights' },
                { icon: '👨‍🏫', text: 'Connect with expert mentors' },
                { icon: '📚', text: 'Free study materials & resources' },
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
                  className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/15"
                >
                  <span className="text-xl">{feature.icon}</span>
                  <span className="text-white/90 font-medium text-sm">{feature.text}</span>
                </motion.div>
              ))}
            </div>

            <div className="mt-12 flex items-center gap-3">
              <div className="flex -space-x-2">
                {['bg-yellow-400', 'bg-green-400', 'bg-blue-400', 'bg-pink-400'].map((color, i) => (
                  <div key={i} className={`w-8 h-8 ${color} rounded-full border-2 border-white/30 flex items-center justify-center text-xs font-bold text-white/80`}>
                    {['M', 'A', 'R', 'S'][i]}
                  </div>
                ))}
              </div>
              <div className="text-sm text-white/70">
                Students &amp; professionals using CareerPilot
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right Panel — Form */}
      <div className="flex-1 flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4 py-8 sm:px-8 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-[480px]"
        >
          {/* Header */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Create your account</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Get started free — no credit card required</p>
          </div>

          {errors.submit && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 dark:bg-red-900/20 border dark:border-gray-700 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-xl p-3 mb-4 text-sm"
            >
              {errors.submit}
            </motion.div>
          )}

          {/* Google Sign-Up */}
          <button
            type="button"
              onClick={async () => {
                if (!formData.agreeTerms || !formData.over16) {
                  setErrors({
                    ...(formData.agreeTerms ? {} : { agreeTerms: 'You must agree to continue' }),
                    ...(formData.over16 ? {} : { over16: `Please confirm you are ${SITE_CONFIG.minAge} years of age or older` }),
                  });
                  return;
                }
                setIsGoogleLoading(true);
                setErrors({});
                try {
                  const result = await googleLogin({ ageConfirmed: formData.over16 });
                  if (result.success) {
                    if (result.isNewUser) {
                      sessionStorage.setItem('google_age_confirmed', 'true');
                      navigate('/profile/complete');
                    } else {
                      navigate(redirectTo);
                    }
                  } else if (result.error !== 'Redirecting to Google...') {
                    setErrors({ submit: result.error || 'Google sign-up failed' });
                  }
                } catch {
                  setErrors({ submit: 'Google sign-up failed. Please try again.' });
                } finally {
                  setIsGoogleLoading(false);
                }
              }}
            disabled={isLoading || isGoogleLoading}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl hover:shadow-md hover:border-gray-300 dark:border-gray-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGoogleLoading ? (
              <>
                <span className="loader-small"></span>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Signing up...</span>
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

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t dark:border-gray-700 border-gray-200 dark:border-gray-700" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-3 bg-gray-50 dark:bg-gray-900 text-gray-400 uppercase tracking-wider">or</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name + Email row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1 uppercase tracking-wider">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-3 py-2.5 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all ${errors.fullName ? 'border-red-400' : 'border-gray-200 dark:border-gray-700'}`}
                    placeholder="Enter your full name"
                    autoComplete="name"
                  />
                </div>
                {errors.fullName && <p className="text-red-500 text-xs mt-0.5">{errors.fullName}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1 uppercase tracking-wider">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-3 py-2.5 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all ${errors.email ? 'border-red-400' : 'border-gray-200 dark:border-gray-700'}`}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </div>
                {errors.email && <p className="text-red-500 text-xs mt-0.5">{errors.email}</p>}
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1 uppercase tracking-wider">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-10 py-2.5 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all ${errors.password ? 'border-red-400' : 'border-gray-200 dark:border-gray-700'}`}
                  placeholder="Min. 10 characters"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:text-gray-400"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {formData.password && (
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="flex-1 h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className={`h-full ${getStrengthColor()} ${getStrengthWidthClass()} transition-all duration-300`} />
                  </div>
                  <span className="text-xs text-gray-400">{getStrengthText()}</span>
                </div>
              )}
              {errors.password && <p className="text-red-500 text-xs mt-0.5">{errors.password}</p>}
            </div>

            {/* Role Selection — Compact pill grid */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2 uppercase tracking-wider">I am a</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {roleOptions.map(opt => {
                  const Icon = opt.icon;
                  const selected = formData.role === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setFormData(prev => ({ ...prev, role: opt.value }));
                        if (errors.role) setErrors(prev => ({ ...prev, role: '' }));
                      }}
                      className={`group relative flex items-center gap-2 px-3 py-2.5 rounded-xl border dark:border-gray-700 transition-all duration-200 ${
                        selected
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 shadow-sm shadow-indigo-200 dark:shadow-indigo-900/20'
                          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 dark:border-gray-600 dark:hover:border-gray-600 hover:shadow-sm'
                      }`}
                    >
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-all ${
                        selected
                          ? 'bg-indigo-500 text-white'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-400 group-hover:bg-gray-200 dark:bg-gray-700 dark:group-hover:bg-gray-600'
                      }`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className={`text-xs font-semibold truncate ${
                        selected ? 'text-indigo-700 dark:text-indigo-300' : 'text-gray-600 dark:text-gray-400'
                      }`}>
                        {opt.label}
                      </span>
                      {selected && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute -top-1 -right-1 w-4 h-4 bg-indigo-500 rounded-full flex items-center justify-center"
                        >
                          <CheckCircle className="w-3 h-3 text-white" />
                        </motion.div>
                      )}
                    </button>
                  );
                })}
              </div>
              {errors.role && <p className="text-red-500 text-xs mt-1">{errors.role}</p>}
            </div>

            {/* Terms */}
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                name="agreeTerms"
                checked={formData.agreeTerms}
                onChange={handleChange}
                className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-indigo-600 dark:text-indigo-400 focus:ring-indigo-500"
              />
              <span className="text-xs text-gray-500 dark:text-gray-400">
                I agree to the{' '}
                <Link to="/terms" className="text-indigo-600 dark:text-indigo-400 hover:underline">Terms</Link>
                {' & '}
                <Link to="/privacy-policy" className="text-indigo-600 dark:text-indigo-400 hover:underline">Privacy Policy</Link>
              </span>
            </label>
            {errors.agreeTerms && <p className="text-red-500 text-xs -mt-1">{errors.agreeTerms}</p>}

                        {/* Age Gate */}
            <label className="flex items-center gap-2.5 cursor-pointer mt-3">
              <input
                type="checkbox"
                name="over16"
                checked={formData.over16}
                onChange={handleChange}
                className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-indigo-600 dark:text-indigo-400 focus:ring-indigo-500"
              />
              <span className="text-xs text-gray-500 dark:text-gray-400">
                I confirm that I am {SITE_CONFIG.minAge} years of age or older.
              </span>
            </label>
            {errors.over16 && <p className="text-red-500 text-xs -mt-1">{errors.over16}</p>}

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl font-semibold text-sm shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <span className="loader-small"></span>
                  Creating account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-5 text-center text-gray-500 dark:text-gray-400 text-sm">
            Already have an account?{' '}
            <Link to={`/login${redirectTo !== '/' ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ''}`} className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default RegisterPage;

