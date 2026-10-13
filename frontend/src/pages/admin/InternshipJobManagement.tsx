import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Plus, Edit, Trash2, Eye, Briefcase, MapPin, Users,
  X, Save, ChevronDown, ChevronUp, Star, AlertCircle, CheckCircle,
  FileText, TrendingUp, Target, PlusCircle, LayoutList,
  Award, Building2, IndianRupee, Calendar, Zap,
  GraduationCap, Phone, Mail, ArrowUpRight, Share2
} from 'lucide-react';
import { API_BASE_URL } from '../../config/apiBaseUrl'; // v2026-09-15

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

const inputCls = 'w-full px-4 py-2.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm text-gray-900 dark:text-white transition-all';
const labelCls = 'block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5 uppercase tracking-wide';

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
  const [customCategory, setCustomCategory] = useState('');
  const [customIndustry, setCustomIndustry] = useState('');
  const [salaryNotDisclosed, setSalaryNotDisclosed] = useState(false);

  const emptyForm: Partial<Job> = {
    title: '', company: '', type: 'full-time', category: 'Technology',
    description: '', responsibilities: [], requirements: [], skills: [],
    qualifications: [], experience: '0-1 years', salaryMin: undefined,
    salaryMax: undefined, salaryType: 'monthly', currency: 'INR',
    location: '', locationType: 'onsite', city: '', state: '',
    country: 'India', openings: 1, benefits: [], perks: [],
    industry: 'Information Technology', educationLevel: [],
    targetCourses: [], tags: [], status: 'draft',
    isFeatured: false, isUrgent: false, customFields: [], ppoOffer: ''
  };

  const [formData, setFormData] = useState<Partial<Job>>(emptyForm);

  const emptyTempInputs = {
    responsibilities: '', requirements: '', skills: '', qualifications: '',
    benefits: '', perks: '', educationLevel: '', targetCourses: '', tags: ''
  };
  const [tempInputs, setTempInputs] = useState(emptyTempInputs);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };
      if (activeTab === 'jobs') {
        const r = await fetch(`${API_BASE_URL}/api/v1/jobs/admin/all?limit=1000&page=1`, { headers });
        const d = await r.json();
        if (d.success) setJobs(d.data.jobs);
      } else if (activeTab === 'applications') {
        const r = await fetch(`${API_BASE_URL}/api/v1/jobs/admin/applications?limit=1000&page=1`, { headers });
        const d = await r.json();
        if (d.success) setApplications(d.data.applications);
      } else if (activeTab === 'stats') {
        const r = await fetch(`${API_BASE_URL}/api/v1/jobs/admin/stats`, { headers });
        const d = await r.json();
        if (d.success) setStats(d.data);
      }
    } catch (err) { console.error('Error fetching data:', err); }
    finally { setLoading(false); }
  }, [activeTab]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleCreateJob = () => {
    setFormData(emptyForm); setNewFieldLabel(''); setNewFieldValue('');
    setTempInputs(emptyTempInputs); setModalMode('create'); setShowModal(true);
    setCustomCategory(''); setCustomIndustry(''); setSalaryNotDisclosed(false);
  };
  const handleEditJob = (job: Job) => {
    // If saved category/industry not in predefined list, treat as custom "Other"
    const catInList = JOB_CATEGORIES.includes(job.category || '');
    const indInList = INDUSTRIES.includes(job.industry || '');
    setCustomCategory(catInList ? '' : (job.category || ''));
    setCustomIndustry(indInList ? '' : (job.industry || ''));
    // Single merged setFormData — override both at once if needed
    setFormData({
      ...job,
      category: catInList ? job.category : 'Other',
      industry: indInList ? job.industry : 'Other',
    });
    setSelectedJob(job);
    setNewFieldLabel(''); setNewFieldValue('');
    setSalaryNotDisclosed(!job.salaryMin && !job.salaryMax);
    setModalMode('edit'); setShowModal(true);
  };
  const handleViewJob = (job: Job) => { setSelectedJob(job); setModalMode('view'); setShowModal(true); };

  const handleSaveJob = async () => {
    try {
      const token = localStorage.getItem('token');
      const url = modalMode === 'create'
        ? `${API_BASE_URL}/api/v1/jobs/admin`
        : `${API_BASE_URL}/api/v1/jobs/admin/${selectedJob?.id}`;
      // Resolve custom category/industry
      const saveData = {
        ...formData,
        category: formData.category === 'Other' ? (customCategory.trim() || 'Other') : formData.category,
        industry: formData.industry === 'Other' ? (customIndustry.trim() || 'Other') : formData.industry,
        // If salary not disclosed, clear salary values
        salaryMin: salaryNotDisclosed ? undefined : formData.salaryMin,
        salaryMax: salaryNotDisclosed ? undefined : formData.salaryMax,
      };
      const response = await fetch(url, {
        method: modalMode === 'create' ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(saveData)
      });
      const data = await response.json();
      if (data.success) { setShowModal(false); fetchData(); alert(modalMode === 'create' ? 'Job created successfully!' : 'Job updated successfully!'); }
      else { alert(data.message || 'Failed to save job'); }
    } catch { alert('Failed to save job'); }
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
      alert('Job link copied to clipboard!');
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!window.confirm('Are you sure you want to delete this job? All applications will also be deleted.')) return;
    try {
      const token = localStorage.getItem('token');
      const r = await fetch(`${API_BASE_URL}/api/v1/jobs/admin/${jobId}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
      const d = await r.json();
      if (d.success) { fetchData(); alert('Job deleted successfully'); }
    } catch (err) { console.error(err); }
  };

  const handleUpdateApplicationStatus = async (applicationId: string, status: string) => {
    try {
      const token = localStorage.getItem('token');
      const r = await fetch(`${API_BASE_URL}/api/v1/jobs/admin/applications/${applicationId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ status })
      });
      const d = await r.json();
      if (d.success) { fetchData(); setShowApplicationModal(false); alert('Application status updated'); }
    } catch (err) { console.error(err); }
  };

  const addArrayItem = (field: keyof typeof tempInputs) => {
    const value = tempInputs[field].trim();
    if (value) {
      const current = (formData[field as keyof Job] as string[]) || [];
      setFormData({ ...formData, [field]: [...current, value] });
      setTempInputs({ ...tempInputs, [field]: '' });
    }
  };
  const removeArrayItem = (field: keyof Job, index: number) => {
    const current = (formData[field] as string[]) || [];
    setFormData({ ...formData, [field]: current.filter((_, i) => i !== index) });
  };
  const addCustomField = () => {
    const label = newFieldLabel.trim(); const value = newFieldValue.trim();
    if (!label || !value) return;
    const existing = (formData.customFields as { label: string; value: string }[]) || [];
    setFormData({ ...formData, customFields: [...existing, { label, value }] });
    setNewFieldLabel(''); setNewFieldValue('');
  };
  const removeCustomField = (index: number) => {
    const existing = (formData.customFields as { label: string; value: string }[]) || [];
    setFormData({ ...formData, customFields: existing.filter((_, i) => i !== index) });
  };
  const toggleSection = (section: string) => {
    setExpandedSections(prev => prev.includes(section) ? prev.filter(s => s !== section) : [...prev, section]);
  };

  const getStatusConfig = (status: string) => {
    const map: Record<string, { bg: string; text: string; dot: string }> = {
      active:      { bg: 'bg-emerald-50 dark:bg-emerald-900/30',  text: 'text-emerald-700 dark:text-emerald-300', dot: 'bg-emerald-500' },
      inactive:    { bg: 'bg-gray-100 dark:bg-gray-800',          text: 'text-gray-600 dark:text-gray-400',       dot: 'bg-gray-400' },
      closed:      { bg: 'bg-red-50 dark:bg-red-900/30',          text: 'text-red-700 dark:text-red-300',         dot: 'bg-red-500' },
      draft:       { bg: 'bg-amber-50 dark:bg-amber-900/30',      text: 'text-amber-700 dark:text-amber-300',     dot: 'bg-amber-500' },
      expired:     { bg: 'bg-orange-50 dark:bg-orange-900/30',    text: 'text-orange-700 dark:text-orange-300',   dot: 'bg-orange-500' },
      pending:     { bg: 'bg-blue-50 dark:bg-blue-900/30',        text: 'text-blue-700 dark:text-blue-300',       dot: 'bg-blue-500' },
      reviewing:   { bg: 'bg-purple-50 dark:bg-purple-900/30',    text: 'text-purple-700 dark:text-purple-300',   dot: 'bg-purple-500' },
      shortlisted: { bg: 'bg-indigo-50 dark:bg-indigo-900/30',    text: 'text-indigo-700 dark:text-indigo-300',   dot: 'bg-indigo-500' },
      interviewed: { bg: 'bg-cyan-50 dark:bg-cyan-900/30',        text: 'text-cyan-700 dark:text-cyan-300',       dot: 'bg-cyan-500' },
      offered:     { bg: 'bg-teal-50 dark:bg-teal-900/30',        text: 'text-teal-700 dark:text-teal-300',       dot: 'bg-teal-500' },
      hired:       { bg: 'bg-emerald-50 dark:bg-emerald-900/30',  text: 'text-emerald-700 dark:text-emerald-300', dot: 'bg-emerald-500' },
      rejected:    { bg: 'bg-red-50 dark:bg-red-900/30',          text: 'text-red-700 dark:text-red-300',         dot: 'bg-red-500' },
      withdrawn:   { bg: 'bg-gray-100 dark:bg-gray-800',          text: 'text-gray-600 dark:text-gray-400',       dot: 'bg-gray-400' },
    };
    return map[status] || { bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-gray-600 dark:text-gray-400', dot: 'bg-gray-400' };
  };

  const getTypeConfig = (type: string) => {
    const map: Record<string, { bg: string; text: string }> = {
      'full-time':  { bg: 'bg-blue-100 dark:bg-blue-900/40',    text: 'text-blue-700 dark:text-blue-300' },
      'part-time':  { bg: 'bg-purple-100 dark:bg-purple-900/40',text: 'text-purple-700 dark:text-purple-300' },
      'internship': { bg: 'bg-green-100 dark:bg-green-900/40',  text: 'text-green-700 dark:text-green-300' },
      'contract':   { bg: 'bg-orange-100 dark:bg-orange-900/40',text: 'text-orange-700 dark:text-orange-300' },
      'freelance':  { bg: 'bg-pink-100 dark:bg-pink-900/40',    text: 'text-pink-700 dark:text-pink-300' },
    };
    return map[type] || { bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-gray-600 dark:text-gray-400' };
  };

  const formatSalary = (min?: number, max?: number, type?: string, currency?: string) => {
    if (!min && !max) return 'Not disclosed';
    const sym = currency === 'INR' ? '\u20b9' : '$';
    const suf = type === 'yearly' ? '/yr' : type === 'monthly' ? '/mo' : type === 'hourly' ? '/hr' : '';
    if (min && max) return `${sym}${(min / 1000).toFixed(0)}K \u2013 ${sym}${(max / 1000).toFixed(0)}K${suf}`;
    return min ? `${sym}${(min / 1000).toFixed(0)}K+${suf}` : `Up to ${sym}${(max! / 1000).toFixed(0)}K${suf}`;
  };

  const filteredJobs = jobs.filter(j => {
    const s = search.toLowerCase();
    return (!search || j.title.toLowerCase().includes(s) || j.company.toLowerCase().includes(s))
      && (!filterType || j.type === filterType) && (!filterStatus || j.status === filterStatus);
  });

  const filteredApplications = applications.filter(a => {
    const s = search.toLowerCase();
    return (!search || a.applicantName.toLowerCase().includes(s) || a.applicantEmail.toLowerCase().includes(s))
      && (!filterStatus || a.status === filterStatus);
  });

  const SectionHeader = ({ sectionKey, title, icon: Icon, color }: { sectionKey: string; title: string; icon: any; color: string }) => (
    <button onClick={() => toggleSection(sectionKey)} className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}><Icon size={16} /></div>
        <span className="font-semibold text-gray-800 dark:text-white">{title}</span>
      </div>
      {expandedSections.includes(sectionKey) ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
    </button>
  );

  const ArrayField = ({ label, field, placeholder, bulletColor = 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400', asPills = false }: { label: string; field: keyof typeof tempInputs; placeholder: string; bulletColor?: string; asPills?: boolean }) => (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="flex gap-2">
        <input type="text" value={tempInputs[field]} onChange={e => setTempInputs({ ...tempInputs, [field]: e.target.value })} onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addArrayItem(field))} className={inputCls} placeholder={placeholder} />
        <button type="button" onClick={() => addArrayItem(field)} className="px-4 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors text-sm font-medium flex-shrink-0">Add</button>
      </div>
      {asPills ? (
        (formData[field as keyof Job] as string[] || []).length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(formData[field as keyof Job] as string[] || []).map((item, i) => (
              <span key={i} className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-xs font-medium border border-indigo-100 dark:border-indigo-800">
                {item}<button onClick={() => removeArrayItem(field as keyof Job, i)} className="text-indigo-400 hover:text-red-500 transition-colors"><X size={12} /></button>
              </span>
            ))}
          </div>
        )
      ) : (
        (formData[field as keyof Job] as string[] || []).length > 0 && (
          <ul className="mt-2 space-y-1.5">
            {(formData[field as keyof Job] as string[] || []).map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800/60 rounded-lg px-3 py-2">
                <span className={`flex-shrink-0 w-5 h-5 mt-0.5 rounded-full text-xs font-bold flex items-center justify-center ${bulletColor}`}>{i + 1}</span>
                <span className="flex-1">{item}</span>
                <button onClick={() => removeArrayItem(field as keyof Job, i)} className="flex-shrink-0 text-gray-400 hover:text-red-500 transition-colors mt-0.5"><X size={13} /></button>
              </li>
            ))}
          </ul>
        )
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Gradient Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-700 rounded-2xl p-6 text-white shadow-xl">
        <div className="absolute inset-0 bg-white/5" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2"><Briefcase size={24} />Jobs &amp; Internship Management</h1>
            <p className="text-indigo-200 mt-1 text-sm">Create, manage, and track all job listings and internship opportunities</p>
          </div>
          <button onClick={handleCreateJob} className="flex items-center gap-2 px-5 py-2.5 bg-white text-indigo-700 rounded-xl hover:bg-indigo-50 transition-colors font-semibold shadow-lg text-sm self-start md:self-auto">
            <Plus size={18} />Add New Job
          </button>
        </div>
        <div className="relative grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
          {[
            { icon: Briefcase,   label: 'Total Jobs',  value: jobs.length },
            { icon: CheckCircle, label: 'Active',       value: jobs.filter(j => j.status === 'active').length },
            { icon: FileText,    label: 'Applications', value: applications.length },
            { icon: Target,      label: 'Featured',     value: jobs.filter(j => j.isFeatured).length },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="flex items-center gap-2 mb-1"><Icon size={14} className="text-indigo-200" /><span className="text-xs text-indigo-200">{label}</span></div>
              <p className="text-2xl font-bold">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Pill Tabs */}
      <div className="flex items-center gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl w-fit">
        {([
          { id: 'jobs', label: 'All Jobs', icon: Briefcase },
          { id: 'applications', label: 'Applications', icon: FileText },
          { id: 'stats', label: 'Statistics', icon: TrendingUp },
        ] as const).map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === tab.id ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}>
            <tab.icon size={16} />{tab.label}
          </button>
        ))}
      </div>

      {/* Search & Filters */}
      {activeTab !== 'stats' && (
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input type="text" placeholder={activeTab === 'jobs' ? 'Search jobs by title or company...' : 'Search by name or email...'} value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 text-sm" />
          </div>
          <div className="flex gap-2">
            {activeTab === 'jobs' && (
              <select value={filterType} onChange={e => setFilterType(e.target.value)} className="px-3 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 text-sm text-gray-700 dark:text-gray-300">
                <option value="">All Types</option>
                <option value="full-time">Full Time</option>
                <option value="part-time">Part Time</option>
                <option value="internship">Internship</option>
                <option value="contract">Contract</option>
                <option value="freelance">Freelance</option>
              </select>
            )}
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 text-sm text-gray-700 dark:text-gray-300">
              <option value="">All Status</option>
              {activeTab === 'jobs' ? (<><option value="active">Active</option><option value="draft">Draft</option><option value="inactive">Inactive</option><option value="closed">Closed</option><option value="expired">Expired</option></>) : (<><option value="pending">Pending</option><option value="reviewing">Reviewing</option><option value="shortlisted">Shortlisted</option><option value="interviewed">Interviewed</option><option value="offered">Offered</option><option value="hired">Hired</option><option value="rejected">Rejected</option></>)}
            </select>
          </div>
        </div>
      )}

      {/* Content Area */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-12 h-12 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin" />
          <p className="text-sm text-gray-500 dark:text-gray-400">Loading...</p>
        </div>
      ) : (
        <>
          {/* Jobs Tab - Card Grid */}
          {activeTab === 'jobs' && (
            filteredJobs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center"><Briefcase size={28} className="text-indigo-400" /></div>
                <div className="text-center"><p className="font-semibold text-gray-900 dark:text-white">No jobs found</p><p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Create your first job listing or adjust filters</p></div>
                <button onClick={handleCreateJob} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 text-sm font-medium"><Plus size={16} />Add New Job</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredJobs.map(job => {
                  const tc = getTypeConfig(job.type);
                  const sc = getStatusConfig(job.status);
                  return (
                    <motion.div key={job.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all flex flex-col">
                      <div className="p-5 flex-1">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-sm"><Briefcase size={20} className="text-white" /></div>
                            <div className="min-w-0">
                              <h3 className="font-bold text-gray-900 dark:text-white text-sm leading-tight line-clamp-1 flex items-center gap-1.5">
                                {job.title}
                                {job.isFeatured && <Star size={13} className="text-amber-500 flex-shrink-0" />}
                                {job.isUrgent && <Zap size={13} className="text-red-500 flex-shrink-0" />}
                              </h3>
                              <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-0.5"><Building2 size={11} />{job.company}</p>
                            </div>
                          </div>
                          <span className={`flex-shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${sc.bg} ${sc.text}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />{job.status}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${tc.bg} ${tc.text}`}>{job.type.replace('-', ' ')}</span>
                          <span className="px-2.5 py-0.5 rounded-full text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 capitalize">{job.locationType}</span>
                          <span className="px-2.5 py-0.5 rounded-full text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400">{job.category}</span>
                        </div>
                        <div className="space-y-1.5 text-xs text-gray-600 dark:text-gray-400">
                          <div className="flex items-center gap-1.5"><MapPin size={12} className="text-gray-400 flex-shrink-0" /><span className="truncate">{job.location}</span></div>
                          <div className="flex items-center gap-1.5"><IndianRupee size={12} className="text-gray-400 flex-shrink-0" /><span>{formatSalary(job.salaryMin, job.salaryMax, job.salaryType, job.currency)}</span></div>
                          {job.ppoOffer && <div className="flex items-center gap-1.5"><Award size={12} className="text-indigo-500 flex-shrink-0" /><span className="text-indigo-600 dark:text-indigo-400 font-medium truncate">PPO: {job.ppoOffer}</span></div>}
                          {job.applicationDeadline && <div className="flex items-center gap-1.5"><Calendar size={12} className="text-gray-400 flex-shrink-0" /><span>Deadline: {new Date(job.applicationDeadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span></div>}
                        </div>
                      </div>
                      <div className="px-5 py-3 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
                        <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                          <span className="flex items-center gap-1"><Users size={12} />{job.applicationCount} applied</span>
                          <span className="flex items-center gap-1"><Target size={12} />{job.openings} openings</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button onClick={(e) => handleShareJob(e, job)} title="Share" className="p-1.5 rounded-lg text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30 transition-colors"><Share2 size={16} /></button>
                          <button onClick={() => handleViewJob(job)} title="View" className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"><Eye size={16} /></button>
                          <button onClick={() => handleEditJob(job)} title="Edit" className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"><Edit size={16} /></button>
                          <button onClick={() => handleDeleteJob(job.id)} title="Delete" className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"><Trash2 size={16} /></button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )
          )}

          {/* Applications Tab */}
          {activeTab === 'applications' && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-900/50">
                    <tr>{['Applicant', 'Job', 'Experience', 'Applied On', 'Status', 'Actions'].map(h => <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{h}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                    {filteredApplications.length === 0 ? (
                      <tr><td colSpan={6} className="px-5 py-12 text-center text-gray-500 dark:text-gray-400 text-sm">No applications found.</td></tr>
                    ) : filteredApplications.map(app => {
                      const sc = getStatusConfig(app.status);
                      return (
                        <tr key={app.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center flex-shrink-0"><span className="text-sm font-bold text-white">{app.applicantName.charAt(0)}</span></div>
                              <div><p className="font-semibold text-sm text-gray-900 dark:text-white">{app.applicantName}</p><p className="text-xs text-gray-500 dark:text-gray-400">{app.applicantEmail}</p></div>
                            </div>
                          </td>
                          <td className="px-5 py-4"><p className="font-medium text-sm text-gray-900 dark:text-white">{app.job?.title}</p><p className="text-xs text-gray-500 dark:text-gray-400">{app.job?.company}</p></td>
                          <td className="px-5 py-4 text-sm text-gray-600 dark:text-gray-300">{app.experience}</td>
                          <td className="px-5 py-4 text-sm text-gray-600 dark:text-gray-300">{new Date(app.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                          <td className="px-5 py-4"><span className={`flex items-center gap-1.5 w-fit px-2.5 py-1 rounded-full text-xs font-semibold ${sc.bg} ${sc.text}`}><span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />{app.status}</span></td>
                          <td className="px-5 py-4"><button onClick={() => { setSelectedApplication(app); setShowApplicationModal(true); }} className="px-3 py-1.5 text-xs font-medium bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-100 transition-colors">Review</button></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Stats Tab */}
          {activeTab === 'stats' && stats && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { icon: Briefcase,    label: 'Total Jobs',   value: stats.overview.totalJobs,         color: 'from-blue-500 to-blue-600' },
                  { icon: CheckCircle, label: 'Active Jobs',   value: stats.overview.activeJobs,        color: 'from-emerald-500 to-emerald-600' },
                  { icon: FileText,    label: 'Applications',  value: stats.overview.totalApplications, color: 'from-purple-500 to-purple-600' },
                  { icon: Target,      label: 'Hired',         value: stats.overview.hiredApplications, color: 'from-amber-500 to-orange-500' },
                ].map(({ icon: Icon, label, value, color }) => (
                  <div key={label} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 shadow-sm">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-3 shadow-sm`}><Icon size={22} className="text-white" /></div>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{label}</p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {[
                  { title: 'Jobs by Category',       data: stats.jobsByCategory.map(c => ({ label: c.category, count: c.count })), total: stats.overview.totalJobs,         color: 'bg-indigo-500' },
                  { title: 'Applications by Status', data: stats.applicationsByStatus.map(s => ({ label: s.status, count: s.count })), total: stats.overview.totalApplications, color: 'bg-purple-500' },
                ].map(({ title, data, total, color }) => (
                  <div key={title} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm">
                    <h3 className="font-bold text-gray-900 dark:text-white mb-5">{title}</h3>
                    <div className="space-y-3">
                      {data.map(({ label, count }) => (
                        <div key={label} className="flex items-center gap-3">
                          <div className="w-28 text-xs text-gray-600 dark:text-gray-400 truncate capitalize">{label}</div>
                          <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div className={`h-full ${color} rounded-full`} style={{ width: total ? `${(count / total) * 100}%` : '0%' }} />
                          </div>
                          <div className="w-6 text-xs font-semibold text-gray-900 dark:text-white text-right">{count}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Job Modal (Create / Edit / View) */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
            <motion.div initial={{ scale: 0.94, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.94, opacity: 0, y: 20 }} transition={{ type: 'spring', stiffness: 300, damping: 25 }} className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-4xl max-h-[92vh] overflow-hidden shadow-2xl flex flex-col" onClick={e => e.stopPropagation()}>
              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-gray-800 dark:to-gray-800 flex-shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shadow">
                    {modalMode === 'view' ? <Eye size={18} className="text-white" /> : modalMode === 'create' ? <Plus size={18} className="text-white" /> : <Edit size={18} className="text-white" />}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">{modalMode === 'create' ? 'Create New Job' : modalMode === 'edit' ? 'Edit Job' : 'Job Details'}</h2>
                    {modalMode !== 'view' && <p className="text-xs text-gray-500 dark:text-gray-400">Fill in all required fields marked with *</p>}
                  </div>
                </div>
                <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 transition-colors"><X size={20} /></button>
              </div>

              {/* Modal Body */}
              <div className="overflow-y-auto flex-1 p-6">
                {modalMode === 'view' && selectedJob ? (
                  <div className="space-y-6">
                    <div className="flex items-start gap-4 p-5 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-2xl border border-indigo-100 dark:border-indigo-800">
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center flex-shrink-0 shadow"><Briefcase className="text-white" size={28} /></div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">{selectedJob.title}</h3>
                        <p className="text-gray-600 dark:text-gray-400 text-sm mt-0.5">{selectedJob.company}</p>
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          {(() => { const c = getTypeConfig(selectedJob.type); return <span className={`px-3 py-1 text-xs font-semibold rounded-full ${c.bg} ${c.text}`}>{selectedJob.type}</span>; })()}
                          {(() => { const c = getStatusConfig(selectedJob.status); return <span className={`px-3 py-1 text-xs font-semibold rounded-full flex items-center gap-1.5 ${c.bg} ${c.text}`}><span className={`w-1.5 h-1.5 rounded-full ${c.dot}`}/>{selectedJob.status}</span>; })()}
                          {selectedJob.isFeatured && <span className="px-3 py-1 text-xs font-semibold rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 flex items-center gap-1"><Star size={11} />Featured</span>}
                          {selectedJob.isUrgent && <span className="px-3 py-1 text-xs font-semibold rounded-full bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 flex items-center gap-1"><Zap size={11} />Urgent</span>}
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {[
                        { label: 'Location', value: selectedJob.location, sub: selectedJob.locationType, icon: MapPin },
                        { label: 'Salary', value: formatSalary(selectedJob.salaryMin, selectedJob.salaryMax, selectedJob.salaryType, selectedJob.currency), icon: IndianRupee },
                        { label: 'Experience', value: selectedJob.experience, icon: GraduationCap },
                        { label: 'Openings', value: String(selectedJob.openings), icon: Users },
                      ].map(({ label, value, sub, icon: Icon }) => (
                        <div key={label} className="p-3 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-100 dark:border-gray-700">
                          <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 mb-1"><Icon size={13} /><span className="text-xs">{label}</span></div>
                          <p className="font-semibold text-sm text-gray-900 dark:text-white">{value}</p>
                          {sub && <p className="text-xs text-gray-400 capitalize mt-0.5">{sub}</p>}
                        </div>
                      ))}
                    </div>
                    {selectedJob.ppoOffer && (
                      <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-2xl border border-indigo-200 dark:border-indigo-700">
                        <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/60 flex items-center justify-center flex-shrink-0 text-xl">🏆</div>
                        <div>
                          <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide mb-0.5">Full-time Offer (PPO)</p>
                          <p className="font-bold text-gray-900 dark:text-white">{selectedJob.ppoOffer}</p>
                        </div>
                      </div>
                    )}
                    <div>
                      <h4 className="font-bold text-gray-900 dark:text-white mb-2">Description</h4>
                      <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap text-sm leading-relaxed">{selectedJob.description}</p>
                    </div>
                    {selectedJob.responsibilities.length > 0 && (<div><h4 className="font-bold text-gray-900 dark:text-white mb-2">Responsibilities</h4><ul className="space-y-1.5">{selectedJob.responsibilities.map((item, i) => <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300"><span className="flex-shrink-0 w-5 h-5 mt-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 text-xs font-bold flex items-center justify-center">{i + 1}</span>{item}</li>)}</ul></div>)}
                    {selectedJob.requirements.length > 0 && (<div><h4 className="font-bold text-gray-900 dark:text-white mb-2">Requirements</h4><ul className="space-y-1.5">{selectedJob.requirements.map((item, i) => <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300"><span className="flex-shrink-0 w-5 h-5 mt-0.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 text-xs font-bold flex items-center justify-center">{i + 1}</span>{item}</li>)}</ul></div>)}
                    {selectedJob.skills.length > 0 && (<div><h4 className="font-bold text-gray-900 dark:text-white mb-2">Skills</h4><div className="flex flex-wrap gap-2">{selectedJob.skills.map((s, i) => <span key={i} className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-sm border border-indigo-100 dark:border-indigo-800">{s}</span>)}</div></div>)}
                    {selectedJob.customFields && selectedJob.customFields.length > 0 && (
                      <div>
                        <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2"><LayoutList size={16} className="text-indigo-500" />Additional Information</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {selectedJob.customFields.map((f, i) => <div key={i} className="p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl border border-indigo-100 dark:border-indigo-800"><p className="text-xs font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-wide mb-1">{f.label}</p><p className="text-sm font-semibold text-gray-800 dark:text-white">{f.value}</p></div>)}
                        </div>
                      </div>
                    )}
                    <div className="flex items-center gap-4 text-xs text-gray-400 dark:text-gray-500 pt-2 border-t border-gray-100 dark:border-gray-700">
                      <span>Views: {selectedJob.viewCount}</span><span>Applications: {selectedJob.applicationCount}</span><span>Created: {new Date(selectedJob.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Basic Information */}
                    <div className="border border-gray-100 dark:border-gray-700 rounded-2xl overflow-hidden">
                      <SectionHeader sectionKey="basic" title="Basic Information" icon={Briefcase} color="bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400" />
                      {expandedSections.includes('basic') && (
                        <div className="px-4 pb-4 space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div><label className={labelCls}>Job Title *</label><input type="text" value={formData.title || ''} onChange={e => setFormData({ ...formData, title: e.target.value })} className={inputCls} placeholder="e.g., Software Developer Intern" /></div>
                            <div>
                              <label className={labelCls}>Company Career Page Link <span className="text-red-500">*</span></label>
                              <input type="url" value={formData.applyLink || ''} onChange={e => setFormData({ ...formData, applyLink: e.target.value })} className={inputCls} placeholder="https://careers.company.com/job/title" />
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Students are redirected here when they click Apply Now</p>
                            </div>
                            <div><label className={labelCls}>Company Name *</label><input type="text" value={formData.company || ''} onChange={e => setFormData({ ...formData, company: e.target.value })} className={inputCls} placeholder="e.g., TechCorp Solutions" /></div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div><label className={labelCls}>Job Type *</label><select value={formData.type || 'full-time'} onChange={e => setFormData({ ...formData, type: e.target.value as any })} className={inputCls}><option value="full-time">Full Time</option><option value="part-time">Part Time</option><option value="internship">Internship</option><option value="contract">Contract</option><option value="freelance">Freelance</option><option value="apprenticeship">Apprenticeship</option><option value="trainee">Trainee / Graduate</option><option value="internship-fulltime">Internship / Full-time</option></select></div>
                            <div>
                              <label className={labelCls}>Category *</label>
                              <select
                                value={formData.category || 'Technology'}
                                onChange={e => { setFormData({ ...formData, category: e.target.value }); if (e.target.value !== 'Other') setCustomCategory(''); }}
                                className={inputCls}
                              >
                                {JOB_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                              </select>
                              {formData.category === 'Other' && (
                                <input
                                  type="text" value={customCategory}
                                  onChange={e => setCustomCategory(e.target.value)}
                                  className={`${inputCls} mt-2`}
                                  placeholder="Type your category (e.g., Software Engineering)"
                                  autoFocus
                                />
                              )}
                            </div>
                            <div>
                              <label className={labelCls}>Industry *</label>
                              <select
                                value={formData.industry || 'Information Technology'}
                                onChange={e => { setFormData({ ...formData, industry: e.target.value }); if (e.target.value !== 'Other') setCustomIndustry(''); }}
                                className={inputCls}
                              >
                                {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                              </select>
                              {formData.industry === 'Other' && (
                                <input
                                  type="text" value={customIndustry}
                                  onChange={e => setCustomIndustry(e.target.value)}
                                  className={`${inputCls} mt-2`}
                                  placeholder="Type your industry (e.g., SaaS / Enterprise AI)"
                                />
                              )}
                            </div>
                          </div>
                          <div><label className={labelCls}>Description *</label><textarea value={formData.description || ''} onChange={e => setFormData({ ...formData, description: e.target.value })} rows={4} className={inputCls} placeholder="Provide a detailed description of the job role..." /></div>
                        </div>
                      )}
                    </div>

                    {/* Location & Compensation */}
                    <div className="border border-gray-100 dark:border-gray-700 rounded-2xl overflow-hidden">
                      <SectionHeader sectionKey="salary" title="Location & Compensation" icon={IndianRupee} color="bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400" />
                      {expandedSections.includes('salary') && (
                        <div className="px-4 pb-4 space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div><label className={labelCls}>Location *</label><input type="text" value={formData.location || ''} onChange={e => setFormData({ ...formData, location: e.target.value })} className={inputCls} placeholder="e.g., Bangalore, Karnataka" /></div>
                            <div><label className={labelCls}>Location Type *</label><select value={formData.locationType || 'onsite'} onChange={e => setFormData({ ...formData, locationType: e.target.value as any })} className={inputCls}><option value="onsite">On-site</option><option value="remote">Remote</option><option value="hybrid">Hybrid</option></select></div>
                          </div>
                          {/* Salary Not Disclosed toggle */}
                          <label className="flex items-center gap-3 cursor-pointer p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl">
                            <input
                              type="checkbox"
                              checked={salaryNotDisclosed}
                              onChange={e => {
                                setSalaryNotDisclosed(e.target.checked);
                                if (e.target.checked) setFormData({ ...formData, salaryMin: undefined, salaryMax: undefined });
                              }}
                              className="w-4 h-4 text-amber-600 border-gray-300 rounded focus:ring-amber-500"
                            />
                            <div>
                              <span className="text-sm font-semibold text-amber-800 dark:text-amber-200">Salary / Stipend Not Disclosed</span>
                              <p className="text-xs text-amber-600 dark:text-amber-400">Company hasn't mentioned compensation — students will see "Not Disclosed"</p>
                            </div>
                          </label>
                          {!salaryNotDisclosed && (
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                              <div><label className={labelCls}>Min Salary</label><input type="number" value={formData.salaryMin || ''} onChange={e => setFormData({ ...formData, salaryMin: e.target.value ? Number(e.target.value) : undefined })} className={inputCls} placeholder="500000" /></div>
                              <div><label className={labelCls}>Max Salary</label><input type="number" value={formData.salaryMax || ''} onChange={e => setFormData({ ...formData, salaryMax: e.target.value ? Number(e.target.value) : undefined })} className={inputCls} placeholder="1000000" /></div>
                              <div><label className={labelCls}>Salary Type</label><select value={formData.salaryType || 'monthly'} onChange={e => setFormData({ ...formData, salaryType: e.target.value as any })} className={inputCls}><option value="monthly">Monthly</option><option value="yearly">Yearly</option><option value="hourly">Hourly</option><option value="stipend">Stipend</option></select></div>
                              <div><label className={labelCls}>Currency</label><select value={formData.currency || 'INR'} onChange={e => setFormData({ ...formData, currency: e.target.value })} className={inputCls}><option value="INR">INR (₹)</option><option value="USD">USD ($)</option></select></div>
                            </div>
                          )}
                          {/* PPO Offer Field */}
                          <div className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-xl border border-indigo-100 dark:border-indigo-800">
                            <div className="flex items-center gap-2 mb-2"><Award size={16} className="text-indigo-600 dark:text-indigo-400" /><label className="text-xs font-bold text-indigo-700 dark:text-indigo-300 uppercase tracking-wide">Full-time Offer (PPO) \u2014 for Internships</label></div>
                            <input type="text" value={formData.ppoOffer || ''} onChange={e => setFormData({ ...formData, ppoOffer: e.target.value })} className="w-full px-4 py-2.5 bg-white dark:bg-gray-900 border border-indigo-200 dark:border-indigo-700 rounded-xl focus:ring-2 focus:ring-indigo-500 text-sm" placeholder="e.g., Performance-based PPO \u2014 12 LPA + ESOP" />
                            <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-1.5">Shown to students so they know the full-time package available after internship completion</p>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div><label className={labelCls}>Experience *</label><select value={formData.experience || '0-1 years'} onChange={e => setFormData({ ...formData, experience: e.target.value })} className={inputCls}>{EXPERIENCE_LEVELS.map(e => <option key={e} value={e}>{e}</option>)}</select></div>
                            <div>
                              <label className={labelCls}>Openings</label>
                              <label className="flex items-center gap-2 mb-1.5 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={!formData.openings || formData.openings === 0}
                                  onChange={e => setFormData({ ...formData, openings: e.target.checked ? 0 : 1 })}
                                  className="w-4 h-4 text-gray-500 border-gray-300 rounded focus:ring-gray-400"
                                />
                                <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">Not specified by company</span>
                              </label>
                              {formData.openings !== 0 && formData.openings !== undefined && (
                                <input type="number" min="1" value={formData.openings || 1} onChange={e => setFormData({ ...formData, openings: Number(e.target.value) })} className={inputCls} />
                              )}
                            </div>
                            <div><label className={labelCls}>Duration (internships)</label><input type="text" value={formData.duration || ''} onChange={e => setFormData({ ...formData, duration: e.target.value })} className={inputCls} placeholder="e.g., 3 months" /></div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Requirements & Skills */}
                    <div className="border border-gray-100 dark:border-gray-700 rounded-2xl overflow-hidden">
                      <SectionHeader sectionKey="requirements" title="Requirements & Skills" icon={Target} color="bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400" />
                      {expandedSections.includes('requirements') && (
                        <div className="px-4 pb-4 space-y-5">
                          <ArrayField label="Responsibilities" field="responsibilities" placeholder="Add a responsibility and press Enter" bulletColor="bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400" />
                          <ArrayField label="Requirements" field="requirements" placeholder="Add a requirement and press Enter" bulletColor="bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400" />
                          <ArrayField label="Skills Required" field="skills" placeholder="Add a skill (e.g., JavaScript, Python)" asPills={true} />
                          <ArrayField label="Benefits" field="benefits" placeholder="Add a benefit (e.g., Health Insurance)" bulletColor="bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400" />
                        </div>
                      )}
                    </div>

                    {/* Status & Settings */}
                    <div className="border border-gray-100 dark:border-gray-700 rounded-2xl overflow-hidden">
                      <SectionHeader sectionKey="details" title="Status & Settings" icon={AlertCircle} color="bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400" />
                      {expandedSections.includes('details') && (
                        <div className="px-4 pb-4 space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div><label className={labelCls}>Status</label><select value={formData.status || 'draft'} onChange={e => setFormData({ ...formData, status: e.target.value as any })} className={inputCls}><option value="draft">Draft</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="closed">Closed</option></select></div>
                            <div>
                              <label className={labelCls}>Application Deadline</label>
                              <label className="flex items-center gap-2 mb-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={formData.applicationDeadline === 'rolling' || !formData.applicationDeadline}
                                  onChange={e => {
                                    if (e.target.checked) setFormData({ ...formData, applicationDeadline: 'rolling' });
                                    else setFormData({ ...formData, applicationDeadline: '' });
                                  }}
                                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                />
                                <span className="text-xs text-blue-700 dark:text-blue-300 font-medium">Rolling basis / No fixed deadline</span>
                              </label>
                              {formData.applicationDeadline && formData.applicationDeadline !== 'rolling' && (
                                <input
                                  type="date"
                                  value={formData.applicationDeadline ? new Date(formData.applicationDeadline).toISOString().split('T')[0] : ''}
                                  onChange={e => setFormData({ ...formData, applicationDeadline: e.target.value })}
                                  className={inputCls}
                                />
                              )}
                              {(!formData.applicationDeadline || formData.applicationDeadline === 'rolling') && (
                                <button
                                  type="button"
                                  onClick={() => setFormData({ ...formData, applicationDeadline: new Date().toISOString().split('T')[0] })}
                                  className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline mt-1"
                                >
                                  + Set a specific date instead
                                </button>
                              )}
                            </div>
                            <div><label className={labelCls}>Start Date</label><input type="date" value={formData.startDate ? new Date(formData.startDate).toISOString().split('T')[0] : ''} onChange={e => setFormData({ ...formData, startDate: e.target.value })} className={inputCls} /></div>
                          </div>
                          <div className="flex items-center gap-6">
                            <label className="flex items-center gap-2.5 cursor-pointer"><input type="checkbox" checked={formData.isFeatured || false} onChange={e => setFormData({ ...formData, isFeatured: e.target.checked })} className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500" /><span className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1"><Star size={14} className="text-amber-500" />Featured Job</span></label>
                            <label className="flex items-center gap-2.5 cursor-pointer"><input type="checkbox" checked={formData.isUrgent || false} onChange={e => setFormData({ ...formData, isUrgent: e.target.checked })} className="w-4 h-4 text-red-500 border-gray-300 rounded focus:ring-red-500" /><span className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1"><Zap size={14} className="text-red-500" />Urgent Hiring</span></label>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div><label className={labelCls}>Contact Email</label><input type="email" value={formData.contactEmail || ''} onChange={e => setFormData({ ...formData, contactEmail: e.target.value })} className={inputCls} placeholder="hr@company.com" /></div>
                            <div><label className={labelCls}>External Apply Link</label><input type="url" value={formData.applyLink || ''} onChange={e => setFormData({ ...formData, applyLink: e.target.value })} className={inputCls} placeholder="https://careers.company.com/apply" /></div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Custom Fields */}
                    <div className="border border-gray-100 dark:border-gray-700 rounded-2xl overflow-hidden">
                      <button type="button" onClick={() => toggleSection('customFields')} className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-teal-100 dark:bg-teal-900/40 text-teal-600 dark:text-teal-400 flex items-center justify-center"><LayoutList size={16} /></div>
                          <span className="font-semibold text-gray-800 dark:text-white">Custom Fields</span>
                          <span className="text-xs bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 px-2 py-0.5 rounded-full">Company-specific info</span>
                          {((formData.customFields as any[]) || []).length > 0 && <span className="text-xs bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full">{((formData.customFields as any[]) || []).length} added</span>}
                        </div>
                        {expandedSections.includes('customFields') ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
                      </button>
                      {expandedSections.includes('customFields') && (
                        <div className="px-4 pb-4 space-y-4">
                          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">Add company-specific details \u2014 e.g. <em>CGPA Requirement</em>, <em>Bond Period</em>, <em>Interview Rounds</em>. Shown to students in a dedicated section.</p>
                          {((formData.customFields as { label: string; value: string }[]) || []).length > 0 && (
                            <div className="space-y-2">
                              {((formData.customFields as { label: string; value: string }[]) || []).map((field, i) => (
                                <div key={i} className="flex items-center gap-3 p-3 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 rounded-xl group">
                                  <div className="flex-1 grid grid-cols-2 gap-3">
                                    <div><p className="text-xs font-bold text-indigo-500 uppercase tracking-wide mb-0.5">Label</p><p className="text-sm font-semibold text-gray-800 dark:text-white">{field.label}</p></div>
                                    <div><p className="text-xs font-bold text-indigo-500 uppercase tracking-wide mb-0.5">Value</p><p className="text-sm text-gray-700 dark:text-gray-200">{field.value}</p></div>
                                  </div>
                                  <button type="button" onClick={() => removeCustomField(i)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors opacity-0 group-hover:opacity-100"><X size={16} /></button>
                                </div>
                              ))}
                            </div>
                          )}
                          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 space-y-3">
                            <p className="text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wide">Add a field</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div><label className={labelCls}>Label</label><input type="text" value={newFieldLabel} onChange={e => setNewFieldLabel(e.target.value)} onKeyDown={e => e.key === 'Enter' && addCustomField()} className={inputCls} placeholder="e.g. CGPA Requirement" /></div>
                              <div><label className={labelCls}>Value</label><input type="text" value={newFieldValue} onChange={e => setNewFieldValue(e.target.value)} onKeyDown={e => e.key === 'Enter' && addCustomField()} className={inputCls} placeholder="e.g. 7.5 or above" /></div>
                            </div>
                            <button type="button" onClick={addCustomField} disabled={!newFieldLabel.trim() || !newFieldValue.trim()} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-xl text-sm font-medium transition-colors"><PlusCircle size={16} />Add Field</button>
                            <div>
                              <p className="text-xs text-gray-400 dark:text-gray-500 mb-2">Quick suggestions:</p>
                              <div className="flex flex-wrap gap-2">
                                {[{ label: 'CGPA Requirement', value: '7.5+' },{ label: 'Bond Period', value: '2 years' },{ label: 'Interview Rounds', value: '3' },{ label: 'Work Timings', value: '9 AM \u2013 6 PM' },{ label: 'Graduation Batch', value: '2025 / 2026' }].map(s => (
                                  <button key={s.label} type="button" onClick={() => { setNewFieldLabel(s.label); setNewFieldValue(s.value); }} className="text-xs px-2.5 py-1 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 rounded-full hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">{s.label}</button>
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
                <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 flex-shrink-0">
                  <button onClick={() => setShowModal(false)} className="px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">Cancel</button>
                  <button onClick={handleSaveJob} className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all font-medium text-sm shadow-sm"><Save size={16} />{modalMode === 'create' ? 'Create Job' : 'Save Changes'}</button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Application Review Modal */}
      <AnimatePresence>
        {showApplicationModal && selectedApplication && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setShowApplicationModal(false)}>
            <motion.div initial={{ scale: 0.94, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.94, opacity: 0, y: 20 }} transition={{ type: 'spring', stiffness: 300, damping: 25 }} className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-gray-800 dark:to-gray-800 flex-shrink-0">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Review Application</h2>
                <button onClick={() => setShowApplicationModal(false)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 transition-colors"><X size={20} /></button>
              </div>
              <div className="p-6 overflow-y-auto flex-1 space-y-5">
                <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center flex-shrink-0"><span className="text-2xl font-bold text-white">{selectedApplication.applicantName.charAt(0)}</span></div>
                  <div>
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white">{selectedApplication.applicantName}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1"><Mail size={13} />{selectedApplication.applicantEmail}</p>
                    {selectedApplication.applicantPhone && <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1"><Phone size={13} />{selectedApplication.applicantPhone}</p>}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-50 dark:bg-gray-900/50 rounded-xl"><p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Applied For</p><p className="font-semibold text-sm text-gray-900 dark:text-white">{selectedApplication.job?.title}</p><p className="text-xs text-gray-500 dark:text-gray-400">{selectedApplication.job?.company}</p></div>
                  <div className="p-3 bg-gray-50 dark:bg-gray-900/50 rounded-xl"><p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Experience</p><p className="font-semibold text-sm text-gray-900 dark:text-white">{selectedApplication.experience}</p></div>
                  {selectedApplication.college && <div className="p-3 bg-gray-50 dark:bg-gray-900/50 rounded-xl"><p className="text-xs text-gray-500 dark:text-gray-400 mb-1">College</p><p className="font-semibold text-sm text-gray-900 dark:text-white">{selectedApplication.college}</p></div>}
                  {selectedApplication.graduationYear && <div className="p-3 bg-gray-50 dark:bg-gray-900/50 rounded-xl"><p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Graduation Year</p><p className="font-semibold text-sm text-gray-900 dark:text-white">{selectedApplication.graduationYear}</p></div>}
                </div>
                {selectedApplication.skills.length > 0 && (<div><p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Skills</p><div className="flex flex-wrap gap-2">{selectedApplication.skills.map((s, i) => <span key={i} className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-xs font-medium border border-indigo-100 dark:border-indigo-800">{s}</span>)}</div></div>)}
                {selectedApplication.coverLetter && (<div><p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Cover Letter</p><p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap bg-gray-50 dark:bg-gray-900/50 rounded-xl p-3">{selectedApplication.coverLetter}</p></div>)}
                {selectedApplication.resumeUrl && (<a href={selectedApplication.resumeUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 transition-colors"><FileText size={16} />View Resume<ArrowUpRight size={14} /></a>)}
                <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
                  <p className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-3">Update Status</p>
                  <div className="flex flex-wrap gap-2">
                    {['reviewing', 'shortlisted', 'interviewed', 'offered', 'hired', 'rejected'].map(status => {
                      const sc = getStatusConfig(status);
                      return <button key={status} onClick={() => handleUpdateApplicationStatus(selectedApplication.id, status)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors capitalize ${selectedApplication.status === status ? 'bg-indigo-600 text-white shadow-sm' : `${sc.bg} ${sc.text} hover:opacity-80`}`}>{status}</button>;
                    })}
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
