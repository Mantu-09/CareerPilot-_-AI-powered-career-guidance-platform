import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, ThumbsUp, ChevronDown, ChevronUp, Loader2,
  CheckCircle, AlertCircle, TrendingUp, FileText, X
} from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../config/apiBaseUrl';

const PAPERS_API = process.env.REACT_APP_PAPERS_API_URL || `${API_BASE_URL}/api`;

const api = axios.create({ baseURL: PAPERS_API });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

interface PaperRequestItem {
  id: string;
  title: string;
  examName?: string;
  subject?: string;
  year?: number;
  categorySlug?: string;
  description?: string;
  upvotes: number;
  status: 'pending' | 'in_progress' | 'fulfilled' | 'rejected';
  adminNote?: string;
  hasUpvoted: boolean;
  createdAt: string;
}

// ─── Status pill ───────────────────────────────────────────────────────────────
const StatusPill: React.FC<{ status: string }> = ({ status }) => {
  const config: Record<string, { label: string; class: string }> = {
    pending: { label: 'Requested', class: 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 dark:bg-gray-700 dark:text-gray-300' },
    in_progress: { label: '🔄 In Progress', class: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 dark:bg-blue-900/40 dark:text-blue-300' },
    fulfilled: { label: '✅ Available', class: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-300' },
    rejected: { label: 'Not Available', class: 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 dark:bg-red-900/40 dark:text-red-400' },
  };
  const c = config[status] || config.pending;
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${c.class}`}>
      {c.label}
    </span>
  );
};

// ─── Request Form Modal ────────────────────────────────────────────────────────
const RequestFormModal: React.FC<{
  onClose: () => void;
  onSubmitted: (req: PaperRequestItem) => void;
}> = ({ onClose, onSubmitted }) => {
  const [form, setForm] = useState({
    title: '', examName: '', subject: '', year: '', categorySlug: '', description: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const setField = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || form.title.trim().length < 5) {
      setError('Please enter a descriptive title (at least 5 characters)');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/requests', {
        ...form,
        year: form.year ? Number(form.year) : undefined,
      });
      onSubmitted(res.data.data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to submit request. Please try again.');
    }
    setLoading(false);
  };

  const inputClass = "w-full px-4 py-2.5 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder-gray-400 dark:placeholder-gray-500";

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 25 }}
        className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b dark:border-gray-700 border-gray-100 dark:border-gray-800">
          <div>
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">Request a Paper</h2>
            <p className="text-xs text-gray-400 mt-0.5">Tell us what you need — community upvotes help us prioritize</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-300">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
              What paper do you need? *
            </label>
            <input ref={inputRef} value={form.title} onChange={e => setField('title', e.target.value)}
              placeholder="e.g. NEET 2019 Biology, JEE Mains 2022 Paper 2, CBSE Class 12 Physics 2020"
              className={inputClass} />
          </div>

          {/* Exam + Year */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Exam Name</label>
              <input value={form.examName} onChange={e => setField('examName', e.target.value)}
                placeholder="JEE, NEET, UPSC…" className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Year</label>
              <input type="number" value={form.year} onChange={e => setField('year', e.target.value)}
                placeholder="2024" min="2000" max={new Date().getFullYear()}
                className={inputClass} />
            </div>
          </div>

          {/* Subject + Category */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Subject</label>
              <input value={form.subject} onChange={e => setField('subject', e.target.value)}
                placeholder="Physics, Maths…" className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Category</label>
              <select value={form.categorySlug} onChange={e => setField('categorySlug', e.target.value)}
                className={inputClass}>
                <option value="">Select…</option>
                <option value="school">School Board</option>
                <option value="college">College / University</option>
                <option value="competitive">Competitive Exam</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Additional Details</label>
            <textarea value={form.description} onChange={e => setField('description', e.target.value)}
              rows={2} placeholder="Any other info — set, shift, region, language preference…"
              className={`${inputClass} resize-none`} />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/30 border dark:border-gray-700 border-red-200 dark:border-red-800 rounded-xl text-sm text-red-700 dark:text-red-400">
              <AlertCircle size={14} /> {error}
            </div>
          )}

          <button type="submit" disabled={loading}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-60">
            {loading ? <><Loader2 size={16} className="animate-spin" /> Submitting…</> : <><Plus size={16} /> Submit Request</>}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
};

// ─── Single Request Row ────────────────────────────────────────────────────────
const RequestRow: React.FC<{
  req: PaperRequestItem;
  onUpvote: (id: string) => void;
  upvoting: boolean;
}> = ({ req, onUpvote, upvoting }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 overflow-hidden"
    >
      <div className="flex items-center gap-3 p-4">
        {/* Upvote */}
        <button
          onClick={() => !upvoting && onUpvote(req.id)}
          disabled={upvoting}
          className={`flex flex-col items-center gap-0.5 min-w-[48px] py-2 px-3 rounded-xl border-2 transition-all ${
            req.hasUpvoted
              ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400'
              : 'border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400'
          } ${upvoting ? 'opacity-50 cursor-wait' : ''}`}
        >
          <ThumbsUp size={13} className={req.hasUpvoted ? 'fill-current' : ''} />
          <span className="text-xs font-bold leading-none">{req.upvotes}</span>
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-2 flex-wrap">
            <p className="font-semibold text-gray-800 dark:text-gray-100 text-sm leading-tight">{req.title}</p>
            <StatusPill status={req.status} />
          </div>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {req.examName && <span className="text-xs text-gray-500 dark:text-gray-400">{req.examName}</span>}
            {req.subject && <span className="text-xs text-gray-400">· {req.subject}</span>}
            {req.year && <span className="text-xs text-gray-400">· {req.year}</span>}
            {req.categorySlug && (
              <span className="text-xs px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-gray-500 dark:text-gray-400">
                {req.categorySlug}
              </span>
            )}
          </div>
        </div>

        {/* Expand button */}
        {(req.description || req.adminNote) && (
          <button onClick={() => setExpanded(!expanded)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 transition-all">
            {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>
        )}
      </div>

      <AnimatePresence>
        {expanded && (req.description || req.adminNote) && (
          <motion.div
            initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-2 border-t dark:border-gray-700 border-gray-50 dark:border-gray-700 pt-3">
              {req.description && (
                <p className="text-sm text-gray-600 dark:text-gray-400">{req.description}</p>
              )}
              {req.adminNote && (
                <div className="flex items-start gap-2 bg-blue-50 dark:bg-blue-950/20 rounded-xl p-3">
                  <CheckCircle size={14} className="text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-blue-700 dark:text-blue-300">{req.adminNote}</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// ─── Main Component ────────────────────────────────────────────────────────────
const PaperRequestBoard: React.FC = () => {
  const [requests, setRequests] = useState<PaperRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [upvotingId, setUpvotingId] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [sort, setSort] = useState<'upvotes' | 'createdAt'>('upvotes');

  const loadRequests = async (sortBy = sort) => {
    setError(null);
    setLoading(true);
    try {
      const res = await api.get(`/requests/list?sort=${sortBy}&limit=20`, { timeout: 10000 });
      setRequests(res.data?.data?.requests || []);
    } catch {
      setRequests([]);
      setError('Live request board is temporarily unavailable.');
    }
    setLoading(false);
  };

  useEffect(() => { loadRequests(); },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sort]);

  const handleUpvote = async (id: string) => {
    setUpvotingId(id);
    try {
      const res = await api.post(`/requests/${id}/upvote`);
      const { upvotes, hasUpvoted } = res.data.data;
      setRequests(prev => prev.map(r => r.id === id ? { ...r, upvotes, hasUpvoted } : r));
    } catch { /* ignore */ }
    setUpvotingId(null);
  };

  const handleSubmitted = (newReq: PaperRequestItem) => {
    setShowForm(false);
    setShowSuccess(true);
    setRequests(prev => [newReq, ...prev]);
    setTimeout(() => setShowSuccess(false), 4000);
  };

  const sortedRequests = sort === 'upvotes'
    ? [...requests].sort((a, b) => b.upvotes - a.upvotes)
    : requests;

  return (
    <div className="bg-white dark:bg-gray-900 rounded-3xl border dark:border-gray-700 border-gray-100 dark:border-gray-800 overflow-hidden">
      {/* Header */}
      <div className="px-5 pt-5 pb-4 border-b dark:border-gray-700 border-gray-100 dark:border-gray-800">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center">
              <TrendingUp size={16} className="text-violet-600 dark:text-violet-400" />
            </div>
            <div>
              <h2 className="font-bold text-gray-800 dark:text-gray-100 text-base">Request a Paper</h2>
              <p className="text-xs text-gray-400">Upvote what you need — helps us prioritize uploads</p>
            </div>
          </div>
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-all">
            <Plus size={14} /> Request
          </button>
        </div>

        {/* Sort pills */}
        <div className="flex gap-2 mt-3">
          {[{ key: 'upvotes', label: '🔥 Top Voted' }, { key: 'createdAt', label: '🕐 Recent' }].map(s => (
            <button key={s.key} onClick={() => setSort(s.key as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                sort === s.key ? 'bg-indigo-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
              }`}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Success banner */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
            className="overflow-hidden">
            <div className="mx-5 mt-4 flex items-center gap-3 p-4 bg-emerald-50 dark:bg-emerald-950/30 border dark:border-gray-700 border-emerald-200 dark:border-emerald-800 rounded-2xl">
              <CheckCircle size={20} className="text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">Request submitted! 🎉</p>
                <p className="text-xs text-emerald-600 dark:text-emerald-400">You've been auto-upvoted. Share this page to get more votes!</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Request list */}
      <div className="p-4 space-y-3 max-h-[460px] overflow-y-auto">
        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 size={24} className="animate-spin text-indigo-500" />
          </div>
        ) : error ? (
          <div className="text-center py-8 px-4 bg-slate-50 dark:bg-gray-800/60 rounded-2xl border border-slate-200 dark:border-gray-700">
            <AlertCircle size={26} className="mx-auto mb-2 text-amber-500" />
            <p className="text-sm font-medium text-gray-700 dark:text-gray-200 mb-3">{error}</p>
            <button
              type="button"
              onClick={() => loadRequests(sort)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold transition-colors"
            >
              Retry
            </button>
          </div>
        ) : sortedRequests.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            <FileText size={28} className="mx-auto mb-3 opacity-40" />
            <p className="text-sm">No requests yet. Be the first!</p>
          </div>
        ) : (
          sortedRequests.map(req => (
            <RequestRow key={req.id} req={req} onUpvote={handleUpvote} upvoting={upvotingId === req.id} />
          ))
        )}
      </div>

      {/* Form Modal */}
      <AnimatePresence>
        {showForm && (
          <RequestFormModal onClose={() => setShowForm(false)} onSubmitted={handleSubmitted} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default PaperRequestBoard;
