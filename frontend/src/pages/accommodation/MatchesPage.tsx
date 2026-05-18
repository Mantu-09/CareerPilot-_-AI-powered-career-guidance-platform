import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Heart, MessageSquare, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import RentMateNav from '../../components/rentmate/RentMateNav';
import ProfileCard from '../../components/rentmate/ProfileCard';
import { connectionApi, chatApi } from '../../services/rentmateApi';
import { useAuth } from '../../context/AuthContext';
import type { DiscoverProfile } from '../../types/rentmate';

// ============================================
// MatchesPage — /rentmate/matches
// Shows all accepted connections as "matches"
// ============================================

const MatchesPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [matches, setMatches] = useState<DiscoverProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMatches = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoading(true);
    setError(null);
    try {
      const result = await connectionApi.getConnections();
      if (result.success && result.data) {
        // Backend returns accepted connections; extract the "connected_user" profile
        const raw = (result.data as any[]) || [];
        const profiles: DiscoverProfile[] = raw
          .map((conn: any) => {
            const p = conn.connected_user || conn.receiver || conn.sender;
            if (!p) return null;
            return {
              ...p,
              connection_status: 'connected' as const,
              connection_request_id: conn.id,
            } as DiscoverProfile;
          })
          .filter(Boolean) as DiscoverProfile[];
        setMatches(profiles);
      } else {
        setError(result.message || 'Failed to load matches');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load matches');
    }
    setIsLoading(false);
  }, [isAuthenticated]);

  useEffect(() => {
    fetchMatches();
  }, [fetchMatches]);

  const handleMessage = async (userId: string) => {
    try {
      const result = await chatApi.createConversation(userId);
      if (result.success && result.data) {
        navigate(`/rentmate/chat/${(result.data as { id: string }).id}`);
      }
    } catch {
      // ignore
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* RentMate Sub-Navigation */}
      <RentMateNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl flex items-center justify-center">
              <Heart size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                My Matches
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {matches.length > 0
                  ? `${matches.length} mutual connection${matches.length !== 1 ? 's' : ''}`
                  : "People you've connected with"}
              </p>
            </div>
          </div>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-indigo-200 dark:border-indigo-800 border-t-indigo-600 rounded-full animate-spin" />
          </div>
        )}

        {/* Error */}
        {!isLoading && error && (
          <div className="text-center py-16">
            <p className="text-rose-500 dark:text-rose-400 text-sm">{error}</p>
            <button
              onClick={fetchMatches}
              className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && matches.length === 0 && (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-5">
              <Users size={32} className="text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-2">
              No matches yet
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-6">
              Connect with people on the Discover page. When both of you accept,
              they'll appear here as a match.
            </p>
            <button
              onClick={() => navigate('/rentmate/discover')}
              className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl text-sm font-medium hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md shadow-indigo-500/25"
            >
              Discover Roommates
            </button>
          </div>
        )}

        {/* Matches Grid */}
        {!isLoading && !error && matches.length > 0 && (
          <>
            {/* Quick Message Strip */}
            <div className="flex gap-3 overflow-x-auto pb-4 mb-8 scrollbar-none">
              {matches.slice(0, 6).map((match) => (
                <button
                  key={match.user_id}
                  onClick={() => handleMessage(match.user_id)}
                  className="flex-shrink-0 flex flex-col items-center gap-1.5 group"
                >
                  <div className="relative">
                    {match.profile_photo_url ? (
                      <img
                        src={match.profile_photo_url}
                        alt={match.display_name}
                        className="w-14 h-14 rounded-full object-cover border-2 border-slate-200 dark:border-gray-700 group-hover:border-indigo-400 transition-colors"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg border-2 border-slate-200 dark:border-gray-700 group-hover:border-indigo-400 transition-colors">
                        {match.display_name?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                    )}
                    <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center border-2 border-white dark:border-gray-900">
                      <MessageSquare size={10} className="text-white" />
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-600 dark:text-slate-300 font-medium truncate max-w-[60px] text-center">
                    {match.display_name?.split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>

            {/* Full Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {matches.map((match) => (
                <ProfileCard
                  key={match.user_id}
                  profile={match}
                  showCompatibility={false}
                  showConnectionButton={true}
                  showBlockReport={true}
                  onStatusChange={() => fetchMatches()}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
};

export default MatchesPage;
