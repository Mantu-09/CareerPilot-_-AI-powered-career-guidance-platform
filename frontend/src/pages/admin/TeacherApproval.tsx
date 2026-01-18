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
  Award,
  Briefcase,
  GraduationCap,
  Calendar,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Download
} from 'lucide-react';

interface TeacherApplication {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  specialization: string[];
  experience: number;
  education: string;
  institution: string;
  city: string;
  state: string;
  bio: string;
  hourlyRate: number;
  certifications: string[];
  languages: string[];
  availability: string[];
  documents: {
    resume?: string;
    idProof?: string;
    certificates?: string[];
  };
  applicationDate: string;
  status: 'pending' | 'approved' | 'rejected' | 'under_review';
  reviewNotes?: string;
  rating?: number;
  reviewedBy?: string;
  reviewedAt?: string;
}

const TeacherApproval: React.FC = () => {
  const [applications, setApplications] = useState<TeacherApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('pending');
  const [search, setSearch] = useState('');
  const [selectedApplication, setSelectedApplication] = useState<TeacherApplication | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewAction, setReviewAction] = useState<'approve' | 'reject'>('approve');
  const [reviewNotes, setReviewNotes] = useState('');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const stats = {
    pending: applications.filter(a => a.status === 'pending').length,
    underReview: applications.filter(a => a.status === 'under_review').length,
    approved: applications.filter(a => a.status === 'approved').length,
    rejected: applications.filter(a => a.status === 'rejected').length
  };

  useEffect(() => {
    fetchApplications();
  }, [statusFilter]);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      // Mock data
      await new Promise(resolve => setTimeout(resolve, 500));
      setApplications([
        {
          id: '1',
          name: 'Dr. Priya Sharma',
          email: 'priya.sharma@example.com',
          phone: '+91-9876543210',
          specialization: ['Career Counseling', 'Psychology', 'Education Planning'],
          experience: 8,
          education: 'Ph.D. in Psychology',
          institution: 'Delhi University',
          city: 'New Delhi',
          state: 'Delhi',
          bio: 'Experienced career counselor with expertise in helping students choose the right career path based on their interests and aptitudes.',
          hourlyRate: 1500,
          certifications: ['NCDA Certified', 'ICF Coach'],
          languages: ['English', 'Hindi'],
          availability: ['Mon', 'Wed', 'Fri'],
          documents: {
            resume: '/documents/resume1.pdf',
            idProof: '/documents/id1.pdf',
            certificates: ['/documents/cert1.pdf']
          },
          applicationDate: '2024-12-01',
          status: 'pending'
        },
        {
          id: '2',
          name: 'Rajesh Kumar',
          email: 'rajesh.kumar@example.com',
          phone: '+91-9876543211',
          specialization: ['Engineering Guidance', 'JEE Preparation', 'IIT Counseling'],
          experience: 12,
          education: 'M.Tech IIT Delhi',
          institution: 'IIT Delhi',
          city: 'Mumbai',
          state: 'Maharashtra',
          bio: 'IIT alumnus helping students crack JEE and choose the best engineering college.',
          hourlyRate: 2000,
          certifications: ['GATE Expert'],
          languages: ['English', 'Hindi', 'Marathi'],
          availability: ['Tue', 'Thu', 'Sat'],
          documents: {
            resume: '/documents/resume2.pdf',
            idProof: '/documents/id2.pdf'
          },
          applicationDate: '2024-11-28',
          status: 'under_review',
          reviewNotes: 'Verifying certifications'
        },
        {
          id: '3',
          name: 'Dr. Anjali Verma',
          email: 'anjali.verma@example.com',
          phone: '+91-9876543212',
          specialization: ['Medical Counseling', 'NEET Guidance', 'MBBS Admissions'],
          experience: 15,
          education: 'MBBS, MD',
          institution: 'AIIMS Delhi',
          city: 'Chennai',
          state: 'Tamil Nadu',
          bio: 'Senior medical professional guiding aspiring doctors through their journey.',
          hourlyRate: 2500,
          certifications: ['MCI Registered'],
          languages: ['English', 'Hindi', 'Tamil'],
          availability: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
          documents: {
            resume: '/documents/resume3.pdf',
            idProof: '/documents/id3.pdf',
            certificates: ['/documents/cert3.pdf', '/documents/cert3b.pdf']
          },
          applicationDate: '2024-11-25',
          status: 'approved',
          reviewedBy: 'Admin',
          reviewedAt: '2024-11-27'
        },
        {
          id: '4',
          name: 'Suresh Patel',
          email: 'suresh.patel@example.com',
          phone: '+91-9876543213',
          specialization: ['Business Studies', 'MBA Guidance'],
          experience: 3,
          education: 'MBA',
          institution: 'Local College',
          city: 'Ahmedabad',
          state: 'Gujarat',
          bio: 'MBA graduate offering career guidance.',
          hourlyRate: 500,
          certifications: [],
          languages: ['English', 'Hindi', 'Gujarati'],
          availability: ['Sat', 'Sun'],
          documents: {},
          applicationDate: '2024-11-30',
          status: 'rejected',
          reviewNotes: 'Insufficient experience and missing certifications',
          reviewedBy: 'Admin',
          reviewedAt: '2024-12-02'
        }
      ]);
    } catch (err) {
      console.error('Failed to fetch applications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async () => {
    if (!selectedApplication) return;
    
    // API call to update status
    console.log('Reviewing application:', selectedApplication.id, reviewAction, reviewNotes);
    
    // Update local state
    setApplications(prev => prev.map(app => 
      app.id === selectedApplication.id 
        ? { ...app, status: reviewAction === 'approve' ? 'approved' : 'rejected', reviewNotes }
        : app
    ));
    
    setShowReviewModal(false);
    setSelectedApplication(null);
    setReviewNotes('');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'under_review': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'approved': return 'bg-green-100 text-green-700 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const filteredApplications = applications.filter(app => {
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchesSearch = app.name.toLowerCase().includes(search.toLowerCase()) ||
                         app.email.toLowerCase().includes(search.toLowerCase()) ||
                         app.specialization.some(s => s.toLowerCase().includes(search.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Teacher/Counselor Approval</h1>
        <p className="text-gray-600">Review and approve counselor applications</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl border border-gray-200 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pending Review</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl border border-gray-200 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Under Review</p>
              <p className="text-2xl font-bold text-blue-600">{stats.underReview}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Eye className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl border border-gray-200 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Approved</p>
              <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <UserCheck className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl border border-gray-200 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Rejected</p>
              <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
              <UserX className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, or specialization..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-2">
            {['all', 'pending', 'under_review', 'approved', 'rejected'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  statusFilter === status
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {status === 'all' ? 'All' : status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Applications List */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="w-12 h-12 text-gray-300 mb-4" />
            <p className="text-gray-500">No applications found</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredApplications.map(application => (
              <div key={application.id} className="hover:bg-gray-50 transition-colors">
                {/* Main Row */}
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                      <span className="text-lg font-semibold text-primary-600">
                        {application.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{application.name}</h3>
                      <div className="flex items-center gap-3 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          {application.email}
                        </span>
                        <span className="flex items-center gap-1">
                          <Briefcase className="w-3 h-3" />
                          {application.experience} years
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right hidden md:block">
                      <p className="text-sm font-medium text-gray-900">₹{application.hourlyRate}/hr</p>
                      <p className="text-xs text-gray-500">{application.applicationDate}</p>
                    </div>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(application.status)}`}>
                      {application.status.replace('_', ' ')}
                    </span>
                    {application.status === 'pending' && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedApplication(application);
                            setReviewAction('approve');
                            setShowReviewModal(true);
                          }}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                          title="Approve"
                        >
                          <Check className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedApplication(application);
                            setReviewAction('reject');
                            setShowReviewModal(true);
                          }}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                          title="Reject"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                    <button
                      onClick={() => setExpandedRow(expandedRow === application.id ? null : application.id)}
                      className="p-2 text-gray-400 hover:text-gray-600 rounded-lg"
                      title="View Details"
                    >
                      {expandedRow === application.id ? (
                        <ChevronUp className="w-5 h-5" />
                      ) : (
                        <ChevronDown className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Details */}
                <AnimatePresence>
                  {expandedRow === application.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden bg-gray-50 border-t border-gray-200"
                    >
                      <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Contact Info */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-3">Contact Information</h4>
                          <div className="space-y-2">
                            <p className="flex items-center gap-2 text-sm text-gray-600">
                              <Phone className="w-4 h-4" />
                              {application.phone}
                            </p>
                            <p className="flex items-center gap-2 text-sm text-gray-600">
                              <MapPin className="w-4 h-4" />
                              {application.city}, {application.state}
                            </p>
                          </div>
                        </div>

                        {/* Education & Experience */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-3">Qualifications</h4>
                          <div className="space-y-2">
                            <p className="flex items-center gap-2 text-sm text-gray-600">
                              <GraduationCap className="w-4 h-4" />
                              {application.education}
                            </p>
                            <p className="flex items-center gap-2 text-sm text-gray-600">
                              <Award className="w-4 h-4" />
                              {application.institution}
                            </p>
                          </div>
                        </div>

                        {/* Specializations */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-3">Specializations</h4>
                          <div className="flex flex-wrap gap-2">
                            {application.specialization.map((spec, i) => (
                              <span key={i} className="px-2 py-1 text-xs bg-primary-100 text-primary-700 rounded-full">
                                {spec}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Bio */}
                        <div className="md:col-span-2">
                          <h4 className="text-sm font-semibold text-gray-900 mb-3">Bio</h4>
                          <p className="text-sm text-gray-600">{application.bio}</p>
                        </div>

                        {/* Certifications */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-3">Certifications</h4>
                          {application.certifications.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                              {application.certifications.map((cert, i) => (
                                <span key={i} className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded-full">
                                  {cert}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm text-gray-400">No certifications provided</p>
                          )}
                        </div>

                        {/* Languages & Availability */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-3">Languages</h4>
                          <p className="text-sm text-gray-600">{application.languages.join(', ')}</p>
                        </div>

                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-3">Availability</h4>
                          <p className="text-sm text-gray-600">{application.availability.join(', ')}</p>
                        </div>

                        {/* Documents */}
                        <div className="md:col-span-3">
                          <h4 className="text-sm font-semibold text-gray-900 mb-3">Documents</h4>
                          <div className="flex flex-wrap gap-3">
                            {application.documents.resume && (
                              <a
                                href={application.documents.resume}
                                className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 hover:border-primary-300 hover:text-primary-600"
                              >
                                <FileText className="w-4 h-4" />
                                Resume
                                <Download className="w-3 h-3" />
                              </a>
                            )}
                            {application.documents.idProof && (
                              <a
                                href={application.documents.idProof}
                                className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 hover:border-primary-300 hover:text-primary-600"
                              >
                                <FileText className="w-4 h-4" />
                                ID Proof
                                <Download className="w-3 h-3" />
                              </a>
                            )}
                            {application.documents.certificates?.map((cert, i) => (
                              <a
                                key={i}
                                href={cert}
                                className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 hover:border-primary-300 hover:text-primary-600"
                              >
                                <Award className="w-4 h-4" />
                                Certificate {i + 1}
                                <Download className="w-3 h-3" />
                              </a>
                            ))}
                          </div>
                        </div>

                        {/* Review Notes */}
                        {application.reviewNotes && (
                          <div className="md:col-span-3 bg-white rounded-lg p-4 border border-gray-200">
                            <h4 className="text-sm font-semibold text-gray-900 mb-2">Review Notes</h4>
                            <p className="text-sm text-gray-600">{application.reviewNotes}</p>
                            {application.reviewedBy && (
                              <p className="text-xs text-gray-400 mt-2">
                                Reviewed by {application.reviewedBy} on {application.reviewedAt}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review Modal */}
      <AnimatePresence>
        {showReviewModal && selectedApplication && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowReviewModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-xl max-w-md w-full"
              onClick={e => e.stopPropagation()}
            >
              <div className={`p-6 border-b ${
                reviewAction === 'approve' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
              }`}>
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    reviewAction === 'approve' ? 'bg-green-100' : 'bg-red-100'
                  }`}>
                    {reviewAction === 'approve' ? (
                      <UserCheck className="w-6 h-6 text-green-600" />
                    ) : (
                      <UserX className="w-6 h-6 text-red-600" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">
                      {reviewAction === 'approve' ? 'Approve Application' : 'Reject Application'}
                    </h2>
                    <p className="text-sm text-gray-600">{selectedApplication.name}</p>
                  </div>
                </div>
              </div>
              <div className="p-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Review Notes {reviewAction === 'reject' && <span className="text-red-500">*</span>}
                </label>
                <textarea
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder={reviewAction === 'approve' 
                    ? 'Add any notes (optional)...'
                    : 'Please provide a reason for rejection...'}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                />
              </div>
              <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowReviewModal(false);
                    setReviewNotes('');
                  }}
                  className="px-4 py-2 text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReview}
                  disabled={reviewAction === 'reject' && !reviewNotes.trim()}
                  className={`px-4 py-2 text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed ${
                    reviewAction === 'approve'
                      ? 'bg-green-600 hover:bg-green-700'
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {reviewAction === 'approve' ? 'Approve' : 'Reject'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TeacherApproval;
