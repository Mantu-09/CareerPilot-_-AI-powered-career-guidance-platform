import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  Briefcase,
  MapPin,
  Users,
  X,
  Save,
  ChevronDown,
  ChevronUp,
  Star,
  AlertCircle,
  CheckCircle,
  FileText,
  TrendingUp,
  Target,
  PlusCircle,
  LayoutList
} from 'lucide-react';
import { API_BASE_URL } from '../../config/apiBaseUrl';

// Types
interface Job {
  id: string;
  title: string;
  company: string;
  companyLogo?: string;
  companyWebsite?: string;
  type: 'full-time' | 'part-time' | 'internship' | 'contract' | 'freelance';
  category: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  skills: string[];
  qualifications: string[];
  experience: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryType: 'monthly' | 'yearly' | 'hourly' | 'stipend';
  currency: string;
  location: string;
  locationType: 'remote' | 'onsite' | 'hybrid';
  city?: string;
  state?: string;
  country: string;
  duration?: string;
  openings: number;
  applicationDeadline?: string;
  startDate?: string;
  benefits: string[];
  perks: string[];
  workingDays?: string;
  workingHours?: string;
  industry: string;
  department?: string;
  educationLevel: string[];
  targetCourses: string[];
  eligibilityCriteria?: string;
  applicationProcess?: string;
  contactEmail?: string;
  contactPhone?: string;
  applyLink?: string;
  customFields: { label: string; value: string }[];
  status: 'active' | 'inactive' | 'closed' | 'draft' | 'expired';
  isFeatured: boolean;
  isUrgent: boolean;
  viewCount: number;
  applicationCount: number;
  tags: string[];
  createdAt: string;
  publishedAt?: string;
}

interface JobApplication {
  id: string;
  jobId: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone?: string;
  resumeUrl?: string;
  coverLetter?: string;
  experience: string;
  currentEducation?: string;
  college?: string;
  graduationYear?: number;
  cgpa?: number;
  skills: string[];
  status: 'pending' | 'reviewing' | 'shortlisted' | 'interviewed' | 'offered' | 'hired' | 'rejected' | 'withdrawn';
  createdAt: string;
  job?: { title: string; company: string };
}

interface JobStats {
  overview: {
    totalJobs: number;
    activeJobs: number;
    internships: number;
    fullTimeJobs: number;
    totalApplications: number;
    pendingApplications: number;
    hiredApplications: number;
  };
  jobsByCategory: { category: string; count: number }[];
  applicationsByStatus: { status: string; count: number }[];
}

// Job categories
const JOB_CATEGORIES = [
  'Technology', 'Data Science', 'Marketing', 'Sales', 'Finance', 
  'Human Resources', 'Operations', 'Design', 'Product', 'Engineering',
  'Healthcare', 'Education', 'Legal', 'Consulting', 'Media', 'Other'
];

const INDUSTRIES = [
  'Information Technology', 'Finance & Banking', 'Healthcare', 'Education',
  'E-commerce', 'Manufacturing', 'Consulting', 'Media & Entertainment',
  'Telecommunications', 'Retail', 'Automotive', 'Real Estate', 
  'Hospitality', 'Logistics', 'Energy', 'Other'
];

const EXPERIENCE_LEVELS = [
  '0 years (Fresher)', '0-1 years', '1-2 years', '2-4 years', 
  '4-6 years', '6-8 years', '8-10 years', '10+ years'
];

const InternshipJobManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'jobs' | 'applications' | 'stats'>('jobs');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [stats, setStats] = useState<JobStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [selectedApplication, setSelectedApplication] = useState<JobApplication | null>(null);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [expandedSections, setExpandedSections] = useState<string[]>(['basic', 'details', 'salary', 'requirements']);
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldValue, setNewFieldValue] = useState('');

  // Form state
  const [formData, setFormData] = useState<Partial<Job>>({
    title: '',
    company: '',
    type: 'full-time',
    category: 'Technology',
    description: '',
    responsibilities: [],
    requirements: [],
    skills: [],
    qualifications: [],
    experience: '0-1 years',
    salaryMin: undefined,
    salaryMax: undefined,
    salaryType: 'monthly',
    currency: 'INR',
    location: '',
    locationType: 'onsite',
    city: '',
    state: '',
    country: 'India',
    openings: 1,
    benefits: [],
    perks: [],
    industry: 'Information Technology',
    educationLevel: [],
    targetCourses: [],
    tags: [],
    status: 'draft',
    isFeatured: false,
    isUrgent: false,
    customFields: []
  });

  // Temp inputs for array fields
  const [tempInputs, setTempInputs] = useState({
    responsibilities: '',
    requirements: '',
    skills: '',
    qualifications: '',
    benefits: '',
    perks: '',
    educationLevel: '',
    targetCourses: '',
    tags: ''
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      if (activeTab === 'jobs') {
        const response = await fetch(`${API_BASE_URL}/api/v1/jobs/admin/all`, { headers });
        const data = await response.json();
        if (data.success) {
          setJobs(data.data.jobs);
        }
      } else if (activeTab === 'applications') {
        const response = await fetch(`${API_BASE_URL}/api/v1/jobs/admin/applications`, { headers });
        const data = await response.json();
        if (data.success) {
          setApplications(data.data.applications);
        }
      } else if (activeTab === 'stats') {
        const response = await fetch(`${API_BASE_URL}/api/v1/jobs/admin/stats`, { headers });
        const data = await response.json();
        if (data.success) {
          setStats(data.data);
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCreateJob = () => {
    setFormData({
      title: '',
      company: '',
      type: 'full-time',
      category: 'Technology',
      description: '',
      responsibilities: [],
      requirements: [],
      skills: [],
      qualifications: [],
      experience: '0-1 years',
      salaryMin: undefined,
      salaryMax: undefined,
      salaryType: 'monthly',
      currency: 'INR',
      location: '',
      locationType: 'onsite',
      city: '',
      state: '',
      country: 'India',
      openings: 1,
      benefits: [],
      perks: [],
      industry: 'Information Technology',
      educationLevel: [],
      targetCourses: [],
      tags: [],
      status: 'draft',
      isFeatured: false,
      isUrgent: false,
      customFields: []
    });
    setNewFieldLabel('');
    setNewFieldValue('');
    setTempInputs({
      responsibilities: '',
      requirements: '',
      skills: '',
      qualifications: '',
      benefits: '',
      perks: '',
      educationLevel: '',
      targetCourses: '',
      tags: ''
    });
    setModalMode('create');
    setShowModal(true);
  };

  const handleEditJob = (job: Job) => {
    setFormData(job);
    setSelectedJob(job);
    setNewFieldLabel('');
    setNewFieldValue('');
    setModalMode('edit');
    setShowModal(true);
  };

  const handleViewJob = (job: Job) => {
    setSelectedJob(job);
    setModalMode('view');
    setShowModal(true);
  };

  const handleSaveJob = async () => {
    try {
      const token = localStorage.getItem('token');
      const url = modalMode === 'create' 
        ? `${API_BASE_URL}/api/v1/jobs/admin`
        : `${API_BASE_URL}/api/v1/jobs/admin/${selectedJob?.id}`;
      
      const response = await fetch(url, {
        method: modalMode === 'create' ? 'POST' : 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (data.success) {
        setShowModal(false);
        fetchData();
        alert(modalMode === 'create' ? 'Job created successfully!' : 'Job updated successfully!');
      } else {
        alert(data.message || 'Failed to save job');
      }
    } catch (error) {
      console.error('Error saving job:', error);
      alert('Failed to save job');
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!window.confirm('Are you sure you want to delete this job? All applications will also be deleted.')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/v1/jobs/admin/${jobId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (data.success) {
        fetchData();
        alert('Job deleted successfully');
      }
    } catch (error) {
      console.error('Error deleting job:', error);
    }
  };

  const handleUpdateApplicationStatus = async (applicationId: string, status: string, reviewNotes?: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/v1/jobs/admin/applications/${applicationId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status, reviewNotes })
      });

      const data = await response.json();
      if (data.success) {
        fetchData();
        setShowApplicationModal(false);
        alert('Application status updated');
      }
    } catch (error) {
      console.error('Error updating application:', error);
    }
  };

  const addArrayItem = (field: keyof typeof tempInputs) => {
    const value = tempInputs[field].trim();
    if (value) {
      const currentArray = (formData[field as keyof Job] as string[]) || [];
      setFormData({ ...formData, [field]: [...currentArray, value] });
      setTempInputs({ ...tempInputs, [field]: '' });
    }
  };

  const removeArrayItem = (field: keyof Job, index: number) => {
    const currentArray = (formData[field] as string[]) || [];
    setFormData({ ...formData, [field]: currentArray.filter((_, i) => i !== index) });
  };

  // Custom field helpers
  const addCustomField = () => {
    const label = newFieldLabel.trim();
    const value = newFieldValue.trim();
    if (!label || !value) return;
    const existing = (formData.customFields as { label: string; value: string }[]) || [];
    setFormData({ ...formData, customFields: [...existing, { label, value }] });
    setNewFieldLabel('');
    setNewFieldValue('');
  };

  const removeCustomField = (index: number) => {
    const existing = (formData.customFields as { label: string; value: string }[]) || [];
    setFormData({ ...formData, customFields: existing.filter((_, i) => i !== index) });
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev => 
      prev.includes(section) 
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      active: 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300',
      inactive: 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100',
      closed: 'bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-300',
      draft: 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-300',
      expired: 'bg-orange-100 dark:bg-orange-900/40 text-orange-800 dark:text-orange-300',
      pending: 'bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300',
      reviewing: 'bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-300',
      shortlisted: 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-800 dark:text-indigo-300',
      interviewed: 'bg-cyan-100 dark:bg-cyan-900/40 text-cyan-800 dark:text-cyan-200',
      offered: 'bg-teal-100 dark:bg-teal-900/40 text-teal-800 dark:text-teal-300',
      hired: 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300',
      rejected: 'bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-300',
      withdrawn: 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100'
    };
    return styles[status] || 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100';
  };

  const getTypeBadge = (type: string) => {
    const styles: Record<string, string> = {
      'full-time': 'bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300',
      'part-time': 'bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-300',
      'internship': 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300',
      'contract': 'bg-orange-100 dark:bg-orange-900/40 text-orange-800 dark:text-orange-300',
      'freelance': 'bg-pink-100 dark:bg-pink-900/40 text-pink-800 dark:text-pink-300'
    };
    return styles[type] || 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100';
  };

  const formatSalary = (min?: number, max?: number, type?: string, currency?: string) => {
    if (!min && !max) return 'Not disclosed';
    const symbol = currency === 'INR' ? '₹' : '$';
    const suffix = type === 'yearly' ? '/year' : type === 'monthly' ? '/month' : type === 'hourly' ? '/hr' : '';
    if (min && max) {
      return `${symbol}${(min / 1000).toFixed(0)}K - ${symbol}${(max / 1000).toFixed(0)}K${suffix}`;
    }
    return min ? `${symbol}${(min / 1000).toFixed(0)}K+${suffix}` : `Up to ${symbol}${(max! / 1000).toFixed(0)}K${suffix}`;
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = !search || 
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      job.company.toLowerCase().includes(search.toLowerCase());
    const matchesType = !filterType || job.type === filterType;
    const matchesStatus = !filterStatus || job.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  const filteredApplications = applications.filter(app => {
    const matchesSearch = !search || 
      app.applicantName.toLowerCase().includes(search.toLowerCase()) ||
      app.applicantEmail.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !filterStatus || app.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Internship & Job Management</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Create and manage job listings, internships, and applications</p>
        </div>
        <button
          onClick={handleCreateJob}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus size={20} />
          <span>Add New Job</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b dark:border-gray-700 border-gray-200 dark:border-gray-700">
        {[
          { id: 'jobs', label: 'All Jobs', icon: Briefcase },
          { id: 'applications', label: 'Applications', icon: FileText },
          { id: 'stats', label: 'Statistics', icon: TrendingUp }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-6 py-3 font-medium transition-colors ${
              activeTab === tab.id
                ? 'text-indigo-600 dark:text-indigo-400 border-b dark:border-gray-700-2 border-indigo-600'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300'
            }`}
          >
            <tab.icon size={18} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search and Filters */}
      {activeTab !== 'stats' && (
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 dark:text-gray-400" size={20} />
            <input
              type="text"
              placeholder={activeTab === 'jobs' ? 'Search jobs...' : 'Search applications...'}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          {activeTab === 'jobs' && (
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">All Types</option>
              <option value="full-time">Full Time</option>
              <option value="part-time">Part Time</option>
              <option value="internship">Internship</option>
              <option value="contract">Contract</option>
              <option value="freelance">Freelance</option>
            </select>
          )}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Status</option>
            {activeTab === 'jobs' ? (
              <>
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="inactive">Inactive</option>
                <option value="closed">Closed</option>
                <option value="expired">Expired</option>
              </>
            ) : (
              <>
                <option value="pending">Pending</option>
                <option value="reviewing">Reviewing</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="interviewed">Interviewed</option>
                <option value="offered">Offered</option>
                <option value="hired">Hired</option>
                <option value="rejected">Rejected</option>
              </>
            )}
          </select>
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t dark:border-gray-700-transparent"></div>
        </div>
      ) : (
        <>
          {/* Jobs Tab */}
          {activeTab === 'jobs' && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-900">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Job</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Location</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Salary</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Applications</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {filteredJobs.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                          No jobs found. Create your first job listing!
                        </td>
                      </tr>
                    ) : (
                      filteredJobs.map(job => (
                        <tr key={job.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                                <Briefcase className="text-indigo-600 dark:text-indigo-400" size={20} />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-medium text-gray-900 dark:text-white">{job.title}</span>
                                  {job.isFeatured && <Star className="text-yellow-500" size={14} />}
                                  {job.isUrgent && <AlertCircle className="text-red-500" size={14} />}
                                </div>
                                <span className="text-sm text-gray-500 dark:text-gray-400">{job.company}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeBadge(job.type)}`}>
                              {job.type.replace('-', ' ')}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-300">
                              <MapPin size={14} />
                              {job.location}
                            </div>
                            <span className="text-xs text-gray-400 capitalize">{job.locationType}</span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                            {formatSalary(job.salaryMin, job.salaryMax, job.salaryType, job.currency)}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1 text-sm">
                              <Users size={14} className="text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                              <span>{job.applicationCount}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusBadge(job.status)}`}>
                              {job.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleViewJob(job)}
                                className="p-1 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400 transition-colors"
                                title="View"
                              >
                                <Eye size={18} />
                              </button>
                              <button
                                onClick={() => handleEditJob(job)}
                                className="p-1 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-300 dark:text-blue-400 transition-colors"
                                title="Edit"
                              >
                                <Edit size={18} />
                              </button>
                              <button
                                onClick={() => handleDeleteJob(job.id)}
                                className="p-1 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-300 dark:text-red-400 transition-colors"
                                title="Delete"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Applications Tab */}
          {activeTab === 'applications' && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-900">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Applicant</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Job</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Experience</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Applied On</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {filteredApplications.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                          No applications found.
                        </td>
                      </tr>
                    ) : (
                      filteredApplications.map(app => (
                        <tr key={app.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900">
                          <td className="px-6 py-4">
                            <div>
                              <div className="font-medium text-gray-900 dark:text-white">{app.applicantName}</div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">{app.applicantEmail}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm">
                              <div className="font-medium text-gray-900 dark:text-white">{app.job?.title}</div>
                              <div className="text-gray-500 dark:text-gray-400">{app.job?.company}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">{app.experience}</td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                            {new Date(app.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusBadge(app.status)}`}>
                              {app.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <button
                              onClick={() => {
                                setSelectedApplication(app);
                                setShowApplicationModal(true);
                              }}
                              className="px-3 py-1 text-sm bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/40 dark:bg-indigo-900/40"
                            >
                              Review
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Stats Tab */}
          {activeTab === 'stats' && stats && (
            <div className="space-y-6">
              {/* Overview Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-blue-100 dark:bg-blue-900/40 rounded-lg">
                      <Briefcase className="text-blue-600 dark:text-blue-400" size={24} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Total Jobs</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.overview.totalJobs}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-green-100 dark:bg-green-900/40 rounded-lg">
                      <CheckCircle className="text-green-600 dark:text-green-400" size={24} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Active Jobs</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.overview.activeJobs}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-purple-100 dark:bg-purple-900/40 rounded-lg">
                      <FileText className="text-purple-600 dark:text-purple-400" size={24} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Total Applications</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.overview.totalApplications}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-yellow-100 dark:bg-yellow-900/40 rounded-lg">
                      <Target className="text-yellow-600 dark:text-yellow-400" size={24} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Hired</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.overview.hiredApplications}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
                  <h3 className="text-lg font-semibold mb-4">Jobs by Category</h3>
                  <div className="space-y-3">
                    {stats.jobsByCategory.map((cat: any) => (
                      <div key={cat.category} className="flex items-center gap-3">
                        <div className="w-32 text-sm text-gray-600 dark:text-gray-300 truncate">{cat.category}</div>
                        <div className="flex-1 h-6 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-indigo-500 rounded-full"
                            style={{ width: `${(cat.count / stats.overview.totalJobs) * 100}%` }}
                          />
                        </div>
                        <div className="w-8 text-sm font-medium text-gray-900 dark:text-white">{cat.count}</div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
                  <h3 className="text-lg font-semibold mb-4">Applications by Status</h3>
                  <div className="space-y-3">
                    {stats.applicationsByStatus.map((stat: any) => (
                      <div key={stat.status} className="flex items-center gap-3">
                        <div className="w-32 text-sm text-gray-600 dark:text-gray-300 capitalize">{stat.status}</div>
                        <div className="flex-1 h-6 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              stat.status === 'hired' ? 'bg-green-500' :
                              stat.status === 'pending' ? 'bg-blue-500' :
                              stat.status === 'rejected' ? 'bg-red-500' :
                              'bg-purple-500'
                            }`}
                            style={{ width: `${(stat.count / stats.overview.totalApplications) * 100}%` }}
                          />
                        </div>
                        <div className="w-8 text-sm font-medium text-gray-900 dark:text-white">{stat.count}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Job Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b dark:border-gray-700">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {modalMode === 'create' ? 'Create New Job' : modalMode === 'edit' ? 'Edit Job' : 'Job Details'}
                </h2>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg">
                  <X size={20} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
                {modalMode === 'view' && selectedJob ? (
                  // View Mode
                  <div className="space-y-6">
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-16 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                        <Briefcase className="text-indigo-600 dark:text-indigo-400" size={32} />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{selectedJob.title}</h3>
                        <p className="text-lg text-gray-600 dark:text-gray-400">{selectedJob.company}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <span className={`px-3 py-1 text-sm rounded-full ${getTypeBadge(selectedJob.type)}`}>
                            {selectedJob.type}
                          </span>
                          <span className={`px-3 py-1 text-sm rounded-full ${getStatusBadge(selectedJob.status)}`}>
                            {selectedJob.status}
                          </span>
                          {selectedJob.isFeatured && (
                            <span className="px-3 py-1 text-sm bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-200 rounded-full flex items-center gap-1">
                              <Star size={14} /> Featured
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                        <p className="text-sm text-gray-500 dark:text-gray-400">Location</p>
                        <p className="font-medium">{selectedJob.location}</p>
                        <p className="text-sm text-gray-400 capitalize">{selectedJob.locationType}</p>
                      </div>
                      <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                        <p className="text-sm text-gray-500 dark:text-gray-400">Salary</p>
                        <p className="font-medium">{formatSalary(selectedJob.salaryMin, selectedJob.salaryMax, selectedJob.salaryType, selectedJob.currency)}</p>
                      </div>
                      <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                        <p className="text-sm text-gray-500 dark:text-gray-400">Experience</p>
                        <p className="font-medium">{selectedJob.experience}</p>
                      </div>
                      <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                        <p className="text-sm text-gray-500 dark:text-gray-400">Openings</p>
                        <p className="font-medium">{selectedJob.openings}</p>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">Description</h4>
                      <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{selectedJob.description}</p>
                    </div>

                    {selectedJob.responsibilities.length > 0 && (
                      <div>
                        <h4 className="font-semibold mb-2">Responsibilities</h4>
                        <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-1">
                          {selectedJob.responsibilities.map((item, i) => <li key={i}>{item}</li>)}
                        </ul>
                      </div>
                    )}

                    {selectedJob.requirements.length > 0 && (
                      <div>
                        <h4 className="font-semibold mb-2">Requirements</h4>
                        <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-1">
                          {selectedJob.requirements.map((item, i) => <li key={i}>{item}</li>)}
                        </ul>
                      </div>
                    )}

                    {selectedJob.skills.length > 0 && (
                      <div>
                        <h4 className="font-semibold mb-2">Skills</h4>
                        <div className="flex flex-wrap gap-2">
                          {selectedJob.skills.map((skill, i) => (
                            <span key={i} className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-sm">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Custom Fields */}
                    {selectedJob.customFields && selectedJob.customFields.length > 0 && (
                      <div>
                        <h4 className="font-semibold mb-3 flex items-center gap-2">
                          <LayoutList size={16} className="text-indigo-500" />
                          Additional Information
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {selectedJob.customFields.map((field, i) => (
                            <div key={i} className="flex flex-col p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-100 dark:border-indigo-800">
                              <span className="text-xs font-semibold text-indigo-500 dark:text-indigo-400 uppercase tracking-wide mb-1">{field.label}</span>
                              <span className="text-sm font-medium text-gray-800 dark:text-white">{field.value}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                      <span>Views: {selectedJob.viewCount}</span>
                      <span>Applications: {selectedJob.applicationCount}</span>
                      <span>Created: {new Date(selectedJob.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ) : (
                  // Create/Edit Mode
                  <div className="space-y-6">
                    {/* Basic Information */}
                    <div className="border dark:border-gray-700 rounded-lg">
                      <button
                        onClick={() => toggleSection('basic')}
                        className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700"
                      >
                        <span className="font-semibold">Basic Information</span>
                        {expandedSections.includes('basic') ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </button>
                      {expandedSections.includes('basic') && (
                        <div className="p-4 pt-0 space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Job Title *</label>
                              <input
                                type="text"
                                value={formData.title || ''}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                placeholder="e.g., Software Developer Intern"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Company Career Page Link <span className="text-red-500">*</span>
                                <span className="ml-2 text-xs font-normal text-indigo-500 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 rounded-full">Required for Apply button</span>
                              </label>
                              <input
                                type="url"
                                value={formData.applyLink || ''}
                                onChange={(e) => setFormData({ ...formData, applyLink: e.target.value })}
                                className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                placeholder="https://careers.company.com/job/title"
                              />
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                Students will be redirected to this URL when they click "Apply Now". Must be the direct job listing page.
                              </p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Company Name *</label>
                              <input
                                type="text"
                                value={formData.company || ''}
                                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                                className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                placeholder="e.g., TechCorp Solutions"
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Job Type *</label>
                              <select
                                value={formData.type || 'full-time'}
                                onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                                className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                              >
                                <option value="full-time">Full Time</option>
                                <option value="part-time">Part Time</option>
                                <option value="internship">Internship</option>
                                <option value="contract">Contract</option>
                                <option value="freelance">Freelance</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category *</label>
                              <select
                                value={formData.category || 'Technology'}
                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                              >
                                {JOB_CATEGORIES.map(cat => (
                                  <option key={cat} value={cat}>{cat}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Industry *</label>
                              <select
                                value={formData.industry || 'Information Technology'}
                                onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                                className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                              >
                                {INDUSTRIES.map(ind => (
                                  <option key={ind} value={ind}>{ind}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description *</label>
                            <textarea
                              value={formData.description || ''}
                              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                              rows={4}
                              className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                              placeholder="Provide a detailed description of the job role..."
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Location & Salary */}
                    <div className="border dark:border-gray-700 rounded-lg">
                      <button
                        onClick={() => toggleSection('salary')}
                        className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700"
                      >
                        <span className="font-semibold">Location & Salary</span>
                        {expandedSections.includes('salary') ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </button>
                      {expandedSections.includes('salary') && (
                        <div className="p-4 pt-0 space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Location *</label>
                              <input
                                type="text"
                                value={formData.location || ''}
                                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                placeholder="e.g., Bangalore, Karnataka"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Location Type *</label>
                              <select
                                value={formData.locationType || 'onsite'}
                                onChange={(e) => setFormData({ ...formData, locationType: e.target.value as any })}
                                className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                              >
                                <option value="onsite">On-site</option>
                                <option value="remote">Remote</option>
                                <option value="hybrid">Hybrid</option>
                              </select>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Min Salary</label>
                              <input
                                type="number"
                                value={formData.salaryMin || ''}
                                onChange={(e) => setFormData({ ...formData, salaryMin: e.target.value ? Number(e.target.value) : undefined })}
                                className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                placeholder="e.g., 500000"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Max Salary</label>
                              <input
                                type="number"
                                value={formData.salaryMax || ''}
                                onChange={(e) => setFormData({ ...formData, salaryMax: e.target.value ? Number(e.target.value) : undefined })}
                                className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                placeholder="e.g., 1000000"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Salary Type</label>
                              <select
                                value={formData.salaryType || 'monthly'}
                                onChange={(e) => setFormData({ ...formData, salaryType: e.target.value as any })}
                                className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                              >
                                <option value="monthly">Monthly</option>
                                <option value="yearly">Yearly</option>
                                <option value="hourly">Hourly</option>
                                <option value="stipend">Stipend</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Currency</label>
                              <select
                                value={formData.currency || 'INR'}
                                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                                className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                              >
                                <option value="INR">INR (₹)</option>
                                <option value="USD">USD ($)</option>
                              </select>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Experience *</label>
                              <select
                                value={formData.experience || '0-1 years'}
                                onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                                className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                              >
                                {EXPERIENCE_LEVELS.map(exp => (
                                  <option key={exp} value={exp}>{exp}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Openings</label>
                              <input
                                type="number"
                                min="1"
                                value={formData.openings || 1}
                                onChange={(e) => setFormData({ ...formData, openings: Number(e.target.value) })}
                                className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Duration (for internships)</label>
                              <input
                                type="text"
                                value={formData.duration || ''}
                                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                                className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                placeholder="e.g., 3 months"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Requirements & Skills */}
                    <div className="border dark:border-gray-700 rounded-lg">
                      <button
                        onClick={() => toggleSection('requirements')}
     className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700"
                      >
                        <span className="font-semibold">Requirements & Skills</span>
                        {expandedSections.includes('requirements') ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </button>
                      {expandedSections.includes('requirements') && (
                        <div className="p-4 pt-0 space-y-4">
                          {/* Responsibilities */}
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Responsibilities</label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={tempInputs.responsibilities}
                                onChange={(e) => setTempInputs({ ...tempInputs, responsibilities: e.target.value })}
                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addArrayItem('responsibilities'))}
                                className="flex-1 px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                placeholder="Add a responsibility and press Enter"
                              />
                              <button
                                type="button"
                                onClick={() => addArrayItem('responsibilities')}
                                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                              >
                                Add
                              </button>
                            </div>
                            {(formData.responsibilities || []).length > 0 && (
                              <ul className="mt-3 space-y-1.5">
                                {(formData.responsibilities || []).map((item, i) => (
                                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 rounded-lg px-3 py-2">
                                    <span className="flex-shrink-0 w-5 h-5 mt-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 text-xs font-bold flex items-center justify-center">{i + 1}</span>
                                    <span className="flex-1">{item}</span>
                                    <button onClick={() => removeArrayItem('responsibilities', i)} className="flex-shrink-0 text-gray-400 hover:text-red-500 transition-colors mt-0.5">
                                      <X size={14} />
                                    </button>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>

                          {/* Requirements */}
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Requirements</label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={tempInputs.requirements}
                                onChange={(e) => setTempInputs({ ...tempInputs, requirements: e.target.value })}
                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addArrayItem('requirements'))}
                                className="flex-1 px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                placeholder="Add a requirement and press Enter"
                              />
                              <button
                                type="button"
                                onClick={() => addArrayItem('requirements')}
                                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                              >
                                Add
                              </button>
                            </div>
                            {(formData.requirements || []).length > 0 && (
                              <ul className="mt-3 space-y-1.5">
                                {(formData.requirements || []).map((item, i) => (
                                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 rounded-lg px-3 py-2">
                                    <span className="flex-shrink-0 w-5 h-5 mt-0.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 text-xs font-bold flex items-center justify-center">{i + 1}</span>
                                    <span className="flex-1">{item}</span>
                                    <button onClick={() => removeArrayItem('requirements', i)} className="flex-shrink-0 text-gray-400 hover:text-red-500 transition-colors mt-0.5">
                                      <X size={14} />
                                    </button>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>

                          {/* Skills */}
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Skills Required</label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={tempInputs.skills}
                                onChange={(e) => setTempInputs({ ...tempInputs, skills: e.target.value })}
                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addArrayItem('skills'))}
                                className="flex-1 px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                placeholder="Add a skill (e.g., JavaScript, Python)"
                              />
                              <button
                                type="button"
                                onClick={() => addArrayItem('skills')}
                                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                              >
                                Add
                              </button>
                            </div>
                            {(formData.skills || []).length > 0 && (
                              <div className="mt-3 flex flex-wrap gap-2">
                                {(formData.skills || []).map((item, i) => (
                                  <span key={i} className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-sm font-medium border border-indigo-100 dark:border-indigo-800">
                                    {item}
                                    <button onClick={() => removeArrayItem('skills', i)} className="text-indigo-400 hover:text-red-500 transition-colors">
                                      <X size={13} />
                                    </button>
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Benefits */}
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Benefits</label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={tempInputs.benefits}
                                onChange={(e) => setTempInputs({ ...tempInputs, benefits: e.target.value })}
                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addArrayItem('benefits'))}
                                className="flex-1 px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                placeholder="Add a benefit (e.g., Health Insurance)"
                              />
                              <button
                                type="button"
                                onClick={() => addArrayItem('benefits')}
                                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                              >
                                Add
                              </button>
                            </div>
                            <div className="flex flex-wrap gap-2 mt-2">
                              {(formData.benefits || []).map((item, i) => (
                                <span key={i} className="flex items-center gap-1 px-3 py-1 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full text-sm">
                                  {item}
                                  <button onClick={() => removeArrayItem('benefits', i)} className="text-green-400 hover:text-red-500">
                                    <X size={14} />
                                  </button>
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Status & Settings */}
                    <div className="border dark:border-gray-700 rounded-lg">
                      <button
                        onClick={() => toggleSection('details')}
                        className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700"
                      >
                        <span className="font-semibold">Status & Settings</span>
                        {expandedSections.includes('details') ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </button>
                      {expandedSections.includes('details') && (
                        <div className="p-4 pt-0 space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                              <select
                                value={formData.status || 'draft'}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                                className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                              >
                                <option value="draft">Draft</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                                <option value="closed">Closed</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Application Deadline</label>
                              <input
                                type="date"
                                value={formData.applicationDeadline ? new Date(formData.applicationDeadline).toISOString().split('T')[0] : ''}
                                onChange={(e) => setFormData({ ...formData, applicationDeadline: e.target.value })}
                                className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Start Date</label>
                              <input
                                type="date"
                                value={formData.startDate ? new Date(formData.startDate).toISOString().split('T')[0] : ''}
                                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                              />
                            </div>
                          </div>
                          <div className="flex items-center gap-6">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={formData.isFeatured || false}
                                onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                                className="w-5 h-5 text-indigo-600 dark:text-indigo-400 border-gray-300 dark:border-gray-600 rounded focus:ring-indigo-500"
                              />
                              <span className="text-sm text-gray-700 dark:text-gray-300">Featured Job</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={formData.isUrgent || false}
                                onChange={(e) => setFormData({ ...formData, isUrgent: e.target.checked })}
                                className="w-5 h-5 text-red-600 dark:text-red-400 border-gray-300 dark:border-gray-600 rounded focus:ring-red-500"
                              />
                              <span className="text-sm text-gray-700 dark:text-gray-300">Urgent Hiring</span>
                            </label>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Contact Email</label>
                              <input
                                type="email"
                                value={formData.contactEmail || ''}
                                onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                                className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                placeholder="hr@company.com"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">External Apply Link</label>
                              <input
                                type="url"
                                value={formData.applyLink || ''}
                                onChange={(e) => setFormData({ ...formData, applyLink: e.target.value })}
                                className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                placeholder="https://careers.company.com/apply"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* ── Custom Fields Section ── */}
                    <div className="border dark:border-gray-700 rounded-lg overflow-hidden">
                      <button
                        type="button"
                        onClick={() => toggleSection('customFields')}
                        className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700 text-left"
                      >
                        <div className="flex items-center gap-2">
                          <LayoutList size={18} className="text-indigo-500" />
                          <span className="font-semibold text-gray-800 dark:text-white">Custom Fields</span>
                          <span className="text-xs bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-full">
                            Company-specific info for students
                          </span>
                          {((formData.customFields as any[]) || []).length > 0 && (
                            <span className="text-xs bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 px-2 py-0.5 rounded-full">
                              {((formData.customFields as any[]) || []).length} field{((formData.customFields as any[]) || []).length > 1 ? 's' : ''} added
                            </span>
                          )}
                        </div>
                        {expandedSections.includes('customFields') ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </button>

                      {expandedSections.includes('customFields') && (
                        <div className="p-4 pt-2 space-y-4">
                          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                            Add company-specific details that don't fit the standard fields — e.g. <em>CGPA Requirement</em>, <em>Bond Period</em>, <em>PPO Opportunity</em>, <em>Graduation Batch</em>, <em>Interview Rounds</em>, etc. These will be shown to students in a dedicated "Additional Information" section.
                          </p>

                          {/* Existing custom fields list */}
                          {((formData.customFields as { label: string; value: string }[]) || []).length > 0 && (
                            <div className="space-y-2">
                              {((formData.customFields as { label: string; value: string }[]) || []).map((field, i) => (
                                <div key={i} className="flex items-center gap-3 p-3 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 rounded-lg group">
                                  <div className="flex-1 grid grid-cols-2 gap-3">
                                    <div>
                                      <p className="text-xs font-medium text-indigo-500 dark:text-indigo-400 uppercase tracking-wide mb-0.5">Label</p>
                                      <p className="text-sm font-semibold text-gray-800 dark:text-white">{field.label}</p>
                                    </div>
                                    <div>
                                      <p className="text-xs font-medium text-indigo-500 dark:text-indigo-400 uppercase tracking-wide mb-0.5">Value</p>
                                      <p className="text-sm text-gray-700 dark:text-gray-200">{field.value}</p>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => removeCustomField(i)}
                                    className="p-1.5 text-gray-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                    title="Remove field"
                                  >
                                    <X size={16} />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Add new field inputs */}
                          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 space-y-3">
                            <p className="text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">Add a field</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Label</label>
                                <input
                                  type="text"
                                  value={newFieldLabel}
                                  onChange={(e) => setNewFieldLabel(e.target.value)}
                                  onKeyDown={(e) => e.key === 'Enter' && addCustomField()}
                                  className="w-full px-3 py-2 border dark:border-gray-600 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm dark:bg-gray-700 dark:text-white"
                                  placeholder="e.g. CGPA Requirement"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Value</label>
                                <input
                                  type="text"
                                  value={newFieldValue}
                                  onChange={(e) => setNewFieldValue(e.target.value)}
                                  onKeyDown={(e) => e.key === 'Enter' && addCustomField()}
                                  className="w-full px-3 py-2 border dark:border-gray-600 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm dark:bg-gray-700 dark:text-white"
                                  placeholder="e.g. 7.5 or above"
                                />
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={addCustomField}
                              disabled={!newFieldLabel.trim() || !newFieldValue.trim()}
                              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg text-sm font-medium transition-colors"
                            >
                              <PlusCircle size={16} />
                              Add Field
                            </button>
                            {/* Quick add suggestions */}
                            <div>
                              <p className="text-xs text-gray-400 dark:text-gray-500 mb-2">Quick suggestions:</p>
                              <div className="flex flex-wrap gap-2">
                                {[
                                  { label: 'CGPA Requirement', value: '7.5+' },
                                  { label: 'Bond Period', value: '2 years' },
                                  { label: 'PPO Opportunity', value: 'Yes' },
                                  { label: 'Interview Rounds', value: '3' },
                                  { label: 'Work Timings', value: '9 AM – 6 PM' },
                                ].map((suggestion) => (
                                  <button
                                    key={suggestion.label}
                                    type="button"
                                    onClick={() => {
                                      setNewFieldLabel(suggestion.label);
                                      setNewFieldValue(suggestion.value);
                                    }}
                                    className="text-xs px-2 py-1 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 rounded-full hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                                  >
                                    {suggestion.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                  </div>
                )}
              </div>

              {/* Modal Footer */}
              {modalMode !== 'view' && (
                <div className="flex items-center justify-end gap-3 p-6 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveJob}
                    className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                  >
                    <Save size={18} />
                    {modalMode === 'create' ? 'Create Job' : 'Save Changes'}
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Application Review Modal */}
      <AnimatePresence>
        {showApplicationModal && selectedApplication && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowApplicationModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-6 border-b dark:border-gray-700">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Review Application</h2>
                <button onClick={() => setShowApplicationModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)] space-y-4">
                <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <div className="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                    <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
                      {selectedApplication.applicantName.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{selectedApplication.applicantName}</h3>
                    <p className="text-gray-500 dark:text-gray-400">{selectedApplication.applicantEmail}</p>
                    {selectedApplication.applicantPhone && (
                      <p className="text-gray-500 dark:text-gray-400">{selectedApplication.applicantPhone}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Applied For</p>
                    <p className="font-medium">{selectedApplication.job?.title}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{selectedApplication.job?.company}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Experience</p>
                    <p className="font-medium">{selectedApplication.experience}</p>
                  </div>
                  {selectedApplication.college && (
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">College</p>
                      <p className="font-medium">{selectedApplication.college}</p>
                    </div>
                  )}
                  {selectedApplication.graduationYear && (
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Graduation Year</p>
                      <p className="font-medium">{selectedApplication.graduationYear}</p>
                    </div>
                  )}
                </div>

                {selectedApplication.skills.length > 0 && (
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Skills</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedApplication.skills.map((skill, i) => (
                        <span key={i} className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-sm">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedApplication.coverLetter && (
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Cover Letter</p>
                    <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{selectedApplication.coverLetter}</p>
                  </div>
                )}

                {selectedApplication.resumeUrl && (
                  <a
                    href={selectedApplication.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 dark:text-indigo-300"
                  >
                    <FileText size={18} />
                    View Resume
                  </a>
                )}

                <div className="pt-4 border-t dark:border-gray-700">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Update Status</p>
                  <div className="flex flex-wrap gap-2">
                    {['reviewing', 'shortlisted', 'interviewed', 'offered', 'hired', 'rejected'].map(status => (
                      <button
                        key={status}
                        onClick={() => handleUpdateApplicationStatus(selectedApplication.id, status)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                          selectedApplication.status === status
                            ? 'bg-indigo-600 text-white'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                        }`}
                      >
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default InternshipJobManagement;
