import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal, X, Users, ChevronDown, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import RentMateNav from '../../components/rentmate/RentMateNav';
import ProfileCard from '../../components/rentmate/ProfileCard';
import RentMateGate from '../../components/rentmate/RentMateGate';
import { discoverApi } from '../../services/rentmateApi';
import { useRoommateProfile } from '../../hooks/useRoommateProfile';
import type { DiscoverProfile, ConnectionRelationship } from '../../types/rentmate';

// ============================================
// DiscoverPage — Browsable directory
// /rentmate/discover
// ============================================

const LIFESTYLE_OPTIONS = [
  { value: 'early_bird', label: '🌅 Early Bird', filterKey: 'sleep_schedule' },
  { value: 'night_owl', label: '🌙 Night Owl', filterKey: 'sleep_schedule' },
  { value: 'vegetarian', label: '🥬 Vegetarian', filterKey: 'food_preference' },
  { value: 'never', label: '🚭 Non-Smoker', filterKey: 'smoking' },
  { value: 'never', label: '🍷 Non-Drinker', filterKey: 'drinking' },
  { value: 'true', label: '🐾 Pet Friendly', filterKey: 'pet_friendly' },
  { value: 'introvert', label: '📚 Introvert', filterKey: 'personality_type' },
  { value: 'extrovert', label: '🎉 Extrovert', filterKey: 'personality_type' },
];

interface ActiveFilters {
  city?: string;
  university?: string;
  budget_min?: string;
  budget_max?: string;
  sleep_schedule?: string;
  food_preference?: string;
  smoking?: string;
  drinking?: string;
  pet_friendly?: string;
  personality_type?: string;
}

const DiscoverPage: React.FC = () => {
  const navigate = useNavigate();
  const { hasProfile } = useRoommateProfile();
  const [gateOpen, setGateOpen] = useState(false);
  const [gateAction, setGateAction] = useState('perform this action');

  const [profiles, setProfiles] = useState<DiscoverProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [activeFilters, setActiveFilters] = useState<ActiveFilters>({});
  // Draft filters (inside panel, not applied yet)
  const [draftFilters, setDraftFilters] = useState<ActiveFilters>({});
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  // Called by ProfileCard when user clicks Connect without a profile
  const handleGatedAction = (action: string) => {
    setGateAction(action);
    setGateOpen(true);
  };

  // Build query params from search + active filters
  const buildParams = useCallback(
    (pageNum: number, overrideSearch?: string): Record<string, string> => {
      const params: Record<string, string> = { page: String(pageNum), limit: '20' };
      const q = overrideSearch !== undefined ? overrideSearch : search;
      if (q.trim()) params.search = q.trim();
      Object.entries(activeFilters).forEach(([k, v]) => {
        if (v) params[k] = v;
      });
      return params;
    },
    [search, activeFilters]
  );

  const fetchProfiles = useCallback(
    async (pageNum: number, isNewSearch = false, overrideSearch?: string) => {
      setIsLoading(true);
      try {
        const params = buildParams(pageNum, overrideSearch);
        const result = await discoverApi.getProfiles(params);
        if (result.success && result.data) {
          const data = result.data as {
            profiles: DiscoverProfile[];
            total: number;
            page: number;
            totalPages: number;
          };
          if (isNewSearch) {
            setProfiles(data.profiles);
          } else {
            setProfiles((prev) => [...prev, ...data.profiles]);
          }
          setHasMore(pageNum < data.totalPages);
        }
      } catch (error) {
        console.error('Failed to fetch profiles:', error);
      }
      setIsLoading(false);
    },
    [buildParams]
  );

  // Initial load + filter change
  useEffect(() => {
    setPage(1);
    fetchProfiles(1, true);
  }, [activeFilters]); // eslint-disable-line react-hooks/exhaustive-deps

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setPage(1);
      fetchProfiles(1, true, search);
    }, 350);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  // Infinite scroll
  useEffect(() => {
    if (!loadMoreRef.current) return;
    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading) {
          const nextPage = page + 1;
          setPage(nextPage);
          fetchProfiles(nextPage);
        }
      },
      { threshold: 0.1 }
    );
    observerRef.current.observe(loadMoreRef.current);
    return () => { observerRef.current?.disconnect(); };
  }, [hasMore, isLoading, page, fetchProfiles]);

  const applyFilters = () => {
    setActiveFilters(draftFilters);
    setShowFilters(false);
  };

  const clearAllFilters = () => {
    setDraftFilters({});
    setActiveFilters({});
    setShowFilters(false);
  };

  const removeFilter = (key: keyof ActiveFilters) => {
    setActiveFilters((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setDraftFilters((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleStatusChange = (userId: string, newStatus: ConnectionRelationship) => {
    setProfiles((prev) =>
      prev.map((p) =>
        p.user_id === userId ? { ...p, connection_status: newStatus } : p
      )
    );
  };

  const activeFilterCount = Object.values(activeFilters).filter(Boolean).length;

  const filterChipLabel = (key: keyof ActiveFilters, value: string): string => {
    const labels: Record<string, string> = {
      city: `City: ${value}`,
      university: `Uni: ${value}`,
      budget_min: `Min: ₹${Number(value).toLocaleString('en-IN')}`,
      budget_max: `Max: ₹${Number(value).toLocaleString('en-IN')}`,
      sleep_schedule: value === 'early_bird' ? '🌅 Early Bird' : '🌙 Night Owl',
      food_preference: `🥬 ${value}`,
      smoking: 'Non-Smoker 🚭',
      drinking: 'Non-Drinker 🍷',
      pet_friendly: '🐾 Pet Friendly',
      personality_type: value === 'introvert' ? '📚 Introvert' : '🎉 Extrovert',
    };
    return labels[key] || `${key}: ${value}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* RentMate Sub-Navigation */}
      <RentMateNav />

      {/* Gate modal */}
      <RentMateGate isOpen={gateOpen} onClose={() => setGateOpen(false)} action={gateAction} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
            Discover Roommates
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Browse profiles and connect with your perfect roommate.
          </p>
        </div>

        {/* No-profile banner — shown to logged-in users without RentMate account */}
        {hasProfile === false && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 p-4 mb-5 bg-indigo-50 dark:bg-indigo-900/20 border dark:border-gray-700 border-indigo-200 dark:border-indigo-800 rounded-2xl"
          >
            <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center flex-shrink-0">
              <Lock size={16} className="text-indigo-600 dark:text-indigo-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-indigo-800 dark:text-indigo-200">You’re browsing as a guest</p>
              <p className="text-xs text-indigo-600 dark:text-indigo-400">Create a RentMate profile to connect with roommates and view full profiles.</p>
            </div>
            <button
              onClick={() => navigate('/rentmate/onboarding')}
              className="flex-shrink-0 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition-colors"
            >
              Create Profile
            </button>
          </motion.div>
        )}

        {/* Search + Filters Row */}
        <div className="flex gap-3 mb-4">
          <div className="flex-1 relative">
            <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, city, or university..."
              className="w-full pl-10 pr-10 py-2.5 bg-white dark:bg-gray-800 border dark:border-gray-700 border-slate-200 dark:border-gray-700 rounded-xl text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 dark:text-slate-400 dark:hover:text-slate-200"
              >
                <X size={15} />
              </button>
            )}
          </div>
          <button
            onClick={() => { setDraftFilters(activeFilters); setShowFilters(!showFilters); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border dark:border-gray-700 text-sm font-medium transition-all ${
              showFilters || activeFilterCount > 0
                ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300'
                : 'bg-white dark:bg-gray-800 border-slate-200 dark:border-gray-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900/30 dark:bg-slate-900/30 dark:hover:bg-gray-700'
            }`}
          >
            <SlidersHorizontal size={16} />
            Filters
            {activeFilterCount > 0 && (
              <span className="w-5 h-5 bg-indigo-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
            <ChevronDown size={14} className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Active filter chips */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {(Object.entries(activeFilters) as [keyof ActiveFilters, string][])
              .filter(([, v]) => v)
              .map(([key, value]) => (
                <span
                  key={key}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-xs font-medium"
                >
                  {filterChipLabel(key, value)}
                  <button onClick={() => removeFilter(key)} className="hover:text-indigo-900 dark:hover:text-indigo-300 dark:text-indigo-200 dark:hover:text-white">
                    <X size={12} />
                  </button>
                </span>
              ))}
            <button
              onClick={clearAllFilters}
              className="text-xs text-rose-500 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 dark:text-rose-300 font-medium px-2"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Filter Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mb-6"
            >
              <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 border-slate-200 dark:border-gray-700 rounded-2xl p-5 shadow-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {/* City */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">
                      City
                    </label>
                    <input
                      type="text"
                      value={draftFilters.city || ''}
                      onChange={(e) => setDraftFilters((prev) => ({ ...prev, city: e.target.value || undefined }))}
                      placeholder="e.g. Delhi, Chennai"
                      className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-gray-700 border dark:border-gray-700 border-slate-200 dark:border-gray-600 rounded-lg text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:ring-2 focus:ring-indigo-400 focus:border-transparent outline-none"
                    />
                  </div>

                  {/* University */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">
                      University / Company
                    </label>
                    <input
                      type="text"
                      value={draftFilters.university || ''}
                      onChange={(e) => setDraftFilters((prev) => ({ ...prev, university: e.target.value || undefined }))}
                      placeholder="e.g. IIT, LPU"
                      className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-gray-700 border dark:border-gray-700 border-slate-200 dark:border-gray-600 rounded-lg text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:ring-2 focus:ring-indigo-400 focus:border-transparent outline-none"
                    />
                  </div>

                  {/* Budget Min */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">
                      Budget Min (₹/mo)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={draftFilters.budget_min || ''}
                      onChange={(e) => setDraftFilters((prev) => ({ ...prev, budget_min: e.target.value || undefined }))}
                      placeholder="e.g. 3000"
                      className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-gray-700 border dark:border-gray-700 border-slate-200 dark:border-gray-600 rounded-lg text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:ring-2 focus:ring-indigo-400 focus:border-transparent outline-none"
                    />
                  </div>

                  {/* Budget Max */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">
                      Budget Max (₹/mo)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={draftFilters.budget_max || ''}
                      onChange={(e) => setDraftFilters((prev) => ({ ...prev, budget_max: e.target.value || undefined }))}
                      placeholder="e.g. 10000"
                      className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-gray-700 border dark:border-gray-700 border-slate-200 dark:border-gray-600 rounded-lg text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:ring-2 focus:ring-indigo-400 focus:border-transparent outline-none"
                    />
                  </div>
                </div>

                {/* Lifestyle tags */}
                <div className="mt-5">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-3 uppercase tracking-wide">
                    Lifestyle
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {LIFESTYLE_OPTIONS.map((opt, idx) => {
                      const isActive = draftFilters[opt.filterKey as keyof ActiveFilters] === opt.value;
                      return (
                        <button
                          key={`${opt.filterKey}-${opt.value}-${idx}`}
                          type="button"
                          onClick={() =>
                            setDraftFilters((prev) => ({
                              ...prev,
                              [opt.filterKey]: isActive ? undefined : opt.value,
                            }))
                          }
                          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border dark:border-gray-700 ${
                            isActive
                              ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-500/30'
                              : 'bg-slate-50 dark:bg-gray-700 border-slate-200 dark:border-gray-600 text-slate-600 dark:text-slate-300 hover:border-indigo-300 dark:border-indigo-700 dark:hover:border-indigo-600'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Panel actions */}
                <div className="flex justify-end gap-3 mt-5 pt-4 border-t dark:border-gray-700 border-slate-100 dark:border-gray-700">
                  <button
                    onClick={clearAllFilters}
                    className="px-4 py-2 text-sm text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-300 dark:text-slate-200 dark:hover:text-white transition-colors"
                  >
                    Clear All
                  </button>
                  <button
                    onClick={applyFilters}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-colors shadow-sm"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Profile Grid */}
        {profiles.length === 0 && !isLoading ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users size={32} className="text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-2">
              No profiles found
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              Try adjusting your search or filters to find roommates.
            </p>
            {(search || activeFilterCount > 0) && (
              <button
                onClick={() => { setSearch(''); clearAllFilters(); }}
                className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors"
              >
                Reset Search
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {profiles.map((profile) => (
              <ProfileCard
                key={profile.id || profile.user_id}
                profile={profile}
                showCompatibility={true}
                showConnectionButton={true}
                onStatusChange={handleStatusChange}
                onGatedAction={hasProfile === false ? handleGatedAction : undefined}
              />
            ))}
          </div>
        )}

        {/* Loading spinner */}
        {isLoading && (
          <div className="flex justify-center py-10">
            <div className="w-8 h-8 border-4 border-indigo-200 dark:border-indigo-800 border-t dark:border-gray-700-indigo-600 rounded-full animate-spin" />
          </div>
        )}

        {/* Infinite scroll sentinel */}
        <div ref={loadMoreRef} className="h-4" />
      </div>
    </motion.div>
  );
};

export default DiscoverPage;
