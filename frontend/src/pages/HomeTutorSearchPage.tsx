import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import EmptyState from '../components/common/EmptyState';
import {
  Search,
  MapPin,
  Star,
  Filter,
  X,
  CheckCircle,
  Send,
  Eye,
  MessageCircle,
  SlidersHorizontal,
  Loader2,
  Trash2,
  Phone,
} from 'lucide-react';
import { API_BASE_URL } from '../config/apiBaseUrl';
import { getSEOMetadata, useSEO } from '../seo';

interface HomeTutor {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone: string;
  gender: string;
  profile_image?: string;
  tutor_type: string;
  current_occupation?: string;
  institution_name?: string;
  city: string;
  state: string;
  area: string;
  pincode: string;
  service_radius_km: number;
  subjects: string[];
  classes: string[];
  boards: string[];
  languages: string[];
  experience_years: number;
  highest_qualification: string;
  specializations: string[];
  hourly_rate: number;
  monthly_rate?: number;
  is_negotiable: boolean;
  demo_class_free: boolean;
  available_days: string[];
  available_time_slots: { morning?: boolean; afternoon?: boolean; evening?: boolean };
  bio: string;
  teaching_methodology?: string;
  why_choose_me?: string;
  rating: number;
  total_reviews: number;
  profile_views: number;
  verification_status: string;
}

const tutorTypeLabels: Record<string, string> = {
  student: 'College Student',
  professional: 'Professional Tutor',
  retired: 'Retired Teacher',
  homemaker: 'Homemaker',
  working: 'Working Professional'
};

const resolveImageUrl = (imagePath: string | null | undefined): string | null => {
  if (!imagePath) return null;
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  return `${API_BASE_URL}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
};

const HomeTutorSearchPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, token, isAuthenticated } = useAuth();
  useSEO(getSEOMetadata('/home-tutors'));
  
  const [tutors, setTutors] = useState<HomeTutor[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasFetched, setHasFetched] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedBoard, setSelectedBoard] = useState('');
  const [selectedTutorType, setSelectedTutorType] = useState('');
  const [selectedGender, setSelectedGender] = useState('');
  const [minRate, setMinRate] = useState('');
  const [maxRate, setMaxRate] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedTutor, setSelectedTutor] = useState<HomeTutor | null>(null);
  const [showContactModal, setShowContactModal] = useState(false);

  // Review state
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewHover, setReviewHover] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [myExistingReview, setMyExistingReview] = useState<any>(null);
  
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0
  });

  const subjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'Hindi',
    'Computer Science', 'Economics', 'Accountancy', 'Business Studies',
    'History', 'Geography', 'Political Science', 'Social Science'
  ];

  const classes = [
    'Nursery', 'LKG', 'UKG', 'Class 1-5', 'Class 6-8', 'Class 9-10',
    'Class 11-12', 'College Level', 'Competitive Exams'
  ];

  const boards = ['CBSE', 'ICSE', 'State Board', 'IB', 'IGCSE'];

  const cities = [
    'Delhi', 'Mumbai', 'Bangalore', 'Pune', 'Hyderabad', 'Chennai',
    'Kolkata', 'Gurgaon', 'Noida', 'Patna', 'Jaipur', 'Lucknow'
  ];

  const fetchTutors = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('page', pagination.page.toString());
      params.append('limit', pagination.limit.toString());
      
      if (searchQuery) params.append('search', searchQuery);
      if (selectedCity) params.append('city', selectedCity);
      if (selectedSubject) params.append('subject', selectedSubject);
      if (selectedClass) params.append('class_level', selectedClass);
      if (selectedBoard) params.append('board', selectedBoard);
      if (selectedTutorType) params.append('tutor_type', selectedTutorType);
      if (selectedGender) params.append('gender', selectedGender);
      if (minRate) params.append('min_rate', minRate);
      if (maxRate) params.append('max_rate', maxRate);

      const authToken = token || (typeof window !== 'undefined' ? window.localStorage.getItem('token') : null);
      const response = await fetch(
        `${API_BASE_URL}/api/v1/home-tutors/search?${params}`,
        authToken ? { headers: { Authorization: `Bearer ${authToken}` } } : undefined
      );
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();

      if (data.success) {
        setFetchError(false);
        setTutors(data.data.tutors || []);
        setPagination(prev => ({
          ...prev,
          total: data.data.pagination?.total ?? 0,
          totalPages: data.data.pagination?.totalPages ?? 0
        }));
      } else {
        setFetchError(true);
        setTutors([]);
      }
    } catch (_error) {
      setFetchError(true);
      setTutors([]);
    } finally {
      setLoading(false);
      setHasFetched(true);
    }
  };

  useEffect(() => {
    fetchTutors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination.page, selectedCity, selectedSubject, selectedClass, selectedBoard, selectedTutorType, selectedGender, minRate, maxRate, isAuthenticated, token]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPagination(prev => ({ ...prev, page: 1 }));
    fetchTutors();
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCity('');
    setSelectedSubject('');
    setSelectedClass('');
    setSelectedBoard('');
    setSelectedTutorType('');
    setSelectedGender('');
    setMinRate('');
    setMaxRate('');
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  // Fetch reviews for selected tutor
  const fetchReviews = async (tutorId: string) => {
    setReviewsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/home-tutors/${tutorId}/reviews?limit=50`);
      const data = await res.json();
      if (data.success) {
        setReviews(data.data.reviews);
        // Check if current user has already reviewed
        if (user) {
          const mine = data.data.reviews.find((r: any) => r.user_id === (user as any).id || r.user_id === (user as any).userId);
          if (mine) {
            setMyExistingReview(mine);
            setReviewRating(mine.rating);
            setReviewText(mine.review_text || '');
          }
        }
      }
    } catch (_err) {
      setReviews([]);
    } finally {
      setReviewsLoading(false);
    }
  };

  // When a tutor is selected, fetch their reviews
  useEffect(() => {
    if (selectedTutor) {
      setReviews([]);
      setReviewRating(0);
      setReviewHover(0);
      setReviewText('');
      setReviewMessage(null);
      setMyExistingReview(null);
      fetchReviews(selectedTutor.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTutor?.id]);

  const handleSubmitReview = async () => {
    if (!selectedTutor || reviewRating === 0) return;
    setSubmittingReview(true);
    setReviewMessage(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/home-tutors/${selectedTutor.id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ rating: reviewRating, review_text: reviewText }),
      });
      const data = await res.json();
      if (data.success) {
        setReviewMessage({ type: 'success', text: data.message });
        // Update tutor rating in local state
        setSelectedTutor(prev => prev ? {
          ...prev,
          rating: data.data.tutor_rating,
          total_reviews: data.data.tutor_total_reviews,
        } : null);
        // Refresh reviews list
        fetchReviews(selectedTutor.id);
        // Also update the tutor in the list
        setTutors(prev => prev.map(t => t.id === selectedTutor.id ? {
          ...t,
          rating: data.data.tutor_rating,
          total_reviews: data.data.tutor_total_reviews,
        } : t));
      } else {
        setReviewMessage({ type: 'error', text: data.message || 'Failed to submit review' });
      }
    } catch (err) {
      setReviewMessage({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async () => {
    if (!selectedTutor) return;
    setSubmittingReview(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/home-tutors/${selectedTutor.id}/reviews`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setReviewMessage({ type: 'success', text: 'Review deleted' });
        setMyExistingReview(null);
        setReviewRating(0);
        setReviewText('');
        setSelectedTutor(prev => prev ? {
          ...prev,
          rating: data.data.tutor_rating,
          total_reviews: data.data.tutor_total_reviews,
        } : null);
        fetchReviews(selectedTutor.id);
        setTutors(prev => prev.map(t => t.id === selectedTutor.id ? {
          ...t,
          rating: data.data.tutor_rating,
          total_reviews: data.data.tutor_total_reviews,
        } : t));
      }
    } catch (err) {
      setReviewMessage({ type: 'error', text: 'Failed to delete review' });
    } finally {
      setSubmittingReview(false);
    }
  };

  const TutorCard: React.FC<{ tutor: HomeTutor }> = ({ tutor }) => {
    const imageUrl = resolveImageUrl(tutor.profile_image);
    
    const getInitials = (name: string) => {
      const parts = name.split(' ');
      if (parts.length >= 2) {
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
      }
      return name.substring(0, 2).toUpperCase();
    };
    
    const getGradientColor = (name: string) => {
      const colors = [
        'from-blue-500 to-indigo-600',
        'from-purple-500 to-pink-600',
        'from-green-500 to-teal-600',
        'from-orange-500 to-red-600',
        'from-cyan-500 to-blue-600'
      ];
      const index = name.charCodeAt(0) % colors.length;
      return colors[index];
    };

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 hover:shadow-lg hover:border-indigo-200 dark:border-indigo-800 dark:hover:border-indigo-800 transition-all duration-300 overflow-hidden cursor-pointer group"
        onClick={() => setSelectedTutor(tutor)}
      >
        <div className="flex gap-4 p-4">
          {/* Left: Avatar */}
          <div className="flex-shrink-0 relative">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={tutor.full_name}
                className="w-16 h-16 rounded-xl object-cover ring-2 ring-gray-100 dark:ring-gray-700"
              />
            ) : (
              <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${getGradientColor(tutor.full_name)} flex items-center justify-center ring-2 ring-gray-100 dark:ring-gray-700`}>
                <span className="text-lg font-bold text-white">{getInitials(tutor.full_name)}</span>
              </div>
            )}
            {tutor.verification_status === 'approved' && (
              <div className="absolute -bottom-1 -right-1 bg-blue-500 rounded-full p-0.5 ring-2 ring-white dark:ring-gray-800">
                <CheckCircle className="w-3 h-3 text-white" />
              </div>
            )}
          </div>

          {/* Right: Info */}
          <div className="flex-1 min-w-0">
            {/* Row 1: Name + Price */}
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-gray-900 dark:text-white truncate group-hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400 transition-colors">{tutor.full_name}</h3>
                <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">{tutorTypeLabels[tutor.tutor_type] || tutor.tutor_type}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-base font-bold text-green-600 dark:text-green-400">₹{tutor.hourly_rate}<span className="text-xs font-normal text-gray-400">/hr</span></div>
                {tutor.is_negotiable && <span className="text-[10px] text-gray-400">Negotiable</span>}
              </div>
            </div>

            {/* Row 2: Location + Rating */}
            <div className="flex items-center gap-3 mt-1.5">
              <div className="flex items-center gap-1 text-gray-400 text-xs min-w-0">
                <MapPin className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">{tutor.area}, {tutor.city}</span>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <Star className="w-3 h-3 text-yellow-500 fill-current" />
                <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">{Number(tutor.rating || 0).toFixed(1)}</span>
                <span className="text-[10px] text-gray-400">({tutor.total_reviews})</span>
              </div>
            </div>

            {/* Row 3: Tags */}
            <div className="flex flex-wrap items-center gap-1 mt-2">
              {tutor.subjects.slice(0, 2).map((subject, idx) => (
                <span key={idx} className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 text-[10px] font-medium px-1.5 py-0.5 rounded">{subject}</span>
              ))}
              {tutor.subjects.length > 2 && (
                <span className="text-[10px] text-gray-400">+{tutor.subjects.length - 2}</span>
              )}
              <span className="w-px h-3 bg-gray-200 dark:bg-gray-600 mx-0.5" />
              <span className="text-[10px] text-gray-500 dark:text-gray-400">{tutor.classes.length} Classes</span>
              <span className="w-px h-3 bg-gray-200 dark:bg-gray-600 mx-0.5" />
              <span className="text-[10px] text-gray-500 dark:text-gray-400">{tutor.experience_years}y exp</span>
              {tutor.demo_class_free && (
                <>
                  <span className="w-px h-3 bg-gray-200 dark:bg-gray-600 mx-0.5" />
                  <span className="text-[10px] text-green-600 dark:text-green-400 font-medium">Free Demo</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Bottom action bar */}
        <div className="flex border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <button
            onClick={(e) => { e.stopPropagation(); setSelectedTutor(tutor); }}
            className="flex-1 py-2 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700/50 transition flex items-center justify-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5" /> View Details
          </button>
          <div className="w-px bg-gray-100 dark:bg-gray-700" />
          {isAuthenticated ? (
            tutor.phone && (
              <>
                <a
                  href={`tel:${tutor.phone}`}
                  onClick={(e) => e.stopPropagation()}
                  className="flex-1 py-2 text-xs font-medium text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 dark:bg-green-900/30 dark:hover:bg-green-900/20 transition flex items-center justify-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5" /> Call
                </a>
                <div className="w-px bg-gray-100 dark:bg-gray-700" />
              </>
            )
          ) : (
            <>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); navigate('/login'); }}
                className="flex-1 py-2 px-2 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition flex items-center justify-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5 flex-shrink-0" /> Log in to view contact details
              </button>
              <div className="w-px bg-gray-100 dark:bg-gray-700" />
            </>
          )}
          <button
            onClick={(e) => { e.stopPropagation(); setSelectedTutor(tutor); setShowContactModal(true); }}
            className="flex-1 py-2 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/20 transition flex items-center justify-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" /> Contact
          </button>
        </div>
      </motion.div>
    );
  };

  // Contact Modal
  const ContactModal: React.FC = () => {
    const [formData, setFormData] = useState({
      parent_name: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : '',
      parent_phone: '',
      parent_email: user?.email || '',
      student_name: '',
      student_class: '',
      student_board: '',
      subjects_needed: [] as string[],
      preferred_days: [] as string[],
      preferred_time: '',
      location: '',
      message: ''
    });
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!user) {
        navigate('/login', { state: { message: 'Please login to contact tutors' } });
        return;
      }

      setSubmitting(true);
      setError('');

      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/home-tutors/contact`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            tutor_id: selectedTutor?.id,
            ...formData
          })
        });

        const data = await response.json();
        if (data.success) {
          setSuccess(true);
          setTimeout(() => {
            setShowContactModal(false);
            setSuccess(false);
          }, 2000);
        } else {
          setError(data.message || 'Failed to send request');
        }
      } catch (err) {
        setError('Failed to send contact request');
      } finally {
        setSubmitting(false);
      }
    };

    if (!selectedTutor) return null;

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        onClick={() => setShowContactModal(false)}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white dark:bg-gray-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
          onClick={e => e.stopPropagation()}
        >
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">Contact {selectedTutor.full_name}</h3>
              <button
                onClick={() => setShowContactModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-full"
                title="Close contact form"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {success ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/40 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                </div>
                <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Request Sent!</h4>
                <p className="text-gray-500 dark:text-gray-400">The tutor will contact you soon.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="p-3 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg text-sm">{error}</div>
                )}

                {/* Two column layout for the form */}
                <div className="grid md:grid-cols-2 gap-x-6 gap-y-4">
                  {/* Left Column */}
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Your Name *</label>
                        <input
                          type="text"
                          required
                          value={formData.parent_name}
                          onChange={e => setFormData(prev => ({ ...prev, parent_name: e.target.value }))}
                          className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                          placeholder="Enter your name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Your Phone *</label>
                        <input
                          type="tel"
                          required
                          value={formData.parent_phone}
                          onChange={e => setFormData(prev => ({ ...prev, parent_phone: e.target.value }))}
                          className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                          placeholder="Enter phone number"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Your Email *</label>
                      <input
                        type="email"
                        required
                        value={formData.parent_email}
                        onChange={e => setFormData(prev => ({ ...prev, parent_email: e.target.value }))}
                        className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                        placeholder="Enter email address"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Student Name *</label>
                        <input
                          type="text"
                          required
                          value={formData.student_name}
                          onChange={e => setFormData(prev => ({ ...prev, student_name: e.target.value }))}
                          className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                          placeholder="Enter student name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Student Class *</label>
                        <select
                          required
                          value={formData.student_class}
                          onChange={e => setFormData(prev => ({ ...prev, student_class: e.target.value }))}
                          className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                          title="Select student class"
                        >
                          <option value="">Select Class</option>
                          {classes.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Board *</label>
                      <select
                        required
                        value={formData.student_board}
                        onChange={e => setFormData(prev => ({ ...prev, student_board: e.target.value }))}
                        className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                        title="Select board"
                      >
                        <option value="">Select Board</option>
                        {boards.map(b => <option key={b} value={b}>{b}</option>)}
                      </select>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subjects Needed *</label>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedTutor.subjects.map(subject => (
                          <button
                            key={subject}
                            type="button"
                            onClick={() => setFormData(prev => ({
                              ...prev,
                              subjects_needed: prev.subjects_needed.includes(subject)
                                ? prev.subjects_needed.filter(s => s !== subject)
                                : [...prev.subjects_needed, subject]
                            }))}
                            className={`px-2.5 py-1 rounded-full text-xs font-medium transition ${
                              formData.subjects_needed.includes(subject)
                                ? 'bg-indigo-600 text-white'
                                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                            }`}
                          >
                            {subject}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Preferred Time *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g., Morning 9-11 AM"
                          value={formData.preferred_time}
                          onChange={e => setFormData(prev => ({ ...prev, preferred_time: e.target.value }))}
                          className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Your Location *</label>
                        <input
                          type="text"
                          required
                          placeholder="Area, City"
                          value={formData.location}
                          onChange={e => setFormData(prev => ({ ...prev, location: e.target.value }))}
                          className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Message (Optional)</label>
                      <textarea
                        value={formData.message}
                        onChange={e => setFormData(prev => ({ ...prev, message: e.target.value }))}
                        className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                        rows={3}
                        placeholder="Any specific requirements..."
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Send Request
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </motion.div>
    );
  };

  // Tutor Detail Modal
  const TutorDetailModal: React.FC = () => {
    if (!selectedTutor || showContactModal) return null;
    
    const imageUrl = resolveImageUrl(selectedTutor.profile_image);
    
    const getInitials = (name: string) => {
      const parts = name.split(' ');
      if (parts.length >= 2) {
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
      }
      return name.substring(0, 2).toUpperCase();
    };
    
    const getGradientColor = (name: string) => {
      const colors = [
        'from-blue-500 to-indigo-600',
        'from-purple-500 to-pink-600',
        'from-green-500 to-teal-600',
        'from-orange-500 to-red-600',
        'from-cyan-500 to-blue-600'
      ];
      const index = name.charCodeAt(0) % colors.length;
      return colors[index];
    };

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        onClick={() => setSelectedTutor(null)}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white dark:bg-gray-800 rounded-2xl max-w-6xl w-full max-h-[92vh] overflow-y-auto"
          onClick={e => e.stopPropagation()}
        >
          {/* Cover Photo */}
          <div className="h-40 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 relative rounded-t-2xl">
            <button
              onClick={() => setSelectedTutor(null)}
              className="absolute top-4 right-4 p-2 bg-black/30 hover:bg-black/50 rounded-full text-white transition-colors z-10"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Profile Section */}
          <div className="px-6 pb-6 relative">
            {/* Profile Photo - overlapping the cover */}
            <div className="absolute -top-14 left-6">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={selectedTutor.full_name}
                  className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-xl dark:shadow-gray-900/40 ring-2 ring-gray-100"
                />
              ) : (
                <div className={`w-28 h-28 rounded-full border-4 border-white shadow-xl dark:shadow-gray-900/40 ring-2 ring-gray-100 bg-gradient-to-br ${getGradientColor(selectedTutor.full_name)} flex items-center justify-center`}>
                  <span className="text-3xl font-bold text-white">{getInitials(selectedTutor.full_name)}</span>
                </div>
              )}
            </div>

            {/* Name row with rating */}
            <div className="flex items-start justify-between pt-16">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{selectedTutor.full_name}</h2>
                  {selectedTutor.verification_status === 'approved' && (
                    <div className="bg-blue-500 rounded-full p-1" title="Verified">
                      <CheckCircle className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>
                <p className="text-indigo-600 dark:text-indigo-400 font-semibold text-base mt-0.5">{tutorTypeLabels[selectedTutor.tutor_type]}</p>
                <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400 mt-1">
                  <MapPin className="w-4 h-4" />
                  <span className="text-sm">{selectedTutor.area}, {selectedTutor.city}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1 justify-end">
                  <Star className="w-5 h-5 text-yellow-500 fill-current" />
                  <span className="text-xl font-bold text-gray-800 dark:text-gray-100">{Number(selectedTutor.rating || 0).toFixed(1)}</span>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{selectedTutor.total_reviews} reviews</p>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-4 mt-5 p-3 bg-gray-50 dark:bg-gray-900 rounded-xl">
              <div className="text-center">
                <div className="text-xl font-bold text-indigo-600 dark:text-indigo-400">{selectedTutor.experience_years}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Years Exp</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-green-600 dark:text-green-400">₹{selectedTutor.hourly_rate}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Per Hour</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-purple-600 dark:text-purple-400">{selectedTutor.subjects.length}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Subjects</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-orange-600 dark:text-orange-400">{selectedTutor.profile_views}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Views</div>
              </div>
            </div>

            {/* Features badges */}
            <div className="mt-4 flex flex-wrap gap-3">
              {selectedTutor.demo_class_free && (
                <div className="flex items-center gap-1 text-green-600 dark:text-green-400 text-sm">
                  <CheckCircle className="w-4 h-4" /> Free Demo Class
                </div>
              )}
              {selectedTutor.is_negotiable && (
                <div className="flex items-center gap-1 text-blue-600 dark:text-blue-400 text-sm">
                  <CheckCircle className="w-4 h-4" /> Fees Negotiable
                </div>
              )}
              <div className="flex items-center gap-1 text-purple-600 dark:text-purple-400 text-sm">
                <MapPin className="w-4 h-4" /> {selectedTutor.service_radius_km} km radius
              </div>
            </div>

            {/* ===== Two Column Layout ===== */}
            <div className="grid md:grid-cols-2 gap-6 mt-6">
              {/* Left Column */}
              <div className="space-y-5">
                {/* Bio */}
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-1.5">About</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{selectedTutor.bio}</p>
                </div>

                {/* Teaching Methodology */}
                {selectedTutor.teaching_methodology && (
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-1.5">Teaching Methodology</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{selectedTutor.teaching_methodology}</p>
                  </div>
                )}

                {/* Subjects */}
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-1.5">Subjects</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedTutor.subjects.map((subject, idx) => (
                      <span key={idx} className="bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 px-2.5 py-0.5 rounded-full text-xs font-medium">{subject}</span>
                    ))}
                  </div>
                </div>

                {/* Classes */}
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-1.5">Classes</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedTutor.classes.map((cls, idx) => (
                      <span key={idx} className="bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 px-2.5 py-0.5 rounded-full text-xs font-medium">{cls}</span>
                    ))}
                  </div>
                </div>

                {/* Boards */}
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-1.5">Boards</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedTutor.boards.map((board, idx) => (
                      <span key={idx} className="bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 px-2.5 py-0.5 rounded-full text-xs font-medium">{board}</span>
                    ))}
                  </div>
                </div>

                {/* Availability */}
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-1.5">Availability</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedTutor.available_days.map((day, idx) => (
                      <span key={idx} className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2.5 py-0.5 rounded-full text-xs font-medium capitalize">{day}</span>
                    ))}
                  </div>
                  <div className="flex gap-1.5 mt-2">
                    {selectedTutor.available_time_slots.morning && (
                      <span className="bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300 px-2 py-0.5 rounded text-xs">Morning</span>
                    )}
                    {selectedTutor.available_time_slots.afternoon && (
                      <span className="bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded text-xs">Afternoon</span>
                    )}
                    {selectedTutor.available_time_slots.evening && (
                      <span className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded text-xs">Evening</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column - Reviews */}
              <div>
                <div className="border dark:border-gray-700 border-gray-100 dark:border-gray-700 rounded-xl p-4">
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3 flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-500" />
                    Reviews & Ratings
                    <span className="text-sm font-normal text-gray-500 dark:text-gray-400">({selectedTutor.total_reviews})</span>
                  </h3>

                  {/* Write a Review */}
                  {user && (user as any).id !== selectedTutor.user_id && (user as any).userId !== selectedTutor.user_id ? (
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-3 mb-4">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        {myExistingReview ? 'Update your review' : 'Rate this tutor'}
                      </p>
                      <div className="flex items-center gap-1 mb-2">
                        {[1, 2, 3, 4, 5].map(star => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewRating(star)}
                            onMouseEnter={() => setReviewHover(star)}
                            onMouseLeave={() => setReviewHover(0)}
                            className="p-0.5 transition-transform hover:scale-110"
                            title={`${star} star${star > 1 ? 's' : ''}`}
                          >
                            <Star
                              className={`w-6 h-6 transition-colors ${
                                star <= (reviewHover || reviewRating)
                                  ? 'text-yellow-400 fill-yellow-400'
                                  : 'text-gray-300'
                              }`}
                            />
                          </button>
                        ))}
                        {reviewRating > 0 && (
                          <span className="ml-2 text-xs text-gray-600 dark:text-gray-300 font-medium">
                            {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][reviewRating]}
                          </span>
                        )}
                      </div>
                      <textarea
                        value={reviewText}
                        onChange={e => setReviewText(e.target.value)}
                        placeholder="Share your experience (optional)..."
                        className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                        rows={2}
                      />
                      {reviewMessage && (
                        <p className={`text-xs mt-1 ${reviewMessage.type === 'success' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                          {reviewMessage.text}
                        </p>
                      )}
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={handleSubmitReview}
                          disabled={submittingReview || reviewRating === 0}
                          className="px-3 py-1.5 bg-indigo-600 text-white text-xs rounded-lg font-medium hover:bg-indigo-700 transition disabled:opacity-50 flex items-center gap-1.5"
                        >
                          {submittingReview ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                          {myExistingReview ? 'Update' : 'Submit'}
                        </button>
                        {myExistingReview && (
                          <button
                            onClick={handleDeleteReview}
                            disabled={submittingReview}
                            className="px-3 py-1.5 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs rounded-lg font-medium hover:bg-red-100 dark:hover:bg-red-900/40 dark:bg-red-900/40 transition disabled:opacity-50 flex items-center gap-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        )}
                      </div>
                    </div>
                  ) : !user ? (
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-3 mb-4 text-center">
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        <button onClick={() => navigate('/login')} className="text-indigo-600 dark:text-indigo-400 font-medium hover:underline">Sign in</button>{' '}
                        to leave a review.
                      </p>
                    </div>
                  ) : null}

                  {/* Reviews List */}
                  {reviewsLoading ? (
                    <div className="flex items-center justify-center py-4">
                      <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
                    </div>
                  ) : reviews.length === 0 ? (
                    <div className="text-center py-4">
                      <Star className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                      <p className="text-sm text-gray-500 dark:text-gray-400">No reviews yet. Be the first!</p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                      {reviews.map((review: any) => (
                        <div key={review.id} className="border dark:border-gray-700 border-gray-100 dark:border-gray-700 rounded-lg p-3">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                                {(review.reviewer?.name || 'U').charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">{review.reviewer?.name || 'Anonymous'}</p>
                                <div className="flex items-center gap-0.5">
                                  {[1, 2, 3, 4, 5].map(s => (
                                    <Star key={s} className={`w-3 h-3 ${s <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
                                  ))}
                                </div>
                              </div>
                            </div>
                            <span className="text-xs text-gray-400">{new Date(review.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                          </div>
                          {review.review_text && (
                            <p className="text-xs text-gray-600 dark:text-gray-300 mt-1.5 leading-relaxed">{review.review_text}</p>
                          )}
                          <div className="mt-1.5 text-right">
                            <a
                              href={`/corrections?type=ugc-report&source=tutor-review&id=${encodeURIComponent(String(review.id))}`}
                              className="text-[11px] text-gray-400 hover:text-rose-600 dark:hover:text-rose-400 underline"
                            >
                              Report
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="mt-6 flex flex-wrap gap-3">
              {isAuthenticated ? (
                selectedTutor.phone && (
                  <a
                    href={`tel:${selectedTutor.phone}`}
                    className="py-3 px-5 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition flex items-center justify-center gap-2"
                  >
                    <Phone className="w-5 h-5" />
                    Call Tutor
                  </a>
                )
              ) : (
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="py-3 px-4 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-700 rounded-xl font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition flex items-center justify-center gap-2 text-sm"
                >
                  <Phone className="w-4 h-4" />
                  Log in to view contact details
                </button>
              )}
              <button
                onClick={() => setShowContactModal(true)}
                className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-5 h-5" />
                Contact Now
              </button>
              <button
                onClick={() => setSelectedTutor(null)}
                className="px-6 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition"
              >
                Close
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Helmet><meta name="robots" content="noindex, follow" /></Helmet>
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-3">Find Home Tutors Near You</h1>
            <p className="text-lg text-white/90">Subject mentors for home tuition and exam preparation</p>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-3xl mx-auto">
            <div className="flex flex-col md:flex-row gap-3 bg-white dark:bg-gray-800/10 backdrop-blur-sm rounded-2xl p-2">
              <div className="flex-1 flex items-center bg-white dark:bg-gray-800 rounded-xl px-4">
                <Search className="w-5 h-5 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by subject, name, or location..."
                  className="w-full py-3 px-3 text-gray-800 dark:text-gray-100 focus:outline-none"
                />
              </div>
              <select
                value={selectedCity}
                onChange={e => setSelectedCity(e.target.value)}
                className="px-4 py-3 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-xl focus:outline-none"
                title="Select city"
              >
                <option value="">All Cities</option>
                {cities.map(city => <option key={city} value={city}>{city}</option>)}
              </select>
              <button
                type="submit"
                className="px-8 py-3 bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 rounded-xl font-semibold hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 transition"
              >
                Search
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className={`lg:w-64 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg dark:shadow-gray-900/30 p-6 sticky top-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                  <SlidersHorizontal className="w-5 h-5" />
                  Filters
                </h3>
                <button
                  onClick={clearFilters}
                  className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Clear All
                </button>
              </div>

              <div className="space-y-4">
                {/* Subject Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Subject</label>
                  <select
                    value={selectedSubject}
                    onChange={e => setSelectedSubject(e.target.value)}
                    className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    title="Filter by subject"
                  >
                    <option value="">All Subjects</option>
                    {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                {/* Class Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Class</label>
                  <select
                    value={selectedClass}
                    onChange={e => setSelectedClass(e.target.value)}
                    className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    title="Filter by class"
                  >
                    <option value="">All Classes</option>
                    {classes.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                {/* Board Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Board</label>
                  <select
                    value={selectedBoard}
                    onChange={e => setSelectedBoard(e.target.value)}
                    className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    title="Filter by board"
                  >
                    <option value="">All Boards</option>
                    {boards.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>

                {/* Tutor Type Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Tutor Type</label>
                  <select
                    value={selectedTutorType}
                    onChange={e => setSelectedTutorType(e.target.value)}
                    className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    title="Filter by tutor type"
                  >
                    <option value="">All Types</option>
                    <option value="student">College Student</option>
                    <option value="professional">Professional</option>
                    <option value="retired">Retired Teacher</option>
                    <option value="homemaker">Homemaker</option>
                    <option value="working">Working Professional</option>
                  </select>
                </div>

                {/* Gender Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Gender</label>
                  <select
                    value={selectedGender}
                    onChange={e => setSelectedGender(e.target.value)}
                    className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    title="Filter by gender"
                  >
                    <option value="">Any</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>

                {/* Price Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Price Range (₹/hr)</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={minRate}
                      onChange={e => setMinRate(e.target.value)}
                      className="w-1/2 px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={maxRate}
                      onChange={e => setMaxRate(e.target.value)}
                      className="w-1/2 px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Become a Tutor CTA */}
              <div className="mt-6 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl">
                <h4 className="font-semibold text-gray-800 dark:text-gray-100 mb-2">Want to Teach?</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Register as a home tutor and start earning.</p>
                <button
                  onClick={() => {
                    if (user) {
                      navigate('/home-tutors/register');
                    } else {
                      navigate('/register?redirectTo=' + encodeURIComponent('/home-tutors/register'));
                    }
                  }}
                  className="w-full py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition"
                >
                  Become a Tutor
                </button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Mobile Filter Toggle */}
            <div className="lg:hidden mb-4">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="w-full py-3 bg-white dark:bg-gray-800 rounded-xl shadow flex items-center justify-center gap-2 text-gray-700 dark:text-gray-300"
              >
                <Filter className="w-5 h-5" />
                {showFilters ? 'Hide Filters' : 'Show Filters'}
              </button>
            </div>

            {/* Results Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 data-dynamic-region="true" className="text-xl font-bold text-gray-800 dark:text-gray-100">
                  {hasFetched ? (loading ? 'Searching...' : `${pagination.total} Tutors Found`) : <span className="inline-block w-36 h-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" aria-hidden="true" />}
                </h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm">Browse home tutor profiles by city and subject</p>
              </div>
            </div>

            {/* Tutors Grid (Live Data Dynamic Region) */}
            <div data-dynamic-region="true">
            {!hasFetched || loading ? (
              <div className="min-h-[500px] grid md:grid-cols-2 lg:grid-cols-3 gap-6" aria-hidden="true">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg dark:shadow-gray-900/30 p-6 animate-pulse">
                    <div className="h-24 bg-gray-200 dark:bg-gray-700 rounded-xl mb-4"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mx-auto mb-2"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mx-auto"></div>
                  </div>
                ))}
              </div>
            ) : tutors.length === 0 ? (
              // Check if any filters are applied
              (searchQuery || selectedCity || selectedSubject || selectedClass || selectedBoard || selectedTutorType || selectedGender || minRate || maxRate) ? (
                <EmptyState
                  type="no-results"
                  title="No Tutors Found"
                  description="We couldn't find tutors matching your criteria. Try adjusting your filters or search in a different location."
                  icon={<Search className="w-10 h-10 text-gray-400 dark:text-gray-500 dark:text-gray-400" />}
                  onClearFilters={clearFilters}
                  onRefresh={fetchTutors}
                />
              ) : (
                <EmptyState
                  type="no-data"
                  title={fetchError ? 'Could Not Refresh Tutor Directory' : 'No Approved Home Tutors Listed Right Now'}
                  description={
                    fetchError
                      ? 'The home tutor feed did not respond right now. Try refreshing below, or review our parent safety checklist and tutor registration guide below.'
                      : 'There are currently no approved tutor profiles visible in public search. New tutor applications undergo identity, qualification, and address review before appearing here.'
                  }
                  featureName="Home Tuition Finder"
                  onRefresh={fetchTutors}
                  actions={
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          if (user) {
                            navigate('/home-tutors/register');
                          } else {
                            navigate('/register?redirectTo=' + encodeURIComponent('/home-tutors/register'));
                          }
                        }}
                        className="px-5 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-100 font-medium rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                      >
                        Register as a Tutor
                      </button>
                      <Link
                        to="/notes"
                        className="px-5 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                      >
                        Browse Study Notes
                      </Link>
                    </>
                  }
                />
              )
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {tutors.map(tutor => (
                  <TutorCard key={tutor.id} tutor={tutor} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex justify-center mt-8 gap-2">
                {Array.from({ length: pagination.totalPages }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setPagination(prev => ({ ...prev, page: i + 1 }))}
                    className={`w-10 h-10 rounded-lg font-medium transition ${
                      pagination.page === i + 1
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
            </div>
          </div>
        </div>

        {/* Home Tuition Guidance, Safety Checklist & Review Standards */}
        <section aria-labelledby="home-tutors-guidance-heading" className="mt-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 md:p-8">
            <h2 id="home-tutors-guidance-heading" className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
              Before Choosing a Home Tutor: Verification &amp; Safety Checklist
            </h2>
            <p className="text-gray-600 dark:text-gray-300 text-sm md:text-base leading-relaxed mb-6">
              Selecting one-on-one academic tuition works best when parents, students, and educators align upfront on curriculum goals, credentials, and safe meeting practices. Review these practical checks before finalizing a tutor.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
              <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-100 dark:border-gray-700">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">1. Credentials &amp; Demo Class</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  Verify photo identification and relevant academic certificates during an introductory meeting. Request a trial session to evaluate subject clarity, board familiarity (CBSE, ICSE, State Boards, JEE, or NEET), and communication style.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-100 dark:border-gray-700">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">2. Written Fee &amp; Schedule Terms</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  Confirm hourly or monthly tuition fees, session duration, weekly frequency, reschedule policies, and advance payment rules before starting regular lessons. Avoid large multi-month upfront payments without written terms.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-100 dark:border-gray-700">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">3. Student &amp; Family Safety</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  For home visits, conduct initial meetings with a parent or guardian present and keep fee and schedule agreements documented. Direct tutor contact numbers require signing in with a CareerPilot account before display.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-100 dark:border-gray-700">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">4. How Tutors List &amp; Get Reviewed</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  Educators register through tutor onboarding with subjects, board experience, city coverage, fees, and identity, qualification, and address proof documents. Submissions start in pending status and appear publicly only after administrator approval; inaccurate reviews can be flagged for moderation.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
              <button
                type="button"
                onClick={() => {
                  if (user) {
                    navigate('/home-tutors/register');
                  } else {
                    navigate('/register?redirectTo=' + encodeURIComponent('/home-tutors/register'));
                  }
                }}
                className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition"
              >
                Register as a Home Tutor
              </button>
              <Link
                to="/notes"
                className="px-5 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-100 rounded-xl text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition"
              >
                Study Notes
              </Link>
              <Link
                to="/exam-calendar"
                className="px-5 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-100 rounded-xl text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition"
              >
                Exam Calendar
              </Link>
              <Link
                to="/guides"
                className="px-5 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-100 rounded-xl text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition"
              >
                Preparation Guides
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {selectedTutor && !showContactModal && <TutorDetailModal />}
        {showContactModal && <ContactModal />}
      </AnimatePresence>
    </div>
  );
};

export default HomeTutorSearchPage;
