import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Filter, MapPin, Star, Heart, ChevronDown, ChevronUp,
  Building2, Users, Award, Phone, Mail, Globe,
  CheckCircle, X, ChevronLeft, ChevronRight,
  TrendingUp, Shield, ExternalLink
} from 'lucide-react';
import { API_BASE_URL } from '../config/apiBaseUrl';
import { getSEOMetadata, useSEO } from '../seo';
import { DirectoryProgrammeNotice } from '../components/common/DirectoryProgrammeNotice';

const API_BASE = `${API_BASE_URL}/api/v1/coaching`;

// Types
interface Coaching {
  id: string;
  name: string;
  slug: string;
  shortName?: string;
  tagline?: string;
  type: string;
  category: string;
  city: string;
  state: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  logo?: string;
  coverImage?: string;
  description?: string;
  shortDescription?: string;
  establishedYear?: number;
  primaryExam?: string;
  examsCovered?: string[];
  courseMode: string;
  hasOnlineClasses: boolean;
  hasOfflineClasses: boolean;
  hasHybridMode: boolean;
  totalFaculty?: number;
  totalCenters?: number;
  hasLibrary: boolean;
  hasStudyRoom: boolean;
  hasHostel: boolean;
  hasAC: boolean;
  hasWifi: boolean;
  feeRange?: string;
  averageFees?: number;
  scholarshipAvailable: boolean;
  totalSelections?: number;
  successRate?: number;
  overallRating: number;
  totalReviews: number;
  nationalRank?: number;
  hasStudyMaterial: boolean;
  hasTestSeries: boolean;
  hasVideoLectures: boolean;
  hasLiveClasses: boolean;
  hasMobileApp: boolean;
  isFeatured: boolean;
  isVerified: boolean;
  isPremium: boolean;
  courses?: CoachingCourse[];
  reviews?: CoachingReview[];
}

interface CoachingCourse {
  id: string;
  coachingId: string;
  name: string;
  examType: string;
  duration: string;
  durationMonths: number;
  mode: string;
  batchType: string;
  fees: number;
  discountedFees?: number;
  enrollmentOpen: boolean;
  seatsAvailable?: number;
  isPopular: boolean;
}

interface CoachingReview {
  id: string;
  overallRating: number;
  title?: string;
  review: string;
  userName?: string;
  courseEnrolled?: string;
  yearEnrolled?: number;
  createdAt: string;
}

interface FilterOptions {
  cities: string[];
  states: string[];
  examTypes: string[];
  types: { value: string; label: string }[];
  categories: { value: string; label: string }[];
  courseModes: { value: string; label: string }[];
}

// Helper Components
const Badge: React.FC<{ children: React.ReactNode; variant?: 'default' | 'success' | 'warning' | 'info' | 'premium' }> = 
  ({ children, variant = 'default' }) => {
  const colors = {
    default: 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300',
    success: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300',
    warning: 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300',
    info: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300',
    premium: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white',
  };
  return (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[variant]}`}>
      {children}
    </span>
  );
};

const RatingStars: React.FC<{ rating: number; size?: 'sm' | 'md' }> = ({ rating, size = 'md' }) => {
  const iconSize = size === 'sm' ? 'w-3 h-3' : 'w-4 h-4';
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${iconSize} ${star <= rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
        />
      ))}
    </div>
  );
};

// Main Component
const CoachingPage: React.FC = () => {
  useSEO(getSEOMetadata('/coaching'));
  const [institutes, setInstitutes] = useState<Coaching[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasFetched, setHasFetched] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Filters
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedType, setSelectedType] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedCourseMode, setSelectedCourseMode] = useState('');
  const [hasOnline, setHasOnline] = useState(false);
  const [hasHostel, setHasHostel] = useState(false);
  const [hasScholarship, setHasScholarship] = useState(false);
  const [minRating, setMinRating] = useState('');
  const [sortBy, setSortBy] = useState('overallRating');
  const [sortOrder, setSortOrder] = useState('DESC');

  // Filter Options
  const [filterOptions, setFilterOptions] = useState<FilterOptions | null>(null);

  // Selected Institute for Detail View
  const [selectedInstitute, setSelectedInstitute] = useState<Coaching | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // Saved/Wishlist
  const [savedInstitutes, setSavedInstitutes] = useState<Set<string>>(new Set());

  // Featured Institutes
  const [featuredInstitutes, setFeaturedInstitutes] = useState<Coaching[]>([]);

  const getToken = () => localStorage.getItem('token');

  // Fetch Filter Options
  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const response = await fetch(`${API_BASE}/filters`);
        if (!response.ok) return;
        const data = await response.json();
        if (data.success) {
          setFilterOptions(data.data);
        }
      } catch (_err) {
        // Live coaching filter options unavailable while backend is offline
      }
    };
    fetchFilters();
  }, []);

  // Fetch Featured Institutes
  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const response = await fetch(`${API_BASE}/featured?limit=4`);
        if (!response.ok) return;
        const data = await response.json();
        if (data.success) {
          setFeaturedInstitutes(data.data);
        }
      } catch (_err) {
        // Live featured coaching unavailable while backend is offline
      }
    };
    fetchFeatured();
  }, []);

  // Fetch Saved Institutes
  useEffect(() => {
    const fetchSaved = async () => {
      const token = getToken();
      if (!token) return;

      try {
        const response = await fetch(`${API_BASE}/saved`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const data = await response.json();
        if (data.success) {
          const savedIds = new Set(data.data.map((item: any) => item.coachingId));
          setSavedInstitutes(savedIds as Set<string>);
        }
      } catch (_err) {
        // Saved coaching list unavailable while backend is offline
      }
    };
    fetchSaved();
  }, []);

  // Fetch Institutes
  const fetchInstitutes = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '12',
        sortBy,
        sortOrder,
        ...(search && { search }),
        ...(selectedType && { type: selectedType }),
        ...(selectedCategory && { category: selectedCategory }),
        ...(selectedCity && { city: selectedCity }),
        ...(selectedState && { state: selectedState }),
        ...(selectedCourseMode && { courseMode: selectedCourseMode }),
        ...(hasOnline && { hasOnlineClasses: 'true' }),
        ...(hasHostel && { hasHostel: 'true' }),
        ...(hasScholarship && { hasScholarship: 'true' }),
        ...(minRating && { minRating }),
      });

      const response = await fetch(`${API_BASE}/public?${params}`);
      if (!response.ok) {
        setInstitutes([]);
        setTotalPages(1);
        setTotal(0);
        return;
      }
      const data = await response.json();

      if (data.success) {
        setInstitutes(data.data.institutes);
        setTotalPages(data.data.pagination.totalPages);
        setTotal(data.data.pagination.total);
      } else {
        setInstitutes([]);
        setTotalPages(1);
        setTotal(0);
      }
    } catch (_err) {
      setInstitutes([]);
    } finally {
      setLoading(false);
      setHasFetched(true);
    }
  }, [page, search, selectedType, selectedCategory, selectedCity, selectedState, 
      selectedCourseMode, hasOnline, hasHostel, hasScholarship, minRating, sortBy, sortOrder]);

  useEffect(() => {
    fetchInstitutes();
  }, [fetchInstitutes]);

  // Fetch Institute Details
  const fetchInstituteDetails = async (slug: string) => {
    try {
      const response = await fetch(`${API_BASE}/public/${slug}`);
      const data = await response.json();
      if (data.success) {
        setSelectedInstitute(data.data);
        setShowDetailModal(true);
      }
    } catch (_err) {
      // Coaching detail unavailable while backend is offline
    }
  };

  // Toggle Save
  const handleToggleSave = async (coachingId: string) => {
    const token = getToken();
    if (!token) {
      alert('Please login to save coaching institutes');
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/${coachingId}/save`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();

      if (data.success) {
        setSavedInstitutes(prev => {
          const newSet = new Set(prev);
          if (data.saved) {
            newSet.add(coachingId);
          } else {
            newSet.delete(coachingId);
          }
          return newSet;
        });
      }
    } catch (err) {
      console.error('Failed to toggle save');
    }
  };

  // Clear Filters
  const clearFilters = () => {
    setSearch('');
    setSelectedType('');
    setSelectedCategory('');
    setSelectedCity('');
    setSelectedState('');
    setSelectedCourseMode('');
    setHasOnline(false);
    setHasHostel(false);
    setHasScholarship(false);
    setMinRating('');
    setPage(1);
  };

  // Active Filters Count
  const activeFiltersCount = [
    selectedType, selectedCategory, selectedCity, selectedState,
    selectedCourseMode, hasOnline, hasHostel, hasScholarship, minRating
  ].filter(Boolean).length;

  // Institute Card
  const InstituteCard: React.FC<{ institute: Coaching }> = ({ institute }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border dark:border-gray-700 hover:shadow-lg dark:shadow-gray-900/30 transition-all duration-300 overflow-hidden group"
    >
      {/* Cover Image */}
      <div className="relative h-40 bg-gradient-to-br from-purple-500 to-indigo-600">
        {institute.coverImage ? (
          <img src={institute.coverImage} alt={institute.name} className="w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <Building2 className="w-16 h-16 text-white/30" />
          </div>
        )}
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          {institute.isPremium && <Badge variant="premium">Premium</Badge>}
          {institute.isFeatured && <Badge variant="warning">Featured</Badge>}
          {institute.isVerified && (
            <span className="p-1 bg-blue-500 rounded-full">
              <Shield className="w-3 h-3 text-white" />
            </span>
          )}
        </div>

        {/* Save Button */}
        <button
          onClick={(e) => { e.stopPropagation(); handleToggleSave(institute.id); }}
          className={`absolute top-3 right-3 p-2 rounded-full transition-colors ${
            savedInstitutes.has(institute.id)
              ? 'bg-red-500 text-white'
              : 'bg-white dark:bg-gray-800/90 text-gray-600 dark:text-gray-300 hover:bg-white dark:bg-gray-800'
          }`}
        >
          <Heart className={`w-4 h-4 ${savedInstitutes.has(institute.id) ? 'fill-current' : ''}`} />
        </button>

        {/* Logo */}
        {institute.logo && (
          <div className="absolute -bottom-6 left-4 w-14 h-14 bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:shadow-gray-900/30 border-2 border-white overflow-hidden">
            <img src={institute.logo} alt="" className="w-full h-full object-cover" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5 pt-8">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-bold text-gray-900 dark:text-white line-clamp-1 group-hover:text-purple-600 dark:hover:text-purple-300 dark:text-purple-400 transition-colors">
            {institute.shortName || institute.name}
          </h3>
          {institute.nationalRank && (
            <span className="text-xs font-medium text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/30 px-2 py-0.5 rounded">
              #{institute.nationalRank}
            </span>
          )}
        </div>

        {institute.tagline && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-3 line-clamp-1">{institute.tagline}</p>
        )}

        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 mb-3">
          <MapPin className="w-4 h-4 text-gray-400" />
          <span>{institute.city}, {institute.state}</span>
        </div>

        {/* Exams Covered */}
        {institute.examsCovered && institute.examsCovered.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {institute.examsCovered.slice(0, 3).map((exam) => (
              <span key={exam} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-xs rounded">
                {exam}
              </span>
            ))}
            {institute.examsCovered.length > 3 && (
              <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-xs rounded">
                +{institute.examsCovered.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 mb-4 py-3 border-y dark:border-gray-700">
          <div className="text-center">
            <p className="text-lg font-bold text-gray-900 dark:text-white">{institute.totalSelections?.toLocaleString() || '-'}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Selections</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-gray-900 dark:text-white">{institute.successRate ? `${institute.successRate}%` : '-'}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Success Rate</p>
          </div>
        </div>

        {/* Rating & Fee */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <RatingStars rating={Number(institute.overallRating)} />
            <span className="text-sm font-medium">{Number(institute.overallRating).toFixed(1)}</span>
            <span className="text-xs text-gray-500 dark:text-gray-400">({institute.totalReviews})</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Fee Range</p>
            <p className="text-sm font-semibold text-gray-900 dark:text-white">{institute.feeRange || 'Contact for fees'}</p>
          </div>
          <button
            onClick={() => fetchInstituteDetails(institute.slug)}
            className="px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 transition-colors"
          >
            View Details
          </button>
        </div>
      </div>
    </motion.div>
  );

  // Featured Section
  const FeaturedSection = () => (
    <div className="mb-12">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Featured Coaching Institutes</h2>
          <p className="text-gray-500 dark:text-gray-400">Top-rated and recommended institutes</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {featuredInstitutes.map((institute) => (
          <InstituteCard key={institute.id} institute={institute} />
        ))}
      </div>
    </div>
  );

  // Detail Modal
  const DetailModal = () => {
    if (!selectedInstitute) return null;

    return (
      <AnimatePresence>
        {showDetailModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setShowDetailModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              {/* Header */}
              <div className="relative h-48 bg-gradient-to-br from-purple-600 to-indigo-700">
                {selectedInstitute.coverImage && (
                  <img 
                    src={selectedInstitute.coverImage} 
                    alt={selectedInstitute.name} 
                    className="w-full h-full object-cover opacity-50" 
                  />
                )}
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="absolute top-4 right-4 p-2 bg-white dark:bg-gray-800/10 hover:bg-white dark:bg-gray-800/20 rounded-full text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="absolute bottom-4 left-6">
                  <div className="flex items-center gap-4">
                    {selectedInstitute.logo ? (
                      <img 
                        src={selectedInstitute.logo} 
                        alt="" 
                        className="w-20 h-20 rounded-xl bg-white dark:bg-gray-800 shadow-lg dark:shadow-gray-900/30 object-cover" 
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-xl bg-white dark:bg-gray-800 shadow-lg dark:shadow-gray-900/30 flex items-center justify-center">
                        <Building2 className="w-10 h-10 text-purple-600 dark:text-purple-400" />
                      </div>
                    )}
                    <div className="text-white">
                      <h2 className="text-2xl font-bold">{selectedInstitute.name}</h2>
                      <p className="opacity-80">{selectedInstitute.tagline}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-192px)]">
                {/* Quick Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                  <div className="bg-purple-50 dark:bg-purple-900/30 rounded-xl p-4 text-center">
                    <Award className="w-8 h-8 text-purple-600 dark:text-purple-400 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {selectedInstitute.totalSelections?.toLocaleString() || '-'}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Total Selections</p>
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/30 rounded-xl p-4 text-center">
                    <TrendingUp className="w-8 h-8 text-green-600 dark:text-green-400 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {selectedInstitute.successRate ? `${selectedInstitute.successRate}%` : '-'}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Success Rate</p>
                  </div>
                  <div className="bg-yellow-50 dark:bg-yellow-900/30 rounded-xl p-4 text-center">
                    <Star className="w-8 h-8 text-yellow-600 dark:text-yellow-400 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {Number(selectedInstitute.overallRating).toFixed(1)}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{selectedInstitute.totalReviews} Reviews</p>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-900/30 rounded-xl p-4 text-center">
                    <Users className="w-8 h-8 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {selectedInstitute.totalFaculty || '-'}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Faculty Members</p>
                  </div>
                </div>

                {/* Description */}
                {selectedInstitute.description && (
                  <div className="mb-8">
                    <h3 className="text-lg font-bold mb-3">About</h3>
                    <p className="text-gray-600 dark:text-gray-300">{selectedInstitute.description}</p>
                  </div>
                )}

                {/* Contact & Location */}
                <div className="grid md:grid-cols-2 gap-8 mb-8">
                  <div>
                    <h3 className="text-lg font-bold mb-3">Contact Information</h3>
                    <div className="space-y-3">
                      {selectedInstitute.address && (
                        <div className="flex items-start gap-3">
                          <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                          <span className="text-gray-600 dark:text-gray-300">{selectedInstitute.address}</span>
                        </div>
                      )}
                      {selectedInstitute.phone && (
                        <div className="flex items-center gap-3">
                          <Phone className="w-5 h-5 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                          <a href={`tel:${selectedInstitute.phone}`} className="text-purple-600 dark:text-purple-400 hover:underline">
                            {selectedInstitute.phone}
                          </a>
                        </div>
                      )}
                      {selectedInstitute.email && (
                        <div className="flex items-center gap-3">
                          <Mail className="w-5 h-5 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                          <a href={`mailto:${selectedInstitute.email}`} className="text-purple-600 dark:text-purple-400 hover:underline">
                            {selectedInstitute.email}
                          </a>
                        </div>
                      )}
                      {selectedInstitute.website && (
                        <div className="flex items-center gap-3">
                          <Globe className="w-5 h-5 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                          <a href={selectedInstitute.website} target="_blank" rel="noopener noreferrer" className="text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1">
                            Visit Website <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold mb-3">Facilities</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {selectedInstitute.hasLibrary && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                          <CheckCircle className="w-4 h-4 text-green-500" /> Library
                        </div>
                      )}
                      {selectedInstitute.hasStudyRoom && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                          <CheckCircle className="w-4 h-4 text-green-500" /> Study Room
                        </div>
                      )}
                      {selectedInstitute.hasHostel && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                          <CheckCircle className="w-4 h-4 text-green-500" /> Hostel
                        </div>
                      )}
                      {selectedInstitute.hasAC && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                          <CheckCircle className="w-4 h-4 text-green-500" /> AC Classes
                        </div>
                      )}
                      {selectedInstitute.hasWifi && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                          <CheckCircle className="w-4 h-4 text-green-500" /> WiFi
                        </div>
                      )}
                      {selectedInstitute.hasOnlineClasses && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                          <CheckCircle className="w-4 h-4 text-green-500" /> Online Classes
                        </div>
                      )}
                      {selectedInstitute.hasVideoLectures && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                          <CheckCircle className="w-4 h-4 text-green-500" /> Video Lectures
                        </div>
                      )}
                      {selectedInstitute.hasTestSeries && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                          <CheckCircle className="w-4 h-4 text-green-500" /> Test Series
                        </div>
                      )}
                      {selectedInstitute.hasMobileApp && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                          <CheckCircle className="w-4 h-4 text-green-500" /> Mobile App
                        </div>
                      )}
                      {selectedInstitute.scholarshipAvailable && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                          <CheckCircle className="w-4 h-4 text-green-500" /> Scholarship
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Courses */}
                {selectedInstitute.courses && selectedInstitute.courses.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-lg font-bold mb-3">Courses Offered</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      {selectedInstitute.courses.map((course) => (
                        <div key={course.id} className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-semibold text-gray-900 dark:text-white">{course.name}</h4>
                              <p className="text-sm text-gray-500 dark:text-gray-400">{course.examType} • {course.duration}</p>
                            </div>
                            {course.isPopular && <Badge variant="warning">Popular</Badge>}
                          </div>
                          <div className="flex items-center justify-between mt-3">
                            <div>
                              <span className="text-lg font-bold text-gray-900 dark:text-white">₹{course.fees.toLocaleString()}</span>
                              {course.discountedFees && (
                                <span className="ml-2 text-sm text-green-600 dark:text-green-400">
                                  ₹{course.discountedFees.toLocaleString()}
                                </span>
                              )}
                            </div>
                            {course.enrollmentOpen ? (
                              <Badge variant="success">Enrollment Open</Badge>
                            ) : (
                              <Badge variant="default">Closed</Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Reviews */}
                {selectedInstitute.reviews && selectedInstitute.reviews.length > 0 && (
                  <div>
                    <h3 className="text-lg font-bold mb-3">Recent Reviews</h3>
                    <div className="space-y-4">
                      {selectedInstitute.reviews.map((review) => (
                        <div key={review.id} className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold">
                              {review.userName?.[0] || 'U'}
                            </div>
                            <div>
                              <p className="font-medium">{review.userName || 'Student'}</p>
                              <div className="flex items-center gap-2">
                                <RatingStars rating={Number(review.overallRating)} size="sm" />
                                {review.courseEnrolled && (
                                  <span className="text-xs text-gray-500 dark:text-gray-400">• {review.courseEnrolled}</span>
                                )}
                              </div>
                            </div>
                          </div>
                          {review.title && <h5 className="font-medium mb-1">{review.title}</h5>}
                          <p className="text-gray-600 dark:text-gray-300 text-sm">{review.review}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-4 mt-8 pt-6 border-t dark:border-gray-700">
                  <button
                    onClick={() => handleToggleSave(selectedInstitute.id)}
                    className={`flex-1 py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-colors ${
                      savedInstitutes.has(selectedInstitute.id)
                        ? 'bg-red-500 text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${savedInstitutes.has(selectedInstitute.id) ? 'fill-current' : ''}`} />
                    {savedInstitutes.has(selectedInstitute.id) ? 'Saved' : 'Save'}
                  </button>
                  {selectedInstitute.website && (
                    <a
                      href={selectedInstitute.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-3 bg-purple-600 text-white rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-purple-700 transition-colors"
                    >
                      Visit Website <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Helmet>
        <meta name="robots" content="noindex, follow" />
      </Helmet>
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-700 text-white">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Find Your Perfect <span className="text-yellow-300">Coaching Institute</span>
            </h1>
            <p className="text-xl text-white/80 mb-8">
              Discover top coaching institutes across India for JEE, NEET, UPSC, CAT & more
            </p>

            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
              <input
                type="text"
                placeholder="Search coaching institutes by name, city, or exam..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="w-full pl-12 pr-4 py-4 rounded-2xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-4 focus:ring-white/30 shadow-xl dark:shadow-gray-900/40"
              />
            </div>

            {/* Quick Stats */}
            <div className="flex justify-center gap-12 mt-12">
              <div>
                <p data-dynamic-region="true" className="text-3xl font-bold">{hasFetched ? `${total}+` : <span className="inline-block w-12 h-8 bg-white/20 rounded animate-pulse" aria-hidden="true" />}</p>
                <p className="text-white/70">Coaching Institutes</p>
              </div>
              <div>
                <p className="text-3xl font-bold">50+</p>
                <p className="text-white/70">Cities</p>
              </div>
              <div>
                <p className="text-3xl font-bold">20+</p>
                <p className="text-white/70">Exam Categories</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Featured Section */}
        {featuredInstitutes.length > 0 && <FeaturedSection />}

        {/* All Institutes Section */}
        <div className="mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">All Coaching Institutes</h2>
              <p data-dynamic-region="true" className="text-gray-500 dark:text-gray-400">
                {!hasFetched ? (
                  <span className="inline-block w-24 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" aria-hidden="true" />
                ) : total > 0 ? (
                  `${total} institutes found`
                ) : (
                  'Coaching Partner Directory — open for verified institute submissions'
                )}
              </p>
            </div>

            <div className="flex items-center gap-4">
              {/* Sort */}
              <select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [by, order] = e.target.value.split('-');
                  setSortBy(by);
                  setSortOrder(order);
                  setPage(1);
                }}
                className="px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
              >
                <option value="overallRating-DESC">Highest Rated</option>
                <option value="totalReviews-DESC">Most Reviewed</option>
                <option value="averageFees-ASC">Lowest Fees</option>
                <option value="averageFees-DESC">Highest Fees</option>
                <option value="nationalRank-ASC">Top Ranked</option>
                <option value="createdAt-DESC">Recently Added</option>
              </select>

              {/* Filter Toggle */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-4 py-2 border dark:border-gray-700 rounded-lg transition-colors ${
                  showFilters || activeFiltersCount > 0
                    ? 'bg-purple-50 dark:bg-purple-900/30 border-purple-300 dark:border-purple-700 text-purple-700 dark:text-purple-300'
                    : 'hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700'
                }`}
              >
                <Filter className="w-5 h-5" />
                Filters
                {activeFiltersCount > 0 && (
                  <span className="px-2 py-0.5 bg-purple-600 text-white text-xs rounded-full">
                    {activeFiltersCount}
                  </span>
                )}
                {showFilters ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Filters Panel */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 p-6 mb-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Exam Type</label>
                      <select
                        value={selectedType}
                        onChange={(e) => { setSelectedType(e.target.value); setPage(1); }}
                        className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="">All Types</option>
                        {filterOptions?.types.map(type => (
                          <option key={type.value} value={type.value}>{type.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                      <select
                        value={selectedCategory}
                        onChange={(e) => { setSelectedCategory(e.target.value); setPage(1); }}
                        className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="">All Categories</option>
                        {filterOptions?.categories.map(cat => (
                          <option key={cat.value} value={cat.value}>{cat.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">State</label>
                      <select
                        value={selectedState}
                        onChange={(e) => { setSelectedState(e.target.value); setSelectedCity(''); setPage(1); }}
                        className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="">All States</option>
                        {filterOptions?.states.map(state => (
                          <option key={state} value={state}>{state}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">City</label>
                      <select
                        value={selectedCity}
                        onChange={(e) => { setSelectedCity(e.target.value); setPage(1); }}
                        className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="">All Cities</option>
                        {filterOptions?.cities.map(city => (
                          <option key={city} value={city}>{city}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Course Mode</label>
                      <select
                        value={selectedCourseMode}
                        onChange={(e) => { setSelectedCourseMode(e.target.value); setPage(1); }}
                        className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="">All Modes</option>
                        {filterOptions?.courseModes.map(mode => (
                          <option key={mode.value} value={mode.value}>{mode.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Min Rating</label>
                      <select
                        value={minRating}
                        onChange={(e) => { setMinRating(e.target.value); setPage(1); }}
                        className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="">Any Rating</option>
                        <option value="4.5">4.5+</option>
                        <option value="4">4+</option>
                        <option value="3.5">3.5+</option>
                        <option value="3">3+</option>
                      </select>
                    </div>
                  </div>

                  {/* Checkboxes */}
                  <div className="flex flex-wrap gap-6 mt-4 pt-4 border-t dark:border-gray-700">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={hasOnline}
                        onChange={(e) => { setHasOnline(e.target.checked); setPage(1); }}
                        className="w-4 h-4 text-purple-600 dark:text-purple-400 rounded"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">Online Classes</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={hasHostel}
                        onChange={(e) => { setHasHostel(e.target.checked); setPage(1); }}
                        className="w-4 h-4 text-purple-600 dark:text-purple-400 rounded"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">Hostel Available</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={hasScholarship}
                        onChange={(e) => { setHasScholarship(e.target.checked); setPage(1); }}
                        className="w-4 h-4 text-purple-600 dark:text-purple-400 rounded"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">Scholarship Available</span>
                    </label>

                    {activeFiltersCount > 0 && (
                      <button
                        onClick={clearFilters}
                        className="ml-auto text-sm text-purple-600 dark:text-purple-400 hover:underline"
                      >
                        Clear all filters
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Loading State */}
          <div data-dynamic-region="true">
          {!hasFetched || loading ? (
            <div className="min-h-[500px] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-hidden="true">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 animate-pulse space-y-4">
                  <div className="h-40 bg-gray-200 dark:bg-gray-700 rounded-xl" />
                  <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-2/3" />
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-full" />
                </div>
              ))}
            </div>
          ) : institutes.length === 0 ? (
            <div className="py-6">
              <DirectoryProgrammeNotice
                kind="coaching"
                headingLevel="h2"
                hasActiveFilters={Boolean(
                  search || selectedType || selectedCategory || selectedCity || selectedState || selectedCourseMode || hasOnline || hasHostel || hasScholarship || minRating
                )}
                onClearFilters={clearFilters}
              />
            </div>
          ) : (
            <>
              {/* Institutes Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {institutes.map((institute) => (
                  <InstituteCard key={institute.id} institute={institute} />
                ))}
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-center gap-4 mt-12">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <div className="flex items-center gap-2">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum: number;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (page <= 3) {
                      pageNum = i + 1;
                    } else if (page >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = page - 2 + i;
                    }
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setPage(pageNum)}
                        className={`w-10 h-10 rounded-lg font-medium transition-colors ${
                          page === pageNum
                            ? 'bg-purple-600 text-white'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
     className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </div>
            </>
          )}
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      <DetailModal />
    </div>
  );
};

export default CoachingPage;
