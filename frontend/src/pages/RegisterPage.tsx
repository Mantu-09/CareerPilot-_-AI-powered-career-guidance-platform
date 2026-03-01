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
  Phone,
  CheckCircle,
  Sparkles,
  ChevronDown,
  Users,} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirectTo') || '/';
  const { register, googleLogin, isAuthenticated } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: '',
    grade: '',
    agreeTerms: false
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [registrationComplete, setRegistrationComplete] = useState(false);

  // Redirect if already authenticated (but not if we just completed registration)
  useEffect(() => {
    if (isAuthenticated && !registrationComplete) {
      // Check if this is a new Google user returning from redirect
      const isNewGoogleUser = sessionStorage.getItem('google_new_user');
      if (isNewGoogleUser) {
        sessionStorage.removeItem('google_new_user');
        navigate('/profile/complete');
      } else {
        navigate(redirectTo);
      }
    }
  }, [isAuthenticated, navigate, registrationComplete, redirectTo]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
    
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Invalid email format';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    else if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) newErrors.phone = 'Invalid phone number';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters';
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    if (!formData.role) newErrors.role = 'Please select your role';
    if (!formData.agreeTerms) newErrors.agreeTerms = 'You must agree to the terms';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateStep2()) return;
    
    setIsLoading(true);

    try {
      const result = await register({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        role: formData.role
      });
      
      if (result.success) {
        // Mark registration as complete to prevent auto-redirect
        setRegistrationComplete(true);
        
        // Registration successful - redirect based on role
        if (formData.role === 'teacher') {
          // Redirect teachers to onboarding form for verification
          navigate('/teacher/onboarding');
        } else if (formData.role === 'counselor') {
          navigate('/counselor/onboarding');
        } else if (formData.role === 'pg_owner') {
          navigate('/pg-owner');
        } else {
          // For students, redirect to profile completion for personalized AI guidance
          navigate('/profile/complete');
        }
      } else {
        setErrors({ submit: result.error || 'Registration failed. Please try again.' });
      }
    } catch (err) {
      setErrors({ submit: 'Registration failed. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const passwordStrength = () => {
    const password = formData.password;
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    return strength;
  };

  const getStrengthColor = () => {
    const strength = passwordStrength();
    if (strength <= 2) return 'bg-red-500';
    if (strength <= 3) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getStrengthText = () => {
    const strength = passwordStrength();
    if (strength <= 2) return 'Weak';
    if (strength <= 3) return 'Medium';
    return 'Strong';
  };

  const roles = [
    { 
      value: 'student', 
      label: 'Student', 
      icon: '🎓',
      description: 'Access study materials, papers, assessments & career guidance'
    },
    { 
      value: 'parent', 
      label: 'Parent/Guardian', 
      icon: '👨‍👩‍👧',
      description: 'Track your child\'s progress and get counseling support'
    },
    { 
      value: 'teacher', 
      label: 'Teacher/Educator', 
      icon: '👩‍🏫',
      description: 'Offer classes, manage students & earn from teaching'
    },
    { 
      value: 'counselor', 
      label: 'Career Counselor', 
      icon: '🧭',
      description: 'Provide career guidance and counseling sessions'
    },
    { 
      value: 'mentor', 
      label: 'Mentor', 
      icon: '🤝',
      description: 'Guide students with your industry experience'
    },
    { 
      value: 'pg_owner', 
      label: 'PG/Hostel Owner', 
      icon: '🏠',
      description: 'List your PG, hostel or rental properties for students'
    }
  ];

  const grades = [
    'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12',
    'Undergraduate', 'Postgraduate', 'Working Professional'
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Side - Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="order-2 lg:order-1"
          >
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft p-8 md:p-10 max-w-md mx-auto lg:mx-0">
              {/* Progress Indicator */}
              <div className="flex items-center justify-center gap-4 mb-8">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  step >= 1 ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-500 dark:text-gray-400'
                }`}>
                  1
                </div>
                <div className={`flex-1 h-1 rounded ${step >= 2 ? 'bg-primary-600' : 'bg-gray-200'}`}></div>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  step >= 2 ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-500 dark:text-gray-400'
                }`}>
                  2
                </div>
              </div>

              <div className="text-center mb-8">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 mb-2">
                  {step === 1 ? 'Create Account' : 'Complete Setup'}
                </h1>
                <p className="text-gray-600">
                  {step === 1 
                    ? 'Enter your personal details to get started' 
                    : 'Set up your password and preferences'}
                </p>
              </div>

              {errors.submit && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6"
                >
                  {errors.submit}
                </motion.div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {step === 1 ? (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-6"
                  >
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          First Name
                        </label>
                        <div className="relative">
                          <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                          <input
                            type="text"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleChange}
                            className={`input-field pl-12 ${errors.firstName ? 'border-red-500' : ''}`}
                            placeholder="John"
                          />
                        </div>
                        {errors.firstName && (
                          <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Last Name
                        </label>
                        <input
                          type="text"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleChange}
                          className={`input-field ${errors.lastName ? 'border-red-500' : ''}`}
                          placeholder="Doe"
                        />
                        {errors.lastName && (
                          <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          className={`input-field pl-12 ${errors.email ? 'border-red-500' : ''}`}
                          placeholder="you@example.com"
                        />
                      </div>
                      {errors.email && (
                        <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Phone Number
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          className={`input-field pl-12 ${errors.phone ? 'border-red-500' : ''}`}
                          placeholder="+91 98765 43210"
                        />
                      </div>
                      {errors.phone && (
                        <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={handleNext}
                      className="btn-primary w-full flex items-center justify-center gap-2"
                    >
                      Continue
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-6"
                  >
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          name="password"
                          value={formData.password}
                          onChange={handleChange}
                          className={`input-field pl-12 pr-12 ${errors.password ? 'border-red-500' : ''}`}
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
                      {formData.password && (
                        <div className="mt-2">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className={`h-full ${getStrengthColor()} transition-all`}
                                style={{ width: `${(passwordStrength() / 5) * 100}%` }}
                              />
                            </div>
                            <span className="text-xs text-gray-500 dark:text-gray-400">{getStrengthText()}</span>
                          </div>
                        </div>
                      )}
                      {errors.password && (
                        <p className="text-red-500 text-sm mt-1">{errors.password}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          className={`input-field pl-12 pr-12 ${errors.confirmPassword ? 'border-red-500' : ''}`}
                          placeholder="••••••••"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:text-gray-300"
                        >
                          {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                      {errors.confirmPassword && (
                        <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        I am a
                      </label>
                      <div className="relative">
                        <select
                          name="role"
                          value={formData.role}
                          onChange={handleChange}
                          className={`w-full px-4 py-3.5 pl-12 pr-10 border-2 rounded-xl bg-white dark:bg-gray-800 appearance-none cursor-pointer transition-all focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                            formData.role 
                              ? 'border-primary-400 text-gray-900 dark:text-white' 
                              : 'border-gray-200 dark:border-gray-700 text-gray-500'
                          } ${errors.role ? 'border-red-500' : ''}`}
                        >
                          <option value="" disabled>Select your role</option>
                          {roles.map((role) => (
                            <option key={role.value} value={role.value}>
                              {role.icon} {role.label}
                            </option>
                          ))}
                        </select>
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
                          {formData.role ? (
                            <span className="text-xl">
                              {roles.find(r => r.value === formData.role)?.icon}
                            </span>
                          ) : (
                            <Users className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                          )}
                        </div>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500 pointer-events-none" />
                      </div>
                      {formData.role && (
                        <motion.div
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-2 p-3 bg-primary-50 border border-primary-200 rounded-lg"
                        >
                          <div className="flex items-start gap-2">
                            <span className="text-lg">{roles.find(r => r.value === formData.role)?.icon}</span>
                            <div>
                              <p className="text-sm font-medium text-primary-700">
                                {roles.find(r => r.value === formData.role)?.label}
                              </p>
                              <p className="text-xs text-primary-600">
                                {roles.find(r => r.value === formData.role)?.description}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                      {errors.role && (
                        <p className="text-red-500 text-sm mt-1">{errors.role}</p>
                      )}
                    </div>

                    {formData.role === 'student' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                      >
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Current Grade/Level
                        </label>
                        <select
                          name="grade"
                          value={formData.grade}
                          onChange={handleChange}
                          className="input-field"
                        >
                          <option value="">Select your grade</option>
                          {grades.map((grade) => (
                            <option key={grade} value={grade}>{grade}</option>
                          ))}
                        </select>
                      </motion.div>
                    )}

                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        name="agreeTerms"
                        checked={formData.agreeTerms}
                        onChange={handleChange}
                        className="w-4 h-4 mt-1 rounded border-gray-300 dark:border-gray-600 text-primary-600 focus:ring-primary-500"
                      />
                      <span className="text-sm text-gray-600 dark:text-gray-300">
                        I agree to the{' '}
                        <Link to="/terms" className="text-primary-600 hover:underline">Terms of Service</Link>
                        {' '}and{' '}
                        <Link to="/privacy" className="text-primary-600 hover:underline">Privacy Policy</Link>
                      </span>
                    </label>
                    {errors.agreeTerms && (
                      <p className="text-red-500 text-sm -mt-4">{errors.agreeTerms}</p>
                    )}

                    <div className="flex gap-4">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="btn-secondary flex-1"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        disabled={isLoading}
                        className="btn-primary flex-1 flex items-center justify-center gap-2"
                      >
                        {isLoading ? (
                          <>
                            <span className="loader-small"></span>
                            Creating...
                          </>
                        ) : (
                          <>
                            Create Account
                            <ArrowRight className="w-5 h-5" />
                          </>
                        )}
                      </button>
                    </div>
                  </motion.div>
                )}
              </form>

              {/* Google Sign-Up */}
              <div className="mt-6">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200 dark:border-gray-700"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">Or sign up with</span>
                  </div>
                </div>

                <div className="mt-4">
                  <button
                    type="button"
                    onClick={async () => {
                      setIsGoogleLoading(true);
                      setErrors({});
                      try {
                        const result = await googleLogin();
                        if (result.success) {
                          navigate(result.isNewUser ? '/profile/complete' : redirectTo);
                        } else if (result.error !== 'Redirecting to Google...') {
                          setErrors({ submit: result.error || 'Google sign-up failed' });
                        }
                        // If redirecting, page will navigate away — no action needed
                      } catch (err) {
                        setErrors({ submit: 'Google sign-up failed. Please try again.' });
                      } finally {
                        setIsGoogleLoading(false);
                      }
                    }}
                    disabled={isLoading || isGoogleLoading}
                    className="w-full flex items-center justify-center gap-3 px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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
                </div>
              </div>

              <p className="mt-8 text-center text-gray-600 dark:text-gray-300">
                Already have an account?{' '}
                <Link to={`/login${redirectTo !== '/' ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ''}`} className="text-primary-600 font-semibold hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
          </motion.div>

          {/* Right Side - Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="hidden lg:block order-1 lg:order-2"
          >
            <div className="bg-gradient-to-br from-secondary-600 to-teal-700 rounded-3xl p-10 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-teal-400/20 rounded-full blur-2xl"></div>
              
              <div className="relative">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 rounded-full text-sm mb-6">
                  <Sparkles className="w-4 h-4" />
                  Join 100K+ Students
                </div>
                <h2 className="text-3xl font-bold mb-4">
                  Start Your Career Journey Today
                </h2>
                <p className="text-white/80 mb-8">
                  Create your free account and unlock access to our comprehensive 
                  career guidance platform.
                </p>

                <div className="space-y-4">
                  {[
                    'Free career assessment',
                    'Personalized recommendations',
                    'Access to 500+ counselors',
                    'Connect with expert teachers',
                    'AI-powered career matching'
                  ].map((feature, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
                      className="flex items-center gap-3"
                    >
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <span className="text-white/90">{feature}</span>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-10 pt-10 border-t border-white/20">
                  <div className="flex items-center gap-4">
                    <div className="flex -space-x-3">
                      {['R', 'P', 'A', 'S'].map((initial, i) => (
                        <div
                          key={i}
                          className="w-10 h-10 rounded-full border-2 border-white bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center text-white font-bold text-sm"
                        >
                          {initial}
                        </div>
                      ))}
                    </div>
                    <div>
                      <div className="font-semibold">Join 100,000+</div>
                      <div className="text-white/70 text-sm">Happy students</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
