import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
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
  Award,
  Briefcase,
  GraduationCap,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Download,
  Plus,
  User,
  Lock,
  Globe,
  BookOpen,
  Building,
  Copy,
  Camera,
  Image,
  Upload,
  Edit2,
  Trash2,
  RotateCcw
} from 'lucide-react';
import { API_BASE_URL } from '../../config/apiBaseUrl';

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
  coachingName?: string;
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
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [selectedApplication, setSelectedApplication] = useState<TeacherApplication | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewAction, setReviewAction] = useState<'approve' | 'reject'>('approve');
  const [reviewNotes, setReviewNotes] = useState('');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  // CRUD Modal States
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [editForm, setEditForm] = useState<TeacherApplication | null>(null);

  // Add Teacher Modal State
  const [showAddTeacherModal, setShowAddTeacherModal] = useState(false);
  const [addTeacherSubmitting, setAddTeacherSubmitting] = useState(false);
  const [createdTeacherCredentials, setCreatedTeacherCredentials] = useState<{email: string, password: string} | null>(null);
  const [addTeacherForm, setAddTeacherForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    coachingName: '',
    specializations: [] as string[],
    experience: 0,
    education: '',
    institution: '',
    city: '',
    state: '',
    bio: '',
    hourlyRate: 0,
    rateType: 'hourly' as 'hourly' | 'monthly' | 'yearly' | 'per_class',
    certifications: [] as string[],
    languages: ['English', 'Hindi'],
    availability: ['weekdays', 'weekends'],
    teachingMode: 'both',
    profilePhoto: '' as string,
    coachingPhoto: '' as string
  });
  const profilePhotoRef = useRef<HTMLInputElement>(null);
  const coachingPhotoRef = useRef<HTMLInputElement>(null);
  const [specializationInput, setSpecializationInput] = useState('');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [certificationInput, setCertificationInput] = useState('');

  const INDIAN_STATES = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
    'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
    'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
    'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
    'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Chandigarh'
  ];

  const COMMON_SUBJECTS = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English',
    'Hindi', 'Computer Science', 'Economics', 'Accountancy', 'Business Studies',
    'History', 'Geography', 'Political Science', 'Psychology', 'Sociology'
  ];

  const stats = {
    pending: applications.filter(a => a.status === 'pending').length,
    underReview: applications.filter(a => a.status === 'under_review').length,
    approved: applications.filter(a => a.status === 'approved').length,
    rejected: applications.filter(a => a.status === 'rejected').length
  };

  useEffect(() => {
    fetchApplications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${API_BASE_URL}/api/v1/admin/teachers/applications?status=${statusFilter === 'all' ? '' : statusFilter}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data.applications) {
          // Map API response to match interface
          const mappedApplications: TeacherApplication[] = data.data.applications.map((app: any) => ({
            id: app.id,
            name: app.name,
            email: app.email,
            phone: app.phone || '',
            avatar: app.avatar,
            specialization: app.specializations || [],
            experience: app.experience || 0,
            education: app.education || '',
            institution: app.institution || '',
            coachingName: app.coachingName || '',
            city: app.city || '',
            state: app.state || '',
            bio: app.bio || '',
            hourlyRate: app.hourlyRate || 0,
            certifications: app.certifications || [],
            languages: app.languages || [],
            availability: app.availability || [],
            documents: app.documents || {},
            applicationDate: app.createdAt?.split('T')[0] || new Date().toISOString().split('T')[0],
            status: app.status,
            reviewNotes: app.reviewNotes,
            reviewedBy: app.reviewedByName,
            reviewedAt: app.reviewedAt?.split('T')[0]
          }));
          setApplications(mappedApplications);
        }
      } else {
        console.error('Failed to fetch applications:', response.statusText);
        // Fallback to empty array if API fails
        setApplications([]);
      }
    } catch (err) {
      console.error('Failed to fetch applications:', err);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async () => {
    if (!selectedApplication) return;
    
    try {
      const token = localStorage.getItem('token');
      console.log('Reviewing application:', selectedApplication.id, 'Action:', reviewAction);
      
      const response = await fetch(
        `${API_BASE_URL}/api/v1/admin/teachers/applications/${selectedApplication.id}/review`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            status: reviewAction === 'approve' ? 'approved' : 'rejected',
            reviewNotes
          })
        }
      );
      
      const data = await response.json();
      console.log('Review response:', data);
      
      if (response.ok && data.success) {
        // Update local state
        setApplications(prev => prev.map(app => 
          app.id === selectedApplication.id 
            ? { ...app, status: reviewAction === 'approve' ? 'approved' : 'rejected', reviewNotes }
            : app
        ));
        // Refresh applications to get updated data
        fetchApplications();
      } else {
        console.error('Failed to review application:', data.message);
        alert(`Failed to review application: ${data.message || 'Unknown error'}`);
      }
    } catch (err) {
      console.error('Failed to review application:', err);
      alert('Failed to review application. Please check if the server is running.');
    }
    
    setShowReviewModal(false);
    setSelectedApplication(null);
    setReviewNotes('');
  };

  // Handle Edit Teacher
  const handleEditTeacher = async () => {
    if (!selectedApplication || !editForm) return;
    
    setEditSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${API_BASE_URL}/api/v1/admin/teachers/${selectedApplication.id}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: editForm.name,
            email: editForm.email,
            phone: editForm.phone,
            specializations: editForm.specialization,
            experience: editForm.experience,
            education: editForm.education,
            institution: editForm.institution,
            coachingName: editForm.coachingName,
            city: editForm.city,
            state: editForm.state,
            bio: editForm.bio,
            hourlyRate: editForm.hourlyRate,
            languages: editForm.languages,
            availability: editForm.availability
          })
        }
      );
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        // Update local state
        setApplications(prev => prev.map(app => 
          app.id === selectedApplication.id ? { ...app, ...editForm } : app
        ));
        setShowEditModal(false);
        setSelectedApplication(null);
        setEditForm(null);
        // Refresh to get updated data
        fetchApplications();
      } else {
        alert(`Failed to update teacher: ${data.message || 'Unknown error'}`);
      }
    } catch (err) {
      console.error('Failed to update teacher:', err);
      alert('Failed to update teacher. Please try again.');
    } finally {
      setEditSubmitting(false);
    }
  };

  // Handle Delete Teacher
  const handleDeleteTeacher = async () => {
    if (!selectedApplication) return;
    
    setDeleteSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${API_BASE_URL}/api/v1/admin/teachers/${selectedApplication.id}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        // Remove from local state
        setApplications(prev => prev.filter(app => app.id !== selectedApplication.id));
        setShowDeleteModal(false);
        setSelectedApplication(null);
      } else {
        alert(`Failed to delete teacher: ${data.message || 'Unknown error'}`);
      }
    } catch (err) {
      console.error('Failed to delete teacher:', err);
      alert('Failed to delete teacher. Please try again.');
    } finally {
      setDeleteSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800';
      case 'under_review': return 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'approved': return 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800';
      case 'rejected': return 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700';
    }
  };

  // Handle Add Teacher Form Submission
  const handleAddTeacher = async () => {
    // Validate required fields
    if (!addTeacherForm.name.trim()) {
      alert('Teacher name is required');
      return;
    }
    if (!addTeacherForm.email.trim()) {
      alert('Email is required');
      return;
    }
    if (!addTeacherForm.phone.trim()) {
      alert('Phone number is required');
      return;
    }

    setAddTeacherSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${API_BASE_URL}/api/v1/admin/teachers/direct-add`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ...addTeacherForm,
            password: addTeacherForm.password || 'Teacher@123'
          })
        }
      );
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        // Show credentials to admin
        setCreatedTeacherCredentials(data.data.credentials);
        // Refresh applications list
        fetchApplications();
        // Reset form
        setAddTeacherForm({
          name: '',
          email: '',
          phone: '',
          password: '',
          coachingName: '',
          specializations: [],
          experience: 0,
          education: '',
          institution: '',
          city: '',
          state: '',
          bio: '',
          hourlyRate: 0,
          rateType: 'hourly',
          certifications: [],
          languages: ['English', 'Hindi'],
          availability: ['weekdays', 'weekends'],
          teachingMode: 'both',
          profilePhoto: '',
          coachingPhoto: ''
        });
        // Clear file inputs
        if (profilePhotoRef.current) profilePhotoRef.current.value = '';
        if (coachingPhotoRef.current) coachingPhotoRef.current.value = '';
      } else {
        alert(`Failed to add teacher: ${data.message || 'Unknown error'}`);
      }
    } catch (err) {
      console.error('Failed to add teacher:', err);
      alert('Failed to add teacher. Please check if the server is running.');
    } finally {
      setAddTeacherSubmitting(false);
    }
  };

  // Add specialization tag
  const addSpecialization = () => {
    if (specializationInput.trim() && !addTeacherForm.specializations.includes(specializationInput.trim())) {
      setAddTeacherForm(prev => ({
        ...prev,
        specializations: [...prev.specializations, specializationInput.trim()]
      }));
      setSpecializationInput('');
    }
  };

  // Remove specialization tag
  const removeSpecialization = (spec: string) => {
    setAddTeacherForm(prev => ({
      ...prev,
      specializations: prev.specializations.filter(s => s !== spec)
    }));
  };



  // Copy credentials to clipboard
  const copyCredentials = () => {
    if (createdTeacherCredentials) {
      const text = `Email: ${createdTeacherCredentials.email}\nPassword: ${createdTeacherCredentials.password}`;
      navigator.clipboard.writeText(text);
      alert('Credentials copied to clipboard!');
    }
  };

  // Handle profile photo upload
  const handleProfilePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('Profile photo must be less than 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAddTeacherForm(prev => ({
          ...prev,
          profilePhoto: reader.result as string
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle coaching photo upload
  const handleCoachingPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('Coaching photo must be less than 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAddTeacherForm(prev => ({
          ...prev,
          coachingPhoto: reader.result as string
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove profile photo
  const removeProfilePhoto = () => {
    setAddTeacherForm(prev => ({ ...prev, profilePhoto: '' }));
    if (profilePhotoRef.current) profilePhotoRef.current.value = '';
  };

  // Remove coaching photo
  const removeCoachingPhoto = () => {
    setAddTeacherForm(prev => ({ ...prev, coachingPhoto: '' }));
    if (coachingPhotoRef.current) coachingPhotoRef.current.value = '';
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Teacher/Counselor Approval</h1>
          <p className="text-gray-600 dark:text-gray-400">Review and approve counselor applications</p>
        </div>
        <button
          onClick={() => setShowAddTeacherModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors shadow-md"
        >
          <Plus className="w-5 h-5" />
          <span>Add Teacher Directly</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Pending Review</p>
              <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{stats.pending}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/40 rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Under Review</p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.underReview}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/40 rounded-xl flex items-center justify-center">
              <Eye className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Approved</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.approved}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/40 rounded-xl flex items-center justify-center">
              <UserCheck className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Rejected</p>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">{stats.rejected}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/40 rounded-xl flex items-center justify-center">
              <UserX className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, or specialization..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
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
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                }`}
              >
                {status === 'all' ? 'All' : status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Applications List */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b dark:border-gray-700-2 border-primary-600"></div>
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="w-12 h-12 text-gray-300 mb-4" />
            <p className="text-gray-500 dark:text-gray-400">No applications found</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredApplications.map(application => (
              <div key={application.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors">
                {/* Main Row */}
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/40 rounded-xl flex items-center justify-center">
                      <span className="text-lg font-semibold text-primary-600 dark:text-primary-400">
                        {application.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{application.name}</h3>
                      <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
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
                      <p className="text-sm font-medium text-gray-900 dark:text-white">₹{application.hourlyRate}/hr</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{application.applicationDate}</p>
                    </div>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full border dark:border-gray-700 ${getStatusColor(application.status)}`}>
                      {application.status.replace('_', ' ')}
                    </span>
                    
                    {/* CRUD Action Buttons */}
                    <div className="flex items-center gap-1 border-l dark:border-gray-700 border-gray-200 dark:border-gray-700 pl-3 ml-1">
                      <button
                        onClick={() => {
                          setSelectedApplication(application);
                          setShowViewModal(true);
                        }}
                        className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 dark:bg-blue-900/30 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedApplication(application);
                          setEditForm(application);
                          setShowEditModal(true);
                        }}
                        className="p-2 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/30 dark:bg-amber-900/30 rounded-lg transition-colors"
                        title="Edit Teacher"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedApplication(application);
                          setShowDeleteModal(true);
                        }}
                        className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 rounded-lg transition-colors"
                        title="Delete Teacher"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      {application.status === 'rejected' && (
                        <button
                          onClick={() => {
                            setSelectedApplication(application);
                            setReviewAction('approve');
                            setShowReviewModal(true);
                          }}
                          className="p-2 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 dark:bg-green-900/30 rounded-lg transition-colors"
                          title="Reactivate Teacher"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    
                    {application.status === 'pending' && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedApplication(application);
                            setReviewAction('approve');
                            setShowReviewModal(true);
                          }}
                          className="p-2 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 dark:bg-green-900/30 rounded-lg"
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
                          className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 rounded-lg"
                          title="Reject"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                    <button
                      onClick={() => setExpandedRow(expandedRow === application.id ? null : application.id)}
                      className="p-2 text-gray-400 hover:text-gray-600 dark:text-gray-300 rounded-lg"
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
                      className="overflow-hidden bg-gray-50 dark:bg-gray-900 border-t dark:border-gray-700 border-gray-200 dark:border-gray-700"
                    >
                      <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Contact Info */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Contact Information</h4>
                          <div className="space-y-2">
                            <p className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                              <Phone className="w-4 h-4" />
                              {application.phone}
                            </p>
                            <p className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                              <MapPin className="w-4 h-4" />
                              {application.city}, {application.state}
                            </p>
                          </div>
                        </div>

                        {/* Education & Experience */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Qualifications</h4>
                          <div className="space-y-2">
                            <p className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                              <GraduationCap className="w-4 h-4" />
                              {application.education}
                            </p>
                            <p className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                              <Award className="w-4 h-4" />
                              {application.institution}
                            </p>
                          </div>
                        </div>

                        {/* Specializations */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Specializations</h4>
                          <div className="flex flex-wrap gap-2">
                            {application.specialization.map((spec, i) => (
                              <span key={i} className="px-2 py-1 text-xs bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 rounded-full">
                                {spec}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Bio */}
                        <div className="md:col-span-2">
                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Bio</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{application.bio}</p>
                        </div>

                        {/* Certifications */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Certifications</h4>
                          {application.certifications.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                              {application.certifications.map((cert, i) => (
                                <span key={i} className="px-2 py-1 text-xs bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 rounded-full">
                                  {cert}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm text-gray-400 dark:text-gray-500 dark:text-gray-400">No certifications provided</p>
                          )}
                        </div>

                        {/* Languages & Availability */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Languages</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{application.languages.join(', ')}</p>
                        </div>

                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Availability</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{application.availability.join(', ')}</p>
                        </div>

                        {/* Documents */}
                        <div className="md:col-span-3">
                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Documents</h4>
                          <div className="flex flex-wrap gap-3">
                            {application.documents.resume && (
                              <a
                                href={application.documents.resume}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:border-primary-300 hover:text-primary-600 dark:hover:text-primary-300 dark:text-primary-400"
                              >
                                <FileText className="w-4 h-4" />
                                Resume
                                <Download className="w-3 h-3" />
                              </a>
                            )}
                            {application.documents.idProof && (
                              <a
                                href={application.documents.idProof}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:border-primary-300 hover:text-primary-600 dark:hover:text-primary-300 dark:text-primary-400"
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
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:border-primary-300 hover:text-primary-600 dark:hover:text-primary-300 dark:text-primary-400"
                              >
                                <Award className="w-4 h-4" />
                                Certificate {i + 1}
                                <Download className="w-3 h-3" />
                              </a>
                            ))}
                            {!application.documents.resume && !application.documents.idProof && (!application.documents.certificates || application.documents.certificates.length === 0) && (
                              <p className="text-sm text-gray-400 dark:text-gray-500 dark:text-gray-400 italic">No documents uploaded</p>
                            )}
                          </div>
                        </div>

                        {/* Review Notes */}
                        {application.reviewNotes && (
                          <div className="md:col-span-3 bg-white dark:bg-gray-800 rounded-lg p-4 border dark:border-gray-700 border-gray-200 dark:border-gray-700">
                            <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Review Notes</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">{application.reviewNotes}</p>
                            {application.reviewedBy && (
                              <p className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400 mt-2">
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
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 max-w-md w-full"
              onClick={e => e.stopPropagation()}
            >
              <div className={`p-6 border-b dark:border-gray-700 ${
                reviewAction === 'approve' ? 'bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800'
              }`}>
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    reviewAction === 'approve' ? 'bg-green-100 dark:bg-green-900/40' : 'bg-red-100 dark:bg-red-900/40'
                  }`}>
                    {reviewAction === 'approve' ? (
                      <UserCheck className="w-6 h-6 text-green-600 dark:text-green-400" />
                    ) : (
                      <UserX className="w-6 h-6 text-red-600 dark:text-red-400" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {reviewAction === 'approve' ? 'Approve Application' : 'Reject Application'}
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{selectedApplication.name}</p>
                  </div>
                </div>
              </div>
              <div className="p-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Review Notes {reviewAction === 'reject' && <span className="text-red-500">*</span>}
                </label>
                <textarea
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder={reviewAction === 'approve' 
                    ? 'Add any notes (optional)...'
                    : 'Please provide a reason for rejection...'}
                  rows={4}
                  className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                />
              </div>
              <div className="p-6 border-t dark:border-gray-700 border-gray-200 dark:border-gray-700 flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowReviewModal(false);
                    setReviewNotes('');
                  }}
                  className="px-4 py-2 text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-xl hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600"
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

        {/* Add Teacher Modal */}
        {showAddTeacherModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => !createdTeacherCredentials && setShowAddTeacherModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="p-6 border-b dark:border-gray-700 border-gray-200 dark:border-gray-700 bg-gradient-to-r from-primary-600 to-primary-700">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-white">Add Teacher Directly</h2>
                    <p className="text-primary-100 text-sm mt-1">
                      {createdTeacherCredentials 
                        ? 'Teacher created successfully!' 
                        : 'Add a teacher without approval process - directly visible in Find Teachers'}
                    </p>
                  </div>
                  <button 
                    onClick={() => {
                      setShowAddTeacherModal(false);
                      setCreatedTeacherCredentials(null);
                    }}
                    className="p-2 text-white/80 hover:text-white hover:bg-white dark:bg-gray-800/10 rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Success View - Show Credentials */}
              {createdTeacherCredentials ? (
                <div className="p-6">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-green-100 dark:bg-green-900/40 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Check className="w-8 h-8 text-green-600 dark:text-green-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Teacher Added Successfully!</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                      The teacher is now verified and visible in Find Teachers
                    </p>
                  </div>

                  <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4 mb-6">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <Lock className="w-4 h-4" />
                      Login Credentials
                    </h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between bg-white dark:bg-gray-800 p-3 rounded-lg border dark:border-gray-700">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Email:</span>
                        <span className="font-mono text-sm text-gray-900 dark:text-white">{createdTeacherCredentials.email}</span>
                      </div>
                      <div className="flex items-center justify-between bg-white dark:bg-gray-800 p-3 rounded-lg border dark:border-gray-700">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Password:</span>
                        <span className="font-mono text-sm text-gray-900 dark:text-white">{createdTeacherCredentials.password}</span>
                      </div>
                    </div>
                    <button
                      onClick={copyCredentials}
                      className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                    >
                      <Copy className="w-4 h-4" />
                      Copy Credentials
                    </button>
                  </div>

                  <div className="bg-yellow-50 dark:bg-yellow-900/30 border dark:border-gray-700 border-yellow-200 dark:border-yellow-800 rounded-xl p-4 text-sm text-yellow-800 dark:text-yellow-200">
                    <strong>Important:</strong> Please share these credentials with the teacher securely. 
                    They should change their password after first login.
                  </div>

                  <div className="mt-6 flex justify-end gap-3">
                    <button
                      onClick={() => {
                        setCreatedTeacherCredentials(null);
                      }}
                      className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                    >
                      Add Another Teacher
                    </button>
                    <button
                      onClick={() => {
                        setShowAddTeacherModal(false);
                        setCreatedTeacherCredentials(null);
                      }}
                      className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ) : (
                /* Form View */
                <div className="overflow-y-auto max-h-[calc(90vh-200px)]">
                  <div className="p-6 space-y-6">
                    {/* Basic Information */}
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <User className="w-4 h-4" />
                        Basic Information
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name *</label>
                          <input
                            type="text"
                            value={addTeacherForm.name}
                            onChange={(e) => setAddTeacherForm(prev => ({ ...prev, name: e.target.value }))}
                            className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            placeholder="Enter full name"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email *</label>
                          <input
                            type="email"
                            value={addTeacherForm.email}
                            onChange={(e) => setAddTeacherForm(prev => ({ ...prev, email: e.target.value }))}
                            className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            placeholder="teacher@email.com"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone *</label>
                          <input
                            type="tel"
                            value={addTeacherForm.phone}
                            onChange={(e) => setAddTeacherForm(prev => ({ ...prev, phone: e.target.value }))}
                            className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            placeholder="10-digit mobile number"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Password <span className="text-gray-400">(default: Teacher@123)</span>
                          </label>
                          <input
                            type="text"
                            value={addTeacherForm.password}
                            onChange={(e) => setAddTeacherForm(prev => ({ ...prev, password: e.target.value }))}
                            className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            placeholder="Teacher@123"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            <Building className="w-4 h-4 inline-block mr-1" />
                            Coaching/Institute Name
                          </label>
                          <input
                            type="text"
                            value={addTeacherForm.coachingName}
                            onChange={(e) => setAddTeacherForm(prev => ({ ...prev, coachingName: e.target.value }))}
                            className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            placeholder="e.g., Sharma Coaching Classes, ABC Academy"
                          />
                          <p className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400 mt-1">Name of coaching center or institute (helps students find you easily)</p>
                        </div>
                      </div>
                    </div>

                    {/* Photo Upload */}
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <Camera className="w-4 h-4" />
                        Photos
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Profile Photo */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Profile Photo</label>
                          <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center hover:border-primary-500 transition-colors">
                            {addTeacherForm.profilePhoto ? (
                              <div className="relative">
                                <img 
                                  src={addTeacherForm.profilePhoto} 
                                  alt="Profile Preview" 
                                  className="w-32 h-32 mx-auto object-cover rounded-full"
                                />
                                <button
                                  type="button"
                                  onClick={removeProfilePhoto}
                                  title="Remove profile photo"
                                  className="absolute top-0 right-1/3 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <div 
                                onClick={() => profilePhotoRef.current?.click()}
                                className="cursor-pointer py-4"
                              >
                                <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                                <p className="text-sm text-gray-500 dark:text-gray-400">Click to upload profile photo</p>
                                <p className="text-xs text-gray-400 mt-1">Max 5MB (JPG, PNG)</p>
                              </div>
                            )}
                            <input
                              ref={profilePhotoRef}
                              type="file"
                              accept="image/*"
                              onChange={handleProfilePhotoChange}
                              className="hidden"
                              aria-label="Upload profile photo"
                            />
                          </div>
                        </div>

                        {/* Coaching/Tuition Photo */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Coaching/Tuition Photo</label>
                          <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center hover:border-primary-500 transition-colors">
                            {addTeacherForm.coachingPhoto ? (
                              <div className="relative">
                                <img 
                                  src={addTeacherForm.coachingPhoto} 
                                  alt="Coaching Preview" 
                                  className="w-full h-32 object-cover rounded-lg"
                                />
                                <button
                                  type="button"
                                  onClick={removeCoachingPhoto}
                                  title="Remove coaching photo"
                                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <div 
                                onClick={() => coachingPhotoRef.current?.click()}
                                className="cursor-pointer py-4"
                              >
                                <Image className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                                <p className="text-sm text-gray-500 dark:text-gray-400">Click to upload coaching/tuition photo</p>
                                <p className="text-xs text-gray-400 mt-1">Max 5MB (JPG, PNG)</p>
                              </div>
                            )}
                            <input
                              ref={coachingPhotoRef}
                              type="file"
                              accept="image/*"
                              onChange={handleCoachingPhotoChange}
                              className="hidden"
                              aria-label="Upload coaching or tuition photo"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Location */}
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        Location
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">City</label>
                          <input
                            type="text"
                            value={addTeacherForm.city}
                            onChange={(e) => setAddTeacherForm(prev => ({ ...prev, city: e.target.value }))}
                            className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            placeholder="Enter city"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">State</label>
                          <select
                            value={addTeacherForm.state}
                            onChange={(e) => setAddTeacherForm(prev => ({ ...prev, state: e.target.value }))}
                            className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          >
                            <option value="">Select State</option>
                            {INDIAN_STATES.map(state => (
                              <option key={state} value={state}>{state}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Professional Details */}
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <Briefcase className="w-4 h-4" />
                        Professional Details
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Education/Qualification</label>
                          <input
                            type="text"
                            value={addTeacherForm.education}
                            onChange={(e) => setAddTeacherForm(prev => ({ ...prev, education: e.target.value }))}
                            className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            placeholder="e.g., M.Sc Mathematics"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Institution</label>
                          <input
                            type="text"
                            value={addTeacherForm.institution}
                            onChange={(e) => setAddTeacherForm(prev => ({ ...prev, institution: e.target.value }))}
                            className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            placeholder="e.g., Delhi University"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Experience (Years)</label>
                          <input
                            type="number"
                            min="0"
                            max="50"
                            value={addTeacherForm.experience}
                            onChange={(e) => setAddTeacherForm(prev => ({ ...prev, experience: parseInt(e.target.value) || 0 }))}
                            className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Fee Rate (₹)</label>
                          <div className="flex gap-2">
                            <input
                              type="number"
                              min="0"
                              value={addTeacherForm.hourlyRate}
                              onChange={(e) => setAddTeacherForm(prev => ({ ...prev, hourlyRate: parseInt(e.target.value) || 0 }))}
                              className="flex-1 px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                              placeholder="e.g., 500"
                            />
                            <select
                              value={addTeacherForm.rateType}
                              onChange={(e) => setAddTeacherForm(prev => ({ ...prev, rateType: e.target.value as 'hourly' | 'monthly' | 'yearly' | 'per_class' }))}
                              className="px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-800"
                            >
                              <option value="hourly">Per Hour</option>
                              <option value="per_class">Per Class</option>
                              <option value="monthly">Per Month</option>
                              <option value="yearly">Per Year</option>
                            </select>
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {addTeacherForm.rateType === 'hourly' && 'Rate charged per hour of teaching'}
                            {addTeacherForm.rateType === 'per_class' && 'Rate charged per class/session'}
                            {addTeacherForm.rateType === 'monthly' && 'Fixed monthly fee for regular classes'}
                            {addTeacherForm.rateType === 'yearly' && 'Annual fee (can include discounts)'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Subjects/Specializations */}
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <BookOpen className="w-4 h-4" />
                        Subjects / Specializations
                      </h3>
                      <div className="flex gap-2 mb-3">
                        <input
                          type="text"
                          value={specializationInput}
                          onChange={(e) => setSpecializationInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSpecialization())}
                          className="flex-1 px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          placeholder="Type subject and press Enter"
                        />
                        <button
                          type="button"
                          onClick={addSpecialization}
                          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                        >
                          Add
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {addTeacherForm.specializations.map(spec => (
                          <span key={spec} className="inline-flex items-center gap-1 px-3 py-1 bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 rounded-full text-sm">
                            {spec}
                            <button onClick={() => removeSpecialization(spec)} className="hover:text-primary-900 dark:hover:text-primary-300">
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <span className="text-xs text-gray-500 dark:text-gray-400 mr-2">Quick add:</span>
                        {COMMON_SUBJECTS.filter(s => !addTeacherForm.specializations.includes(s)).slice(0, 8).map(subject => (
                          <button
                            key={subject}
                            type="button"
                            onClick={() => setAddTeacherForm(prev => ({ ...prev, specializations: [...prev.specializations, subject] }))}
                            className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600"
                          >
                            + {subject}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Teaching Mode */}
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <Globe className="w-4 h-4" />
                        Teaching Mode
                      </h3>
                      <div className="flex gap-4">
                        {['online', 'offline', 'both'].map(mode => (
                          <label key={mode} className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="radio"
                              name="teachingMode"
                              value={mode}
                              checked={addTeacherForm.teachingMode === mode}
                              onChange={(e) => setAddTeacherForm(prev => ({ ...prev, teachingMode: e.target.value }))}
                              className="text-primary-600 dark:text-primary-400 focus:ring-primary-500"
                            />
                            <span className="text-sm capitalize">{mode === 'both' ? 'Both Online & Offline' : mode}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Bio */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bio / About</label>
                      <textarea
                        value={addTeacherForm.bio}
                        onChange={(e) => setAddTeacherForm(prev => ({ ...prev, bio: e.target.value }))}
                        rows={3}
                        className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                        placeholder="Brief introduction about the teacher..."
                      />
                    </div>
                  </div>

                  {/* Form Actions */}
                  <div className="p-6 border-t dark:border-gray-700 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 flex justify-end gap-3">
                    <button
                      onClick={() => setShowAddTeacherModal(false)}
                      className="px-4 py-2 text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleAddTeacher}
                      disabled={addTeacherSubmitting || !addTeacherForm.name || !addTeacherForm.email || !addTeacherForm.phone}
                      className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {addTeacherSubmitting ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b dark:border-gray-700-2 border-white"></div>
                          Adding...
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4" />
                          Add Teacher
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}

        {/* View Teacher Details Modal */}
        {showViewModal && selectedApplication && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowViewModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 max-w-2xl w-full max-h-[90vh] overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b dark:border-gray-700 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-white dark:bg-gray-800/20 rounded-xl flex items-center justify-center">
                      <span className="text-2xl font-bold">
                        {selectedApplication.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">{selectedApplication.name}</h2>
                      <p className="text-blue-100">{selectedApplication.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowViewModal(false)}
                    className="p-2 hover:bg-white dark:bg-gray-800/10 rounded-lg transition-colors"
                    title="Close"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>
              <div className="p-6 overflow-y-auto max-h-[60vh]">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-1">Phone</h4>
                    <p className="text-gray-900 dark:text-white">{selectedApplication.phone}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-1">Experience</h4>
                    <p className="text-gray-900 dark:text-white">{selectedApplication.experience} years</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-1">Location</h4>
                    <p className="text-gray-900 dark:text-white">{selectedApplication.city}, {selectedApplication.state}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-1">Hourly Rate</h4>
                    <p className="text-gray-900 dark:text-white">₹{selectedApplication.hourlyRate}/hr</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-1">Education</h4>
                    <p className="text-gray-900 dark:text-white">{selectedApplication.education}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-1">Institution</h4>
                    <p className="text-gray-900 dark:text-white">{selectedApplication.institution}</p>
                  </div>
                  <div className="col-span-2">
                    <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">Specializations</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedApplication.specialization.map((spec, i) => (
                        <span key={i} className="px-3 py-1 bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 rounded-full text-sm">
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">Bio</h4>
                    <p className="text-gray-900 dark:text-white">{selectedApplication.bio || 'No bio provided'}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">Languages</h4>
                    <p className="text-gray-900 dark:text-white">{selectedApplication.languages.join(', ')}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">Availability</h4>
                    <p className="text-gray-900 dark:text-white">{selectedApplication.availability.join(', ')}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-1">Status</h4>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full border dark:border-gray-700 ${getStatusColor(selectedApplication.status)}`}>
                      {selectedApplication.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-1">Application Date</h4>
                    <p className="text-gray-900 dark:text-white">{selectedApplication.applicationDate}</p>
                  </div>
                </div>
              </div>
              <div className="p-6 border-t dark:border-gray-700 border-gray-200 dark:border-gray-700 flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowViewModal(false);
                    setEditForm(selectedApplication);
                    setShowEditModal(true);
                  }}
                  className="px-4 py-2 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 border dark:border-gray-700 border-amber-200 dark:border-amber-800 rounded-xl hover:bg-amber-100 dark:hover:bg-amber-900/40 dark:bg-amber-900/40 flex items-center gap-2"
                >
                  <Edit2 className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={() => setShowViewModal(false)}
                  className="px-4 py-2 text-white bg-primary-600 rounded-xl hover:bg-primary-700"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Edit Teacher Modal */}
        {showEditModal && selectedApplication && editForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => !editSubmitting && setShowEditModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 max-w-2xl w-full max-h-[90vh] overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b dark:border-gray-700 bg-gradient-to-r from-amber-500 to-amber-600 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Edit2 className="w-6 h-6" />
                    <div>
                      <h2 className="text-xl font-bold">Edit Teacher</h2>
                      <p className="text-amber-100 text-sm">{selectedApplication.name}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => !editSubmitting && setShowEditModal(false)}
                    className="p-2 hover:bg-white dark:bg-gray-800/10 rounded-lg transition-colors"
                    title="Close"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>
              <div className="p-6 overflow-y-auto max-h-[60vh] space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name *</label>
                    <input
                      type="text"
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                      placeholder="Full name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email *</label>
                    <input
                      type="email"
                      value={editForm.email}
                      onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                      placeholder="Email address"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone *</label>
                    <input
                      type="tel"
                      value={editForm.phone}
                      onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                      placeholder="Phone number"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Experience (Years)</label>
                    <input
                      type="number"
                      value={editForm.experience}
                      onChange={(e) => setEditForm({ ...editForm, experience: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                      min="0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">City</label>
                    <input
                      type="text"
                      value={editForm.city}
                      onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                      placeholder="City"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">State</label>
                    <input
                      type="text"
                      value={editForm.state}
                      onChange={(e) => setEditForm({ ...editForm, state: e.target.value })}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                      placeholder="State"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Education</label>
                    <input
                      type="text"
                      value={editForm.education}
                      onChange={(e) => setEditForm({ ...editForm, education: e.target.value })}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                      placeholder="Education qualification"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Hourly Rate (₹)</label>
                    <input
                      type="number"
                      value={editForm.hourlyRate}
                      onChange={(e) => setEditForm({ ...editForm, hourlyRate: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                      min="0"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Institution</label>
                  <input
                    type="text"
                    value={editForm.institution}
                    onChange={(e) => setEditForm({ ...editForm, institution: e.target.value })}
                    className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    placeholder="Institution name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Coaching/Institute Name</label>
                  <input
                    type="text"
                    value={editForm.coachingName || ''}
                    onChange={(e) => setEditForm({ ...editForm, coachingName: e.target.value })}
                    className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    placeholder="e.g., ABC Coaching Center"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bio</label>
                  <textarea
                    value={editForm.bio}
                    onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent resize-none"
                    placeholder="Brief bio..."
                  />
                </div>
              </div>
              <div className="p-6 border-t dark:border-gray-700 border-gray-200 dark:border-gray-700 flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowEditModal(false);
                    setEditForm(null);
                  }}
                  disabled={editSubmitting}
                  className="px-4 py-2 text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-xl hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleEditTeacher}
                  disabled={editSubmitting || !editForm.name || !editForm.email}
                  className="px-6 py-2 bg-amber-600 text-white rounded-xl hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {editSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b dark:border-gray-700-2 border-white"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && selectedApplication && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => !deleteSubmitting && setShowDeleteModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 max-w-md w-full"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b dark:border-gray-700 bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-red-100 dark:bg-red-900/40 rounded-xl flex items-center justify-center">
                    <Trash2 className="w-6 h-6 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Delete Teacher</h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">This action cannot be undone</p>
                  </div>
                </div>
              </div>
              <div className="p-6">
                <p className="text-gray-700 dark:text-gray-300 mb-4">
                  Are you sure you want to delete <strong>{selectedApplication.name}</strong>?
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  This will permanently remove the teacher's profile, application, and all associated data from the system.
                </p>
              </div>
              <div className="p-6 border-t dark:border-gray-700 border-gray-200 dark:border-gray-700 flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedApplication(null);
                  }}
                  disabled={deleteSubmitting}
                  className="px-4 py-2 text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-xl hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteTeacher}
                  disabled={deleteSubmitting}
                  className="px-6 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {deleteSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b dark:border-gray-700-2 border-white"></div>
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      Delete Teacher
                    </>
                  )}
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
