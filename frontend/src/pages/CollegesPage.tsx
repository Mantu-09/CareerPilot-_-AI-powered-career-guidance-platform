import { Helmet } from "react-helmet-async";
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  GraduationCap,
  MapPin,
  Star,
  Award,
  DollarSign,
  Briefcase,
  Heart,
  ChevronDown,
  CheckCircle,
  Home,
  Wifi,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config/apiBaseUrl';
import { getSEOMetadata, useSEO } from '../seo';
import { AdBannerHorizontal } from '../components/ads/AdUnit';

interface College {
  id: string;
  name: string;
  slug: string;
  shortName?: string;
  type: string;
  category: string;
  address: string;
  city: string;
  state: string;
  country: string;
  email?: string;
  phone?: string;
  website?: string;
  description: string;
  shortDescription?: string;
  logo?: string;
  coverImage?: string;
  establishedYear?: number;
  accreditations?: string[];
  nirfRanking?: number;
  nirfCategory?: string;
  totalStudents?: number;
  totalFaculty?: number;
  campusSizeAcres?: number;
  numberOfCourses?: number;
  entranceExams?: string[];
  averageFees?: number;
  feesRange?: string;
  scholarshipsAvailable: boolean;
  placementPercentage?: number;
  averagePackage?: number;
  highestPackage?: number;
  topRecruiters?: string[];
  hostelAvailable: boolean;
  wifiAvailable: boolean;
  libraryBooks?: number;
  sportsAvailable: boolean;
  overallRating: number;
  totalReviews: number;
  isFeatured: boolean;
  isVerified: boolean;
  courses?: CollegeCourse[];
}

interface CollegeCourse {
  id: string;
  name: string;
  department: string;
  level: string;
  duration: string;
  totalFees?: number;
  eligibility?: string;
  entranceExam?: string;
}

interface FilterOptions {
  types: string[];
  categories: string[];
  states: string[];
}

const CollegesPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  useSEO(getSEOMetadata('/colleges'));
  const navigate = useNavigate();
  const [colleges, setColleges] = useState<College[]>([]);
  const [featuredColleges, setFeaturedColleges] = useState<College[]>([]);
  const [savedColleges, setSavedColleges] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({ types: [], categories: [], states: [] });

  // Filters
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [sortBy, setSortBy] = useState('ranking');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchColleges = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (selectedType) params.append('type', selectedType);
      if (selectedCategory) params.append('category', selectedCategory);
      if (selectedState) params.append('state', selectedState);
      params.append('sortBy', sortBy);
      params.append('page', page.toString());
      params.append('limit', '12');

      const response = await fetch(`${API_BASE_URL}/api/v1/colleges/public?${params}`);
      const data = await response.json();
      if (data.success) {
        setColleges(data.data?.colleges || []);
        setTotalPages(data.data?.pagination?.totalPages || 1);
      } else {
        setColleges([]);
      }
    } catch (error) {
      console.error('Error fetching colleges:', error);
      setColleges([]);
    } finally {
      setLoading(false);
    }
  }, [search, selectedType, selectedCategory, selectedState, sortBy, page]);

  const fetchFeaturedColleges = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/colleges/featured`);
      const data = await response.json();
      if (data.success) {
        setFeaturedColleges(data.data?.colleges || []);
      } else {
        setFeaturedColleges([]);
      }
    } catch (error) {
      console.error('Error fetching featured colleges:', error);
      setFeaturedColleges([]);
    }
  };

  const fetchFilterOptions = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/colleges/filters`);
      const data = await response.json();
      if (data.success && data.data) {
        setFilterOptions({
          types: data.data.types || [],
          categories: data.data.categories || [],
          states: data.data.states || []
        });
      }
    } catch (error) {
      console.error('Error fetching filter options:', error);
    }
  };

  const fetchSavedColleges = async () => {
    if (!isAuthenticated) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/v1/colleges/my-wishlist`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        const savedList = data.data?.savedColleges || [];
        setSavedColleges(savedList.map((s: { collegeId: string }) => s.collegeId));
      }
    } catch (error) {
      console.error('Error fetching saved colleges:', error);
    }
  };

  useEffect(() => {
    fetchColleges();
  }, [fetchColleges]);

  useEffect(() => {
    fetchFeaturedColleges();
    fetchFilterOptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchSavedColleges();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const handleViewCollege = (college: College) => {
    const stateStr = college.state ? college.state.toLowerCase().replace(/\s+/g, '-') : 'unknown';
    const cityStr = college.city ? college.city.toLowerCase().replace(/\s+/g, '-') : 'unknown';
    navigate(`/colleges/${stateStr}/${cityStr}/${college.slug}`);
  };

  const handleSaveCollege = async (collegeId: string) => {
    if (!isAuthenticated) {
      alert('Please login to save colleges to your wishlist');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const isSaved = savedColleges.includes(collegeId);

      const response = await fetch(`${API_BASE_URL}/api/v1/colleges/${collegeId}/save`, {
        method: isSaved ? 'DELETE' : 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (data.success) {
        setSavedColleges(prev =>
          isSaved
            ? prev.filter(id => id !== collegeId)
            : [...prev, collegeId]
        );
      }
    } catch (error) {
      console.error('Error saving college:', error);
    }
  };

  const formatCurrency = (amount?: number) => {
    if (!amount) return 'N/A';
    if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)} L`;
    return `₹${amount.toLocaleString()}`;
  };

  const getTypeBadge = (type: string) => {
    const styles: Record<string, string> = {
      iit: 'bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300',
      iim: 'bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-300',
      nit: 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300',
      iiit: 'bg-cyan-100 dark:bg-cyan-900/40 text-cyan-800 dark:text-cyan-200',
      medical: 'bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-300',
      university: 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-800 dark:text-indigo-300',
      deemed: 'bg-teal-100 dark:bg-teal-900/40 text-teal-800 dark:text-teal-300',
      private: 'bg-pink-100 dark:bg-pink-900/40 text-pink-800 dark:text-pink-300'
    };
    return styles[type] || 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100';
  };

  const resetFilters = () => {
    setSearch('');
    setSelectedType('');
    setSelectedCategory('');
    setSelectedState('');
    setSortBy('ranking');
    setPage(1);
  };


  if (!loading && colleges.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center p-4 text-center">
        <Helmet><meta name="robots" content="noindex" /></Helmet>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">We\'re adding verified listings soon</h2>
        <p className="text-gray-500 dark:text-gray-400 max-w-md">Our team is working hard to bring you the best options. Please check back later.</p>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            Discover Your Perfect College
          </h1>
          <p className="text-blue-100 text-lg mb-8 max-w-2xl">
            Explore top colleges and universities across India. Find the right fit for your education journey.
          </p>

          {/* Search Bar */}
          <div className="flex flex-col md:flex-row gap-4 max-w-4xl">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 dark:text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search colleges by name, city, or state..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-blue-300 focus:outline-none"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-white dark:bg-gray-800/20 hover:bg-white dark:bg-gray-800/30 rounded-xl transition-colors"
            >
              <Filter size={20} />
              Filters
              <ChevronDown size={16} className={`transform transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {/* Filters Panel */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 overflow-hidden"
              >
                <div className="bg-white dark:bg-gray-800/10 backdrop-blur-sm rounded-xl p-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <select
                      value={selectedType}
                      onChange={(e) => setSelectedType(e.target.value)}
                      className="px-4 py-2 rounded-lg bg-white dark:bg-gray-800/20 text-white border dark:border-gray-700 border-white/30 focus:outline-none focus:ring-2 focus:ring-white/50"
                    >
                      <option value="" className="text-gray-800 dark:text-gray-100">All Types</option>
                      {(filterOptions.types || []).map(type => (
                        <option key={type} value={type} className="text-gray-800 dark:text-gray-100">{type.toUpperCase()}</option>
                      ))}
                    </select>
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="px-4 py-2 rounded-lg bg-white dark:bg-gray-800/20 text-white border dark:border-gray-700 border-white/30 focus:outline-none focus:ring-2 focus:ring-white/50"
                    >
                      <option value="" className="text-gray-800 dark:text-gray-100">All Categories</option>
                      {(filterOptions.categories || []).map(cat => (
                        <option key={cat} value={cat} className="text-gray-800 dark:text-gray-100">{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
                      ))}
                    </select>
                    <select
                      value={selectedState}
                      onChange={(e) => setSelectedState(e.target.value)}
                      className="px-4 py-2 rounded-lg bg-white dark:bg-gray-800/20 text-white border dark:border-gray-700 border-white/30 focus:outline-none focus:ring-2 focus:ring-white/50"
                    >
                      <option value="" className="text-gray-800 dark:text-gray-100">All States</option>
                      {(filterOptions.states || []).map(state => (
                        <option key={state} value={state} className="text-gray-800 dark:text-gray-100">{state}</option>
                      ))}
                    </select>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="px-4 py-2 rounded-lg bg-white dark:bg-gray-800/20 text-white border dark:border-gray-700 border-white/30 focus:outline-none focus:ring-2 focus:ring-white/50"
                    >
                      <option value="ranking" className="text-gray-800 dark:text-gray-100">NIRF Ranking</option>
                      <option value="rating" className="text-gray-800 dark:text-gray-100">Highest Rating</option>
                      <option value="fees-low" className="text-gray-800 dark:text-gray-100">Fees: Low to High</option>
                      <option value="fees-high" className="text-gray-800 dark:text-gray-100">Fees: High to Low</option>
                      <option value="newest" className="text-gray-800 dark:text-gray-100">Newest First</option>
                    </select>
                  </div>
                  <div className="flex justify-end mt-4">
                    <button
                      onClick={resetFilters}
                      className="text-sm text-white/80 hover:text-white"
                    >
                      Reset Filters
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* ── AdSense Banner — between hero and listing ── */}
        <AdBannerHorizontal adSlot="1265536666" className="mb-8" />

        {/* Featured Colleges */}
        {(featuredColleges?.length || 0) > 0 && !search && !selectedType && !selectedCategory && !selectedState && (
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <Star className="h-6 w-6 text-yellow-500" />
              Featured Colleges
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {(featuredColleges || []).slice(0, 3).map(college => (
                <motion.div
                  key={college.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg dark:shadow-gray-900/30 overflow-hidden border-2 border-yellow-200 dark:border-yellow-700 hover:shadow-xl transition-shadow cursor-pointer"
                  onClick={() => handleViewCollege(college)}
                >
                  <div className="h-32 bg-gradient-to-r from-blue-500 to-indigo-600 relative">
                    {college.coverImage && (
                      <img src={college.coverImage} alt="" className="w-full h-full object-cover" />
                    )}
                    <div className="absolute top-3 right-3">
                      <span className="px-2 py-1 bg-yellow-400 text-yellow-900 dark:text-yellow-200 rounded-full text-xs font-medium flex items-center gap-1">
                        <Star size={12} className="fill-current" /> Featured
                      </span>
                    </div>
                    <div className="absolute -bottom-8 left-4">
                      <div className="w-16 h-16 bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:shadow-gray-900/30 flex items-center justify-center p-2">
                        {college.logo ? (
                          <img src={college.logo} alt="" className="w-full h-full object-contain" />
                        ) : (
                          <GraduationCap className="h-8 w-8 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="pt-10 p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-1">{college.name}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-1">
                          <MapPin size={14} /> {college.city}, {college.state}
                        </p>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleSaveCollege(college.id); }}
                        className={`p-2 rounded-full transition-colors ${
                          savedColleges.includes(college.id)
                            ? 'text-red-500 bg-red-50 dark:bg-red-900/30'
                            : 'text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30'
                        }`}
                      >
                        <Heart size={18} className={savedColleges.includes(college.id) ? 'fill-current' : ''} />
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 mt-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeBadge(college.type)}`}>
                        {college.type.toUpperCase()}
                      </span>
                      {college.nirfRanking && (
                        <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          <Award size={12} /> NIRF #{college.nirfRanking}
                        </span>
                      )}
                      {college.overallRating > 0 && (
                        <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          <Star size={12} className="text-yellow-500 fill-current" /> {Number(college.overallRating || 0).toFixed(1)}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* All Colleges */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {search || selectedType || selectedCategory || selectedState
                ? 'Search Results'
                : 'All Colleges'}
            </h2>
            <p className="text-gray-500 dark:text-gray-400">
              {(colleges?.length || 0)} colleges found
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <RefreshCw className="h-8 w-8 animate-spin text-blue-600 dark:text-blue-400" />
            </div>
          ) : (colleges?.length || 0) === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl">
              <GraduationCap className="h-16 w-16 text-gray-300 dark:text-gray-600 dark:text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-2">No Colleges Found</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-4">Try adjusting your search or filters</p>
              <button
                onClick={resetFilters}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(colleges || []).map((college, index) => (
                  <motion.div
                    key={college.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 hover:shadow-lg dark:shadow-gray-900/30 transition-shadow cursor-pointer overflow-hidden"
                    onClick={() => handleViewCollege(college)}
                  >
                    <div className="p-5">
                      <div className="flex items-start gap-4">
                        <div className="w-14 h-14 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0">
                          {college.logo ? (
                            <img src={college.logo} alt="" className="w-full h-full object-contain rounded-lg" />
                          ) : (
                            <GraduationCap className="h-7 w-7 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2 flex items-center gap-1">
                            {college.name}
                            {college.isVerified && <CheckCircle size={14} className="text-blue-500 flex-shrink-0" />}
                          </h3>
                          <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-1">
                            <MapPin size={14} /> {college.city}, {college.state}
                          </p>
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleSaveCollege(college.id); }}
                          className={`p-2 rounded-full transition-colors ${
                            savedColleges.includes(college.id)
                              ? 'text-red-500 bg-red-50 dark:bg-red-900/30'
                              : 'text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30'
                          }`}
                        >
                          <Heart size={18} className={savedColleges.includes(college.id) ? 'fill-current' : ''} />
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-2 mt-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeBadge(college.type)}`}>
                          {college.type.toUpperCase()}
                        </span>
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                          {college.category.charAt(0).toUpperCase() + college.category.slice(1)}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
                        {college.nirfRanking && (
                          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                            <Award size={16} className="text-amber-500" />
                            <span>NIRF #{college.nirfRanking}</span>
                          </div>
                        )}
                        {college.overallRating > 0 && (
                          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                            <Star size={16} className="text-yellow-500 fill-current" />
                            <span>{Number(college.overallRating || 0).toFixed(1)} ({college.totalReviews})</span>
                          </div>
                        )}
                        {college.averageFees && (
                          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                            <DollarSign size={16} className="text-green-500" />
                            <span>{formatCurrency(college.averageFees)}</span>
                          </div>
                        )}
                        {college.placementPercentage && (
                          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                            <Briefcase size={16} className="text-blue-500" />
                            <span>{college.placementPercentage}%</span>
                          </div>
                        )}
                      </div>

                      {(college.hostelAvailable || college.wifiAvailable || college.scholarshipsAvailable) && (
                        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t dark:border-gray-700">
                          {college.hostelAvailable && (
                            <span className="px-2 py-1 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded text-xs flex items-center gap-1">
                              <Home size={12} /> Hostel
                            </span>
                          )}
                          {college.wifiAvailable && (
                            <span className="px-2 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-xs flex items-center gap-1">
                              <Wifi size={12} /> WiFi
                            </span>
                          )}
                          {college.scholarshipsAvailable && (
                            <span className="px-2 py-1 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded text-xs flex items-center gap-1">
                              <Award size={12} /> Scholarships
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-8">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 disabled:opacity-50 dark:text-gray-300"
                  >
                    Previous
                  </button>
                  <span className="px-4 py-2 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg dark:text-gray-300">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-4 py-2 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 disabled:opacity-50 dark:text-gray-300"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default CollegesPage;

