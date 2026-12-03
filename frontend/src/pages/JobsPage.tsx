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
import {
  getJobDescriptionDisplay,
  getSafeCompanyDisplay,
  getSafeJobApplyUrl,
} from '../utils/jobDisplayHelpers';
import { getSEOMetadata, useSEO } from '../seo';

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
  viewCount: number;
  applicationCount: number;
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

/**
 * SHOW_JOB_DESCRIPTIONS (Phase 22)
 * When false, job descriptions copied from external employer job postings are
 * suppressed across all public user-facing surfaces (detail modals, drawers, share text,
 * meta tags, schema). This prevents indexing copied employer job description text while
 * preserving structured metadata (title, company, location, type, experience, salary,
 * deadline, skills) and direct official employer application links.
 */
const SHOW_JOB_DESCRIPTIONS = true;

/**
 * Sanitizes and filters skill items for public display in job modals and drawers.
 * Retains only concise skill tags:
 * - At most 30 characters after trimming
 * - Does not contain "@", "http", "www.", or "•"
 * - Capped at a maximum of 8 chips
 * Discards sentence-length copied requirements, URLs, email addresses, and bullet lists.
 */
function getSanitizedSkillChips(skills?: string[] | null): string[] {
  if (!skills || !Array.isArray(skills)) return [];
  const filtered = skills
    .map(s => (typeof s === 'string' ? s.trim() : ''))
    .filter(s => {
      if (!s || s.length > 30) return false;
      const lower = s.toLowerCase();
      if (s.includes('@') || lower.includes('http') || lower.includes('www.') || s.includes('•')) {
        return false;
      }
      return true;
    });
  return filtered.slice(0, 8);
}

function JobDescriptionSection({ job, compact = false }: { job: Job; compact?: boolean }) {
  if (!SHOW_JOB_DESCRIPTIONS || !job.description) return null;
  const descDisplay = getJobDescriptionDisplay(
    job.description,
    job.company,
    job.applyLink,
    job.companyWebsite
  );
  if (!descDisplay) return null;

  return (
    <section>
      {compact ? (
        <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2 flex items-center gap-1">
          <Info size={11} />About the Role
        </p>
      ) : (
        <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-2 flex items-center gap-2">
          <Info size={12} />About the Role
        </h3>
      )}
      <div
        className={`text-sm text-gray-600 dark:text-gray-300 leading-relaxed bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 ${
          compact ? 'p-3 space-y-2' : 'p-4 space-y-2.5'
        }`}
      >
        <p>{descDisplay.text}</p>
        {descDisplay.showSourceNotice && (
          <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
            {descDisplay.sourceUrl ? (
              <a
                href={descDisplay.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline inline-flex items-center gap-1"
              >
                Read the full description at the source ({descDisplay.sourceName}) <ExternalLink size={11} />
              </a>
            ) : (
              <span>Read the full description at the source: {descDisplay.sourceName}</span>
            )}
          </p>
        )}
      </div>
    </section>
  );
}

const JobsPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, token } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [featuredJobs, setFeaturedJobs] = useState<Job[]>([]);
  const [myApplications, setMyApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasFetched, setHasFetched] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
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
    setApiError(null);
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (filterType) params.append('type', filterType);
      if (filterLocation) params.append('locationType', filterLocation);
      if (filterExperience) params.append('experience', filterExperience);
      params.append('limit', '1000');
      params.append('page', '1');

      const authToken = token || (typeof window !== 'undefined' ? window.localStorage.getItem('token') : null);
      const fetchOpts: RequestInit = {
        ...(typeof AbortSignal !== 'undefined' && typeof (AbortSignal as any).timeout === 'function'
          ? { signal: (AbortSignal as any).timeout(10000) }
          : {}),
        ...(authToken ? { headers: { Authorization: `Bearer ${authToken}` } } : {}),
      };
      const response = await fetch(`${API_BASE_URL}/api/v1/jobs/public?${params}`, fetchOpts);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      if (data.success && Array.isArray(data?.data?.jobs)) {
        setJobs(data.data.jobs);
      } else {
        throw new Error(data?.message || 'Invalid jobs response');
      }
    } catch (_error) {
      setJobs([]);
      setApiError('Live job and internship listings are temporarily unavailable.');
    } finally {
      setLoading(false);
      setHasFetched(true);
    }
  }, [search, filterType, filterLocation, filterExperience, isAuthenticated, token]);

  const fetchFeaturedJobs = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/jobs/featured`);
      const data = await response.json();
      if (data.success) {
        setFeaturedJobs(data.data);
      }
    } catch (_error) {
      setFeaturedJobs([]);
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
    } catch (_error) {
      setMyApplications([]);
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
      const authToken = token || (typeof window !== 'undefined' ? window.localStorage.getItem('token') : null);
      fetch(
        API_BASE_URL + '/api/v1/jobs/public/' + jobId,
        authToken ? { headers: { Authorization: `Bearer ${authToken}` } } : undefined
      )
        .then(r => r.json())
        .then(data => {
          if (data.success) {
            setSelectedJob(data.data);
            setShowJobModal(true);
          }
        })
        .catch(() => {});
    }
  }, [location.search, token]);

  const handleViewJob = async (job: Job) => {
    try {
      const authToken = token || (typeof window !== 'undefined' ? window.localStorage.getItem('token') : null);
      const response = await fetch(
        `${API_BASE_URL}/api/v1/jobs/public/${job.id}`,
        authToken ? { headers: { Authorization: `Bearer ${authToken}` } } : undefined
      );
      const data = await response.json();
      if (data.success) {
        setSelectedJob(data.data);
        setShowJobModal(true);
      }
    } catch (_error) {
      // Shared modal details unavailable while job service is offline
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

  // Step 2: Open company career page + advance to confirm step (only if verified non-homepage URL exists)
  const handleGoToCompanyPage = (job: Job) => {
    const link = getSafeJobApplyUrl(job.applyLink, job.companyWebsite);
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
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Find Your Dream Career
            </h1>
            <p className="text-xl text-indigo-200 mb-8">
              Discover internships and job opportunities from top companies
            </p>

            <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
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
            </form>

            <div className="flex flex-wrap justify-center gap-8 mt-8">
              <div className="flex items-center gap-2">
                <Briefcase className="text-indigo-300" />
                <span data-dynamic-region="true" className="text-lg">{hasFetched ? (apiError ? 'Live Job Feed' : `${jobs.length}+ Active Jobs`) : <span className="inline-block w-20 h-5 bg-indigo-400/40 rounded animate-pulse" aria-hidden="true" />}</span>
              </div>
              <div className="flex items-center gap-2">
                <Building2 className="text-indigo-300" />
                <span className="text-lg">Top Companies</span>
              </div>
              <div className="flex items-center gap-2">
                <GraduationCap className="text-indigo-300" />
                <span className="text-lg">Internships Available</span>
              </div>
            </div>
          </div>
        </div>
      </section>

        {/* Informational Intro Block (150-250 words) */}
        <div className="container mx-auto px-4 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 md:p-8 shadow-sm text-left">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">About CareerPilot Jobs &amp; Internships Hub</h2>
            <div className="space-y-3 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              <p>
                CareerPilot's Jobs and Internships portal helps Indian students, fresh college graduates, and early-career jobseekers find curated entry-level roles, summer internships, and graduate trainee openings. We aggregate career listings across Software Engineering, Data Science, Marketing, Finance, and Core Engineering fields.
              </p>
              <p>
                <strong>Free Job Exploration vs Candidate Profile:</strong> Searching and viewing job descriptions, salary brackets, required skills, and company eligibility requirements is free to browse with no paywall. To submit direct applications, save shortlisted jobs, or track ongoing application statuses, users can sign in with a free CareerPilot student account.
              </p>
              <p>
                <strong>How to Apply:</strong> Browse active roles by role title, job location (onsite, hybrid, or remote), experience level, or target graduation year. Each job card provides a direct application link to the employer's official recruitment portal or our integrated one-click application system.
              </p>
              <p>
                <strong>About These Listings:</strong> Listings are collected from publicly available employer career pages. We link to each employer's own application page. Details can change or close without notice, so always confirm on the employer's official site before applying. CareerPilot never charges candidates any fee.
              </p>
              <p>
                <strong>Guidelines for Freshers:</strong> Ensure your resume highlights real academic coursework projects, GitHub or portfolio repositories, and tangible skills rather than generic objective statements. Always verify company communications originate from official corporate email domains, and report any suspicious recruitment activity immediately to our support desk.
              </p>
              <p>
                <strong>Evaluating Job Posts and Employer Authenticity:</strong> When reviewing job postings, carefully examine the job responsibilities, required technical skills, and compensation structure. Legitimate employers never charge upfront fees for interviews, training material, background checks, or laptop deposits. Always verify that communications originate from an official company email address rather than generic public mailboxes. Cross-reference company profiles on official websites and corporate registries before sharing sensitive documents. If a listing guarantees unrealistic compensation without relevant evaluation or requests immediate payment for application processing, treat it as a red flag and report it immediately.
              </p>
            </div>
          </div>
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

              {/* Jobs List (Main Content Column) */}
              <div className="lg:col-span-3 space-y-6">
                {/* Featured Jobs (Dynamic Region) */}
                <div data-dynamic-region="true">
                  {featuredJobs.length > 0 && !filterType && !filterLocation && !filterExperience && !search && (
                  <div className="mb-8">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <Sparkles className="text-yellow-500" size={24} />
                      Featured Opportunities
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {featuredJobs.slice(0, 4).map(job => (
                        <div key={job.id} className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 border-2 border-indigo-200 dark:border-indigo-800 rounded-xl p-6 hover:shadow-lg transition-all cursor-pointer" onClick={() => handleViewJob(job)}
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
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                </div>

                {/* All Jobs Header + View Toggle */}
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <span data-dynamic-region="true">
                      {hasFetched ? (
                        apiError
                          ? 'Live Listings Temporarily Unavailable'
                          : search || filterType || filterLocation || filterExperience
                          ? <><span className="text-indigo-500">{jobs.length}</span> Results</>
                          : <><span className="text-indigo-500">{jobs.length}</span> Opportunities</>
                      ) : (
                        <span className="inline-block w-28 h-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" aria-hidden="true" />
                      )}
                    </span>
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

                {/* Jobs Dynamic Region */}
                <div data-dynamic-region="true">
                  {!hasFetched || loading ? (
                  <div className="min-h-[500px] space-y-3" aria-hidden="true">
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
                ) : apiError ? (
                  <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl p-10 text-center space-y-4">
                    <AlertCircle className="mx-auto text-amber-500" size={48} />
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                      Live Job Listings Temporarily Unavailable
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300 max-w-md mx-auto">
                      {apiError} Please check back shortly or explore our preparation guides and career roadmaps in the meantime.
                    </p>
                    <div className="flex flex-wrap justify-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={fetchJobs}
                        className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors"
                      >
                        Try Again
                      </button>
                      <a
                        href="/career-roadmaps"
                        className="px-5 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        Explore Career Roadmaps
                      </a>
                    </div>
                  </div>
                ) : jobs.length === 0 ? (
                  <div className="space-y-8">
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-12 text-center">
                      <Briefcase className="mx-auto text-indigo-300 dark:text-indigo-600 mb-4" size={64} />
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                        {search || filterType || filterLocation || filterExperience ? 'No matching jobs found' : 'Live Job Feed Unavailable'}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 mb-4 max-w-md mx-auto">
                        {search || filterType || filterLocation || filterExperience
                          ? 'Try adjusting your search criteria or removing filters to see more opportunities.'
                          : 'Active employer job listings are currently unavailable. Explore career roadmaps, fresher resume guides, and internship advice above while the live feed reconnects.'}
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
                        <div className={`group bg-white dark:bg-gray-800 rounded-xl border border-transparent hover:border-indigo-200 dark:hover:border-indigo-800 shadow-sm hover:shadow-md transition-all cursor-pointer ${isApplied(job.id) ? 'border-l-4 border-l-green-500' : job.isUrgent ? 'border-l-4 border-l-red-500' : job.isFeatured ? 'border-l-4 border-l-yellow-400' : ''}`} onClick={() => handleViewJob(job)}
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
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{getSafeCompanyDisplay(job.company).label}</p>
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
                                    ) : getSafeJobApplyUrl(job.applyLink, job.companyWebsite) ? (
                                      <button
                                        onClick={() => handleApplyClick(job)}
                                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1"
                                      >
                                        Apply <ExternalLink size={11} />
                                      </button>
                                    ) : null}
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
                        </div>
                      </React.Fragment>
                    ))}
                  </div>
                ) : (
                  /* ── GRID VIEW ── */
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {jobs.map((job, jobIndex) => (
                      <React.Fragment key={job.id}>
                        <div className={`group bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700/50 hover:border-indigo-200 dark:hover:border-indigo-800 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col ${isApplied(job.id) ? 'ring-1 ring-green-400' : ''}`} onClick={() => handleViewJob(job)}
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
                                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">{getSafeCompanyDisplay(job.company).label}</p>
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
                              ) : getSafeJobApplyUrl(job.applyLink, job.companyWebsite) ? (
                                <button
                                  onClick={() => handleApplyClick(job)}
                                  className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1"
                                >
                                  Apply <ExternalLink size={10} />
                                </button>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      </React.Fragment>
                    ))}
                  </div>
                )}
                </div>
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
                    <div key={app.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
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
                    </div>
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
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 pb-16 sm:p-4" onClick={() => setShowJobModal(false)}
          >
            <div className="bg-white dark:bg-gray-900 rounded-t-2xl sm:rounded-2xl w-full max-w-5xl max-h-[95vh] sm:max-h-[92vh] overflow-hidden flex flex-col shadow-2xl" onClick={e => e.stopPropagation()}
            >
              {/* ── Top action bar ── */}
              <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex-shrink-0">
                <div className="flex items-center gap-2">
                  {selectedJob.isFeatured && (
                    <span className="px-2.5 py-0.5 bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300 text-xs font-bold rounded-full flex items-center gap-1">
                      <Star size={10} className="fill-yellow-500 text-yellow-500" />Featured
                    </span>
                  )}
                  {selectedJob.isUrgent && (
                    <span className="px-2.5 py-0.5 bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 text-xs font-bold rounded-full flex items-center gap-1 animate-pulse">
                      <Zap size={10} />Urgent Hiring
                    </span>
                  )}
                  {isApplied(selectedJob.id) && (
                    <span className="px-2.5 py-0.5 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 text-xs font-bold rounded-full flex items-center gap-1">
                      <CheckCircle size={10} />Applied
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => handleShareJob(e, selectedJob)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${copiedJobId === selectedJob.id ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 hover:text-indigo-600'}`}
                  >
                    {copiedJobId === selectedJob.id ? <><CheckCircle size={13} />Copied!</> : <><Share2 size={13} />Share</>}
                  </button>
                  <button
                    onClick={() => setShowJobModal(false)}
                    className="p-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* MOBILE: flex-col — scroll area + sticky apply button */}
              <div className="sm:hidden flex-1 flex flex-col min-h-0">
                {/* All scrollable content */}
                <div className="flex-1 overflow-y-auto min-h-0">
                  {/* Compact gradient header */}
                  <div className="bg-gradient-to-br from-indigo-600 to-purple-700 px-5 pt-5 pb-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-11 h-11 rounded-xl bg-white/20 ring-2 ring-white/30 flex items-center justify-center flex-shrink-0">
                        <Building2 className="text-white" size={22} />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-base font-bold text-white leading-tight">{selectedJob.title}</h2>
                        <p className="text-indigo-200 text-xs flex items-center gap-1 mt-0.5"><Building2 size={10} />{getSafeCompanyDisplay(selectedJob.company).label}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      <span className={`px-2 py-0.5 text-xs font-semibold rounded-full bg-white/10 text-white border border-white/20`}>
                        {selectedJob.type.replace(/-/g, ' ')}
                      </span>
                      {selectedJob.category && <span className="px-2 py-0.5 text-xs rounded-full bg-white/10 text-indigo-100 border border-white/20">{selectedJob.category}</span>}
                    </div>
                    {/* Stats 2x2 */}
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      {[
                        { icon: <MapPin size={11} />, label: 'Location', value: selectedJob.location || '—', sub: selectedJob.locationType },
                        { icon: <IndianRupee size={11} />, label: 'Salary', value: formatSalary(selectedJob.salaryMin, selectedJob.salaryMax, selectedJob.salaryType, selectedJob.currency), sub: (!selectedJob.salaryMin && !selectedJob.salaryMax) ? 'Not disclosed' : undefined },
                        { icon: <Clock size={11} />, label: 'Experience', value: selectedJob.experience },
                        { icon: <Users size={11} />, label: 'Openings', value: (selectedJob.openings && selectedJob.openings > 0) ? String(selectedJob.openings) : 'Not specified' },
                      ].map((s, i) => (
                        <div key={i} className="bg-white/10 rounded-lg p-2 backdrop-blur-sm">
                          <div className="flex items-center gap-1 text-indigo-200 mb-0.5">{s.icon}<span className="text-xs">{s.label}</span></div>
                          <p className="text-white font-semibold text-xs leading-snug">{s.value}</p>
                          {s.sub && <p className="text-indigo-300 text-xs capitalize">{s.sub}</p>}
                        </div>
                      ))}
                    </div>
                    {/* Deadline */}
                    {selectedJob.applicationDeadline === 'rolling' ? (
                      <div className="flex items-center gap-2 bg-blue-500/20 border border-blue-300/30 rounded-lg px-3 py-2 mb-2">
                        <Timer size={12} className="text-blue-200 flex-shrink-0" />
                        <div><p className="text-xs font-bold text-blue-100">Rolling Basis</p><p className="text-xs text-blue-200">No fixed deadline — apply ASAP</p></div>
                      </div>
                    ) : !selectedJob.applicationDeadline ? (
                      <div className="flex items-center gap-2 bg-white/10 border border-white/20 rounded-lg px-3 py-2 mb-2">
                        <Timer size={12} className="text-indigo-200 flex-shrink-0" />
                        <div><p className="text-xs font-bold text-white">Deadline Not Specified</p><p className="text-xs text-indigo-200">Apply early to be safe</p></div>
                      </div>
                    ) : (() => {
                      const dl = getDeadlineInfo(selectedJob.applicationDeadline);
                      if (!dl) return null;
                      const cls = { closed: 'bg-red-500/20 border-red-300/30 text-red-100', critical: 'bg-red-500/20 border-red-300/30 text-red-100 animate-pulse', warning: 'bg-amber-500/20 border-amber-300/30 text-amber-100', ok: 'bg-green-500/20 border-green-300/30 text-green-100' }[dl.urgency];
                      return (
                        <div className={`flex items-center gap-2 border rounded-lg px-3 py-2 mb-2 ${cls}`}>
                          <Timer size={12} className="flex-shrink-0" />
                          <div><p className="text-xs font-bold">{dl.label}</p><p className="text-xs opacity-80">{new Date(selectedJob.applicationDeadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p></div>
                        </div>
                      );
                    })()}
                    {/* Skills */}
                    {(() => {
                      const validSkills = getSanitizedSkillChips(selectedJob.skills);
                      if (validSkills.length === 0) return null;
                      return (
                        <div className="flex flex-wrap gap-1.5">
                          {validSkills.map((skill, i) => (
                            <span key={i} className="px-2 py-0.5 bg-white/10 text-white text-xs rounded-md border border-white/20">{skill}</span>
                          ))}
                        </div>
                      );
                    })()}
                    {/* Contact */}
                    {isAuthenticated ? (
                      (selectedJob.contactEmail || selectedJob.contactPhone) && (
                        <div className="mt-2 space-y-1">
                          {selectedJob.contactEmail && <a href={`mailto:${selectedJob.contactEmail}`} className="flex items-center gap-2 text-xs text-indigo-100 hover:text-white"><Mail size={11} /><span className="truncate">{selectedJob.contactEmail}</span></a>}
                          {selectedJob.contactPhone && <a href={`tel:${selectedJob.contactPhone}`} className="flex items-center gap-2 text-xs text-indigo-100 hover:text-white"><Phone size={11} />{selectedJob.contactPhone}</a>}
                        </div>
                      )
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setShowJobModal(false);
                          navigate('/login', { state: { from: location.pathname } });
                        }}
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-indigo-100 hover:text-white bg-white/10 hover:bg-white/20 px-2.5 py-1.5 rounded-lg border border-white/20 transition-colors"
                      >
                        <Mail size={11} />
                        Log in to view contact details
                      </button>
                    )}
                  </div>

                  {/* Job details content (mobile) */}
                  <div className="p-4 space-y-4 bg-gray-50 dark:bg-gray-900">
                    {!SHOW_JOB_DESCRIPTIONS && (
                      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700 text-center text-xs text-gray-500 dark:text-gray-400">
                        Full role details are on the employer's career page.
                      </div>
                    )}
                    <JobDescriptionSection job={selectedJob} compact />
                    {SHOW_JOB_DESCRIPTIONS && selectedJob.responsibilities?.length > 0 && (
                      <section className="bg-white dark:bg-gray-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700">
                        <p className="text-xs font-bold uppercase tracking-widest text-green-600 mb-2 flex items-center gap-1"><CheckCircle size={11} />Responsibilities</p>
                        <ul className="space-y-1.5">{selectedJob.responsibilities.map((item, i) => <li key={i} className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-300"><ChevronRight className="text-green-500 flex-shrink-0 mt-0.5" size={12} /><span>{item}</span></li>)}</ul>
                      </section>
                    )}
                    {SHOW_JOB_DESCRIPTIONS && selectedJob.requirements?.length > 0 && (
                      <section className="bg-white dark:bg-gray-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700">
                        <p className="text-xs font-bold uppercase tracking-widest text-blue-600 mb-2 flex items-center gap-1"><Target size={11} />Requirements</p>
                        <ul className="space-y-1.5">{selectedJob.requirements.map((item, i) => <li key={i} className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-300"><ChevronRight className="text-blue-500 flex-shrink-0 mt-0.5" size={12} /><span>{item}</span></li>)}</ul>
                      </section>
                    )}
                    {SHOW_JOB_DESCRIPTIONS && selectedJob.qualifications?.length > 0 && (
                      <section className="bg-white dark:bg-gray-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700">
                        <p className="text-xs font-bold uppercase tracking-widest text-purple-600 mb-2 flex items-center gap-1"><Award size={11} />Qualifications</p>
                        <ul className="space-y-1.5">{selectedJob.qualifications.map((item, i) => <li key={i} className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-300"><ChevronRight className="text-purple-500 flex-shrink-0 mt-0.5" size={12} /><span>{item}</span></li>)}</ul>
                      </section>
                    )}
                    {SHOW_JOB_DESCRIPTIONS && ((selectedJob.benefits?.length > 0) || (selectedJob.perks?.length > 0)) && (
                      <section className="bg-white dark:bg-gray-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700">
                        <p className="text-xs font-bold uppercase tracking-widest text-green-600 mb-2 flex items-center gap-1"><Coffee size={11} />Benefits & Perks</p>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedJob.benefits?.map((b, i) => <span key={i} className="px-2 py-0.5 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full text-xs border border-green-100 dark:border-green-800">✓ {b}</span>)}
                          {selectedJob.perks?.map((p, i) => <span key={i} className="px-2 py-0.5 bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 rounded-full text-xs border border-teal-100 dark:border-teal-800">🎁 {p}</span>)}
                        </div>
                      </section>
                    )}
                    {(selectedJob.workingDays || selectedJob.workingHours || selectedJob.duration || selectedJob.startDate || selectedJob.ppoOffer) && (
                      <section className="bg-white dark:bg-gray-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700">
                        <p className="text-xs font-bold uppercase tracking-widest text-cyan-600 mb-2 flex items-center gap-1"><MonitorPlay size={11} />Work Details</p>
                        {selectedJob.ppoOffer && <div className="flex items-center gap-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg p-2 mb-2"><span>🏆</span><div><p className="text-xs font-semibold text-indigo-600">PPO/Full-time Offer</p><p className="text-xs text-gray-700 dark:text-gray-200">{selectedJob.ppoOffer}</p></div></div>}
                        <div className="grid grid-cols-2 gap-2">
                          {selectedJob.workingDays && <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2"><p className="text-xs text-gray-400">Working Days</p><p className="text-xs font-semibold text-gray-800 dark:text-white mt-0.5">{selectedJob.workingDays}</p></div>}
                          {selectedJob.workingHours && <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2"><p className="text-xs text-gray-400">Working Hours</p><p className="text-xs font-semibold text-gray-800 dark:text-white mt-0.5">{selectedJob.workingHours}</p></div>}
                          {selectedJob.duration && <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2"><p className="text-xs text-gray-400">Duration</p><p className="text-xs font-semibold text-gray-800 dark:text-white mt-0.5">{selectedJob.duration}</p></div>}
                          {selectedJob.startDate && <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2"><p className="text-xs text-gray-400">Start Date</p><p className="text-xs font-semibold text-gray-800 dark:text-white mt-0.5">{new Date(selectedJob.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p></div>}
                        </div>
                      </section>
                    )}
                    {SHOW_JOB_DESCRIPTIONS && selectedJob.customFields?.length > 0 && (
                      <section className="bg-white dark:bg-gray-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700">
                        <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 mb-2 flex items-center gap-1"><LayoutList size={11} />Additional Info</p>
                        <div className="grid grid-cols-2 gap-2">{selectedJob.customFields.map((field, i) => <div key={i} className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-100 dark:border-indigo-800"><p className="text-xs text-indigo-500 font-semibold mb-0.5">{field.label}</p><p className="text-xs font-medium text-gray-800 dark:text-white">{field.value}</p></div>)}</div>
                      </section>
                    )}
                    <p className="text-xs text-center text-gray-400 pb-2">Posted {selectedJob.createdAt ? new Date(selectedJob.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recently'}</p>
                  </div>
                </div>
                {/* ── APPLY BUTTON: flex-shrink-0, always visible at bottom ── */}
                <div className="flex-shrink-0 px-4 py-3 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 shadow-[0_-6px_20px_rgba(0,0,0,0.12)]">
                  {isApplied(selectedJob.id) ? (
                    <div className="w-full py-3 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold">
                      <CheckCircle size={16} />Applied ✓
                    </div>
                  ) : isJobClosed(selectedJob) ? (
                    <div className="w-full py-3 bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold">
                      <X size={16} />Applications Closed
                    </div>
                  ) : getSafeJobApplyUrl(selectedJob.applyLink, selectedJob.companyWebsite) ? (
                    <button
                      onClick={() => { setShowJobModal(false); handleApplyClick(selectedJob); }}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl flex items-center justify-center gap-2 text-sm font-bold transition-all active:scale-95 shadow-lg shadow-indigo-500/25"
                    >
                      Apply Now <ExternalLink size={15} />
                    </button>
                  ) : null}
                </div>
              </div>

              {/* ── DESKTOP: Two-panel side-by-side ── */}
              <div className="hidden sm:flex flex-row flex-1 min-h-0 overflow-hidden">


                {/* ══ LEFT PANEL — Key Info (sticky, no scroll) ══ */}
                <div className="w-full sm:w-72 lg:w-80 flex-shrink-0 border-b sm:border-b-0 sm:border-r border-gray-100 dark:border-gray-800 bg-gradient-to-b from-indigo-600 to-purple-700 flex flex-col overflow-hidden">
                  {/* Company header */}
                  <div className="px-5 pt-5 pb-4">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-white/20 ring-2 ring-white/30 flex items-center justify-center flex-shrink-0">
                        <Building2 className="text-white" size={24} />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-lg font-bold text-white leading-tight">{selectedJob.title}</h2>
                        <p className="text-indigo-200 text-sm flex items-center gap-1 mt-0.5">
                          <Building2 size={11} />{getSafeCompanyDisplay(selectedJob.company).label}
                        </p>
                      </div>
                    </div>

                    {/* Type + Category badges */}
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full ${getTypeBadge(selectedJob.type)} bg-white/10 text-white border border-white/20`}>
                        {selectedJob.type.replace(/-/g, ' ')}
                      </span>
                      {selectedJob.category && (
                        <span className="px-2.5 py-0.5 text-xs rounded-full bg-white/10 text-indigo-100 border border-white/20">{selectedJob.category}</span>
                      )}
                    </div>

                    {/* Stats grid */}
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { icon: <MapPin size={13} />, label: 'Location', value: selectedJob.location || '—', sub: selectedJob.locationType },
                        { icon: <IndianRupee size={13} />, label: 'Salary', value: formatSalary(selectedJob.salaryMin, selectedJob.salaryMax, selectedJob.salaryType, selectedJob.currency), sub: (!selectedJob.salaryMin && !selectedJob.salaryMax) ? 'Not disclosed' : undefined },
                        { icon: <Clock size={13} />, label: 'Experience', value: selectedJob.experience },
                        { icon: <Users size={13} />, label: 'Openings', value: (selectedJob.openings && selectedJob.openings > 0) ? String(selectedJob.openings) : 'Not specified' },
                      ].map((s, i) => (
                        <div key={i} className="bg-white/10 rounded-lg p-2.5 backdrop-blur-sm">
                          <div className="flex items-center gap-1 text-indigo-200 mb-1">{s.icon}<span className="text-xs">{s.label}</span></div>
                          <p className="text-white font-semibold text-xs leading-snug">{s.value}</p>
                          {s.sub && <p className="text-indigo-300 text-xs capitalize mt-0.5">{s.sub}</p>}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Deadline strip */}
                  <div className="mx-5 mb-3">
                    {selectedJob.applicationDeadline === 'rolling' ? (
                      <div className="flex items-center gap-2 bg-blue-500/20 border border-blue-300/30 rounded-lg px-3 py-2">
                        <Timer size={13} className="text-blue-200 flex-shrink-0" />
                        <div>
                          <p className="text-xs font-bold text-blue-100">Rolling Basis</p>
                          <p className="text-xs text-blue-200">No fixed deadline — apply ASAP</p>
                        </div>
                      </div>
                    ) : !selectedJob.applicationDeadline ? (
                      <div className="flex items-center gap-2 bg-white/10 border border-white/20 rounded-lg px-3 py-2">
                        <Timer size={13} className="text-indigo-200 flex-shrink-0" />
                        <div>
                          <p className="text-xs font-bold text-white">Deadline Not Specified</p>
                          <p className="text-xs text-indigo-200">Apply early to be safe</p>
                        </div>
                      </div>
                    ) : (() => {
                      const dl = getDeadlineInfo(selectedJob.applicationDeadline);
                      if (!dl) return null;
                      const cls = { closed: 'bg-red-500/20 border-red-300/30 text-red-100', critical: 'bg-red-500/20 border-red-300/30 text-red-100 animate-pulse', warning: 'bg-amber-500/20 border-amber-300/30 text-amber-100', ok: 'bg-green-500/20 border-green-300/30 text-green-100' }[dl.urgency];
                      return (
                        <div className={`flex items-center gap-2 border rounded-lg px-3 py-2 ${cls}`}>
                          <Timer size={13} className="flex-shrink-0" />
                          <div>
                            <p className="text-xs font-bold">{dl.label}</p>
                            <p className="text-xs opacity-80">{new Date(selectedJob.applicationDeadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Skills */}
                  {(() => {
                    const validSkills = getSanitizedSkillChips(selectedJob.skills);
                    if (validSkills.length === 0) return null;
                    return (
                      <div className="mx-5 mb-3">
                        <p className="text-xs font-semibold text-indigo-200 uppercase tracking-wider mb-2">Skills Required</p>
                        <div className="flex flex-wrap gap-1.5">
                          {validSkills.map((skill, i) => (
                            <span key={i} className="px-2 py-0.5 bg-white/10 text-white text-xs rounded-md border border-white/20">{skill}</span>
                          ))}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Contact info */}
                  {isAuthenticated ? (
                    (selectedJob.contactEmail || selectedJob.contactPhone) && (
                      <div className="mx-5 mb-3 bg-white/10 rounded-lg px-3 py-2 border border-white/20 space-y-1">
                        {selectedJob.contactEmail && (
                          <a href={`mailto:${selectedJob.contactEmail}`} className="flex items-center gap-2 text-xs text-indigo-100 hover:text-white transition-colors">
                            <Mail size={11} className="flex-shrink-0" />
                            <span className="truncate">{selectedJob.contactEmail}</span>
                          </a>
                        )}
                        {selectedJob.contactPhone && (
                          <a href={`tel:${selectedJob.contactPhone}`} className="flex items-center gap-2 text-xs text-indigo-100 hover:text-white transition-colors">
                            <Phone size={11} className="flex-shrink-0" />
                            <span>{selectedJob.contactPhone}</span>
                          </a>
                        )}
                      </div>
                    )
                  ) : (
                    <div className="mx-5 mb-3 bg-white/10 rounded-lg px-3 py-2 border border-white/20">
                      <button
                        type="button"
                        onClick={() => {
                          setShowJobModal(false);
                          navigate('/login', { state: { from: location.pathname } });
                        }}
                        className="flex items-center gap-2 text-xs font-medium text-indigo-100 hover:text-white transition-colors w-full text-left"
                      >
                        <Mail size={11} className="flex-shrink-0" />
                        <span>Log in to view contact details</span>
                      </button>
                    </div>
                  )}

                  {/* Spacer + Apply button pinned to bottom of left panel */}
                  <div className="flex-1" />
                  <div className="px-5 pb-5 pt-3 border-t border-white/20 space-y-2">
                    <p className="text-xs text-indigo-300 text-center">
                      Posted {selectedJob.createdAt ? new Date(selectedJob.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recently'}
                    </p>
                    {isApplied(selectedJob.id) ? (
                      <div className="w-full py-2.5 bg-green-500/20 border border-green-300/40 text-green-100 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold">
                        <CheckCircle size={15} />Applied ✓
                      </div>
                    ) : isJobClosed(selectedJob) ? (
                      <div className="w-full py-2.5 bg-red-500/20 border border-red-300/40 text-red-200 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold cursor-not-allowed">
                        <X size={15} />Applications Closed
                      </div>
                    ) : getSafeJobApplyUrl(selectedJob.applyLink, selectedJob.companyWebsite) ? (
                      <button
                        onClick={() => { setShowJobModal(false); handleApplyClick(selectedJob); }}
                        className="w-full py-2.5 bg-white text-indigo-700 hover:bg-indigo-50 rounded-xl flex items-center justify-center gap-2 text-sm font-bold transition-all active:scale-95 shadow-lg"
                      >
                        Apply Now <ExternalLink size={14} />
                      </button>
                    ) : null}
                  </div>
                </div>

                {/* ══ RIGHT PANEL — Job Details (scrollable) ══ */}
                <div className="flex-1 overflow-y-auto min-h-0 bg-gray-50 dark:bg-gray-900">
                  <div className="p-5 space-y-5">
                    {!SHOW_JOB_DESCRIPTIONS && (
                      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700 text-center text-xs text-gray-500 dark:text-gray-400">
                        Full role details are on the employer's career page.
                      </div>
                    )}

                    {/* About the Role */}
                    <JobDescriptionSection job={selectedJob} />

                    {/* Responsibilities + Requirements side by side if both exist */}
                    {SHOW_JOB_DESCRIPTIONS && (selectedJob.responsibilities?.length > 0 || selectedJob.requirements?.length > 0) && (
                      <div className={`grid gap-4 ${selectedJob.responsibilities?.length > 0 && selectedJob.requirements?.length > 0 ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'}`}>
                        {selectedJob.responsibilities?.length > 0 && (
                          <section className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
                            <h3 className="text-xs font-bold uppercase tracking-widest text-green-600 dark:text-green-400 mb-3 flex items-center gap-1.5">
                              <CheckCircle size={12} />Responsibilities
                            </h3>
                            <ul className="space-y-1.5">
                              {selectedJob.responsibilities.map((item, i) => (
                                <li key={i} className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-300">
                                  <ChevronRight className="text-green-500 flex-shrink-0 mt-0.5" size={13} />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </section>
                        )}
                        {selectedJob.requirements?.length > 0 && (
                          <section className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
                            <h3 className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-3 flex items-center gap-1.5">
                              <Target size={12} />Requirements
                            </h3>
                            <ul className="space-y-1.5">
                              {selectedJob.requirements.map((item, i) => (
                                <li key={i} className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-300">
                                  <ChevronRight className="text-blue-500 flex-shrink-0 mt-0.5" size={13} />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </section>
                        )}
                      </div>
                    )}

                    {/* Qualifications */}
                    {SHOW_JOB_DESCRIPTIONS && selectedJob.qualifications?.length > 0 && (
                      <section className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-purple-600 dark:text-purple-400 mb-3 flex items-center gap-1.5">
                          <Award size={12} />Qualifications
                        </h3>
                        <ul className="space-y-1.5">
                          {selectedJob.qualifications.map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-300">
                              <ChevronRight className="text-purple-500 flex-shrink-0 mt-0.5" size={13} />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </section>
                    )}

                    {/* Education & Eligibility + Work Details side by side */}
                    {(((selectedJob.educationLevel?.length > 0) || (selectedJob.targetCourses?.length > 0) || selectedJob.eligibilityCriteria) ||
                      (selectedJob.workingDays || selectedJob.workingHours || selectedJob.duration || selectedJob.startDate || selectedJob.ppoOffer)) && (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {((selectedJob.educationLevel?.length > 0) || (selectedJob.targetCourses?.length > 0) || selectedJob.eligibilityCriteria) && (
                          <section className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
                            <h3 className="text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-3 flex items-center gap-1.5">
                              <GraduationCap size={12} />Education & Eligibility
                            </h3>
                            <div className="space-y-2">
                              {selectedJob.educationLevel?.length > 0 && (
                                <div>
                                  <p className="text-xs text-gray-400 mb-1">Education Level</p>
                                  <div className="flex flex-wrap gap-1.5">
                                    {selectedJob.educationLevel.map((edu, i) => (
                                      <span key={i} className="px-2 py-0.5 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded text-xs">{edu}</span>
                                    ))}
                                  </div>
                                </div>
                              )}
                              {selectedJob.targetCourses?.length > 0 && (
                                <div>
                                  <p className="text-xs text-gray-400 mb-1">Target Courses</p>
                                  <div className="flex flex-wrap gap-1.5">
                                    {selectedJob.targetCourses.map((c, i) => (
                                      <span key={i} className="px-2 py-0.5 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded text-xs">{c}</span>
                                    ))}
                                  </div>
                                </div>
                              )}
                              {SHOW_JOB_DESCRIPTIONS && selectedJob.eligibilityCriteria && (
                                <p className="text-xs text-gray-600 dark:text-gray-300">{selectedJob.eligibilityCriteria}</p>
                              )}
                            </div>
                          </section>
                        )}

                        {(selectedJob.workingDays || selectedJob.workingHours || selectedJob.duration || selectedJob.startDate || selectedJob.ppoOffer) && (
                          <section className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
                            <h3 className="text-xs font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400 mb-3 flex items-center gap-1.5">
                              <MonitorPlay size={12} />Work Details
                            </h3>
                            {selectedJob.ppoOffer && (
                              <div className="flex items-center gap-2 bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100 dark:border-indigo-800 rounded-lg p-2.5 mb-2">
                                <span className="text-base">🏆</span>
                                <div>
                                  <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">Full-time Offer (PPO)</p>
                                  <p className="text-xs text-gray-700 dark:text-gray-200 font-medium">{selectedJob.ppoOffer}</p>
                                </div>
                              </div>
                            )}
                            <div className="grid grid-cols-2 gap-2">
                              {selectedJob.workingDays && (<div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2"><p className="text-xs text-gray-400">Working Days</p><p className="text-xs font-semibold text-gray-800 dark:text-white mt-0.5">{selectedJob.workingDays}</p></div>)}
                              {selectedJob.workingHours && (<div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2"><p className="text-xs text-gray-400">Working Hours</p><p className="text-xs font-semibold text-gray-800 dark:text-white mt-0.5">{selectedJob.workingHours}</p></div>)}
                              {selectedJob.duration && (<div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2"><p className="text-xs text-gray-400">Duration</p><p className="text-xs font-semibold text-gray-800 dark:text-white mt-0.5">{selectedJob.duration}</p></div>)}
                              {selectedJob.startDate && (<div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2"><p className="text-xs text-gray-400">Start Date</p><p className="text-xs font-semibold text-gray-800 dark:text-white mt-0.5">{new Date(selectedJob.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p></div>)}
                            </div>
                          </section>
                        )}
                      </div>
                    )}

                    {/* Benefits & Perks */}
                    {SHOW_JOB_DESCRIPTIONS && ((selectedJob.benefits?.length > 0) || (selectedJob.perks?.length > 0)) && (
                      <section className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-green-600 dark:text-green-400 mb-3 flex items-center gap-1.5">
                          <Coffee size={12} />Benefits & Perks
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {selectedJob.benefits?.map((b, i) => (
                            <span key={i} className="px-2.5 py-1 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full text-xs border border-green-100 dark:border-green-800">✓ {b}</span>
                          ))}
                          {selectedJob.perks?.map((p, i) => (
                            <span key={i} className="px-2.5 py-1 bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 rounded-full text-xs border border-teal-100 dark:border-teal-800">🎁 {p}</span>
                          ))}
                        </div>
                      </section>
                    )}

                    {/* Application Process */}
                    {SHOW_JOB_DESCRIPTIONS && selectedJob.applicationProcess && (
                      <section className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400 mb-2 flex items-center gap-1.5">
                          <BookOpen size={12} />Application Process
                        </h3>
                        <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">{selectedJob.applicationProcess}</p>
                      </section>
                    )}

                    {/* Custom Fields */}
                    {SHOW_JOB_DESCRIPTIONS && selectedJob.customFields?.length > 0 && (
                      <section className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-3 flex items-center gap-1.5">
                          <LayoutList size={12} />Additional Information
                        </h3>
                        <div className="grid grid-cols-2 gap-2">
                          {selectedJob.customFields.map((field, i) => (
                            <div key={i} className="p-2.5 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-100 dark:border-indigo-800">
                              <p className="text-xs text-indigo-500 dark:text-indigo-400 font-semibold mb-0.5">{field.label}</p>
                              <p className="text-xs font-medium text-gray-800 dark:text-white">{field.value}</p>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}

                    {/* Apply link notice */}
                    {getSafeJobApplyUrl(selectedJob.applyLink, selectedJob.companyWebsite) && (
                      <div className="flex items-center gap-2 p-3 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-xl text-xs text-indigo-700 dark:text-indigo-300">
                        <ExternalLink size={13} className="flex-shrink-0" />
                        Clicking &quot;Apply Now&quot; will open <strong className="ml-0.5">{getSafeCompanyDisplay(selectedJob.company).label}</strong>&apos;s career page in a new tab.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* ── 2-Step Apply Modal ── */}
      <AnimatePresence>
        {showApplyModal && applyingJob && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={handleApplyLater}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}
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
                  <div key="redirect" className="p-6">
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
                  </div>
                )}

                {applyStep === 'confirm' && (
                  <div key="confirm" className="p-6">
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
                      {getSafeJobApplyUrl(applyingJob.applyLink, applyingJob.companyWebsite) && (
                        <button
                          onClick={() => {
                            const link = getSafeJobApplyUrl(applyingJob.applyLink, applyingJob.companyWebsite);
                            if (link) window.open(link, '_blank', 'noopener,noreferrer');
                          }}
                          className="w-full py-2.5 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
                        >
                          <ExternalLink size={14} />
                          Go back to their page
                        </button>
                      )}
                      <button
                        onClick={handleApplyLater}
                        className="w-full py-2.5 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 text-sm transition-colors"
                      >
                        Not yet — I'll apply later
                      </button>
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default JobsPage;

