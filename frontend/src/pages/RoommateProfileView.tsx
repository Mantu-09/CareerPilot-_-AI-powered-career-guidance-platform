import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  getMyRoommateProfile,
  getRoommateProfileById,
  deactivateRoommateProfile,
  updateRoommateProfile,
  RoommateProfileResponse,
} from '../services/roommateApi';

const RoommateProfileView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [profile, setProfile] = useState<RoommateProfileResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [isOwnProfile, setIsOwnProfile] = useState<boolean>(false);
  const [showDeactivateConfirm, setShowDeactivateConfirm] = useState<boolean>(false);
  const [editingBio, setEditingBio] = useState<boolean>(false);
  const [bioText, setBioText] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchProfile = async () => {
    setLoading(true);
    setError('');
    try {
      if (id) {
        // Viewing another user's profile
        const data = await getRoommateProfileById(id);
        setProfile(data.profile);
        setIsOwnProfile(false);
      } else {
        // Viewing own profile
        const data = await getMyRoommateProfile();
        setProfile(data.profile);
        setBioText(data.profile?.bio || '');
        setIsOwnProfile(true);
      }
    } catch (err: any) {
      console.error('Profile fetch error:', err);
      if (err.message?.includes('not found') || err.message?.includes('Create your')) {
        navigate('/roommate/onboarding', { state: { message: 'Please create your roommate profile first' } });
        return;
      }
      setError(err.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivate = async () => {
    try {
      await deactivateRoommateProfile();
      navigate('/roommate/search', { state: { message: 'Your roommate profile has been deactivated' } });
    } catch (err: any) {
      setError(err.message || 'Failed to deactivate profile');
    }
  };

  const handleSaveBio = async () => {
    if (bioText.length < 50) {
      setError('Bio must be at least 50 characters');
      return;
    }
    setSaving(true);
    try {
      await updateRoommateProfile({ bio: bioText });
      setProfile((prev) => (prev ? { ...prev, bio: bioText } : prev));
      setEditingBio(false);
      setError('');
    } catch (err: any) {
      setError(err.message || 'Failed to update bio');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400 text-lg">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Profile Not Found</h2>
          <button
            onClick={() => navigate('/roommate/search')}
            className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Back to Search
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-gray-800 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>
          {isOwnProfile && (
            <div className="flex space-x-3">
              <button
                onClick={() => navigate('/roommate/search')}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
              >
                Go to Search
              </button>
              <button
                onClick={() => navigate('/roommate/matches')}
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-medium"
              >
                My Matches
              </button>
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4 rounded">
            <p className="text-red-700 dark:text-red-400">{error}</p>
            <button onClick={() => setError('')} className="text-sm text-red-500 underline mt-1">
              Dismiss
            </button>
          </div>
        )}

        {/* Profile Card */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden">
          {/* Profile Photo */}
          {profile.profilePhotoUrl && (
            <div className="relative h-72 bg-gray-200 dark:bg-gray-700">
              <img
                src={profile.profilePhotoUrl}
                alt={profile.displayName}
                className="w-full h-full object-cover"
              />
              {profile.isVerified && (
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

          {/* Match Score (only on other profiles) */}
          {!isOwnProfile && profile.matchScore && (
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 px-6">
              <div className="flex justify-between items-center">
                <div className="text-center flex-1">
                  <p className="text-xs font-medium opacity-80">Overall</p>
                  <p className="text-2xl font-bold">{profile.matchScore.overall}%</p>
                </div>
                <div className="text-center flex-1">
                  <p className="text-xs font-medium opacity-80">Lifestyle</p>
                  <p className="text-lg font-semibold">{profile.matchScore.lifestyle}/25</p>
                </div>
                <div className="text-center flex-1">
                  <p className="text-xs font-medium opacity-80">Habits</p>
                  <p className="text-lg font-semibold">{profile.matchScore.habits}/25</p>
                </div>
                <div className="text-center flex-1">
                  <p className="text-xs font-medium opacity-80">Social</p>
                  <p className="text-lg font-semibold">{profile.matchScore.social}/25</p>
                </div>
                <div className="text-center flex-1">
                  <p className="text-xs font-medium opacity-80">Preferences</p>
                  <p className="text-lg font-semibold">{profile.matchScore.preferences}/25</p>
                </div>
              </div>
            </div>
          )}

          {/* Profile Header */}
          <div className="p-8">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{profile.displayName}</h2>
                <p className="text-lg text-gray-600 dark:text-gray-400 mt-1">
                  {profile.age} years &bull; {profile.gender?.replace(/_/g, ' ')}
                </p>
                {isOwnProfile && (
                  <div className="mt-2 flex items-center space-x-2">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                        profile.isVerified
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300'
                          : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300'
                      }`}
                    >
                      {profile.isVerified ? 'Verified' : 'Not Verified'}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      Trust Score: {profile.trustScore || 0}
                    </span>
                  </div>
                )}
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500 dark:text-gray-400">Budget</p>
                <p className="text-lg font-semibold text-indigo-600 dark:text-indigo-400">
                  ₹{profile.budgetMin?.toLocaleString() || 0} - ₹{profile.budgetMax?.toLocaleString() || 0}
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
                {profile.preferredCity || 'Flexible'}
                {profile.preferredLocality && `, ${profile.preferredLocality}`}
              </span>
            </div>

            {/* Quick Info Grid */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">Occupation</p>
                <p className="font-semibold text-gray-900 dark:text-white capitalize">
                  {profile.occupation?.replace(/_/g, ' ') || ''}
                </p>
              </div>
              <div className="bg-purple-50 dark:bg-purple-900/30 p-4 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">Sleep Schedule</p>
                <p className="font-semibold text-gray-900 dark:text-white capitalize">
                  {profile.sleepSchedule?.replace(/_/g, ' ') || ''}
                </p>
              </div>
              <div className="bg-green-50 dark:bg-green-900/30 p-4 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">Food Preference</p>
                <p className="font-semibold text-gray-900 dark:text-white capitalize">
                  {profile.foodPreference?.replace(/_/g, ' ') || ''}
                </p>
              </div>
              <div className="bg-pink-50 dark:bg-pink-900/30 p-4 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">Personality</p>
                <p className="font-semibold text-gray-900 dark:text-white capitalize">
                  {profile.personalityType || ''}
                </p>
              </div>
            </div>

            {/* Habits Tags */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Habits & Preferences</h3>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm text-gray-700 dark:text-gray-300">
                  🚭 Smoking: {profile.smoking?.replace(/_/g, ' ') || 'N/A'}
                </span>
                <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm text-gray-700 dark:text-gray-300">
                  🍺 Drinking: {profile.drinking?.replace(/_/g, ' ') || 'N/A'}
                </span>
                <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm text-gray-700 dark:text-gray-300">
                  🐾 {profile.petFriendly ? 'Pet Friendly' : 'No Pets'}
                  {profile.hasPets ? ' (Has Pets)' : ''}
                </span>
                {profile.workFromHome && (
                  <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm text-gray-700 dark:text-gray-300">
                    🏠 Works from Home
                  </span>
                )}
                {profile.stayDuration && (
                  <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm text-gray-700 dark:text-gray-300">
                    📅 {profile.stayDuration.replace(/_/g, ' ')}
                  </span>
                )}
              </div>
            </div>

            {/* Trait Bars */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Traits</h3>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1 text-gray-700 dark:text-gray-300">
                    <span>Cleanliness</span>
                    <span>{profile.cleanlinessLevel || 0}/5</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full transition-all"
                      style={{ width: `${((profile.cleanlinessLevel || 0) / 5) * 100}%` }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1 text-gray-700 dark:text-gray-300">
                    <span>Social Level</span>
                    <span>{profile.socialLevel || 0}/5</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-purple-500 h-2 rounded-full transition-all"
                      style={{ width: `${((profile.socialLevel || 0) / 5) * 100}%` }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1 text-gray-700 dark:text-gray-300">
                    <span>Noise Tolerance</span>
                    <span>{profile.noiseTolerance || 0}/5</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full transition-all"
                      style={{ width: `${((profile.noiseTolerance || 0) / 5) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Languages */}
            {profile.languages && profile.languages.length > 0 && (
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Languages</h3>
                <div className="flex flex-wrap gap-2">
                  {profile.languages.map((lang, idx) => (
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

            {/* Interests */}
            {profile.interests && profile.interests.length > 0 && (
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Interests</h3>
                <div className="flex flex-wrap gap-2">
                  {profile.interests.map((interest, idx) => (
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
            <div className="mb-6">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">About</h3>
                {isOwnProfile && !editingBio && (
                  <button
                    onClick={() => setEditingBio(true)}
                    className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Edit Bio
                  </button>
                )}
              </div>
              {editingBio ? (
                <div>
                  <textarea
                    value={bioText}
                    onChange={(e) => setBioText(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                  <p className="text-sm text-gray-500 mt-1">{bioText.length} characters (min 50)</p>
                  <div className="flex space-x-2 mt-2">
                    <button
                      onClick={handleSaveBio}
                      disabled={saving}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm disabled:opacity-50"
                    >
                      {saving ? 'Saving...' : 'Save'}
                    </button>
                    <button
                      onClick={() => {
                        setEditingBio(false);
                        setBioText(profile.bio || '');
                      }}
                      className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  {profile.bio || 'No bio provided yet.'}
                </p>
              )}
            </div>

            {/* Own Profile Stats */}
            {isOwnProfile && (
              <div className="border-t border-gray-200 dark:border-gray-700 pt-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Profile Stats</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-indigo-50 dark:bg-indigo-900/20 p-3 rounded-lg text-center">
                    <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                      {profile.profileViews || 0}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Profile Views</p>
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg text-center">
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {profile.matchesCount || 0}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Matches</p>
                  </div>
                  <div className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded-lg text-center">
                    <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                      {profile.trustScore || 0}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Trust Score</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Own Profile Actions */}
          {isOwnProfile && (
            <div className="bg-gray-50 dark:bg-gray-700/50 px-8 py-6">
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex space-x-3">
                  <button
                    onClick={() => navigate('/roommate/search')}
                    className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                  >
                    Find Roommates
                  </button>
                  <button
                    onClick={() => navigate('/roommate/matches')}
                    className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium"
                  >
                    View Matches
                  </button>
                </div>
                <button
                  onClick={() => setShowDeactivateConfirm(true)}
                  className="px-6 py-3 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors font-medium"
                >
                  Deactivate Profile
                </button>
              </div>

              {/* Deactivate Confirmation */}
              {showDeactivateConfirm && (
                <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-red-700 dark:text-red-400 mb-3 font-medium">
                    Are you sure you want to deactivate your roommate profile? You won't appear in search results anymore.
                  </p>
                  <div className="flex space-x-3">
                    <button
                      onClick={handleDeactivate}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium"
                    >
                      Yes, Deactivate
                    </button>
                    <button
                      onClick={() => setShowDeactivateConfirm(false)}
                      className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 text-sm font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoommateProfileView;
