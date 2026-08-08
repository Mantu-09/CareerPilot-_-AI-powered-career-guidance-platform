import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Plus, Edit2, Trash2,
  Building2, BookOpen, Star, BarChart3, MapPin, Phone,
  Users, Award, CheckCircle, AlertCircle, RefreshCw,
  X, Check, ChevronLeft, ChevronRight,
  TrendingUp, Target, Layers, Wifi
} from 'lucide-react';
import { API_BASE_URL } from '../../config/apiBaseUrl';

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
  establishedYear?: number;
  primaryExam?: string;
  examsCovered?: string[];
  courseMode: string;
  hasOnlineClasses: boolean;
  hasOfflineClasses: boolean;
  totalFaculty?: number;
  totalCenters?: number;
  feeRange?: string;
  averageFees?: number;
  scholarshipAvailable: boolean;
  totalSelections?: number;
  successRate?: number;
  overallRating: number;
  totalReviews: number;
  nationalRank?: number;
  isActive: boolean;
  isFeatured: boolean;
  isVerified: boolean;
  isPremium: boolean;
  createdAt: string;
  updatedAt: string;
  courses?: CoachingCourse[];
}

interface CoachingCourse {
  id: string;
  coachingId: string;
  name: string;
  slug: string;
  examType: string;
  duration: string;
  durationMonths: number;
  mode: string;
  batchType: string;
  fees: number;
  discountedFees?: number;
  enrollmentOpen: boolean;
  seatsTotal?: number;
  seatsAvailable?: number;
  isPopular: boolean;
  isActive: boolean;
  coaching?: { id: string; name: string; city: string; state: string };
}

interface CoachingReview {
  id: string;
  coachingId: string;
  userId: string;
  overallRating: number;
  title?: string;
  review: string;
  userName?: string;
  courseEnrolled?: string;
  yearEnrolled?: number;
  isApproved: boolean;
  isRejected: boolean;
  rejectionReason?: string;
  createdAt: string;
  coaching?: { id: string; name: string; city: string };
}

interface Statistics {
  institutes: { total: number; active: number; featured: number; verified: number; premium: number };
  courses: { total: number; active: number; enrollmentOpen: number };
  reviews: { total: number; pending: number; approved: number; rejected: number };
  averageRating: number;
  totalSavedCoaching: number;
  distribution: {
    byType: { type: string; count: string }[];
    byCategory: { category: string; count: string }[];
    byState: { state: string; count: string }[];
    byCity: { city: string; count: string }[];
    byCourseMode: { courseMode: string; count: string }[];
  };
  recentActivity: {
    institutes: Coaching[];
    reviews: CoachingReview[];
  };
}

// Coaching Types & Categories
const COACHING_TYPES = [
  { value: 'iit_jee', label: 'IIT JEE' },
  { value: 'neet', label: 'NEET' },
  { value: 'upsc', label: 'UPSC' },
  { value: 'cat', label: 'CAT' },
  { value: 'gate', label: 'GATE' },
  { value: 'bank', label: 'Banking' },
  { value: 'ssc', label: 'SSC' },
  { value: 'state_psc', label: 'State PSC' },
  { value: 'clat', label: 'CLAT' },
  { value: 'nda', label: 'NDA' },
  { value: 'ca', label: 'CA' },
  { value: 'cs', label: 'CS' },
  { value: 'gmat', label: 'GMAT' },
  { value: 'gre', label: 'GRE' },
  { value: 'ielts', label: 'IELTS' },
  { value: 'toefl', label: 'TOEFL' },
  { value: 'class_11_12', label: 'Class 11-12' },
  { value: 'class_9_10', label: 'Class 9-10' },
  { value: 'foundation', label: 'Foundation' },
  { value: 'multi_exam', label: 'Multi Exam' },
  { value: 'other', label: 'Other' },
];

const COACHING_CATEGORIES = [
  { value: 'engineering', label: 'Engineering' },
  { value: 'medical', label: 'Medical' },
  { value: 'civil_services', label: 'Civil Services' },
  { value: 'management', label: 'Management' },
  { value: 'banking', label: 'Banking' },
  { value: 'law', label: 'Law' },
  { value: 'defence', label: 'Defence' },
  { value: 'commerce', label: 'Commerce' },
  { value: 'abroad_studies', label: 'Abroad Studies' },
  { value: 'school', label: 'School' },
  { value: 'competitive', label: 'Competitive' },
  { value: 'skill_development', label: 'Skill Development' },
  { value: 'other', label: 'Other' },
];

const COURSE_MODES = [
  { value: 'offline', label: 'Offline' },
  { value: 'online', label: 'Online' },
  { value: 'hybrid', label: 'Hybrid' },
];

const BATCH_TYPES = [
  { value: 'regular', label: 'Regular' },
  { value: 'weekend', label: 'Weekend' },
  { value: 'crash', label: 'Crash Course' },
  { value: 'intensive', label: 'Intensive' },
  { value: 'correspondence', label: 'Correspondence' },
  { value: 'test_series', label: 'Test Series' },
];

// Components
const TabButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string; count?: number }> = 
  ({ active, onClick, icon, label, count }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-3 font-medium transition-all border-b dark:border-gray-700-2 ${
      active 
        ? 'border-purple-600 text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/30' 
        : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:border-gray-600'
    }`}
  >
    {icon}
    <span>{label}</span>
    {count !== undefined && (
      <span className={`px-2 py-0.5 text-xs rounded-full ${active ? 'bg-purple-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}>
        {count}
      </span>
    )}
  </button>
);

const StatCard: React.FC<{ title: string; value: number | string; icon: React.ReactNode; color: string; subtitle?: string }> = 
  ({ title, value, icon, color, subtitle }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 p-6 ${color}`}
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{title}</p>
        <p className="text-3xl font-bold mt-1">{value}</p>
        {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
      </div>
      <div className={`p-3 rounded-xl ${color.replace('border-l dark:border-gray-700-4', 'bg').replace('border-', 'bg-')}/10`}>
        {icon}
      </div>
    </div>
  </motion.div>
);

const Badge: React.FC<{ children: React.ReactNode; variant: 'success' | 'warning' | 'error' | 'info' | 'default' }> = 
  ({ children, variant }) => {
  const colors = {
    success: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300',
    warning: 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300',
    error: 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300',
    info: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300',
    default: 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300',
  };
  return (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[variant]}`}>
      {children}
    </span>
  );
};

const Modal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode; size?: 'sm' | 'md' | 'lg' | 'xl' }> = 
  ({ isOpen, onClose, title, children, size = 'lg' }) => {
  if (!isOpen) return null;
  
  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-2xl',
    lg: 'max-w-4xl',
    xl: 'max-w-6xl',
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className={`bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full ${sizeClasses[size]} max-h-[90vh] overflow-hidden`}
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-center justify-between p-6 border-b dark:border-gray-700">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
            {children}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// Main Component
const CoachingManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'institutes' | 'courses' | 'reviews' | 'statistics'>('institutes');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Institutes State
  const [institutes, setInstitutes] = useState<Coaching[]>([]);
  const [institutesPage, setInstitutesPage] = useState(1);
  const [institutesTotalPages, setInstitutesTotalPages] = useState(1);
  const [institutesTotal, setInstitutesTotal] = useState(0);
  const [institutesSearch, setInstitutesSearch] = useState('');
  const [institutesTypeFilter, setInstitutesTypeFilter] = useState('');
  const [institutesCategoryFilter, setInstitutesCategoryFilter] = useState('');
  const [showInstituteModal, setShowInstituteModal] = useState(false);
  const [selectedInstitute, setSelectedInstitute] = useState<Coaching | null>(null);
  const [instituteFormMode, setInstituteFormMode] = useState<'create' | 'edit'>('create');

  // Courses State
  const [courses, setCourses] = useState<CoachingCourse[]>([]);
  const [coursesPage, setCoursesPage] = useState(1);
  const [coursesTotalPages, setCoursesTotalPages] = useState(1);
  const [coursesTotal, setCoursesTotal] = useState(0);
  const [coursesSearch, setCoursesSearch] = useState('');
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<CoachingCourse | null>(null);
  const [courseFormMode, setCourseFormMode] = useState<'create' | 'edit'>('create');

  // Reviews State
  const [reviews, setReviews] = useState<CoachingReview[]>([]);
  const [reviewsPage, setReviewsPage] = useState(1);
  const [reviewsTotalPages, setReviewsTotalPages] = useState(1);
  const [reviewsTotal, setReviewsTotal] = useState(0);
  const [reviewsFilter, setReviewsFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');

  // Statistics State
  const [statistics, setStatistics] = useState<Statistics | null>(null);

  // Get auth token
  const getToken = () => localStorage.getItem('token');

  // Fetch Institutes
  const fetchInstitutes = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: institutesPage.toString(),
        limit: '10',
        ...(institutesSearch && { search: institutesSearch }),
        ...(institutesTypeFilter && { type: institutesTypeFilter }),
        ...(institutesCategoryFilter && { category: institutesCategoryFilter }),
      });

      const response = await fetch(`${API_BASE}/admin?${params}`, {
        headers: { 'Authorization': `Bearer ${getToken()}` },
      });
      const data = await response.json();

      if (data.success) {
        setInstitutes(data.data.institutes);
        setInstitutesTotalPages(data.data.pagination.totalPages);
        setInstitutesTotal(data.data.pagination.total);
      }
    } catch (err) {
      setError('Failed to fetch coaching institutes');
    } finally {
      setLoading(false);
    }
  }, [institutesPage, institutesSearch, institutesTypeFilter, institutesCategoryFilter]);

  // Fetch Courses
  const fetchCourses = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: coursesPage.toString(),
        limit: '10',
        ...(coursesSearch && { search: coursesSearch }),
      });

      const response = await fetch(`${API_BASE}/admin/courses/all?${params}`, {
        headers: { 'Authorization': `Bearer ${getToken()}` },
      });
      const data = await response.json();

      if (data.success) {
        setCourses(data.data.courses);
        setCoursesTotalPages(data.data.pagination.totalPages);
        setCoursesTotal(data.data.pagination.total);
      }
    } catch (err) {
      setError('Failed to fetch courses');
    } finally {
      setLoading(false);
    }
  }, [coursesPage, coursesSearch]);

  // Fetch Reviews
  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: reviewsPage.toString(),
        limit: '10',
        ...(reviewsFilter === 'pending' && { isApproved: 'false', isRejected: 'false' }),
        ...(reviewsFilter === 'approved' && { isApproved: 'true' }),
        ...(reviewsFilter === 'rejected' && { isRejected: 'true' }),
      });

      const response = await fetch(`${API_BASE}/admin/reviews/all?${params}`, {
        headers: { 'Authorization': `Bearer ${getToken()}` },
      });
      const data = await response.json();

      if (data.success) {
        setReviews(data.data.reviews);
        setReviewsTotalPages(data.data.pagination.totalPages);
        setReviewsTotal(data.data.pagination.total);
      }
    } catch (err) {
      setError('Failed to fetch reviews');
    } finally {
      setLoading(false);
    }
  }, [reviewsPage, reviewsFilter]);

  // Fetch Statistics
  const fetchStatistics = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/admin/statistics`, {
        headers: { 'Authorization': `Bearer ${getToken()}` },
      });
      const data = await response.json();

      if (data.success) {
        setStatistics(data.data);
      }
    } catch (err) {
      setError('Failed to fetch statistics');
    } finally {
      setLoading(false);
    }
  }, []);

  // Effects
  useEffect(() => {
    if (activeTab === 'institutes') fetchInstitutes();
    else if (activeTab === 'courses') fetchCourses();
    else if (activeTab === 'reviews') fetchReviews();
    else if (activeTab === 'statistics') fetchStatistics();
  }, [activeTab, fetchInstitutes, fetchCourses, fetchReviews, fetchStatistics]);

  // Institute Actions
  const handleCreateInstitute = () => {
    setSelectedInstitute(null);
    setInstituteFormMode('create');
    setShowInstituteModal(true);
  };

  const handleEditInstitute = (institute: Coaching) => {
    setSelectedInstitute(institute);
    setInstituteFormMode('edit');
    setShowInstituteModal(true);
  };

  const handleDeleteInstitute = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this coaching institute?')) return;
    
    try {
      const response = await fetch(`${API_BASE}/admin/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${getToken()}` },
      });
      const data = await response.json();
      
      if (data.success) {
        fetchInstitutes();
      }
    } catch (err) {
      setError('Failed to delete coaching institute');
    }
  };

  const handleToggleInstituteStatus = async (id: string, field: string) => {
    try {
      const response = await fetch(`${API_BASE}/admin/${id}/toggle`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ field }),
      });
      const data = await response.json();
      
      if (data.success) {
        fetchInstitutes();
      }
    } catch (err) {
      setError('Failed to update status');
    }
  };

  const handleSaveInstitute = async (formData: Partial<Coaching>) => {
    try {
      const url = instituteFormMode === 'create' 
        ? `${API_BASE}/admin` 
        : `${API_BASE}/admin/${selectedInstitute?.id}`;
      
      const response = await fetch(url, {
        method: instituteFormMode === 'create' ? 'POST' : 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`,
        },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      
      if (data.success) {
        setShowInstituteModal(false);
        fetchInstitutes();
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to save coaching institute');
    }
  };

  // Course Actions
  const handleCreateCourse = () => {
    setSelectedCourse(null);
    setCourseFormMode('create');
    setShowCourseModal(true);
  };

  const handleEditCourse = (course: CoachingCourse) => {
    setSelectedCourse(course);
    setCourseFormMode('edit');
    setShowCourseModal(true);
  };

  const handleDeleteCourse = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;
    
    try {
      const response = await fetch(`${API_BASE}/admin/courses/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${getToken()}` },
      });
      const data = await response.json();
      
      if (data.success) {
        fetchCourses();
      }
    } catch (err) {
      setError('Failed to delete course');
    }
  };

  const handleSaveCourse = async (formData: Partial<CoachingCourse>) => {
    try {
      const url = courseFormMode === 'create' 
        ? `${API_BASE}/admin/courses` 
        : `${API_BASE}/admin/courses/${selectedCourse?.id}`;
      
      const response = await fetch(url, {
        method: courseFormMode === 'create' ? 'POST' : 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`,
        },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      
      if (data.success) {
        setShowCourseModal(false);
        fetchCourses();
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to save course');
    }
  };

  // Review Actions
  const handleApproveReview = async (id: string) => {
    try {
      const response = await fetch(`${API_BASE}/admin/reviews/${id}/approve`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${getToken()}` },
      });
      const data = await response.json();
      
      if (data.success) {
        fetchReviews();
      }
    } catch (err) {
      setError('Failed to approve review');
    }
  };

  const handleRejectReview = async (id: string, reason: string) => {
    try {
      const response = await fetch(`${API_BASE}/admin/reviews/${id}/reject`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ reason }),
      });
      const data = await response.json();
      
      if (data.success) {
        fetchReviews();
      }
    } catch (err) {
      setError('Failed to reject review');
    }
  };

  const handleDeleteReview = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    
    try {
      const response = await fetch(`${API_BASE}/admin/reviews/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${getToken()}` },
      });
      const data = await response.json();
      
      if (data.success) {
        fetchReviews();
      }
    } catch (err) {
      setError('Failed to delete review');
    }
  };

  // Render Institutes Tab
  const renderInstitutesTab = () => (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
            <input
              type="text"
              placeholder="Search coaching institutes..."
              value={institutesSearch}
              onChange={(e) => { setInstitutesSearch(e.target.value); setInstitutesPage(1); }}
              className="pl-10 pr-4 py-2 border dark:border-gray-700 rounded-lg w-64 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>
          <select
            value={institutesTypeFilter}
            onChange={(e) => { setInstitutesTypeFilter(e.target.value); setInstitutesPage(1); }}
            className="px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
          >
            <option value="">All Types</option>
            {COACHING_TYPES.map(type => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>
          <select
            value={institutesCategoryFilter}
            onChange={(e) => { setInstitutesCategoryFilter(e.target.value); setInstitutesPage(1); }}
            className="px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
          >
            <option value="">All Categories</option>
            {COACHING_CATEGORIES.map(cat => (
              <option key={cat.value} value={cat.value}>{cat.label}</option>
            ))}
          </select>
        </div>
        <button
          onClick={handleCreateInstitute}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Institute
        </button>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-900 border-b dark:border-gray-700">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Institute</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Type / Category</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Location</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Rating</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Status</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {institutes.map((institute) => (
                <tr key={institute.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
                        {institute.shortName?.[0] || institute.name[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">{institute.name}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{institute.shortName || institute.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <Badge variant="info">
                        {COACHING_TYPES.find(t => t.value === institute.type)?.label || institute.type}
                      </Badge>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {COACHING_CATEGORIES.find(c => c.value === institute.category)?.label || institute.category}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                      <MapPin className="w-4 h-4" />
                      <span>{institute.city}, {institute.state}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                      <span className="font-medium">{Number(institute.overallRating).toFixed(1)}</span>
                      <span className="text-gray-500 dark:text-gray-400 text-sm">({institute.totalReviews})</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {institute.isActive && <Badge variant="success">Active</Badge>}
                      {institute.isFeatured && <Badge variant="warning">Featured</Badge>}
                      {institute.isVerified && <Badge variant="info">Verified</Badge>}
                      {institute.isPremium && <Badge variant="default">Premium</Badge>}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleToggleInstituteStatus(institute.id, 'isFeatured')}
                        className={`p-2 rounded-lg transition-colors ${institute.isFeatured ? 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-60 dark:hover:bg-gray-7000' : 'hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 text-gray-400 dark:text-gray-500 dark:text-gray-400'}`}
                        title="Toggle Featured"
                      >
                        <Star className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleToggleInstituteStatus(institute.id, 'isVerified')}
                        className={`p-2 rounded-lg transition-colors ${institute.isVerified ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400' : 'hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 text-gray-400 dark:text-gray-500 dark:text-gray-400'}`}
                        title="Toggle Verified"
                      >
                        <CheckCircle className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEditInstitute(institute)}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                      </button>
                      <button
                        onClick={() => handleDeleteInstitute(institute.id)}
                        className="p-2 hover:bg-red-100 dark:hover:bg-red-900/40 dark:bg-red-900/40 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-6 py-4 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Showing {((institutesPage - 1) * 10) + 1} to {Math.min(institutesPage * 10, institutesTotal)} of {institutesTotal} institutes
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setInstitutesPage(p => Math.max(1, p - 1))}
  disabled={institutesPage === 1}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="px-4 py-2 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg font-medium">
              {institutesPage} / {institutesTotalPages}
            </span>
            <button
              onClick={() => setInstitutesPage(p => Math.min(institutesTotalPages, p + 1))}
              disabled={institutesPage === institutesTotalPages}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Render Courses Tab
  const renderCoursesTab = () => (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
          <input
            type="text"
            placeholder="Search courses..."
            value={coursesSearch}
            onChange={(e) => { setCoursesSearch(e.target.value); setCoursesPage(1); }}
            className="pl-10 pr-4 py-2 border dark:border-gray-700 rounded-lg w-64 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          />
        </div>
        <button
          onClick={handleCreateCourse}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Course
        </button>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-900 border-b dark:border-gray-700">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Course</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Institute</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Exam / Duration</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Mode</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Fees</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Status</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {courses.map((course) => (
                <tr key={course.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 transition-colors">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">{course.name}</p>
                      <Badge variant="default">{course.batchType}</Badge>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-gray-600 dark:text-gray-300">{course.coaching?.name || 'N/A'}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium">{course.examType}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{course.duration}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={course.mode === 'online' ? 'info' : course.mode === 'hybrid' ? 'warning' : 'default'}>
                      {course.mode}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium">₹{course.fees.toLocaleString()}</p>
                      {course.discountedFees && (
                        <p className="text-sm text-green-600 dark:text-green-400">₹{course.discountedFees.toLocaleString()}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {course.isActive && <Badge variant="success">Active</Badge>}
                      {course.enrollmentOpen && <Badge variant="info">Enrollment Open</Badge>}
                      {course.isPopular && <Badge variant="warning">Popular</Badge>}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                <button
                        onClick={() => handleEditCourse(course)}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                      </button>
                      <button
                        onClick={() => handleDeleteCourse(course.id)}
                        className="p-2 hover:bg-red-100 dark:hover:bg-red-900/40 dark:bg-red-900/40 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-6 py-4 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Showing {((coursesPage - 1) * 10) + 1} to {Math.min(coursesPage * 10, coursesTotal)} of {coursesTotal} courses
          </p>
          <div className="flex items-center gap-2">
            <button
 onClick={() => setCoursesPage(p => Math.max(1, p - 1))}
              disabled={coursesPage === 1}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg disabled:opacity-50"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="px-4 py-2 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg font-medium">
              {coursesPage} / {coursesTotalPages}
            </span>
            <button
          onClick={() => setCoursesPage(p => Math.min(coursesTotalPages, p + 1))}
              disabled={coursesPage === coursesTotalPages}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg disabled:opacity-50"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Render Reviews Tab
  const renderReviewsTab = () => (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex gap-4">
        {(['all', 'pending', 'approved', 'rejected'] as const).map((filter) => (
          <button
            key={filter}
            onClick={() => { setReviewsFilter(filter); setReviewsPage(1); }}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              reviewsFilter === filter
                ? 'bg-purple-600 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
            }`}
          >
            {filter.charAt(0).toUpperCase() + filter.slice(1)}
          </button>
        ))}
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews.map((review) => (
          <motion.div
            key={review.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 p-6"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold">
                    {review.userName?.[0] || 'U'}
                  </div>
                  <div>
                    <p className="font-semibold">{review.userName || 'Anonymous'}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{review.coaching?.name}</p>
                  </div>
                  <div className="flex items-center gap-1 ml-4">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${star <= review.overallRating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
                      />
                    ))}
                  </div>
                </div>
                {review.title && <h4 className="font-medium mb-2">{review.title}</h4>}
                <p className="text-gray-600 dark:text-gray-300">{review.review}</p>
                <div className="flex items-center gap-4 mt-3 text-sm text-gray-500 dark:text-gray-400">
                  {review.courseEnrolled && <span>Course: {review.courseEnrolled}</span>}
                  {review.yearEnrolled && <span>Year: {review.yearEnrolled}</span>}
                  <span>{new Date(review.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 ml-4">
                {!review.isApproved && !review.isRejected && (
                  <>
                    <button
                      onClick={() => handleApproveReview(review.id)}
                      className="p-2 bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400 rounded-lg hover:bg-green-200 dark:hover:bg-green-800 dark:bg-green-900/50 transition-colors"
                      title="Approve"
                    >
                      <Check className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => {
                        const reason = prompt('Rejection reason:');
                        if (reason) handleRejectReview(review.id, reason);
                      }}
                      className="p-2 bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-800 dark:bg-red-900/50 transition-colors"
                      title="Reject"
                    >
                      <X className="w-5 h-5" />
        </button>
                  </>
                )}
                <button
                  onClick={() => handleDeleteReview(review.id)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                </button>
              </div>
            </div>
            {review.isApproved && <Badge variant="success">Approved</Badge>}
            {review.isRejected && (
              <div className="mt-2">
                <Badge variant="error">Rejected</Badge>
                {review.rejectionReason && (
                  <p className="text-sm text-red-600 dark:text-red-400 mt-1">Reason: {review.rejectionReason}</p>
                )}
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Showing {((reviewsPage - 1) * 10) + 1} to {Math.min(reviewsPage * 10, reviewsTotal)} of {reviewsTotal} reviews
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setReviewsPage(p => Math.max(1, p - 1))}
            disabled={reviewsPage === 1}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg disabled:opacity-50"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="px-4 py-2 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg font-medium">
            {reviewsPage} / {reviewsTotalPages}
          </span>
          <button
            onClick={() => setReviewsPage(p => Math.min(reviewsTotalPages, p + 1))}
            disabled={reviewsPage === reviewsTotalPages}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg disabled:opacity-50"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );

  // Render Statistics Tab
  const renderStatisticsTab = () => {
    if (!statistics) return <div className="text-center py-12">Loading statistics...</div>;

    return (
      <div className="space-y-8">
        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Institutes"
            value={statistics.institutes.total}
            icon={<Building2 className="w-6 h-6 text-purple-600 dark:text-purple-400" />}
            color="border-l dark:border-gray-700-4 border-purple-600"
            subtitle={`${statistics.institutes.active} active`}
          />
          <StatCard
            title="Total Courses"
            value={statistics.courses.total}
            icon={<BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400" />}
            color="border-l dark:border-gray-700-4 border-blue-600"
            subtitle={`${statistics.courses.enrollmentOpen} open`}
          />
          <StatCard
            title="Total Reviews"
            value={statistics.reviews.total}
            icon={<Star className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />}
            color="border-l dark:border-gray-700-4 border-yellow-600"
            subtitle={`${statistics.reviews.pending} pending`}
          />
          <StatCard
            title="Average Rating"
            value={Number(statistics.averageRating).toFixed(1)}
            icon={<TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />}
            color="border-l dark:border-gray-700-4 border-green-600"
          />
        </div>

        {/* Status Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-green-100 dark:bg-green-900/40 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <span className="font-medium text-gray-700 dark:text-gray-300">Verified</span>
            </div>
            <p className="text-3xl font-bold">{statistics.institutes.verified}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-yellow-100 dark:bg-yellow-900/40 rounded-lg">
                <Star className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
              </div>
              <span className="font-medium text-gray-700 dark:text-gray-300">Featured</span>
            </div>
            <p className="text-3xl font-bold">{statistics.institutes.featured}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/40 rounded-lg">
                <Award className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <span className="font-medium text-gray-700 dark:text-gray-300">Premium</span>
            </div>
            <p className="text-3xl font-bold">{statistics.institutes.premium}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg">
                <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <span className="font-medium text-gray-700 dark:text-gray-300">Saved by Users</span>
            </div>
            <p className="text-3xl font-bold">{statistics.totalSavedCoaching}</p>
          </div>
        </div>

        {/* Distribution Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* By Type */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 p-6">
            <h3 className="text-lg font-bold mb-4">By Exam Type</h3>
            <div className="space-y-3">
              {statistics.distribution.byType.slice(0, 8).map((item) => (
                <div key={item.type} className="flex items-center gap-3">
                  <div className="w-24 text-sm text-gray-600 dark:text-gray-300 truncate">
                    {COACHING_TYPES.find(t => t.value === item.type)?.label || item.type}
                  </div>
                  <div className="flex-1 h-6 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-indigo-600 rounded-full"
                      style={{ width: `${(Number(item.count) / statistics.institutes.total) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium w-8">{item.count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* By Category */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 p-6">
            <h3 className="text-lg font-bold mb-4">By Category</h3>
            <div className="space-y-3">
              {statistics.distribution.byCategory.slice(0, 8).map((item) => (
                <div key={item.category} className="flex items-center gap-3">
                  <div className="w-24 text-sm text-gray-600 dark:text-gray-300 truncate">
                    {COACHING_CATEGORIES.find(c => c.value === item.category)?.label || item.category}
                  </div>
                  <div className="flex-1 h-6 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 to-cyan-600 rounded-full"
                      style={{ width: `${(Number(item.count) / statistics.institutes.total) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium w-8">{item.count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* By State */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 p-6">
            <h3 className="text-lg font-bold mb-4">By State (Top 10)</h3>
            <div className="space-y-3">
              {statistics.distribution.byState.map((item) => (
                <div key={item.state} className="flex items-center gap-3">
                  <div className="w-24 text-sm text-gray-600 dark:text-gray-300 truncate">{item.state}</div>
                  <div className="flex-1 h-6 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-green-500 to-emerald-600 rounded-full"
                      style={{ width: `${(Number(item.count) / statistics.institutes.total) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium w-8">{item.count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* By Course Mode */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 p-6">
            <h3 className="text-lg font-bold mb-4">By Course Mode</h3>
            <div className="grid grid-cols-3 gap-4">
              {statistics.distribution.byCourseMode.map((item) => (
                <div key={item.courseMode} className="text-center p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                  <div className="w-12 h-12 mx-auto mb-2 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center">
                    {item.courseMode === 'online' ? (
                      <Wifi className="w-6 h-6 text-white" />
                    ) : item.courseMode === 'hybrid' ? (
                      <Layers className="w-6 h-6 text-white" />
                    ) : (
                      <Building2 className="w-6 h-6 text-white" />
                    )}
                  </div>
                  <p className="text-2xl font-bold">{item.count}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">{item.courseMode}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 p-6">
            <h3 className="text-lg font-bold mb-4">Recent Institutes</h3>
            <div className="space-y-4">
              {statistics.recentActivity.institutes.map((institute) => (
                <div key={institute.id} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
                    {institute.name[0]}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{institute.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{institute.city}, {institute.state}</p>
                  </div>
                  <p className="text-xs text-gray-400">
                    {new Date(institute.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 p-6">
            <h3 className="text-lg font-bold mb-4">Recent Reviews</h3>
            <div className="space-y-4">
              {statistics.recentActivity.reviews.map((review) => (
                <div key={review.id} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    <span className="font-medium">{Number(review.overallRating).toFixed(1)}</span>
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{(review as any).coaching?.name}</p>
                  </div>
                  <Badge variant={review.isApproved ? 'success' : 'warning'}>
                    {review.isApproved ? 'Approved' : 'Pending'}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Institute Form Modal
  const InstituteFormModal = () => {
    const [formData, setFormData] = useState<Partial<Coaching>>(
      selectedInstitute || {
        name: '',
        type: 'iit_jee',
        category: 'engineering',
        city: '',
        state: '',
        courseMode: 'offline',
        hasOnlineClasses: false,
        hasOfflineClasses: true,
        scholarshipAvailable: false,
        isActive: true,
        isFeatured: false,
        isVerified: false,
        isPremium: false,
      }
    );

    const handleChange = (field: string, value: any) => {
      setFormData(prev => ({ ...prev, [field]: value }));
    };

    return (
      <Modal
        isOpen={showInstituteModal}
        onClose={() => setShowInstituteModal(false)}
        title={instituteFormMode === 'create' ? 'Add Coaching Institute' : 'Edit Coaching Institute'}
        size="xl"
      >
        <form onSubmit={(e) => { e.preventDefault(); handleSaveInstitute(formData); }} className="space-y-6">
          {/* Basic Info */}
          <div>
            <h4 className="font-semibold mb-4 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              Basic Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Institute Name *</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => handleChange('name', e.target.value)}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Short Name</label>
                <input
                  type="text"
                  value={formData.shortName || ''}
                  onChange={(e) => handleChange('shortName', e.target.value)}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Type *</label>
                <select
                  value={formData.type || ''}
                  onChange={(e) => handleChange('type', e.target.value)}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                  required
                >
                  {COACHING_TYPES.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category *</label>
                <select
                  value={formData.category || ''}
                  onChange={(e) => handleChange('category', e.target.value)}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                  required
                >
                  {COACHING_CATEGORIES.map(cat => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tagline</label>
                <input
                  type="text"
                  value={formData.tagline || ''}
                  onChange={(e) => handleChange('tagline', e.target.value)}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
          </div>

          {/* Location */}
          <div>
            <h4 className="font-semibold mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              Location
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">City *</label>
                <input
                  type="text"
                  value={formData.city || ''}
                  onChange={(e) => handleChange('city', e.target.value)}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">State *</label>
                <input
                  type="text"
                  value={formData.state || ''}
                  onChange={(e) => handleChange('state', e.target.value)}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Address</label>
                <textarea
                  value={formData.address || ''}
                  onChange={(e) => handleChange('address', e.target.value)}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                  rows={2}
                />
              </div>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4 flex items-center gap-2">
              <Phone className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              Contact Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
                <input
                  type="tel"
                  value={formData.phone || ''}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                <input
                  type="email"
                  value={formData.email || ''}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Website</label>
                <input
                  type="url"
                  value={formData.website || ''}
                  onChange={(e) => handleChange('website', e.target.value)}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
          </div>

          {/* Course Mode */}
          <div>
            <h4 className="font-semibold mb-4 flex items-center gap-2">
              <Layers className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              Course Mode
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Primary Mode</label>
                <select
                  value={formData.courseMode || 'offline'}
                  onChange={(e) => handleChange('courseMode', e.target.value)}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                >
                  {COURSE_MODES.map(mode => (
                    <option key={mode.value} value={mode.value}>{mode.label}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-6 pt-6">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.hasOnlineClasses || false}
                    onChange={(e) => handleChange('hasOnlineClasses', e.target.checked)}
                    className="w-4 h-4 text-purple-600 dark:text-purple-400 rounded"
                  />
                  Online Classes
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.hasOfflineClasses !== false}
                    onChange={(e) => handleChange('hasOfflineClasses', e.target.checked)}
                    className="w-4 h-4 text-purple-600 dark:text-purple-400 rounded"
                  />
                  Offline Classes
                </label>
              </div>
            </div>
          </div>

          {/* Fees & Scholarships */}
          <div>
            <h4 className="font-semibold mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              Fees & Scholarships
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Fee Range</label>
                <input
                  type="text"
                  value={formData.feeRange || ''}
                  onChange={(e) => handleChange('feeRange', e.target.value)}
                  placeholder="₹50,000 - ₹2,00,000"
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Average Fees (₹)</label>
                <input
                  type="number"
                  value={formData.averageFees || ''}
                  onChange={(e) => handleChange('averageFees', parseInt(e.target.value))}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div className="flex items-center pt-6">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.scholarshipAvailable || false}
                    onChange={(e) => handleChange('scholarshipAvailable', e.target.checked)}
                    className="w-4 h-4 text-purple-600 dark:text-purple-400 rounded"
                  />
                  Scholarship Available
                </label>
              </div>
            </div>
          </div>

          {/* Results */}
          <div>
            <h4 className="font-semibold mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              Results & Achievements
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Total Selections</label>
                <input
                  type="number"
                  value={formData.totalSelections || ''}
                  onChange={(e) => handleChange('totalSelections', parseInt(e.target.value))}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Success Rate (%)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.successRate || ''}
                  onChange={(e) => handleChange('successRate', parseFloat(e.target.value))}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">National Rank</label>
                <input
                  type="number"
                  value={formData.nationalRank || ''}
                  onChange={(e) => handleChange('nationalRank', parseInt(e.target.value))}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
          </div>

          {/* Status Flags */}
          <div>
            <h4 className="font-semibold mb-4 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              Status
            </h4>
            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.isActive !== false}
                  onChange={(e) => handleChange('isActive', e.target.checked)}
                  className="w-4 h-4 text-purple-600 dark:text-purple-400 rounded"
                />
                Active
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.isFeatured || false}
                  onChange={(e) => handleChange('isFeatured', e.target.checked)}
                  className="w-4 h-4 text-purple-600 dark:text-purple-400 rounded"
                />
                Featured
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.isVerified || false}
                  onChange={(e) => handleChange('isVerified', e.target.checked)}
                  className="w-4 h-4 text-purple-600 dark:text-purple-400 rounded"
                />
                Verified
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.isPremium || false}
                  onChange={(e) => handleChange('isPremium', e.target.checked)}
                  className="w-4 h-4 text-purple-600 dark:text-purple-400 rounded"
                />
                Premium
              </label>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
            <textarea
              value={formData.description || ''}
              onChange={(e) => handleChange('description', e.target.value)}
              className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
              rows={4}
            />
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-4 pt-4 border-t dark:border-gray-700">
            <button
              type="button"
              onClick={() => setShowInstituteModal(false)}
              className="px-6 py-2 border dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              {instituteFormMode === 'create' ? 'Create Institute' : 'Update Institute'}
            </button>
          </div>
        </form>
      </Modal>
    );
  };

  // Course Form Modal
  const CourseFormModal = () => {
    const [formData, setFormData] = useState<Partial<CoachingCourse>>(
      selectedCourse || {
        name: '',
        examType: '',
        duration: '',
        durationMonths: 12,
        mode: 'offline',
        batchType: 'regular',
        fees: 0,
        enrollmentOpen: true,
        isActive: true,
        isPopular: false,
      }
    );

    const handleChange = (field: string, value: any) => {
      setFormData(prev => ({ ...prev, [field]: value }));
    };

    return (
      <Modal
        isOpen={showCourseModal}
        onClose={() => setShowCourseModal(false)}
        title={courseFormMode === 'create' ? 'Add Course' : 'Edit Course'}
        size="lg"
      >
        <form onSubmit={(e) => { e.preventDefault(); handleSaveCourse(formData); }} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {courseFormMode === 'create' && (
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Coaching Institute *</label>
                <select
                  value={formData.coachingId || ''}
                  onChange={(e) => handleChange('coachingId', e.target.value)}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                  required
                >
                  <option value="">Select Institute</option>
                  {institutes.map(inst => (
                    <option key={inst.id} value={inst.id}>{inst.name}</option>
                  ))}
                </select>
              </div>
            )}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Course Name *</label>
              <input
                type="text"
                value={formData.name || ''}
                onChange={(e) => handleChange('name', e.target.value)}
                className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Exam Type *</label>
              <input
                type="text"
                value={formData.examType || ''}
                onChange={(e) => handleChange('examType', e.target.value)}
                placeholder="e.g., JEE Main + Advanced"
                className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Duration *</label>
              <input
                type="text"
                value={formData.duration || ''}
                onChange={(e) => handleChange('duration', e.target.value)}
                placeholder="e.g., 2 Years"
                className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Duration (Months) *</label>
              <input
                type="number"
                value={formData.durationMonths || ''}
                onChange={(e) => handleChange('durationMonths', parseInt(e.target.value))}
                className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Mode</label>
              <select
                value={formData.mode || 'offline'}
                onChange={(e) => handleChange('mode', e.target.value)}
                className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
              >
                {COURSE_MODES.map(mode => (
                  <option key={mode.value} value={mode.value}>{mode.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Batch Type</label>
              <select
                value={formData.batchType || 'regular'}
                onChange={(e) => handleChange('batchType', e.target.value)}
                className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
              >
                {BATCH_TYPES.map(type => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Fees (₹) *</label>
              <input
                type="number"
                value={formData.fees || ''}
                onChange={(e) => handleChange('fees', parseInt(e.target.value))}
                className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Discounted Fees (₹)</label>
              <input
                type="number"
                value={formData.discountedFees || ''}
                onChange={(e) => handleChange('discountedFees', parseInt(e.target.value))}
                className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.isActive !== false}
                onChange={(e) => handleChange('isActive', e.target.checked)}
                className="w-4 h-4 text-purple-600 dark:text-purple-400 rounded"
              />
              Active
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.enrollmentOpen !== false}
                onChange={(e) => handleChange('enrollmentOpen', e.target.checked)}
                className="w-4 h-4 text-purple-600 dark:text-purple-400 rounded"
              />
              Enrollment Open
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.isPopular || false}
                onChange={(e) => handleChange('isPopular', e.target.checked)}
                className="w-4 h-4 text-purple-600 dark:text-purple-400 rounded"
              />
              Popular
            </label>
          </div>

          <div className="flex justify-end gap-4 pt-4 border-t dark:border-gray-700">
            <button
              type="button"
              onClick={() => setShowCourseModal(false)}
 className="px-6 py-2 border dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              {courseFormMode === 'create' ? 'Create Course' : 'Update Course'}
            </button>
          </div>
        </form>
      </Modal>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Coaching Institute Management</h1>
              <p className="text-gray-500 dark:text-gray-400">Manage coaching institutes across India</p>
            </div>
            <button
              onClick={() => {
                if (activeTab === 'institutes') fetchInstitutes();
                else if (activeTab === 'courses') fetchCourses();
                else if (activeTab === 'reviews') fetchReviews();
                else if (activeTab === 'statistics') fetchStatistics();
              }}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors"
              title="Refresh"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-2 border-t dark:border-gray-700">
            <TabButton
              active={activeTab === 'institutes'}
              onClick={() => setActiveTab('institutes')}
              icon={<Building2 className="w-5 h-5" />}
              label="Institutes"
              count={institutesTotal}
            />
            <TabButton
              active={activeTab === 'courses'}
              onClick={() => setActiveTab('courses')}
              icon={<BookOpen className="w-5 h-5" />}
              label="Courses"
              count={coursesTotal}
            />
            <TabButton
              active={activeTab === 'reviews'}
              onClick={() => setActiveTab('reviews')}
              icon={<Star className="w-5 h-5" />}
              label="Reviews"
              count={reviewsTotal}
            />
            <TabButton
              active={activeTab === 'statistics'}
              onClick={() => setActiveTab('statistics')}
              icon={<BarChart3 className="w-5 h-5" />}
              label="Statistics"
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Error Alert */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-50 dark:bg-red-900/30 border dark:border-gray-700 border-red-200 dark:border-red-800 rounded-lg flex items-center gap-3"
          >
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
            <p className="text-red-700 dark:text-red-300">{error}</p>
            <button onClick={() => setError(null)} className="ml-auto">
              <X className="w-5 h-5 text-red-600 dark:text-red-400" />
            </button>
          </motion.div>
        )}

        {/* Loading Overlay */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <RefreshCw className="w-8 h-8 text-purple-600 dark:text-purple-400 animate-spin" />
          </div>
        )}

        {/* Tab Content */}
        {!loading && (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'institutes' && renderInstitutesTab()}
              {activeTab === 'courses' && renderCoursesTab()}
              {activeTab === 'reviews' && renderReviewsTab()}
              {activeTab === 'statistics' && renderStatisticsTab()}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Modals */}
      <InstituteFormModal />
      <CourseFormModal />
    </div>
  );
};

export default CoachingManagement;
