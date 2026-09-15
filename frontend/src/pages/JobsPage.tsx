import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  MapPin,
  Clock,
  Briefcase,
  Building2,
  Calendar,
  X,
  Star,
  AlertCircle,
  GraduationCap,
  CheckCircle,
  IndianRupee,
  Sparkles,
  ExternalLink,
  Trash2,
  Timer,
  LayoutList,
  BookOpen,
  Users,
  Mail,
  Phone,
  Award,
  Zap,
  Coffee,
  Target,
  ChevronRight,
  Info,
  MonitorPlay, Share2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config/apiBaseUrl';
import { getSEOMetadata, useSEO } from '../seo';
import { AdBannerHorizontal, AdBannerAuto } from '../components/ads/AdUnit';

interface Job {
  id: string;
  title: string;
  company: string;
  companyLogo?: string;
  companyWebsite?: string;
  type: string;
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
  tags?: string[];
  isFeatured: boolean;
  isUrgent: boolean;
  applyLink?: string;
  ppoOffer?: string;
  customFields: { label: string; value: string }[];
  status: 'active' | 'inactive' | 'closed' | 'draft' | 'expired';
  isFeatured: boolean;
  isUrgent: boolean;
  viewCount: number;
  applicationCount: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface JobApplication {
  id: string;
  jobId: string;
  userId: string;
  applicantName: string;
  applicantEmail: string;
  status: string;
  createdAt: string;
  job: {
    id: string;
    title: string;
    company: string;
    type: string;
    location: string;
    status: string;
    applyLink?: string;
  };
}

const JOB_TYPES = [
  { value: '', label: 'All Types' },
  { value: 'full-time', label: 'Full Time' },
  { value: 'part-time', label: 'Part Time' },
  { value: 'internship', label: 'Internship' },
  { value: 'internship-fulltime', label: 'Internship / Full-time' },
  { value: 'contract', label: 'Contract' },
  { value: 'freelance', label: 'Freelance' },
  { value: 'apprenticeship', label: 'Apprenticeship' },
  { value: 'trainee', label: 'Trainee / Graduate' }
];

const LOCATION_TYPES = [
  { value: '', label: 'All Locations' },
  { value: 'remote', label: 'Remote' },
  { value: 'onsite', label: 'On-site' },
  { value: 'hybrid', label: 'Hybrid' }
];

const EXPERIENCE_LEVELS = [
  { value: '', label: 'All Experience' },
  { value: '0 years (Fresher)', label: 'Fresher' },
  { value: '0-1 years', label: '0-1 years' },
  { value: '1-2 years', label: '1-2 years' },
  { value: '2-4 years', label: '2-4 years' },
  { value: '4-6 years', label: '4-6 years' },
  { value: '6+ years', label: '6+ years' }
];

const JobsPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [featuredJobs, setFeaturedJobs] = useState<Job[]>([]);
  const [myApplications, setMyApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterLocation, setFilterLocation] = useState('');
  const [filterExperience, setFilterExperience] = useState('');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showJobModal, setShowJobModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'browse' | 'applications'>('browse');

  // 2-step apply flow state
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applyStep, setApplyStep] = useState<'redirect' | 'confirm'>('redirect');
  const [applyingJob, setApplyingJob] = useState<Job | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [removeLoadingId, setRemoveLoadingId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [copiedJobId, setCopiedJobId] = useState<string | null>(null);

  useSEO(
    activeTab === 'applications'
      ? {
          ...getSEOMetadata('/jobs'),
          title: 'My Job Applications - CareerPilot',
          description: 'Track your student job and internship applications, check status updates, and discover new opportunities.'
        }
      : getSEOMetadata('/jobs')
  );

  const fetchJobs = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (filterType) params.append('type', filterType);
      if (filterLocation) params.append('locationType', filterLocation);
      if (filterExperience) params.append('experience', filterExperience);

      const response = await fetch(`${API_BASE_URL}/api/v1/jobs/public?${params}`);
      const data = await response.json();
      if (data.success) {
        setJobs(data.data.jobs);
      }
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  }, [search, filterType, filterLocation, filterExperience]);

  const fetchFeaturedJobs = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/jobs/featured`);
      const data = await response.json();
      if (data.success) {
        setFeaturedJobs(data.data);
      }
    } catch (error) {
      console.error('Error fetching featured jobs:', error);
    }
  };

  const fetchMyApplications = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/v1/jobs/my-applications`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setMyApplications(data.data.applications);
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
    }
  };

  useEffect(() => {
    fetchJobs();
    fetchFeaturedJobs();
    if (isAuthenticated) {
      fetchMyApplications();
    }
  }, [isAuthenticated, fetchJobs]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleShareJob = (e: React.MouseEvent, job: Job) => {
    e.stopPropagation();
    const jobUrl = `${window.location.origin}/jobs?id=${job.id}`;
    if (navigator.share) {
      navigator.share({
        title: job.title,
        text: `Check out this ${job.title} job at ${job.company}!`,
        url: jobUrl,
      }).catch(err => console.log('Error sharing:', err));
    } else {
      navigator.clipboard.writeText(jobUrl);
      setCopiedJobId(job.id);
      setTimeout(() => setCopiedJobId(null), 2000);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const jobId = params.get('id');
    if (jobId) {
      fetch(API_BASE_URL + '/api/v1/jobs/public/' + jobId)
        .then(r => r.json())
        .then(data => {
          if (data.success) {
            setSelectedJob(data.data);
            setShowJobModal(true);
          }
        })
        .catch(err => console.error('Error loading shared job:', err));
    }
  }, [location.search]);

  const handleViewJob = async (job: Job) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/jobs/public/${job.id}`);
      const data = await response.json();
      if (data.success) {
        setSelectedJob(data.data);
        setShowJobModal(true);
      }
    } catch (error) {
      console.error('Error fetching job details:', error);
    }
  };

  // Step 1: Open the apply modal (redirect step)
  const handleApplyClick = (job: Job) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/jobs' } });
      return;
    }
    const alreadyApplied = myApplications.some(app => app.jobId === job.id);
    if (alreadyApplied) return;

    setApplyingJob(job);
    setApplyStep('redirect');
    setShowApplyModal(true);
  };

  // Step 2: Open company career page + advance to confirm step
  const handleGoToCompanyPage = (job: Job) => {
    const link = job.applyLink || job.companyWebsite;
    if (link) {
      window.open(link, '_blank', 'noopener,noreferrer');
    }
    setApplyStep('confirm');
  };

  // Step 3: User confirms — save lightweight tracking record
  const handleConfirmApplied = async () => {
    if (!applyingJob) return;
    setIsTracking(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/v1/jobs/${applyingJob.id}/apply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setShowApplyModal(false);
        setShowJobModal(false);
        fetchMyApplications();
      } else {
        // Might already be tracked — just close
        setShowApplyModal(false);
        fetchMyApplications();
      }
    } catch (error) {
      console.error('Error tracking application:', error);
      setShowApplyModal(false);
    } finally {
      setIsTracking(false);
      setApplyingJob(null);
    }
  };

  // User decides not to confirm yet
  const handleApplyLater = () => {
    setShowApplyModal(false);
    setApplyingJob(null);
    setApplyStep('redirect');
  };

  // Remove tracking record
  const handleRemoveTracking = async (applicationId: string) => {
    if (!window.confirm('Remove this job from your tracked applications?')) return;
    setRemoveLoadingId(applicationId);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/v1/jobs/applications/${applicationId}/remove`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        fetchMyApplications();
      }
    } catch (error) {
      console.error('Error removing application:', error);
    } finally {
      setRemoveLoadingId(null);
    }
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

  const isApplied = (jobId: string) => myApplications.some(app => app.jobId === jobId);

  // ── Deadline Utilities ──────────────────────────────────────────────
  const getDeadlineInfo = (deadline?: string) => {
    if (!deadline || deadline === 'rolling') return null;
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const msLeft = deadlineDate.getTime() - now.getTime();
    const daysLeft = Math.ceil(msLeft / (1000 * 60 * 60 * 24));

    if (daysLeft < 0) {
      return { daysLeft, label: 'Deadline passed', urgency: 'closed' as const };
    }
    if (daysLeft === 0) {
      return { daysLeft, label: 'Last day to apply!', urgency: 'critical' as const };
    }
    if (daysLeft <= 3) {
      return { daysLeft, label: `${daysLeft} day${daysLeft > 1 ? 's' : ''} left`, urgency: 'critical' as const };
    }
    if (daysLeft <= 7) {
      return { daysLeft, label: `${daysLeft} days left`, urgency: 'warning' as const };
    }
    return { daysLeft, label: `${daysLeft} days left`, urgency: 'ok' as const };
  };

  const isJobClosed = (job: Job) => {
    if (!job.applicationDeadline || job.applicationDeadline === 'rolling') return false;
    return new Date(job.applicationDeadline) < new Date();
  };

  return (
    <>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-indigo-900 via-indigo-800 to-purple-900 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-5xl font-bold mb-4"
            >
              Find Your Dream Career
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-xl text-indigo-200 mb-8"
            >
              Discover internships and job opportunities from top companies
            </motion.p>

            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              onSubmit={handleSearch}
              className="flex flex-col md:flex-row gap-4"
            >
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search jobs, companies, skills..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 rounded-xl text-gray-900 dark:text-white focus:ring-4 focus:ring-indigo-400"
                />
              </div>
              <button
                type="submit"
                className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
              >
                <Search size={20} />
                Search Jobs
              </button>
            </motion.form>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-wrap justify-center gap-8 mt-8"
            >
              <div className="flex items-center gap-2">
                <Briefcase className="text-indigo-300" />
                <span className="text-lg">{jobs.length}+ Active Jobs</span>
              </div>
              <div className="flex items-center gap-2">
                <Building2 className="text-indigo-300" />
                <span className="text-lg">Top Companies</span>
              </div>
              <div className="flex items-center gap-2">
                <GraduationCap className="text-indigo-300" />
                <span className="text-lg">Internships Available</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* AdSense Banner */}
      <div className="container mx-auto px-4 pt-8">
        <AdBannerHorizontal adSlot="1265536666" />
      </div>

      {/* Main Content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {/* Tabs */}
          {isAuthenticated && (
            <div className="flex gap-4 mb-8">
              <button
                onClick={() => setActiveTab('browse')}
                className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                  activeTab === 'browse'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                Browse Jobs
              </button>
              <button
                onClick={() => setActiveTab('applications')}
                className={`px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                  activeTab === 'applications'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                My Applications
                {myApplications.length > 0 && (
                  <span className={`px-2 py-0.5 text-xs rounded-full ${
                    activeTab === 'applications'
                      ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400'
                      : 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400'
                  }`}>
                    {myApplications.length}
                  </span>
                )}
              </button>
            </div>
          )}

          {activeTab === 'browse' ? (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              {/* Filters Sidebar */}
              <div className="lg:col-span-1">
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 sticky top-24">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white">Filters</h3>
                    <button
                      onClick={() => { setFilterType(''); setFilterLocation(''); setFilterExperience(''); setSearch(''); }}
                      className="text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-700"
                    >
                      Clear All
                    </button>
                  </div>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Job Type</label>
                      <select
                        value={filterType}
                        onChange={(e) => { setFilterType(e.target.value); setTimeout(fetchJobs, 100); }}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                      >
                        {JOB_TYPES.map(type => (
                          <option key={type.value} value={type.value}>{type.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Work Location</label>
                      <select
                        value={filterLocation}
                        onChange={(e) => { setFilterLocation(e.target.value); setTimeout(fetchJobs, 100); }}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                      >
                        {LOCATION_TYPES.map(loc => (
                          <option key={loc.value} value={loc.value}>{loc.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Experience</label>
                      <select
                        value={filterExperience}
                        onChange={(e) => { setFilterExperience(e.target.value); setTimeout(fetchJobs, 100); }}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                      >
                        {EXPERIENCE_LEVELS.map(exp => (
                          <option key={exp.value} value={exp.value}>{exp.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Jobs List */}
              <div className="lg:col-span-3 space-y-6">
                {/* Featured Jobs */}
                {featuredJobs.length > 0 && !filterType && !filterLocation && !filterExperience && !search && (
                  <div className="mb-8">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <Sparkles className="text-yellow-500" size={24} />
                      Featured Opportunities
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {featuredJobs.slice(0, 4).map(job => (
                        <motion.div
                          key={job.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 border-2 border-indigo-200 dark:border-indigo-800 rounded-xl p-6 hover:shadow-lg transition-all cursor-pointer"
                          onClick={() => handleViewJob(job)}
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-lg bg-white dark:bg-gray-800 shadow-sm flex items-center justify-center">
                                <Building2 className="text-indigo-600 dark:text-indigo-400" size={24} />
                              </div>
                              <div>
                                <h3 className="font-semibold text-gray-900 dark:text-white">{job.title}</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400">{job.company}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <button 
                                onClick={(e) => handleShareJob(e, job)} 
                                className="p-1.5 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-white dark:hover:bg-gray-800 transition-colors" 
                                title="Share Job"
                              >
                                <Share2 size={18} />
                              </button>
                              <Star className="text-yellow-500 fill-yellow-500" size={20} />
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2 mb-3">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeBadge(job.type)}`}>
                              {job.type.replace('-', ' ')}
                            </span>
                            <span className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full capitalize">
                              {job.locationType}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-300">
                            <span className="flex items-center gap-1"><MapPin size={14} />{job.location}</span>
                            <span className="flex items-center gap-1"><IndianRupee size={14} />{formatSalary(job.salaryMin, job.salaryMax, job.salaryType, job.currency)}</span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* All Jobs Header + View Toggle */}
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    {search || filterType || filterLocation || filterExperience
                      ? <><span className="text-indigo-500">{jobs.length}</span> Results</>
                      : <><span className="text-indigo-500">{jobs.length}</span> Opportunities</>
                    }
                  </h2>
                  {/* View Toggle */}
                  <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                    <button
                      onClick={() => setViewMode('list')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === 'list' ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
                      title="List view"
                    >
                      <LayoutList size={15} />
                      <span className="hidden sm:inline">List</span>
                    </button>
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
                      title="Grid view"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
                      <span className="hidden sm:inline">Grid</span>
                    </button>
                  </div>
                </div>

                {loading ? (
                  <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : 'space-y-3'}>
                    {[1,2,3,4].map(i => (
                      <div key={i} className="bg-white dark:bg-gray-800 rounded-xl p-5 animate-pulse">
                        <div className="flex gap-3">
                          <div className="w-11 h-11 rounded-lg bg-gray-200 dark:bg-gray-700 flex-shrink-0" />
                          <div className="flex-1 space-y-2">
                            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3" />
                            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
                            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : jobs.length === 0 ? (
                  <div className="space-y-8">
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-12 text-center">
                      <Briefcase className="mx-auto text-indigo-300 dark:text-indigo-600 mb-4" size={64} />
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                        {search || filterType || filterLocation || filterExperience ? 'No matching jobs found' : 'New opportunities coming soon'}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 mb-4 max-w-md mx-auto">
                        {search || filterType || filterLocation || filterExperience
                          ? 'Try adjusting your search criteria or removing filters to see more opportunities.'
                          : 'We\'re actively partnering with top companies to bring you the best career opportunities. Check back soon!'}
                      </p>
                      {(search || filterType || filterLocation || filterExperience) && (
                        <button
                          onClick={() => { setSearch(''); setFilterType(''); setFilterLocation(''); setFilterExperience(''); }}
                          className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                        >
                          Clear All Filters
                        </button>
                      )}
                    </div>
                  </div>
                ) : viewMode === 'list' ? (
                  /* ── LIST VIEW ── */
                  <div className="space-y-3">
                    {jobs.map((job, jobIndex) => (
                      <React.Fragment key={job.id}>
                        <motion.div
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: jobIndex * 0.03 }}
                          className={`group bg-white dark:bg-gray-800 rounded-xl border border-transparent hover:border-indigo-200 dark:hover:border-indigo-800 shadow-sm hover:shadow-md transition-all cursor-pointer ${isApplied(job.id) ? 'border-l-4 border-l-green-500' : job.isUrgent ? 'border-l-4 border-l-red-500' : job.isFeatured ? 'border-l-4 border-l-yellow-400' : ''}`}
                          onClick={() => handleViewJob(job)}
                        >
                          <div className="p-4">
                            {/* Row 1: Logo + Title + Badges + Actions */}
                            <div className="flex items-start gap-3">
                              {/* Logo */}
                              <div className="w-11 h-11 rounded-lg bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/50 dark:to-purple-900/50 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <Building2 className="text-indigo-600 dark:text-indigo-400" size={22} />
                              </div>

                              {/* Main info */}
                              <div className="flex-1 min-w-0">
                                {/* Title row */}
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <h3 className="font-semibold text-gray-900 dark:text-white text-base leading-tight truncate">{job.title}</h3>
                                      {job.isFeatured && <Star size={13} className="text-yellow-500 fill-yellow-500 flex-shrink-0" />}
                                      {job.isUrgent && <span className="px-1.5 py-0.5 bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-300 text-xs font-bold rounded-full flex-shrink-0">Urgent</span>}
                                      {isApplied(job.id) && <span className="px-1.5 py-0.5 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 text-xs font-medium rounded-full flex items-center gap-0.5 flex-shrink-0"><CheckCircle size={10} />Applied</span>}
                                    </div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{job.company}</p>
                                  </div>
                                  {/* Actions — right side */}
                                  <div className="flex items-center gap-1.5 flex-shrink-0" onClick={e => e.stopPropagation()}>
                                    <button
                                      onClick={(e) => handleShareJob(e, job)}
                                      className={`p-1.5 rounded-lg transition-all ${copiedJobId === job.id ? 'text-green-600 bg-green-50 dark:bg-green-900/30' : 'text-gray-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/30'}`}
                                      title={copiedJobId === job.id ? 'Copied!' : 'Share Job'}
                                    >
                                      {copiedJobId === job.id ? <CheckCircle size={14} /> : <Share2 size={14} />}
                                    </button>
                                    {isJobClosed(job) ? (
                                      <span className="px-3 py-1.5 text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded-lg">Closed</span>
                                    ) : isApplied(job.id) ? (
                                      <span className="px-3 py-1.5 text-xs font-medium bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg flex items-center gap-1"><CheckCircle size={12} />Applied</span>
                                    ) : (
                                      <button
                                        onClick={() => handleApplyClick(job)}
                                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1"
                                      >
                                        Apply <ExternalLink size={11} />
                                      </button>
                                    )}
                                  </div>
                                </div>

                                {/* Row 2: Meta info chips */}
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2">
                                  <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getTypeBadge(job.type)}`}>
                                    {job.type.replace(/-/g, ' ')}
                                  </span>
                                  <span className="px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full capitalize">{job.locationType}</span>
                                  <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400"><MapPin size={11} />{job.city || job.location}</span>
                                  <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400"><Clock size={11} />{job.experience}</span>
                                  <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400"><IndianRupee size={11} />{formatSalary(job.salaryMin, job.salaryMax, job.salaryType, job.currency)}</span>
                                  {(job.openings && job.openings > 0) && <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400"><Users size={11} />{job.openings} opening{job.openings > 1 ? 's' : ''}</span>}
                                </div>

                                {/* Row 3: Skills */}
                                {job.skills.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5 mt-2">
                                    {job.skills.slice(0, 4).map((skill, i) => (
                                      <span key={i} className="px-2 py-0.5 text-xs bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-md">{skill}</span>
                                    ))}
                                    {job.skills.length > 4 && (
                                      <span className="px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded-md">+{job.skills.length - 4}</span>
                                    )}
                                  </div>
                                )}

                                {/* Row 4: Deadline (only if applicable) */}
                                {job.applicationDeadline && (() => {
                                  if (job.applicationDeadline === 'rolling') return (
                                    <div className="mt-2 flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400">
                                      <Calendar size={11} />Rolling basis — apply anytime
                                    </div>
                                  );
                                  const dl = getDeadlineInfo(job.applicationDeadline);
                                  if (!dl) return null;
                                  const chipCls = { closed: 'text-red-500', critical: 'text-red-500', warning: 'text-amber-600', ok: 'text-green-600' }[dl.urgency];
                                  return (
                                    <div className={`mt-2 flex items-center gap-1.5 text-xs ${chipCls} dark:opacity-90`}>
                                      <Timer size={11} />
                                      Apply by {new Date(job.applicationDeadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · {dl.label}
                                    </div>
                                  );
                                })()}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                        {(jobIndex + 1) % 8 === 0 && (
                          <AdBannerAuto adSlot="1918328690" className="my-4" />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                ) : (
                  /* ── GRID VIEW ── */
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {jobs.map((job, jobIndex) => (
                      <React.Fragment key={job.id}>
                        <motion.div
                          initial={{ opacity: 0, scale: 0.97 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: jobIndex * 0.03 }}
                          className={`group bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700/50 hover:border-indigo-200 dark:hover:border-indigo-800 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col ${isApplied(job.id) ? 'ring-1 ring-green-400' : ''}`}
                          onClick={() => handleViewJob(job)}
                        >
                          <div className="p-4 flex-1 flex flex-col">
                            {/* Header */}
                            <div className="flex items-start justify-between gap-2 mb-3">
                              <div className="flex items-center gap-2.5">
                                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/50 dark:to-purple-900/50 flex items-center justify-center flex-shrink-0">
                                  <Building2 className="text-indigo-600 dark:text-indigo-400" size={18} />
                                </div>
                                <div className="min-w-0">
                                  <h3 className="font-semibold text-sm text-gray-900 dark:text-white leading-tight line-clamp-1">{job.title}</h3>
                                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">{job.company}</p>
                                </div>
                              </div>
                              <div className="flex-shrink-0 flex items-center gap-1" onClick={e => e.stopPropagation()}>
                                {job.isFeatured && <Star size={12} className="text-yellow-500 fill-yellow-500" />}
                                <button
                                  onClick={(e) => handleShareJob(e, job)}
                                  className={`p-1 rounded transition-colors ${copiedJobId === job.id ? 'text-green-500' : 'text-gray-300 hover:text-indigo-500'}`}
                                >
                                  {copiedJobId === job.id ? <CheckCircle size={13} /> : <Share2 size={13} />}
                                </button>
                              </div>
                            </div>

                            {/* Badges row */}
                            <div className="flex flex-wrap gap-1 mb-2.5">
                              <span className={`px-1.5 py-0.5 text-xs font-medium rounded-full ${getTypeBadge(job.type)}`}>
                                {job.type.replace(/-/g, ' ')}
                              </span>
                              <span className="px-1.5 py-0.5 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full capitalize">{job.locationType}</span>
                              {isApplied(job.id) && <span className="px-1.5 py-0.5 text-xs bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-300 rounded-full font-medium">✓ Applied</span>}
                            </div>

                            {/* Meta grid */}
                            <div className="grid grid-cols-2 gap-x-2 gap-y-1 mb-2.5 text-xs text-gray-500 dark:text-gray-400">
                              <span className="flex items-center gap-1 truncate"><MapPin size={10} className="flex-shrink-0" /><span className="truncate">{job.city || job.location}</span></span>
                              <span className="flex items-center gap-1 truncate"><IndianRupee size={10} className="flex-shrink-0" /><span className="truncate">{formatSalary(job.salaryMin, job.salaryMax, job.salaryType, job.currency)}</span></span>
                              <span className="flex items-center gap-1 truncate"><Clock size={10} className="flex-shrink-0" /><span className="truncate">{job.experience}</span></span>
                              {(job.openings && job.openings > 0) ? (
                                <span className="flex items-center gap-1"><Users size={10} className="flex-shrink-0" />{job.openings} opening{job.openings > 1 ? 's' : ''}</span>
                              ) : (
                                <span className="flex items-center gap-1 text-gray-400"><Users size={10} className="flex-shrink-0" />Not specified</span>
                              )}
                            </div>

                            {/* Skills */}
                            {job.skills.length > 0 && (
                              <div className="flex flex-wrap gap-1 mb-3">
                                {job.skills.slice(0, 3).map((skill, i) => (
                                  <span key={i} className="px-1.5 py-0.5 text-xs bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded">{skill}</span>
                                ))}
                                {job.skills.length > 3 && <span className="px-1.5 py-0.5 text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 rounded">+{job.skills.length - 3}</span>}
                              </div>
                            )}

                            {/* Deadline inline */}
                            {job.applicationDeadline && (() => {
                              if (job.applicationDeadline === 'rolling') return (
                                <p className="text-xs text-blue-500 dark:text-blue-400 mb-2 flex items-center gap-1"><Calendar size={10} />Rolling</p>
                              );
                              const dl = getDeadlineInfo(job.applicationDeadline);
                              if (!dl) return null;
                              const cls = { closed: 'text-red-500', critical: 'text-red-500', warning: 'text-amber-500', ok: 'text-green-600' }[dl.urgency];
                              return <p className={`text-xs mb-2 flex items-center gap-1 ${cls}`}><Timer size={10} />{dl.label}</p>;
                            })()}

                            {/* Footer action */}
                            <div className="mt-auto pt-2 border-t border-gray-100 dark:border-gray-700/50 flex items-center justify-between gap-2" onClick={e => e.stopPropagation()}>
                              <button
                                onClick={() => handleViewJob(job)}
                                className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
                              >
                                View Details →
                              </button>
                              {isJobClosed(job) ? (
                                <span className="px-2.5 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-500 rounded-lg">Closed</span>
                              ) : isApplied(job.id) ? (
                                <span className="px-2.5 py-1 text-xs font-medium bg-green-50 dark:bg-green-900/30 text-green-600 rounded-lg">Applied</span>
                              ) : (
                                <button
                                  onClick={() => handleApplyClick(job)}
                                  className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1"
                                >
                                  Apply <ExternalLink size={10} />
                                </button>
                              )}
                            </div>
                          </div>
                        </motion.div>
                        {(jobIndex + 1) % 8 === 0 && (
                          <div className="col-span-full">
                            <AdBannerAuto adSlot="1918328690" className="my-4" />
                          </div>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* My Applications Tab */
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">My Applications</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">Jobs applied via company career pages</p>
              </div>

              {myApplications.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-12 text-center">
                  <Briefcase className="mx-auto text-gray-300 dark:text-gray-600 mb-4" size={64} />
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No tracked applications yet</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-sm mx-auto">
                    When you apply to a job through CareerPilot and confirm your application, it will appear here.
                  </p>
                  <button
                    onClick={() => setActiveTab('browse')}
                    className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    Browse Jobs
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {myApplications.map(app => (
                    <motion.div
                      key={app.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-4 flex-1 min-w-0">
                          <div className="w-12 h-12 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center flex-shrink-0">
                            <Building2 className="text-indigo-600 dark:text-indigo-400" size={24} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-gray-900 dark:text-white truncate">{app.job.title}</h3>
                            <p className="text-gray-600 dark:text-gray-400">{app.job.company}</p>
                            <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-500 dark:text-gray-400">
                              <span className="flex items-center gap-1"><MapPin size={13} />{app.job.location}</span>
                              <span className="flex items-center gap-1">
                                <Calendar size={13} />
                                Applied {new Date(app.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                              </span>
                              {app.job.type && (
                                <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getTypeBadge(app.job.type)}`}>
                                  {app.job.type.replace('-', ' ')}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-2 flex-shrink-0">
                          <span className="px-3 py-1 text-xs font-medium rounded-full bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 flex items-center gap-1">
                            <CheckCircle size={12} />
                            Applied
                          </span>
                          <div className="flex items-center gap-3 mt-1">
                            {app.job.applyLink && (
                              <a
                                href={app.job.applyLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 flex items-center gap-1 transition-colors"
                              >
                                <ExternalLink size={12} />
                                Revisit Job
                              </a>
                            )}
                            <button
                              onClick={() => handleRemoveTracking(app.id)}
                              disabled={removeLoadingId === app.id}
                              className="text-xs text-red-500 dark:text-red-400 hover:text-red-600 flex items-center gap-1 transition-colors disabled:opacity-50"
                            >
                              {removeLoadingId === app.id ? (
                                <span className="animate-spin inline-block w-3 h-3 border-2 border-red-400 border-t-transparent rounded-full" />
                              ) : (
                                <Trash2 size={12} />
                              )}
                              Remove
                            </button>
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
      </section>

      {/* ── Modern Job Details Modal ── */}
      <AnimatePresence>
        {showJobModal && selectedJob && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4"
            onClick={() => setShowJobModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 30 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="bg-white dark:bg-gray-900 rounded-t-3xl sm:rounded-2xl w-full max-w-2xl max-h-[95vh] sm:max-h-[90vh] overflow-hidden flex flex-col shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              {/* ── Header ── */}
              <div className="relative bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-700 p-6 pb-8 flex-shrink-0">
                <div className="absolute top-4 right-4 flex items-center gap-2">
                  <button
                    onClick={(e) => handleShareJob(e, selectedJob)}
                    className="p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white transition-colors"
                    title="Share Job"
                  >
                    <Share2 size={18} />
                  </button>
                  <button
                    onClick={() => setShowJobModal(false)}
                    className="p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="flex items-start gap-4 pr-10">
                  <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0 ring-2 ring-white/30">
                    <Building2 className="text-white" size={28} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      {selectedJob.isFeatured && (
                        <span className="px-2 py-0.5 bg-yellow-400/20 border border-yellow-300/40 text-yellow-200 text-xs font-semibold rounded-full flex items-center gap-1">
                          <Star size={10} />Featured
                        </span>
                      )}
                      {selectedJob.isUrgent && (
                        <span className="px-2 py-0.5 bg-red-400/20 border border-red-300/40 text-red-200 text-xs font-semibold rounded-full flex items-center gap-1 animate-pulse">
                          <Zap size={10} />Urgent Hiring
                        </span>
                      )}
                    </div>
                    <h2 className="text-xl font-bold text-white leading-tight">{selectedJob.title}</h2>
                    <p className="text-indigo-200 mt-0.5 flex items-center gap-1.5">
                      <Building2 size={13} />
                      {selectedJob.company}
                    </p>
                  </div>
                </div>

                {/* Quick stats row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-5">
                  {[
                    {
                      icon: <MapPin size={14} />,
                      label: 'Location',
                      value: selectedJob.location || '—',
                      sub: selectedJob.locationType
                    },
                    {
                      icon: <IndianRupee size={14} />,
                      label: 'Salary',
                      value: formatSalary(selectedJob.salaryMin, selectedJob.salaryMax, selectedJob.salaryType, selectedJob.currency),
                      sub: (!selectedJob.salaryMin && !selectedJob.salaryMax) ? 'Not shared by company' : undefined
                    },
                    {
                      icon: <Clock size={14} />,
                      label: 'Experience',
                      value: selectedJob.experience
                    },
                    {
                      icon: <Users size={14} />,
                      label: 'Openings',
                      value: (selectedJob.openings && selectedJob.openings > 0) ? String(selectedJob.openings) : 'Not specified',
                      sub: (!selectedJob.openings || selectedJob.openings === 0) ? 'Not mentioned' : undefined
                    }
                  ].map((stat, i) => (
                    <div key={i} className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
                      <div className="flex items-center gap-1 text-indigo-200 mb-1">
                        {stat.icon}
                        <span className="text-xs">{stat.label}</span>
                      </div>
                      <p className="text-white font-semibold text-sm truncate">{stat.value}</p>
                      {stat.sub && <p className="text-indigo-300 text-xs capitalize">{stat.sub}</p>}
                    </div>
                  ))}
                </div>
              </div>

              {/* ── Tag pills (pulled up to overlap header) ── */}
              <div className="px-6 -mt-4 flex flex-wrap gap-2 flex-shrink-0">
                <span className={`px-3 py-1 text-xs font-semibold rounded-full shadow-sm ${getTypeBadge(selectedJob.type)}`}>
                  {selectedJob.type.replace('-', ' ')}
                </span>
                <span className="px-3 py-1 text-xs bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full shadow-sm border border-gray-200 dark:border-gray-700">
                  {selectedJob.category}
                </span>
                <span className="px-3 py-1 text-xs bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full shadow-sm border border-gray-200 dark:border-gray-700">
                  {selectedJob.industry}
                </span>
                {selectedJob.department && (
                  <span className="px-3 py-1 text-xs bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full shadow-sm border border-gray-200 dark:border-gray-700">
                    {selectedJob.department}
                  </span>
                )}
              </div>

              {/* ── Scrollable body ── */}
              <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">

                {/* ── Application Deadline banner ── */}
                {selectedJob.applicationDeadline === 'rolling' ? (
                  <div className="p-4 rounded-2xl border-2 border-blue-200 dark:border-blue-700 bg-blue-50 dark:bg-blue-900/20 flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 bg-blue-100 dark:bg-blue-900/40">
                      <Timer size={20} className="text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-0.5">Application Deadline</p>
                      <p className="font-bold text-sm text-blue-800 dark:text-blue-200">Rolling Basis — Apply ASAP</p>
                      <p className="text-xs text-blue-600 dark:text-blue-400 mt-0.5">No fixed deadline. Apply early for best chances.</p>
                    </div>
                  </div>
                ) : !selectedJob.applicationDeadline ? (
                  <div className="p-4 rounded-2xl border-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 bg-gray-100 dark:bg-gray-700">
                      <Timer size={20} className="text-gray-400 dark:text-gray-500" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-0.5">Application Deadline</p>
                      <p className="font-bold text-sm text-gray-700 dark:text-gray-300">Not specified by company</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Apply soon — deadline may be announced anytime.</p>
                    </div>
                  </div>
                ) : selectedJob.applicationDeadline && (() => {
                  const dl = getDeadlineInfo(selectedJob.applicationDeadline);
                  if (!dl) return null;
                  const cfg: Record<string, { bg: string; border: string; text: string; sub: string; iconBg: string }> = {
                    closed:   { bg: 'bg-red-50 dark:bg-red-900/20',     border: 'border-red-200 dark:border-red-800',       text: 'text-red-800 dark:text-red-200',       sub: 'text-red-600 dark:text-red-300',       iconBg: 'bg-red-100 dark:bg-red-900/40' },
                    critical: { bg: 'bg-red-50 dark:bg-red-900/20',     border: 'border-red-200 dark:border-red-800',       text: 'text-red-800 dark:text-red-200',       sub: 'text-red-600 dark:text-red-300',       iconBg: 'bg-red-100 dark:bg-red-900/40' },
                    warning:  { bg: 'bg-amber-50 dark:bg-amber-900/20', border: 'border-amber-200 dark:border-amber-700',   text: 'text-amber-800 dark:text-amber-200',   sub: 'text-amber-700 dark:text-amber-300',   iconBg: 'bg-amber-100 dark:bg-amber-900/40' },
                    ok:       { bg: 'bg-emerald-50 dark:bg-emerald-900/20', border: 'border-emerald-200 dark:border-emerald-700', text: 'text-emerald-800 dark:text-emerald-200', sub: 'text-emerald-700 dark:text-emerald-300', iconBg: 'bg-emerald-100 dark:bg-emerald-900/40' },
                  };
                  const c = cfg[dl.urgency];
                  return (
                    <div className={`p-4 rounded-2xl border-2 flex items-center gap-4 ${c.bg} ${c.border}`}>
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${c.iconBg}`}>
                        <Timer size={20} className={c.sub} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-bold uppercase tracking-widest mb-0.5 ${c.sub}`}>
                          {dl.urgency === 'closed' ? 'Applications Closed' : 'Application Deadline'}
                        </p>
                        <p className={`font-bold text-sm ${c.text}`}>
                          {new Date(selectedJob.applicationDeadline).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                        {dl.urgency !== 'closed' && (
                          <p className={`text-xs font-bold mt-0.5 ${dl.urgency === 'critical' ? 'animate-pulse' : ''} ${c.sub}`}>
                            ⏰ {dl.label}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* ── About the Role ── */}
                {selectedJob.description && (
                  <section>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-7 h-7 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                        <Info size={14} className="text-indigo-600 dark:text-indigo-400" />
                      </div>
                      <h3 className="font-bold text-gray-900 dark:text-white">About the Role</h3>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed whitespace-pre-wrap bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                      {selectedJob.description}
                    </p>
                  </section>
                )}

                {/* ── Responsibilities ── */}
                {selectedJob.responsibilities?.length > 0 && (
                  <section>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-7 h-7 rounded-lg bg-green-100 dark:bg-green-900/40 flex items-center justify-center">
                        <CheckCircle size={14} className="text-green-600 dark:text-green-400" />
                      </div>
                      <h3 className="font-bold text-gray-900 dark:text-white">Responsibilities</h3>
                    </div>
                    <ul className="space-y-2">
                      {selectedJob.responsibilities.map((item, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-gray-600 dark:text-gray-300">
                          <ChevronRight className="text-green-500 flex-shrink-0 mt-0.5" size={15} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* ── Requirements ── */}
                {selectedJob.requirements?.length > 0 && (
                  <section>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center">
                        <Target size={14} className="text-blue-600 dark:text-blue-400" />
                      </div>
                      <h3 className="font-bold text-gray-900 dark:text-white">Requirements</h3>
                    </div>
                    <ul className="space-y-2">
                      {selectedJob.requirements.map((item, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-gray-600 dark:text-gray-300">
                          <ChevronRight className="text-blue-500 flex-shrink-0 mt-0.5" size={15} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* ── Qualifications ── */}
                {selectedJob.qualifications?.length > 0 && (
                  <section>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-7 h-7 rounded-lg bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center">
                        <Award size={14} className="text-purple-600 dark:text-purple-400" />
                      </div>
                      <h3 className="font-bold text-gray-900 dark:text-white">Qualifications</h3>
                    </div>
                    <ul className="space-y-2">
                      {selectedJob.qualifications.map((item, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-gray-600 dark:text-gray-300">
                          <ChevronRight className="text-purple-500 flex-shrink-0 mt-0.5" size={15} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* ── Skills Required ── */}
                {selectedJob.skills?.length > 0 && (
                  <section>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-7 h-7 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                        <Zap size={14} className="text-indigo-600 dark:text-indigo-400" />
                      </div>
                      <h3 className="font-bold text-gray-900 dark:text-white">Skills Required</h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedJob.skills.map((skill, i) => (
                        <span key={i} className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-xs font-medium border border-indigo-100 dark:border-indigo-800">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </section>
                )}

                {/* ── Education & Eligibility ── */}
                {((selectedJob.educationLevel && selectedJob.educationLevel.length > 0) ||
                  (selectedJob.targetCourses && selectedJob.targetCourses.length > 0) ||
                  selectedJob.eligibilityCriteria) && (
                  <section>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-7 h-7 rounded-lg bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center">
                        <GraduationCap size={14} className="text-amber-600 dark:text-amber-400" />
                      </div>
                      <h3 className="font-bold text-gray-900 dark:text-white">Education & Eligibility</h3>
                    </div>
                    <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 rounded-xl p-4 space-y-3">
                      {selectedJob.educationLevel && selectedJob.educationLevel.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wide mb-1.5">Education Level</p>
                          <div className="flex flex-wrap gap-1.5">
                            {selectedJob.educationLevel.map((edu, i) => (
                              <span key={i} className="px-2.5 py-1 bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 rounded-lg text-xs font-medium">
                                {edu}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {selectedJob.targetCourses && selectedJob.targetCourses.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wide mb-1.5">Target Courses</p>
                          <div className="flex flex-wrap gap-1.5">
                            {selectedJob.targetCourses.map((course, i) => (
                              <span key={i} className="px-2.5 py-1 bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 rounded-lg text-xs font-medium">
                                {course}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {selectedJob.eligibilityCriteria && (
                        <div>
                          <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wide mb-1">Eligibility Criteria</p>
                          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{selectedJob.eligibilityCriteria}</p>
                        </div>
                      )}
                    </div>
                  </section>
                )}
                {/* ── Work Details ── */}
                {(selectedJob.workingDays || selectedJob.workingHours || selectedJob.duration || selectedJob.startDate || selectedJob.ppoOffer) && (
                  <section>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-7 h-7 rounded-lg bg-cyan-100 dark:bg-cyan-900/40 flex items-center justify-center">
                        <MonitorPlay size={14} className="text-cyan-600 dark:text-cyan-400" />
                      </div>
                      <h3 className="font-bold text-gray-900 dark:text-white">Work Details</h3>
                    </div>
                    {/* PPO Offer — shown prominently as full-width banner */}
                    {selectedJob.ppoOffer && (
                      <div className="mb-3 flex items-start gap-3 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/30 dark:to-purple-900/30 border border-indigo-200 dark:border-indigo-700 rounded-xl p-3">
                        <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/60 flex items-center justify-center text-base">🏆</div>
                        <div>
                          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide mb-0.5">Full-time Offer (PPO)</p>
                          <p className="text-sm font-bold text-gray-900 dark:text-white">{selectedJob.ppoOffer}</p>
                        </div>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-3">
                      {selectedJob.workingDays && (
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Working Days</p>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">{selectedJob.workingDays}</p>
                        </div>
                      )}
                      {selectedJob.workingHours && (
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Working Hours</p>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">{selectedJob.workingHours}</p>
                        </div>
                      )}
                      {selectedJob.duration && (
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Duration</p>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">{selectedJob.duration}</p>
                        </div>
                      )}
                      {selectedJob.startDate && (
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Start Date</p>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">
                            {new Date(selectedJob.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </p>
                        </div>
                      )}
                    </div>
                  </section>
                )}

                {/* ── Benefits & Perks ── */}
                {((selectedJob.benefits?.length > 0) || (selectedJob.perks?.length > 0)) && (
                  <section>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-7 h-7 rounded-lg bg-green-100 dark:bg-green-900/40 flex items-center justify-center">
                        <Coffee size={14} className="text-green-600 dark:text-green-400" />
                      </div>
                      <h3 className="font-bold text-gray-900 dark:text-white">Benefits & Perks</h3>
                    </div>
                    {selectedJob.benefits?.length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Benefits</p>
                        <div className="flex flex-wrap gap-2">
                          {selectedJob.benefits.map((benefit, i) => (
                            <span key={i} className="px-3 py-1 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full text-xs font-medium border border-green-100 dark:border-green-800">
                              ✓ {benefit}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {selectedJob.perks?.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Perks</p>
                        <div className="flex flex-wrap gap-2">
                          {selectedJob.perks.map((perk, i) => (
                            <span key={i} className="px-3 py-1 bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 rounded-full text-xs font-medium border border-teal-100 dark:border-teal-800">
                              🎁 {perk}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </section>
                )}

                {/* ── Application Process ── */}
                {selectedJob.applicationProcess && (
                  <section>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-7 h-7 rounded-lg bg-violet-100 dark:bg-violet-900/40 flex items-center justify-center">
                        <BookOpen size={14} className="text-violet-600 dark:text-violet-400" />
                      </div>
                      <h3 className="font-bold text-gray-900 dark:text-white">Application Process</h3>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed bg-violet-50 dark:bg-violet-900/10 border border-violet-100 dark:border-violet-900/30 rounded-xl p-4">
                      {selectedJob.applicationProcess}
                    </p>
                  </section>
                )}

                {/* ── Custom Fields / Additional Information ── */}
                {selectedJob.customFields && selectedJob.customFields.length > 0 && (
                  <section>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-7 h-7 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                        <LayoutList size={14} className="text-indigo-600 dark:text-indigo-400" />
                      </div>
                      <h3 className="font-bold text-gray-900 dark:text-white">Additional Information</h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selectedJob.customFields.map((field, i) => (
                        <div key={i} className="flex flex-col p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl border border-indigo-100 dark:border-indigo-800">
                          <span className="text-xs font-semibold text-indigo-500 dark:text-indigo-400 uppercase tracking-wide mb-1">{field.label}</span>
                          <span className="text-sm font-medium text-gray-800 dark:text-white">{field.value}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* ── Contact Information ── */}
                {(selectedJob.contactEmail || selectedJob.contactPhone) && (
                  <section>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-7 h-7 rounded-lg bg-orange-100 dark:bg-orange-900/40 flex items-center justify-center">
                        <Mail size={14} className="text-orange-600 dark:text-orange-400" />
                      </div>
                      <h3 className="font-bold text-gray-900 dark:text-white">Contact Information</h3>
                    </div>
                    <div className="bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/30 rounded-xl p-4 space-y-2">
                      {selectedJob.contactEmail && (
                        <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                          <Mail size={14} className="text-orange-500 flex-shrink-0" />
                          <a href={`mailto:${selectedJob.contactEmail}`} className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors">
                            {selectedJob.contactEmail}
                          </a>
                        </div>
                      )}
                      {selectedJob.contactPhone && (
                        <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                          <Phone size={14} className="text-orange-500 flex-shrink-0" />
                          <a href={`tel:${selectedJob.contactPhone}`} className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors">
                            {selectedJob.contactPhone}
                          </a>
                        </div>
                      )}
                    </div>
                  </section>
                )}

                {/* ── External Apply Note ── */}
                {selectedJob.applyLink && (
                  <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-xl flex items-center gap-3">
                    <ExternalLink className="text-indigo-600 dark:text-indigo-400 flex-shrink-0" size={18} />
                    <p className="text-sm text-indigo-700 dark:text-indigo-300">
                      This job is hosted on <strong>{selectedJob.company}</strong>'s career page. Clicking "Apply Now" will open it in a new tab.
                    </p>
                  </div>
                )}

                {/* Bottom spacer */}
                <div className="h-2" />
              </div>

              {/* ── Footer ── */}
              <div className="flex items-center justify-between px-6 py-4 border-t dark:border-gray-800 bg-gray-50 dark:bg-gray-900/80 flex-shrink-0">
                <div className="text-xs text-gray-400 dark:text-gray-500">
                  Posted {selectedJob.publishedAt ? new Date(selectedJob.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recently'}
                </div>
                {isApplied(selectedJob.id) ? (
                  <span className="px-5 py-2.5 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 rounded-xl flex items-center gap-2 text-sm font-semibold">
                    <CheckCircle size={16} />
                    Applied
                  </span>
                ) : isJobClosed(selectedJob) ? (
                  <span className="px-5 py-2.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-xl flex items-center gap-2 text-sm font-semibold cursor-not-allowed">
                    <X size={16} />
                    Applications Closed
                  </span>
                ) : (
                  <button
                    onClick={() => { setShowJobModal(false); handleApplyClick(selectedJob); }}
                    className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 active:scale-95 transition-all flex items-center gap-2 text-sm font-semibold shadow-lg shadow-indigo-500/25"
                  >
                    Apply Now
                    <ExternalLink size={15} />
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── 2-Step Apply Modal ── */}
      <AnimatePresence>
        {showApplyModal && applyingJob && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={handleApplyLater}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="relative bg-gradient-to-br from-indigo-600 to-indigo-700 p-6 text-white">
                <button
                  onClick={handleApplyLater}
                  className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-white/20 transition-colors"
                >
                  <X size={18} />
                </button>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                    <Building2 size={20} />
                  </div>
                  <div>
                    <p className="text-indigo-200 text-xs font-medium uppercase tracking-wide">
                      {applyStep === 'redirect' ? 'Apply via Company Portal' : 'Confirm Application'}
                    </p>
                    <h3 className="font-bold text-lg leading-tight">{applyingJob.title}</h3>
                    <p className="text-indigo-200 text-sm">{applyingJob.company}</p>
                  </div>
                </div>
              </div>

              {/* Step content */}
              <AnimatePresence mode="wait">
                {applyStep === 'redirect' && (
                  <motion.div
                    key="redirect"
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    className="p-6"
                  >
                    <p className="text-gray-600 dark:text-gray-300 text-sm mb-5 leading-relaxed">
                      This job is directly hosted on <strong className="text-gray-900 dark:text-white">{applyingJob.company}</strong>'s career page. Click below to visit their portal and submit your application there.
                    </p>

                    <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 mb-5 flex items-start gap-3">
                      <AlertCircle className="text-amber-500 flex-shrink-0 mt-0.5" size={16} />
                      <p className="text-xs text-amber-700 dark:text-amber-300 leading-relaxed">
                        After applying on their website, come back here and confirm — this will add it to your <strong>My Applications</strong> tracker.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <button
                        onClick={() => handleGoToCompanyPage(applyingJob)}
                        className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold transition-colors flex items-center justify-center gap-2 shadow-sm"
                      >
                        <ExternalLink size={18} />
                        Go to {applyingJob.company}'s Career Page
                      </button>
                      <button
                        onClick={handleApplyLater}
                        className="w-full py-3 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-sm transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </motion.div>
                )}

                {applyStep === 'confirm' && (
                  <motion.div
                    key="confirm"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 16 }}
                    className="p-6"
                  >
                    <div className="text-center mb-6">
                      <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="text-green-500" size={32} />
                      </div>
                      <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                        Did you apply on {applyingJob.company}'s page?
                      </h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                        Confirm only after you've submitted your application on their website. This will track it in "My Applications".
                      </p>
                    </div>

                    <div className="space-y-3">
                      <button
                        onClick={handleConfirmApplied}
                        disabled={isTracking}
                        className="w-full py-3.5 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white rounded-xl font-semibold transition-colors flex items-center justify-center gap-2 shadow-sm"
                      >
                        {isTracking ? (
                          <>
                            <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                            Saving...
                          </>
                        ) : (
                          <>
                            <CheckCircle size={18} />
                            Yes, I've Applied!
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => {
                          const link = applyingJob.applyLink || applyingJob.companyWebsite;
                          if (link) window.open(link, '_blank', 'noopener,noreferrer');
                        }}
                        className="w-full py-2.5 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
                      >
                        <ExternalLink size={14} />
                        Go back to their page
                      </button>
                      <button
                        onClick={handleApplyLater}
                        className="w-full py-2.5 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 text-sm transition-colors"
                      >
                        Not yet — I'll apply later
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default JobsPage;

