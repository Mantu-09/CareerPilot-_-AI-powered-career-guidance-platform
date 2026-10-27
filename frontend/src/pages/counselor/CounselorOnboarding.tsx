import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Phone,
  MapPin,
  Brain,  IndianRupee,
  Upload,
  CheckCircle,
  AlertCircle,
  FileText,
  Award,
  Video,
  Users,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Heart,  MessageCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../config/apiBaseUrl';

interface CounselorFormData {
  // Personal Information
  firstName: string;
  lastName: string;
  phone: string;
  city: string;
  state: string;
  profileImage: File | null;
  
  // Professional Information
  qualifications: string;
  institution: string;
  experience: string;
  specializations: string[];
  counselingTypes: string[];
  licenseNumber: string;
  
  // Counseling Details
  sessionModes: string[];
  availability: string;
  hourlyRate: string;
  bio: string;
  
  // Verification Documents
  idProof: File | null;
  qualificationProof: File | null;
  licenseCopy: File | null;
  
  // Agreement
  agreeTerms: boolean;
  agreeVerification: boolean;
}

const CounselorOnboarding: React.FC = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  
  const [formData, setFormData] = useState<CounselorFormData>({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    city: '',
    state: '',
    profileImage: null,
    qualifications: '',
    institution: '',
    experience: '',
    specializations: [],
    counselingTypes: [],
    licenseNumber: '',
    sessionModes: [],
    availability: '',
    hourlyRate: '',
    bio: '',
    idProof: null,
    qualificationProof: null,
    licenseCopy: null,
    agreeTerms: false,
    agreeVerification: false
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});

  const specializations = [
    'Career Counseling', 'Educational Guidance', 'Mental Health', 'Stress Management',
    'Relationship Counseling', 'Anxiety & Depression', 'Personal Development', 
    'Adolescent Counseling', 'Family Counseling', 'Grief Counseling',
    'Addiction Recovery', 'Trauma Therapy', 'Life Coaching', 'College Admissions',
    'Study Abroad Guidance', 'Competitive Exam Prep', 'Skill Development'
  ];

  const counselingTypes = [
    'Individual Counseling', 'Group Sessions', 'Family Counseling',
    'Couple Counseling', 'Child Counseling', 'Crisis Intervention',
    'Career Assessment', 'Psychometric Testing', 'Workshops'
  ];

  const states = [
    'Andhra Pradesh', 'Bihar', 'Delhi', 'Gujarat', 'Haryana', 'Karnataka',
    'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Punjab', 'Rajasthan',
    'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'West Bengal'
  ];

  const qualificationOptions = [
    'Bachelor\'s in Psychology (BA/BSc Psychology)',
    'Master\'s in Psychology (MA/MSc Psychology)',
    'Master\'s in Counseling Psychology',
    'M.Phil in Clinical Psychology',
    'Ph.D in Psychology',
    'Bachelor\'s in Social Work (BSW)',
    'Master\'s in Social Work (MSW)',
    'MBA with HR Specialization',
    'Certified Career Counselor',
    'RCI Licensed Clinical Psychologist',
    'Other Professional Degree'
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleMultiSelect = (field: 'specializations' | 'counselingTypes' | 'sessionModes', value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter(item => item !== value)
        : [...prev[field], value]
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
    const file = e.target.files?.[0] || null;
    setFormData(prev => ({ ...prev, [field]: file }));
  };

  const validateStep = (stepNum: number): boolean => {
    const newErrors: Record<string, string> = {};

    switch (stepNum) {
      case 1:
        if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
        if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
        if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
        if (!formData.city.trim()) newErrors.city = 'City is required';
        if (!formData.state) newErrors.state = 'State is required';
        break;
      case 2:
        if (!formData.qualifications) newErrors.qualifications = 'Qualification is required';
        if (!formData.experience) newErrors.experience = 'Experience is required';
        if (formData.specializations.length === 0) newErrors.specializations = 'Select at least one specialization';
        if (formData.counselingTypes.length === 0) newErrors.counselingTypes = 'Select at least one counseling type';
        break;
      case 3:
        if (formData.sessionModes.length === 0) newErrors.sessionModes = 'Select at least one session mode';
        if (!formData.hourlyRate) newErrors.hourlyRate = 'Hourly rate is required';
        if (!formData.bio.trim() || formData.bio.length < 50) newErrors.bio = 'Bio should be at least 50 characters';
        break;
      case 4:
        if (!formData.idProof) newErrors.idProof = 'ID proof is required';
        if (!formData.qualificationProof) newErrors.qualificationProof = 'Qualification proof is required';
        if (!formData.agreeTerms) newErrors.agreeTerms = 'You must agree to the terms';
        if (!formData.agreeVerification) newErrors.agreeVerification = 'You must agree to verification';
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(step)) {
      setStep(prev => Math.min(prev + 1, 4));
    }
  };

  const prevStep = () => {
    setStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep(4)) return;

    setIsSubmitting(true);
    setErrors({});

    try {
      // Create FormData for file uploads
      const submitData = new FormData();
      
      // Add text fields
      Object.entries(formData).forEach(([key, value]) => {
        if (value instanceof File) {
          submitData.append(key, value);
        } else if (Array.isArray(value)) {
          submitData.append(key, JSON.stringify(value));
        } else if (typeof value === 'boolean') {
          submitData.append(key, value.toString());
        } else if (value) {
          submitData.append(key, value);
        }
      });

      // Debug: Log form data
      console.log('Submitting counselor application...');
      console.log('Form data keys:', Object.keys(formData));

      const authToken = localStorage.getItem('token');
      console.log('Auth token present:', !!authToken);

      // Submit to backend API
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/counselor-application`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: submitData
      });

      console.log('Response status:', response.status);
      const data = await response.json();
      console.log('Response data:', data);
      
      if (response.ok && data.success) {
        setSubmitSuccess(true);
        // Update user status locally
        if (user) {
          updateUser({ ...user, status: 'pending_verification' });
        }
      } else {
        setErrors({ submit: data.message || 'Failed to submit application' });
      }
    } catch (error) {
      console.error('Application submission error:', error);
      setErrors({ submit: 'Network error. Please check if the server is running and try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-cyan-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 p-8 max-w-lg w-full text-center"
        >
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900/40 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4">
            Application Submitted Successfully!
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Thank you for applying to become a counselor on CareerPilot. Our team will review your 
            application and verify your credentials within 2-3 business days.
          </p>
          <div className="bg-yellow-50 dark:bg-yellow-900/30 border dark:border-gray-700 border-yellow-200 dark:border-yellow-800 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
              <div className="text-left">
                <h3 className="font-semibold text-yellow-800 dark:text-yellow-200">Verification Pending</h3>
                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                  Your profile will be visible to clients only after verification is complete.
                  You'll receive an email notification once approved.
                </p>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <button
              onClick={() => navigate('/counselor')}
              className="w-full py-3 bg-teal-600 text-white rounded-xl font-semibold hover:bg-teal-700 transition-colors"
            >
              Go to Counselor Dashboard
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors"
            >
              Back to Home
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-cyan-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-teal-100 dark:bg-teal-900/40 rounded-full mb-4">
            <Brain className="w-8 h-8 text-teal-600 dark:text-teal-400" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-2">Counselor Application</h1>
          <p className="text-gray-600 dark:text-gray-400">Complete your profile to start counseling on CareerPilot</p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3, 4].map((stepNum) => (
            <React.Fragment key={stepNum}>
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors ${
                  step >= stepNum
                    ? 'bg-teal-600 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                }`}
              >
                {stepNum}
              </div>
              {stepNum < 4 && (
                <div className={`w-12 h-1 rounded ${step > stepNum ? 'bg-teal-600' : 'bg-gray-200 dark:bg-gray-700'}`} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Step Labels */}
        <div className="flex justify-between text-sm text-gray-600 dark:text-gray-300 mb-8 px-4">
          <span className={step === 1 ? 'text-teal-600 dark:text-teal-400 font-semibold' : ''}>Personal Info</span>
          <span className={step === 2 ? 'text-teal-600 dark:text-teal-400 font-semibold' : ''}>Qualifications</span>
          <span className={step === 3 ? 'text-teal-600 dark:text-teal-400 font-semibold' : ''}>Counseling Details</span>
          <span className={step === 4 ? 'text-teal-600 dark:text-teal-400 font-semibold' : ''}>Verification</span>
        </div>

        {/* Form Card */}
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg dark:shadow-gray-900/30 p-8"
        >
          {errors.submit && (
            <div className="bg-red-50 dark:bg-red-900/30 border dark:border-gray-700 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-xl p-4 mb-6">
              {errors.submit}
            </div>
          )}

          {/* Step 1: Personal Information */}
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                <User className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                Personal Information
              </h2>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">First Name *</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 border dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 ${
                      errors.firstName ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                    }`}
                    placeholder="Enter first name"
                  />
                  {errors.firstName && <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Last Name *</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 border dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 ${
                      errors.lastName ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                    }`}
                    placeholder="Enter last name"
                  />
                  {errors.lastName && <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Phone Number *</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className={`w-full pl-12 pr-4 py-3 border dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 ${
                      errors.phone ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                    }`}
                    placeholder="Enter phone number"
                  />
                </div>
                {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">City *</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      className={`w-full pl-12 pr-4 py-3 border dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 ${
                        errors.city ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                      }`}
                      placeholder="Enter city"
                    />
                  </div>
                  {errors.city && <p className="text-red-500 text-sm mt-1">{errors.city}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">State *</label>
                  <select
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 border dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 ${
                      errors.state ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                    }`}
                  >
                    <option value="">Select state</option>
                    {states.map(state => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                  {errors.state && <p className="text-red-500 text-sm mt-1">{errors.state}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Profile Photo</label>
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 text-center hover:border-teal-400 transition-colors cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, 'profileImage')}
                    className="hidden"
                    id="profileImage"
                  />
                  <label htmlFor="profileImage" className="cursor-pointer">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600 dark:text-gray-300">
                      {formData.profileImage ? formData.profileImage.name : 'Click to upload profile photo'}
                    </p>
                    <p className="text-sm text-gray-400 mt-1">JPG, PNG up to 5MB</p>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Professional Qualifications */}
          {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                <Award className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                Professional Qualifications
              </h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Highest Qualification *</label>
                <select
                  name="qualifications"
                  value={formData.qualifications}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 ${
                    errors.qualifications ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                >
                  <option value="">Select qualification</option>
                  {qualificationOptions.map(qual => (
                    <option key={qual} value={qual}>{qual}</option>
                  ))}
                </select>
                {errors.qualifications && <p className="text-red-500 text-sm mt-1">{errors.qualifications}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Institution/University</label>
                <input
                  type="text"
                  name="institution"
                  value={formData.institution}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  placeholder="Enter institution name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">License/Registration Number (if applicable)</label>
                <input
                  type="text"
                  name="licenseNumber"
                  value={formData.licenseNumber}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  placeholder="e.g., RCI Registration Number"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Counseling Experience *</label>
                <select
                  name="experience"
                  value={formData.experience}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 ${
                    errors.experience ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                >
                  <option value="">Select experience</option>
                  <option value="0-1">Less than 1 year</option>
                  <option value="1-3">1-3 years</option>
                  <option value="3-5">3-5 years</option>
                  <option value="5-10">5-10 years</option>
                  <option value="10+">10+ years</option>
                </select>
                {errors.experience && <p className="text-red-500 text-sm mt-1">{errors.experience}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Specializations *</label>
                <div className="flex flex-wrap gap-2">
                  {specializations.map(spec => (
                    <button
                      key={spec}
                      type="button"
                      onClick={() => handleMultiSelect('specializations', spec)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                        formData.specializations.includes(spec)
                          ? 'bg-teal-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                      }`}
                    >
                      {spec}
                    </button>
                  ))}
                </div>
                {errors.specializations && <p className="text-red-500 text-sm mt-1">{errors.specializations}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Counseling Types *</label>
                <div className="flex flex-wrap gap-2">
                  {counselingTypes.map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => handleMultiSelect('counselingTypes', type)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                        formData.counselingTypes.includes(type)
                          ? 'bg-teal-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
                {errors.counselingTypes && <p className="text-red-500 text-sm mt-1">{errors.counselingTypes}</p>}
              </div>
            </div>
          )}

          {/* Step 3: Counseling Details */}
          {step === 3 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                Counseling Details
              </h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Session Mode *</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { value: 'online', icon: Video, label: 'Online' },
                    { value: 'offline', icon: Users, label: 'In-Person' },
                    { value: 'both', icon: Heart, label: 'Both' }
                  ].map(mode => (
                    <button
                      key={mode.value}
                      type="button"
                      onClick={() => handleMultiSelect('sessionModes', mode.value)}
                      className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-colors ${
                        formData.sessionModes.includes(mode.value)
                          ? 'border-teal-600 bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:border-gray-600'
                      }`}
                    >
                      <mode.icon className="w-6 h-6" />
                      <span className="font-medium">{mode.label}</span>
                    </button>
                  ))}
                </div>
                {errors.sessionModes && <p className="text-red-500 text-sm mt-1">{errors.sessionModes}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Availability</label>
                <select
                  name="availability"
                  value={formData.availability}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                >
                  <option value="">Select availability</option>
                  <option value="weekdays">Weekdays Only</option>
                  <option value="weekends">Weekends Only</option>
                  <option value="both">Weekdays & Weekends</option>
                  <option value="flexible">Flexible Schedule</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Session Fee per Hour (₹) *</label>
                <div className="relative">
                  <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="number"
                    name="hourlyRate"
                    value={formData.hourlyRate}
                    onChange={handleInputChange}
                    className={`w-full pl-12 pr-4 py-3 border dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 ${
                      errors.hourlyRate ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                    }`}
                    placeholder="Enter session fee"
                    min="0"
                  />
                </div>
                {errors.hourlyRate && <p className="text-red-500 text-sm mt-1">{errors.hourlyRate}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Bio / About You *</label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  rows={5}
                  className={`w-full px-4 py-3 border dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 resize-none ${
                    errors.bio ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                  placeholder="Tell clients about yourself, your counseling approach, specializations, and how you can help them..."
                />
                <div className="flex justify-between mt-1">
                  {errors.bio && <p className="text-red-500 text-sm">{errors.bio}</p>}
                  <p className="text-sm text-gray-400 dark:text-gray-500 dark:text-gray-400 ml-auto">{formData.bio.length}/500</p>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Verification Documents */}
          {step === 4 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                <FileText className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                Verification Documents
              </h2>

              <div className="bg-blue-50 dark:bg-blue-900/30 border dark:border-gray-700 border-blue-200 dark:border-blue-800 rounded-xl p-4 mb-6">
                <p className="text-blue-800 dark:text-blue-200 text-sm">
                  <strong>Why verification?</strong> We verify all counselors to ensure quality and safety for our clients. 
                  Your profile will only be visible after successful verification.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">ID Proof *</label>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Aadhar Card, PAN Card, Passport, or Driving License</p>
                <div className={`border-2 border-dashed rounded-xl p-6 text-center hover:border-teal-400 transition-colors cursor-pointer ${
                  errors.idProof ? 'border-red-300 dark:border-red-700' : 'border-gray-300 dark:border-gray-600'
                }`}>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => handleFileChange(e, 'idProof')}
                    className="hidden"
                    id="idProof"
                  />
                  <label htmlFor="idProof" className="cursor-pointer">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600 dark:text-gray-300">
                      {formData.idProof ? formData.idProof.name : 'Click to upload ID proof'}
                    </p>
                  </label>
                </div>
                {errors.idProof && <p className="text-red-500 text-sm mt-1">{errors.idProof}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Qualification Certificate *</label>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Degree certificate, diploma, or certification</p>
                <div className={`border-2 border-dashed rounded-xl p-6 text-center hover:border-teal-400 transition-colors cursor-pointer ${
                  errors.qualificationProof ? 'border-red-300 dark:border-red-700' : 'border-gray-300 dark:border-gray-600'
                }`}>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => handleFileChange(e, 'qualificationProof')}
                    className="hidden"
                    id="qualificationProof"
                  />
                  <label htmlFor="qualificationProof" className="cursor-pointer">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600 dark:text-gray-300">
                      {formData.qualificationProof ? formData.qualificationProof.name : 'Click to upload certificate'}
                    </p>
                  </label>
                </div>
                {errors.qualificationProof && <p className="text-red-500 text-sm mt-1">{errors.qualificationProof}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">License Copy (Optional)</label>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">RCI license, certification, or registration document</p>
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 text-center hover:border-teal-400 transition-colors cursor-pointer">
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => handleFileChange(e, 'licenseCopy')}
                    className="hidden"
                    id="licenseCopy"
                  />
                  <label htmlFor="licenseCopy" className="cursor-pointer">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600 dark:text-gray-300">
                      {formData.licenseCopy ? formData.licenseCopy.name : 'Click to upload (optional)'}
                    </p>
                  </label>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t dark:border-gray-700">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="agreeTerms"
                    checked={formData.agreeTerms}
                    onChange={handleInputChange}
                    className="w-5 h-5 text-teal-600 dark:text-teal-400 rounded mt-0.5"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    I agree to the <a href="/terms" className="text-teal-600 dark:text-teal-400 hover:underline">Terms of Service</a> and 
                    <a href="/privacy-policy" className="text-teal-600 dark:text-teal-400 hover:underline"> Privacy Policy</a>
                  </span>
                </label>
                {errors.agreeTerms && <p className="text-red-500 text-sm ml-8">{errors.agreeTerms}</p>}

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="agreeVerification"
                    checked={formData.agreeVerification}
                    onChange={handleInputChange}
                    className="w-5 h-5 text-teal-600 dark:text-teal-400 rounded mt-0.5"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    I authorize CareerPilot to verify my documents and credentials. I confirm that all information 
                    provided is accurate and true.
                  </span>
                </label>
                {errors.agreeVerification && <p className="text-red-500 text-sm ml-8">{errors.agreeVerification}</p>}
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8 pt-6 border-t dark:border-gray-700">
            {step > 1 ? (
              <button
                type="button"
                onClick={prevStep}
                className="flex items-center gap-2 px-6 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                Previous
              </button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={nextStep}
                className="flex items-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-xl font-semibold hover:bg-teal-700 transition-colors"
              >
                Next
                <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex items-center gap-2 px-8 py-3 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    Submit Application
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

export default CounselorOnboarding;
