import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, MapPin, Building2, Moon, Sun, Leaf, Dog, Cigarette, Wine,
  Shield, MessageSquare, UserPlus, User,
  DollarSign, Briefcase, Heart, Users, Camera, Pencil, Lock, Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { discoverApi, chatApi } from '../services/rentmateApi';
import ConnectionButton from '../components/rentmate/ConnectionButton';
import RentMateNav from '../components/rentmate/RentMateNav';
import type { ConnectionRelationship } from '../types/rentmate';

// ============================================
// RoommateProfileView — Public profile page
// /rentmate/profile/:id   → other user's profile
// /rentmate/my-profile    → own profile (no :id)
// ============================================

const RoommateProfileView: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [profile, setProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [gated, setGated] = useState(false); // 403 = needs RentMate profile
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionRelationship>('none');
  const [connectionRequestId, setConnectionRequestId] = useState<string | undefined>();

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    setGated(false);
    try {
      if (id) {
        // ── Other user's public profile ─────────────────────────────────────
        // id param is the user_id (UUID from auth-service)
        const result = await discoverApi.getPublicProfile(id);
        if (!result.success || !result.data) {
          // 403 = user doesn't have a RentMate profile yet
          if ((result as any).code === 'RENTMATE_PROFILE_REQUIRED') {
            setGated(true);
          } else {
            setError('Profile not found');
          }
          setLoading(false);
          return;
        }
        const data = result.data as any;
        setProfile(data);
        setIsOwnProfile(user?.id === id);

        // Set connection status from response if present
        if (data.connection_status) {
          setConnectionStatus(data.connection_status as ConnectionRelationship);
          setConnectionRequestId(data.connection_request_id);
        }
      } else {
        // ── Own profile ─────────────────────────────────────────────────────
        if (!user?.id) { navigate('/login'); return; }
        const result = await discoverApi.getPublicProfile(user.id);
        if (!result.success || !result.data) {
          // No rentmate profile yet — redirect to onboarding
          navigate('/rentmate/discover', {
            state: { message: 'Complete your RentMate profile to appear in Discover.' },
          });
          return;
        }
        setProfile(result.data as any);
        setIsOwnProfile(true);
      }
    } catch (err: any) {
      // 403 from backend fetch error
      if (err?.status === 403 || err?.message?.includes('RentMate profile')) {
        setGated(true);
      } else {
        console.error('Profile fetch error:', err);
        setError(err.message || 'Failed to load profile');
      }
    }
    setLoading(false);
  }, [id, user, navigate]);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetchProfile();
  }, [fetchProfile, user, navigate]);


  const handleMessage = async () => {
    if (!profile?.user_id) return;
    try {
      const result = await chatApi.createConversation(profile.user_id);
      if (result.success && result.data) {
        navigate(`/rentmate/chat/${(result.data as any).id}`);
      }
    } catch { /* ignore */ }
  };

  // ── Helpers to normalise field names (new API is snake_case) ──────────────
  const get = (snakeKey: string, camelKey?: string) =>
    profile?.[snakeKey] ?? (camelKey ? profile?.[camelKey] : undefined);

  const displayName  = get('display_name', 'displayName') || 'Unknown';
  const age          = get('age');
  const gender       = get('gender');
  const occupation   = get('occupation');
  const institution  = get('institution_or_company', 'institutionOrCompany');
  const bio          = get('bio');
  const budgetMin    = get('budget_min', 'budgetMin');
  const budgetMax    = get('budget_max', 'budgetMax');
  const sleep        = get('sleep_schedule', 'sleepSchedule');
  const food         = get('food_preference', 'foodPreference');
  const smoking      = get('smoking');
  const drinking     = get('drinking');
  const petFriendly  = get('pet_friendly', 'petFriendly');
  const hasPets      = get('has_pets', 'hasPets');
  const personality  = get('personality_type', 'personalityType');
  const cleanliness  = get('cleanliness_level', 'cleanlinessLevel');
  const socialLevel  = get('social_level', 'socialLevel');
  const photoUrl     = get('profile_photo_url', 'profilePhotoUrl');
  const isVerified   = get('is_verified', 'isVerified');
  const interests: string[] = (() => {
    const raw = get('interests');
    if (!raw) return [];
    if (Array.isArray(raw)) return raw;
    try { return JSON.parse(raw); } catch { return []; }
  })();
  const cities: string[] = (() => {
    const raw = get('preferred_cities', 'preferredCities');
    if (!raw) return [];
    if (Array.isArray(raw)) return raw;
    try { return JSON.parse(raw); } catch { return raw ? [raw] : []; }
  })();
  const primaryCity = cities[0] || get('preferred_city', 'preferredCity') || '';

  // ── Loading ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div>
        <RentMateNav />
        <div className="flex items-center justify-center py-32">
          <div className="w-10 h-10 border-4 border-indigo-200 dark:border-indigo-800 border-t dark:border-gray-700-indigo-600 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  // ── Gate: user needs a RentMate profile to view this ──────────────────────
  if (gated) {
    return (
      <div>
        <RentMateNav />
        <div className="max-w-sm mx-auto px-4 py-16 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border dark:border-gray-700 border-slate-100 dark:border-gray-700 overflow-hidden"
          >
            {/* Gradient header */}
            <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 p-8 text-center">
              <div className="relative inline-flex mb-4">
                <div className="w-16 h-16 rounded-2xl bg-white dark:bg-gray-800/20 backdrop-blur flex items-center justify-center">
                  <Lock size={28} className="text-white" />
                </div>
                <span className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                  <Sparkles size={12} className="text-yellow-900 dark:text-yellow-200" />
                </span>
              </div>
              <h2 className="text-xl font-bold text-white mb-1">Profile Access Restricted</h2>
              <p className="text-white/80 text-sm">
                Create your RentMate profile to view roommate profiles and connect.
              </p>
            </div>
            {/* Body */}
            <div className="p-6 space-y-4">
              <div className="space-y-2.5 text-left">
                {[
                  'View detailed roommate profiles',
                  'Send & receive connection requests',
                  'Chat with matched roommates',
                  'Appear in Discover for others to find you',
                ].map((feat) => (
                  <div key={feat} className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                      <span className="w-2 h-2 rounded-full bg-indigo-500" />
                    </span>
                    {feat}
                  </div>
                ))}
              </div>
              <button
                onClick={() => navigate('/rentmate/onboarding')}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold text-sm shadow-lg shadow-indigo-500/30 transition-all flex items-center justify-center gap-2"
              >
                <UserPlus size={16} />
                Create RentMate Profile
              </button>
              <button
                onClick={() => navigate('/rentmate/discover')}
                className="w-full py-2.5 rounded-xl border dark:border-gray-700 border-slate-200 dark:border-gray-700 text-slate-500 dark:text-slate-400 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-900/30 dark:bg-slate-900/30 dark:hover:bg-gray-800 transition-colors"
              >
                Back to Discover
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // ── Error ──────────────────────────────────────────────────────────────────
  if (error || !profile) {
    return (
      <div>
        <RentMateNav />
        <div className="max-w-2xl mx-auto px-4 py-20 text-center">
          <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-5">
            <User size={32} className="text-slate-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Profile not found</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-6 text-sm">
            {error || "This user doesn't have a RentMate profile yet."}
          </p>
          <button
            onClick={() => navigate('/rentmate/discover')}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-colors"
          >
            Back to Discover
          </button>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      <RentMateNav />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pb-16">
        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-300 dark:text-slate-200 dark:hover:text-white transition-colors mb-6 text-sm"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        {/* Profile card */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl border dark:border-gray-700 border-slate-100 dark:border-gray-700 overflow-hidden">

          {/* Cover / Photo header — avatar sits at the bottom half-overlapping */}
          <div className="relative h-36 bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-500 group">
            {/* Cover photo — own profile shows actual cover_photo_url */}
            {(() => {
              const coverUrl = get('cover_photo_url');
              return coverUrl ? (
                <img src={coverUrl} alt="cover" className="absolute inset-0 w-full h-full object-cover" />
              ) : photoUrl ? (
                <img src={photoUrl} alt={displayName} className="absolute inset-0 w-full h-full object-cover opacity-20" />
              ) : null;
            })()}
            {/* Edit cover button — only own profile */}
            {isOwnProfile && (
              <button onClick={() => navigate('/rentmate/edit-profile')}
                className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 bg-black/40 hover:bg-black/60 text-white rounded-lg text-xs font-medium backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100">
                <Camera size={12} />
                Edit Cover
              </button>
            )}
            {/* Avatar — anchored to bottom-left, half hanging below the cover */}
            <div className="absolute -bottom-10 left-6 sm:left-8">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={displayName}
                  className="w-20 h-20 rounded-2xl object-cover border-4 border-white dark:border-gray-800 shadow-xl"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold border-4 border-white dark:border-gray-800 shadow-xl">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              )}
              {/* Edit avatar button — own profile */}
              {isOwnProfile && (
                <button onClick={() => navigate('/rentmate/edit-profile')}
                  className="absolute -bottom-1 -right-1 w-7 h-7 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full flex items-center justify-center shadow-lg transition-colors border-2 border-white dark:border-gray-800">
                  <Pencil size={11} />
                </button>
              )}
            </div>
          </div>

          {/* Content — pt-14 clears the half-hanging avatar (80px avatar / 2 = 40px + 16px gap) */}
          <div className="px-6 sm:px-8 pb-6 pt-14">
            {/* Name row — fully below cover, no overlap */}
            <div className="flex items-start justify-between gap-3 mb-1">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                    {displayName}
                  </h1>
                  {isVerified && <Shield size={18} className="text-blue-500 flex-shrink-0" />}
                  {isOwnProfile && (
                    <span className="text-[11px] font-bold bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded-full">
                      Your Profile
                    </span>
                  )}
                </div>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
                  {age && `${age} yrs`}{age && gender && ' · '}{gender && gender.replace(/_/g, ' ')}
                </p>
              </div>
            </div>

            {/* Location + institution */}
            <div className="flex flex-wrap gap-3 mb-5">
              {primaryCity && (
                <span className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
                  <MapPin size={14} className="text-indigo-400" />
                  {primaryCity}
                </span>
              )}
              {institution && (
                <span className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
                  <Building2 size={14} className="text-purple-400" />
                  {institution}
                </span>
              )}
              {occupation && (
                <span className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300 capitalize">
                  <Briefcase size={14} className="text-slate-400" />
                  {occupation.replace(/_/g, ' ')}
                </span>
              )}
            </div>

            {/* Budget */}
            {(budgetMin || budgetMax) && (
              <div className="inline-flex items-center gap-2 bg-emerald-50 dark:bg-emerald-900/20 px-3 py-1.5 rounded-lg mb-5">
                <DollarSign size={14} className="text-emerald-600 dark:text-emerald-400" />
                <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                  ₹{(budgetMin || 0).toLocaleString('en-IN')} – ₹{(budgetMax || 0).toLocaleString('en-IN')}/mo
                </span>
              </div>
            )}

            {/* Bio */}
            {bio && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">About</h3>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-sm">{bio}</p>
              </div>
            )}

            {/* Lifestyle grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {sleep && (
                <div className="bg-slate-50 dark:bg-gray-700 rounded-xl p-3 text-center">
                  {sleep === 'night_owl' ? <Moon size={18} className="mx-auto mb-1 text-indigo-500" /> : <Sun size={18} className="mx-auto mb-1 text-amber-500" />}
                  <p className="text-[11px] text-slate-400 dark:text-slate-500">Schedule</p>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 capitalize">{sleep.replace(/_/g, ' ')}</p>
                </div>
              )}
              {food && (
                <div className="bg-slate-50 dark:bg-gray-700 rounded-xl p-3 text-center">
                  <Leaf size={18} className="mx-auto mb-1 text-green-500" />
                  <p className="text-[11px] text-slate-400 dark:text-slate-500">Diet</p>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 capitalize">{food.replace(/_/g, ' ')}</p>
                </div>
              )}
              {smoking !== undefined && (
                <div className="bg-slate-50 dark:bg-gray-700 rounded-xl p-3 text-center">
                  <Cigarette size={18} className="mx-auto mb-1 text-slate-400" />
                  <p className="text-[11px] text-slate-400 dark:text-slate-500">Smoking</p>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 capitalize">{smoking === 'never' ? 'Never' : smoking?.replace(/_/g, ' ')}</p>
                </div>
              )}
              {drinking !== undefined && (
                <div className="bg-slate-50 dark:bg-gray-700 rounded-xl p-3 text-center">
                  <Wine size={18} className="mx-auto mb-1 text-purple-400" />
                  <p className="text-[11px] text-slate-400 dark:text-slate-500">Drinking</p>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 capitalize">{drinking === 'never' ? 'Never' : drinking?.replace(/_/g, ' ')}</p>
                </div>
              )}
            </div>

            {/* Preference tags */}
            <div className="flex flex-wrap gap-2 mb-6">
              {petFriendly && (
                <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-full text-xs font-medium">
                  <Dog size={12} /> Pet Friendly{hasPets ? ' (Has Pets)' : ''}
                </span>
              )}
              {personality && (
                <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300 rounded-full text-xs font-medium capitalize">
                  <Users size={12} /> {personality}
                </span>
              )}
            </div>

            {/* Trait bars */}
            {(cleanliness || socialLevel) && (
              <div className="mb-6 space-y-3">
                <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Traits</h3>
                {cleanliness && (
                  <div>
                    <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                      <span>Cleanliness</span><span>{cleanliness}/5</span>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full" style={{ width: `${(cleanliness / 5) * 100}%` }} />
                    </div>
                  </div>
                )}
                {socialLevel && (
                  <div>
                    <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                      <span>Social Level</span><span>{socialLevel}/5</span>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-purple-500 to-pink-400 rounded-full" style={{ width: `${(socialLevel / 5) * 100}%` }} />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Interests */}
            {interests.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-3">Interests</h3>
                <div className="flex flex-wrap gap-2">
                  {interests.map((interest: string, idx: number) => (
                    <span key={idx} className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-xs font-medium">
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Preferred cities */}
            {cities.length > 1 && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-3">Open to living in</h3>
                <div className="flex flex-wrap gap-2">
                  {cities.map((city: string, idx: number) => (
                    <span key={idx} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-full text-xs font-medium">
                      <MapPin size={11} /> {city}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Action area */}
            <div className="pt-4 border-t dark:border-gray-700 border-slate-100 dark:border-gray-700">
              {isOwnProfile ? (
                /* Own profile actions */
                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/rentmate/edit-profile"
                    className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl text-sm font-medium transition-all shadow-md shadow-indigo-500/25"
                  >
                    <Pencil size={16} />
                    Edit Profile
                  </Link>
                  <Link
                    to="/rentmate/discover"
                    className="flex items-center gap-2 px-5 py-2.5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-600 rounded-xl text-sm font-medium transition-all"
                  >
                    <Users size={16} />
                    Discover
                  </Link>
                  <Link
                    to="/rentmate/matches"
                    className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-medium transition-all"
                  >
                    <Heart size={16} />
                    My Matches
                  </Link>
                  <Link
                    to="/rentmate/requests"
                    className="flex items-center gap-2 px-5 py-2.5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-600 rounded-xl text-sm font-medium transition-all"
                  >
                    <UserPlus size={16} />
                    Requests
                  </Link>
                </div>
              ) : (
                /* Other user actions */
                <div className="flex flex-wrap gap-3 items-center">
                  {connectionStatus === 'connected' && (
                    <button
                      onClick={handleMessage}
                      className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white rounded-xl text-sm font-medium transition-all shadow-md"
                    >
                      <MessageSquare size={16} />
                      Message
                    </button>
                  )}
                  {profile?.user_id && (
                    <ConnectionButton
                      targetUserId={profile.user_id}
                      status={connectionStatus}
                      requestId={connectionRequestId}
                      displayName={displayName}
                      onStatusChange={(newStatus) => setConnectionStatus(newStatus)}
                      size="lg"
                    />
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default RoommateProfileView;
