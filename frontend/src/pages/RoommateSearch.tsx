import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface RoommateProfile {
  id: number;
  userId: number;
  firstName: string;
  lastName: string;
  age: number;
  gender: string;
  currentCity: string;
  preferredCity: string;
  preferredArea: string;
  budgetMin: number;
  budgetMax: number;
  occupation: string;
  sleepSchedule: string;
  foodPreference: string;
  smokingPreference: string;
  drinkingPreference: string;
  petFriendly: string;
  personalityType: string;
  cleanliness: number;
  socialLevel: number;
  bio: string;
  matchScore?: number;
}

interface Filters {
  city: string;
  budgetMin: number;
  budgetMax: number;
  gender: string;
  occupation: string;
  foodPreference: string;
  smokingPreference: string;
  petFriendly: string;
}

const RoommateSearch: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<RoommateProfile[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [hasProfile, setHasProfile] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>('');
  
  const [filters, setFilters] = useState<Filters>({
    city: '',
    budgetMin: 0,
    budgetMax: 100000,
    gender: '',
    occupation: '',
    foodPreference: '',
    smokingPreference: '',
    petFriendly: '',
  });

  useEffect(() => {
    // Show success message if coming from onboarding
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
      setTimeout(() => setSuccessMessage(''), 5000);
    }

    checkProfileAndFetchRoommates();
  }, []);

  const checkProfileAndFetchRoommates = async () => {
    if (!user) {
      navigate('/login', { state: { message: 'Please login to find roommates' } });
      return;
    }

    try {
      const token = localStorage.getItem('authToken');
      
      // Check if user has a roommate profile
      const checkResponse = await fetch('http://localhost:3001/api/v1/roommate/check', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (checkResponse.ok) {
        const checkData = await checkResponse.json();
        if (!checkData.hasProfile) {
          navigate('/roommate/onboarding', { state: { message: 'Please create your roommate profile first' } });
          return;
        }
        setHasProfile(true);
      }

      // Fetch roommate profiles
      await fetchRoommates();
    } catch (err) {
      console.error('Error:', err);
      setError('Failed to load roommates. Please try again.');
      setLoading(false);
    }
  };

  const fetchRoommates = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const queryParams = new URLSearchParams();
      
      if (filters.city) queryParams.append('city', filters.city);
      if (filters.budgetMin) queryParams.append('budgetMin', filters.budgetMin.toString());
      if (filters.budgetMax && filters.budgetMax < 100000) queryParams.append('budgetMax', filters.budgetMax.toString());
      if (filters.gender) queryParams.append('gender', filters.gender);
      if (filters.occupation) queryParams.append('occupation', filters.occupation);
      if (filters.foodPreference) queryParams.append('foodPreference', filters.foodPreference);
      if (filters.smokingPreference) queryParams.append('smokingPreference', filters.smokingPreference);
      if (filters.petFriendly) queryParams.append('petFriendly', filters.petFriendly);

      const response = await fetch(`http://localhost:3001/api/v1/roommate/search?${queryParams}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setProfiles(data.profiles || []);
        setCurrentIndex(0);
      } else {
        const data = await response.json();
        setError(data.message || 'Failed to fetch roommates');
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setError('Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleSwipe = async (action: 'like' | 'pass' | 'super_like') => {
    if (currentIndex >= profiles.length) return;

    const currentProfile = profiles[currentIndex];
    if (!currentProfile) return;
    
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch('http://localhost:3001/api/v1/roommate/swipe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          targetUserId: currentProfile.userId,
          action,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        
        // Show match notification
        if (data.mutualMatch) {
          alert(`🎉 It's a Match! You and ${currentProfile.firstName} both liked each other!`);
        }
        
        // Move to next profile
        setCurrentIndex(prev => prev + 1);
      } else {
        const data = await response.json();
        setError(data.message || 'Action failed');
      }
    } catch (err) {
      console.error('Swipe error:', err);
      setError('Network error. Please try again.');
    }
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const applyFilters = () => {
    setLoading(true);
    setShowFilters(false);
    fetchRoommates();
  };

  const resetFilters = () => {
    setFilters({
      city: '',
      budgetMin: 0,
      budgetMax: 100000,
      gender: '',
      occupation: '',
      foodPreference: '',
      smokingPreference: '',
      petFriendly: '',
    });
    setLoading(true);
    setShowFilters(false);
    fetchRoommates();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400 text-lg">Finding your perfect roommate...</p>
        </div>
      </div>
    );
  }

  const currentProfile = profiles[currentIndex];
  const hasMoreProfiles = currentIndex < profiles.length && currentProfile !== undefined;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-indigo-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Find Your Roommate</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">{profiles.length} roommates found near you</p>
          </div>
          
          <div className="flex space-x-4">
            <button
              onClick={() => navigate('/roommate/matches')}
              className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium shadow-md flex items-center space-x-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
              </svg>
              <span>My Matches</span>
            </button>
            
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-6 py-3 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium shadow-md flex items-center space-x-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
              <span>Filters</span>
            </button>
            
            <button
              onClick={() => navigate('/roommate/profile')}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-md"
            >
              My Profile
            </button>
          </div>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="mb-6 bg-green-50 border-l-4 border-green-500 p-4 rounded shadow">
            <div className="flex items-center">
              <svg className="h-5 w-5 text-green-400 mr-2" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <p className="text-green-700 font-medium">{successMessage}</p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded shadow">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Filter Panel */}
        {showFilters && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 p-6 mb-8">
            <h3 className="text-xl font-semibold dark:text-white mb-4">Filter Roommates</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">City</label>
                <input
                  type="text"
                  name="city"
                  value={filters.city}
                  onChange={handleFilterChange}
                  placeholder="e.g., Pune"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Min Budget (₹)</label>
                <input
                  type="number"
                  name="budgetMin"
                  value={filters.budgetMin}
                  onChange={handleFilterChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Max Budget (₹)</label>
                <input
                  type="number"
                  name="budgetMax"
                  value={filters.budgetMax}
                  onChange={handleFilterChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Gender</label>
                <select
                  name="gender"
                  value={filters.gender}
                  onChange={handleFilterChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="">Any</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Occupation</label>
                <select
                  name="occupation"
                  value={filters.occupation}
                  onChange={handleFilterChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="">Any</option>
                  <option value="student">Student</option>
                  <option value="working_professional">Working Professional</option>
                  <option value="freelancer">Freelancer</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Food Preference</label>
                <select
                  name="foodPreference"
                  value={filters.foodPreference}
                  onChange={handleFilterChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="">Any</option>
                  <option value="vegetarian">Vegetarian</option>
                  <option value="non_vegetarian">Non-Vegetarian</option>
                  <option value="vegan">Vegan</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end space-x-4 mt-6">
              <button
                onClick={resetFilters}
                className="px-6 py-2 bg-gray-200 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Reset
              </button>
              <button
                onClick={applyFilters}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Apply Filters
              </button>
            </div>
          </div>
        )}

        {/* Main Content */}
        {!hasMoreProfiles ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 p-12 text-center">
            <div className="w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-12 h-12 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">No More Profiles</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">You've seen all available roommates. Check back later for new profiles!</p>
            <div className="flex justify-center space-x-4">
              <button
                onClick={resetFilters}
                className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Reset Filters
              </button>
              <button
                onClick={() => navigate('/roommate/matches')}
                className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
              >
                View My Matches
              </button>
            </div>
          </div>
        ) : currentProfile ? (
          <div className="flex justify-center">
            <div className="w-full max-w-2xl">
              {/* Profile Card */}
              <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden">
                {/* Match Score Badge */}
                {currentProfile?.matchScore && (
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 px-6 text-center">
                    <p className="text-sm font-medium">Match Score</p>
                    <p className="text-3xl font-bold">{currentProfile?.matchScore}%</p>
                  </div>
                )}

                {/* Profile Header */}
                <div className="p-8">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
                        {currentProfile?.firstName} {currentProfile?.lastName?.charAt(0) || ''}.
                      </h2>
                      <p className="text-lg text-gray-600 dark:text-gray-400 mt-1">
                        {currentProfile?.age} years • {currentProfile?.gender}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500 dark:text-gray-400">Budget</p>
                      <p className="text-lg font-semibold text-indigo-600">
                        ₹{currentProfile?.budgetMin?.toLocaleString() || 0} - ₹{currentProfile?.budgetMax?.toLocaleString() || 0}
                      </p>
                    </div>
                  </div>

                  {/* Location */}
                  <div className="flex items-center text-gray-600 dark:text-gray-400 mb-6">
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                    </svg>
                    <span>{currentProfile?.preferredCity || ''}{currentProfile?.preferredArea && `, ${currentProfile.preferredArea}`}</span>
                  </div>

                  {/* Quick Info Grid */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Occupation</p>
                      <p className="font-semibold text-gray-900 dark:text-white capitalize">{currentProfile?.occupation?.replace('_', ' ') || ''}</p>
                    </div>
                    <div className="bg-purple-50 dark:bg-purple-900/30 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Sleep Schedule</p>
                      <p className="font-semibold text-gray-900 dark:text-white capitalize">{currentProfile?.sleepSchedule?.replace('_', ' ') || ''}</p>
                    </div>
                    <div className="bg-green-50 dark:bg-green-900/30 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Food Preference</p>
                      <p className="font-semibold text-gray-900 dark:text-white capitalize">{currentProfile?.foodPreference?.replace('_', ' ') || ''}</p>
                    </div>
                    <div className="bg-pink-50 dark:bg-pink-900/30 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Personality</p>
                      <p className="font-semibold text-gray-900 dark:text-white capitalize">{currentProfile?.personalityType || ''}</p>
                    </div>
                  </div>

                  {/* Habits */}
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-3">Habits & Preferences</h3>
                    <div className="flex flex-wrap gap-2">
                      <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm dark:text-gray-300">
                        🚭 {currentProfile?.smokingPreference?.replace('_', ' ') || ''}
                      </span>
                      <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm dark:text-gray-300">
                        🍺 {currentProfile?.drinkingPreference?.replace('_', ' ') || ''}
                      </span>
                      <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm dark:text-gray-300">
                        🐾 {currentProfile?.petFriendly === 'yes' ? 'Pet Friendly' : currentProfile?.petFriendly === 'no' ? 'No Pets' : 'Pet Negotiable'}
                      </span>
                    </div>
                  </div>

                  {/* Compatibility Bars */}
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-3">Traits</h3>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Cleanliness</span>
                          <span>{currentProfile?.cleanliness || 0}/10</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-500 h-2 rounded-full"
                            style={{ width: `${(currentProfile?.cleanliness || 0) * 10}%` }}
                          ></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Social Level</span>
                          <span>{currentProfile?.socialLevel || 0}/10</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-purple-500 h-2 rounded-full"
                            style={{ width: `${(currentProfile?.socialLevel || 0) * 10}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bio */}
                  <div>
                    <h3 className="text-lg font-semibold mb-3">About</h3>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{currentProfile?.bio || ''}</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="bg-gray-50 dark:bg-gray-700 px-8 py-6 flex justify-center space-x-6">
                  <button
                    onClick={() => handleSwipe('pass')}
                    className="w-16 h-16 bg-white rounded-full shadow-lg dark:shadow-gray-900/30 hover:shadow-xl transition-all flex items-center justify-center group hover:scale-110"
                    title="Pass"
                  >
                    <svg className="w-8 h-8 text-gray-400 dark:text-gray-500 group-hover:text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>

                  <button
                    onClick={() => handleSwipe('super_like')}
                    className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full shadow-lg dark:shadow-gray-900/30 hover:shadow-xl transition-all flex items-center justify-center hover:scale-110"
                    title="Super Like"
                  >
                    <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  </button>

                  <button
                    onClick={() => handleSwipe('like')}
                    className="w-16 h-16 bg-white dark:bg-gray-800 rounded-full shadow-lg dark:shadow-gray-900/30 hover:shadow-xl transition-all flex items-center justify-center group hover:scale-110"
                    title="Like"
                  >
                    <svg className="w-8 h-8 text-gray-400 dark:text-gray-500 group-hover:text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Progress Indicator */}
              <div className="text-center mt-6 text-gray-600 dark:text-gray-400">
                <p>
                  {currentIndex + 1} of {profiles.length} profiles
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 p-12 text-center">
            <div className="w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-12 h-12 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Loading Profiles...</h2>
            <p className="text-gray-600 dark:text-gray-400">Please wait while we find roommates for you.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RoommateSearch;
