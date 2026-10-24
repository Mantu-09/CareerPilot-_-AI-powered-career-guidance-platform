import { Helmet } from "react-helmet-async";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
  Search,
  MapPin,
  Star,
  Filter,
  Brain,
  IndianRupee,
  Heart as HeartIcon,
  Video,
  Users,
  X,
  Phone,
  CheckCircle,
  Briefcase,
  Award,
  MessageCircle,
  Calendar,
  Sparkles,
  Eye,
  Globe,
  Clock,
  Trash2,
  Send,
  ChevronRight,
  Languages
} from 'lucide-react';
import { API_BASE_URL } from '../config/apiBaseUrl';
import { getSEOMetadata, useSEO } from '../seo';
import { AdBannerHorizontal, AdBannerAuto } from '../components/ads/AdUnit';

interface Counselor {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  specializations: string;
  qualifications: string;
  experience_years: number;
  rating: number;
  total_reviews: number;
  bio: string;
  profile_image: string;
  availability: string;
  fee_range_min: number;
  fee_range_max: number;
  session_mode: string;
  verified: boolean;
  counseling_approach: string;
  certifications: string;
  languages: string;
  title: string;
  timezone: string;
  total_clients: number;
  total_sessions: number;
  response_time: number;
  is_online: boolean;
}

interface Review {
  id: string;
  counselorId: string;
  clientId: string;
  rating: number;
  title: string;
  review: string;
  isEdited: boolean;
  createdAt: string;
  updatedAt: string;
}

const CounselorSearchPage: React.FC = () => {
  const { user } = useAuth();
  useSEO(getSEOMetadata('/counselors'));
  const [counselors, setCounselors] = useState<Counselor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [selectedMode, setSelectedMode] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCounselor, setSelectedCounselor] = useState<Counselor | null>(null);

  // Review state
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewHover, setReviewHover] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [reviewTitle, setReviewTitle] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'reviews'>('details');

  // Booking state
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [bookingSessionType, setBookingSessionType] = useState('video');
  const [bookingAppointmentType, setBookingAppointmentType] = useState('initial_consultation');
  const [bookingNotes, setBookingNotes] = useState('');
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Liked/favorite counselors state
  const [likedCounselors, setLikedCounselors] = useState<Set<string>>(() => {
    try {
      if (typeof window === 'undefined') return new Set();
    const saved = localStorage.getItem('likedCounselors');
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  const toggleLike = (counselorId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      alert('Please sign in to save counselors');
      return;
    }
    setLikedCounselors(prev => {
      const next = new Set(prev);
      if (next.has(counselorId)) {
        next.delete(counselorId);
      } else {
        next.add(counselorId);
      }
      localStorage.setItem('likedCounselors', JSON.stringify(Array.from(next)));
      return next;
    });
  };

  const specializations = [
    'Career Counseling',
    'Academic Guidance',
    'Study Abroad',
    'Competitive Exams',
    'College Admissions',
    'Psychometric Assessment',
    'Skill Development',
    'Interview Preparation'
  ];

  const cities = ['Delhi', 'Mumbai', 'Bangalore', 'Pune', 'Hyderabad', 'Chennai', 'Kolkata'];
  const modes = [
    { value: '', label: 'All Modes' },
    { value: 'online', label: 'Online Only' },
    { value: 'offline', label: 'In-Person Only' },
    { value: 'both', label: 'Both' }
  ];

  useEffect(() => {
    fetchCounselors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCity, selectedSpecialization, selectedMode]);

  const fetchCounselors = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCity) params.append('location', selectedCity);
      if (selectedSpecialization) params.append('specialization', selectedSpecialization);
      if (selectedMode) params.append('sessionType', selectedMode);

      const response = await axios.get(`${API_BASE_URL}/api/v1/counselors/search?${params.toString()}`);
      
      // Map counselor-service response to expected format
      const counselorData = response.data.data || [];
      const mappedCounselors = counselorData.map((c: any) => ({
        id: c.id,
        name: `${c.firstName || ''} ${c.lastName || ''}`.trim() || 'Counselor',
        email: c.email || '',
        phone: c.phone || '',
        city: c.location || '',
        state: '',
        specializations: JSON.stringify(c.specializations || []),
        qualifications: c.qualifications || '',
        experience_years: c.experience || 0,
        rating: c.rating || 0,
        total_reviews: c.totalReviews || 0,
        bio: c.bio || '',
        profile_image: c.avatar || '',
        availability: JSON.stringify(c.availability || {}),
        fee_range_min: c.hourlyRate || 0,
        fee_range_max: c.hourlyRate || 0,
        session_mode: Array.isArray(c.sessionTypes) ? (c.sessionTypes.includes('online') && c.sessionTypes.includes('offline') ? 'both' : c.sessionTypes[0]) : 'both',
        verified: true,
        counseling_approach: '',
        certifications: JSON.stringify(c.certifications || []),
        languages: JSON.stringify(c.languages || []),
        title: c.title || 'Professional Counselor',
        timezone: c.timezone || 'Asia/Kolkata',
        total_clients: c.totalClients || 0,
        total_sessions: c.totalSessions || 0,
        response_time: c.responseTime || 0,
        is_online: c.isOnline || false,
      }));
      
      setCounselors(mappedCounselors);
    } catch (error) {
      console.error('Error fetching counselors:', error);
      // Return empty array if API fails - no demo data
      setCounselors([]);
    } finally {
      setLoading(false);
    }
  };

  const parseJSON = (str: string) => {
    try {
      return JSON.parse(str);
    } catch {
      return [];
    }
  };

  const filteredCounselors = counselors.filter(counselor => 
    counselor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    parseJSON(counselor.specializations).some((s: string) => s.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const clearFilters = () => {
    setSelectedCity('');
    setSelectedSpecialization('');
    setSelectedMode('');
    setSearchQuery('');
  };

  // ===== REVIEW FUNCTIONS =====
  const fetchReviews = async (counselorId: string) => {
    setReviewsLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/api/v1/counselors/${counselorId}/reviews`);
      setReviews(response.data.data || []);
    } catch (error) {
      console.error('Error fetching reviews:', error);
      setReviews([]);
    } finally {
      setReviewsLoading(false);
    }
  };

  const handleOpenDetail = (counselor: Counselor) => {
    setSelectedCounselor(counselor);
    setActiveTab('details');
    setReviewRating(0);
    setReviewHover(0);
    setReviewText('');
    setReviewTitle('');
    setShowBookingForm(false);
    setBookingSuccess(false);
    setBookingDate('');
    setBookingTime('');
    setBookingNotes('');
    fetchReviews(counselor.id);
  };

  const handleSubmitReview = async () => {
    if (!selectedCounselor || !reviewRating || !reviewText.trim()) return;
    setSubmittingReview(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Please sign in to submit a review');
        return;
      }
      await axios.post(
        `${API_BASE_URL}/api/v1/counselors/${selectedCounselor.id}/reviews`,
        { rating: reviewRating, review: reviewText.trim(), title: reviewTitle.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setReviewRating(0);
      setReviewText('');
      setReviewTitle('');
      fetchReviews(selectedCounselor.id);
      // Refresh counselor list to update ratings
      fetchCounselors();
    } catch (error: any) {
      console.error('Error submitting review:', error);
      alert(error.response?.data?.error || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!selectedCounselor) return;
    if (!window.confirm('Are you sure you want to delete your review?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(
        `${API_BASE_URL}/api/v1/counselors/${selectedCounselor.id}/reviews`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchReviews(selectedCounselor.id);
      fetchCounselors();
    } catch (error) {
      console.error('Error deleting review:', error);
      alert('Failed to delete review');
    }
  };

  const handleBookSession = async () => {
    if (!selectedCounselor || !bookingDate || !bookingTime) return;
    setBookingSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Please sign in to book a session');
        return;
      }
      await axios.post(
        `${API_BASE_URL}/api/v1/counselors/${selectedCounselor.id}/book`,
        {
          date: bookingDate,
          startTime: bookingTime,
          sessionType: bookingSessionType,
          appointmentType: bookingAppointmentType,
          notes: bookingNotes.trim(),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setBookingSuccess(true);
      setTimeout(() => {
        setShowBookingForm(false);
        setBookingSuccess(false);
        setBookingDate('');
        setBookingTime('');
        setBookingNotes('');
        setBookingSessionType('video');
        setBookingAppointmentType('initial_consultation');
      }, 3000);
    } catch (error: any) {
      console.error('Error booking session:', error);
      alert(error.response?.data?.error || 'Failed to book session. Please try again.');
    } finally {
      setBookingSubmitting(false);
    }
  };

  const renderStars = (rating: number, size: string = 'w-4 h-4') => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${size} ${star <= rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
          />
        ))}
      </div>
    );
  };


  if (!loading && counselors.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center p-4 text-center">
        <Helmet><meta name="robots" content="noindex" /></Helmet>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">We're adding verified listings soon</h2>
        <p className="text-gray-500 dark:text-gray-400 max-w-md">Our team is working hard to bring you the best options. Please check back later.</p>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero Section - Teal Theme */}
      <section className="bg-gradient-to-br from-teal-600 via-teal-700 to-emerald-800 py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-pattern opacity-10"></div>
        {/* Floating Elements */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-white dark:bg-gray-800/10 rounded-full blur-xl animate-float"></div>
        <div className="absolute bottom-10 right-20 w-32 h-32 bg-emerald-400/20 rounded-full blur-2xl animate-float" style={{ animationDelay: '1s' }}></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center text-white"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800/10 rounded-full text-sm mb-4">
              <Sparkles className="w-4 h-4" />
              Professional Career Guidance
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Find Your Career Counselor
            </h1>
            <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
              Connect with certified career counselors who can guide you towards your dream career
            </p>

            {/* Search Bar */}
            <div className="max-w-3xl mx-auto">
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-2 shadow-xl dark:shadow-gray-900/40 flex flex-col md:flex-row gap-2">
                <div className="flex-1 flex items-center gap-3 px-4">
                  <Search className="w-5 h-5 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by name or specialization..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full py-3 outline-none text-gray-700 dark:text-gray-300"
                  />
                </div>
                <div className="flex items-center gap-2 px-4 border-t dark:border-gray-700 md:border-t-0 md:border-l border-gray-200 dark:border-gray-700">
                  <MapPin className="w-5 h-5 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="py-3 outline-none text-gray-700 dark:text-gray-300 bg-transparent cursor-pointer"
                  >
                    <option value="">All Cities</option>
                    {cities.map(city => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={fetchCounselors}
                  className="btn-teal m-1"
                >
                  Search
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-white dark:bg-gray-800 border-b dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { value: 'Free', label: 'Initial Consultation' },
              { value: 'AI', label: 'Smart Matching' },
              { value: 'India', label: 'Nationwide Coverage' },
              { value: '24/7', label: 'Platform Access' }
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="text-2xl font-bold text-teal-600 dark:text-teal-400">{stat.value}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── AdSense Banner — between stats and listings ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <AdBannerHorizontal adSlot="1265536666" />
      </div>

      {/* Filters & Results */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Filters Sidebar */}
            <motion.aside
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className={`lg:w-72 ${showFilters ? 'block' : 'hidden lg:block'}`}
            >
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft p-6 sticky top-24">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                    <Filter className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                    Filters
                  </h3>
                  <button
                    onClick={clearFilters}
                    className="text-sm text-teal-600 dark:text-teal-400 hover:underline"
                  >
                    Clear All
                  </button>
                </div>

                {/* Specialization Filter */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Specialization</label>
                  <select
                    value={selectedSpecialization}
                    onChange={(e) => setSelectedSpecialization(e.target.value)}
                    className="input-field focus:ring-teal-500 focus:border-teal-500"
                  >
                    <option value="">All Specializations</option>
                    {specializations.map(spec => (
                      <option key={spec} value={spec}>{spec}</option>
                    ))}
                  </select>
                </div>

                {/* Session Mode Filter */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Session Mode</label>
                  <div className="space-y-2">
                    {modes.map(mode => (
                      <label key={mode.value} className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="mode"
                          value={mode.value}
                          checked={selectedMode === mode.value}
                          onChange={(e) => setSelectedMode(e.target.value)}
                          className="w-4 h-4 text-teal-600 dark:text-teal-400 focus:ring-teal-500"
                        />
                        <span className="text-gray-700 dark:text-gray-300">{mode.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Why Choose Us */}
                <div className="pt-6 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
                  <h4 className="font-medium text-gray-800 dark:text-gray-100 mb-3">Why Our Counselors?</h4>
                  <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-teal-500" />
                      Certified Professionals
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-teal-500" />
                      Personalized Guidance
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-teal-500" />
                      Scientific Assessment
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-teal-500" />
                      Post-Session Support
                    </li>
                  </ul>
                </div>
              </div>
            </motion.aside>

            {/* Results Grid */}
            <div className="flex-1">
              {/* Mobile Filter Toggle */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden w-full mb-4 btn-secondary flex items-center justify-center gap-2"
              >
                <Filter className="w-5 h-5" />
                {showFilters ? 'Hide Filters' : 'Show Filters'}
              </button>

              {/* Results Count */}
              <div className="flex items-center justify-between mb-6">
                <p className="text-gray-600 dark:text-gray-300">
                  Showing <span className="font-semibold text-teal-600 dark:text-teal-400">{filteredCounselors.length}</span> counselors
                </p>
              </div>

              {loading ? (
                <div className="flex items-center justify-center py-20">
                  <div className="loader"></div>
                </div>
              ) : filteredCounselors.length === 0 ? (
                <div className="text-center py-20">
                  <Brain className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">No counselors found</h3>
                  <p className="text-gray-500 dark:text-gray-400">Try adjusting your search or filters</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {filteredCounselors.map((counselor, index) => (
                    <React.Fragment key={counselor.id}>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft p-6 hover:shadow-lg dark:shadow-gray-900/30 transition-all duration-300 border-l dark:border-gray-700-4 border-teal-500"
                    >
                      <div className="flex gap-4">
                        <img
                          src={counselor.profile_image || `https://ui-avatars.com/api/?name=${encodeURIComponent(counselor.name)}&background=14b8a6&color=fff`}
                          alt={counselor.name}
                          className="w-20 h-20 rounded-xl object-cover"
                        />
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                                {counselor.name}
                                {counselor.verified && (
                                  <CheckCircle className="w-4 h-4 text-teal-500" />
                                )}
                              </h3>
                              <p className="text-sm text-gray-500 dark:text-gray-400">{counselor.qualifications}</p>
                            </div>
                            <button
                              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-full transition-colors"
                              onClick={(e) => toggleLike(counselor.id, e)}
                              title={likedCounselors.has(counselor.id) ? 'Remove from favorites' : 'Add to favorites'}
                            >
                              <HeartIcon className={`w-5 h-5 transition-colors ${
                                likedCounselors.has(counselor.id)
                                  ? 'text-red-500 fill-red-500'
                                  : 'text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-red-500'
                              }`} />
                            </button>
                          </div>
                          
                          <div className="flex items-center gap-4 mt-2 text-sm text-gray-600 dark:text-gray-300">
                            <span className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                              {counselor.rating} ({counselor.total_reviews})
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              {counselor.city}
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="mt-4 text-sm text-gray-600 dark:text-gray-300 line-clamp-2">{counselor.bio}</p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {parseJSON(counselor.specializations).slice(0, 3).map((spec: string) => (
                          <span
                            key={spec}
                            className="px-3 py-1 bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 text-sm rounded-full"
                          >
                            {spec}
                          </span>
                        ))}
                      </div>

                      <div className="mt-4 pt-4 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700 flex items-center justify-between">
                        <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-300">
                          <span className="flex items-center gap-1">
                            <Briefcase className="w-4 h-4" />
                            {counselor.experience_years} yrs exp
                          </span>
                          <span className="flex items-center gap-1">
                            {counselor.session_mode === 'online' ? (
                              <Video className="w-4 h-4" />
                            ) : counselor.session_mode === 'offline' ? (
                              <Users className="w-4 h-4" />
                            ) : (
                              <MessageCircle className="w-4 h-4" />
                            )}
                            {counselor.session_mode === 'both' ? 'Online & In-Person' : counselor.session_mode}
                          </span>
                        </div>
                        <div className="text-teal-600 dark:text-teal-400 font-semibold flex items-center">
                          <IndianRupee className="w-4 h-4" />
                          {counselor.fee_range_min}-{counselor.fee_range_max}
                        </div>
                      </div>

                      {/* View Details Button */}
                      <button
                        onClick={() => handleOpenDetail(counselor)}
                        className="mt-4 w-full bg-gradient-to-r from-teal-600 to-emerald-600 text-white py-2.5 px-4 rounded-xl font-medium hover:from-teal-700 hover:to-emerald-700 transition-all duration-300 flex items-center justify-center gap-2 shadow-md hover:shadow-lg dark:shadow-gray-900/30"
                      >
                        <Eye className="w-4 h-4" />
                        View Details & Reviews
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </motion.div>
                      {/* In-feed ad after every 8th counselor — spans both columns */}
                      {(index + 1) % 8 === 0 && (
                        <div className="md:col-span-2">
                          <AdBannerAuto adSlot="1918328690" />
                        </div>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Counselor Detail Modal */}
      <AnimatePresence>
      {selectedCounselor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedCounselor(null)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white dark:bg-gray-800 rounded-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header with Teal gradient */}
            <div className="bg-gradient-to-r from-teal-600 to-emerald-600 p-6 rounded-t-2xl relative">
              <div className="flex items-start justify-between">
                <div className="flex gap-4">
                  <img
                    src={selectedCounselor.profile_image || `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedCounselor.name)}&background=14b8a6&color=fff&size=128`}
                    alt={selectedCounselor.name}
                    className="w-24 h-24 rounded-xl object-cover border-4 border-white/30"
                  />
                  <div className="text-white">
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                      {selectedCounselor.name}
                      {selectedCounselor.verified && (
                        <CheckCircle className="w-5 h-5 text-white" />
                      )}
                    </h2>
                    <p className="text-white/80 text-sm">{selectedCounselor.title}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center gap-1.5">
                        <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                        <span className="font-semibold">{Number(selectedCounselor.rating).toFixed(1)}</span>
                        <span className="text-white/70">({selectedCounselor.total_reviews} reviews)</span>
                      </div>
                      {selectedCounselor.is_online && (
                        <span className="px-2 py-0.5 bg-green-400/20 text-green-200 text-xs rounded-full flex items-center gap-1">
                          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                          Online
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-white/70 text-sm">
                      <MapPin className="w-3.5 h-3.5" />
                      {selectedCounselor.city}{selectedCounselor.state ? `, ${selectedCounselor.state}` : ''}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedCounselor(null)}
                  className="p-2 hover:bg-white dark:bg-gray-800/20 rounded-full transition-colors text-white"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
              <div className="flex">
                <button
                  onClick={() => setActiveTab('details')}
                  className={`flex-1 py-3.5 text-sm font-semibold transition-all duration-200 border-b dark:border-gray-700-2 ${
                    activeTab === 'details'
                      ? 'text-teal-600 dark:text-teal-400 border-teal-600 bg-white dark:bg-gray-800'
                      : 'text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <span className="flex items-center justify-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    Full Details
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className={`flex-1 py-3.5 text-sm font-semibold transition-all duration-200 border-b dark:border-gray-700-2 ${
                    activeTab === 'reviews'
                      ? 'text-teal-600 dark:text-teal-400 border-teal-600 bg-white dark:bg-gray-800'
                      : 'text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <span className="flex items-center justify-center gap-2">
                    <Star className="w-4 h-4" />
                    Reviews ({reviews.length})
                  </span>
                </button>
              </div>
            </div>

            {/* Tab Content */}
            <div className="p-6">
              {activeTab === 'details' ? (
                <div className="space-y-6">
                  {/* About */}
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-2 flex items-center gap-2">
                      <MessageCircle className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                      About
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{selectedCounselor.bio || 'No bio provided.'}</p>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="bg-teal-50 dark:bg-teal-900/30 rounded-xl p-4 text-center">
                      <Briefcase className="w-5 h-5 text-teal-600 dark:text-teal-400 mx-auto mb-1" />
                      <div className="text-lg font-bold text-gray-800 dark:text-gray-100">{selectedCounselor.experience_years}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Years Exp</div>
                    </div>
                    <div className="bg-teal-50 dark:bg-teal-900/30 rounded-xl p-4 text-center">
                      <Users className="w-5 h-5 text-teal-600 dark:text-teal-400 mx-auto mb-1" />
                      <div className="text-lg font-bold text-gray-800 dark:text-gray-100">{selectedCounselor.total_clients}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Clients</div>
                    </div>
                    <div className="bg-teal-50 dark:bg-teal-900/30 rounded-xl p-4 text-center">
                      <Calendar className="w-5 h-5 text-teal-600 dark:text-teal-400 mx-auto mb-1" />
                      <div className="text-lg font-bold text-gray-800 dark:text-gray-100">{selectedCounselor.total_sessions}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Sessions</div>
                    </div>
                    <div className="bg-teal-50 dark:bg-teal-900/30 rounded-xl p-4 text-center">
                      <Star className="w-5 h-5 text-teal-600 dark:text-teal-400 mx-auto mb-1" />
                      <div className="text-lg font-bold text-gray-800 dark:text-gray-100">{Number(selectedCounselor.rating).toFixed(1)}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Rating</div>
                    </div>
                  </div>

                  {/* Info Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                      <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Location</div>
                      <div className="flex items-center gap-2 text-gray-800 dark:text-gray-100 font-medium">
                        <MapPin className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                        {selectedCounselor.city}{selectedCounselor.state ? `, ${selectedCounselor.state}` : ''}
                      </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                      <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Session Mode</div>
                      <div className="flex items-center gap-2 text-gray-800 dark:text-gray-100 font-medium capitalize">
                        <Video className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                        {selectedCounselor.session_mode === 'both' ? 'Online & In-Person' : selectedCounselor.session_mode}
                      </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                      <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Session Fee</div>
                      <div className="flex items-center gap-2 text-gray-800 dark:text-gray-100 font-medium">
                        <IndianRupee className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                        ₹{selectedCounselor.fee_range_min} - ₹{selectedCounselor.fee_range_max} / hr
                      </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                      <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Timezone</div>
                      <div className="flex items-center gap-2 text-gray-800 dark:text-gray-100 font-medium">
                        <Globe className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                        {selectedCounselor.timezone}
                      </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                      <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Email</div>
                      <div className="flex items-center gap-2 text-gray-800 dark:text-gray-100 font-medium">
                        <MessageCircle className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                        {selectedCounselor.email}
                      </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                      <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Phone</div>
                      <div className="flex items-center gap-2 text-gray-800 dark:text-gray-100 font-medium">
                        <Phone className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                        {selectedCounselor.phone || 'Not provided'}
                      </div>
                    </div>
                  </div>

                  {/* Specializations */}
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3 flex items-center gap-2">
                      <Brain className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                      Specializations
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {parseJSON(selectedCounselor.specializations).map((spec: string) => (
                        <span key={spec} className="px-3 py-1.5 bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 rounded-full text-sm font-medium">
                          {spec}
                        </span>
                      ))}
                      {parseJSON(selectedCounselor.specializations).length === 0 && (
                        <p className="text-sm text-gray-400 dark:text-gray-500 dark:text-gray-400 italic">No specializations listed</p>
                      )}
                    </div>
                  </div>

                  {/* Qualifications */}
                  {selectedCounselor.qualifications && (
                    <div>
                      <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3 flex items-center gap-2">
                        <Award className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                        Qualifications
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {(() => {
                          const quals = parseJSON(selectedCounselor.qualifications);
                          if (Array.isArray(quals) && quals.length > 0) {
                            return quals.map((q: string, i: number) => (
                              <span key={i} className="px-3 py-1.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-sm font-medium">
                                {q}
                              </span>
                            ));
                          }
                          return <span className="px-3 py-1.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-sm font-medium">{selectedCounselor.qualifications}</span>;
                        })()}
                      </div>
                    </div>
                  )}

                  {/* Certifications */}
                  {selectedCounselor.certifications && parseJSON(selectedCounselor.certifications).length > 0 && (
                    <div>
                      <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3 flex items-center gap-2">
                        <Award className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        Certifications
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {parseJSON(selectedCounselor.certifications).map((cert: string, i: number) => (
                          <span key={i} className="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 rounded-full text-sm font-medium">
                            {cert}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Languages */}
                  {selectedCounselor.languages && parseJSON(selectedCounselor.languages).length > 0 && (
                    <div>
                      <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3 flex items-center gap-2">
                        <Languages className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                        Languages
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {parseJSON(selectedCounselor.languages).map((lang: string, i: number) => (
                          <span key={i} className="px-3 py-1.5 bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 rounded-full text-sm font-medium">
                            {lang}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4 border-t dark:border-gray-700">
                    <button
                      onClick={() => {
                        if (!user) {
                          alert('Please sign in to book a session');
                          return;
                        }
                        setShowBookingForm(true);
                        setBookingSuccess(false);
                      }}
                      className="flex-1 bg-gradient-to-r from-teal-600 to-emerald-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-teal-700 hover:to-emerald-700 flex items-center justify-center gap-2 shadow-md"
                    >
                      <Calendar className="w-5 h-5" />
                      Book Session
                    </button>
                    <a
                      href={`tel:${selectedCounselor.phone}`}
                      className="flex-1 border-2 border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-300 py-3 px-4 rounded-xl font-semibold hover:bg-teal-50 dark:hover:bg-teal-900/30 dark:bg-teal-900/30 flex items-center justify-center gap-2 transition-colors"
                    >
                      <Phone className="w-5 h-5" />
                      Call Now
                    </a>
                  </div>
                </div>
              ) : (
                /* ========== REVIEWS TAB ========== */
                <div className="space-y-6">
                  {/* Rating Summary */}
                  <div className="bg-gradient-to-r from-teal-50 to-emerald-50 rounded-xl p-5 flex items-center gap-6">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-teal-700 dark:text-teal-300">{Number(selectedCounselor.rating).toFixed(1)}</div>
                      <div className="mt-1">{renderStars(Math.round(selectedCounselor.rating), 'w-5 h-5')}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">{reviews.length} review{reviews.length !== 1 ? 's' : ''}</div>
                    </div>
                    <div className="flex-1">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const count = reviews.filter(r => r.rating === star).length;
                        const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                        return (
                          <div key={star} className="flex items-center gap-2 text-sm">
                            <span className="w-3 text-gray-500 dark:text-gray-400">{star}</span>
                            <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                            <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                              <div className="h-full bg-yellow-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="w-6 text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400">{count}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Write Review Section */}
                  {user ? (
                    <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl p-5">
                      <h4 className="font-semibold text-gray-800 dark:text-gray-100 mb-3 flex items-center gap-2">
                        <Star className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                        Write a Review
                      </h4>

                      {/* Star Rating Picker */}
                      <div className="flex items-center gap-3 mb-4">
                        <span className="text-sm text-gray-600 dark:text-gray-300">Your Rating:</span>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              onMouseEnter={() => setReviewHover(star)}
                              onMouseLeave={() => setReviewHover(0)}
                              onClick={() => setReviewRating(star)}
                              className="p-0.5 transition-transform hover:scale-110"
                            >
                              <Star
                                className={`w-7 h-7 transition-colors ${
                                  star <= (reviewHover || reviewRating)
                                    ? 'text-yellow-500 fill-yellow-500'
                                    : 'text-gray-300'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                        {reviewRating > 0 && (
                          <span className="text-sm font-medium text-teal-600 dark:text-teal-400">
                            {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][reviewRating]}
                          </span>
                        )}
                      </div>

                      {/* Title */}
                      <input
                        type="text"
                        value={reviewTitle}
                        onChange={(e) => setReviewTitle(e.target.value)}
                        placeholder="Review title (optional)"
                        className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none mb-3"
                      />

                      {/* Review Text */}
                      <textarea
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        placeholder="Share your experience with this counselor..."
                        rows={3}
                        className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none resize-none mb-3"
                      />

                      <button
                        onClick={handleSubmitReview}
                        disabled={!reviewRating || !reviewText.trim() || submittingReview}
                        className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:from-teal-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all"
                      >
                        <Send className="w-4 h-4" />
                        {submittingReview ? 'Submitting...' : 'Submit Review'}
                      </button>
                    </div>
                  ) : (
                    <div className="bg-gray-50 dark:bg-gray-900 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl p-5 text-center">
                      <p className="text-gray-600 dark:text-gray-300">
                        <a href="/signin" className="text-teal-600 dark:text-teal-400 font-semibold hover:underline">Sign in</a>
                        {' '}to write a review for this counselor
                      </p>
                    </div>
                  )}

                  {/* Reviews List */}
                  <div>
                    <h4 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">All Reviews</h4>
                    {reviewsLoading ? (
                      <div className="flex justify-center py-8">
                        <div className="loader"></div>
                      </div>
                    ) : reviews.length === 0 ? (
                      <div className="text-center py-8">
                        <Star className="w-12 h-12 mx-auto text-gray-200 mb-2" />
                        <p className="text-gray-500 dark:text-gray-400">No reviews yet. Be the first to review!</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {reviews.map((rev) => (
                          <div key={rev.id} className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4 border dark:border-gray-700 border-gray-100 dark:border-gray-700">
                            <div className="flex items-start justify-between">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  {renderStars(rev.rating)}
                                  {rev.title && <span className="font-medium text-gray-800 dark:text-gray-100 text-sm">{rev.title}</span>}
                                </div>
                                <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">{rev.review}</p>
                                <div className="flex items-center gap-3 mt-2 text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400">
                                  <span className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {new Date(rev.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                                  </span>
                                  {rev.isEdited && <span className="italic">(edited)</span>}
                                </div>
                              </div>
                              {user && user.id === rev.clientId && (
                                <button
                                  onClick={() => handleDeleteReview(rev.id)}
                                  className="p-1.5 text-red-400 hover:text-red-600 dark:hover:text-red-300 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 rounded-lg transition-colors"
                                  title="Delete your review"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
      {/* Booking Form Overlay Modal */}
      {showBookingForm && selectedCounselor && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" onClick={() => setShowBookingForm(false)}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {bookingSuccess ? (
              <div className="text-center py-10 px-6">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/40 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                </div>
                <h4 className="text-xl font-bold text-green-700 dark:text-green-300 mb-2">Session Booked!</h4>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">Your appointment has been scheduled. The counselor will confirm shortly.</p>
                <button
                  onClick={() => { setShowBookingForm(false); setBookingSuccess(false); }}
                  className="px-6 py-2.5 bg-teal-600 text-white rounded-xl font-semibold hover:bg-teal-700 transition-colors"
                >
                  Done
                </button>
              </div>
            ) : (
              <div className="p-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-5">
                  <h4 className="text-lg font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                    Book a Session
                  </h4>
                  <button
                    onClick={() => setShowBookingForm(false)}
                    className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-full transition-colors"
                    title="Close booking form"
                  >
                    <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                  </button>
                </div>

                {/* Counselor name */}
                <div className="bg-teal-50 dark:bg-teal-900/30 rounded-xl p-3 mb-5 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center text-white font-bold text-sm">
                    {selectedCounselor.name?.split(' ').map((n: string) => n[0]).join('')}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">{selectedCounselor.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{selectedCounselor.title || 'Counselor'}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                  {/* Date */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">Date *</label>
                    <input
                      type="date"
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      title="Select date"
                      className="w-full px-3 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none bg-white dark:bg-gray-800"
                    />
                  </div>
                  {/* Time */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">Start Time *</label>
                    <input
                      type="time"
                      value={bookingTime}
                      onChange={(e) => setBookingTime(e.target.value)}
                      title="Select time"
                      className="w-full px-3 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none bg-white dark:bg-gray-800"
                    />
                  </div>
                  {/* Session Type */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">Session Mode</label>
                    <select
                      value={bookingSessionType}
                      onChange={(e) => setBookingSessionType(e.target.value)}
                      className="w-full px-3 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none bg-white dark:bg-gray-800"
                      title="Session mode"
                    >
                      <option value="video">Video Call</option>
                      <option value="audio">Audio Call</option>
                      <option value="chat">Chat</option>
                      <option value="in_person">In-Person</option>
                    </select>
                  </div>
                  {/* Appointment Type */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">Appointment Type</label>
                    <select
                      value={bookingAppointmentType}
                      onChange={(e) => setBookingAppointmentType(e.target.value)}
                      className="w-full px-3 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none bg-white dark:bg-gray-800"
                      title="Appointment type"
                    >
                      <option value="initial_consultation">Initial Consultation</option>
                      <option value="follow_up">Follow Up</option>
                      <option value="assessment">Assessment</option>
                      <option value="regular">Regular Session</option>
                      <option value="crisis">Crisis Support</option>
                    </select>
                  </div>
                </div>

                {/* Notes */}
                <div className="mb-4">
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">Notes (optional)</label>
                  <textarea
                    value={bookingNotes}
                    onChange={(e) => setBookingNotes(e.target.value)}
                    placeholder="Describe what you'd like to discuss in this session..."
                    rows={2}
                    className="w-full px-3 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none resize-none bg-white dark:bg-gray-800"
                  />
                </div>

                {/* Fee Info */}
                <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3 mb-5 flex items-center justify-between border dark:border-gray-700 border-gray-100 dark:border-gray-700">
                  <span className="text-sm text-gray-600 dark:text-gray-300">Session Fee (1 hr)</span>
                  <span className="text-lg font-bold text-teal-700 dark:text-teal-300 flex items-center">
                    <IndianRupee className="w-4 h-4" />
                    {selectedCounselor.fee_range_min || '500'}.00
                  </span>
                </div>

                <button
                  onClick={handleBookSession}
                  disabled={!bookingDate || !bookingTime || bookingSubmitting}
                  className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 text-white py-3 rounded-xl font-semibold hover:from-teal-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md transition-all"
                >
                  <Calendar className="w-5 h-5" />
                  {bookingSubmitting ? 'Booking...' : 'Confirm Booking'}
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}

      </AnimatePresence>
    </div>
  );
};

export default CounselorSearchPage;
