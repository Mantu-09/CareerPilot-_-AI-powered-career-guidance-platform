import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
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
  ArrowRight,
  IndianRupee,
  Sparkles
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config/apiBaseUrl';
import { getSEOMetadata, useSEO } from '../seo';
import { AdBannerHorizontal, AdBannerAuto } from '../components/ads/AdUnit';

interface Job {
  id: string;
  title: string;
  company: string;
  companyLogo?: string;
  type: 'full-time' | 'part-time' | 'internship' | 'contract' | 'freelance';
  category: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  skills: string[];
  experience: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryType: 'monthly' | 'yearly' | 'hourly' | 'stipend';
  currency: string;
  location: string;
  locationType: 'remote' | 'onsite' | 'hybrid';
  duration?: string;
  openings: number;
  applicationDeadline?: string;
  startDate?: string;
  benefits: string[];
  perks: string[];
  industry: string;
  isFeatured: boolean;
  isUrgent: boolean;
  publishedAt: string;
}

interface JobApplication {
  id: string;
  jobId: string;
  status: string;
  createdAt: string;
  job: {
    id: string;
    title: string;
    company: string;
    type: string;
    location: string;
    status: string;
  };
}

const JOB_TYPES = [
  { value: '', label: 'All Types' },
  { value: 'full-time', label: 'Full Time' },
  { value: 'part-time', label: 'Part Time' },
  { value: 'internship', label: 'Internship' },
  { value: 'contract', label: 'Contract' },
  { value: 'freelance', label: 'Freelance' }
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
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'browse' | 'applications'>('browse');

  // Application form state
  const [applicationForm, setApplicationForm] = useState({
    applicantName: '',
    applicantEmail: '',
    applicantPhone: '',
    experience: '0-1 years',
    currentEducation: '',
    college: '',
    graduationYear: new Date().getFullYear(),
    skills: [] as string[],
    coverLetter: '',
    whyInterested: ''
  });
  const [tempSkill, setTempSkill] = useState('');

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

  const handleApplyClick = (job: Job) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/jobs' } });
      return;
    }
    
    // Check if already applied
    const alreadyApplied = myApplications.some(app => app.jobId === job.id);
    if (alreadyApplied) {
      alert('You have already applied for this position.');
      return;
    }

    setSelectedJob(job);
    setApplicationForm({
      applicantName: user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : '',
      applicantEmail: user?.email || '',
      applicantPhone: '',
      experience: '0-1 years',
      currentEducation: '',
      college: '',
      graduationYear: new Date().getFullYear(),
      skills: [],
      coverLetter: '',
      whyInterested: ''
    });
    setShowApplyModal(true);
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/v1/jobs/${selectedJob.id}/apply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(applicationForm)
      });

      const data = await response.json();
      if (data.success) {
        alert('Application submitted successfully!');
        setShowApplyModal(false);
        setShowJobModal(false);
        fetchMyApplications();
      } else {
        alert(data.message || 'Failed to submit application');
      }
    } catch (error) {
      console.error('Error submitting application:', error);
      alert('Failed to submit application');
    }
  };

  const handleWithdrawApplication = async (applicationId: string) => {
    if (!window.confirm('Are you sure you want to withdraw this application?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/v1/jobs/applications/${applicationId}/withdraw`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (data.success) {
        fetchMyApplications();
        alert('Application withdrawn');
      }
    } catch (error) {
      console.error('Error withdrawing application:', error);
    }
  };

  const addSkill = () => {
    if (tempSkill.trim() && !applicationForm.skills.includes(tempSkill.trim())) {
      setApplicationForm({
        ...applicationForm,
        skills: [...applicationForm.skills, tempSkill.trim()]
      });
      setTempSkill('');
    }
  };

  const removeSkill = (skill: string) => {
    setApplicationForm({
      ...applicationForm,
      skills: applicationForm.skills.filter(s => s !== skill)
    });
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

  const getStatusBadge = (status: string) => {
    const styles: Record<string, { bg: string; text: string }> = {
      pending: { bg: 'bg-yellow-100 dark:bg-yellow-900/40', text: 'text-yellow-800 dark:text-yellow-200' },
      reviewing: { bg: 'bg-blue-100 dark:bg-blue-900/40', text: 'text-blue-800 dark:text-blue-200' },
      shortlisted: { bg: 'bg-indigo-100 dark:bg-indigo-900/40', text: 'text-indigo-800 dark:text-indigo-200' },
      interviewed: { bg: 'bg-purple-100 dark:bg-purple-900/40', text: 'text-purple-800 dark:text-purple-200' },
      offered: { bg: 'bg-teal-100 dark:bg-teal-900/40', text: 'text-teal-800 dark:text-teal-200' },
      hired: { bg: 'bg-green-100 dark:bg-green-900/40', text: 'text-green-800 dark:text-green-200' },
      rejected: { bg: 'bg-red-100 dark:bg-red-900/40', text: 'text-red-800 dark:text-red-200' },
      withdrawn: { bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-gray-800 dark:text-gray-100' }
    };
    const style = styles[status] || { bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-gray-800 dark:text-gray-100' };
    return `${style.bg} ${style.text}`;
  };

  const isApplied = (jobId: string) => {
    return myApplications.some(app => app.jobId === jobId);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />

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

            {/* Search Bar */}
            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              onSubmit={handleSearch}
              className="flex flex-col md:flex-row gap-4"
            >
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 dark:text-gray-400" size={20} />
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

            {/* Quick Stats */}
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

      {/* ── AdSense Banner — between hero and job listings ── */}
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
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700'
                }`}
              >
                Browse Jobs
              </button>
              <button
                onClick={() => setActiveTab('applications')}
                className={`px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                  activeTab === 'applications'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700'
                }`}
              >
                My Applications
                {myApplications.length > 0 && (
                  <span className={`px-2 py-0.5 text-xs rounded-full ${
                    activeTab === 'applications' ? 'bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400' : 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400'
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
                      onClick={() => {
                        setFilterType('');
                        setFilterLocation('');
                        setFilterExperience('');
                        setSearch('');
                      }}
                      className="text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 dark:text-indigo-300"
                    >
                      Clear All
                    </button>
                  </div>

                  <div className="space-y-6">
                    {/* Job Type */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Job Type</label>
                      <select
                        value={filterType}
                        onChange={(e) => {
                          setFilterType(e.target.value);
                          setTimeout(fetchJobs, 100);
                        }}
                        className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      >
                        {JOB_TYPES.map(type => (
                          <option key={type.value} value={type.value}>{type.label}</option>
                        ))}
                      </select>
                    </div>

                    {/* Location Type */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Work Location</label>
                      <select
                        value={filterLocation}
                        onChange={(e) => {
                          setFilterLocation(e.target.value);
                          setTimeout(fetchJobs, 100);
                        }}
                        className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      >
                        {LOCATION_TYPES.map(loc => (
                          <option key={loc.value} value={loc.value}>{loc.label}</option>
                        ))}
                      </select>
                    </div>

                    {/* Experience */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Experience</label>
                      <select
                        value={filterExperience}
                        onChange={(e) => {
                          setFilterExperience(e.target.value);
                          setTimeout(fetchJobs, 100);
                        }}
                        className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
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
                          className="bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-200 dark:border-indigo-800 rounded-xl p-6 hover:shadow-lg dark:shadow-gray-900/30 transition-all cursor-pointer"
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
                            <Star className="text-yellow-500 fill-yellow-500" size={20} />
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
                            <span className="flex items-center gap-1">
                              <MapPin size={14} />
                              {job.location}
                            </span>
                            <span className="flex items-center gap-1">
                              <IndianRupee size={14} />
                              {formatSalary(job.salaryMin, job.salaryMax, job.salaryType, job.currency)}
                            </span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* All Jobs */}
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  {search || filterType || filterLocation || filterExperience 
                    ? `Search Results (${jobs.length})`
                    : 'All Opportunities'
                  }
                </h2>

                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t dark:border-gray-700-transparent"></div>
                  </div>
                ) : jobs.length === 0 ? (
                  <div className="space-y-8">
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-12 text-center">
                      <Briefcase className="mx-auto text-indigo-300 dark:text-indigo-600 dark:text-indigo-400 mb-4" size={64} />
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                        {search || filterType || filterLocation || filterExperience
                          ? 'No matching jobs found'
                          : 'New opportunities coming soon'}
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

                    {/* SEO-rich content: Job categories — prevents Google soft 404 */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8">
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                        Popular Job Categories on CareerPilot
                      </h2>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {[
                          { icon: '💻', title: 'Software Development', desc: 'Full-stack, frontend, backend, mobile development' },
                          { icon: '📊', title: 'Data Science & Analytics', desc: 'ML, AI, data engineering, business analytics' },
                          { icon: '🎨', title: 'Design & Creative', desc: 'UI/UX, graphic design, product design' },
                          { icon: '📱', title: 'Digital Marketing', desc: 'SEO, social media, content marketing, PPC' },
                          { icon: '🏗️', title: 'Engineering', desc: 'Mechanical, civil, electrical engineering' },
                          { icon: '📋', title: 'Management & Operations', desc: 'Project management, HR, operations' },
                        ].map((cat, i) => (
                          <div key={i} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                            <span className="text-2xl mb-2 block">{cat.icon}</span>
                            <h3 className="font-semibold text-gray-900 dark:text-white text-sm">{cat.title}</h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{cat.desc}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-gray-800 dark:to-gray-800 rounded-xl p-8">
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                        Career Tips for Students
                      </h2>
                      <ul className="space-y-3 text-gray-700 dark:text-gray-300">
                        <li className="flex items-start gap-2">
                          <CheckCircle className="text-green-500 mt-0.5 flex-shrink-0" size={16} />
                          <span>Build a strong portfolio showcasing your projects and skills</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="text-green-500 mt-0.5 flex-shrink-0" size={16} />
                          <span>Network with professionals through LinkedIn and industry events</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="text-green-500 mt-0.5 flex-shrink-0" size={16} />
                          <span>Start with internships to gain hands-on industry experience</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="text-green-500 mt-0.5 flex-shrink-0" size={16} />
                          <span>Keep learning — certifications and online courses boost your profile</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {jobs.map((job, jobIndex) => (
                      <React.Fragment key={job.id}>
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 hover:shadow-md transition-all"
                        >
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                          <div className="flex items-start gap-4 flex-1">
                            <div className="w-14 h-14 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center flex-shrink-0">
                              <Building2 className="text-indigo-600 dark:text-indigo-400" size={28} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-semibold text-lg text-gray-900 dark:text-white">{job.title}</h3>
                                {job.isUrgent && (
                                  <span className="px-2 py-0.5 bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 text-xs font-medium rounded-full flex items-center gap-1">
                                    <AlertCircle size={12} />
                                    Urgent
                                  </span>
                                )}
                                {isApplied(job.id) && (
                                  <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 text-xs font-medium rounded-full flex items-center gap-1">
                                    <CheckCircle size={12} />
                                    Applied
                                  </span>
                                )}
                              </div>
                              <p className="text-gray-600 dark:text-gray-400">{job.company}</p>
                              <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                                <span className="flex items-center gap-1">
                                  <MapPin size={14} />
                                  {job.location}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Clock size={14} />
                                  {job.experience}
                                </span>
                                <span className="flex items-center gap-1">
                                  <IndianRupee size={14} />
                                  {formatSalary(job.salaryMin, job.salaryMax, job.salaryType, job.currency)}
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-2 mt-3">
                                <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeBadge(job.type)}`}>
                                  {job.type.replace('-', ' ')}
                                </span>
                                <span className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full capitalize">
                                  {job.locationType}
                                </span>
                                {job.skills.slice(0, 3).map((skill, i) => (
                                  <span key={i} className="px-2 py-1 text-xs bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full">
                                    {skill}
                                  </span>
                                ))}
                                {job.skills.length > 3 && (
                                  <span className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-full">
                                    +{job.skills.length - 3} more
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex md:flex-col items-center gap-3 md:items-end">
                            <button
                              onClick={() => handleViewJob(job)}
                              className="px-4 py-2 border dark:border-gray-700 border-indigo-600 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 transition-colors"
                            >
                              View Details
                            </button>
                            {!isApplied(job.id) && (
                              <button
                                onClick={() => handleApplyClick(job)}
                                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
                              >
                                Apply Now
                                <ArrowRight size={16} />
                              </button>
                            )}
                          </div>
                        </div>
                        {job.applicationDeadline && (
                          <div className="mt-4 pt-4 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                            <Calendar size={14} />
                            <span>Apply by {new Date(job.applicationDeadline).toLocaleDateString()}</span>
                          </div>
                        )}
                      </motion.div>
                        {/* In-feed ad after every 8th job */}
                        {(jobIndex + 1) % 8 === 0 && (
                          <AdBannerAuto adSlot="1918328690" className="my-4" />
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
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">My Applications</h2>
              {myApplications.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-12 text-center">
                  <Briefcase className="mx-auto text-gray-300 dark:text-gray-600 dark:text-gray-400 mb-4" size={64} />
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No applications yet</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">Start applying to jobs to track your applications here</p>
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
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                            <Building2 className="text-indigo-600 dark:text-indigo-400" size={24} />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900 dark:text-white">{app.job.title}</h3>
                            <p className="text-gray-600 dark:text-gray-400">{app.job.company}</p>
                            <div className="flex items-center gap-3 mt-2 text-sm text-gray-500 dark:text-gray-400">
                              <span className="flex items-center gap-1">
                                <MapPin size={14} />
                                {app.job.location}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar size={14} />
                                Applied {new Date(app.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusBadge(app.status)}`}>
                            {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                          </span>
                          {app.status === 'pending' && (
                            <button
                              onClick={() => handleWithdrawApplication(app.id)}
                              className="text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 dark:text-red-300"
                            >
                              Withdraw
                            </button>
                          )}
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

      {/* Job Details Modal */}
      <AnimatePresence>
        {showJobModal && selectedJob && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowJobModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-6 border-b dark:border-gray-700">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                    <Building2 className="text-indigo-600 dark:text-indigo-400" size={28} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">{selectedJob.title}</h2>
                    <p className="text-gray-600 dark:text-gray-400">{selectedJob.company}</p>
                  </div>
                </div>
                <button onClick={() => setShowJobModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg">
                  <X size={24} />
                </button>
              </div>

              <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)] space-y-6">
                {/* Quick Info */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Location</p>
                    <p className="font-medium dark:text-white">{selectedJob.location}</p>
                    <p className="text-sm text-gray-400 capitalize">{selectedJob.locationType}</p>
                  </div>
                  <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Salary</p>
                    <p className="font-medium dark:text-white">{formatSalary(selectedJob.salaryMin, selectedJob.salaryMax, selectedJob.salaryType, selectedJob.currency)}</p>
                  </div>
                  <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Experience</p>
                    <p className="font-medium dark:text-white">{selectedJob.experience}</p>
                  </div>
                  <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Openings</p>
                    <p className="font-medium dark:text-white">{selectedJob.openings}</p>
                  </div>
                </div>

                {/* Badges */}
                <div className="flex flex-wrap gap-2">
                  <span className={`px-3 py-1 text-sm font-medium rounded-full ${getTypeBadge(selectedJob.type)}`}>
                    {selectedJob.type.replace('-', ' ')}
                  </span>
                  <span className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full">
                    {selectedJob.category}
                  </span>
                  <span className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full">
                    {selectedJob.industry}
                  </span>
                </div>

                {/* Description */}
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">About the Role</h3>
                  <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">{selectedJob.description}</p>
                </div>

                {/* Responsibilities */}
                {selectedJob.responsibilities.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Responsibilities</h3>
                    <ul className="space-y-2">
                      {selectedJob.responsibilities.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-gray-600 dark:text-gray-300">
                          <CheckCircle className="text-green-500 flex-shrink-0 mt-0.5" size={16} />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Requirements */}
                {selectedJob.requirements.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Requirements</h3>
                    <ul className="space-y-2">
                      {selectedJob.requirements.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-gray-600 dark:text-gray-300">
                          <CheckCircle className="text-indigo-500 flex-shrink-0 mt-0.5" size={16} />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Skills */}
                {selectedJob.skills.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Skills Required</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedJob.skills.map((skill, i) => (
                        <span key={i} className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-sm">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Benefits */}
                {selectedJob.benefits.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Benefits</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedJob.benefits.map((benefit, i) => (
                        <span key={i} className="px-3 py-1 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full text-sm">
                          {benefit}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Deadline */}
                {selectedJob.applicationDeadline && (
                  <div className="p-4 bg-yellow-50 dark:bg-yellow-900/30 border dark:border-gray-700 border-yellow-200 dark:border-yellow-800 rounded-lg flex items-center gap-3">
                    <Calendar className="text-yellow-600 dark:text-yellow-400" size={24} />
                    <div>
                      <p className="font-medium text-yellow-800 dark:text-yellow-200">Application Deadline</p>
                      <p className="text-yellow-700 dark:text-yellow-300">{new Date(selectedJob.applicationDeadline).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between p-6 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Posted {selectedJob.publishedAt ? new Date(selectedJob.publishedAt).toLocaleDateString() : 'Recently'}
                </div>
                {!isApplied(selectedJob.id) ? (
                  <button
                    onClick={() => {
                      setShowJobModal(false);
                      handleApplyClick(selectedJob);
                    }}
                    className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
                  >
                    Apply Now
                    <ArrowRight size={18} />
                  </button>
                ) : (
                  <span className="px-6 py-3 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 rounded-lg flex items-center gap-2">
                    <CheckCircle size={18} />
                    Already Applied
                  </span>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Apply Modal */}
      <AnimatePresence>
        {showApplyModal && selectedJob && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowApplyModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-6 border-b dark:border-gray-700">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Apply for {selectedJob.title}</h2>
                  <p className="text-gray-600 dark:text-gray-400">{selectedJob.company}</p>
                </div>
                <button onClick={() => setShowApplyModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmitApplication} className="p-6 overflow-y-auto max-h-[calc(90vh-200px)] space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={applicationForm.applicantName}
                      onChange={(e) => setApplicationForm({ ...applicationForm, applicantName: e.target.value })}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email *</label>
                    <input
                      type="email"
                      required
                      value={applicationForm.applicantEmail}
                      onChange={(e) => setApplicationForm({ ...applicationForm, applicantEmail: e.target.value })}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone Number</label>
                    <input
                      type="tel"
                      value={applicationForm.applicantPhone}
                      onChange={(e) => setApplicationForm({ ...applicationForm, applicantPhone: e.target.value })}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      placeholder="+91 XXXXXXXXXX"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Experience *</label>
                    <select
                      required
                      value={applicationForm.experience}
                      onChange={(e) => setApplicationForm({ ...applicationForm, experience: e.target.value })}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    >
                      {EXPERIENCE_LEVELS.slice(1).map(exp => (
                        <option key={exp.value} value={exp.value}>{exp.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Current Education</label>
                    <input
                      type="text"
                      value={applicationForm.currentEducation}
                      onChange={(e) => setApplicationForm({ ...applicationForm, currentEducation: e.target.value })}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      placeholder="e.g., B.Tech in Computer Science"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">College/University</label>
                    <input
                      type="text"
                      value={applicationForm.college}
                      onChange={(e) => setApplicationForm({ ...applicationForm, college: e.target.value })}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Skills</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={tempSkill}
                      onChange={(e) => setTempSkill(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                      className="flex-1 px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      placeholder="Add a skill and press Enter"
                    />
                    <button
                      type="button"
                      onClick={addSkill}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                    >
                      Add
                    </button>
                  </div>
                  {applicationForm.skills.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {applicationForm.skills.map((skill, i) => (
                        <span key={i} className="flex items-center gap-1 px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-sm">
                          {skill}
                          <button type="button" onClick={() => removeSkill(skill)} className="hover:text-red-500">
                            <X size={14} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Why are you interested in this role?</label>
                  <textarea
                    value={applicationForm.whyInterested}
                    onChange={(e) => setApplicationForm({ ...applicationForm, whyInterested: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="Tell us why you're a great fit for this role..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cover Letter (Optional)</label>
                  <textarea
                    value={applicationForm.coverLetter}
                    onChange={(e) => setApplicationForm({ ...applicationForm, coverLetter: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="Write a brief cover letter..."
                  />
                </div>
              </form>

              <div className="flex items-center justify-end gap-3 p-6 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
                <button
                  type="button"
                  onClick={() => setShowApplyModal(false)}
                  className="px-6 py-2 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitApplication}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2"
                >
                  Submit Application
                  <ArrowRight size={18} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
};

export default JobsPage;
