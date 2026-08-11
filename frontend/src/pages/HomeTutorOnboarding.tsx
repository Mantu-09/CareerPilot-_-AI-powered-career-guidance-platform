import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config/apiBaseUrl';
import {
  User,
  MapPin,
  GraduationCap,
  IndianRupee,
  Camera,
  FileText,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Briefcase
} from 'lucide-react';

interface FormData {
  // Personal Information
  full_name: string;
  email: string;
  phone: string;
  alternate_phone: string;
  gender: string;
  date_of_birth: string;
  profile_image: string;
  
  // Tutor Type
  tutor_type: string;
  current_occupation: string;
  institution_name: string;
  
  // Location
  city: string;
  state: string;
  area: string;
  pincode: string;
  full_address: string;
  service_radius_km: number;
  
  // Teaching Info
  subjects: string[];
  classes: string[];
  boards: string[];
  languages: string[];
  experience_years: number;
  
  // Qualifications
  highest_qualification: string;
  qualification_details: string;
  specializations: string[];
  achievements: string;
  
  // Documents
  id_proof_type: string;
  id_proof_number: string;
  id_proof_image: string;
  education_proof_image: string;
  
  // Fees & Availability
  hourly_rate: number;
  monthly_rate: number;
  is_negotiable: boolean;
  demo_class_free: boolean;
  available_days: string[];
  available_time_slots: { morning: boolean; afternoon: boolean; evening: boolean };
  max_students: number;
  
  // Profile
  bio: string;
  teaching_methodology: string;
  why_choose_me: string;
}

const HomeTutorOnboarding: React.FC = () => {
  const navigate = useNavigate();
  const { user, token, isLoading: authLoading, logout } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [checkingProfile, setCheckingProfile] = useState(true);
  const [preFilledFields, setPreFilledFields] = useState<Set<string>>(new Set());

  const isTokenErrorMessage = (message?: string): boolean => {
    if (!message) return false;
    const normalized = message.toLowerCase();
    return normalized.includes('invalid or expired token') || normalized.includes('authentication required') || normalized.includes('invalid token');
  };

  const normalizeToken = (value: string | null | undefined): string | null => {
    if (!value) return null;
    const trimmed = value.trim();
    if (!trimmed || trimmed === 'null' || trimmed === 'undefined') return null;
    return trimmed;
  };

  const refreshAccessToken = useCallback(async (): Promise<string | null> => {
    // Only attempt refresh if there's evidence of a prior session in localStorage.
    // The actual refresh token is stored as an HttpOnly cookie (not in localStorage),
    // so we use stored user/token data as a session hint before hitting the endpoint.
    const hasSession = !!(
      localStorage.getItem('authUser') ||
      localStorage.getItem('token') ||
      localStorage.getItem('authToken')
    );
    if (!hasSession) return null;

    try {
      // Send with credentials:include so the browser attaches the HttpOnly cookie
      const refreshRes = await fetch(`${API_BASE_URL}/api/v1/auth/refresh-token`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      const refreshData = await refreshRes.json();
      if (refreshRes.ok && refreshData.success && refreshData.data?.token) {
        const newAccessToken = refreshData.data.token;
        localStorage.setItem('token', newAccessToken);
        localStorage.setItem('authToken', newAccessToken);
        return newAccessToken;
      }
    } catch {
      // Network error — return null to trigger logout flow
    }

    return null;
  }, []);

  const fetchWithAuthRetry = useCallback(async (
    url: string,
    init: RequestInit = {}
  ): Promise<Response | null> => {
    const existingHeaders = init.headers ? (init.headers as Record<string, string>) : {};
    const accessToken = normalizeToken(token) || normalizeToken(localStorage.getItem('token'));

    if (!accessToken) return null;

    let response = await fetch(url, {
      ...init,
      headers: {
        ...existingHeaders,
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (response.status !== 401) return response;

    const newAccessToken = await refreshAccessToken();
    if (!newAccessToken) return response;

    response = await fetch(url, {
      ...init,
      headers: {
        ...existingHeaders,
        Authorization: `Bearer ${newAccessToken}`,
      },
    });

    return response;
  }, [refreshAccessToken, token]);
  
  const totalSteps = 6;

  const [formData, setFormData] = useState<FormData>({
    full_name: '',
    email: '',
    phone: '',
    alternate_phone: '',
    gender: '',
    date_of_birth: '',
    profile_image: '',
    
    tutor_type: '',
    current_occupation: '',
    institution_name: '',
    
    city: '',
    state: '',
    area: '',
    pincode: '',
    full_address: '',
    service_radius_km: 5,
    
    subjects: [],
    classes: [],
    boards: [],
    languages: [],
    experience_years: 0,
    
    highest_qualification: '',
    qualification_details: '',
    specializations: [],
    achievements: '',
    
    id_proof_type: '',
    id_proof_number: '',
    id_proof_image: '',
    education_proof_image: '',
    
    hourly_rate: 300,
    monthly_rate: 0,
    is_negotiable: true,
    demo_class_free: true,
    available_days: [],
    available_time_slots: { morning: false, afternoon: false, evening: false },
    max_students: 10,
    
    bio: '',
    teaching_methodology: '',
    why_choose_me: ''
  });

  // Options
  const tutorTypes = [
    { value: 'student', label: 'College Student', desc: 'Earning while studying' },
    { value: 'professional', label: 'Professional Tutor', desc: 'Full-time teaching' },
    { value: 'retired', label: 'Retired Teacher', desc: 'Experienced educator' },
    { value: 'homemaker', label: 'Homemaker', desc: 'Skilled housewife' },
    { value: 'working', label: 'Working Professional', desc: 'Part-time teaching' }
  ];

  const subjectsList = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'Hindi',
    'Computer Science', 'Economics', 'Accountancy', 'Business Studies',
    'History', 'Geography', 'Political Science', 'Sanskrit', 'French',
    'German', 'Social Science', 'Environmental Science', 'Art & Craft',
    'Music', 'Spoken English', 'Competitive Exams'
  ];

  const classesList = [
    'Nursery', 'LKG', 'UKG', 'Class 1', 'Class 2', 'Class 3', 'Class 4',
    'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10',
    'Class 11', 'Class 12', 'College Level', 'Competitive Exams'
  ];

  const boardsList = ['CBSE', 'ICSE', 'State Board', 'IB', 'IGCSE', 'Other'];
  
  const languagesList = ['English', 'Hindi', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Bengali', 'Marathi', 'Gujarati', 'Punjabi'];
  
  const qualificationsList = [
    'High School', '12th Pass', 'Diploma', 'Undergraduate', 'Graduate',
    'Post Graduate', 'B.Ed', 'M.Ed', 'PhD', 'Professional Degree'
  ];

  const specializationsList = [
    'IIT-JEE Preparation', 'NEET Preparation', 'Olympiad Training',
    'Special Needs Education', 'Remedial Teaching', 'Creative Learning',
    'CBSE Board Expert', 'ICSE Board Expert', 'Handwriting Improvement',
    'Personality Development', 'Competitive Exam Coaching'
  ];

  const statesList = [
    'Delhi', 'Maharashtra', 'Karnataka', 'Tamil Nadu', 'Telangana',
    'Gujarat', 'Rajasthan', 'Uttar Pradesh', 'West Bengal', 'Punjab',
    'Haryana', 'Bihar', 'Madhya Pradesh', 'Andhra Pradesh', 'Kerala',
    'Odisha', 'Jharkhand', 'Assam', 'Chhattisgarh', 'Uttarakhand'
  ];

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  // Check existing profile — wait for auth verification to complete first
  useEffect(() => {
    if (authLoading) return; // Wait until AuthContext finishes verifying/refreshing token

    const checkProfile = async () => {
      if (!user || !token) {
        navigate('/register?redirectTo=' + encodeURIComponent('/home-tutors/register'));
        return;
      }

      try {
        const response = await fetchWithAuthRetry(`${API_BASE_URL}/api/v1/home-tutors/my-profile`);

        if (!response) {
          navigate('/login', { state: { message: 'Please log in again.' } });
          return;
        }

        if (response.status === 401) {
          // Token rejected — session expired
          logout();
          navigate('/login', { state: { message: 'Session expired. Please log in again.' } });
          return;
        }

        if (!response.ok) {
          try {
            const failedData = await response.json();
            if (isTokenErrorMessage(failedData?.message)) {
              logout();
              navigate('/login', { state: { message: 'Session expired. Please log in again.' } });
              return;
            }
          } catch {
            // Ignore parsing failures for non-JSON error responses
          }
        }
        
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            // User already registered
            navigate('/home-tutors/my-profile', {
              state: { message: 'You are already registered as a home tutor' }
            });
            return;
          }
        }
      } catch (err) {
        // No profile exists, continue with onboarding
      }
      setCheckingProfile(false);
    };

    checkProfile();
  }, [user, token, authLoading, navigate, logout, fetchWithAuthRetry]);

  // Fetch pre-fill data from student profile
  useEffect(() => {
    const fetchPreFillData = async () => {
      if (authLoading || !user || !token) return;

      try {
        const response = await fetchWithAuthRetry(`${API_BASE_URL}/api/v1/home-tutors/pre-fill`);

        if (!response || response.status === 401) {
          logout();
          navigate('/login', { state: { message: 'Session expired. Please log in again.' } });
          return;
        }

        if (!response.ok) {
          try {
            const failedData = await response.json();
            if (isTokenErrorMessage(failedData?.message)) {
              logout();
              navigate('/login', { state: { message: 'Session expired. Please log in again.' } });
              return;
            }
          } catch {
            // Ignore parsing failures for non-JSON error responses
          }
        }

        if (response.ok) {
          const result = await response.json();
          if (result.success && result.data) {
            const data = result.data;
            const filled = new Set<string>();

            setFormData(prev => {
              const updated = { ...prev };

              if (data.full_name) { updated.full_name = data.full_name; filled.add('full_name'); }
              if (data.email) { updated.email = data.email; filled.add('email'); }
              if (data.phone) { updated.phone = data.phone; filled.add('phone'); }
              if (data.gender) { updated.gender = data.gender; filled.add('gender'); }
              if (data.date_of_birth) { updated.date_of_birth = data.date_of_birth; filled.add('date_of_birth'); }
              if (data.city) { updated.city = data.city; filled.add('city'); }
              if (data.state) { updated.state = data.state; filled.add('state'); }
              if (data.pincode) { updated.pincode = data.pincode; filled.add('pincode'); }
              if (data.highest_qualification) { updated.highest_qualification = data.highest_qualification; filled.add('highest_qualification'); }
              if (data.institution_name) { updated.institution_name = data.institution_name; filled.add('institution_name'); }
              if (data.tutor_type) { updated.tutor_type = data.tutor_type; filled.add('tutor_type'); }
              if (data.current_occupation) { updated.current_occupation = data.current_occupation; filled.add('current_occupation'); }
              if (data.subjects && data.subjects.length > 0) { updated.subjects = data.subjects; filled.add('subjects'); }
              if (data.boards && data.boards.length > 0) { updated.boards = data.boards; filled.add('boards'); }
              if (data.languages && data.languages.length > 0) { updated.languages = data.languages; filled.add('languages'); }

              return updated;
            });

            setPreFilledFields(filled);
          }
        }
      } catch (err) {
        // Pre-fill is optional, continue without it
        console.log('Pre-fill data not available');
      }
    };

    fetchPreFillData();
  }, [user, token, authLoading, logout, navigate, fetchWithAuthRetry]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleArrayToggle = (field: keyof FormData, value: string) => {
    setFormData(prev => {
      const arr = prev[field] as string[];
      return {
        ...prev,
        [field]: arr.includes(value)
          ? arr.filter(item => item !== value)
          : [...arr, value]
      };
    });
  };

  const handleTimeSlotToggle = (slot: 'morning' | 'afternoon' | 'evening') => {
    setFormData(prev => ({
      ...prev,
      available_time_slots: {
        ...prev.available_time_slots,
        [slot]: !prev.available_time_slots[slot]
      }
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size should be less than 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, [field]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        if (!formData.full_name || !formData.email || !formData.phone || !formData.gender) {
          setError('Please fill all required fields');
          return false;
        }
        break;
      case 2:
        if (!formData.tutor_type) {
          setError('Please select your tutor type');
          return false;
        }
        break;
      case 3:
        if (!formData.city || !formData.state || !formData.area || !formData.pincode) {
          setError('Please fill all location details');
          return false;
        }
        break;
      case 4:
        if (formData.subjects.length === 0 || formData.classes.length === 0 || formData.boards.length === 0) {
          setError('Please select at least one subject, class, and board');
          return false;
        }
        if (!formData.highest_qualification) {
          setError('Please select your highest qualification');
          return false;
        }
        break;
      case 5:
        if (formData.hourly_rate <= 0) {
          setError('Please enter a valid hourly rate');
          return false;
        }
        if (formData.available_days.length === 0) {
          setError('Please select at least one available day');
          return false;
        }
        break;
      case 6:
        if (!formData.bio || formData.bio.length < 50) {
          setError('Please write a bio of at least 50 characters');
          return false;
        }
        break;
    }
    setError('');
    return true;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, totalSteps));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;
    
    setLoading(true);
    setError('');

    try {
      if (!token) {
        logout();
        navigate('/login', { state: { message: 'Please log in to register as a tutor.' } });
        return;
      }

      const response = await fetchWithAuthRetry(`${API_BASE_URL}/api/v1/home-tutors/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (!response) {
        logout();
        navigate('/login', { state: { message: 'Please log in and try again.' } });
        return;
      }

      if (response.status === 401) {
        logout();
        navigate('/login', { state: { message: 'Session expired. Please log in and try again.' } });
        return;
      }

      const data = await response.json();

      if (isTokenErrorMessage(data?.message)) {
        logout();
        navigate('/login', { state: { message: 'Session expired. Please log in and try again.' } });
        return;
      }

      if (data.success) {
        setSuccess(true);
      } else {
        setError(data.message || 'Registration failed');
      }
    } catch (err) {
      setError('Failed to register. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (checkingProfile) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t dark:border-gray-700-transparent"></div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 p-8 max-w-md text-center"
        >
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900/40 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4">Registration Successful!</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Your profile is now pending admin verification. You'll be notified once your profile is approved and visible to parents.
          </p>
          <div className="space-y-3">
            <button
              onClick={() => navigate('/home-tutors')}
              className="w-full py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition"
            >
              Browse Other Tutors
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition"
            >
              Go to Home
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">Become a Home Tutor</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">Earn by teaching from home</p>
            </div>
            <div className="flex items-center gap-2">
              {Array.from({ length: totalSteps }).map((_, i) => (
                <div
                  key={i}
                  className={`w-8 h-2 rounded-full transition-colors ${
                    i + 1 <= currentStep ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-700'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Error Alert */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-6 p-4 bg-red-50 dark:bg-red-900/30 border dark:border-gray-700 border-red-200 dark:border-red-800 rounded-lg flex items-center gap-3"
            >
              <AlertCircle className="w-5 h-5 text-red-500" />
              <p className="text-red-700 dark:text-red-300">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pre-filled Banner */}
        {preFilledFields.size > 0 && currentStep === 1 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-green-50 dark:bg-green-900/30 border dark:border-gray-700 border-green-200 dark:border-green-800 rounded-lg flex items-center gap-3"
          >
            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
            <p className="text-green-700 dark:text-green-300 text-sm">
              <span className="font-semibold">{preFilledFields.size} fields</span> have been pre-filled from your student profile. You can edit them if needed.
            </p>
          </motion.div>
        )}

        {/* Step Content */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg dark:shadow-gray-900/30 p-6 md:p-8"
        >
          {/* Step 1: Personal Information */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/40 rounded-xl flex items-center justify-center">
                  <User className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Personal Information</h2>
                  <p className="text-gray-500 dark:text-gray-400">Tell us about yourself</p>
                </div>
              </div>

              {/* Profile Image */}
              <div className="flex justify-center mb-6">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden flex items-center justify-center">
                    {formData.profile_image ? (
                      <img src={formData.profile_image} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="w-8 h-8 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                    )}
                  </div>
                  <label className="absolute bottom-0 right-0 w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-indigo-700 transition">
                    <Camera className="w-4 h-4 text-white" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      title="Upload profile image"
                      onChange={(e) => handleImageUpload(e, 'profile_image')}
                    />
                  </label>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Enter your full name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Gender <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    title="Select gender"
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="your.email@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Phone <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="9876543210"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Alternate Phone
                  </label>
                  <input
                    type="tel"
                    name="alternate_phone"
                    value={formData.alternate_phone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Optional"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    name="date_of_birth"
                    value={formData.date_of_birth}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    title="Select date of birth"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Tutor Type */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/40 rounded-xl flex items-center justify-center">
                  <Briefcase className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Tutor Type</h2>
                  <p className="text-gray-500 dark:text-gray-400">Select your category</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {tutorTypes.map((type) => (
                  <div
                    key={type.value}
                    onClick={() => setFormData(prev => ({ ...prev, tutor_type: type.value }))}
                    className={`p-4 border-2 rounded-xl cursor-pointer transition ${
                      formData.tutor_type === type.value
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:border-gray-600'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-800 dark:text-gray-100">{type.label}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{type.desc}</p>
                      </div>
                      {formData.tutor_type === type.value && (
                        <CheckCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {formData.tutor_type && (
                <div className="mt-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Current Occupation/Course
                    </label>
                    <input
                      type="text"
                      name="current_occupation"
                      value={formData.current_occupation}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="e.g., B.Tech 3rd Year, Retired School Teacher"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      College/Institution Name
                    </label>
                    <input
                      type="text"
                      name="institution_name"
                      value={formData.institution_name}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="Name of your college or school"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Location */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/40 rounded-xl flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Location Details</h2>
                  <p className="text-gray-500 dark:text-gray-400">Where will you teach?</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    State <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    title="Select state"
                  >
                    <option value="">Select State</option>
                    {statesList.map(state => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Enter your city"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Area/Locality <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="area"
                    value={formData.area}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="e.g., Koramangala, Andheri East"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Pincode <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="6 digit pincode"
                    maxLength={6}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Full Address
                  </label>
                  <textarea
                    name="full_address"
                    value={formData.full_address}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Complete address (optional)"
                    rows={2}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Service Radius (km)
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      name="service_radius_km"
                      min="1"
                      max="20"
                      value={formData.service_radius_km}
                      onChange={handleInputChange}
                      className="flex-1"
                      title="Service radius in km"
                    />
                    <span className="w-12 text-center font-medium">{formData.service_radius_km} km</span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">How far are you willing to travel for tuition?</p>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Teaching & Qualifications */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/40 rounded-xl flex items-center justify-center">
                  <GraduationCap className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Teaching & Qualifications</h2>
                  <p className="text-gray-500 dark:text-gray-400">What will you teach?</p>
                </div>
              </div>

              {/* Subjects */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Subjects <span className="text-red-500">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {subjectsList.map(subject => (
                    <button
                      key={subject}
                      type="button"
                      onClick={() => handleArrayToggle('subjects', subject)}
                      className={`px-3 py-1.5 rounded-full text-sm transition ${
                        formData.subjects.includes(subject)
                          ? 'bg-indigo-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                      }`}
                    >
                      {subject}
                    </button>
                  ))}
                </div>
              </div>

              {/* Classes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Classes <span className="text-red-500">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {classesList.map(cls => (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => handleArrayToggle('classes', cls)}
                      className={`px-3 py-1.5 rounded-full text-sm transition ${
                        formData.classes.includes(cls)
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                      }`}
                    >
                      {cls}
                    </button>
                  ))}
                </div>
              </div>

              {/* Boards */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Boards <span className="text-red-500">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {boardsList.map(board => (
                    <button
                      key={board}
                      type="button"
                      onClick={() => handleArrayToggle('boards', board)}
                      className={`px-3 py-1.5 rounded-full text-sm transition ${
                        formData.boards.includes(board)
                          ? 'bg-purple-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                      }`}
                    >
                      {board}
                    </button>
                  ))}
                </div>
              </div>

              {/* Languages */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Teaching Languages
                </label>
                <div className="flex flex-wrap gap-2">
                  {languagesList.map(lang => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => handleArrayToggle('languages', lang)}
                      className={`px-3 py-1.5 rounded-full text-sm transition ${
                        formData.languages.includes(lang)
                          ? 'bg-orange-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Highest Qualification <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="highest_qualification"
                    value={formData.highest_qualification}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    title="Select highest qualification"
                  >
                    <option value="">Select Qualification</option>
                    {qualificationsList.map(qual => (
                      <option key={qual} value={qual}>{qual}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Experience (Years)
                  </label>
                  <input
                    type="number"
                    name="experience_years"
                    value={formData.experience_years}
                    onChange={handleInputChange}
                    min="0"
                    max="50"
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    title="Years of teaching experience"
                    placeholder="0"
                  />
                </div>
              </div>

              {/* Specializations */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Specializations (Optional)
                </label>
                <div className="flex flex-wrap gap-2">
                  {specializationsList.map(spec => (
                    <button
                      key={spec}
                      type="button"
                      onClick={() => handleArrayToggle('specializations', spec)}
                      className={`px-3 py-1.5 rounded-full text-sm transition ${
                        formData.specializations.includes(spec)
                          ? 'bg-teal-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                      }`}
                    >
                      {spec}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Fees & Availability */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/40 rounded-xl flex items-center justify-center">
                  <IndianRupee className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Fees & Availability</h2>
                  <p className="text-gray-500 dark:text-gray-400">Set your rates and schedule</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Hourly Rate (₹) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="hourly_rate"
                    value={formData.hourly_rate}
                    onChange={handleInputChange}
                    min="100"
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    title="Enter hourly rate"
                    placeholder="500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Monthly Rate (₹)
                  </label>
                  <input
                    type="number"
                    name="monthly_rate"
                    value={formData.monthly_rate}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Optional"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="is_negotiable"
                    checked={formData.is_negotiable}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-indigo-600 dark:text-indigo-400 rounded"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Fees Negotiable</span>
                </label>
                
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="demo_class_free"
                    checked={formData.demo_class_free}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-indigo-600 dark:text-indigo-400 rounded"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Free Demo Class</span>
                </label>
              </div>

              {/* Available Days */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Available Days <span className="text-red-500">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {daysOfWeek.map(day => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => handleArrayToggle('available_days', day.toLowerCase())}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                        formData.available_days.includes(day.toLowerCase())
                          ? 'bg-indigo-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                      }`}
                    >
                      {day.substring(0, 3)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Time Slots */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Available Time Slots
                </label>
                <div className="flex flex-wrap gap-3">
                  {[
                    { key: 'morning' as const, label: 'Morning (6AM-12PM)', icon: '🌅' },
                    { key: 'afternoon' as const, label: 'Afternoon (12PM-5PM)', icon: '☀️' },
                    { key: 'evening' as const, label: 'Evening (5PM-10PM)', icon: '🌆' }
                  ].map(slot => (
                    <button
                      key={slot.key}
                      type="button"
                      onClick={() => handleTimeSlotToggle(slot.key)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2 ${
                        formData.available_time_slots[slot.key]
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                      }`}
                    >
                      <span>{slot.icon}</span>
                      {slot.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Max Students
                </label>
                <input
                  type="number"
                  name="max_students"
                  value={formData.max_students}
                  onChange={handleInputChange}
                  min="1"
                  max="50"
                  className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  title="Maximum number of students"
                  placeholder="10"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Maximum number of students you can handle</p>
              </div>
            </div>
          )}

          {/* Step 6: Profile & Bio */}
          {currentStep === 6 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-pink-100 dark:bg-pink-900/40 rounded-xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-pink-600 dark:text-pink-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Profile & Bio</h2>
                  <p className="text-gray-500 dark:text-gray-400">Tell parents why they should choose you</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  About You <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Write about yourself, your background, and teaching passion (min 50 characters)"
                  rows={4}
                />
                <p className={`text-xs mt-1 ${formData.bio.length >= 50 ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}`}>
                  {formData.bio.length}/50 characters minimum
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Teaching Methodology
                </label>
                <textarea
                  name="teaching_methodology"
                  value={formData.teaching_methodology}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Describe your teaching style and methods"
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Why Choose Me?
                </label>
                <textarea
                  name="why_choose_me"
                  value={formData.why_choose_me}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="What makes you stand out as a tutor?"
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Achievements (Optional)
                </label>
                <textarea
                  name="achievements"
                  value={formData.achievements}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Any notable achievements or student success stories"
                  rows={2}
                />
              </div>

              {/* Summary Card */}
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-4 border dark:border-gray-700 border-indigo-100">
                <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Profile Summary</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Subjects:</span>
                    <p className="font-medium text-gray-800 dark:text-gray-100">{formData.subjects.length} selected</p>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Classes:</span>
                    <p className="font-medium text-gray-800 dark:text-gray-100">{formData.classes.length} selected</p>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Rate:</span>
                    <p className="font-medium text-gray-800 dark:text-gray-100">₹{formData.hourly_rate}/hr</p>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Location:</span>
                    <p className="font-medium text-gray-800 dark:text-gray-100">{formData.city || 'Not set'}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t dark:border-gray-700">
            <button
              type="button"
              onClick={prevStep}
              disabled={currentStep === 1}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition ${
                currentStep === 1
                  ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
              }`}
            >
              <ArrowLeft className="w-5 h-5" />
              Previous
            </button>

            {currentStep < totalSteps ? (
              <button
                type="button"
                onClick={nextStep}
                className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition"
              >
                Next
                <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="flex items-center gap-2 px-8 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t dark:border-gray-700-transparent rounded-full animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    Submit Registration
                  </>
                )}
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default HomeTutorOnboarding;
