import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface Match {
  id: number;
  matchedUser: {
    firstName: string;
    lastName: string;
    age: number;
    gender: string;
    occupation: string;
    currentCity: string;
    preferredCity: string;
    budgetMin: number;
    budgetMax: number;
    bio: string;
    phoneNumber?: string;
  };
  overallScore: number;
  mutualMatch: boolean;
  createdAt: string;
}

const RoommateMatches: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('mutual');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchMatches();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStatus]);

  const fetchMatches = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`http://localhost:3001/api/v1/roommate/matches?status=${filterStatus}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setMatches(data.matches || []);
      } else {
        const data = await response.json();
        setError(data.message || 'Failed to fetch matches');
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400 text-lg">Loading your matches...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">My Matches</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">{matches.length} connections found</p>
          </div>
          
          <button
            onClick={() => navigate('/roommate/search')}
            className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-md"
          >
            Back to Search
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-2 mb-8 flex space-x-2">
          <button
            onClick={() => setFilterStatus('mutual')}
            className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
              filterStatus === 'mutual'
                ? 'bg-green-500 text-white'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            Mutual Matches
          </button>
          <button
            onClick={() => setFilterStatus('liked')}
            className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
              filterStatus === 'liked'
                ? 'bg-blue-500 text-white'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            Liked
          </button>
          <button
            onClick={() => setFilterStatus('received')}
            className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
              filterStatus === 'received'
                ? 'bg-purple-500 text-white'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            Received Likes
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4 rounded">
            <p className="text-red-700 dark:text-red-400">{error}</p>
          </div>
        )}

        {/* Matches Grid */}
        {matches.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 p-12 text-center">
            <div className="w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-12 h-12 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">No Matches Yet</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">Start swiping to find your perfect roommate!</p>
            <button
              onClick={() => navigate('/roommate/search')}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Start Searching
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matches.map((match) => (
              <div key={match.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:shadow-gray-900/30 overflow-hidden hover:shadow-xl transition-shadow">
                {/* Match Badge */}
                {match.mutualMatch && (
                  <div className="bg-gradient-to-r from-green-400 to-blue-500 text-white py-2 px-4 text-center">
                    <p className="text-sm font-semibold">🎉 Mutual Match!</p>
                  </div>
                )}

                {/* Match Score */}
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 px-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Match Score</span>
                    <span className="text-2xl font-bold">{match.overallScore}%</span>
                  </div>
                </div>

                {/* Profile Info */}
                <div className="p-6">
                  <div className="mb-4">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                      {match.matchedUser.firstName} {match.matchedUser.lastName.charAt(0)}.
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      {match.matchedUser.age} years • {match.matchedUser.gender}
                    </p>
                  </div>

                  {/* Location */}
                  <div className="flex items-center text-gray-600 dark:text-gray-400 mb-4">
                    <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-sm">{match.matchedUser.preferredCity}</span>
                  </div>

                  {/* Budget */}
                  <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-3 mb-4">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Budget Range</p>
                    <p className="text-sm font-semibold text-indigo-600">
                      ₹{match.matchedUser.budgetMin.toLocaleString()} - ₹{match.matchedUser.budgetMax.toLocaleString()}
                    </p>
                  </div>

                  {/* Occupation */}
                  <div className="mb-4">
                    <span className="inline-block px-3 py-1 bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 rounded-full text-sm font-medium capitalize">
                      {match.matchedUser.occupation.replace('_', ' ')}
                    </span>
                  </div>

                  {/* Bio Preview */}
                  <p className="text-gray-700 dark:text-gray-300 text-sm line-clamp-3 mb-4">
                    {match.matchedUser.bio}
                  </p>

                  {/* Contact Info (only for mutual matches) */}
                  {match.mutualMatch && match.matchedUser.phoneNumber && (
                    <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3 mb-4">
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Contact</p>
                      <p className="text-sm font-semibold text-green-700 dark:text-green-400">
                        📱 {match.matchedUser.phoneNumber}
                      </p>
                    </div>
                  )}

                  {/* Match Date */}
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Matched {new Date(match.createdAt).toLocaleDateString()}
                  </p>
                </div>

                {/* Actions */}
                {match.mutualMatch && (
                  <div className="bg-gray-50 dark:bg-gray-700 px-6 py-4 flex space-x-2">
                    <button className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-medium">
                      Message
                    </button>
                    <button className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium">
                      View Full Profile
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RoommateMatches;
