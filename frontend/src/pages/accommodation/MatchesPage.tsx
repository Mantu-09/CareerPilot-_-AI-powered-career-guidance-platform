import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart, MessageSquare, UserPlus, Clock, Star, Sparkles,
  SlidersHorizontal, ChevronDown, RotateCw, Compass,
  CheckCheck, Hourglass, BadgeCheck, X,
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import RentMateNav from '../../components/rentmate/RentMateNav';
import { matchesApi, connectionApi, chatApi } from '../../services/rentmateApi';
import { useAuth } from '../../context/AuthContext';

// ============================================
// MatchesPage — /rentmate/matches
// Smart refresh: random seed shuffle, new-matches nudge, cooldown, stagger animations
// ============================================

// ─── Types ────────────────────────────────────────────────────────────────────

type SortMode = 'score' | 'newest' | 'random';

interface MyMatch {
  match_id: string;
  matched_at: string;
  compatibility_score: number;
  compatibility: {
    overall: number;
    lifestyle: number;
    habits: number;
    social: number;
    preferences: number;
    details: Record<string, number>;
  };
  shared_traits: string[];
  is_super_like: boolean;
  they_super_liked: boolean;
  chat_enabled: boolean;
  profile: {
    id: string;
    user_id: string;
    display_name: string;
    age?: number;
    gender?: string;
    occupation?: string;
    preferred_city?: string;
    preferred_cities?: string[];
    budget_min?: number;
    budget_max?: number;
    bio?: string;
    interests?: string[];
    profile_photo_url?: string;
    is_verified?: boolean;
    sleep_schedule?: string;
    personality_type?: string;
  } | null;
  connection_status: string;
  connection_request_id?: string | null;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Format a matched_at ISO string into a human-readable relative date */
const timeAgo = (date: string): string => {
  const d = new Date(date);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

/** Format a Date object into a relative "just now / X min ago" label */
const timeAgoFromDate = (date: Date): string => {
  const diffMs = Date.now() - date.getTime();
  const secs = Math.floor(diffMs / 1000);
  if (secs < 60) return 'just now';
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins} min${mins !== 1 ? 's' : ''} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr${hrs !== 1 ? 's' : ''} ago`;
  if (hrs < 48) return 'Yesterday';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

/** Client-side sort — used after refresh to re-order without a new API call */
const applySortClient = (arr: MyMatch[], sort: SortMode): MyMatch[] => {
  const copy = [...arr];
  if (sort === 'score')
    return copy.sort((a, b) => b.compatibility_score - a.compatibility_score);
  if (sort === 'newest')
    return copy.sort(
      (a, b) => new Date(b.matched_at).getTime() - new Date(a.matched_at).getTime()
    );
  return copy; // 'random' = preserve API order
};

// ─── Framer Motion card variants (stagger) ────────────────────────────────────

const cardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { delay: i * 0.05, duration: 0.3, ease: 'easeOut' as const },
  }),
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.15 } },
};

// ─── New Matches Banner ───────────────────────────────────────────────────────

const NewMatchesBanner: React.FC<{
  count: number;
  onRefresh: () => void;
  onDismiss: () => void;
}> = ({ count, onRefresh, onDismiss }) => (
  <motion.div
    initial={{ opacity: 0, y: -10, scale: 0.98 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, y: -10, scale: 0.98 }}
    transition={{ duration: 0.22 }}
    className="relative flex items-center gap-3 px-4 py-3 mb-4
      bg-gradient-to-r from-indigo-600/90 to-purple-700/90 backdrop-blur-sm
      border dark:border-gray-700 border-indigo-400/30 rounded-2xl shadow-lg shadow-indigo-900/30"
  >
    {/* Pulsing dot */}
    <div className="shrink-0 relative w-3 h-3">
      <div className="absolute inset-0 rounded-full bg-emerald-400" />
      <div className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-70" />
    </div>

    <div className="flex-1 min-w-0">
      <p className="text-white text-sm font-semibold leading-tight">
        ✨ {count} new match{count !== 1 ? 'es' : ''} available
      </p>
      <p className="text-indigo-200 text-xs mt-0.5">
        New compatible roommates found — refresh to see them
      </p>
    </div>

    <div className="flex items-center gap-2 shrink-0">
      <button
        onClick={onRefresh}
        className="px-3 py-1.5 bg-white dark:bg-gray-800 text-indigo-700 dark:text-indigo-300 text-xs font-bold
          rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 transition-colors shadow-sm"
      >
        Refresh Now
      </button>
      <button
        onClick={onDismiss}
        className="p-1.5 text-white/60 hover:text-white transition-colors rounded-lg
          hover:bg-white dark:bg-gray-800/10"
        title="Dismiss"
      >
        <X size={13} />
      </button>
    </div>
  </motion.div>
);

// ─── Compatibility Arc ────────────────────────────────────────────────────────

const CompatibilityArc: React.FC<{ score: number; size?: number }> = ({
  score, size = 72,
}) => {
  const radius = (size - 10) / 2;
  const circumference = 2 * Math.PI * radius;
  const arcLen = circumference * 0.75;
  const filled = arcLen * (score / 100);
  const gap = arcLen - filled;
  const color =
    score >= 80 ? '#10b981' :
    score >= 65 ? '#6366f1' :
    score >= 50 ? '#f59e0b' :
    '#f43f5e';

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rotate-[135deg]">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none"
          stroke="rgba(255,255,255,0.08)" strokeWidth={6}
          strokeDasharray={`${arcLen} ${circumference - arcLen}`} strokeLinecap="round" />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none"
          stroke={color} strokeWidth={6}
          strokeDasharray={`${filled} ${gap + (circumference - arcLen)}`}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 4px ${color}88)` }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ paddingBottom: 4 }}>
        <span className="text-base font-bold text-white leading-none">{score}%</span>
        <span className="text-[9px] text-slate-400 leading-none mt-0.5">match</span>
      </div>
    </div>
  );
};

// ─── Score Bar ────────────────────────────────────────────────────────────────

const ScoreBar: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <div className="flex items-center gap-2">
    <span className="text-[11px] text-slate-400 w-16 shrink-0">{label}</span>
    <div className="flex-1 h-1.5 bg-white dark:bg-gray-800/10 rounded-full overflow-hidden">
      <div
        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-700"
        style={{ width: `${value}%` }}
      />
    </div>
    <span className="text-[11px] text-slate-400 w-7 text-right shrink-0">{value}</span>
  </div>
);

// ─── Avatar ───────────────────────────────────────────────────────────────────

const Avatar: React.FC<{
  name: string;
  photoUrl?: string | null;
  size?: string;
}> = ({ name, photoUrl, size = 'w-14 h-14' }) => (
  <div className="relative flex-shrink-0 rounded-full">
    {photoUrl ? (
      <img src={photoUrl} alt={name} className={`${size} rounded-full object-cover`} />
    ) : (
      <div className={`${size} rounded-full bg-gradient-to-br from-indigo-500 to-purple-600
        flex items-center justify-center text-white font-bold text-lg`}>
        {name?.charAt(0)?.toUpperCase() || '?'}
      </div>
    )}
  </div>
);

// ─── CTA Button ──────────────────────────────────────────────────────────────

type CTAState = 'loading' | 'idle';

const CTAButton: React.FC<{
  match: MyMatch;
  onSendRequest: (m: MyMatch) => Promise<void>;
  onMessage: (m: MyMatch) => Promise<void>;
}> = ({ match, onSendRequest, onMessage }) => {
  const [state, setState] = useState<CTAState>('idle');

  const handleSend = async () => { setState('loading'); await onSendRequest(match); setState('idle'); };
  const handleMsg = async () => { setState('loading'); await onMessage(match); setState('idle'); };

  const spinner = (
    <div className="w-4 h-4 border-2 border-white border-t dark:border-gray-700-transparent rounded-full animate-spin" />
  );

  if (match.connection_status === 'connected') {
    return (
      <button onClick={handleMsg} disabled={state === 'loading'}
        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-indigo-600
          hover:bg-indigo-700 text-white text-sm font-medium rounded-xl transition-all
          shadow-md shadow-indigo-500/25 disabled:opacity-50">
        {state === 'loading' ? spinner : <><MessageSquare size={15} /><span>Message</span></>}
      </button>
    );
  }

  if (match.connection_status === 'pending_sent') {
    return (
      <div className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2
        bg-amber-500/15 border dark:border-gray-700 border-amber-500/30 text-amber-400 text-sm font-medium rounded-xl">
        <Hourglass size={13} /><span>Request Sent</span>
      </div>
    );
  }

  if (match.connection_status === 'pending_received') {
    return (
      <button onClick={handleSend} disabled={state === 'loading'}
        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-600
          hover:bg-emerald-700 text-white text-sm font-medium rounded-xl transition-all
          disabled:opacity-50">
        {state === 'loading' ? spinner : <><CheckCheck size={15} /><span>Accept Request</span></>}
      </button>
    );
  }

  return (
    <button onClick={handleSend} disabled={state === 'loading'}
      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2
        bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700
        text-white text-sm font-medium rounded-xl transition-all
        shadow-md shadow-indigo-500/25 disabled:opacity-50">
      {state === 'loading' ? spinner : <><UserPlus size={15} /><span>Send Request</span></>}
    </button>
  );
};

// ─── Match Card ───────────────────────────────────────────────────────────────
// Note: animation wrapper is applied in the parent grid (not here) so AnimatePresence
// can coordinate entry/exit with gridKey changes on refresh.

const MatchCard: React.FC<{
  match: MyMatch;
  onSendRequest: (m: MyMatch) => Promise<void>;
  onMessage: (m: MyMatch) => Promise<void>;
}> = ({ match, onSendRequest, onMessage }) => {
  const [expanded, setExpanded] = useState(false);
  const profile = match.profile;
  if (!profile) return null;

  const score = match.compatibility_score;
  const scoreLabel =
    score >= 85 ? 'Excellent' :
    score >= 70 ? 'Great' :
    score >= 55 ? 'Good' :
    'Fair';

  const occupationLabel = profile.occupation?.replace(/_/g, ' ') || '';

  return (
    <div className="relative bg-gradient-to-br from-[#1e2d3d] to-[#1a2332]
      border dark:border-gray-700 border-white/10 rounded-2xl overflow-hidden
      hover:border-indigo-500/40 transition-all duration-300
      hover:shadow-xl hover:shadow-indigo-900/20">

      {match.they_super_liked && (
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1 px-2 py-0.5
          bg-amber-500/90 text-black text-[10px] font-bold rounded-full shadow-md">
          <Star size={9} fill="currentColor" />
          Super Liked You!
        </div>
      )}

      <div className="p-4">
        <div className="flex gap-3">
          {/* Avatar + Arc */}
          <div className="relative flex-shrink-0">
            <Avatar name={profile.display_name} photoUrl={profile.profile_photo_url} size="w-14 h-14" />
            <div className="absolute -bottom-2 -right-2 scale-75 origin-bottom-right">
              <CompatibilityArc score={score} size={52} />
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-1">
              <div className="min-w-0">
                <Link
                  to={`/rentmate/profile/${profile.user_id}`}
                  className="font-semibold text-white text-[15px] hover:text-indigo-300
                    transition-colors truncate block"
                >
                  {profile.display_name}
                  {profile.is_verified && (
                    <BadgeCheck size={14} className="inline ml-1 text-indigo-400" />
                  )}
                </Link>
                {profile.age && (
                  <p className="text-xs text-slate-400">
                    {profile.age}y · {occupationLabel || 'Rentmate'}
                  </p>
                )}
              </div>

              <div className={`shrink-0 flex items-center gap-1 px-2 py-0.5 rounded-full
                text-[11px] font-bold ${
                  score >= 80 ? 'bg-emerald-500/20 text-emerald-400' :
                  score >= 65 ? 'bg-indigo-500/20 text-indigo-400' :
                  'bg-amber-500/20 text-amber-400'
                }`}>
                <Sparkles size={9} />
                {scoreLabel}
              </div>
            </div>

            <div className="flex items-center gap-3 mt-1.5 flex-wrap">
              {profile.preferred_city && (
                <span className="text-[11px] text-slate-400 truncate">📍 {profile.preferred_city}</span>
              )}
              {profile.budget_min && profile.budget_max && (
                <span className="text-[11px] text-slate-400">
                  ₹{(profile.budget_min / 1000).toFixed(0)}k–{(profile.budget_max / 1000).toFixed(0)}k/mo
                </span>
              )}
              <span className="text-[11px] text-slate-500 flex items-center gap-1">
                <Clock size={9} />
                {timeAgo(match.matched_at)}
              </span>
            </div>
          </div>
        </div>

        {/* Shared trait pills */}
        {match.shared_traits.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {match.shared_traits.map(trait => (
              <span key={trait}
                className="px-2 py-0.5 bg-indigo-500/15 border dark:border-gray-700 border-indigo-500/25
                  text-indigo-300 text-[10px] font-medium rounded-full">
                ✦ {trait}
              </span>
            ))}
          </div>
        )}

        {/* Score breakdown toggle */}
        <button
          onClick={() => setExpanded(v => !v)}
          className="flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-300
            transition-colors mt-3 w-full"
        >
          <SlidersHorizontal size={11} />
          <span>Score breakdown</span>
          <ChevronDown size={11}
            className={`ml-auto transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} />
        </button>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-3 space-y-1.5 border-t dark:border-gray-700 border-white/5 pt-3">
                <ScoreBar label="Lifestyle" value={match.compatibility.lifestyle} />
                <ScoreBar label="Habits" value={match.compatibility.habits} />
                <ScoreBar label="Social" value={match.compatibility.social} />
                <ScoreBar label="Prefs" value={match.compatibility.preferences} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Actions */}
        <div className="flex items-center gap-2 mt-4">
          <CTAButton match={match} onSendRequest={onSendRequest} onMessage={onMessage} />
          <Link to={`/rentmate/profile/${profile.user_id}`}
            className="shrink-0 flex items-center justify-center w-9 h-9
              bg-white dark:bg-gray-800/5 hover:bg-white dark:bg-gray-800/10 border dark:border-gray-700 border-white/10 rounded-xl transition-colors">
            <span className="text-slate-300 text-sm">👤</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

// ─── Story Ring (connected users) ─────────────────────────────────────────────

const StoryRing: React.FC<{ match: MyMatch; onMessage: (m: MyMatch) => void }> = ({
  match, onMessage,
}) => {
  const profile = match.profile;
  if (!profile) return null;
  const score = match.compatibility_score;
  const ringColor =
    score >= 80 ? 'from-emerald-400 to-teal-500' :
    score >= 65 ? 'from-indigo-400 to-purple-500' :
    'from-amber-400 to-orange-500';

  return (
    <button onClick={() => onMessage(match)}
      className="flex-shrink-0 flex flex-col items-center gap-1.5 group">
      <div className={`p-0.5 rounded-full bg-gradient-to-br ${ringColor}`}>
        <div className="p-0.5 bg-[#0f1923] rounded-full">
          <Avatar name={profile.display_name} photoUrl={profile.profile_photo_url} size="w-12 h-12" />
        </div>
      </div>
      <span className="text-[11px] text-slate-400 group-hover:text-white transition-colors
        font-medium truncate max-w-[58px] text-center leading-tight">
        {profile.display_name.split(' ')[0]}
      </span>
      <span className={`text-[9px] font-bold ${
        score >= 80 ? 'text-emerald-400' :
        score >= 65 ? 'text-indigo-400' :
        'text-amber-400'
      }`}>{score}%</span>
    </button>
  );
};

// ─── Empty State ──────────────────────────────────────────────────────────────

const EmptyState: React.FC = () => (
  <div className="flex flex-col items-center justify-center py-24 px-6 text-center">
    <div className="relative mb-6">
      <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-600/20
        flex items-center justify-center border dark:border-gray-700 border-white/10">
        <Sparkles size={36} className="text-indigo-400" strokeWidth={1.5} />
      </div>
      <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-rose-600/80 rounded-full
        flex items-center justify-center shadow-lg">
        <Heart size={14} className="text-white" />
      </div>
    </div>
    <h3 className="text-xl font-bold text-white mb-2">No matches found yet</h3>
    <p className="text-sm text-slate-400 max-w-[320px] leading-relaxed mb-6">
      Complete your profile with your city, budget, and lifestyle preferences —
      we'll automatically find your best potential roommates from everyone on the platform.
    </p>
    <div className="flex flex-col sm:flex-row items-center gap-3">
      <Link to="/rentmate/discover"
        className="flex items-center gap-2 px-5 py-2.5
          bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700
          text-white text-sm font-semibold rounded-xl shadow-lg shadow-indigo-500/25 transition-all">
        <Compass size={16} />
        Discover Roommates
      </Link>
      <Link to="/rentmate/profile/edit"
        className="flex items-center gap-2 px-5 py-2.5
          bg-white dark:bg-gray-800/5 hover:bg-white dark:bg-gray-800/10 border dark:border-gray-700 border-white/10 hover:border-indigo-500/40
          text-slate-300 hover:text-white text-sm font-semibold rounded-xl transition-all">
        <SlidersHorizontal size={16} />
        Complete My Profile
      </Link>
    </div>
    <p className="text-xs text-slate-600 dark:text-slate-400 mt-6 max-w-[280px]">
      Tip: A fully completed profile gets significantly higher compatibility scores
    </p>
  </div>
);

// ─── Main MatchesPage ─────────────────────────────────────────────────────────

const MatchesPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // ── Core data ───────────────────────────────────────────────────────────────
  const [rawMatches, setRawMatches] = useState<MyMatch[]>([]);      // API results
  const [displayMatches, setDisplayMatches] = useState<MyMatch[]>([]); // sorted view
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ── Refresh / sort state ─────────────────────────────────────────────────────
  const [activeSort, setActiveSort] = useState<SortMode>('score');
  const [lastRefreshed, setLastRefreshed] = useState<Date>(() => new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [gridKey, setGridKey] = useState(0); // bump = re-animate all cards

  // ── Nudge state ──────────────────────────────────────────────────────────────
  const [newMatchesAvailable, setNewMatchesAvailable] = useState(0);
  const [showNudge, setShowNudge] = useState(false);

  // ── Tick every 30 s so relative timestamps update ────────────────────────────
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick(v => v + 1), 30_000);
    return () => clearInterval(t);
  }, []);

  // ── Keep a ref to lastRefreshed so visibilitychange handler stays fresh ──────
  const lastRefreshedRef = useRef<Date>(lastRefreshed);
  useEffect(() => { lastRefreshedRef.current = lastRefreshed; }, [lastRefreshed]);

  // ── Cooldown countdown (decrements every 1 s via chained useEffect) ──────────
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown(c => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  // ── Re-sort displayMatches whenever rawMatches or activeSort changes ──────────
  useEffect(() => {
    setDisplayMatches(applySortClient(rawMatches, activeSort));
  }, [rawMatches, activeSort]);

  // ── API: load matches (initial load + explicit sort switch) ──────────────────
  const loadMatches = useCallback(
    async (sort: SortMode = 'score', seed?: number) => {
      if (!isAuthenticated) return;
      setIsLoading(true);
      setError(null);
      try {
        const result = await matchesApi.getMyMatches(sort, seed);
        if (result.success && result.data) {
          const raw = (result.data as { matches: MyMatch[] }).matches || [];
          setRawMatches(raw);
        } else {
          setError(result.message || 'Failed to load matches');
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load matches');
      }
      setIsLoading(false);
    },
    [isAuthenticated]
  );

  // Initial load
  useEffect(() => {
    loadMatches('score');
  }, [loadMatches]);

  // ── Poll for new matches every 5 min ─────────────────────────────────────────
  const checkNewMatches = useCallback(
    async (since: Date) => {
      if (!isAuthenticated) return;
      try {
        const result = await matchesApi.getNewSince(since.toISOString());
        if (result.success && result.data) {
          const { count } = result.data as { count: number; latest_score: number };
          if (count > 0) {
            setNewMatchesAvailable(count);
            setShowNudge(true);
          }
        }
      } catch {
        // silently ignore
      }
    },
    [isAuthenticated]
  );

  useEffect(() => {
    if (!isAuthenticated) return;
    // Poll every 5 minutes; restarts whenever lastRefreshed changes
    const id = setInterval(
      () => checkNewMatches(lastRefreshedRef.current),
      5 * 60_000
    );
    return () => clearInterval(id);
  }, [isAuthenticated, checkNewMatches]);

  // Re-check when user returns to the tab
  useEffect(() => {
    const handler = () => {
      if (document.visibilityState === 'visible') {
        checkNewMatches(lastRefreshedRef.current);
      }
    };
    document.addEventListener('visibilitychange', handler);
    return () => document.removeEventListener('visibilitychange', handler);
  }, [checkNewMatches]);

  // ── Handlers ─────────────────────────────────────────────────────────────────

  const handleRefresh = async () => {
    if (isRefreshing || cooldown > 0) return;
    const newSeed = Math.floor(Math.random() * 999999);
    setIsRefreshing(true);
    setNewMatchesAvailable(0);
    setShowNudge(false);
    try {
      const result = await matchesApi.getMyMatches('random', newSeed);
      if (result.success && result.data) {
        const raw = (result.data as { matches: MyMatch[] }).matches || [];
        setRawMatches(raw);
        setActiveSort('random');      // keeps grid in random order
        setGridKey(k => k + 1);       // triggers AnimatePresence exit → enter
        const now = new Date();
        setLastRefreshed(now);
        lastRefreshedRef.current = now;
        setCooldown(10);              // 10-second anti-abuse cooldown
      }
    } catch {
      // ignore
    }
    setIsRefreshing(false);
  };

  const handleSortChange = (mode: 'score' | 'newest') => {
    // Client-side sort — no new API call needed
    setActiveSort(mode);
  };

  const handleSendRequest = async (match: MyMatch) => {
    if (!match.profile?.user_id) return;
    try {
      const result = await connectionApi.sendRequest(match.profile.user_id);
      if (result.success) {
        setRawMatches(prev =>
          prev.map(m =>
            m.match_id === match.match_id
              ? { ...m, connection_status: 'pending_sent' }
              : m
          )
        );
      }
    } catch {
      // ignore
    }
  };

  const handleMessage = async (match: MyMatch) => {
    if (!match.profile?.user_id) return;
    try {
      const result = await chatApi.createConversation(match.profile.user_id);
      if (result.success && result.data) {
        navigate(`/rentmate/chat/${(result.data as { id: string }).id}`, {
          state: {
            otherUserId: match.profile.user_id,
            otherUserName: match.profile.display_name,
            otherUserPhoto: match.profile.profile_photo_url,
          },
        });
      }
    } catch {
      // ignore
    }
  };

  // ── Derived values ────────────────────────────────────────────────────────────
  const connectedMatches = displayMatches.filter(m => m.connection_status === 'connected');

  const refreshBtnLabel =
    isRefreshing ? 'Refreshing...' :
    cooldown > 0 ? `Refresh in ${cooldown}s` :
    'Refresh';

  const isRefreshDisabled = isRefreshing || cooldown > 0;

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      className="min-h-screen bg-[#0f1923] text-white"
    >
      <RentMateNav />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-16">

        {/* ── Page Header ──────────────────────────────────────────────────── */}
        <div className="flex items-start justify-between mb-6 pt-2 flex-wrap gap-3">
          {/* Left: title */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-br from-rose-500 to-pink-600 rounded-2xl
              flex items-center justify-center shadow-lg shadow-rose-500/30">
              <Heart size={20} className="text-white" fill="white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-white">Your Matches</h1>
                {!isLoading && displayMatches.length > 0 && (
                  <span className="px-2 py-0.5 bg-rose-500/20 border dark:border-gray-700 border-rose-500/30
                    text-rose-400 text-xs font-bold rounded-full">
                    {displayMatches.length}
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-400 mt-0.5">
                Profiles selected for you based on city, budget & lifestyle ·{' '}
                {activeSort === 'score' ? 'by compatibility' :
                 activeSort === 'newest' ? 'by date' : 'randomised'}
              </p>
            </div>
          </div>

          {/* Right: sort + refresh */}
          <div className="flex flex-col items-end gap-1.5">
            <div className="flex items-center gap-2">
              {/* Sort tabs — Best Match / Newest (client-side re-sort) */}
              <div className="flex items-center gap-1 bg-white dark:bg-gray-800/5 border dark:border-gray-700 border-white/10 rounded-xl p-1">
                <button
                  onClick={() => handleSortChange('score')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    activeSort === 'score'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Best Match
                </button>
                <button
                  onClick={() => handleSortChange('newest')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    activeSort === 'newest'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Newest
                </button>
              </div>

              {/* Smart Refresh button */}
              <motion.button
                onClick={handleRefresh}
                disabled={isRefreshDisabled}
                whileTap={!isRefreshDisabled ? { scale: 0.93 } : {}}
                title="Shuffle — see profiles in a new random order"
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium
                  border dark:border-gray-700 transition-all ${
                    isRefreshDisabled
                      ? 'bg-white dark:bg-gray-800/5 border-white/10 text-slate-600 dark:text-slate-400 cursor-not-allowed'
                      : 'bg-white dark:bg-gray-800/5 border-white/10 text-slate-300 hover:bg-white dark:bg-gray-800/10 hover:text-white hover:border-indigo-500/40'
                  }`}
              >
                <motion.span
                  animate={isRefreshing ? { rotate: 360 } : { rotate: 0 }}
                  transition={
                    isRefreshing
                      ? { duration: 0.8, repeat: Infinity, ease: 'linear' }
                      : { duration: 0 }
                  }
                >
                  <RotateCw size={13} />
                </motion.span>
                <span>{refreshBtnLabel}</span>
              </motion.button>
            </div>

            {/* Last refreshed timestamp */}
            <p className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-1">
              <Clock size={9} />
              Last updated: {timeAgoFromDate(lastRefreshed)}
            </p>
          </div>
        </div>

        {/* ── New Matches Nudge Banner ──────────────────────────────────────── */}
        <AnimatePresence>
          {showNudge && (
            <NewMatchesBanner
              count={newMatchesAvailable}
              onRefresh={handleRefresh}
              onDismiss={() => setShowNudge(false)}
            />
          )}
        </AnimatePresence>

        {/* ── Connected story rings ─────────────────────────────────────────── */}
        {!isLoading && connectedMatches.length > 0 && (
          <div className="mb-8">
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-3">
              Connected · Message Now
            </p>
            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
              {connectedMatches.map(m => (
                <StoryRing key={m.match_id} match={m} onMessage={handleMessage} />
              ))}
            </div>
          </div>
        )}

        {/* ── Loading skeleton ──────────────────────────────────────────────── */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-52 rounded-2xl bg-white dark:bg-gray-800/5 animate-pulse"
                style={{ animationDelay: `${i * 80}ms` }} />
            ))}
          </div>
        )}

        {/* ── Error ────────────────────────────────────────────────────────── */}
        {!isLoading && error && (
          <div className="text-center py-16">
            <p className="text-rose-400 text-sm mb-4">{error}</p>
            <button onClick={() => loadMatches('score')}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm
                rounded-xl font-medium transition-colors">
              Try Again
            </button>
          </div>
        )}

        {/* ── Empty state ───────────────────────────────────────────────────── */}
        {!isLoading && !error && displayMatches.length === 0 && <EmptyState />}

        {/* ── Matches ───────────────────────────────────────────────────────── */}
        {!isLoading && !error && displayMatches.length > 0 && (
          <>
            {/* Stats row */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              {[
                {
                  label: 'Total Matches',
                  value: displayMatches.length,
                  color: 'text-rose-400',
                  bg: 'bg-rose-500/10',
                  icon: Heart,
                },
                {
                  label: 'Avg Compatibility',
                  value: `${Math.round(
                    displayMatches.reduce((s, m) => s + m.compatibility_score, 0) /
                    displayMatches.length
                  )}%`,
                  color: 'text-indigo-400',
                  bg: 'bg-indigo-500/10',
                  icon: Sparkles,
                },
                {
                  label: 'Connected',
                  value: connectedMatches.length,
                  color: 'text-emerald-400',
                  bg: 'bg-emerald-500/10',
                  icon: MessageSquare,
                },
              ].map(stat => (
                <div key={stat.label}
                  className={`${stat.bg} border dark:border-gray-700 border-white/5 rounded-2xl p-3 text-center`}>
                  <stat.icon size={16} className={`${stat.color} mx-auto mb-1`} />
                  <div className={`text-xl font-bold ${stat.color}`}>{stat.value}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Cards grid — AnimatePresence + gridKey causes staggered re-animation on refresh */}
            <AnimatePresence mode="wait">
              <motion.div
                key={gridKey}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.1 } }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
              >
                {displayMatches.map((match, i) => (
                  <motion.div
                    key={match.match_id}
                    custom={i}
                    variants={cardVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    layout
                  >
                    <MatchCard
                      match={match}
                      onSendRequest={handleSendRequest}
                      onMessage={handleMessage}
                    />
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          </>
        )}
      </div>
    </motion.div>
  );
};

export default MatchesPage;
