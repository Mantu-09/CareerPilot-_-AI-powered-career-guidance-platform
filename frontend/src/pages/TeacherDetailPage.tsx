import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { API_BASE_URL } from '../config/apiBaseUrl';
import { getSEOMetadata, getTeacherPageMetadata, useSEO } from '../seo';
import { trackTeacherContacted } from '../utils/analytics';

const TEACHER_API_URL = process.env.REACT_APP_TEACHER_API_URL || `${API_BASE_URL}/api/v1/teachers`;
const AUTH_BASE_URL = API_BASE_URL;

// Helper to resolve image URLs - converts relative paths to full backend URLs
const resolveImageUrl = (url: string | undefined): string => {
  if (!url) return '';
  // If already a full URL, return as is
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  // If it's an upload path, prepend auth service URL
  if (url.startsWith('/uploads/')) {
    return `${AUTH_BASE_URL}${url}`;
  }
  // If relative path, prepend auth service URL
  return `${AUTH_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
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

// Types
interface TeacherDetails {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  pincode?: string;
  coaching_name?: string;
  subjects: string;
  grades: string;
  qualifications: string;
  experience_years: number;
  rating: number;
  total_reviews: number;
  bio?: string;
  profile_image?: string;
  cover_image?: string;
  availability: string;
  fee_range_min?: number;
  fee_range_max?: number;
  teaching_mode: string;
  type: string;
  verified: boolean;
  created_at: string;
}

interface Review {
  id: string;
  student_id: string;
  student_name: string;
  rating: number;
  review_text: string;
  created_at: string;
  categories?: {
    teaching_quality: number;
    communication: number;
    punctuality: number;
    knowledge: number;
  };
}

// Helper to parse JSON safely
const parseJSON = (str: string | any): any[] => {
  if (!str) return [];
  if (Array.isArray(str)) return str;
  try {
    return JSON.parse(str);
  } catch {
    return [];
  }
};

// Helper to parse availability
const parseAvailability = (str: string | any): any => {
  if (!str) return {};
  if (typeof str === 'object') return str;
  try {
    return JSON.parse(str);
  } catch {
    return {};
  }
};

// Icons
const MapPinIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const HeartIcon = ({ filled }: { filled?: boolean }) => (
  <svg className="w-6 h-6" fill={filled ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
  </svg>
);

const ShareIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
  </svg>
);

const StarIcon = ({ filled = false }: { filled?: boolean }) => (
  <svg className={`w-5 h-5 ${filled ? 'fill-current text-yellow-400' : 'text-gray-300'}`} viewBox="0 0 20 20">
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

const VerifiedIcon = () => (
  <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
  </svg>
);

const PhoneIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
  </svg>
);

const MailIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);

const WhatsAppIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

const ClockIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const BookOpenIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
  </svg>
);

const AcademicCapIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
  </svg>
);

// Inquiry Modal Component
const InquiryModal: React.FC<{ teacher: TeacherDetails; onClose: () => void }> = ({ teacher, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    message: '',
    preferredSubject: '',
    preferredMode: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Track event
    trackTeacherContacted(teacher.id, formData.preferredSubject || 'general');
    
    setSubmitted(true);
    setSubmitting(false);
  };

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full text-center"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="text-6xl mb-4">✅</div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Inquiry Sent!</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">The teacher will contact you shortly.</p>
          <button onClick={onClose} className="px-6 py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700">
            Close
          </button>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Send Inquiry</h3>
          <button onClick={onClose} aria-label="Close inquiry form" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <p className="text-gray-600 dark:text-gray-400 mb-4">Contact {teacher.name}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500"
              placeholder="Your name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone Number *</label>
            <input
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
              className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500"
              placeholder="10-digit mobile number"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500"
              placeholder="your@email.com"
            />
          </div>

          <div>
            <label htmlFor="preferredSubject" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subject Interested In</label>
            <select
              id="preferredSubject"
              value={formData.preferredSubject}
              onChange={(e) => setFormData(prev => ({ ...prev, preferredSubject: e.target.value }))}
              className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Select subject</option>
              {parseJSON(teacher.subjects).map((subject: string) => (
                <option key={subject} value={subject}>{subject}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="preferredMode" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Preferred Mode</label>
            <select
              id="preferredMode"
              value={formData.preferredMode}
              onChange={(e) => setFormData(prev => ({ ...prev, preferredMode: e.target.value }))}
              className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Select mode</option>
              <option value="online">Online</option>
              <option value="offline">Offline (In-person)</option>
              <option value="both">Both</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Message</label>
            <textarea
              value={formData.message}
              onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
              rows={3}
              className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 resize-none"
              placeholder="Any specific requirements or questions?"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Sending...
              </>
            ) : (
              'Send Inquiry'
            )}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
};

// Main Component
const TeacherDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [teacher, setTeacher] = useState<TeacherDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'qualifications' | 'schedule' | 'location' | 'reviews' | 'promotions'>('overview');
  const [shareSuccess, setShareSuccess] = useState(false);
  
  // Similar teachers
  const [similarTeachers, setSimilarTeachers] = useState<TeacherDetails[]>([]);

  useSEO(
    teacher
      ? getTeacherPageMetadata(
          teacher.name,
          (parseJSON(teacher.subjects)?.[0] || teacher.subjects?.split(',')[0] || 'Tutor').trim(),
          teacher.city || 'India'
        )
      : getSEOMetadata('/teachers')
  );

  // Promotions state
  const [promotionData, setPromotionData] = useState<{ promotions: any[]; successStories: any[]; years: number[] }>({ promotions: [], successStories: [], years: [] });
  const [promotionLoading, setPromotionLoading] = useState(false);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [expandedPromo, setExpandedPromo] = useState<string | null>(null);

  // Carousel / Announcement bar state
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [showAnnouncementBar, setShowAnnouncementBar] = useState(true);
  const carouselTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  // Review states
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [newReview, setNewReview] = useState({
    rating: 0,
    comment: '',
    teaching_quality: 0,
    communication: 0,
    punctuality: 0,
    knowledge: 0
  });

  // Share handler
  const handleShareTeacher = async () => {
    const shareUrl = window.location.href;
    const shareTitle = teacher?.name || 'Check out this teacher';
    const shareText = `Check out ${shareTitle} on CareerPilot - ${teacher?.city}, ${teacher?.state}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          console.log('Share failed, copying to clipboard');
        }
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareSuccess(true);
      setTimeout(() => setShareSuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
      prompt('Copy this link:', shareUrl);
    }
  };

  // Fetch reviews
  const fetchReviews = useCallback(async () => {
    if (!id) return;
    setReviewsLoading(true);
    try {
      const response = await axios.get(`${TEACHER_API_URL}/${id}/reviews`);
      if (response.data.success) {
        setReviews(response.data.data.reviews || []);
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
      // Return empty array - no demo data
      setReviews([]);
    } finally {
      setReviewsLoading(false);
    }
  }, [id]);

  // Submit review
  const handleSubmitReview = async () => {
    if (!isAuthenticated || !user) {
      navigate('/login', { state: { from: `/teachers/${id}` } });
      return;
    }

    if (newReview.rating === 0 || !newReview.comment.trim()) {
      return;
    }

    setReviewSubmitting(true);
    try {
      await axios.post(`${TEACHER_API_URL}/${id}/reviews`, {
        student_id: user.id,
        rating: newReview.rating,
        review_text: newReview.comment,
        categories: {
          teaching_quality: newReview.teaching_quality,
          communication: newReview.communication,
          punctuality: newReview.punctuality,
          knowledge: newReview.knowledge
        }
      });
      
      await fetchReviews();
      setShowReviewForm(false);
      setNewReview({ rating: 0, comment: '', teaching_quality: 0, communication: 0, punctuality: 0, knowledge: 0 });
    } catch (error) {
      console.error('Error submitting review:', error);
      alert('Failed to submit review. Please try again.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  // Handle write review click
  const handleWriteReviewClick = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/teachers/${id}` } });
      return;
    }
    setShowReviewForm(!showReviewForm);
  };

  // Fetch similar teachers
  const fetchSimilarTeachers = useCallback(async (teacherData: TeacherDetails) => {
    try {
      const subjects = parseJSON(teacherData.subjects);
      const response = await axios.get(`${TEACHER_API_URL}/search`, {
        params: {
          city: teacherData.city,
          subject: subjects[0],
          limit: 4
        }
      });
      if (response.data.success) {
        setSimilarTeachers(response.data.data.teachers.filter((t: TeacherDetails) => t.id !== teacherData.id).slice(0, 3));
      }
    } catch (error) {
      console.error('Error fetching similar teachers:', error);
    }
  }, []);

  useEffect(() => {
    const fetchTeacher = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`${TEACHER_API_URL}/${id}`);
        if (response.data.success) {
          setTeacher(response.data.data);
          fetchSimilarTeachers(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching teacher:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchTeacher();
      fetchReviews();

      // Fetch promotions
      setPromotionLoading(true);
      axios.get(`${TEACHER_API_URL}/${id}/promotions`).then(res => {
        if (res.data.success) {
          setPromotionData(res.data.data);
          if (res.data.data.years?.length > 0) setSelectedYear(res.data.data.years[0]);
        }
      }).catch(() => {}).finally(() => setPromotionLoading(false));
    }
  }, [id, fetchReviews, fetchSimilarTeachers]);

  // Auto-slide carousel for promotions
  const allPromoSlides = [...promotionData.promotions, ...promotionData.successStories];
  useEffect(() => {
    if (allPromoSlides.length <= 1) return;
    carouselTimer.current = setInterval(() => {
      setCarouselIndex(prev => (prev + 1) % allPromoSlides.length);
    }, 5000);
    return () => { if (carouselTimer.current) clearInterval(carouselTimer.current); };
  }, [allPromoSlides.length]);

  const carouselPrev = () => setCarouselIndex(prev => (prev - 1 + allPromoSlides.length) % allPromoSlides.length);
  const carouselNext = () => setCarouselIndex(prev => (prev + 1) % allPromoSlides.length);

  // Gradient colors for ad cards
  const adCardGradients = [
    'from-violet-500 to-purple-600',
    'from-emerald-500 to-green-600',
    'from-rose-500 to-red-600',
    'from-blue-500 to-indigo-600',
    'from-amber-500 to-orange-600',
    'from-cyan-500 to-teal-600',
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 animate-pulse">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-xl mb-8" />
          <div className="grid grid-cols-3 gap-8">
            <div className="col-span-2 space-y-4">
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
              <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded" />
            </div>
            <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!teacher) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😔</div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Teacher Not Found</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">The teacher you're looking for doesn't exist or has been removed.</p>
          <Link to="/teachers" className="px-6 py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700">
            Browse Teachers
          </Link>
        </div>
      </div>
    );
  }

  const subjects = parseJSON(teacher.subjects);
  const grades = parseJSON(teacher.grades);
  const availability = parseAvailability(teacher.availability);

  const teachingModeLabel = {
    online: { label: 'Online Only', icon: '💻', color: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300' },
    offline: { label: 'In-Person Only', icon: '🏠', color: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300' },
    both: { label: 'Online & In-Person', icon: '🔄', color: 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300' },
  };

  const currentMode = teachingModeLabel[teacher.teaching_mode as keyof typeof teachingModeLabel] || teachingModeLabel.both;

  // Calculate average category ratings from reviews
  const avgCategories = reviews.length > 0 ? {
    teaching_quality: reviews.reduce((sum, r) => sum + (r.categories?.teaching_quality || 0), 0) / reviews.length,
    communication: reviews.reduce((sum, r) => sum + (r.categories?.communication || 0), 0) / reviews.length,
    punctuality: reviews.reduce((sum, r) => sum + (r.categories?.punctuality || 0), 0) / reviews.length,
    knowledge: reviews.reduce((sum, r) => sum + (r.categories?.knowledge || 0), 0) / reviews.length,
  } : { teaching_quality: 0, communication: 0, punctuality: 0, knowledge: 0 };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* ═══════ Top Announcement Bar (like the screenshot) ═══════ */}
      {showAnnouncementBar && promotionData.promotions.length > 0 && (
        <div className="bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-600 text-white">
          <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="bg-white dark:bg-gray-800/20 text-white text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                ⚡ NEW
              </span>
              <span className="text-sm font-medium">
                🎉 {promotionData.promotions[0].title}
                {promotionData.promotions[0].highlights && (
                  <span className="hidden sm:inline"> — {promotionData.promotions[0].highlights}</span>
                )}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setActiveTab('promotions')}
                className="bg-white dark:bg-gray-800 text-purple-700 dark:text-purple-300 text-xs font-bold px-4 py-1.5 rounded-full hover:bg-purple-50 dark:hover:bg-purple-900/30 dark:bg-purple-900/30 transition-colors whitespace-nowrap"
              >
                View Offers
              </button>
              <button
                onClick={() => setShowAnnouncementBar(false)}
                className="text-white/70 hover:text-white transition-colors"
                aria-label="Dismiss announcement"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Breadcrumb */}
      <div className="bg-white dark:bg-gray-800 border-b dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <nav className="flex items-center gap-2 text-sm">
            <Link to="/" className="text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-300 dark:text-primary-400">Home</Link>
            <span className="text-gray-400">/</span>
            <Link to="/teachers" className="text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-300 dark:text-primary-400">Find Teachers</Link>
            <span className="text-gray-400">/</span>
            <Link to={`/teachers?city=${teacher.city}`} className="text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-300 dark:text-primary-400">{teacher.city}</Link>
            <span className="text-gray-400">/</span>
            <span className="text-gray-900 dark:text-white">{teacher.name}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header Section - LinkedIn Style */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg dark:shadow-gray-900/30 overflow-hidden mb-8">
          {/* Cover/Banner Image - Like LinkedIn */}
          <div className="relative h-48 md:h-56 lg:h-64">
            {teacher.cover_image ? (
              <img
                src={resolveImageUrl(teacher.cover_image)}
                alt={`${teacher.name}'s coaching center`}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-r from-primary-600 via-blue-600 to-purple-600" />
            )}
          </div>
          
          <div className="px-6 pb-6">
            <div className="flex flex-col md:flex-row gap-6 -mt-20 md:-mt-24">
              {/* Profile Image - Overlapping cover */}
              <div className="relative z-10">
                <div className="w-36 h-36 md:w-44 md:h-44 rounded-2xl overflow-hidden border-4 border-white shadow-xl dark:shadow-gray-900/40 bg-gradient-to-br from-blue-500 to-indigo-600">
                  {teacher.profile_image ? (
                    <img
                      src={resolveImageUrl(teacher.profile_image)!}
                      alt={teacher.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        const parent = target.parentElement;
                        target.remove();
                        if (parent) appendInitialsFallback(parent, teacher.name, 'text-4xl');
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white font-bold text-4xl">
                      {teacher.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>
                {teacher.verified && (
                  <div className="absolute -bottom-2 -right-2 bg-white dark:bg-gray-800 rounded-full p-1.5 shadow-lg dark:shadow-gray-900/30">
                    <div className="bg-blue-500 rounded-full p-1.5">
                      <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                )}
              </div>

              {/* Basic Info */}
              <div className="flex-1 pt-24 md:pt-28">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">{teacher.name}</h1>
                      {teacher.verified && <VerifiedIcon />}
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-1">{teacher.qualifications}</p>
                    <p className="text-primary-600 dark:text-primary-400 font-medium flex items-center gap-2 mb-2">
                      <span className="text-lg">🏫</span>
                      {teacher.coaching_name || `${teacher.name}'s Tuition Center`}
                    </p>
                    <p className="text-gray-500 dark:text-gray-400 flex items-center gap-2 mb-3">
                      <MapPinIcon />
                      {teacher.city}, {teacher.state}
                      {teacher.pincode && ` - ${teacher.pincode}`}
                    </p>
                    
                    <div className="flex flex-wrap items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${currentMode.color}`}>
                        {currentMode.icon} {currentMode.label}
                      </span>
                      {teacher.rating > 0 && (
                        <div className="flex items-center gap-1 bg-yellow-50 dark:bg-yellow-900/30 px-3 py-1 rounded-full">
                          <StarIcon filled />
                          <span className="font-bold text-yellow-700 dark:text-yellow-300">{teacher.rating.toFixed(1)}</span>
                          <span className="text-yellow-600 dark:text-yellow-400">({teacher.total_reviews} reviews)</span>
                        </div>
                      )}
                      <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full text-sm font-medium">
                        {teacher.experience_years} Years Experience
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setIsFavorite(!isFavorite)}
                      aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                      className={`p-3 rounded-full border dark:border-gray-700 ${isFavorite ? 'bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800 text-red-500' : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700'}`}
                    >
                      <HeartIcon filled={isFavorite} />
                    </button>
                    <div className="relative">
                      <button 
                        onClick={handleShareTeacher}
                        aria-label="Share teacher profile" 
                        className={`p-3 rounded-full border dark:border-gray-700 transition-all ${shareSuccess ? 'bg-green-50 dark:bg-green-900/30 border-green-300 dark:border-green-700 text-green-600 dark:text-green-400' : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700'}`}
                      >
                        {shareSuccess ? (
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        ) : (
                          <ShareIcon />
                        )}
                      </button>
                      {shareSuccess && (
                        <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xs text-green-600 dark:text-green-400 whitespace-nowrap bg-green-50 dark:bg-green-900/30 px-2 py-1 rounded">
                          Link copied!
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Tabs */}
            <div className="flex gap-4 border-b dark:border-gray-700 border-gray-200 dark:border-gray-700 overflow-x-auto bg-white dark:bg-gray-800 rounded-t-xl px-4">
              {(['overview', 'qualifications', 'schedule', 'location', 'reviews', 'promotions'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-4 font-medium whitespace-nowrap border-b dark:border-gray-700-2 transition-colors ${
                    activeTab === tab
                      ? 'text-primary-600 dark:text-primary-400 border-primary-600'
                      : 'text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {tab === 'promotions' ? '🏆 Success Stories' : tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
              {activeTab === 'overview' && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  {/* ═══════ Hero Carousel Banner (like the screenshot) ═══════ */}
                  {allPromoSlides.length > 0 && (
                    <div className="rounded-2xl overflow-hidden shadow-lg dark:shadow-gray-900/30 relative">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={carouselIndex}
                          initial={{ opacity: 0, x: 60 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -60 }}
                          transition={{ duration: 0.4 }}
                          className="relative"
                        >
                          {(() => {
                            const slide = allPromoSlides[carouselIndex];
                            const isSuccessStory = slide?.type === 'success_story';
                            return (
                              <div className={`relative min-h-[220px] md:min-h-[260px] flex items-center ${
                                slide?.bannerImage ? '' : 'bg-gradient-to-r from-blue-600 via-cyan-500 to-teal-500'
                              }`}>
                                {/* Background image */}
                                {slide?.bannerImage && (
                                  <>
                                    <img
                                      src={resolveImageUrl(slide.bannerImage)}
                                      alt={slide.title}
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent" />
                                  </>
                                )}

                                <div className="relative z-10 flex items-center justify-between w-full px-6 md:px-10 py-8">
                                  <div className="flex-1 max-w-lg">
                                    {/* Badges */}
                                    <div className="flex items-center gap-2 mb-3">
                                      <span className="bg-white dark:bg-gray-800/20 backdrop-blur-sm text-white text-xs font-bold px-3 py-1 rounded-full border dark:border-gray-700 border-white/30 flex items-center gap-1">
                                        ✨ {isSuccessStory ? 'SUCCESS STORY' : 'SPONSORED'}
                                      </span>
                                      <span className="bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                                        ⚡ TRENDING
                                      </span>
                                    </div>

                                    {/* Title */}
                                    <h3 className="text-2xl md:text-3xl font-black text-white mb-2 leading-tight">
                                      {slide?.title}
                                    </h3>

                                    {/* Highlights / Description */}
                                    <p className="text-white/80 text-sm md:text-base mb-3 line-clamp-2">
                                      {slide?.highlights || slide?.description || ''}
                                    </p>

                                    {/* Rating */}
                                    {teacher.rating > 0 && (
                                      <div className="flex items-center gap-1 mb-4">
                                        <StarIcon filled />
                                        <span className="text-yellow-400 font-bold">{teacher.rating.toFixed(1)}</span>
                                      </div>
                                    )}

                                    {/* CTA Button */}
                                    <button
                                      onClick={() => setActiveTab('promotions')}
                                      className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-bold px-6 py-3 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 transition-all shadow-lg dark:shadow-gray-900/30 flex items-center gap-2 text-sm"
                                    >
                                      {isSuccessStory ? 'View Results' : 'Enroll Now'} →
                                    </button>
                                  </div>

                                  {/* Right side image thumbnail */}
                                  {slide?.bannerImage && (
                                    <div className="hidden md:block w-52 h-40 rounded-2xl overflow-hidden shadow-2xl border-2 border-white/20 flex-shrink-0">
                                      <img
                                        src={resolveImageUrl(slide.bannerImage)}
                                        alt=""
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                  )}
                                </div>

                                {/* Close / Dismiss button */}
                                <button
                                  onClick={() => setActiveTab('promotions')}
                                  className="absolute top-4 right-4 bg-black/40 text-white/70 hover:text-white p-2 rounded-full backdrop-blur-sm transition-colors z-20"
                                  aria-label="View full details"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                                </button>
                              </div>
                            );
                          })()}
                        </motion.div>
                      </AnimatePresence>

                      {/* Carousel Navigation Arrows */}
                      {allPromoSlides.length > 1 && (
                        <>
                          <button
                            onClick={carouselPrev}
                            className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-2.5 rounded-full backdrop-blur-sm transition-all z-20"
                            aria-label="Previous slide"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
                          </button>
                          <button
                            onClick={carouselNext}
                            className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-2.5 rounded-full backdrop-blur-sm transition-all z-20"
                            aria-label="Next slide"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
                          </button>
                        </>
                      )}

                      {/* Dots */}
                      {allPromoSlides.length > 1 && (
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-20">
                          {allPromoSlides.map((_: any, i: number) => (
                            <button
                              key={i}
                              onClick={() => setCarouselIndex(i)}
                              className={`transition-all rounded-full ${
                                i === carouselIndex ? 'w-6 h-2.5 bg-white dark:bg-gray-800' : 'w-2.5 h-2.5 bg-white dark:bg-gray-800/50 hover:bg-white dark:bg-gray-800/70'
                              }`}
                              aria-label={`Go to slide ${i + 1}`}
                            />
                          ))}
                        </div>
                      )}

                      {/* "TR" brand badge */}
                      <div className="absolute bottom-4 right-4 bg-gray-800/70 text-white text-xs font-bold w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm z-20">
                        CP
                      </div>
                    </div>
                  )}

                  {/* ═══════ Ad-Style Colored Cards (like the screenshot's bottom row) ═══════ */}
                  {allPromoSlides.length > 0 && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {allPromoSlides.slice(0, 4).map((item: any, idx: number) => {
                        const gradientClass = adCardGradients[idx % adCardGradients.length];
                        const isStory = item.type === 'success_story';
                        return (
                          <button
                            key={item.id}
                            onClick={() => { setExpandedPromo(item.id); setActiveTab('promotions'); }}
                            className={`bg-gradient-to-br ${gradientClass} rounded-2xl p-5 text-left text-white transition-transform hover:scale-[1.03] hover:shadow-xl dark:shadow-gray-900/40 relative overflow-hidden group`}
                          >
                            {/* "Ad" badge */}
                            <span className="absolute top-3 left-3 bg-white dark:bg-gray-800/20 text-white text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-sm">
                              {isStory ? '🏆' : 'Ad'}
                            </span>

                            <div className="mt-5">
                              <h4 className="font-bold text-base leading-tight line-clamp-2 mb-1">
                                {item.title}
                              </h4>
                              <p className="text-white/70 text-xs line-clamp-1 mb-3">
                                {item.highlights || item.description || `Year ${item.year}`}
                              </p>
                              <span className="text-sm font-bold flex items-center gap-1 group-hover:gap-2 transition-all">
                                {isStory ? 'View Results' : 'Explore'} →
                              </span>
                            </div>

                            {/* Subtle label at bottom */}
                            <p className="text-white/40 text-[10px] mt-2">
                              {teacher.coaching_name || teacher.name}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* About */}
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <span className="text-2xl">👤</span> About
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                      {teacher.bio || `Experienced ${teacher.type === 'counselor' ? 'career counselor' : 'teacher'} with ${teacher.experience_years} years of teaching experience. Specializing in ${subjects.slice(0, 3).join(', ')} for grades ${grades.join(', ')}.`}
                    </p>
                  </div>

                  {/* Subjects */}
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <BookOpenIcon /> Subjects Taught
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {subjects.map((subject: string) => (
                        <span key={subject} className="px-4 py-2 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full font-medium">
                          {subject}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Grades */}
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <AcademicCapIcon /> Grades Covered
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {grades.map((grade: string) => (
                        <span key={grade} className="px-4 py-2 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full font-medium">
                          Class {grade}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Quick Stats */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm text-center">
                      <div className="text-3xl font-bold text-primary-600 dark:text-primary-400">{teacher.experience_years}</div>
                      <p className="text-gray-500 dark:text-gray-400 text-sm">Years Experience</p>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm text-center">
                      <div className="text-3xl font-bold text-yellow-500">{teacher.rating.toFixed(1)}</div>
                      <p className="text-gray-500 dark:text-gray-400 text-sm">Rating</p>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm text-center">
                      <div className="text-3xl font-bold text-green-600 dark:text-green-400">{teacher.total_reviews}</div>
                      <p className="text-gray-500 dark:text-gray-400 text-sm">Reviews</p>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm text-center">
                      <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">{subjects.length}</div>
                      <p className="text-gray-500 dark:text-gray-400 text-sm">Subjects</p>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'qualifications' && (
                <motion.div
                  key="qualifications"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <span className="text-2xl">🎓</span> Education & Qualifications
                    </h3>
                    <div className="space-y-4">
                      <div className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                        <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/40 rounded-full flex items-center justify-center">
                          <AcademicCapIcon />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-white">{teacher.qualifications}</h4>
                          <p className="text-gray-500 dark:text-gray-400 text-sm">Academic Qualification</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <span className="text-2xl">💼</span> Teaching Experience
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-blue-50 dark:bg-blue-900/30 rounded-xl">
                        <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">{teacher.experience_years} Years</div>
                        <p className="text-blue-600 dark:text-blue-400 text-sm">Total Teaching Experience</p>
                      </div>
                      <div className="p-4 bg-green-50 dark:bg-green-900/30 rounded-xl">
                        <div className="text-2xl font-bold text-green-700 dark:text-green-300">{teacher.total_reviews}+</div>
                        <p className="text-green-600 dark:text-green-400 text-sm">Students Taught</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <span className="text-2xl">🎯</span> Specializations
                    </h3>
                    <div className="space-y-3">
                      {subjects.map((subject: string, index: number) => (
                        <div key={subject} className="flex items-center justify-between p-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg">
                          <div className="flex items-center gap-3">
                            <span className="w-8 h-8 bg-primary-100 dark:bg-primary-900/40 rounded-full flex items-center justify-center text-primary-700 dark:text-primary-300 font-bold">
                              {index + 1}
                            </span>
                            <span className="font-medium">{subject}</span>
                          </div>
                          <span className="text-green-600 dark:text-green-400 text-sm">Expert</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'schedule' && (
                <motion.div
                  key="schedule"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <ClockIcon /> Weekly Availability
                    </h3>
                    <div className="space-y-3">
                      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => {
                        const dayAvailability = availability[day.toLowerCase()] || availability[day];
                        const isAvailable = dayAvailability && dayAvailability !== 'unavailable';
                        
                        return (
                          <div key={day} className={`flex items-center justify-between p-4 rounded-xl ${isAvailable ? 'bg-green-50 dark:bg-green-900/30' : 'bg-gray-50 dark:bg-gray-900'}`}>
                            <span className={`font-medium ${isAvailable ? 'text-gray-900 dark:text-white' : 'text-gray-400'}`}>{day}</span>
                            {isAvailable ? (
                              <span className="text-green-600 dark:text-green-400 flex items-center gap-2">
                                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                                {typeof dayAvailability === 'string' ? dayAvailability : '9:00 AM - 7:00 PM'}
                              </span>
                            ) : (
                              <span className="text-gray-400 dark:text-gray-500 dark:text-gray-400">Unavailable</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <span className="text-2xl">📍</span> Teaching Mode
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {(teacher.teaching_mode === 'online' || teacher.teaching_mode === 'both') && (
                        <div className="p-4 bg-blue-50 dark:bg-blue-900/30 rounded-xl border-2 border-blue-200 dark:border-blue-800">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="text-2xl">💻</span>
                            <h4 className="font-semibold text-blue-900 dark:text-blue-200">Online Classes</h4>
                          </div>
                          <p className="text-blue-700 dark:text-blue-300 text-sm">Available via Zoom, Google Meet, or other platforms</p>
                        </div>
                      )}
                      {(teacher.teaching_mode === 'offline' || teacher.teaching_mode === 'both') && (
                        <div className="p-4 bg-green-50 dark:bg-green-900/30 rounded-xl border-2 border-green-200 dark:border-green-800">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="text-2xl">🏠</span>
                            <h4 className="font-semibold text-green-900 dark:text-green-200">Home Tuition</h4>
                          </div>
                          <p className="text-green-700 dark:text-green-300 text-sm">Available in {teacher.city}, {teacher.state}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'location' && (
                <motion.div
                  key="location"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  {/* Location Details */}
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <span className="text-2xl">📍</span> Location & Directions
                    </h3>
                    
                    {/* Address Card */}
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-5 mb-6 border dark:border-gray-700 border-blue-100">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center flex-shrink-0">
                          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 dark:text-white text-lg mb-1">
                            {teacher.coaching_name || `${teacher.name}'s Coaching Center`}
                          </h4>
                          <p className="text-gray-700 dark:text-gray-300">
                            {teacher.city}, {teacher.state}
                            {teacher.pincode && ` - ${teacher.pincode}`}
                          </p>
                          <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">India</p>
                        </div>
                      </div>
                    </div>

                    {/* Map Embed */}
                    <div className="rounded-xl overflow-hidden border dark:border-gray-700 border-gray-200 dark:border-gray-700 mb-6">
                      <iframe
                        title="Teacher Location Map"
                        width="100%"
                        height="350"
                        className="block w-full border-0"
                        allowFullScreen
                        referrerPolicy="no-referrer-when-downgrade"
                        src={`https://www.google.com/maps/embed/v1/place?key=${process.env.REACT_APP_GOOGLE_MAPS_KEY || ''}&q=${encodeURIComponent(`${teacher.city}, ${teacher.state}, India`)}&zoom=13`}
                      />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-3">
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${teacher.city}, ${teacher.state}, India`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                        </svg>
                        Get Directions
                      </a>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${teacher.city}, ${teacher.state}, India`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 px-6 py-3 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                        Open in Maps
                      </a>
                    </div>
                  </div>

                  {/* Nearby Landmarks */}
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <span className="text-2xl">🏛️</span> How to Reach
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 bg-orange-50 dark:bg-orange-900/30 rounded-xl border dark:border-gray-700 border-orange-100">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-2xl">🚇</span>
                          <h4 className="font-semibold text-orange-900 dark:text-orange-200">By Metro/Train</h4>
                        </div>
                        <p className="text-orange-700 dark:text-orange-300 text-sm">Take metro/train to {teacher.city} station and take a local transport</p>
                      </div>
                      <div className="p-4 bg-green-50 dark:bg-green-900/30 rounded-xl border dark:border-gray-700 border-green-100">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-2xl">🚌</span>
                          <h4 className="font-semibold text-green-900 dark:text-green-200">By Bus</h4>
                        </div>
                        <p className="text-green-700 dark:text-green-300 text-sm">Bus services available to {teacher.city} from nearby areas</p>
                      </div>
                      <div className="p-4 bg-blue-50 dark:bg-blue-900/30 rounded-xl border dark:border-gray-700 border-blue-100">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-2xl">🚗</span>
                          <h4 className="font-semibold text-blue-900 dark:text-blue-200">By Car/Cab</h4>
                        </div>
                        <p className="text-blue-700 dark:text-blue-300 text-sm">Use Google Maps for navigation. Parking available nearby</p>
                      </div>
                      <div className="p-4 bg-purple-50 dark:bg-purple-900/30 rounded-xl border dark:border-gray-700 border-purple-100">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-2xl">🛺</span>
                          <h4 className="font-semibold text-purple-900 dark:text-purple-200">By Auto/Rickshaw</h4>
                        </div>
                        <p className="text-purple-700 dark:text-purple-300 text-sm">Auto-rickshaws available from major points in {teacher.city}</p>
                      </div>
                    </div>
                  </div>

                  {/* Contact for Location Help */}
                  <div className="bg-gradient-to-r from-primary-50 to-blue-50 rounded-xl p-6 border dark:border-gray-700 border-primary-100 dark:border-primary-900">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-primary-500 rounded-xl flex items-center justify-center flex-shrink-0">
                        <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Need help finding the location?</h4>
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">Contact {teacher.name} directly for exact address and landmarks</p>
                        <a
                          href={`tel:${teacher.phone}`}
                          className="inline-flex items-center gap-2 text-primary-600 dark:text-primary-400 font-medium hover:text-primary-700 dark:hover:text-primary-300 dark:text-primary-300"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                          Call {teacher.phone}
                        </a>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'reviews' && (
                <motion.div
                  key="reviews"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  {/* Review Summary */}
                  <div className="bg-gradient-to-r from-primary-50 to-purple-50 rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Reviews & Ratings</h3>
                        <p className="text-gray-600 dark:text-gray-400">
                          {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'} • Share your experience
                        </p>
                      </div>
                      <button
                        onClick={handleWriteReviewClick}
                        className="px-4 py-2 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        {isAuthenticated ? 'Write a Review' : 'Login to Review'}
                      </button>
                    </div>
                    
                    {/* Rating Overview */}
                    <div className="flex items-center gap-8">
                      <div className="text-center">
                        <div className="text-5xl font-bold text-primary-600 dark:text-primary-400">{teacher.rating.toFixed(1)}</div>
                        <div className="flex items-center justify-center gap-1 my-2">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <StarIcon key={star} filled={star <= Math.round(teacher.rating)} />
                          ))}
                        </div>
                        <p className="text-gray-500 dark:text-gray-400 text-sm">{teacher.total_reviews} reviews</p>
                      </div>
                      <div className="flex-1 space-y-2">
                        {[
                          { label: 'Teaching Quality', value: avgCategories.teaching_quality, icon: '📚' },
                          { label: 'Communication', value: avgCategories.communication, icon: '💬' },
                          { label: 'Punctuality', value: avgCategories.punctuality, icon: '⏰' },
                          { label: 'Subject Knowledge', value: avgCategories.knowledge, icon: '🧠' },
                        ].map((item) => (
                          <div key={item.label} className="flex items-center gap-3">
                            <span className="text-lg">{item.icon}</span>
                            <span className="text-sm text-gray-600 dark:text-gray-300 w-32">{item.label}</span>
                            <progress
                              className="teacher-rating-progress"
                              value={item.value}
                              max={5}
                              aria-label={`${item.label} rating ${item.value.toFixed(1)} out of 5`}
                            />
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 w-8">{item.value.toFixed(1)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Review Form */}
                  <AnimatePresence>
                    {showReviewForm && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-6 overflow-hidden"
                      >
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Write Your Review</h4>
                        
                        {/* Overall Rating */}
                        <div className="mb-6">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Overall Rating *</label>
                          <div className="flex items-center gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setNewReview({ ...newReview, rating: star })}
                                className="p-1 transition-transform hover:scale-110"
                                title={`Rate ${star} star${star > 1 ? 's' : ''}`}
                              >
                                <svg
                                  className={`w-8 h-8 ${star <= newReview.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300 hover:text-yellow-300'}`}
                                  viewBox="0 0 20 20"
                                >
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                              </button>
                            ))}
                            <span className="ml-2 text-gray-600 dark:text-gray-300">
                              {newReview.rating === 0 && 'Select rating'}
                              {newReview.rating === 1 && 'Poor'}
                              {newReview.rating === 2 && 'Fair'}
                              {newReview.rating === 3 && 'Good'}
                              {newReview.rating === 4 && 'Very Good'}
                              {newReview.rating === 5 && 'Excellent'}
                            </span>
                          </div>
                        </div>

                        {/* Category Ratings */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                          {[
                            { key: 'teaching_quality', label: 'Teaching', icon: '📚' },
                            { key: 'communication', label: 'Communication', icon: '💬' },
                            { key: 'punctuality', label: 'Punctuality', icon: '⏰' },
                            { key: 'knowledge', label: 'Knowledge', icon: '🧠' },
                          ].map((category) => (
                            <div key={category.key} className="text-center">
                              <span className="text-2xl">{category.icon}</span>
                              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">{category.label}</p>
                              <div className="flex justify-center gap-0.5">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() => setNewReview({ ...newReview, [category.key]: star })}
                                    className="p-0.5"
                                    title={`Rate ${category.label} ${star} star${star > 1 ? 's' : ''}`}
                                  >
                                    <svg
                                      className={`w-4 h-4 ${star <= (newReview[category.key as keyof typeof newReview] as number) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                                      viewBox="0 0 20 20"
                                    >
                                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                  </button>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Comment */}
                        <div className="mb-6">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Your Experience *</label>
                          <textarea
                            value={newReview.comment}
                            onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                            placeholder="Share your experience about the teaching quality, communication, and overall learning..."
                            rows={4}
                            className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                          />
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{newReview.comment.length}/500 characters</p>
                        </div>

                        {/* Submit Buttons */}
                        <div className="flex items-center justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setShowReviewForm(false);
                              setNewReview({ rating: 0, comment: '', teaching_quality: 0, communication: 0, punctuality: 0, knowledge: 0 });
                            }}
                            className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:text-gray-100"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={newReview.rating === 0 || !newReview.comment.trim() || reviewSubmitting}
                            onClick={handleSubmitReview}
                            className="px-6 py-2 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                          >
                            {reviewSubmitting ? (
                              <>
                                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                                Submitting...
                              </>
                            ) : 'Submit Review'}
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Reviews Loading */}
                  {reviewsLoading && (
                    <div className="flex justify-center py-8">
                      <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  )}

                  {/* Reviews List */}
                  {!reviewsLoading && reviews.length > 0 ? (
                    <div className="space-y-4">
                      {reviews.map((review) => (
                        <div key={review.id} className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-5">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/40 rounded-full flex items-center justify-center">
                                <span className="text-primary-700 dark:text-primary-300 font-semibold">
                                  {review.student_name?.charAt(0) || 'S'}
                                </span>
                              </div>
                              <div>
                                <p className="font-medium text-gray-900 dark:text-white">{review.student_name || 'Student'}</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                  {new Date(review.created_at).toLocaleDateString('en-IN', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric'
                                  })}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 bg-yellow-50 dark:bg-yellow-900/30 px-2 py-1 rounded-lg">
                              <StarIcon filled />
                              <span className="font-bold text-yellow-700 dark:text-yellow-300">{review.rating}</span>
                            </div>
                          </div>
                          <p className="text-gray-600 dark:text-gray-300">{review.review_text}</p>
                          <div className="mt-2 text-right">
                            <a
                              href={`/corrections?type=ugc-report&source=teacher-review&id=${encodeURIComponent(String(review.id))}`}
                              className="text-xs text-gray-400 hover:text-rose-600 dark:hover:text-rose-400 underline"
                            >
                              Report
                            </a>
                          </div>
                          
                          {review.categories && (
                            <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
                              {review.categories.teaching_quality > 0 && (
                                <span className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-2 py-1 rounded">
                                  Teaching: {review.categories.teaching_quality}/5
                                </span>
                              )}
                              {review.categories.communication > 0 && (
                                <span className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-2 py-1 rounded">
                                  Communication: {review.categories.communication}/5
                                </span>
                              )}
                              {review.categories.punctuality > 0 && (
                                <span className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-2 py-1 rounded">
                                  Punctuality: {review.categories.punctuality}/5
                                </span>
                              )}
                              {review.categories.knowledge > 0 && (
                                <span className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-2 py-1 rounded">
                                  Knowledge: {review.categories.knowledge}/5
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : !reviewsLoading && (
                    <div className="bg-white dark:bg-gray-800 rounded-xl p-8 text-center">
                      <div className="text-4xl mb-3">📝</div>
                      <h4 className="font-medium text-gray-900 dark:text-white mb-2">No reviews yet</h4>
                      <p className="text-gray-500 dark:text-gray-400">Be the first to review this teacher!</p>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'promotions' && (
                <motion.div
                  key="promotions"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  {promotionLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <div className="animate-spin rounded-full h-8 w-8 border-b dark:border-gray-700-2 border-indigo-600" />
                    </div>
                  ) : (promotionData.promotions.length === 0 && promotionData.successStories.length === 0) ? (
                    <div className="bg-white dark:bg-gray-800 rounded-xl p-8 text-center">
                      <div className="text-4xl mb-3">🏆</div>
                      <h4 className="font-medium text-gray-900 dark:text-white mb-2">No promotions or success stories yet</h4>
                      <p className="text-gray-500 dark:text-gray-400">This teacher hasn't published any success stories.</p>
                    </div>
                  ) : (
                    <>
                      {/* Promotional Banners */}
                      {promotionData.promotions.length > 0 && (
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            📢 Promotions & Offers
                          </h3>
                          <div className="space-y-4">
                            {promotionData.promotions.map((promo: any) => (
                              <div key={promo.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-200 dark:border-gray-700 overflow-hidden">
                                {promo.bannerImage && (
                                  <div className="h-48 w-full overflow-hidden">
                                    <img src={resolveImageUrl(promo.bannerImage)} alt={promo.title} className="w-full h-full object-cover" />
                                  </div>
                                )}
                                <div className="p-5">
                                  <div className="flex items-center gap-2 mb-2">
                                    <span className="px-2.5 py-0.5 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-semibold rounded-full">📢 Promotion</span>
                                    <span className="text-sm text-gray-400">{promo.year}</span>
                                  </div>
                                  <h4 className="font-bold text-gray-900 dark:text-white text-lg">{promo.title}</h4>
                                  {promo.highlights && <p className="text-gray-600 dark:text-gray-400 mt-1">{promo.highlights}</p>}
                                  {expandedPromo === promo.id ? (
                                    <div className="mt-3">
                                      <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{promo.description}</p>
                                      <button onClick={() => setExpandedPromo(null)} className="text-indigo-600 dark:text-indigo-400 text-sm font-medium mt-2 hover:underline">
                                        Show less
                                      </button>
                                    </div>
                                  ) : promo.description && (
                                    <button onClick={() => setExpandedPromo(promo.id)} className="text-indigo-600 dark:text-indigo-400 text-sm font-medium mt-2 hover:underline">
                                      View Details →
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Success Stories */}
                      {promotionData.successStories.length > 0 && (
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            🏆 Success Stories
                          </h3>

                          {/* Year Filter */}
                          {promotionData.years.length > 1 && (
                            <div className="flex gap-2 mb-4">
                              {promotionData.years.map((yr: number) => (
                                <button
                                  key={yr}
                                  onClick={() => setSelectedYear(yr)}
                                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                                    selectedYear === yr
                                      ? 'bg-amber-500 text-white'
                                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                                  }`}
                                >
                                  {yr}
                                </button>
                              ))}
                            </div>
                          )}

                          <div className="space-y-4">
                            {promotionData.successStories
                              .filter((s: any) => !selectedYear || s.year === selectedYear)
                              .map((story: any) => (
                                <div key={story.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-200 dark:border-gray-700 overflow-hidden">
                                  {story.bannerImage && (
                                    <div className="h-48 w-full overflow-hidden">
                                      <img src={resolveImageUrl(story.bannerImage)} alt={story.title} className="w-full h-full object-cover" />
                                    </div>
                                  )}
                                  <div className="p-5">
                                    <div className="flex items-center gap-2 mb-2">
                                      <span className="px-2.5 py-0.5 bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 text-xs font-semibold rounded-full">🏆 Success Story</span>
                                      <span className="text-sm text-gray-400">{story.year}</span>
                                    </div>
                                    <h4 className="font-bold text-gray-900 dark:text-white text-lg">{story.title}</h4>
                                    {story.highlights && (
                                      <p className="text-amber-700 dark:text-amber-300 font-medium mt-1 bg-amber-50 dark:bg-amber-900/30 inline-block px-3 py-1 rounded-full text-sm">{story.highlights}</p>
                                    )}

                                    {expandedPromo === story.id ? (
                                      <div className="mt-4">
                                        {story.description && <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap mb-4">{story.description}</p>}

                                        {/* Student Results Grid */}
                                        {story.studentResults && story.studentResults.length > 0 && (
                                          <div>
                                            <h5 className="font-semibold text-gray-700 dark:text-gray-300 mb-3">Student Results</h5>
                                            <div className="grid gap-3 sm:grid-cols-2">
                                              {story.studentResults.map((sr: any, idx: number) => (
                                                <div key={idx} className="bg-gradient-to-r from-indigo-50 to-purple-50 border dark:border-gray-700 border-indigo-100 rounded-lg p-4">
                                                  <div className="font-semibold text-gray-900 dark:text-white">{sr.name}</div>
                                                  {sr.exam && <div className="text-sm text-indigo-600 dark:text-indigo-400 font-medium">{sr.exam}</div>}
                                                  {sr.marks && <div className="text-sm text-gray-600 dark:text-gray-300">Score: <span className="font-bold text-green-700 dark:text-green-300">{sr.marks}</span></div>}
                                                  {sr.achievement && <div className="text-sm text-amber-700 dark:text-amber-300 mt-1">🏅 {sr.achievement}</div>}
                                                </div>
                                              ))}
                                            </div>
                                          </div>
                                        )}
                                        <button onClick={() => setExpandedPromo(null)} className="text-indigo-600 dark:text-indigo-400 text-sm font-medium mt-3 hover:underline">
                                          Show less
                                        </button>
                                      </div>
                                    ) : (
                                      <button onClick={() => setExpandedPromo(story.id)} className="text-indigo-600 dark:text-indigo-400 text-sm font-medium mt-3 hover:underline flex items-center gap-1">
                                        View Details →
                                      </button>
                                    )}
                                  </div>
                                </div>
                              ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Card */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:shadow-gray-900/30 p-6 sticky top-6">
              <div className="mb-4">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-primary-600 dark:text-primary-400">
                    ₹{teacher.fee_range_min?.toLocaleString() || 'N/A'}
                  </span>
                  {teacher.fee_range_max && teacher.fee_range_max !== teacher.fee_range_min && (
                    <span className="text-gray-500 dark:text-gray-400">- ₹{teacher.fee_range_max.toLocaleString()}</span>
                  )}
                  <span className="text-gray-500 dark:text-gray-400">/hour</span>
                </div>
                <p className="text-gray-500 dark:text-gray-400 text-sm">Fee depends on subject and grade</p>
              </div>

              <div className="space-y-3 mb-6">
                <a
                  href={`tel:${teacher.phone}`}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition-colors"
                >
                  <PhoneIcon />
                  Call Now
                </a>
                <a
                  href={`https://wa.me/91${teacher.phone.replace(/\D/g, '')}?text=Hi, I found your profile on CareerPilot and I'm interested in taking tuition classes.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors"
                >
                  <WhatsAppIcon />
                  WhatsApp
                </a>
                <a
                  href={`mailto:${teacher.email}?subject=Inquiry about Tuition Classes&body=Hi ${teacher.name},%0D%0A%0D%0AI found your profile on CareerPilot and I'm interested in taking tuition classes.%0D%0A%0D%0APlease let me know your availability.%0D%0A%0D%0AThank you!`}
                  className="w-full flex items-center justify-center gap-2 py-3 border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors"
                >
                  <MailIcon />
                  Send Email
                </a>
                <button
                  onClick={() => setShowInquiryModal(true)}
                  className="w-full flex items-center justify-center gap-2 py-3 border-2 border-primary-200 dark:border-primary-800 text-primary-700 dark:text-primary-300 font-semibold rounded-xl hover:bg-primary-50 dark:hover:bg-primary-900/30 dark:bg-primary-900/30 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  Send Inquiry
                </button>
              </div>

              <div className="border-t dark:border-gray-700 pt-4 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Response Time</span>
                  <span className="text-green-600 dark:text-green-400 font-medium">Usually within 1 hour</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Profile Views</span>
                  <span className="text-gray-700 dark:text-gray-300 font-medium">1,234</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Member Since</span>
                  <span className="text-gray-700 dark:text-gray-300 font-medium">
                    {new Date(teacher.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'short' })}
                  </span>
                </div>
              </div>
            </div>

            {/* Similar Teachers */}
            {similarTeachers.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Similar Teachers</h3>
                <div className="space-y-4">
                  {similarTeachers.map((t) => (
                    <Link
                      key={t.id}
                      to={`/teachers/${t.id}`}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors"
                    >
                      <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 bg-gradient-to-br from-blue-500 to-indigo-600">
                        {t.profile_image ? (
                          <img
                            src={resolveImageUrl(t.profile_image)!}
                            alt={t.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              const parent = target.parentElement;
                              target.remove();
                              if (parent) appendInitialsFallback(parent, t.name, 'text-sm');
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-white font-bold text-sm">
                            {t.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 dark:text-white truncate">{t.name}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{parseJSON(t.subjects).slice(0, 2).join(', ')}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <StarIcon filled />
                        <span className="font-medium">{t.rating.toFixed(1)}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Inquiry Modal */}
      {showInquiryModal && teacher && (
        <InquiryModal teacher={teacher} onClose={() => setShowInquiryModal(false)} />
      )}
    </div>
  );
};

export default TeacherDetailPage;
