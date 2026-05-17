import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, X, Users } from 'lucide-react';
import ProfileCard from '../../components/rentmate/ProfileCard';
import { discoverApi } from '../../services/rentmateApi';
import type { DiscoverProfile, ConnectionRelationship } from '../../types/rentmate';

// ============================================
// DiscoverPage — Browsable directory
// /rentmate/discover
// ============================================

const LIFESTYLE_FILTERS = [
  { value: 'early_bird', label: '🌅 Early Bird', key: 'sleep_schedule' },
  { value: 'night_owl', label: '🌙 Night Owl', key: 'sleep_schedule' },
  { value: 'vegetarian', label: '🥬 Vegetarian', key: 'food_preference' },
  { value: 'never', label: '🚭 Non-Smoker', key: 'smoking' },
  { value: 'true', label: '🐾 Pet Friendly', key: 'pet_friendly' },
];

const DiscoverPage: React.FC = () => {
  const [profiles, setProfiles] = useState<DiscoverProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const fetchProfiles = useCallback(async (pageNum: number, isNewSearch = false) => {
    setIsLoading(true);
    try {
      const params: Record<string, string> = {
        page: String(pageNum),
        limit: '20',
        ...activeFilters,
      };
      if (search.trim()) params.search = search.trim();

      const result = await discoverApi.getProfiles(params);
      if (result.success && result.data) {
        const data = result.data as { profiles: DiscoverProfile[]; total: number; page: number; totalPages: number };
        if (isNewSearch) {
          setProfiles(data.profiles);
        } else {
          setProfiles(prev => [...prev, ...data.profiles]);
        }
        setTotalPages(data.totalPages);
        setHasMore(pageNum < data.totalPages);
      }
    } catch (error) {
      console.error('Failed to fetch profiles:', error);
    }
    setIsLoading(false);
  }, [search, activeFilters]);

  // Initial load + filter/search change
  useEffect(() => {
    setPage(1);
    fetchProfiles(1, true);
  }, [activeFilters]); // eslint-disable-line react-hooks/exhaustive-deps

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setPage(1);
      fetchProfiles(1, true);
    }, 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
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

    return () => {
      observerRef.current?.disconnect();
    };
  }, [hasMore, isLoading, page, fetchProfiles]);

  const toggleFilter = (key: string, value: string) => {
    setActiveFilters(prev => {
      if (prev[key] === value) {
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return { ...prev, [key]: value };
    });
  };

  const handleStatusChange = (userId: string, newStatus: ConnectionRelationship) => {
    setProfiles(prev =>
      prev.map(p =>
        p.user_id === userId ? { ...p, connection_status: newStatus } : p
      )
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
    >
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
          Discover Roommates
        </h1>
        <p className="text-slate-500 dark:text-slate-400">
          Browse and connect with potential roommates. Find your perfect match.
        </p>
      </div>

      {/* Search Bar */}
      <div className="flex gap-3 mb-6">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, city, or university..."
            className="w-full pl-11 pr-4 py-3 bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <X size={16} />
            </button>
          )}
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium transition-colors ${
            showFilters || Object.keys(activeFilters).length > 0
              ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300'
              : 'bg-white dark:bg-gray-800 border-slate-200 dark:border-gray-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-gray-700'
          }`}
        >
          <SlidersHorizontal size={16} />
          Filters
          {Object.keys(activeFilters).length > 0 && (
            <span className="w-5 h-5 bg-indigo-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
              {Object.keys(activeFilters).length}
            </span>
          )}
        </button>
      </div>

      {/* Filter Chips */}
      {showFilters && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="flex flex-wrap gap-2 mb-6 pb-6 border-b border-slate-100 dark:border-gray-700"
        >
          {LIFESTYLE_FILTERS.map((filter) => (
            <button
              key={`${filter.key}-${filter.value}`}
              onClick={() => toggleFilter(filter.key, filter.value)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                activeFilters[filter.key] === filter.value
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                  : 'bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 text-slate-600 dark:text-slate-300 hover:border-indigo-300 dark:hover:border-indigo-600'
              }`}
            >
              {filter.label}
            </button>
          ))}
          {Object.keys(activeFilters).length > 0 && (
            <button
              onClick={() => setActiveFilters({})}
              className="px-3 py-1.5 rounded-full text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors"
            >
              Clear all
            </button>
          )}
        </motion.div>
      )}

      {/* Profile Grid */}
      {profiles.length === 0 && !isLoading ? (
        <div className="text-center py-20">
          <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users size={32} className="text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-2">No profiles found</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Try adjusting your search or filters to find roommates.
          </p>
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
            />
          ))}
        </div>
      )}

      {/* Loading indicator */}
      {isLoading && (
        <div className="flex justify-center py-8">
          <div className="w-8 h-8 border-4 border-indigo-200 dark:border-indigo-800 border-t-indigo-600 rounded-full animate-spin" />
        </div>
      )}

      {/* Infinite scroll sentinel */}
      <div ref={loadMoreRef} className="h-4" />
    </motion.div>
  );
};

export default DiscoverPage;
