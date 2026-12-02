import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  FileQuestion,
  ThumbsUp,
  Plus,
  Search,
  Filter,
  Clock,
  CheckCircle2,
  Loader2,
  AlertCircle,
  ChevronDown,
  X,
  Send,
  TrendingUp,
  BookOpen,
  GraduationCap,
  Layers,
} from 'lucide-react';
import { getSEOMetadata, useSEO } from '../seo';
import { PAPERS_API_BASE_URL } from '../config/apiBaseUrl';

// ─── Types ────────────────────────────────────────────────────────────────────
type RequestStatus = 'pending' | 'in_progress' | 'fulfilled' | 'rejected';
type SortMode = 'upvotes' | 'createdAt';

interface PaperRequest {
  id: string;
  title: string;
  examName?: string;
  subject?: string;
  year?: number;
  categorySlug?: string;
  description?: string;
  status: RequestStatus;
  upvotes: number;
  hasUpvoted?: boolean;
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

interface Pagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const STATUS_CONFIG: Record<
  RequestStatus,
  { label: string; color: string; bg: string; icon: React.ReactNode }
> = {
  pending: {
    label: 'Pending',
    color: 'text-yellow-700 dark:text-yellow-300',
    bg: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800',
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  in_progress: {
    label: 'In Progress',
    color: 'text-blue-700 dark:text-blue-300',
    bg: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
    icon: <Loader2 className="w-3.5 h-3.5 animate-spin" />,
  },
  fulfilled: {
    label: 'Fulfilled ✓',
    color: 'text-green-700 dark:text-green-300',
    bg: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  rejected: {
    label: 'Rejected',
    color: 'text-red-700 dark:text-red-300',
    bg: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
    icon: <X className="w-3.5 h-3.5" />,
  },
};

const POPULAR_EXAMS = [
  'JEE Main', 'JEE Advanced', 'NEET', 'GATE', 'CAT', 'UPSC CSE',
  'SSC CGL', 'IBPS PO', 'CLAT', 'NIFT', 'BITSAT', 'CUET',
];

function timeAgo(dateStr: string): string {
  const secs = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (secs < 60) return 'just now';
  if (secs < 3600) return `${Math.floor(secs / 60)}m ago`;
  if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`;
  if (secs < 604800) return `${Math.floor(secs / 86400)}d ago`;
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

// ─── Component ────────────────────────────────────────────────────────────────
const PaperRequestBoardPage: React.FC = () => {
  useSEO(getSEOMetadata('/paper-requests'));

  // State
  const [requests, setRequests] = useState<PaperRequest[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasFetched, setHasFetched] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<RequestStatus | 'all'>('pending');
  const [sortMode, setSortMode] = useState<SortMode>('upvotes');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewRequestForm, setShowNewRequestForm] = useState(false);
  const [upvotingId, setUpvotingId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Form state
  const [form, setForm] = useState({
    title: '',
    examName: '',
    subject: '',
    year: '',
    description: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ─── Fetch requests ────────────────────────────────────────────────────────
  const fetchRequests = useCallback(async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const params: Record<string, string | number> = {
        status: statusFilter,
        sort: sortMode,
        page: currentPage,
        limit: 12,
      };

      const response = await axios.get(`${PAPERS_API_BASE_URL}/papers/requests/list`, {
        params,
        timeout: 10000,
      });

      if (response.data.success) {
        let data: PaperRequest[] = response.data.data.requests;

        // Client-side search filter
        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          data = data.filter(
            (r) =>
              r.title.toLowerCase().includes(q) ||
              r.examName?.toLowerCase().includes(q) ||
              r.subject?.toLowerCase().includes(q),
          );
        }

        setRequests(data);
        setPagination(response.data.data.pagination);
      } else {
        setRequests([]);
        setFetchError('Community paper requests are temporarily unavailable.');
      }
    } catch (err) {
      setRequests([]);
      setFetchError('Community paper requests are temporarily unavailable. Please try again shortly.');
    } finally {
      setIsLoading(false);
      setHasFetched(true);
    }
  }, [statusFilter, sortMode, currentPage, searchQuery]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  // ─── Upvote ───────────────────────────────────────────────────────────────
  const handleUpvote = async (requestId: string) => {
    if (upvotingId) return;
    setUpvotingId(requestId);

    const token = localStorage.getItem('token');
    try {
      const response = await axios.post(
        `${PAPERS_API_BASE_URL}/papers/requests/${requestId}/upvote`,
        {},
        { headers: token ? { Authorization: `Bearer ${token}` } : {} },
      );

      if (response.data.success) {
        const { upvotes, hasUpvoted } = response.data.data;
        setRequests((prev) =>
          prev.map((r) =>
            r.id === requestId ? { ...r, upvotes, hasUpvoted } : r,
          ),
        );
      }
    } catch {
      toast.error('Failed to upvote. Please try again.');
    } finally {
      setUpvotingId(null);
    }
  };

  // ─── Submit new request ───────────────────────────────────────────────────
  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || form.title.trim().length < 5) {
      toast.error('Title must be at least 5 characters');
      return;
    }

    setIsSubmitting(true);
    const token = localStorage.getItem('token');
    try {
      const response = await axios.post(
        `${PAPERS_API_BASE_URL}/papers/requests`,
        {
          title: form.title.trim(),
          examName: form.examName.trim() || undefined,
          subject: form.subject.trim() || undefined,
          year: form.year ? parseInt(form.year) : undefined,
          description: form.description.trim() || undefined,
        },
        { headers: token ? { Authorization: `Bearer ${token}` } : {} },
      );

      if (response.data.success) {
        toast.success('📄 Your request has been submitted! Others can now upvote it.');
        setForm({ title: '', examName: '', subject: '', year: '', description: '' });
        setShowNewRequestForm(false);
        // Prepend the new request to the top
        setRequests((prev) => [response.data.data, ...prev]);
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to submit request';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50/30 to-purple-50/50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      {/* Hero */}
      <div className="bg-gradient-to-r from-violet-700 via-purple-700 to-fuchsia-700 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-white dark:bg-gray-800/20 rounded-2xl flex items-center justify-center">
                  <FileQuestion className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold">Paper Request Board</h1>
                  <p className="text-violet-200 text-sm mt-1">
                    Vote for question papers you need — most-voted get uploaded first
                  </p>
                </div>
              </div>
              <button
                id="new-request-btn"
                onClick={() => setShowNewRequestForm(true)}
                className="flex items-center gap-2 px-5 py-3 bg-white dark:bg-gray-800 text-violet-700 dark:text-violet-300 rounded-xl font-semibold hover:shadow-lg transition-all whitespace-nowrap self-start sm:self-auto"
              >
                <Plus className="w-5 h-5" />
                Request a Paper
              </button>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-4 mt-8">
              {[
                { icon: <Layers className="w-5 h-5" />, label: 'Total Requests', value: pagination?.totalItems?.toString() || '—' },
                { icon: <TrendingUp className="w-5 h-5" />, label: 'Top Upvotes', value: requests.length > 0 ? Math.max(...requests.map(r => r.upvotes)).toString() : '—' },
                { icon: <CheckCircle2 className="w-5 h-5" />, label: 'Fulfilled', value: '—' },
              ].map((s, i) => (
                <div key={i} className="bg-white dark:bg-gray-800/10 backdrop-blur rounded-xl p-4">
                  <div className="flex items-center gap-2 text-violet-200 mb-1">
                    {s.icon}
                    <span className="text-xs">{s.label}</span>
                  </div>
                  <p className="text-xl font-bold">{s.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-5 mb-8">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                id="request-search"
                type="text"
                placeholder="Search requests... (JEE 2023, NEET Physics, GATE CS)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent placeholder-gray-400"
              />
            </div>

            {/* Sort */}
            <div className="relative flex-shrink-0">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="pl-9 pr-8 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 appearance-none cursor-pointer"
              >
                <option value="upvotes">Most Upvoted</option>
                <option value="createdAt">Newest First</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Status tabs */}
          <div className="flex flex-wrap gap-2 mt-4">
            {(['all', 'pending', 'in_progress', 'fulfilled'] as const).map((s) => {
              const cfg = s === 'all' ? null : STATUS_CONFIG[s];
              const isActive = statusFilter === s;
              return (
                <button
                  key={s}
                  onClick={() => { setStatusFilter(s); setCurrentPage(1); }}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium border dark:border-gray-700 transition-all ${
                    isActive
                      ? 'bg-violet-600 text-white border-violet-600 shadow-md'
                      : `${s === 'all' ? 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400' : `${cfg?.bg} ${cfg?.color} border dark:border-gray-700`} hover:shadow-sm`
                  }`}
                >
                  {cfg?.icon}
                  {s === 'all' ? 'All' : STATUS_CONFIG[s].label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Popular exam shortcuts */}
        <div className="mb-6">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            Quick search by exam:
          </p>
          <div className="flex flex-wrap gap-2">
            {POPULAR_EXAMS.map((exam) => (
              <button
                key={exam}
                onClick={() => setSearchQuery(exam)}
                className={`px-3 py-1 text-xs rounded-lg border dark:border-gray-700 transition-all ${
                  searchQuery === exam
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:border-violet-300 dark:border-violet-700 dark:hover:border-violet-700 hover:text-violet-600 dark:hover:text-violet-300 dark:text-violet-400 dark:hover:text-violet-400'
                }`}
              >
                {exam}
              </button>
            ))}
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="px-3 py-1 text-xs rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border dark:border-gray-700 border-red-200 dark:border-red-800 flex items-center gap-1"
              >
                <X className="w-3 h-3" />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Requests Grid */}
        <div data-dynamic-region="true">
        {!hasFetched || isLoading ? (
          <div className="min-h-[500px] grid sm:grid-cols-2 gap-4" aria-hidden="true">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl p-5 animate-pulse border dark:border-gray-700 border-gray-100 dark:border-gray-700">
                <div className="flex gap-4">
                  <div className="w-14 h-16 bg-gray-200 dark:bg-gray-700 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                    <div className="h-3 bg-gray-100 dark:bg-gray-600 rounded w-1/2" />
                    <div className="h-3 bg-gray-100 dark:bg-gray-600 rounded w-1/3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : fetchError ? (
          <div className="text-center py-16 px-6 bg-amber-50 dark:bg-amber-950/30 rounded-2xl border border-amber-200 dark:border-amber-800">
            <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2">
              Community Paper Request Board Temporarily Unavailable
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 max-w-md mx-auto mb-5">
              {fetchError} You can still browse verified exam guides and study resources in the meantime.
            </p>
            <button
              type="button"
              onClick={fetchRequests}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-medium transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : requests.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 border-gray-100 dark:border-gray-700">
            <FileQuestion className="w-16 h-16 text-gray-300 dark:text-gray-600 dark:text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-400 mb-2">
              No requests found
            </h3>
            <p className="text-sm text-gray-400 dark:text-gray-500 dark:text-gray-400 mb-6">
              {searchQuery ? `No results for "${searchQuery}"` : "Be the first to request a paper!"}
            </p>
            <button
              onClick={() => setShowNewRequestForm(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-violet-600 text-white rounded-xl font-medium hover:bg-violet-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Request a Paper
            </button>
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 gap-4">
              <AnimatePresence mode="popLayout">
                {requests.map((req, i) => {
                  const statusCfg = STATUS_CONFIG[req.status];
                  const isUpvoting = upvotingId === req.id;

                  return (
                    <div key={req.id} className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-soft hover:shadow-md transition-all p-5 flex gap-4">
                      {/* Upvote Column */}
                      <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
                        <button
                          id={`upvote-${req.id}`}
                          onClick={() => handleUpvote(req.id)}
                          disabled={isUpvoting}
                          className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl border-2 transition-all min-w-[52px] ${
                            req.hasUpvoted
                              ? 'bg-violet-600 border-violet-600 text-white shadow-md shadow-violet-500/25'
                              : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-violet-300 dark:border-violet-700 dark:hover:border-violet-700 hover:text-violet-600 dark:hover:text-violet-300 dark:text-violet-400 dark:hover:text-violet-400'
                          }`}
                        >
                          {isUpvoting ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <ThumbsUp className={`w-4 h-4 ${req.hasUpvoted ? 'fill-white' : ''}`} />
                          )}
                          <span className="text-sm font-bold">{req.upvotes}</span>
                        </button>
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h3 className="text-sm font-semibold text-gray-800 dark:text-white leading-snug line-clamp-2">
                            {req.title}
                          </h3>
                          <span
                            className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border dark:border-gray-700 flex-shrink-0 ${statusCfg.bg} ${statusCfg.color}`}
                          >
                            {statusCfg.icon}
                            {statusCfg.label}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-gray-400 mb-2">
                          {req.examName && (
                            <span className="flex items-center gap-1">
                              <GraduationCap className="w-3 h-3" />
                              {req.examName}
                            </span>
                          )}
                          {req.subject && (
                            <span className="flex items-center gap-1">
                              <BookOpen className="w-3 h-3" />
                              {req.subject}
                            </span>
                          )}
                          {req.year && <span>📅 {req.year}</span>}
                        </div>

                        {req.description && (
                          <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-2">
                            {req.description}
                          </p>
                        )}

                        {req.adminNote && req.status === 'fulfilled' && (
                          <p className="text-xs text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 rounded-lg px-2 py-1 mb-2">
                            📎 {req.adminNote}
                          </p>
                        )}

                        <div className="flex items-center justify-between gap-2 text-[10px] text-gray-400 dark:text-gray-500">
                          <span>{timeAgo(req.createdAt)}</span>
                          <a
                            href={`/corrections?type=ugc-report&source=paper-request&id=${encodeURIComponent(String(req.id))}`}
                            className="hover:text-rose-600 dark:hover:text-rose-400 underline"
                          >
                            Report
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </AnimatePresence>
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-8">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 rounded-lg border dark:border-gray-700 border-gray-200 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Page {currentPage} of {pagination.totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(Math.min(pagination.totalPages, currentPage + 1))}
                  disabled={currentPage === pagination.totalPages}
                  className="px-4 py-2 rounded-lg border dark:border-gray-700 border-gray-200 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
        </div>
      </div>

      {/* ─── New Request Modal ─────────────────────────────────────────────── */}
      <AnimatePresence>
        {showNewRequestForm && (
          <>
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" onClick={() => setShowNewRequestForm(false)}
            />
            <div className="fixed inset-x-4 top-1/2 -translate-y-1/2 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-lg z-50 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden">
              {/* Modal header */}
              <div className="bg-gradient-to-r from-violet-600 to-purple-600 p-5 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileQuestion className="w-6 h-6" />
                    <h2 className="font-bold text-lg">Request a Question Paper</h2>
                  </div>
                  <button
                    onClick={() => setShowNewRequestForm(false)}
                    className="p-1.5 bg-white dark:bg-gray-800/20 hover:bg-white dark:bg-gray-800/30 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-violet-200 text-sm mt-2">
                  Community upvotes decide upload priority. Most-voted papers get added first.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmitRequest} className="p-5 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Request Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="request-title"
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g., JEE Main 2023 January Session 1 Paper"
                    className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent placeholder-gray-400"
                    required
                    minLength={5}
                  />
                  <p className="text-xs text-gray-400 mt-1">Min 5 characters. Be specific!</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                      Exam Name
                    </label>
                    <input
                      type="text"
                      value={form.examName}
                      onChange={(e) => setForm({ ...form, examName: e.target.value })}
                      placeholder="e.g., JEE Main"
                      list="exam-suggestions"
                      className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent placeholder-gray-400"
                    />
                    <datalist id="exam-suggestions">
                      {POPULAR_EXAMS.map(e => <option key={e} value={e} />)}
                    </datalist>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                      Subject
                    </label>
                    <input
                      type="text"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      placeholder="e.g., Physics"
                      className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent placeholder-gray-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                    Year
                  </label>
                  <input
                    type="number"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    placeholder="e.g., 2023"
                    min={1990}
                    max={new Date().getFullYear()}
                    className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent placeholder-gray-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                    Additional Details <span className="text-gray-400">(optional)</span>
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Any specific details — shift, region, paper code, or why this paper matters..."
                    rows={3}
                    className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent placeholder-gray-400 resize-none"
                  />
                </div>

                {/* Note */}
                <div className="flex items-start gap-2 p-3 bg-violet-50 dark:bg-violet-900/20 rounded-xl border dark:border-gray-700 border-violet-200 dark:border-violet-800">
                  <AlertCircle className="w-4 h-4 text-violet-600 dark:text-violet-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-violet-700 dark:text-violet-300">
                    Your request starts with 1 upvote. Encourage others to upvote if they need the same paper!
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowNewRequestForm(false)}
                    className="flex-1 py-2.5 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    id="submit-request-btn"
                    type="submit"
                    disabled={isSubmitting || !form.title.trim()}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    {isSubmitting ? 'Submitting...' : 'Submit Request'}
                  </button>
                </div>
              </form>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PaperRequestBoardPage;
