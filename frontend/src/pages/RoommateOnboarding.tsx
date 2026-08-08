import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { checkRoommateProfile, createRoommateProfile } from '../services/roommateApi';

interface FormData {
  // Basic Info
  firstName: string;
  lastName: string;
  age: number;
  gender: string;
  phoneNumber: string;
  
  // Location & Preferences
  currentCity: string;
  preferredCity: string;
  preferredArea: string;
  budgetMin: number;
  budgetMax: number;
  moveInDate: string;
  
  // Accommodation Preferences
  roomType: string;
  sharingPreference: string;
  furnishingPreference: string;
  
  // Lifestyle
  occupation: string;
  workSchedule: string;
  sleepSchedule: string;
  foodPreference: string;
  cookingHabits: string;
  
  // Habits
  smokingPreference: string;
  drinkingPreference: string;
  petFriendly: string;
  
  // Personality
  personalityType: string;
  cleanliness: number;
  socialLevel: number;
  
  // Bio & Privacy
  bio: string;
  privacyLevel: string;
  showPhoneNumber: boolean;
}

const RoommateOnboarding: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [checkingProfile, setCheckingProfile] = useState<boolean>(true);
  
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    age: 18,
    gender: '',
    phoneNumber: '',
    currentCity: '',
    preferredCity: '',
    preferredArea: '',
    budgetMin: 0,
    budgetMax: 50000,
    moveInDate: '',
    roomType: '',
    sharingPreference: '',
    furnishingPreference: '',
    occupation: '',
    workSchedule: '',
    sleepSchedule: '',
    foodPreference: '',
    cookingHabits: '',
    smokingPreference: '',
    drinkingPreference: '',
    petFriendly: '',
    personalityType: '',
    cleanliness: 5,
    socialLevel: 5,
    bio: '',
    privacyLevel: 'moderate',
    showPhoneNumber: false,
  });

  // Check if user is logged in and doesn't have a roommate profile
  useEffect(() => {
    const checkProfile = async () => {
      // Security Check 1: Must be logged in
      if (!user) {
        navigate('/login', { state: { message: 'Please login first to access Find Roommate feature' } });
        return;
      }

      try {
        const data = await checkRoommateProfile();
        // Security Check 2: If already has roommate profile, redirect to search
        if (data.hasProfile) {
          navigate('/roommate/search', { state: { message: 'You already have a roommate profile' } });
          return;
        }
      } catch (err) {
        console.error('Error checking profile:', err);
      } finally {
        setCheckingProfile(false);
      }
    };

    checkProfile();
  }, [user, navigate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const target = e.target as HTMLInputElement;
      setFormData(prev => ({
        ...prev,
        [name]: target.checked,
      }));
    } else if (type === 'number' || type === 'range') {
      setFormData(prev => ({
        ...prev,
        [name]: Number(value),
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => prev + 1);
      setError('');
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => prev - 1);
    setError('');
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        if (!formData.firstName || !formData.lastName || !formData.age || !formData.gender) {
          setError('Please fill all basic information fields');
          return false;
        }
        if (formData.age < 18 || formData.age > 100) {
          setError('Age must be between 18 and 100');
          return false;
        }
        break;
      case 2:
        if (!formData.currentCity || !formData.preferredCity) {
          setError('Please fill city fields');
          return false;
        }
        if (formData.budgetMax <= 0) {
          setError('Please set a maximum budget');
          return false;
        }
        if (formData.budgetMin > formData.budgetMax) {
          setError('Minimum budget must be less than or equal to maximum budget');
          return false;
        }
        break;
      case 3:
        if (!formData.roomType || !formData.sharingPreference) {
          setError('Please select room type and sharing preference');
          return false;
        }
        break;
      case 4:
        if (!formData.occupation || !formData.sleepSchedule || !formData.foodPreference) {
          setError('Please fill all lifestyle fields');
          return false;
        }
        break;
      case 5:
        if (!formData.smokingPreference || !formData.drinkingPreference || !formData.petFriendly) {
          setError('Please select all habit preferences');
          return false;
        }
        break;
      case 6:
        if (!formData.personalityType || !formData.bio) {
          setError('Please fill personality type and bio');
          return false;
        }
        if (formData.bio.length < 50) {
          setError('Bio must be at least 50 characters');
          return false;
        }
        break;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateStep(6)) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      const occupationMap: Record<string, string> = {
        entrepreneur: 'business_owner',
      };

      const foodPreferenceMap: Record<string, string> = {
        jain: 'vegetarian',
      };

      const cookingFrequencyMap: Record<string, string> = {
        cook_daily: 'daily',
        occasionally: 'few_times_week',
        order_out: 'rarely',
        never: 'never',
      };

      const smokingMap: Record<string, string> = {
        non_smoker: 'never',
        occasional: 'sometimes',
        smoker: 'regularly',
        no_preference: 'never',
      };

      const drinkingMap: Record<string, string> = {
        non_drinker: 'never',
        social_drinker: 'socially',
        regular: 'regularly',
        no_preference: 'socially',
      };

      const petFriendlyMap = (val: string): boolean => {
        return val === 'yes' || val === 'negotiable';
      };

      const hasPetsFromPetFriendly = (val: string): boolean => {
        return val === 'yes';
      };

      const privacyMap: Record<string, string> = {
        moderate: 'matches_only',
        private: 'hidden',
      };

      // Derive workFromHome from workSchedule
      const workFromHome = formData.workSchedule === 'work_from_home';

      // Map frontend form fields to backend API expected fields
      const profilePayload = {
        displayName: `${formData.firstName} ${formData.lastName}`.trim(),
        age: formData.age,
        gender: formData.gender === 'other' ? 'non_binary' : formData.gender,
        occupation: occupationMap[formData.occupation] || formData.occupation,
        preferredCity: formData.preferredCity,
        preferredLocality: formData.preferredArea || undefined,
        preferredCities: [formData.currentCity, formData.preferredCity].filter(Boolean),
        preferredLocalities: formData.preferredArea ? [formData.preferredArea] : [],
        budgetMin: formData.budgetMin || 0,
        budgetMax: formData.budgetMax,
        moveInDate: formData.moveInDate || undefined,
        sleepSchedule: formData.sleepSchedule || 'flexible',
        foodPreference: foodPreferenceMap[formData.foodPreference] || formData.foodPreference || 'no_preference',
        cookingFrequency: cookingFrequencyMap[formData.cookingHabits] || 'few_times_week',
        smoking: smokingMap[formData.smokingPreference] || 'never',
        drinking: drinkingMap[formData.drinkingPreference] || 'socially',
        petFriendly: petFriendlyMap(formData.petFriendly),
        hasPets: hasPetsFromPetFriendly(formData.petFriendly),
        personalityType: formData.personalityType || 'ambivert',
        cleanlinessLevel: Math.min(5, Math.max(1, Number(formData.cleanliness) || 3)),
        socialLevel: Math.min(5, Math.max(1, Number(formData.socialLevel) || 3)),
        bio: formData.bio,
        privacyLevel: privacyMap[formData.privacyLevel] || formData.privacyLevel || 'public',
        workFromHome,
        showContactTo: formData.showPhoneNumber ? 'matches_only' : 'no_one',
      };

      try {
        await createRoommateProfile(profilePayload);
        navigate('/roommate/search', { state: { message: 'Roommate profile created successfully!' } });
      } catch (apiError: any) {
        setError(apiError.message || 'Failed to create profile. Please try again.');
      }
    } catch (err: any) {
      if (!error) {
        setError(err.message || 'Network error. Please check your connection and try again.');
      }
      console.error('Profile creation error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (checkingProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b dark:border-gray-700-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-300">Checking your profile...</p>
        </div>
      </div>
    );
  }

  const totalSteps = 6;
  const progressPercentage = (currentStep / totalSteps) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Find Your Perfect Roommate</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">Create your secure roommate profile to start matching</p>
          <div className="mt-4 flex items-center justify-center space-x-2">
            <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span className="text-sm text-gray-600 dark:text-gray-300">Secure & Private - Your data is protected</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Step {currentStep} of {totalSteps}</span>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{Math.round(progressPercentage)}%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
            <div
              className="bg-indigo-600 h-2.5 rounded-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 p-8">
          {error && (
            <div className="mb-6 bg-red-50 dark:bg-red-900/30 border-l dark:border-gray-700-4 border-red-500 p-4 rounded">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Step 1: Basic Information */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">Basic Information</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      First Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Last Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Age <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="age"
                      value={formData.age}
                      onChange={handleInputChange}
                      min="18"
                      max="100"
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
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
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    >
                      <option value="">Select Gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="non_binary">Non-Binary</option>
                      <option value="prefer_not_to_say">Prefer not to say</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phoneNumber"
                      value={formData.phoneNumber}
                      onChange={handleInputChange}
                      placeholder="+91 XXXXX XXXXX"
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Location & Budget */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">Location & Budget</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Current City <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="currentCity"
                      value={formData.currentCity}
                      onChange={handleInputChange}
                      placeholder="e.g., Mumbai"
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Preferred City <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="preferredCity"
                      value={formData.preferredCity}
                      onChange={handleInputChange}
                      placeholder="e.g., Pune"
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Preferred Area
                    </label>
                    <input
                      type="text"
                      name="preferredArea"
                      value={formData.preferredArea}
                      onChange={handleInputChange}
                      placeholder="e.g., Koregaon Park, Viman Nagar"
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Minimum Budget (₹/month) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="budgetMin"
                      value={formData.budgetMin}
                      onChange={handleInputChange}
                      min="0"
                      step="1000"
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Maximum Budget (₹/month) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="budgetMax"
                      value={formData.budgetMax}
                      onChange={handleInputChange}
                      min="0"
                      step="1000"
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Preferred Move-in Date
                    </label>
                    <input
                      type="date"
                      name="moveInDate"
                      value={formData.moveInDate}
                      onChange={handleInputChange}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Accommodation Preferences */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">Accommodation Preferences</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Room Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="roomType"
                      value={formData.roomType}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    >
                      <option value="">Select Room Type</option>
                      <option value="single">Single Room</option>
                      <option value="shared">Shared Room</option>
                      <option value="studio">Studio Apartment</option>
                      <option value="1bhk">1 BHK</option>
                      <option value="2bhk">2 BHK</option>
                      <option value="any">Any</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Sharing Preference <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="sharingPreference"
                      value={formData.sharingPreference}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    >
                      <option value="">Select Sharing Preference</option>
                      <option value="single">Single (No roommate)</option>
                      <option value="double">Double Sharing</option>
                      <option value="triple">Triple Sharing</option>
                      <option value="any">Any</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Furnishing Preference
                    </label>
                    <select
                      name="furnishingPreference"
                      value={formData.furnishingPreference}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    >
                      <option value="">Select Furnishing</option>
                      <option value="fully_furnished">Fully Furnished</option>
                      <option value="semi_furnished">Semi Furnished</option>
                      <option value="unfurnished">Unfurnished</option>
                      <option value="any">Any</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Lifestyle */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">Lifestyle</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Occupation <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="occupation"
                      value={formData.occupation}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    >
                      <option value="">Select Occupation</option>
                      <option value="student">Student</option>
                      <option value="working_professional">Working Professional</option>
                      <option value="freelancer">Freelancer</option>
                      <option value="entrepreneur">Entrepreneur</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Work Schedule
                    </label>
                    <select
                      name="workSchedule"
                      value={formData.workSchedule}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    >
                      <option value="">Select Work Schedule</option>
                      <option value="day_shift">Day Shift (9 AM - 6 PM)</option>
                      <option value="night_shift">Night Shift</option>
                      <option value="flexible">Flexible</option>
                      <option value="work_from_home">Work from Home</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Sleep Schedule <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="sleepSchedule"
                      value={formData.sleepSchedule}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    >
                      <option value="">Select Sleep Schedule</option>
                      <option value="early_bird">Early Bird (Sleep before 10 PM)</option>
                      <option value="night_owl">Night Owl (Sleep after 12 AM)</option>
                      <option value="flexible">Flexible</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Food Preference <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="foodPreference"
                      value={formData.foodPreference}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    >
                      <option value="">Select Food Preference</option>
                      <option value="vegetarian">Vegetarian</option>
                      <option value="non_vegetarian">Non-Vegetarian</option>
                      <option value="vegan">Vegan</option>
                      <option value="eggetarian">Eggetarian</option>
                      <option value="jain">Jain</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Cooking Habits
                    </label>
                    <select
                      name="cookingHabits"
                      value={formData.cookingHabits}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    >
                      <option value="">Select Cooking Habits</option>
                      <option value="cook_daily">Cook Daily</option>
                      <option value="occasionally">Cook Occasionally</option>
                      <option value="order_out">Prefer Ordering Out</option>
                      <option value="never">Don't Cook</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Step 5: Habits & Preferences */}
            {currentStep === 5 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">Habits & Preferences</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Smoking Preference <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="smokingPreference"
                      value={formData.smokingPreference}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    >
                      <option value="">Select Preference</option>
                      <option value="non_smoker">Non-Smoker</option>
                      <option value="occasional">Occasional Smoker</option>
                      <option value="smoker">Smoker</option>
                      <option value="no_preference">No Preference</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Drinking Preference <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="drinkingPreference"
                      value={formData.drinkingPreference}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    >
                      <option value="">Select Preference</option>
                      <option value="non_drinker">Non-Drinker</option>
                      <option value="social_drinker">Social Drinker</option>
                      <option value="regular">Regular Drinker</option>
                      <option value="no_preference">No Preference</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Pet Friendly <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="petFriendly"
                      value={formData.petFriendly}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    >
                      <option value="">Select Preference</option>
                      <option value="yes">Yes, I love pets!</option>
                      <option value="no">No, I prefer no pets</option>
                      <option value="allergic">I'm allergic to pets</option>
                      <option value="negotiable">Open to discussion</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Step 6: Personality & Bio */}
            {currentStep === 6 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">Personality & Privacy</h2>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Personality Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="personalityType"
                      value={formData.personalityType}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    >
                      <option value="">Select Personality Type</option>
                      <option value="introvert">Introvert</option>
                      <option value="extrovert">Extrovert</option>
                      <option value="ambivert">Ambivert</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Cleanliness Level: {formData.cleanliness}/5
                    </label>
                    <input
                      type="range"
                      name="cleanliness"
                      value={formData.cleanliness}
                      onChange={handleInputChange}
                      min="1"
                      max="5"
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                      <span>Relaxed</span>
                      <span>Very Organized</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Social Level: {formData.socialLevel}/5
                    </label>
                    <input
                      type="range"
                      name="socialLevel"
                      value={formData.socialLevel}
                      onChange={handleInputChange}
                      min="1"
                      max="5"
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                      <span>Prefer Privacy</span>
                      <span>Very Social</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      About You <span className="text-red-500">*</span>
                      <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">(Min. 50 characters)</span>
                    </label>
                    <textarea
                      name="bio"
                      value={formData.bio}
                      onChange={handleInputChange}
                      rows={6}
                      placeholder="Tell potential roommates about yourself, your interests, daily routine, and what you're looking for in a roommate..."
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    ></textarea>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{formData.bio.length} characters</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Privacy Level
                    </label>
                    <select
                      name="privacyLevel"
                      value={formData.privacyLevel}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    >
                      <option value="public">Public (Anyone can see my profile)</option>
                      <option value="moderate">Moderate (Only matched users can see details)</option>
                      <option value="private">Private (Only after mutual match)</option>
                    </select>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      name="showPhoneNumber"
                      checked={formData.showPhoneNumber}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-indigo-600 dark:text-indigo-400 focus:ring-indigo-500 border-gray-300 dark:border-gray-600 rounded"
                    />
                    <label className="ml-2 block text-sm text-gray-700 dark:text-gray-300">
                      Show phone number to matched users
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="mt-8 flex justify-between">
              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={handlePrevious}
                  className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
                >
                  Previous
                </button>
              )}
              
              {currentStep < totalSteps ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="ml-auto px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                >
                  Next
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="ml-auto px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b dark:border-gray-700-2 border-white"></div>
                      <span>Creating Profile...</span>
                    </>
                  ) : (
                    <span>Create Profile</span>
                  )}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RoommateOnboarding;
