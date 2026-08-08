import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Building2, Moon, Sun, Leaf, Dog, Cigarette, Wine, Shield, ExternalLink } from 'lucide-react';
import ConnectionButton from './ConnectionButton';
import BlockReportMenu from './BlockReportMenu';
import type { DiscoverProfile, ConnectionRelationship } from '../../types/rentmate';

// ============================================
// ProfileCard — Reusable across discover, matches, requests
// ============================================

interface ProfileCardProps {
  profile: DiscoverProfile;
  showCompatibility?: boolean;
  compatibilityScore?: number;
  showConnectionButton?: boolean;
  onStatusChange?: (userId: string, newStatus: ConnectionRelationship) => void;
  showBlockReport?: boolean;
  /** When set, all action clicks fire this gate callback instead of their real action */
  onGatedAction?: (action: string) => void;
}

const lifestyleIcons: Record<string, { icon: React.ReactNode; label: string; color: string }> = {
  night_owl: { icon: <Moon size={12} />, label: 'Night Owl', color: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' },
  early_bird: { icon: <Sun size={12} />, label: 'Early Bird', color: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300' },
  vegetarian: { icon: <Leaf size={12} />, label: 'Vegetarian', color: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' },
  vegan: { icon: <Leaf size={12} />, label: 'Vegan', color: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300' },
  pet_friendly: { icon: <Dog size={12} />, label: 'Pet Friendly', color: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300' },
  non_smoker: { icon: <Cigarette size={12} />, label: 'Non-Smoker', color: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300' },
  non_drinker: { icon: <Wine size={12} />, label: 'Non-Drinker', color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300' },
};

const getLifestyleTags = (profile: DiscoverProfile): string[] => {
  const tags: string[] = [];
  if (profile.sleep_schedule === 'night_owl') tags.push('night_owl');
  if (profile.sleep_schedule === 'early_bird') tags.push('early_bird');
  if (profile.food_preference === 'vegetarian') tags.push('vegetarian');
  if (profile.food_preference === 'vegan') tags.push('vegan');
  if (profile.pet_friendly) tags.push('pet_friendly');
  if (profile.smoking === 'never') tags.push('non_smoker');
  if (profile.drinking === 'never') tags.push('non_drinker');
  return tags.slice(0, 3);
};

const ProfileCard: React.FC<ProfileCardProps> = ({
  profile,
  showCompatibility = false,
  compatibilityScore,
  showConnectionButton = true,
  onStatusChange,
  showBlockReport = true,
  onGatedAction,
}) => {
  const navigate = useNavigate();
  const tags = getLifestyleTags(profile);
  const city = profile.preferred_city || (Array.isArray(profile.preferred_cities) ? profile.preferred_cities[0] : '') || '';
  const score = compatibilityScore ?? profile.compatibility_score;
  const isGated = !!onGatedAction;

  return (
    // NOTE: No overflow-hidden here — it clips the ConnectionButton withdraw dropdown
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 border-slate-100 dark:border-gray-700 shadow-sm hover:shadow-lg dark:hover:shadow-gray-900/40 transition-all duration-300 flex flex-col"
    >
      {/* Card Header */}
      <div className="p-5 flex-1">
        <div className="flex items-start gap-3">
          {/* Avatar */}
          <Link to={`/rentmate/profile/${profile.user_id}`} className="flex-shrink-0">
            <div className="relative">
              {profile.profile_photo_url ? (
                <img
                  src={profile.profile_photo_url}
                  alt={profile.display_name}
                  className="w-14 h-14 rounded-full object-cover border-2 border-slate-100 dark:border-gray-700"
                />
              ) : (
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                  {profile.display_name?.charAt(0)?.toUpperCase() || '?'}
                </div>
              )}
              {/* Online indicator */}
              <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-white dark:border-gray-800 rounded-full" />
            </div>
          </Link>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Link
                to={`/rentmate/profile/${profile.user_id}`}
                className="font-semibold text-slate-900 dark:text-white truncate hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400 dark:hover:text-indigo-400 transition-colors"
              >
                {profile.display_name}
              </Link>
              {profile.is_verified && (
                <Shield size={14} className="text-blue-500 flex-shrink-0" />
              )}
              {profile.connection_status === 'connected' && (
                <span className="text-[10px] font-bold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-1.5 py-0.5 rounded-full">
                  Connected ✓
                </span>
              )}
            </div>

            {/* City + Institution — always show with fallback */}
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              <MapPin size={11} className="flex-shrink-0" />
              <span className={`truncate ${city ? '' : 'italic text-slate-400 dark:text-slate-500'}`}>
                {city || 'Location not set'}
              </span>
              {profile.institution_or_company && (
                <>
                  <span className="text-slate-300 dark:text-gray-600 dark:text-gray-400">·</span>
                  <Building2 size={11} className="flex-shrink-0" />
                  <span className="truncate">{profile.institution_or_company}</span>
                </>
              )}
            </div>

            {/* Occupation */}
            {profile.occupation && (
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 capitalize">
                {profile.occupation.replace(/_/g, ' ')}
              </p>
            )}
          </div>

          {/* Block/Report Menu */}
          {showBlockReport && (
            <BlockReportMenu
              targetUserId={profile.user_id}
              targetName={profile.display_name}
              isConnected={profile.connection_status === 'connected'}
            />
          )}
        </div>

        {/* Bio preview */}
        {profile.bio && (
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 line-clamp-2 leading-relaxed">
            {profile.bio}
          </p>
        )}

        {/* Lifestyle tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {tags.map((tag) => {
              const info = lifestyleIcons[tag];
              if (!info) return null;
              return (
                <span
                  key={tag}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium ${info.color}`}
                >
                  {info.icon}
                  {info.label}
                </span>
              );
            })}
          </div>
        )}

        {/* Compatibility Score */}
        {showCompatibility && score != null && score > 0 && (
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-500 dark:text-slate-400">Compatibility</span>
              <span className={`font-bold ${score >= 80 ? 'text-emerald-600 dark:text-emerald-400' : score >= 60 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-500'}`}>
                {score}%
              </span>
            </div>
            <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${score}%` }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className={`h-full rounded-full ${
                  score >= 80 ? 'bg-gradient-to-r from-emerald-500 to-teal-500' :
                  score >= 60 ? 'bg-gradient-to-r from-amber-500 to-orange-500' :
                  'bg-gradient-to-r from-slate-400 to-slate-500'
                }`}
              />
            </div>
          </div>
        )}

        {/* Budget */}
        <div className="mt-2 text-xs font-medium text-slate-600 dark:text-slate-300">
          ₹{profile.budget_min?.toLocaleString('en-IN')} – ₹{profile.budget_max?.toLocaleString('en-IN')}/mo
        </div>
      </div>

      {/* Actions */}
      <div className="px-5 pb-4 flex flex-col gap-2 border-t dark:border-gray-700 border-slate-50 dark:border-gray-700/50 pt-3">
        {/* View Profile */}
        <button
          onClick={() =>
            isGated
              ? onGatedAction('view this profile')
              : navigate(`/rentmate/profile/${profile.user_id}`)
          }
          className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 dark:text-indigo-300 dark:hover:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
        >
          <ExternalLink size={12} />
          {isGated ? 'View Profile · Create Profile First' : 'View Profile'}
        </button>

        {/* Connection button */}
        {showConnectionButton && (
          isGated ? (
            <button
              onClick={() => onGatedAction('send a connection request')}
              className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-sm font-medium hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/20 hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400 transition-colors border dark:border-gray-700 border-dashed border-slate-200 dark:border-slate-700"
            >
              🔒 Connect — Create Profile First
            </button>
          ) : (
            <ConnectionButton
              targetUserId={profile.user_id}
              status={profile.connection_status || 'none'}
              requestId={profile.connection_request_id}
              displayName={profile.display_name}
              onStatusChange={(newStatus) => onStatusChange?.(profile.user_id, newStatus)}
              fullWidth
            />
          )
        )}
      </div>
    </motion.div>
  );
};

export default ProfileCard;
