import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { checkRoommateProfile, searchRoommates, swipeAction, SearchFilters, RoommateProfileResponse } from '../services/roommateApi';

interface RoommateProfile extends RoommateProfileResponse {}

interface Filters {
  city: string;
  budgetMin: number;
  budgetMax: number;
  gender: string;
  occupation: string;
  foodPreference: string;
  smoking: string;
  drinking: string;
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
  const [, setHasProfile] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [swiping, setSwiping] = useState<boolean>(false);
  const [matchNotification, setMatchNotification] = useState<string | null>(null);

  const [filters, setFilters] = useState<Filters>({
    city: '',
    budgetMin: 0,
    budgetMax: 100000,
    gender: '',
    occupation: '',
    foodPreference: '',
    smoking: '',
    drinking: '',
  });

  const fetchRoommates = useCallback(async () => {
    try {
      const searchFilters: SearchFilters = {};
      if (filters.city) searchFilters.city = filters.city;
      if (filters.budgetMin) searchFilters.budgetMin = filters.budgetMin;
      if (filters.budgetMax && filters.budgetMax < 100000) searchFilters.budgetMax = filters.budgetMax;
      if (filters.gender) searchFilters.gender = filters.gender;
      if (filters.occupation) searchFilters.occupation = filters.occupation;
      if (filters.foodPreference) searchFilters.foodPreference = filters.foodPreference;
      if (filters.smoking) searchFilters.smoking = filters.smoking;

      const data = await searchRoommates(searchFilters);
      setProfiles(data.profiles || []);
      setCurrentIndex(0);
    } catch (err: any) {
      console.error('Fetch error:', err);
      setError(err.message || 'Failed to fetch roommates');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
      setTimeout(() => setSuccessMessage(''), 5000);
    }

    const init = async () => {
      if (!user) {
        navigate('/login', { state: { message: 'Please login to find roommates' } });
        return;
      }

      try {
        const checkData = await checkRoommateProfile();
        if (!checkData.hasProfile) {
          navigate('/roommate/onboarding', { state: { message: 'Please create your roommate profile first' } });
          return;
        }
        setHasProfile(true);
        await fetchRoommates();
      } catch (err) {
        console.error('Error:', err);
        setError('Failed to load roommates. Please try again.');
        setLoading(false);
      }
    };

    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSwipe = async (action: 'liked' | 'passed' | 'super_liked') => {
    if (swiping || currentIndex >= profiles.length) return;

    const currentProf = profiles[currentIndex];
    if (!currentProf) return;

    setSwiping(true);
    try {
      const data = await swipeAction(currentProf.id, action);

      // Show match notification if mutual
      if (data.match?.isMutual) {
        setMatchNotification(`It's a Match! You and ${currentProf.displayName} both liked each other!`);
        setTimeout(() => setMatchNotification(null), 5000);
      }

      // Move to next profile
      setCurrentIndex((prev) => prev + 1);
    } catch (err: any) {
      console.error('Swipe error:', err);
      setError(err.message || 'Action failed. Please try again.');
    } finally {
      setSwiping(false);
    }
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: name === 'budgetMin' || name === 'budgetMax' ? Number(value) : value,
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
      smoking: '',
      drinking: '',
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
        {/* Match Notification Toast */}
        {matchNotification && (
          <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 animate-bounce">
            <div className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-8 py-4 rounded-2xl shadow-2xl flex items-center space-x-3">
              <span className="text-2xl">🎉</span>
              <span className="font-semibold text-lg">{matchNotification}</span>
              <button
                onClick={() => setMatchNotification(null)}
                className="ml-4 text-white/80 hover:text-white"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Find Your Roommate</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">{profiles.length} roommates found near you</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => navigate('/roommate/matches')}
              className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium shadow-md flex items-center space-x-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                  clipRule="evenodd"
                />
              </svg>
              <span>My Matches</span>
            </button>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-6 py-3 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium shadow-md flex items-center space-x-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                />
              </svg>
              <span>Filters</span>
            </button>

            <button
              onClick={() => navigate('/roommate/onboarding')}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-md"
            >
              My Profile
            </button>
          </div>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="mb-6 bg-green-50 dark:bg-green-900/30 border-l-4 border-green-500 p-4 rounded shadow">
            <div className="flex items-center">
              <svg className="h-5 w-5 text-green-400 mr-2" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <p className="text-green-700 dark:text-green-300 font-medium">{successMessage}</p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 dark:bg-red-900/30 border-l-4 border-red-500 p-4 rounded shadow">
            <p className="text-red-700 dark:text-red-300">{error}</p>
            <button onClick={() => setError('')} className="text-sm text-red-500 underline mt-1">
              Dismiss
            </button>
          </div>
        )}

        {/* Filter Panel */}
        {showFilters && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 p-6 mb-8">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Filter Roommates</h3>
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
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Min Budget (₹)
                </label>
                <input
                  type="number"
                  name="budgetMin"
                  value={filters.budgetMin}
                  onChange={handleFilterChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Max Budget (₹)
                </label>
                <input
                  type="number"
                  name="budgetMax"
                  value={filters.budgetMax}
                  onChange={handleFilterChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Gender</label>
                <select
                  name="gender"
                  value={filters.gender}
                  onChange={handleFilterChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="">Any</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="non_binary">Non-Binary</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Occupation</label>
                <select
                  name="occupation"
                  value={filters.occupation}
                  onChange={handleFilterChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="">Any</option>
                  <option value="student">Student</option>
                  <option value="working_professional">Working Professional</option>
                  <option value="freelancer">Freelancer</option>
                  <option value="business_owner">Business Owner</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Food Preference
                </label>
                <select
                  name="foodPreference"
                  value={filters.foodPreference}
                  onChange={handleFilterChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="">Any</option>
                  <option value="vegetarian">Vegetarian</option>
                  <option value="non_vegetarian">Non-Vegetarian</option>
                  <option value="vegan">Vegan</option>
                  <option value="eggetarian">Eggetarian</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end space-x-4 mt-6">
              <button
                onClick={resetFilters}
                className="px-6 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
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
              <svg
                className="w-12 h-12 text-gray-400 dark:text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">No More Profiles</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              You've seen all available roommates. Check back later for new profiles!
            </p>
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
                {/* Profile Photo */}
                {currentProfile.profilePhotoUrl && (
                  <div className="relative h-64 bg-gray-200 dark:bg-gray-700">
                    <img
                      src={currentProfile.profilePhotoUrl}
                      alt={currentProfile.displayName}
                      className="w-full h-full object-cover"
                    />
                    {currentProfile.isVerified && (
                      <div className="absolute top-4 right-4 bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-1">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <span>Verified</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Match Score Badge */}
                {currentProfile.matchScore && (
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 px-6">
                    <div className="flex justify-between items-center">
                      <div className="text-center flex-1">
                        <p className="text-xs font-medium opacity-80">Overall</p>
                        <p className="text-2xl font-bold">{currentProfile.matchScore.overall}%</p>
                      </div>
                      <div className="text-center flex-1">
                        <p className="text-xs font-medium opacity-80">Lifestyle</p>
                        <p className="text-lg font-semibold">{currentProfile.matchScore.lifestyle}/25</p>
                      </div>
                      <div className="text-center flex-1">
                        <p className="text-xs font-medium opacity-80">Habits</p>
                        <p className="text-lg font-semibold">{currentProfile.matchScore.habits}/25</p>
                      </div>
                      <div className="text-center flex-1">
                        <p className="text-xs font-medium opacity-80">Social</p>
                        <p className="text-lg font-semibold">{currentProfile.matchScore.social}/25</p>
                      </div>
                      <div className="text-center flex-1">
                        <p className="text-xs font-medium opacity-80">Preferences</p>
                        <p className="text-lg font-semibold">{currentProfile.matchScore.preferences}/25</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Profile Header */}
                <div className="p-8">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
                        {currentProfile.displayName}
                      </h2>
                      <p className="text-lg text-gray-600 dark:text-gray-400 mt-1">
                        {currentProfile.age} years &bull; {currentProfile.gender?.replace('_', ' ')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500 dark:text-gray-400">Budget</p>
                      <p className="text-lg font-semibold text-indigo-600 dark:text-indigo-400">
                        ₹{currentProfile.budgetMin?.toLocaleString() || 0} - ₹
                        {currentProfile.budgetMax?.toLocaleString() || 0}
                      </p>
                    </div>
                  </div>

                  {/* Location */}
                  <div className="flex items-center text-gray-600 dark:text-gray-400 mb-6">
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span>
                      {currentProfile.preferredCity || 'Flexible'}
                      {currentProfile.preferredLocality && `, ${currentProfile.preferredLocality}`}
                    </span>
                  </div>

                  {/* Quick Info Grid */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Occupation</p>
                      <p className="font-semibold text-gray-900 dark:text-white capitalize">
                        {currentProfile.occupation?.replace(/_/g, ' ') || ''}
                      </p>
                    </div>
                    <div className="bg-purple-50 dark:bg-purple-900/30 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Sleep Schedule</p>
                      <p className="font-semibold text-gray-900 dark:text-white capitalize">
                        {currentProfile.sleepSchedule?.replace(/_/g, ' ') || ''}
                      </p>
                    </div>
                    <div className="bg-green-50 dark:bg-green-900/30 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Food Preference</p>
                      <p className="font-semibold text-gray-900 dark:text-white capitalize">
                        {currentProfile.foodPreference?.replace(/_/g, ' ') || ''}
                      </p>
                    </div>
                    <div className="bg-pink-50 dark:bg-pink-900/30 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Personality</p>
                      <p className="font-semibold text-gray-900 dark:text-white capitalize">
                        {currentProfile.personalityType || ''}
                      </p>
                    </div>
                  </div>

                  {/* Habits Tags */}
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                      Habits & Preferences
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm text-gray-700 dark:text-gray-300">
                        🚭 Smoking: {currentProfile.smoking?.replace(/_/g, ' ') || 'N/A'}
                      </span>
                      <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm text-gray-700 dark:text-gray-300">
                        🍺 Drinking: {currentProfile.drinking?.replace(/_/g, ' ') || 'N/A'}
                      </span>
                      <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm text-gray-700 dark:text-gray-300">
                        🐾 {currentProfile.petFriendly ? 'Pet Friendly' : 'No Pets'}
                        {currentProfile.hasPets ? ' (Has Pets)' : ''}
                      </span>
                      {currentProfile.workFromHome && (
                        <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm text-gray-700 dark:text-gray-300">
                          🏠 Works from Home
                        </span>
                      )}
                      {currentProfile.stayDuration && (
                        <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm text-gray-700 dark:text-gray-300">
                          📅 {currentProfile.stayDuration.replace(/_/g, ' ')}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Compatibility Bars (scale 1-5) */}
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Traits</h3>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1 text-gray-700 dark:text-gray-300">
                          <span>Cleanliness</span>
                          <span>{currentProfile.cleanlinessLevel || 0}/5</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div
                            className="bg-blue-500 h-2 rounded-full transition-all"
                            style={{ width: `${((currentProfile.cleanlinessLevel || 0) / 5) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1 text-gray-700 dark:text-gray-300">
                          <span>Social Level</span>
                          <span>{currentProfile.socialLevel || 0}/5</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div
                            className="bg-purple-500 h-2 rounded-full transition-all"
                            style={{ width: `${((currentProfile.socialLevel || 0) / 5) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1 text-gray-700 dark:text-gray-300">
                          <span>Noise Tolerance</span>
                          <span>{currentProfile.noiseTolerance || 0}/5</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div
                            className="bg-green-500 h-2 rounded-full transition-all"
                            style={{ width: `${((currentProfile.noiseTolerance || 0) / 5) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Languages & Interests */}
                  {currentProfile.languages && currentProfile.languages.length > 0 && (
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Languages</h3>
                      <div className="flex flex-wrap gap-2">
                        {currentProfile.languages.map((lang, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-sm"
                          >
                            {lang}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {currentProfile.interests && currentProfile.interests.length > 0 && (
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Interests</h3>
                      <div className="flex flex-wrap gap-2">
                        {currentProfile.interests.map((interest, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1 bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300 rounded-full text-sm"
                          >
                            {interest}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Bio */}
                  {currentProfile.bio && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">About</h3>
                      <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{currentProfile.bio}</p>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="bg-gray-50 dark:bg-gray-700/50 px-8 py-6 flex justify-center space-x-6">
                  <button
                    onClick={() => handleSwipe('passed')}
                    disabled={swiping}
                    className="w-16 h-16 bg-white dark:bg-gray-800 rounded-full shadow-lg hover:shadow-xl transition-all flex items-center justify-center group hover:scale-110 disabled:opacity-50 disabled:hover:scale-100"
                    title="Pass"
                  >
                    <svg
                      className="w-8 h-8 text-gray-400 group-hover:text-red-500 transition-colors"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>

                  <button
                    onClick={() => handleSwipe('super_liked')}
                    disabled={swiping}
                    className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full shadow-lg hover:shadow-xl transition-all flex items-center justify-center hover:scale-110 disabled:opacity-50 disabled:hover:scale-100"
                    title="Super Like"
                  >
                    <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  </button>

                  <button
                    onClick={() => handleSwipe('liked')}
                    disabled={swiping}
                    className="w-16 h-16 bg-white dark:bg-gray-800 rounded-full shadow-lg hover:shadow-xl transition-all flex items-center justify-center group hover:scale-110 disabled:opacity-50 disabled:hover:scale-100"
                    title="Like"
                  >
                    <svg
                      className="w-8 h-8 text-gray-400 group-hover:text-green-500 transition-colors"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                        clipRule="evenodd"
                      />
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
              <svg
                className="w-12 h-12 text-gray-400 dark:text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                />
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
