import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Filter,
  Check,
  X,
  Eye,
  Clock,
  UserCheck,
  UserX,
  Mail,
  Phone,
  MapPin,
  FileText,
  Star,
  Briefcase,
  GraduationCap,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  User,
  IndianRupee,
  Home,
  MapPinned,
  Users,
  ShieldCheck,
  Ban,
  RefreshCw
} from 'lucide-react';
import { API_BASE_URL } from '../../config/apiBaseUrl';

interface HomeTutor {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone: string;
  alternate_phone?: string;
  gender: 'male' | 'female' | 'other';
  date_of_birth?: string;
  profile_image?: string;
  tutor_type: 'student' | 'professional' | 'retired' | 'homemaker' | 'working';
  current_occupation?: string;
  institution_name?: string;
  city: string;
  state: string;
  area: string;
  pincode: string;
  full_address?: string;
  service_radius_km: number;
  subjects: string[];
  classes: string[];
  boards: string[];
  languages: string[];
  experience_years: number;
  total_students_taught: number;
  highest_qualification: string;
  qualification_details?: string;
  specializations?: string[];
  achievements?: string;
  id_proof_type?: string;
  id_proof_number?: string;
  id_proof_image?: string;
  education_proof_image?: string;
  address_proof_image?: string;
  hourly_rate: number;
  monthly_rate?: number;
  is_negotiable: boolean;
  demo_class_free: boolean;
  available_days: string[];
  available_time_slots: { morning?: boolean; afternoon?: boolean; evening?: boolean };
  max_students: number;
  current_students: number;
  bio: string;
  teaching_methodology?: string;
  why_choose_me?: string;
  verification_status: 'pending' | 'under_review' | 'approved' | 'rejected' | 'suspended';
  verified_at?: string;
  verified_by?: string;
  rejection_reason?: string;
  admin_notes?: string;
  rating: number;
  total_reviews: number;
  is_active: boolean;
  is_available: boolean;
  profile_views: number;
  contact_requests: number;
  created_at: string;
  updated_at: string;
  user?: {
    firstName?: string;
    lastName?: string;
  };
}

interface TutorStats {
  total: number;
  pending: number;
  under_review: number;
  approved: number;
  rejected: number;
  suspended: number;
  active: number;
}

const HomeTutorApproval: React.FC = () => {
  const [tutors, setTutors] = useState<HomeTutor[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [selectedTutor, setSelectedTutor] = useState<HomeTutor | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [reviewAction, setReviewAction] = useState<'approved' | 'rejected' | 'under_review' | 'suspended'>('approved');
  const [reviewNotes, setReviewNotes] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [stats, setStats] = useState<TutorStats>({
    total: 0,
    pending: 0,
    under_review: 0,
    approved: 0,
    rejected: 0,
    suspended: 0,
    active: 0
  });

  const API_BASE = API_BASE_URL;
useEffect(() => {
    fetchTutors();
    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const fetchTutors = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const endpoint = statusFilter === 'pending' 
        ? `${API_BASE}/api/v1/home-tutors/admin/pending`
        : `${API_BASE}/api/v1/home-tutors/admin/all${statusFilter !== 'all' ? `?status=${statusFilter}` : ''}`;
      
      const response = await fetch(endpoint, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setTutors(data.data.tutors || []);
        }
      } else {
        console.error('Failed to fetch tutors:', response.statusText);
        setTutors([]);
      }
    } catch (err) {
      console.error('Failed to fetch tutors:', err);
      setTutors([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/api/v1/home-tutors/admin/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data) {
          // Parse the byStatus array to get counts
          const byStatus = data.data.byStatus || [];
          const statusCounts: Record<string, number> = {};
          byStatus.forEach((item: { verification_status: string; count: string }) => {
            statusCounts[item.verification_status] = parseInt(item.count) || 0;
          });
          
          setStats({
            total: data.data.overview?.totalTutors || 0,
            pending: statusCounts['pending'] || 0,
            under_review: statusCounts['under_review'] || 0,
            approved: statusCounts['approved'] || 0,
            rejected: statusCounts['rejected'] || 0,
            suspended: statusCounts['suspended'] || 0,
            active: data.data.overview?.activeTutors || 0
          });
        }
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  const handleReview = async () => {
    if (!selectedTutor) return;
    
    setReviewSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${API_BASE}/api/v1/home-tutors/admin/${selectedTutor.id}/verify`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            action: reviewAction === 'approved' ? 'approve' 
                 : reviewAction === 'rejected' ? 'reject'
                 : reviewAction === 'under_review' ? 'review'
                 : reviewAction === 'suspended' ? 'suspend'
                 : reviewAction,
            admin_notes: reviewNotes,
            rejection_reason: reviewAction === 'rejected' ? reviewNotes : undefined
          })
        }
      );
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        // Update local state
        setTutors(prev => prev.map(t => 
          t.id === selectedTutor.id 
            ? { ...t, verification_status: reviewAction, admin_notes: reviewNotes }
            : t
        ));
        fetchStats();
        setShowReviewModal(false);
        setSelectedTutor(null);
        setReviewNotes('');
      } else {
        alert(`Failed to update tutor status: ${data.message || 'Unknown error'}`);
      }
    } catch (err) {
      console.error('Failed to review tutor:', err);
      alert('Failed to update tutor status. Please try again.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800';
      case 'under_review': return 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'approved': return 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800';
      case 'rejected': return 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800';
      case 'suspended': return 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'under_review': return <Eye className="w-4 h-4" />;
      case 'approved': return <UserCheck className="w-4 h-4" />;
      case 'rejected': return <UserX className="w-4 h-4" />;
      case 'suspended': return <Ban className="w-4 h-4" />;
      default: return null;
    }
  };

  const getTutorTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      student: 'College Student',
      professional: 'Professional Teacher',
      retired: 'Retired Professional',
      homemaker: 'Homemaker',
      working: 'Working Professional'
    };
    return labels[type] || type;
  };

  const filteredTutors = tutors.filter(tutor => {
    const matchesSearch = search === '' || 
      tutor.full_name.toLowerCase().includes(search.toLowerCase()) ||
      tutor.email.toLowerCase().includes(search.toLowerCase()) ||
      tutor.city.toLowerCase().includes(search.toLowerCase()) ||
      tutor.subjects.some(s => s.toLowerCase().includes(search.toLowerCase()));
    
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Home Tutor Approval</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Review and manage home tutor registrations</p>
        </div>
        <button
          onClick={() => { fetchTutors(); fetchStats(); }}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <Users className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border dark:border-gray-700 border-yellow-100 cursor-pointer"
          onClick={() => setStatusFilter('pending')}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 dark:bg-yellow-900/40 rounded-lg">
              <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{stats.pending}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Pending</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border dark:border-gray-700 border-blue-100 cursor-pointer"
          onClick={() => setStatusFilter('under_review')}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg">
              <Eye className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.under_review}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Under Review</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border dark:border-gray-700 border-green-100 cursor-pointer"
          onClick={() => setStatusFilter('approved')}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-900/40 rounded-lg">
              <UserCheck className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.approved}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Approved</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border dark:border-gray-700 border-red-100 cursor-pointer"
          onClick={() => setStatusFilter('rejected')}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 dark:bg-red-900/40 rounded-lg">
              <UserX className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">{stats.rejected}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Rejected</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border dark:border-gray-700 border-orange-100 cursor-pointer"
          onClick={() => setStatusFilter('suspended')}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 dark:bg-orange-900/40 rounded-lg">
              <Ban className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{stats.suspended}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Suspended</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border dark:border-gray-700 border-emerald-100 cursor-pointer"
          onClick={() => setStatusFilter('all')}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-100 dark:bg-emerald-900/40 rounded-lg">
              <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{stats.active}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Active</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, city, or subject..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              title="Filter by status"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="under_review">Under Review</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tutors Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b dark:border-gray-700-2 border-indigo-600"></div>
          </div>
        ) : filteredTutors.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500 dark:text-gray-400">
            <Home className="w-12 h-12 mb-4 text-gray-300" />
            <p className="text-lg">No tutors found</p>
            <p className="text-sm">Try adjusting your search or filter criteria</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900 border-b dark:border-gray-700 border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Tutor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Subjects
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Fee
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Applied
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredTutors.map((tutor) => (
                  <React.Fragment key={tutor.id}>
                    <tr className="hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          {tutor.profile_image ? (
                            <img
                              src={tutor.profile_image}
                              alt={tutor.full_name}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                              <span className="text-indigo-600 dark:text-indigo-400 font-semibold">
                                {tutor.full_name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">{tutor.full_name}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{tutor.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-600 dark:text-gray-300">
                          {getTutorTypeLabel(tutor.tutor_type)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-300">
                          <MapPin className="w-4 h-4" />
                          {tutor.area}, {tutor.city}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {tutor.subjects.slice(0, 3).map((subject, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs rounded-full"
                            >
                              {subject}
                            </span>
                          ))}
                          {tutor.subjects.length > 3 && (
                            <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-xs rounded-full">
                              +{tutor.subjects.length - 3}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-1 text-sm font-medium text-gray-900 dark:text-white">
                          <IndianRupee className="w-4 h-4" />
                          {tutor.hourly_rate}/hr
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border dark:border-gray-700 ${getStatusColor(tutor.verification_status)}`}>
                          {getStatusIcon(tutor.verification_status)}
                          {tutor.verification_status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {new Date(tutor.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setSelectedTutor(tutor);
                              setShowViewModal(true);
                            }}
                            className="p-2 text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedTutor(tutor);
                              setReviewAction('approved');
                              setReviewNotes(tutor.admin_notes || '');
                              setShowReviewModal(true);
                            }}
                            className="p-2 text-gray-500 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-300 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 dark:bg-green-900/30 rounded-lg transition-colors"
                            title="Review"
                          >
                            <ShieldCheck className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setExpandedRow(expandedRow === tutor.id ? null : tutor.id)}
                            className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors"
                            title={expandedRow === tutor.id ? "Collapse" : "Expand details"}
                          >
                            {expandedRow === tutor.id ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                    <AnimatePresence>
                      {expandedRow === tutor.id && (
                        <tr>
                          <td colSpan={8} className="px-6 py-4 bg-gray-50 dark:bg-gray-900">
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="grid grid-cols-1 md:grid-cols-3 gap-4"
                            >
                              <div className="space-y-2">
                                <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                  <User className="w-4 h-4" /> Contact Info
                                </h4>
                                <p className="text-sm text-gray-600 dark:text-gray-300 flex items-center gap-2">
                                  <Phone className="w-4 h-4" /> {tutor.phone}
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-300 flex items-center gap-2">
                                  <Mail className="w-4 h-4" /> {tutor.email}
                                </p>
                                {tutor.alternate_phone && (
                                  <p className="text-sm text-gray-600 dark:text-gray-300 flex items-center gap-2">
                                    <Phone className="w-4 h-4" /> {tutor.alternate_phone} (Alt)
                                  </p>
                                )}
                              </div>
                              <div className="space-y-2">
                                <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                  <GraduationCap className="w-4 h-4" /> Qualifications
                                </h4>
                                <p className="text-sm text-gray-600 dark:text-gray-300">{tutor.highest_qualification}</p>
                                <p className="text-sm text-gray-600 dark:text-gray-300">Experience: {tutor.experience_years} years</p>
                                <p className="text-sm text-gray-600 dark:text-gray-300">Students taught: {tutor.total_students_taught}</p>
                              </div>
                              <div className="space-y-2">
                                <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                  <MapPinned className="w-4 h-4" /> Full Address
                                </h4>
                                <p className="text-sm text-gray-600 dark:text-gray-300">
                                  {tutor.full_address || `${tutor.area}, ${tutor.city}, ${tutor.state} - ${tutor.pincode}`}
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-300">Service radius: {tutor.service_radius_km} km</p>
                              </div>
                              <div className="md:col-span-3 space-y-2">
                                <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                  <FileText className="w-4 h-4" /> Bio
                                </h4>
                                <p className="text-sm text-gray-600 dark:text-gray-300">{tutor.bio}</p>
                              </div>
                              {tutor.admin_notes && (
                                <div className="md:col-span-3 space-y-2">
                                  <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                    <MessageSquare className="w-4 h-4" /> Admin Notes
                                  </h4>
                                  <p className="text-sm text-gray-600 dark:text-gray-300 bg-yellow-50 dark:bg-yellow-900/30 p-2 rounded">{tutor.admin_notes}</p>
                                </div>
                              )}
                            </motion.div>
                          </td>
                        </tr>
                      )}
                    </AnimatePresence>
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Modal */}
      <AnimatePresence>
        {showViewModal && selectedTutor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowViewModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-4">
                  {selectedTutor.profile_image ? (
                    <img
                      src={selectedTutor.profile_image}
                      alt={selectedTutor.full_name}
                      className="w-20 h-20 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                      <span className="text-indigo-600 dark:text-indigo-400 font-bold text-2xl">
                        {selectedTutor.full_name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">{selectedTutor.full_name}</h2>
                    <p className="text-gray-500 dark:text-gray-400">{getTutorTypeLabel(selectedTutor.tutor_type)}</p>
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border dark:border-gray-700 mt-2 ${getStatusColor(selectedTutor.verification_status)}`}>
                      {getStatusIcon(selectedTutor.verification_status)}
                      {selectedTutor.verification_status.replace('_', ' ')}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setShowViewModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  title="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Contact Information */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white border-b dark:border-gray-700 pb-2">Contact Information</h3>
                  <div className="space-y-2 text-sm">
                    <p className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                      <span>{selectedTutor.email}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                      <span>{selectedTutor.phone}</span>
                    </p>
                    {selectedTutor.alternate_phone && (
                      <p className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                        <span>{selectedTutor.alternate_phone} (Alt)</span>
                      </p>
                    )}
                    <p className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                      <span>{selectedTutor.area}, {selectedTutor.city}, {selectedTutor.state} - {selectedTutor.pincode}</span>
                    </p>
                  </div>
                </div>

                {/* Teaching Information */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white border-b dark:border-gray-700 pb-2">Teaching Information</h3>
                  <div className="space-y-2 text-sm">
                    <p className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                      <span>Experience: {selectedTutor.experience_years} years</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                      <span>Students taught: {selectedTutor.total_students_taught}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <IndianRupee className="w-4 h-4 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                      <span>₹{selectedTutor.hourly_rate}/hr {selectedTutor.is_negotiable && '(Negotiable)'}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                      <span>{selectedTutor.highest_qualification}</span>
                    </p>
                  </div>
                </div>

                {/* Subjects */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white border-b dark:border-gray-700 pb-2">Subjects</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedTutor.subjects.map((subject, idx) => (
                      <span key={idx} className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full text-sm">
                        {subject}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Classes */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white border-b dark:border-gray-700 pb-2">Classes</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedTutor.classes.map((cls, idx) => (
                      <span key={idx} className="px-3 py-1 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full text-sm">
                        {cls}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Boards */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white border-b dark:border-gray-700 pb-2">Boards</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedTutor.boards.map((board, idx) => (
                      <span key={idx} className="px-3 py-1 bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-full text-sm">
                        {board}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Languages */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white border-b dark:border-gray-700 pb-2">Languages</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedTutor.languages.map((lang, idx) => (
                      <span key={idx} className="px-3 py-1 bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-full text-sm">
                        {lang}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Bio */}
                <div className="md:col-span-2 space-y-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white border-b dark:border-gray-700 pb-2">Bio</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{selectedTutor.bio}</p>
                </div>

                {/* Teaching Methodology */}
                {selectedTutor.teaching_methodology && (
                  <div className="md:col-span-2 space-y-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white border-b dark:border-gray-700 pb-2">Teaching Methodology</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{selectedTutor.teaching_methodology}</p>
                  </div>
                )}

                {/* Documents */}
                <div className="md:col-span-2 space-y-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white border-b dark:border-gray-700 pb-2">Documents</h3>
                  <div className="grid grid-cols-3 gap-4">
                    {selectedTutor.id_proof_image && (
                      <a 
                        href={selectedTutor.id_proof_image} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-900 dark:hover:bg-gray-700 dark:bg-gray-900 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 transition-colors"
                      >
                        <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                        <span className="text-sm">ID Proof</span>
                      </a>
                    )}
                    {selectedTutor.education_proof_image && (
                      <a 
                        href={selectedTutor.education_proof_image} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 transition-colors"
                      >
                        <GraduationCap className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-sm">Education Proof</span>
                      </a>
                    )}
                    {selectedTutor.address_proof_image && (
                      <a 
                        href={selectedTutor.address_proof_image} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 transition-colors"
                      >
                        <MapPinned className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                        <span className="text-sm">Address Proof</span>
                      </a>
                    )}
                  </div>
                </div>

                {/* Activity Stats */}
                <div className="md:col-span-2 space-y-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white border-b dark:border-gray-700 pb-2">Activity</h3>
                  <div className="grid grid-cols-4 gap-4">
                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                      <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{selectedTutor.profile_views}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Profile Views</p>
                    </div>
                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                      <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{selectedTutor.contact_requests}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Contact Requests</p>
                    </div>
                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                      <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400 flex items-center justify-center gap-1">
                        <Star className="w-5 h-5 fill-current" /> {Number(selectedTutor.rating || 0).toFixed(1)}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{selectedTutor.total_reviews} Reviews</p>
                    </div>
                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{selectedTutor.current_students}/{selectedTutor.max_students}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Students</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t dark:border-gray-700">
                <button
                  onClick={() => setShowViewModal(false)}
                  className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    setShowViewModal(false);
                    setReviewAction('approved');
                    setReviewNotes(selectedTutor.admin_notes || '');
                    setShowReviewModal(true);
                  }}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Review Application
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Review Modal */}
      <AnimatePresence>
        {showReviewModal && selectedTutor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => !reviewSubmitting && setShowReviewModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Review Tutor Application</h2>
              
              <div className="flex items-center gap-3 mb-6">
                {selectedTutor.profile_image ? (
                  <img
                    src={selectedTutor.profile_image}
                    alt={selectedTutor.full_name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                    <span className="text-indigo-600 dark:text-indigo-400 font-semibold">
                      {selectedTutor.full_name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{selectedTutor.full_name}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{selectedTutor.email}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Verification Status
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setReviewAction('approved')}
                      className={`p-3 rounded-lg border-2 transition-all flex items-center justify-center gap-2 ${
                        reviewAction === 'approved'
                          ? 'border-green-500 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                          : 'border-gray-200 dark:border-gray-700 hover:border-green-300 dark:border-green-700'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                      Approve
                    </button>
                    <button
                      onClick={() => setReviewAction('rejected')}
                      className={`p-3 rounded-lg border-2 transition-all flex items-center justify-center gap-2 ${
                        reviewAction === 'rejected'
                          ? 'border-red-500 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                          : 'border-gray-200 dark:border-gray-700 hover:border-red-300 dark:border-red-700'
                      }`}
                    >
                      <X className="w-4 h-4" />
                      Reject
                    </button>
                    <button
                      onClick={() => setReviewAction('under_review')}
                      className={`p-3 rounded-lg border-2 transition-all flex items-center justify-center gap-2 ${
                        reviewAction === 'under_review'
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                          : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:border-blue-700'
                      }`}
                    >
                      <Eye className="w-4 h-4" />
                      Under Review
                    </button>
                    <button
                      onClick={() => setReviewAction('suspended')}
                      className={`p-3 rounded-lg border-2 transition-all flex items-center justify-center gap-2 ${
                        reviewAction === 'suspended'
                          ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300'
                          : 'border-gray-200 dark:border-gray-700 hover:border-orange-300 dark:border-orange-700'
                      }`}
                    >
                      <Ban className="w-4 h-4" />
                      Suspend
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    {reviewAction === 'rejected' ? 'Rejection Reason' : 'Admin Notes'}
                  </label>
                  <textarea
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                    placeholder={reviewAction === 'rejected' 
                      ? 'Please provide a reason for rejection...' 
                      : 'Add any notes about this tutor...'
                    }
                  />
                </div>

                {reviewAction === 'approved' && (
                  <div className="p-3 bg-green-50 dark:bg-green-900/30 border dark:border-gray-700 border-green-200 dark:border-green-800 rounded-lg">
                    <p className="text-sm text-green-700 dark:text-green-300 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" />
                      This tutor will be visible in public search after approval.
                    </p>
                  </div>
                )}

                {reviewAction === 'rejected' && (
                  <div className="p-3 bg-red-50 dark:bg-red-900/30 border dark:border-gray-700 border-red-200 dark:border-red-800 rounded-lg">
                    <p className="text-sm text-red-700 dark:text-red-300 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" />
                      The tutor will be notified about the rejection reason.
                    </p>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowReviewModal(false)}
                  disabled={reviewSubmitting}
                  className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReview}
                  disabled={reviewSubmitting || (reviewAction === 'rejected' && !reviewNotes.trim())}
                  className={`px-4 py-2 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2 ${
                    reviewAction === 'approved' ? 'bg-green-600 hover:bg-green-700' :
                    reviewAction === 'rejected' ? 'bg-red-600 hover:bg-red-700' :
                    reviewAction === 'suspended' ? 'bg-orange-600 hover:bg-orange-700' :
                    'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {reviewSubmitting && (
                    <div className="w-4 h-4 border-2 border-white border-t dark:border-gray-700-transparent rounded-full animate-spin"></div>
                  )}
                  {reviewAction === 'approved' ? 'Approve Tutor' :
                   reviewAction === 'rejected' ? 'Reject Tutor' :
                   reviewAction === 'suspended' ? 'Suspend Tutor' :
                   'Mark Under Review'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default HomeTutorApproval;
