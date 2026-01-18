import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';

// ============================================
// RentMate - Smart Roommate Matching Page
// Tinder-style roommate matching interface
// ============================================

// Types
interface RoommateProfile {
  id: string;
  display_name: string;
  age: number;
  gender: string;
  occupation: string;
  institution_or_company?: string;
  preferred_cities: string[];
  budget_min: number;
  budget_max: number;
  move_in_date?: string;
  stay_duration: string;
  sleep_schedule: string;
  cleanliness_level: number;
  noise_tolerance: number;
  food_preference: string;
  smoking: string;
  drinking: string;
  has_pets: boolean;
  pet_friendly: boolean;
  personality_type: string;
  social_level: number;
  bio?: string;
  interests: string[];
  profile_photo_url?: string;
  is_verified: boolean;
  trust_score: number;
}

interface CompatibilityScore {
  overall: number;
  lifestyle: number;
  habits: number;
  social: number;
  preferences: number;
  details: Record<string, number>;
}

interface PotentialMatch {
  profile: RoommateProfile;
  compatibility: CompatibilityScore;
}

interface Match {
  match_id: string;
  status: string;
  is_mutual: boolean;
  mutual_date?: string;
  compatibility: CompatibilityScore;
  my_action: string;
  their_action: string;
  chat_enabled: boolean;
  contact_shared: boolean;
  is_super_like: boolean;
  they_super_liked: boolean;
  profile: RoommateProfile;
}

// Icons
const HeartIcon = ({ filled, className = "w-8 h-8" }: { filled?: boolean; className?: string }) => (
  <svg className={className} fill={filled ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
  </svg>
);

const XIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const StarIcon = ({ filled, className = "w-8 h-8" }: { filled?: boolean; className?: string }) => (
  <svg className={className} fill={filled ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
  </svg>
);

const ChatIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
  </svg>
);

const UserIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

const VerifiedBadge = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
  </svg>
);

const MoonIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
  </svg>
);

const SunIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
);

// Tab type
type TabType = 'discover' | 'matches' | 'profile';

// Compatibility Score Ring Component
const CompatibilityRing: React.FC<{ score: number; size?: 'sm' | 'md' | 'lg'; showLabel?: boolean }> = ({ 
  score, 
  size = 'md',
  showLabel = true 
}) => {
  const sizes = {
    sm: { width: 48, strokeWidth: 4, fontSize: 'text-xs' },
    md: { width: 80, strokeWidth: 6, fontSize: 'text-lg' },
    lg: { width: 120, strokeWidth: 8, fontSize: 'text-2xl' }
  };
  
  const { width, strokeWidth, fontSize } = sizes[size];
  const radius = (width - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  
  const getColor = () => {
    if (score >= 80) return { ring: '#10B981', bg: 'bg-green-100', text: 'text-green-600' };
    if (score >= 60) return { ring: '#F59E0B', bg: 'bg-yellow-100', text: 'text-yellow-600' };
    return { ring: '#EF4444', bg: 'bg-red-100', text: 'text-red-600' };
  };
  
  const colors = getColor();
  
  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={width} height={width} className="-rotate-90">
        <circle
          cx={width / 2}
          cy={width / 2}
          r={radius}
          fill="none"
          stroke="#E5E7EB"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={width / 2}
          cy={width / 2}
          r={radius}
          fill="none"
          stroke={colors.ring}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`font-bold ${fontSize} ${colors.text}`}>{score}%</span>
        {showLabel && size !== 'sm' && (
          <span className="text-xs text-gray-500">Match</span>
        )}
      </div>
    </div>
  );
};

// Category Score Bar
const CategoryScoreBar: React.FC<{ label: string; score: number; icon: React.ReactNode }> = ({ label, score, icon }) => {
  const getColor = () => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    return 'bg-red-400';
  };
  
  return (
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600">
        {icon}
      </div>
      <div className="flex-1">
        <div className="flex justify-between text-sm mb-1">
          <span className="text-gray-600">{label}</span>
          <span className="font-medium">{score}%</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            className={`h-full ${getColor()} rounded-full`}
            initial={{ width: 0 }}
            animate={{ width: `${score}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>
    </div>
  );
};

// Profile Card Component (Swipeable)
const ProfileCard: React.FC<{
  match: PotentialMatch;
  onLike: () => void;
  onPass: () => void;
  onSuperLike: () => void;
  isTop: boolean;
}> = ({ match, onLike, onPass, onSuperLike, isTop }) => {
  const [showDetails, setShowDetails] = useState(false);
  const [dragX, setDragX] = useState(0);
  
  const { profile, compatibility } = match;
  
  const getSleepIcon = () => {
    return profile.sleep_schedule === 'early_bird' ? <SunIcon className="w-4 h-4" /> : <MoonIcon className="w-4 h-4" />;
  };
  
  const getOccupationLabel = () => {
    const labels: Record<string, string> = {
      student: '🎓 Student',
      working_professional: '💼 Working Professional',
      freelancer: '💻 Freelancer',
      business_owner: '🏢 Business Owner',
      other: '👤 Other'
    };
    return labels[profile.occupation] || profile.occupation;
  };

  return (
    <motion.div
      className={`absolute inset-0 ${isTop ? 'z-10' : 'z-0'}`}
      drag={isTop ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      onDrag={(_, info) => setDragX(info.offset.x)}
      onDragEnd={(_, info) => {
        if (info.offset.x > 100) {
          onLike();
        } else if (info.offset.x < -100) {
          onPass();
        }
        setDragX(0);
      }}
      animate={{
        scale: isTop ? 1 : 0.95,
        y: isTop ? 0 : 10,
        rotate: dragX * 0.05
      }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      {/* Like/Pass Indicators */}
      <AnimatePresence>
        {dragX > 50 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="absolute top-8 left-8 z-20 bg-green-500 text-white px-6 py-2 rounded-xl font-bold text-2xl rotate-[-15deg] border-4 border-white shadow-lg"
          >
            LIKE 💚
          </motion.div>
        )}
        {dragX < -50 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="absolute top-8 right-8 z-20 bg-red-500 text-white px-6 py-2 rounded-xl font-bold text-2xl rotate-[15deg] border-4 border-white shadow-lg"
          >
            PASS ❌
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden h-full flex flex-col">
        {/* Profile Image Section */}
        <div className="relative h-52 sm:h-60 flex-shrink-0 bg-gradient-to-br from-purple-400 via-pink-400 to-orange-300">
          {profile.profile_photo_url ? (
            <img 
              src={profile.profile_photo_url} 
              alt={profile.display_name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <UserIcon className="w-32 h-32 text-white/50" />
            </div>
          )}
          
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          
          {/* Compatibility Badge */}
          <div className="absolute top-4 right-4">
            <CompatibilityRing score={compatibility.overall} size="sm" showLabel={false} />
          </div>
          
          {/* Verified Badge */}
          {profile.is_verified && (
            <div className="absolute top-4 left-4 flex items-center gap-1 bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-medium">
              <VerifiedBadge className="w-4 h-4" />
              Verified
            </div>
          )}
          
          {/* Name & Basic Info */}
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold">{profile.display_name}</h2>
              <span className="text-xl">{profile.age}</span>
            </div>
            <p className="text-sm opacity-90">{getOccupationLabel()}</p>
            {profile.institution_or_company && (
              <p className="text-sm opacity-75">{profile.institution_or_company}</p>
            )}
          </div>
        </div>
        
        {/* Details Section */}
        <div className="flex-1 p-4 sm:p-5 overflow-y-auto min-h-0">
          {/* Quick Tags */}
          <div className="flex flex-wrap gap-2 mb-3 sm:mb-4">
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
              {getSleepIcon()}
              {profile.sleep_schedule === 'early_bird' ? 'Early Bird' : profile.sleep_schedule === 'night_owl' ? 'Night Owl' : 'Flexible'}
            </span>
            <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
              {profile.personality_type === 'introvert' ? '🏠 Introvert' : profile.personality_type === 'extrovert' ? '🎉 Extrovert' : '⚖️ Ambivert'}
            </span>
            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
              🧹 Cleanliness: {profile.cleanliness_level}/5
            </span>
            <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm">
              🍽️ {profile.food_preference.replace('_', ' ')}
            </span>
            {profile.pet_friendly && (
              <span className="px-3 py-1 bg-pink-100 text-pink-700 rounded-full text-sm">
                🐾 Pet Friendly
              </span>
            )}
          </div>
          
          {/* Budget & Location */}
          <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-3 sm:mb-4">
            <div className="bg-gray-50 rounded-xl p-2 sm:p-3">
              <p className="text-xs text-gray-500">Budget</p>
              <p className="font-semibold text-gray-800 text-sm sm:text-base">₹{profile.budget_min.toLocaleString()} - ₹{profile.budget_max.toLocaleString()}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-2 sm:p-3">
              <p className="text-xs text-gray-500">Stay Duration</p>
              <p className="font-semibold text-gray-800 text-sm sm:text-base capitalize">{profile.stay_duration.replace('_', ' ')}</p>
            </div>
          </div>
          
          {/* Bio */}
          {profile.bio && (
            <div className="mb-3 sm:mb-4">
              <p className="text-gray-600 text-sm line-clamp-3">{profile.bio}</p>
            </div>
          )}
          
          {/* Interests */}
          {profile.interests && profile.interests.length > 0 && (
            <div className="mb-3 sm:mb-4">
              <p className="text-xs text-gray-500 mb-2">Interests</p>
              <div className="flex flex-wrap gap-2">
                {profile.interests.map((interest, i) => (
                  <span key={i} className="px-2 py-1 bg-gray-100 text-gray-700 rounded-lg text-xs">
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          )}
          
          {/* Compatibility Breakdown */}
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="w-full text-center text-purple-600 font-medium text-sm py-2"
          >
            {showDetails ? 'Hide' : 'Show'} Compatibility Details
          </button>
          
          <AnimatePresence>
            {showDetails && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="space-y-3 pt-3"
              >
                <CategoryScoreBar 
                  label="Lifestyle Match" 
                  score={compatibility.lifestyle}
                  icon={<span>🌙</span>}
                />
                <CategoryScoreBar 
                  label="Habits Compatibility" 
                  score={compatibility.habits}
                  icon={<span>🚬</span>}
                />
                <CategoryScoreBar 
                  label="Social Style" 
                  score={compatibility.social}
                  icon={<span>👥</span>}
                />
                <CategoryScoreBar 
                  label="Preferences Match" 
                  score={compatibility.preferences}
                  icon={<span>📍</span>}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        {/* Action Buttons */}
        <div className="flex items-center justify-center gap-4 sm:gap-6 p-3 sm:p-4 border-t bg-gray-50 flex-shrink-0">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onPass}
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white shadow-lg flex items-center justify-center text-red-500 border-2 border-red-100 hover:border-red-300 transition-colors"
            title="Pass"
            aria-label="Pass on this profile"
          >
            <XIcon className="w-6 h-6 sm:w-8 sm:h-8" />
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onSuperLike}
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white shadow-lg flex items-center justify-center text-blue-500 border-2 border-blue-100 hover:border-blue-300 transition-colors"
            title="Super Like"
            aria-label="Super like this profile"
          >
            <StarIcon className="w-5 h-5 sm:w-6 sm:h-6" />
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onLike}
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-green-400 to-green-500 shadow-lg flex items-center justify-center text-white"
            title="Like"
            aria-label="Like this profile"
          >
            <HeartIcon filled className="w-6 h-6 sm:w-8 sm:h-8" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

// Match Card Component
const MatchCard: React.FC<{ match: Match; onViewProfile: () => void; onChat: () => void }> = ({ 
  match, 
  onViewProfile,
  onChat 
}) => {
  const { profile, compatibility, is_mutual, they_super_liked } = match;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-md overflow-hidden"
    >
      <div className="flex">
        {/* Profile Image */}
        <div className="relative w-28 h-32 bg-gradient-to-br from-purple-400 to-pink-400">
          {profile.profile_photo_url ? (
            <img 
              src={profile.profile_photo_url} 
              alt={profile.display_name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <UserIcon className="w-12 h-12 text-white/50" />
            </div>
          )}
          {they_super_liked && (
            <div className="absolute top-2 left-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
              <StarIcon filled className="w-4 h-4 text-white" />
            </div>
          )}
        </div>
        
        {/* Details */}
        <div className="flex-1 p-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-800">{profile.display_name}</h3>
                {profile.is_verified && <VerifiedBadge className="w-4 h-4 text-blue-500" />}
              </div>
              <p className="text-sm text-gray-500">{profile.age} • {profile.occupation}</p>
            </div>
            <CompatibilityRing score={compatibility.overall} size="sm" showLabel={false} />
          </div>
          
          {/* Status Badge */}
          <div className="mt-2">
            {is_mutual ? (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                ✨ It's a Match!
              </span>
            ) : match.my_action === 'liked' ? (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">
                💛 Interest Sent
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                👀 They Like You!
              </span>
            )}
          </div>
          
          {/* Action Buttons */}
          <div className="flex gap-2 mt-3">
            <button
              onClick={onViewProfile}
              className="flex-1 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
            >
              View Profile
            </button>
            {is_mutual && match.chat_enabled && (
              <button
                onClick={onChat}
                className="flex items-center justify-center gap-1 px-3 py-1.5 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors"
              >
                <ChatIcon className="w-4 h-4" />
                Chat
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// Empty State Component
const EmptyState: React.FC<{ type: 'discover' | 'matches' }> = ({ type }) => (
  <div className="flex flex-col items-center justify-center h-96 text-center px-8">
    {type === 'discover' ? (
      <>
        <div className="w-24 h-24 bg-purple-100 rounded-full flex items-center justify-center mb-6">
          <UserIcon className="w-12 h-12 text-purple-500" />
        </div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">No More Profiles</h3>
        <p className="text-gray-500 mb-6">
          You've seen all available profiles. Check back later or adjust your preferences!
        </p>
        <Link
          to="/accommodation/rentmate/profile"
          className="px-6 py-2 bg-purple-600 text-white rounded-xl font-medium hover:bg-purple-700 transition-colors"
        >
          Update Preferences
        </Link>
      </>
    ) : (
      <>
        <div className="w-24 h-24 bg-pink-100 rounded-full flex items-center justify-center mb-6">
          <HeartIcon className="w-12 h-12 text-pink-500" />
        </div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">No Matches Yet</h3>
        <p className="text-gray-500 mb-6">
          Start swiping to find your perfect roommate match!
        </p>
        <button
          className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-medium hover:opacity-90 transition-opacity"
        >
          Start Discovering
        </button>
      </>
    )}
  </div>
);

// Main RentMate Page Component
const RentMatePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('discover');
  const [potentialMatches, setPotentialMatches] = useState<PotentialMatch[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [hasProfile, setHasProfile] = useState(false);
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [newMatch, setNewMatch] = useState<Match | null>(null);

  // Mock data for development
  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setPotentialMatches([
        {
          profile: {
            id: '1',
            display_name: 'Priya S.',
            age: 23,
            gender: 'female',
            occupation: 'student',
            institution_or_company: 'IIT Delhi',
            preferred_cities: ['Delhi', 'Noida'],
            budget_min: 8000,
            budget_max: 15000,
            stay_duration: 'long_term',
            sleep_schedule: 'night_owl',
            cleanliness_level: 4,
            noise_tolerance: 3,
            food_preference: 'vegetarian',
            smoking: 'never',
            drinking: 'socially',
            has_pets: false,
            pet_friendly: true,
            personality_type: 'ambivert',
            social_level: 3,
            bio: 'CS student who loves coding, chai, and late-night study sessions. Looking for a chill roommate who understands the grind! 💻☕',
            interests: ['Coding', 'Reading', 'Music', 'Travel'],
            profile_photo_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400',
            is_verified: true,
            trust_score: 85
          },
          compatibility: {
            overall: 87,
            lifestyle: 85,
            habits: 90,
            social: 88,
            preferences: 85,
            details: {}
          }
        },
        {
          profile: {
            id: '2',
            display_name: 'Rahul M.',
            age: 25,
            gender: 'male',
            occupation: 'working_professional',
            institution_or_company: 'Google India',
            preferred_cities: ['Bangalore', 'Hyderabad'],
            budget_min: 15000,
            budget_max: 25000,
            stay_duration: 'long_term',
            sleep_schedule: 'early_bird',
            cleanliness_level: 5,
            noise_tolerance: 2,
            food_preference: 'non_vegetarian',
            smoking: 'never',
            drinking: 'socially',
            has_pets: false,
            pet_friendly: false,
            personality_type: 'introvert',
            social_level: 2,
            bio: 'Software engineer who values peace and quiet. Early riser, gym enthusiast, and weekend chef. Looking for a responsible roommate.',
            interests: ['Fitness', 'Cooking', 'Gaming', 'Movies'],
            profile_photo_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
            is_verified: true,
            trust_score: 92
          },
          compatibility: {
            overall: 72,
            lifestyle: 65,
            habits: 80,
            social: 70,
            preferences: 75,
            details: {}
          }
        },
        {
          profile: {
            id: '3',
            display_name: 'Ananya K.',
            age: 22,
            gender: 'female',
            occupation: 'student',
            institution_or_company: 'Delhi University',
            preferred_cities: ['Delhi'],
            budget_min: 6000,
            budget_max: 12000,
            stay_duration: 'flexible',
            sleep_schedule: 'flexible',
            cleanliness_level: 3,
            noise_tolerance: 4,
            food_preference: 'no_preference',
            smoking: 'never',
            drinking: 'never',
            has_pets: true,
            pet_friendly: true,
            personality_type: 'extrovert',
            social_level: 5,
            bio: 'Life of the party! 🎉 Love hosting friends, spontaneous plans, and good vibes. Have a cute cat named Whiskers. Looking for someone fun!',
            interests: ['Dancing', 'Music', 'Photography', 'Pets'],
            profile_photo_url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400',
            is_verified: false,
            trust_score: 70
          },
          compatibility: {
            overall: 65,
            lifestyle: 60,
            habits: 70,
            social: 55,
            preferences: 80,
            details: {}
          }
        }
      ]);
      
      setMatches([
        {
          match_id: 'm1',
          status: 'mutual',
          is_mutual: true,
          mutual_date: '2026-01-02',
          compatibility: {
            overall: 92,
            lifestyle: 90,
            habits: 95,
            social: 90,
            preferences: 93,
            details: {}
          },
          my_action: 'liked',
          their_action: 'liked',
          chat_enabled: true,
          contact_shared: false,
          is_super_like: false,
          they_super_liked: false,
          profile: {
            id: 'm1p',
            display_name: 'Sneha P.',
            age: 24,
            gender: 'female',
            occupation: 'working_professional',
            institution_or_company: 'Infosys',
            preferred_cities: ['Pune'],
            budget_min: 10000,
            budget_max: 18000,
            stay_duration: 'long_term',
            sleep_schedule: 'night_owl',
            cleanliness_level: 4,
            noise_tolerance: 3,
            food_preference: 'vegetarian',
            smoking: 'never',
            drinking: 'socially',
            has_pets: false,
            pet_friendly: true,
            personality_type: 'ambivert',
            social_level: 3,
            interests: ['Yoga', 'Reading', 'Cooking'],
            profile_photo_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400',
            is_verified: true,
            trust_score: 88
          }
        }
      ]);
      
      setHasProfile(true);
      setLoading(false);
    }, 1000);
  }, []);

  const handleLike = useCallback(() => {
    if (currentIndex < potentialMatches.length) {
      // Simulate checking for mutual match
      const isMatch = Math.random() > 0.7;
      if (isMatch) {
        const match: Match = {
          match_id: `new-${Date.now()}`,
          status: 'mutual',
          is_mutual: true,
          mutual_date: new Date().toISOString(),
          compatibility: potentialMatches[currentIndex].compatibility,
          my_action: 'liked',
          their_action: 'liked',
          chat_enabled: true,
          contact_shared: false,
          is_super_like: false,
          they_super_liked: false,
          profile: potentialMatches[currentIndex].profile
        };
        setNewMatch(match);
        setShowMatchModal(true);
        setMatches(prev => [match, ...prev]);
      }
      setCurrentIndex(prev => prev + 1);
    }
  }, [currentIndex, potentialMatches]);

  const handlePass = useCallback(() => {
    setCurrentIndex(prev => prev + 1);
  }, []);

  const handleSuperLike = useCallback(() => {
    // Similar to like but with super like flag
    handleLike();
  }, [handleLike]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full mx-auto mb-4"
          />
          <p className="text-gray-600">Finding your perfect roommate...</p>
        </div>
      </div>
    );
  }

  if (!hasProfile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-xl p-8 max-w-md text-center">
          <div className="w-24 h-24 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center mx-auto mb-6">
            <UserIcon className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">Create Your RentMate Profile</h2>
          <p className="text-gray-600 mb-6">
            Tell us about yourself and your preferences to find the perfect roommate match!
          </p>
          <Link
            to="/accommodation/rentmate/profile/create"
            className="inline-block w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:opacity-90 transition-opacity"
          >
            Get Started
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-32 sm:pt-36">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-lg mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <Link to="/accommodation" className="text-gray-600 hover:text-gray-800">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </Link>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              RentMate
            </h1>
            <Link to="/accommodation/rentmate/settings" className="text-gray-600 hover:text-gray-800">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-lg mx-auto px-4 pb-28">
        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'discover' && (
            <motion.div
              key="discover"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative h-[calc(100vh-320px)] min-h-[450px] max-h-[650px] mt-4"
            >
              {currentIndex < potentialMatches.length ? (
                <>
                  {potentialMatches.slice(currentIndex, currentIndex + 2).map((match, index) => (
                    <ProfileCard
                      key={match.profile.id}
                      match={match}
                      onLike={handleLike}
                      onPass={handlePass}
                      onSuperLike={handleSuperLike}
                      isTop={index === 0}
                    />
                  ))}
                </>
              ) : (
                <EmptyState type="discover" />
              )}
            </motion.div>
          )}

          {activeTab === 'matches' && (
            <motion.div
              key="matches"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-4 space-y-4"
            >
              <h2 className="text-lg font-semibold text-gray-800">Your Matches</h2>
              {matches.length > 0 ? (
                matches.map(match => (
                  <MatchCard
                    key={match.match_id}
                    match={match}
                    onViewProfile={() => {}}
                    onChat={() => {}}
                  />
                ))
              ) : (
                <EmptyState type="matches" />
              )}
            </motion.div>
          )}

          {activeTab === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-4"
            >
              <div className="bg-white rounded-2xl shadow-md p-6">
                <div className="text-center mb-6">
                  <div className="w-24 h-24 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <UserIcon className="w-12 h-12 text-white" />
                  </div>
                  <h2 className="text-xl font-semibold text-gray-800">Your Profile</h2>
                  <p className="text-gray-500">Manage your RentMate profile</p>
                </div>
                
                <div className="space-y-3">
                  <Link
                    to="/accommodation/rentmate/profile/edit"
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    <span className="font-medium text-gray-700">Edit Profile</span>
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                  
                  <Link
                    to="/accommodation/rentmate/profile/preferences"
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    <span className="font-medium text-gray-700">Matching Preferences</span>
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                  
                  <Link
                    to="/accommodation/rentmate/profile/privacy"
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    <span className="font-medium text-gray-700">Privacy Settings</span>
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                  
                  <button className="w-full flex items-center justify-between p-4 bg-red-50 rounded-xl hover:bg-red-100 transition-colors text-red-600">
                    <span className="font-medium">Pause Profile</span>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg z-40">
        <div className="max-w-lg mx-auto flex">
          <button
            onClick={() => setActiveTab('discover')}
            className={`flex-1 py-4 flex flex-col items-center gap-1 transition-colors ${
              activeTab === 'discover' ? 'text-purple-600' : 'text-gray-400'
            }`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <span className="text-xs font-medium">Discover</span>
          </button>
          
          <button
            onClick={() => setActiveTab('matches')}
            className={`flex-1 py-4 flex flex-col items-center gap-1 transition-colors relative ${
              activeTab === 'matches' ? 'text-purple-600' : 'text-gray-400'
            }`}
          >
            <HeartIcon className="w-6 h-6" />
            <span className="text-xs font-medium">Matches</span>
            {matches.filter(m => m.is_mutual).length > 0 && (
              <span className="absolute top-2 right-8 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                {matches.filter(m => m.is_mutual).length}
              </span>
            )}
          </button>
          
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex-1 py-4 flex flex-col items-center gap-1 transition-colors ${
              activeTab === 'profile' ? 'text-purple-600' : 'text-gray-400'
            }`}
          >
            <UserIcon className="w-6 h-6" />
            <span className="text-xs font-medium">Profile</span>
          </button>
        </div>
      </nav>

      {/* Match Modal */}
      <AnimatePresence>
        {showMatchModal && newMatch && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
            onClick={() => setShowMatchModal(false)}
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="bg-white rounded-3xl p-8 max-w-sm w-full text-center"
              onClick={e => e.stopPropagation()}
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="text-6xl mb-4"
              >
                🎉
              </motion.div>
              
              <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                It's a Match!
              </h2>
              
              <p className="text-gray-600 mb-6">
                You and {newMatch.profile.display_name} have liked each other!
              </p>
              
              <div className="flex justify-center mb-6">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-white shadow-lg">
                    {newMatch.profile.profile_photo_url ? (
                      <img 
                        src={newMatch.profile.profile_photo_url} 
                        alt={newMatch.profile.display_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center">
                        <UserIcon className="w-8 h-8 text-white" />
                      </div>
                    )}
                  </div>
                  <CompatibilityRing score={newMatch.compatibility.overall} size="sm" showLabel={false} />
                </div>
              </div>
              
              <div className="space-y-3">
                <button
                  onClick={() => {
                    setShowMatchModal(false);
                    setActiveTab('matches');
                  }}
                  className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:opacity-90 transition-opacity"
                >
                  Start Chatting
                </button>
                <button
                  onClick={() => setShowMatchModal(false)}
                  className="w-full py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
                >
                  Keep Swiping
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RentMatePage;
