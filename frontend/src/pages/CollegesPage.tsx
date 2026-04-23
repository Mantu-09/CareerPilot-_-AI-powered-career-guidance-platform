import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Filter,
  GraduationCap,
  MapPin,
  Star,
  Award,
  DollarSign,
  Briefcase,
  BookOpen,
  X,
  Heart,
  ChevronDown,
  ExternalLink,
  Users,
  Building2,
  Calendar,
  CheckCircle,
  Globe,
  Phone,
  Mail,
  Home,
  Wifi,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config/apiBaseUrl';
import { getSEOMetadata, useSEO } from '../seo';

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
  const [colleges, setColleges] = useState<College[]>([]);
  const [featuredColleges, setFeaturedColleges] = useState<College[]>([]);
  const [savedColleges, setSavedColleges] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCollege, setSelectedCollege] = useState<College | null>(null);
  const [showModal, setShowModal] = useState(false);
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
      const token = localStorage.getItem('authToken');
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

  const handleViewCollege = async (collegeId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/colleges/public/${collegeId}`);
      const data = await response.json();
      if (data.success) {
        setSelectedCollege(data.data.college);
        setShowModal(true);
      }
    } catch (error) {
      console.error('Error fetching college details:', error);
    }
  };

  const handleSaveCollege = async (collegeId: string) => {
    if (!isAuthenticated) {
      alert('Please login to save colleges to your wishlist');
      return;
    }

    try {
      const token = localStorage.getItem('authToken');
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
      iit: 'bg-blue-100 text-blue-800',
      iim: 'bg-purple-100 text-purple-800',
      nit: 'bg-green-100 text-green-800',
      iiit: 'bg-cyan-100 text-cyan-800',
      medical: 'bg-red-100 text-red-800',
      university: 'bg-indigo-100 text-indigo-800',
      deemed: 'bg-teal-100 text-teal-800',
      private: 'bg-pink-100 text-pink-800'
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
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" size={20} />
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
              className="flex items-center justify-center gap-2 px-6 py-3 bg-white/20 hover:bg-white/30 rounded-xl transition-colors"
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
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <select
                      value={selectedType}
                      onChange={(e) => setSelectedType(e.target.value)}
                      className="px-4 py-2 rounded-lg bg-white/20 text-white border border-white/30 focus:outline-none focus:ring-2 focus:ring-white/50"
                    >
                      <option value="" className="text-gray-800 dark:text-gray-100">All Types</option>
                      {(filterOptions.types || []).map(type => (
                        <option key={type} value={type} className="text-gray-800 dark:text-gray-100">{type.toUpperCase()}</option>
                      ))}
                    </select>
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="px-4 py-2 rounded-lg bg-white/20 text-white border border-white/30 focus:outline-none focus:ring-2 focus:ring-white/50"
                    >
                      <option value="" className="text-gray-800 dark:text-gray-100">All Categories</option>
                      {(filterOptions.categories || []).map(cat => (
                        <option key={cat} value={cat} className="text-gray-800 dark:text-gray-100">{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
                      ))}
                    </select>
                    <select
                      value={selectedState}
                      onChange={(e) => setSelectedState(e.target.value)}
                      className="px-4 py-2 rounded-lg bg-white/20 text-white border border-white/30 focus:outline-none focus:ring-2 focus:ring-white/50"
                    >
                      <option value="" className="text-gray-800 dark:text-gray-100">All States</option>
                      {(filterOptions.states || []).map(state => (
                        <option key={state} value={state} className="text-gray-800 dark:text-gray-100">{state}</option>
                      ))}
                    </select>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="px-4 py-2 rounded-lg bg-white/20 text-white border border-white/30 focus:outline-none focus:ring-2 focus:ring-white/50"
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
                  onClick={() => handleViewCollege(college.id)}
                >
                  <div className="h-32 bg-gradient-to-r from-blue-500 to-indigo-600 relative">
                    {college.coverImage && (
                      <img src={college.coverImage} alt="" className="w-full h-full object-cover" />
                    )}
                    <div className="absolute top-3 right-3">
                      <span className="px-2 py-1 bg-yellow-400 text-yellow-900 rounded-full text-xs font-medium flex items-center gap-1">
                        <Star size={12} className="fill-current" /> Featured
                      </span>
                    </div>
                    <div className="absolute -bottom-8 left-4">
                      <div className="w-16 h-16 bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:shadow-gray-900/30 flex items-center justify-center p-2">
                        {college.logo ? (
                          <img src={college.logo} alt="" className="w-full h-full object-contain" />
                        ) : (
                          <GraduationCap className="h-8 w-8 text-gray-400 dark:text-gray-500" />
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
                            ? 'text-red-500 bg-red-50'
                            : 'text-gray-400 dark:text-gray-500 hover:text-red-500 hover:bg-red-50'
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
              <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
            </div>
          ) : (colleges?.length || 0) === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl">
              <GraduationCap className="h-16 w-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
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
                    onClick={() => handleViewCollege(college.id)}
                  >
                    <div className="p-5">
                      <div className="flex items-start gap-4">
                        <div className="w-14 h-14 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0">
                          {college.logo ? (
                            <img src={college.logo} alt="" className="w-full h-full object-contain rounded-lg" />
                          ) : (
                            <GraduationCap className="h-7 w-7 text-gray-400 dark:text-gray-500" />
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
                              ? 'text-red-500 bg-red-50'
                              : 'text-gray-400 dark:text-gray-500 hover:text-red-500 hover:bg-red-50'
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
                            <span className="px-2 py-1 bg-green-50 text-green-700 rounded text-xs flex items-center gap-1">
                              <Home size={12} /> Hostel
                            </span>
                          )}
                          {college.wifiAvailable && (
                            <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs flex items-center gap-1">
                              <Wifi size={12} /> WiFi
                            </span>
                          )}
                          {college.scholarshipsAvailable && (
                            <span className="px-2 py-1 bg-amber-50 text-amber-700 rounded text-xs flex items-center gap-1">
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
                    className="px-4 py-2 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 dark:text-gray-300"
                  >
                    Previous
                  </button>
                  <span className="px-4 py-2 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg dark:text-gray-300">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-4 py-2 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 dark:text-gray-300"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* College Detail Modal */}
      <AnimatePresence>
        {showModal && selectedCollege && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="relative h-48 bg-gradient-to-r from-blue-600 to-indigo-700">
                {selectedCollege.coverImage && (
                  <img
                    src={selectedCollege.coverImage}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                )}
                <button
                  onClick={() => setShowModal(false)}
                  className="absolute top-4 right-4 p-2 bg-black/30 hover:bg-black/50 text-white rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
                <div className="absolute -bottom-10 left-6">
                  <div className="w-20 h-20 bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:shadow-gray-900/30 flex items-center justify-center p-2">
                    {selectedCollege.logo ? (
                      <img src={selectedCollege.logo} alt="" className="w-full h-full object-contain" />
                    ) : (
                      <GraduationCap className="h-10 w-10 text-gray-400 dark:text-gray-500" />
                    )}
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="pt-14 p-6 overflow-y-auto max-h-[calc(90vh-192px)]">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                      {selectedCollege.name}
                      {selectedCollege.isVerified && <CheckCircle className="h-6 w-6 text-blue-500" />}
                    </h2>
                    <p className="text-gray-500 dark:text-gray-400 flex items-center gap-2 mt-1">
                      <MapPin size={16} />
                      {selectedCollege.address}, {selectedCollege.city}, {selectedCollege.state}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleSaveCollege(selectedCollege.id)}
                      className={`p-3 rounded-full transition-colors ${
                        savedColleges.includes(selectedCollege.id)
                          ? 'text-red-500 bg-red-50'
                          : 'text-gray-400 dark:text-gray-500 hover:text-red-500 hover:bg-red-50'
                      }`}
                    >
                      <Heart size={24} className={savedColleges.includes(selectedCollege.id) ? 'fill-current' : ''} />
                    </button>
                  </div>
                </div>

                {/* Badges */}
                <div className="flex flex-wrap gap-2 mb-6">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getTypeBadge(selectedCollege.type)}`}>
                    {selectedCollege.type.toUpperCase()}
                  </span>
                  <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                    {selectedCollege.category.charAt(0).toUpperCase() + selectedCollege.category.slice(1)}
                  </span>
                  {selectedCollege.establishedYear && (
                    <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-700 flex items-center gap-1">
                      <Calendar size={14} /> Est. {selectedCollege.establishedYear}
                    </span>
                  )}
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  {selectedCollege.nirfRanking && (
                    <div className="bg-amber-50 rounded-xl p-4 text-center">
                      <Award className="h-6 w-6 text-amber-500 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-amber-700">#{selectedCollege.nirfRanking}</p>
                      <p className="text-xs text-amber-600">NIRF Ranking</p>
                    </div>
                  )}
                  {selectedCollege.overallRating > 0 && (
                    <div className="bg-yellow-50 rounded-xl p-4 text-center">
                      <Star className="h-6 w-6 text-yellow-500 mx-auto mb-2 fill-current" />
                      <p className="text-2xl font-bold text-yellow-700">{Number(selectedCollege.overallRating || 0).toFixed(1)}</p>
                      <p className="text-xs text-yellow-600">{selectedCollege.totalReviews} Reviews</p>
                    </div>
                  )}
                  {selectedCollege.placementPercentage && (
                    <div className="bg-green-50 rounded-xl p-4 text-center">
                      <Briefcase className="h-6 w-6 text-green-500 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-green-700">{selectedCollege.placementPercentage}%</p>
                      <p className="text-xs text-green-600">Placements</p>
                    </div>
                  )}
                  {selectedCollege.averagePackage && (
                    <div className="bg-blue-50 rounded-xl p-4 text-center">
                      <DollarSign className="h-6 w-6 text-blue-500 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-blue-700">{formatCurrency(selectedCollege.averagePackage)}</p>
                      <p className="text-xs text-blue-600">Avg Package</p>
                    </div>
                  )}
                </div>

                {/* Description */}
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">About</h3>
                  <p className="text-gray-600 dark:text-gray-300">{selectedCollege.description}</p>
                </div>

                {/* Key Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  {selectedCollege.totalStudents && (
                    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <Users className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Students</p>
                        <p className="font-semibold dark:text-white">{selectedCollege.totalStudents.toLocaleString()}</p>
                      </div>
                    </div>
                  )}
                  {selectedCollege.totalFaculty && (
                    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <Users className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Faculty</p>
                        <p className="font-semibold dark:text-white">{selectedCollege.totalFaculty.toLocaleString()}</p>
                      </div>
                    </div>
                  )}
                  {selectedCollege.campusSizeAcres && (
                    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <Building2 className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Campus</p>
                        <p className="font-semibold dark:text-white">{selectedCollege.campusSizeAcres} Acres</p>
                      </div>
                    </div>
                  )}
                  {selectedCollege.numberOfCourses && (
                    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <BookOpen className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Courses</p>
                        <p className="font-semibold dark:text-white">{selectedCollege.numberOfCourses}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Fees & Packages */}
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Fees</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Average Fees</span>
                        <span className="font-medium">{formatCurrency(selectedCollege.averageFees)}</span>
                      </div>
                      {selectedCollege.feesRange && (
                        <div className="flex justify-between">
                          <span className="text-gray-500 dark:text-gray-400">Fee Range</span>
                          <span className="font-medium">{selectedCollege.feesRange}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Packages</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Average Package</span>
                        <span className="font-medium">{formatCurrency(selectedCollege.averagePackage)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Highest Package</span>
                        <span className="font-medium">{formatCurrency(selectedCollege.highestPackage)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Facilities */}
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Facilities</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedCollege.hostelAvailable && (
                      <span className="px-3 py-2 bg-green-100 text-green-700 rounded-lg text-sm flex items-center gap-2">
                        <Home size={16} /> Hostel
                      </span>
                    )}
                    {selectedCollege.wifiAvailable && (
                      <span className="px-3 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm flex items-center gap-2">
                        <Wifi size={16} /> WiFi Campus
                      </span>
                    )}
                    {selectedCollege.sportsAvailable && (
                      <span className="px-3 py-2 bg-purple-100 text-purple-700 rounded-lg text-sm">
                        Sports Facilities
                      </span>
                    )}
                    {selectedCollege.scholarshipsAvailable && (
                      <span className="px-3 py-2 bg-amber-100 text-amber-700 rounded-lg text-sm flex items-center gap-2">
                        <Award size={16} /> Scholarships Available
                      </span>
                    )}
                    {selectedCollege.libraryBooks && (
                      <span className="px-3 py-2 bg-indigo-100 text-indigo-700 rounded-lg text-sm flex items-center gap-2">
                        <BookOpen size={16} /> {selectedCollege.libraryBooks.toLocaleString()}+ Library Books
                      </span>
                    )}
                  </div>
                </div>

                {/* Contact */}
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Contact</h3>
                  <div className="flex flex-wrap gap-4">
                    {selectedCollege.email && (
                      <a
                        href={`mailto:${selectedCollege.email}`}
                        className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-blue-600"
                      >
                        <Mail size={16} /> {selectedCollege.email}
                      </a>
                    )}
                    {selectedCollege.phone && (
                      <a
                        href={`tel:${selectedCollege.phone}`}
                        className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-blue-600"
                      >
                        <Phone size={16} /> {selectedCollege.phone}
                      </a>
                    )}
                    {selectedCollege.website && (
                      <a
                        href={selectedCollege.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
                      >
                        <Globe size={16} /> Visit Website <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                </div>

                {/* Courses */}
                {selectedCollege.courses && selectedCollege.courses.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Popular Courses</h3>
                    <div className="grid gap-3">
                      {selectedCollege.courses.slice(0, 5).map(course => (
                        <div key={course.id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-medium text-gray-900 dark:text-white">{course.name}</h4>
                              <p className="text-sm text-gray-500 dark:text-gray-400">{course.department} • {course.duration}</p>
                            </div>
                            <div className="text-right">
                              <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                                {course.level}
                              </span>
                              {course.totalFees && (
                                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mt-1">
                                  {formatCurrency(course.totalFees)}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CollegesPage;
