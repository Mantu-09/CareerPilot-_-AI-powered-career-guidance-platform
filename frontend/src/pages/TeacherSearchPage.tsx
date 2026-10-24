import { Helmet } from "react-helmet-async";
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { EmptyState } from '../components/common';
import { getSEOMetadata, useSEO } from '../seo';
import { AdBannerHorizontal, AdBannerAuto } from '../components/ads/AdUnit';
import {
  Search,
  MapPin,
  Star,
  Filter,
  BookOpen,
  Clock,
  IndianRupee,
  GraduationCap,
  Video,
  Users,
  X,
  Heart,
  Phone,
  Mail,
  CheckCircle,
  Building2,
  Award,
  Calendar,
  ExternalLink,
  Bookmark,
  TrendingUp,
  MessageCircle,
  Send,
  Eye,
  ThumbsUp
} from 'lucide-react';
import { API_BASE_URL } from '../config/apiBaseUrl';

const TEACHER_API_URL = process.env.REACT_APP_TEACHER_API_URL || `${API_BASE_URL}/api/v1/teachers`;
const COACHING_API_URL = process.env.REACT_APP_COACHING_API_URL || `${API_BASE_URL}/api/v1/coaching`;
const AUTH_BASE_URL = API_BASE_URL;

// Helper function to resolve image URLs
const resolveImageUrl = (imagePath: string | null | undefined): string | null => {
  if (!imagePath) return null;
  // If it's already a full URL, return as-is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  // If it's a relative path, prepend the auth service base URL
  return `${AUTH_BASE_URL}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
};

const getInitials = (name: string): string =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

const appendInitialsFallback = (parent: HTMLElement, name: string, textSizeClass: string): void => {
  const fallback = document.createElement('div');
  fallback.className = `w-full h-full flex items-center justify-center text-white font-bold ${textSizeClass}`;
  fallback.textContent = getInitials(name);
  parent.appendChild(fallback);
};

interface Teacher {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  coaching_name?: string;
  subjects: string;
  grades: string;
  qualifications: string;
  experience_years: number;
  rating: number;
  total_reviews: number;
  bio: string;
  profile_image: string;
  cover_image?: string;
  availability: string;
  fee_range_min: number;
  fee_range_max: number;
  teaching_mode: string;
  verified: boolean;
}

interface CoachingInstitute {
  id: string;
  name: string;
  slug: string;
  city: string;
  state: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  type: string;
  category: string;
  exams_covered: string[];
  courses_offered: string[];
  overall_rating: number;
  total_reviews: number;
  established_year: number;
  cover_image: string;
  logo: string;
  description: string;
  short_description: string;
  highlights: string[];
  course_mode: string;
  has_online_classes: boolean;
  has_offline_classes: boolean;
  has_hybrid_mode: boolean;
  min_fees: number;
  max_fees: number;
  fee_range: string;
  batch_types: string[];
  batch_sizes: any;
  total_faculty: number;
  total_centers: number;
  success_rate?: number;
  total_selections?: number;
  top_rankers?: any[];
  top_100_count?: number;
  is_verified: boolean;
  is_featured: boolean;
  has_study_material: boolean;
  has_test_series: boolean;
  has_doubt_clearing: boolean;
  has_hostel: boolean;
  has_library: boolean;
  has_wifi: boolean;
  has_ac: boolean;
}

const TeacherSearchPage: React.FC = () => {
  const navigate = useNavigate();
  
  // Tab state
  const [activeTab, setActiveTab] = useState<'teachers' | 'coaching'>('teachers');

  // Teacher states
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedMode, setSelectedMode] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  
  // Rating and feedback states
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Liked teachers state with localStorage persistence
  const [likedTeachers, setLikedTeachers] = useState<Set<string>>(() => {
    if (typeof window === 'undefined') return new Set();
    const saved = localStorage.getItem('likedTeachers');
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });

  const toggleTeacherLike = (e: React.MouseEvent, teacherId: string) => {
    e.stopPropagation();
    setLikedTeachers(prev => {
      const next = new Set(prev);
      if (next.has(teacherId)) {
        next.delete(teacherId);
      } else {
        next.add(teacherId);
      }
      localStorage.setItem('likedTeachers', JSON.stringify(Array.from(next)));
      return next;
    });
  };

  // Coaching institute states
  const [coachingSearchQuery, setCoachingSearchQuery] = useState('');
  const [selectedCoachingCity, setSelectedCoachingCity] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [selectedCoachingType, setSelectedCoachingType] = useState('');
  const [selectedInstitute, setSelectedInstitute] = useState<CoachingInstitute | null>(null);
  const [savedInstitutes, setSavedInstitutes] = useState<string[]>([]);

  useSEO(
    activeTab === 'coaching'
      ? {
          ...getSEOMetadata('/coaching'),
          title: 'Best Coaching Institutes in India - CareerPilot',
          description: 'Browse coaching institutes for JEE, NEET, UPSC, CAT, SSC, and other competitive exams with filters for city, type, and success rate.'
        }
      : getSEOMetadata('/teachers')
  );

  const subjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English',
    'Hindi', 'Computer Science', 'Economics', 'Accountancy', 'History'
  ];

  const cities = ['Delhi', 'Mumbai', 'Bangalore', 'Pune', 'Hyderabad', 'Chennai', 'Kolkata', 'Gurgaon', 'Patna', 'Jaipur', 'Lucknow', 'Kota', 'Ahmedabad', 'Chandigarh', 'Bhopal'];
  
  const coachingSpecializations = [
    'IAS/UPSC', 'IIT-JEE', 'NEET', 'CAT/MBA', 'Banking', 'SSC', 'GATE', 'NDA/CDS', 'CLAT', 'Board Exams', 'Foundation', 'State PSC'
  ];

  const coachingTypes = [
    { value: '', label: 'All Types' },
    { value: 'iit_jee', label: 'IIT-JEE' },
    { value: 'neet', label: 'NEET' },
    { value: 'upsc', label: 'UPSC' },
    { value: 'cat', label: 'CAT' },
    { value: 'gate', label: 'GATE' },
    { value: 'bank', label: 'Banking' },
    { value: 'ssc', label: 'SSC' },
    { value: 'multi_exam', label: 'Multi Exam' },
  ];

  const modes = [
    { value: '', label: 'All Modes' },
    { value: 'online', label: 'Online Only' },
    { value: 'offline', label: 'Offline Only' },
    { value: 'both', label: 'Both' }
  ];

  // Coaching Institutes - fetched from API
  const [coachingInstitutes, setCoachingInstitutes] = useState<CoachingInstitute[]>([]);
  const [coachingLoading, setCoachingLoading] = useState(false);

  // Track which teachers have published promotions/success stories
  const [teacherPromotions, setTeacherPromotions] = useState<Record<string, { promotions: number; successStories: number }>>({});

  useEffect(() => {
    fetchTeachers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCity, selectedSubject, selectedMode]);

  // Fetch coaching institutes when tab changes or filters change
  useEffect(() => {
    if (activeTab === 'coaching') {
      fetchCoachingInstitutes();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, selectedCoachingCity, selectedCoachingType]);

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('type', 'teacher');
      if (selectedCity) params.append('city', selectedCity);
      if (selectedSubject) params.append('subject', selectedSubject);
      if (selectedMode) params.append('teaching_mode', selectedMode);

      const response = await axios.get(`${TEACHER_API_URL}/search?${params.toString()}`);
      const fetchedTeachers = response.data.data.teachers || [];
      setTeachers(fetchedTeachers);

      // Fetch promotion counts for each teacher (fire & forget)
      fetchedTeachers.forEach((t: Teacher) => {
        axios.get(`${TEACHER_API_URL}/${t.id}/promotions`).then(res => {
          if (res.data.success) {
            const d = res.data.data;
            setTeacherPromotions(prev => ({
              ...prev,
              [t.id]: {
                promotions: d.promotions?.length || 0,
                successStories: d.successStories?.length || 0,
              },
            }));
          }
        }).catch(() => {});
      });
    } catch (error) {
      console.error('Error fetching teachers:', error);
      // No data available
      setTeachers([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCoachingInstitutes = async () => {
    setCoachingLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCoachingCity) params.append('city', selectedCoachingCity);
      if (selectedCoachingType) params.append('type', selectedCoachingType);
      if (coachingSearchQuery) params.append('search', coachingSearchQuery);

      const response = await axios.get(`${COACHING_API_URL}/search?${params.toString()}`);
      const institutes = (response.data.data.institutes || []).map((inst: any) => ({
        ...inst,
        exams_covered: Array.isArray(inst.exams_covered) ? inst.exams_covered : [],
        courses_offered: Array.isArray(inst.courses_offered) ? inst.courses_offered : [],
        highlights: Array.isArray(inst.highlights) ? inst.highlights : [],
        batch_types: Array.isArray(inst.batch_types) ? inst.batch_types : [],
        top_rankers: Array.isArray(inst.top_rankers) ? inst.top_rankers : [],
      }));
      setCoachingInstitutes(institutes);
    } catch (error) {
      console.error('Error fetching coaching institutes:', error);
      setCoachingInstitutes([]);
    } finally {
      setCoachingLoading(false);
    }
  };

  const parseJSON = (str: string) => {
    try {
      return JSON.parse(str);
    } catch {
      return [];
    }
  };

  // Handle review submission
  const handleSubmitReview = async () => {
    if (!selectedTeacher || userRating === 0) {
      alert('Please select a rating');
      return;
    }
    
    setSubmittingReview(true);
    try {
      // TODO: Submit review to backend
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Please login to submit a review');
        setSubmittingReview(false);
        return;
      }

      await axios.post(`${TEACHER_API_URL}/${selectedTeacher.id}/reviews`, {
        rating: userRating,
        review: reviewText
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      alert('Thank you for your feedback!');
      setShowReviewForm(false);
      setUserRating(0);
      setReviewText('');
      // Refresh teacher data to show updated rating
      // fetchTeachers();
    } catch (error) {
      console.error('Error submitting review:', error);
      alert('Failed to submit review. Please try again.');
    } finally {
      setSubmittingReview(false);
    }
  };

  // Close teacher modal and reset states
  const closeTeacherModal = () => {
    setSelectedTeacher(null);
    setShowReviewForm(false);
    setUserRating(0);
    setHoverRating(0);
    setReviewText('');
  };

  // Only show verified teachers - this prevents unverified/fake accounts from appearing
  const filteredTeachers = teachers.filter(teacher => {
    // First filter: must be verified
    if (!teacher.verified) return false;
    
    // Then apply search filters
    const matchesSearch = teacher.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      parseJSON(teacher.subjects).some((s: string) => s.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesSearch;
  });

  // Filter coaching institutes (client-side text search on top of API filters)
  const filteredInstitutes = coachingInstitutes.filter(institute => {
    const matchesSearch = !coachingSearchQuery ||
      institute.name.toLowerCase().includes(coachingSearchQuery.toLowerCase()) ||
      institute.city.toLowerCase().includes(coachingSearchQuery.toLowerCase()) ||
      (institute.exams_covered || []).some((s: string) => s.toLowerCase().includes(coachingSearchQuery.toLowerCase()));
    
    const matchesCity = !selectedCoachingCity || institute.city.toLowerCase() === selectedCoachingCity.toLowerCase();
    const matchesSpecialization = !selectedSpecialization || 
      (institute.exams_covered || []).some((s: string) => s.toLowerCase().includes(selectedSpecialization.toLowerCase())) ||
      institute.category?.toLowerCase().includes(selectedSpecialization.toLowerCase());
    const matchesType = !selectedCoachingType || institute.type === selectedCoachingType;

    return matchesSearch && matchesCity && matchesSpecialization && matchesType;
  });

  const clearFilters = () => {
    setSelectedCity('');
    setSelectedSubject('');
    setSelectedMode('');
    setSearchQuery('');
  };

  const clearCoachingFilters = () => {
    setCoachingSearchQuery('');
    setSelectedCoachingCity('');
    setSelectedSpecialization('');
    setSelectedCoachingType('');
  };

  const toggleSaveInstitute = (id: string) => {
    setSavedInstitutes(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const formatFee = (min: number, max: number) => {
    if (min === 0 && max === 0) return 'Free';
    if (min >= 100000) return `₹${(min / 100000).toFixed(1)}L - ₹${(max / 100000).toFixed(1)}L`;
    return `₹${(min / 1000).toFixed(0)}K - ₹${(max / 1000).toFixed(0)}K`;
  };


  if (!loading && teachers.length === 0) {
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
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-blue-800 py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-pattern opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center text-white"
          >
            {/* Tab Switcher */}
            <div className="flex justify-center gap-4 mb-6">
              <button
                onClick={() => setActiveTab('teachers')}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                  activeTab === 'teachers'
                    ? 'bg-white dark:bg-gray-800 text-primary-600 dark:text-primary-400 shadow-lg dark:shadow-gray-900/30'
                    : 'bg-white dark:bg-gray-800/20 text-white hover:bg-white dark:bg-gray-800/30'
                }`}
              >
                <GraduationCap className="w-5 h-5" />
                Find Teachers
              </button>
              <button
                onClick={() => setActiveTab('coaching')}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                  activeTab === 'coaching'
                    ? 'bg-white dark:bg-gray-800 text-primary-600 dark:text-primary-400 shadow-lg dark:shadow-gray-900/30'
                    : 'bg-white dark:bg-gray-800/20 text-white hover:bg-white dark:bg-gray-800/30'
                }`}
              >
                <Building2 className="w-5 h-5" />
                Coaching & Tuitions
                {savedInstitutes.length > 0 && (
                  <span className="ml-1 bg-pink-500 text-white text-xs px-2 py-0.5 rounded-full">
                    {savedInstitutes.length}
                  </span>
                )}
              </button>
            </div>

            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              {activeTab === 'teachers' ? 'Find Your Perfect Teacher' : 'Find Top Coaching Institutes'}
            </h1>
            <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
              {activeTab === 'teachers' 
                ? 'Connect with expert educators who can help you excel in your studies'
                : 'Discover the best coaching centers, tuitions & academies near you'}
            </p>

            {/* Search Bar - Teachers */}
            {activeTab === 'teachers' && (
              <div className="max-w-3xl mx-auto">
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-2 shadow-xl dark:shadow-gray-900/40 flex flex-col md:flex-row gap-2">
                  <div className="flex-1 flex items-center gap-3 px-4">
                    <Search className="w-5 h-5 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search by name or subject..."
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
                      aria-label="Select City"
                    >
                      <option value="">All Cities</option>
                      {cities.map(city => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                  </div>
                  <button
                    onClick={fetchTeachers}
                    className="btn-primary m-1"
                  >
                    Search
                  </button>
                </div>
              </div>
            )}

            {/* Search Bar - Coaching */}
            {activeTab === 'coaching' && (
              <div className="max-w-4xl mx-auto">
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-2 shadow-xl dark:shadow-gray-900/40 flex flex-col md:flex-row gap-2">
                  <div className="flex-1 flex items-center gap-3 px-4">
                    <Search className="w-5 h-5 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search coaching by name or city (e.g., Drishti IAS, Allen Kota...)"
                      value={coachingSearchQuery}
                      onChange={(e) => setCoachingSearchQuery(e.target.value)}
                      className="w-full py-3 outline-none text-gray-700 dark:text-gray-300"
                    />
                  </div>
                  <div className="flex items-center gap-2 px-4 border-t dark:border-gray-700 md:border-t-0 md:border-l border-gray-200 dark:border-gray-700">
                    <MapPin className="w-5 h-5 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                    <select
                      value={selectedCoachingCity}
                      onChange={(e) => setSelectedCoachingCity(e.target.value)}
                      className="py-3 outline-none text-gray-700 dark:text-gray-300 bg-transparent cursor-pointer"
                      aria-label="Select Coaching City"
                    >
                      <option value="">All Cities</option>
                      {cities.map(city => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-2 px-4 border-t dark:border-gray-700 md:border-t-0 md:border-l border-gray-200 dark:border-gray-700">
                    <BookOpen className="w-5 h-5 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                    <select
                      value={selectedSpecialization}
                      onChange={(e) => setSelectedSpecialization(e.target.value)}
                      className="py-3 outline-none text-gray-700 dark:text-gray-300 bg-transparent cursor-pointer"
                      aria-label="Select Specialization"
                    >
                      <option value="">All Exams</option>
                      {coachingSpecializations.map(spec => (
                        <option key={spec} value={spec}>{spec}</option>
                      ))}
                    </select>
                  </div>
                  <button className="btn-primary m-1">
                    Search
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {(activeTab === 'teachers' ? [
              { value: `${filteredTeachers.length}+`, label: 'Teachers Found', icon: GraduationCap },
              { value: '50+', label: 'Subjects', icon: BookOpen },
              { value: '15+', label: 'Cities', icon: MapPin },
              { value: '4.5+', label: 'Avg Rating', icon: Star }
            ] : [
              { value: `${filteredInstitutes.length}+`, label: 'Institutes Found', icon: Building2 },
              { value: '12+', label: 'Exam Categories', icon: Award },
              { value: '15+', label: 'Cities', icon: MapPin },
              { value: `${savedInstitutes.length}`, label: 'Saved', icon: Bookmark }
            ]).map((stat, index) => (
              <div key={index} className="flex items-center justify-center gap-3">
                <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/40 rounded-xl flex items-center justify-center">
                  <stat.icon className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                </div>
                <div className="text-left">
                  <div className="text-xl font-bold text-gray-800 dark:text-gray-100">{stat.value}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</div>
                </div>
              </div>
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
            {/* Filters Sidebar - Teachers */}
            {activeTab === 'teachers' && (
              <motion.aside
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                className={`lg:w-72 ${showFilters ? 'block' : 'hidden lg:block'}`}
              >
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft p-6 sticky top-24">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                    <Filter className="w-5 h-5" />
                    Filters
                  </h3>
                  <button
                    onClick={clearFilters}
                    className="text-sm text-primary-600 dark:text-primary-400 hover:underline"
                  >
                    Clear All
                  </button>
                </div>

                {/* Subject Filter */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Subject</label>
                  <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="input-field"
                    aria-label="Subject"
                  >
                    <option value="">All Subjects</option>
                    {subjects.map(subject => (
                      <option key={subject} value={subject}>{subject}</option>
                    ))}
                  </select>
                </div>

                {/* Teaching Mode Filter */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Teaching Mode</label>
                  <div className="space-y-2">
                    {modes.map(mode => (
                      <label key={mode.value} className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="mode"
                          value={mode.value}
                          checked={selectedMode === mode.value}
                          onChange={(e) => setSelectedMode(e.target.value)}
                          className="w-4 h-4 text-primary-600 dark:text-primary-400"
                        />
                        <span className="text-gray-700 dark:text-gray-300">{mode.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="pt-6 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
                  <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
                    <Users className="w-5 h-5 text-primary-500" />
                    <span>{filteredTeachers.length} teachers found</span>
                  </div>
                </div>
              </div>
              </motion.aside>
            )}

            {/* Filters Sidebar - Coaching */}
            {activeTab === 'coaching' && (
              <motion.aside
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                className={`lg:w-72 ${showFilters ? 'block' : 'hidden lg:block'}`}
              >
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft p-6 sticky top-24">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                      <Filter className="w-5 h-5" />
                      Filters
                    </h3>
                    <button
                      onClick={clearCoachingFilters}
                      className="text-sm text-primary-600 dark:text-primary-400 hover:underline"
                    >
                      Clear All
                    </button>
                  </div>

                  {/* Institute Type */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Institute Type</label>
                    <select
                      value={selectedCoachingType}
                      onChange={(e) => setSelectedCoachingType(e.target.value)}
                      className="input-field"
                      aria-label="Institute Type"
                    >
                      {coachingTypes.map(type => (
                        <option key={type.value} value={type.value}>{type.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Specialization */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Exam/Course</label>
                    <select
                      value={selectedSpecialization}
                      onChange={(e) => setSelectedSpecialization(e.target.value)}
                      className="input-field"
                      aria-label="Exam/Course"
                    >
                      <option value="">All Exams</option>
                      {coachingSpecializations.map(spec => (
                        <option key={spec} value={spec}>{spec}</option>
                      ))}
                    </select>
                  </div>

                  {/* Popular Cities */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Popular Cities</label>
                    <div className="flex flex-wrap gap-2">
                      {['Kota', 'Delhi', 'Patna', 'Gurgaon', 'Hyderabad'].map(city => (
                        <button
                          key={city}
                          onClick={() => setSelectedCoachingCity(selectedCoachingCity === city ? '' : city)}
                          className={`px-3 py-1 rounded-full text-sm transition-all ${
                            selectedCoachingCity === city
                              ? 'bg-primary-600 text-white'
                              : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                          }`}
                        >
                          {city}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quick Stats */}
                  <div className="pt-6 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
                      <Building2 className="w-5 h-5 text-primary-500" />
                      <span>{filteredInstitutes.length} institutes found</span>
                    </div>
                  </div>
                </div>
              </motion.aside>
            )}

            {/* Results Grid - Teachers */}
            {activeTab === 'teachers' && (
              <div className="flex-1">
                {/* Mobile Filter Toggle */}
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden w-full mb-4 btn-secondary flex items-center justify-center gap-2"
                >
                  <Filter className="w-5 h-5" />
                  {showFilters ? 'Hide Filters' : 'Show Filters'}
                </button>

                {loading ? (
                  <div className="flex items-center justify-center py-20">
                    <div className="loader"></div>
                  </div>
                ) : filteredTeachers.length === 0 ? (
                  // Check if any filters are applied
                  (searchQuery || selectedCity || selectedSubject || selectedMode) ? (
                    <EmptyState
                      type="no-results"
                      title="No Teachers Found"
                      description="We couldn't find teachers matching your criteria. Try adjusting your filters or search differently."
                      icon={<GraduationCap className="w-10 h-10 text-gray-400 dark:text-gray-500 dark:text-gray-400" />}
                      onClearFilters={clearFilters}
                    />
                  ) : teachers.length === 0 ? (
                    <EmptyState
                      type="coming-soon"
                      title="Teachers Coming Soon!"
                      description="We're onboarding verified teachers and tutors in your city. Register as a teacher or check back soon!"
                      featureName="Teacher Finder"
                      launchInfo="Teachers are being verified and will be available shortly"
                    />
                  ) : (
                    <EmptyState
                      type="no-results"
                      title="No Verified Teachers Yet"
                      description="All teachers shown are verified. New applications are being processed."
                      icon={<GraduationCap className="w-10 h-10 text-gray-400 dark:text-gray-500 dark:text-gray-400" />}
                    />
                  )
                ) : (
                  <div className="grid md:grid-cols-2 gap-6">
                    {filteredTeachers.map((teacher, index) => (
                      <React.Fragment key={teacher.id}>
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        className="card-hover overflow-hidden !p-0 cursor-pointer"
                        onClick={() => setSelectedTeacher(teacher)}
                      >
                        {/* Cover Photo Banner */}
                        <div className="relative h-28 w-full">
                          {teacher.cover_image ? (
                            <img
                              src={resolveImageUrl(teacher.cover_image)!}
                              alt={`${teacher.name}'s cover`}
                              loading="lazy"
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                                target.parentElement!.classList.add('bg-gradient-to-r', 'from-primary-600', 'via-blue-600', 'to-purple-600');
                              }}
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-r from-primary-600 via-blue-600 to-purple-600" />
                          )}
                          <button 
                            onClick={(e) => toggleTeacherLike(e, teacher.id)}
                            className={`absolute top-2 right-2 p-2 rounded-full backdrop-blur-sm transition-colors ${likedTeachers.has(teacher.id) ? 'bg-red-500/80 text-white' : 'bg-white dark:bg-gray-800/30 text-white hover:bg-white dark:bg-gray-800/50'}`}
                            title={likedTeachers.has(teacher.id) ? 'Remove from favorites' : 'Add to favorites'}
                          >
                            <Heart className={`w-4 h-4 ${likedTeachers.has(teacher.id) ? 'fill-current' : ''}`} />
                          </button>
                        </div>

                        <div className="px-4 pb-4">
                        <div className="flex gap-4 -mt-8">
                          <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-gradient-to-br from-blue-500 to-indigo-600 border-2 border-white shadow-lg dark:shadow-gray-900/30 relative z-10">
                            {teacher.profile_image ? (
                              <img
                                src={resolveImageUrl(teacher.profile_image)!}
                                alt={teacher.name}
                                loading="lazy"
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  const parent = target.parentElement;
                                  target.remove();
                                  if (parent) appendInitialsFallback(parent, teacher.name, 'text-xl');
                                }}
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-white font-bold text-xl">
                                {teacher.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                              </div>
                            )}
                          </div>
                          <div className="flex-1 pt-8">
                            <div className="flex items-start justify-between">
                              <div>
                                <h3 className="font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                                  {teacher.name}
                                  {teacher.verified && (
                                    <CheckCircle className="w-4 h-4 text-blue-500" />
                                  )}
                                </h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{teacher.qualifications}</p>
                                <p className="text-sm text-primary-600 dark:text-primary-400 font-medium flex items-center gap-1 mt-0.5">
                                  <Building2 className="w-3.5 h-3.5" />
                                  {teacher.coaching_name || `${teacher.name}'s Tuition Center`}
                                </p>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-4 mt-2 text-sm text-gray-600 dark:text-gray-300">
                              <span className="flex items-center gap-1">
                                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                {teacher.rating} ({teacher.total_reviews})
                              </span>
                              <span className="flex items-center gap-1">
                                <MapPin className="w-4 h-4" />
                                {teacher.city}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          {parseJSON(teacher.subjects).slice(0, 3).map((subject: string) => (
                            <span
                              key={subject}
                              className="px-3 py-1 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-sm rounded-full"
                            >
                              {subject}
                            </span>
                          ))}
                        </div>

                        {/* Promotion / Success Story badge */}
                        {teacherPromotions[teacher.id] && (teacherPromotions[teacher.id].promotions > 0 || teacherPromotions[teacher.id].successStories > 0) && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {teacherPromotions[teacher.id].successStories > 0 && (
                              <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 text-xs font-semibold rounded-full border dark:border-gray-700 border-amber-200 dark:border-amber-800">
                                <Award className="w-3 h-3" /> Success Stories
                              </span>
                            )}
                            {teacherPromotions[teacher.id].promotions > 0 && (
                              <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs font-semibold rounded-full border dark:border-gray-700 border-blue-200 dark:border-blue-800">
                                <TrendingUp className="w-3 h-3" /> Offers Available
                              </span>
                            )}
                          </div>
                        )}

                        <div className="mt-4 pt-4 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700 flex items-center justify-between">
                          <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-300">
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {teacher.experience_years} yrs exp
                            </span>
                            <span className="flex items-center gap-1">
                              {teacher.teaching_mode === 'online' ? (
                                <Video className="w-4 h-4" />
                              ) : teacher.teaching_mode === 'offline' ? (
                                <Users className="w-4 h-4" />
                              ) : (
                                <BookOpen className="w-4 h-4" />
                              )}
                              {teacher.teaching_mode === 'both' ? 'Online & Offline' : teacher.teaching_mode}
                            </span>
                          </div>
                          <div className="text-primary-600 dark:text-primary-400 font-semibold flex items-center">
                            <IndianRupee className="w-4 h-4" />
                            {teacher.fee_range_min}-{teacher.fee_range_max}/hr
                          </div>
                        </div>

                        {/* View Details Button */}
                        <div className="mt-4 flex gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/teachers/${teacher.id}`);
                            }}
                            className="flex-1 btn-primary flex items-center justify-center gap-2 py-2"
                          >
                            <Eye className="w-4 h-4" />
                            View Details
                          </button>
                          <a
                            href={`tel:${teacher.phone}`}
                            onClick={(e) => e.stopPropagation()}
                            className="btn-secondary px-4 py-2 flex items-center justify-center"
                            title="Call teacher"
                          >
                            <Phone className="w-4 h-4" />
                          </a>
                        </div>
                        </div>
                      </motion.div>
                        {/* In-feed ad after every 8th teacher — spans both columns */}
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
            )}

            {/* Results Grid - Coaching Institutes */}
            {activeTab === 'coaching' && (
              <div className="flex-1">
                {/* Mobile Filter Toggle */}
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden w-full mb-4 btn-secondary flex items-center justify-center gap-2"
                >
                  <Filter className="w-5 h-5" />
                  {showFilters ? 'Hide Filters' : 'Show Filters'}
                </button>

                {coachingLoading ? (
                  <div className="flex items-center justify-center py-20">
                    <div className="loader"></div>
                  </div>
                ) : filteredInstitutes.length === 0 ? (
                  // Check if any filters are applied
                  (coachingSearchQuery || selectedCoachingCity || selectedSpecialization || selectedCoachingType) ? (
                    <EmptyState
                      type="no-results"
                      title="No Coaching Institutes Found"
                      description="We couldn't find institutes matching your criteria. Try adjusting your filters."
                      icon={<Building2 className="w-10 h-10 text-gray-400 dark:text-gray-500 dark:text-gray-400" />}
                      onClearFilters={clearCoachingFilters}
                    />
                  ) : (
                    <EmptyState
                      type="coming-soon"
                      title="Coaching Institutes Coming Soon!"
                      description="We're partnering with top coaching institutes across India. Check back soon for verified listings!"
                      featureName="Coaching Finder"
                      launchInfo="We're verifying coaching institutes for quality assurance"
                    />
                  )
                ) : (
                  <div className="grid gap-6">
                    {filteredInstitutes.map((institute, index) => (
                      <motion.div
                        key={institute.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.05 }}
                        className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft overflow-hidden hover:shadow-xl dark:shadow-gray-900/40 transition-all cursor-pointer"
                        onClick={() => setSelectedInstitute(institute)}
                      >
                        <div className="flex flex-col md:flex-row">
                          {/* Image / Logo */}
                          <div className="md:w-64 h-48 md:h-auto relative bg-gradient-to-br from-blue-500 to-indigo-600">
                            {institute.cover_image || institute.logo ? (
                              <img
                                src={institute.cover_image || institute.logo}
                                alt={institute.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  target.style.display = 'none';
                                }}
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-white">
                                <Building2 className="w-16 h-16 opacity-50" />
                              </div>
                            )}
                            <div className="absolute top-3 left-3">
                              <span className="px-3 py-1 rounded-full text-xs font-medium capitalize bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">
                                {institute.type?.replace(/_/g, ' ')}
                              </span>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleSaveInstitute(institute.id);
                              }}
                              className="absolute top-3 right-3 w-10 h-10 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform"
                              title={savedInstitutes.includes(institute.id) ? 'Remove from saved' : 'Save institute'}
                            >
                              <Bookmark className={`w-5 h-5 ${savedInstitutes.includes(institute.id) ? 'fill-primary-500 text-primary-500' : 'text-gray-400 dark:text-gray-500 dark:text-gray-400'}`} />
                            </button>
                          </div>

                          {/* Content */}
                          <div className="flex-1 p-6">
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  {institute.is_verified && (
                                    <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 text-xs font-medium rounded flex items-center gap-1">
                                      <CheckCircle className="w-3 h-3" /> Verified
                                    </span>
                                  )}
                                  {institute.success_rate && (
                                    <span className="px-2 py-0.5 bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300 text-xs font-medium rounded">
                                      {institute.success_rate}% Success Rate
                                    </span>
                                  )}
                                  {institute.is_featured && (
                                    <span className="px-2 py-0.5 bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 text-xs font-medium rounded">
                                      Featured
                                    </span>
                                  )}
                                </div>
                                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">{institute.name}</h3>
                                <p className="text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-1">
                                  <MapPin className="w-4 h-4" />
                                  {institute.city}, {institute.state}
                                </p>
                              </div>
                              <div className="text-right">
                                <div className="flex items-center gap-1 text-yellow-500">
                                  <Star className="w-5 h-5 fill-yellow-500" />
                                  <span className="font-bold text-gray-800 dark:text-gray-100">{institute.overall_rating || 0}</span>
                                </div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">{(institute.total_reviews || 0).toLocaleString()} reviews</p>
                              </div>
                            </div>

                            <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">{institute.short_description || institute.description}</p>

                            {/* Exams Covered */}
                            {institute.exams_covered && institute.exams_covered.length > 0 && (
                              <div className="flex flex-wrap gap-2 mb-4">
                                {institute.exams_covered.slice(0, 5).map((exam: string) => (
                                  <span key={exam} className="px-2 py-1 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-xs rounded-full">
                                    {exam}
                                  </span>
                                ))}
                                {institute.exams_covered.length > 5 && (
                                  <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-xs rounded-full">
                                    +{institute.exams_covered.length - 5} more
                                  </span>
                                )}
                              </div>
                            )}

                            {/* Quick Info */}
                            <div className="flex flex-wrap gap-4 text-sm mb-4">
                              {institute.established_year && (
                                <div className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                                  <Calendar className="w-4 h-4" />
                                  Est. {institute.established_year}
                                </div>
                              )}
                              {institute.total_faculty && (
                                <div className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                                  <Users className="w-4 h-4" />
                                  {institute.total_faculty} Faculty
                                </div>
                              )}
                              {institute.total_centers && (
                                <div className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                                  <Building2 className="w-4 h-4" />
                                  {institute.total_centers} Centers
                                </div>
                              )}
                              {institute.total_selections && (
                                <div className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                                  <Award className="w-4 h-4" />
                                  {institute.total_selections?.toLocaleString()}+ Selections
                                </div>
                              )}
                            </div>

                            {/* Footer */}
                            <div className="flex items-center justify-between pt-4 border-t dark:border-gray-700">
                              <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Fee Range</p>
                                <p className="font-bold text-primary-600 dark:text-primary-400">
                                  {institute.fee_range || formatFee(institute.min_fees || 0, institute.max_fees || 0)}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">{institute.course_mode || 'Offline'}</span>
                                <button 
                                  onClick={() => setSelectedInstitute(institute)}
                                  className="btn-primary text-sm py-2 px-4"
                                >
                                  View Details
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Teacher Detail Modal */}
      {selectedTeacher && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            {/* Cover Photo Banner in Modal */}
            <div className="relative h-36 w-full">
              {selectedTeacher.cover_image ? (
                <img
                  src={resolveImageUrl(selectedTeacher.cover_image)!}
                  alt={`${selectedTeacher.name}'s cover`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    target.parentElement!.classList.add('bg-gradient-to-r', 'from-primary-600', 'via-blue-600', 'to-purple-600');
                  }}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-r from-primary-600 via-blue-600 to-purple-600" />
              )}
              <button
                onClick={closeTeacherModal}
                className="absolute top-3 right-3 p-2 bg-white dark:bg-gray-800/30 backdrop-blur-sm hover:bg-white dark:bg-gray-800/50 rounded-full transition-colors"
                title="Close teacher details"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </div>

            <div className="px-6 pb-6">
              <div className="flex items-start gap-4 -mt-12 mb-6">
                <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0 bg-gradient-to-br from-blue-500 to-indigo-600 border-3 border-white shadow-lg dark:shadow-gray-900/30 relative z-10">
                    {selectedTeacher.profile_image ? (
                      <img
                        src={resolveImageUrl(selectedTeacher.profile_image)!}
                        alt={selectedTeacher.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          const parent = target.parentElement;
                          target.remove();
                          if (parent) appendInitialsFallback(parent, selectedTeacher.name, 'text-2xl');
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white font-bold text-2xl">
                        {selectedTeacher.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="pt-12">
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                      {selectedTeacher.name}
                      {selectedTeacher.verified && (
                        <CheckCircle className="w-5 h-5 text-blue-500" />
                      )}
                    </h2>
                    <p className="text-gray-600 dark:text-gray-300">{selectedTeacher.qualifications}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                      <span className="font-semibold">{selectedTeacher.rating}</span>
                      <span className="text-gray-500 dark:text-gray-400">({selectedTeacher.total_reviews} reviews)</span>
                    </div>
                  </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-2">About</h3>
                  <p className="text-gray-600 dark:text-gray-400">{selectedTeacher.bio}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Experience</div>
                    <div className="font-semibold text-gray-800 dark:text-gray-100">{selectedTeacher.experience_years} Years</div>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Location</div>
                    <div className="font-semibold text-gray-800 dark:text-gray-100">{selectedTeacher.city}, {selectedTeacher.state}</div>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Teaching Mode</div>
                    <div className="font-semibold text-gray-800 dark:text-gray-100 capitalize">{selectedTeacher.teaching_mode}</div>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Fee Range</div>
                    <div className="font-semibold text-gray-800 dark:text-gray-100">₹{selectedTeacher.fee_range_min} - ₹{selectedTeacher.fee_range_max}/hr</div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-2">Subjects</h3>
                  <div className="flex flex-wrap gap-2">
                    {parseJSON(selectedTeacher.subjects).map((subject: string) => (
                      <span key={subject} className="px-3 py-1 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full">
                        {subject}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Rating & Feedback Section */}
                <div className="border-t dark:border-gray-700 pt-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                      <ThumbsUp className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                      Rate & Review
                    </h3>
                    <button
                      onClick={() => setShowReviewForm(!showReviewForm)}
                      className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 dark:text-primary-300 font-medium flex items-center gap-1"
                    >
                      <MessageCircle className="w-4 h-4" />
                      {showReviewForm ? 'Cancel' : 'Write Review'}
                    </button>
                  </div>

                  {showReviewForm && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-4"
                    >
                      {/* Star Rating */}
                      <div>
                        <label className="block text-sm text-gray-600 dark:text-gray-300 mb-2">Your Rating</label>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              onClick={() => setUserRating(star)}
                              onMouseEnter={() => setHoverRating(star)}
                              onMouseLeave={() => setHoverRating(0)}
                              className="p-1 transition-transform hover:scale-110"
                              title={`Rate ${star} star${star > 1 ? 's' : ''}`}
                            >
                              <Star
                                className={`w-8 h-8 transition-colors ${
                                  star <= (hoverRating || userRating)
                                    ? 'text-yellow-500 fill-yellow-500'
                                    : 'text-gray-300'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                        {userRating > 0 && (
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            {userRating === 1 && 'Poor'}
                            {userRating === 2 && 'Fair'}
                            {userRating === 3 && 'Good'}
                            {userRating === 4 && 'Very Good'}
                            {userRating === 5 && 'Excellent'}
                          </p>
                        )}
                      </div>

                      {/* Review Text */}
                      <div>
                        <label className="block text-sm text-gray-600 dark:text-gray-300 mb-2">Your Review</label>
                        <textarea
                          value={reviewText}
                          onChange={(e) => setReviewText(e.target.value)}
                          placeholder="Share your experience with this teacher..."
                          className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                          rows={4}
                        />
                      </div>

                      {/* Submit Button */}
                      <button
                        onClick={handleSubmitReview}
                        disabled={submittingReview || userRating === 0}
                        className="w-full btn-primary flex items-center justify-center gap-2 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {submittingReview ? (
                          <>
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          <>
                            <Send className="w-5 h-5" />
                            Submit Review
                          </>
                        )}
                      </button>
                    </motion.div>
                  )}
                </div>

                <div className="flex gap-3 pt-4 border-t dark:border-gray-700">
                  <a
                    href={`tel:${selectedTeacher.phone}`}
                    className="flex-1 btn-primary flex items-center justify-center gap-2"
                  >
                    <Phone className="w-5 h-5" />
                    Call Now
                  </a>
                  <a
                    href={`mailto:${selectedTeacher.email}`}
                    className="flex-1 btn-secondary flex items-center justify-center gap-2"
                  >
                    <Mail className="w-5 h-5" />
                    Send Email
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Coaching Institute Detail Modal */}
      {selectedInstitute && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
          >
            {/* Header Image */}
            <div className="relative h-48 bg-gradient-to-r from-primary-600 to-blue-600">
              {(selectedInstitute.cover_image || selectedInstitute.logo) ? (
                <img
                  src={selectedInstitute.cover_image || selectedInstitute.logo}
                  alt={selectedInstitute.name}
                  className="w-full h-full object-cover opacity-30"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
              ) : null}
              <div className="absolute inset-0 flex items-end p-6">
                <div className="text-white">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-3 py-1 rounded-full text-xs font-medium capitalize bg-blue-500">
                      {selectedInstitute.type?.replace(/_/g, ' ')}
                    </span>
                    {selectedInstitute.category && (
                      <span className="px-3 py-1 rounded-full text-xs font-medium capitalize bg-indigo-500">
                        {selectedInstitute.category?.replace(/_/g, ' ')}
                      </span>
                    )}
                    {selectedInstitute.is_verified && (
                      <span className="flex items-center gap-1 px-2 py-1 bg-green-500 text-white text-xs font-medium rounded-full">
                        <CheckCircle className="w-3 h-3" /> Verified
                      </span>
                    )}
                  </div>
                  <h2 className="text-3xl font-bold">{selectedInstitute.name}</h2>
                  <p className="flex items-center gap-1 mt-1">
                    <MapPin className="w-4 h-4" />
                    {selectedInstitute.address || `${selectedInstitute.city}, ${selectedInstitute.state}`}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedInstitute(null)}
                className="absolute top-4 right-4 w-10 h-10 bg-white dark:bg-gray-800/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white dark:bg-gray-800/30 transition-colors"
                title="Close modal"
              >
                <X className="w-6 h-6 text-white" />
              </button>
              <button
                onClick={() => toggleSaveInstitute(selectedInstitute.id)}
                className="absolute top-4 right-16 w-10 h-10 bg-white dark:bg-gray-800/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white dark:bg-gray-800/30 transition-colors"
                title={savedInstitutes.includes(selectedInstitute.id) ? 'Remove from saved' : 'Save institute'}
              >
                <Bookmark className={`w-5 h-5 ${savedInstitutes.includes(selectedInstitute.id) ? 'fill-white text-white' : 'text-white'}`} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Stats Row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                  <div className="flex items-center justify-center gap-1 text-yellow-500 mb-1">
                    <Star className="w-5 h-5 fill-yellow-500" />
                    <span className="text-xl font-bold text-gray-800 dark:text-gray-100">{selectedInstitute.overall_rating || 0}</span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{(selectedInstitute.total_reviews || 0).toLocaleString()} reviews</p>
                </div>
                {selectedInstitute.established_year && (
                  <div className="text-center p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                    <div className="flex items-center justify-center gap-1 text-primary-600 dark:text-primary-400 mb-1">
                      <Calendar className="w-5 h-5" />
                      <span className="text-xl font-bold text-gray-800 dark:text-gray-100">{new Date().getFullYear() - selectedInstitute.established_year}</span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Years Old</p>
                  </div>
                )}
                {selectedInstitute.success_rate && (
                  <div className="text-center p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                    <div className="flex items-center justify-center gap-1 text-green-600 dark:text-green-400 mb-1">
                      <TrendingUp className="w-5 h-5" />
                      <span className="text-xl font-bold text-gray-800 dark:text-gray-100">{selectedInstitute.success_rate}%</span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Success Rate</p>
                  </div>
                )}
                {selectedInstitute.total_selections && (
                  <div className="text-center p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                    <div className="flex items-center justify-center gap-1 text-purple-600 dark:text-purple-400 mb-1">
                      <Award className="w-5 h-5" />
                      <span className="text-xl font-bold text-gray-800 dark:text-gray-100">{selectedInstitute.total_selections.toLocaleString()}+</span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Total Selections</p>
                  </div>
                )}
              </div>

              {/* Description */}
              <div>
                <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-2">About</h3>
                <p className="text-gray-600 dark:text-gray-400">{selectedInstitute.description}</p>
              </div>

              {/* Exams Covered */}
              {selectedInstitute.exams_covered && selectedInstitute.exams_covered.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-2">Exams Covered</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedInstitute.exams_covered.map((exam: string) => (
                      <span key={exam} className="px-3 py-1 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full text-sm">
                        {exam}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Courses Offered */}
              {selectedInstitute.courses_offered && selectedInstitute.courses_offered.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-2">Courses Offered</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedInstitute.courses_offered.map((course: string) => (
                      <span key={course} className="px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-sm">
                        {course}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Facilities */}
              <div>
                <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-2">Facilities</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {selectedInstitute.has_study_material && (
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm">Study Material</span>
                    </div>
                  )}
                  {selectedInstitute.has_test_series && (
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm">Test Series</span>
                    </div>
                  )}
                  {selectedInstitute.has_doubt_clearing && (
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm">Doubt Clearing</span>
                    </div>
                  )}
                  {selectedInstitute.has_library && (
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm">Library</span>
                    </div>
                  )}
                  {selectedInstitute.has_hostel && (
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm">Hostel</span>
                    </div>
                  )}
                  {selectedInstitute.has_wifi && (
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm">Wi-Fi</span>
                    </div>
                  )}
                  {selectedInstitute.has_ac && (
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm">AC Classrooms</span>
                    </div>
                  )}
                  {selectedInstitute.has_online_classes && (
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm">Online Classes</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Fee & Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                  <h4 className="text-sm text-gray-500 dark:text-gray-400 mb-1">Fee Range</h4>
                  <p className="text-xl font-bold text-primary-600 dark:text-primary-400">
                    {selectedInstitute.fee_range || formatFee(selectedInstitute.min_fees || 0, selectedInstitute.max_fees || 0)}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400">Per course/year</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                  <h4 className="text-sm text-gray-500 dark:text-gray-400 mb-1">Mode</h4>
                  <p className="text-lg font-semibold text-gray-800 dark:text-gray-100 capitalize">{selectedInstitute.course_mode || 'Offline'}</p>
                  <p className="text-xs text-gray-400">
                    {selectedInstitute.total_faculty ? `${selectedInstitute.total_faculty} Faculty Members` : 'Teaching mode'}
                  </p>
                </div>
              </div>

              {/* Contact Actions */}
              <div className="flex gap-3 pt-4 border-t dark:border-gray-700">
                {selectedInstitute.phone && (
                  <a
                    href={`tel:${selectedInstitute.phone}`}
                    className="flex-1 btn-primary flex items-center justify-center gap-2"
                  >
                    <Phone className="w-5 h-5" />
                    Call Now
                  </a>
                )}
                {selectedInstitute.email && (
                  <a
                    href={`mailto:${selectedInstitute.email}`}
                    className="flex-1 btn-secondary flex items-center justify-center gap-2"
                  >
                    <Mail className="w-5 h-5" />
                    Email
                  </a>
                )}
                {selectedInstitute.website && (
                  <a
                    href={selectedInstitute.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl py-3 flex items-center justify-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors"
                  >
                    <ExternalLink className="w-5 h-5" />
                    Website
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default TeacherSearchPage;
