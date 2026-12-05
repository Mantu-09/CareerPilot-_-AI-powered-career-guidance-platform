import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Star, Plus, Edit3, Trash2, ThumbsUp, Filter, ChevronDown,
  MessageSquare, Award, TrendingUp, Sparkles, X, Check,
  AlertCircle, Loader2, BarChart3, Users, Quote, ChevronUp
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  createFeedback, getAllFeedback, updateFeedback, deleteFeedback,
  toggleHelpful, getFeedbackStats,
  type Feedback, type FeedbackCategory
} from '../services/feedbackApi';

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORIES: { value: FeedbackCategory | 'all'; label: string; emoji: string }[] = [
  { value: 'all',         label: 'All Reviews',    emoji: '🌟' },
  { value: 'general',     label: 'General',        emoji: '💬' },
  { value: 'teachers',    label: 'Teachers',       emoji: '👨‍🏫' },
  { value: 'counselors',  label: 'Counselors',     emoji: '🧭' },
  { value: 'colleges',    label: 'College Finder', emoji: '🏛️' },
  { value: 'accommodation', label: 'FindPG',        emoji: '🏠' },
  { value: 'ai-guide',    label: 'AI Guide',       emoji: '🤖' },
  { value: 'jobs',        label: 'Jobs & Internships', emoji: '💼' },
  { value: 'study-tools', label: 'Study Tools',    emoji: '📚' },
];

const SORT_OPTIONS = [
  { value: 'newest',  label: 'Most Recent' },
  { value: 'highest', label: 'Highest Rated' },
  { value: 'helpful', label: 'Most Helpful' },
] as const;

const INITIAL_FORM = { rating: 0, title: '', message: '', category: 'general' as FeedbackCategory };

// ─── Star Rating Component ────────────────────────────────────────────────────

const StarRating: React.FC<{
  value: number;
  onChange?: (v: number) => void;
  readonly?: boolean;
  size?: 'sm' | 'md' | 'lg';
}> = ({ value, onChange, readonly = false, size = 'md' }) => {
  const [hovered, setHovered] = useState(0);
  const sz = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-8 h-8' : 'w-6 h-6';
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(s => (
        <button
          key={s}
          type="button"
          disabled={readonly}
          onClick={() => onChange?.(s)}
          onMouseEnter={() => !readonly && setHovered(s)}
          onMouseLeave={() => setHovered(0)}
          className={`${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'} transition-transform`}
        >
          <Star
            className={`${sz} transition-colors ${
              s <= (hovered || value)
                ? 'text-yellow-400 fill-yellow-400'
                : 'text-gray-300 dark:text-gray-600'
            }`}
          />
        </button>
      ))}
    </div>
  );
};

// ─── Avatar Helper ────────────────────────────────────────────────────────────

const getAvatar = (name: string) => {
  const clean = (name || 'U').trim();
  const initials = clean
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('') || 'U';
  const palette = ['#4F46E5', '#0D9488', '#7C3AED', '#2563EB', '#DB2777'];
  const hash = clean.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const bg = palette[hash % palette.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="${bg}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-size="24" font-weight="700">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

// ─── Feedback Card ────────────────────────────────────────────────────────────

const FeedbackCard: React.FC<{
  fb: Feedback;
  currentUserId?: string;
  onEdit: (fb: Feedback) => void;
  onDelete: (id: string) => void;
  onHelpful: (id: string, isHelpful: boolean) => void;
}> = ({ fb, currentUserId, onEdit, onDelete, onHelpful }) => {
  const isOwner = currentUserId === fb.userId;
  const isHelpful = currentUserId ? fb.helpfulBy.includes(currentUserId) : false;
  const cat = CATEGORIES.find(c => c.value === fb.category);
  const [deleting, setDeleting] = useState(false);
  const [helpfulLoading, setHelpfulLoading] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm('Delete this review? This cannot be undone.')) return;
    setDeleting(true);
    onDelete(fb.id);
  };

  const handleHelpful = async () => {
    if (!currentUserId) return;
    setHelpfulLoading(true);
    await onHelpful(fb.id, !isHelpful);
    setHelpfulLoading(false);
  };

  const timeAgo = (dateStr: any) => {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 30) return `${days}d ago`;
    return new Date(dateStr).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
  };

  return (
    <div className={`group relative bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-lg dark:hover:shadow-gray-900/40 transition-all duration-300 ${deleting ? 'opacity-50 pointer-events-none' : ''}`}>
      {/* Owner badge */}
      {isOwner && (
        <span className="absolute top-4 right-4 text-[10px] font-semibold px-2 py-0.5 bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 rounded-full">
          Your Review
        </span>
      )}

      {/* Header */}
      <div className="flex items-start gap-3 mb-4">
        <img
          src={getAvatar(fb.userName)}
          alt={fb.userName}
          className="w-11 h-11 rounded-full object-cover flex-shrink-0 ring-2 ring-white dark:ring-gray-700"
          onError={e => { (e.target as HTMLImageElement).src = getAvatar(fb.userName); }}
        />
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900 dark:text-white text-sm truncate">{fb.userName}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{fb.userRole.replace('_', ' ')}</p>
          <div className="flex items-center gap-2 mt-1">
            <StarRating value={fb.rating} readonly size="sm" />
            <span className="text-xs text-gray-400 dark:text-gray-500">{timeAgo(fb.createdAt)}</span>
          </div>
        </div>
      </div>

      {/* Category badge */}
      <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full text-xs font-medium mb-3">
        {cat?.emoji} {cat?.label}
      </span>

      {/* Content */}
      <h3 className="font-semibold text-gray-900 dark:text-white mb-2 text-sm leading-snug">{fb.title}</h3>
      <div className="relative">
        <Quote className="absolute -top-1 -left-1 w-4 h-4 text-primary-300 dark:text-primary-600 opacity-60" />
        <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed pl-4 italic">
          {fb.message}
        </p>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-5 pt-4 border-t border-gray-100 dark:border-gray-700">
        {/* Helpful button — hidden for owner */}
        {!isOwner ? (
          <button
            onClick={handleHelpful}
            disabled={!currentUserId || helpfulLoading}
            title={!currentUserId ? 'Login to mark helpful' : ''}
            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors ${
              isHelpful
                ? 'bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300'
                : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
            } ${!currentUserId ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            {helpfulLoading
              ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
              : <ThumbsUp className="w-3.5 h-3.5" />
            }
            Helpful {fb.helpfulCount > 0 && `(${fb.helpfulCount})`}
          </button>
        ) : <div />}

        {/* Owner actions + public report link */}
        <div className="flex items-center gap-2">
          <Link
            to={`/corrections?type=ugc-report&source=feedback&id=${encodeURIComponent(String(fb.id))}`}
            className="text-xs px-2.5 py-1.5 rounded-lg text-gray-400 dark:text-gray-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors"
            title="Report abusive or inaccurate review"
          >
            Report
          </Link>
          {isOwner && (
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => onEdit(fb)}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                onClick={handleDelete}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Feedback Form Modal ──────────────────────────────────────────────────────

const FeedbackModal: React.FC<{
  mode: 'create' | 'edit';
  initial?: Partial<typeof INITIAL_FORM>;
  onSubmit: (data: typeof INITIAL_FORM) => Promise<void>;
  onClose: () => void;
}> = ({ mode, initial = {}, onSubmit, onClose }) => {
  const [form, setForm] = useState({ ...INITIAL_FORM, ...initial });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const validate = () => {
    if (!form.rating) return 'Please select a star rating';
    if (!form.title.trim()) return 'Please add a title';
    if (form.title.trim().length < 5) return 'Title must be at least 5 characters';
    if (!form.message.trim()) return 'Please write your review';
    if (form.message.trim().length < 20) return 'Review must be at least 20 characters';
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setSubmitting(true);
    setError('');
    try {
      await onSubmit(form);
      onClose();
    } catch (e: any) {
      setError(e.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-700">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {mode === 'create' ? '✍️ Write a Review' : '✏️ Edit Review'}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {mode === 'create' ? 'Share your experience with CareerPilot' : 'Update your review'}
            </p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Star rating */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Overall Rating <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-3">
              <StarRating value={form.rating} onChange={r => setForm(f => ({ ...f, rating: r }))} size="lg" />
              {form.rating > 0 && (
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][form.rating]}
                </span>
              )}
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Category <span className="text-red-500">*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.filter(c => c.value !== 'all').map(cat => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, category: cat.value as FeedbackCategory }))}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                    form.category === cat.value
                      ? 'bg-primary-600 border-primary-600 text-white shadow-sm'
                      : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-primary-400 dark:hover:border-primary-500'
                  }`}
                >
                  {cat.emoji} {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label htmlFor="feedback-title" className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Review Title <span className="text-red-500">*</span>
            </label>
            <input
              id="feedback-title"
              type="text"
              maxLength={100}
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="Summarize your experience..."
              className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm transition-all"
            />
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 text-right">{form.title.length}/100</p>
          </div>

          {/* Message */}
          <div>
            <label htmlFor="feedback-message" className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Detailed Review <span className="text-red-500">*</span>
            </label>
            <textarea
              id="feedback-message"
              rows={5}
              maxLength={1000}
              value={form.message}
              onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
              placeholder="Tell us about your experience — what helped you, what could be improved..."
              className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm resize-none transition-all"
            />
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 text-right">{form.message.length}/1000</p>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-300 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          {/* Submit */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-3 rounded-xl bg-primary-600 hover:bg-primary-700 dark:hover:bg-primary-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-70"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              {submitting ? 'Submitting...' : mode === 'create' ? 'Submit Review' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────

const FeedbackPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [feedbackList, setFeedbackList] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasFetched, setHasFetched] = useState(false);
  const [lastPage, setLastPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [stats, setStats] = useState({ total: 0, avgRating: 0 });
  const [category, setCategory] = useState<FeedbackCategory | 'all'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'highest' | 'helpful'>('newest');
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editTarget, setEditTarget] = useState<Feedback | null>(null);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  const loadFeedback = useCallback(async (reset = true) => {
    if (reset) setLoading(true);
    else setLoadingMore(true);

    try {
      const page = reset ? 1 : lastPage + 1;
      const catFilter = category !== 'all' ? category : undefined;
      const { items, pagination } = await getAllFeedback(sortBy, catFilter, page, 12);
      setFeedbackList(prev => reset ? items : [...prev, ...items]);
      setHasMore(pagination.hasMore);
      setLastPage(page);
    } catch (_err) {
      // Live feedback feed may be unavailable during backend maintenance
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setHasFetched(true);
    }
  }, [category, sortBy, lastPage]);

  useEffect(() => { loadFeedback(true); }, [category, sortBy]);

  useEffect(() => {
    getFeedbackStats().then(setStats).catch(() => {});
  }, [feedbackList.length]);

  const handleCreate = () => {
    if (!isAuthenticated) { setShowLoginPrompt(true); return; }
    setEditTarget(null);
    setModalMode('create');
  };

  const handleEdit = (fb: Feedback) => {
    setEditTarget(fb);
    setModalMode('edit');
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteFeedback(id);
      setFeedbackList(prev => prev.filter(f => f.id !== id));
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const handleHelpful = async (id: string, currentlyHelpful: boolean) => {
    if (!user) return;
    try {
      const result = await toggleHelpful(id, user.id, currentlyHelpful);
      setFeedbackList(prev => prev.map(f =>
        f.id === id ? {
          ...f,
          helpfulCount: result.helpfulCount,
          helpfulBy: result.helpful
            ? [...(f.helpfulBy || []), user.id]
            : (f.helpfulBy || []).filter((uid: string) => uid !== user.id),
        } : f
      ));
    } catch (err) {
      console.error('Helpful toggle failed:', err);
    }
  };

  const handleSubmit = async (formData: typeof INITIAL_FORM) => {
    if (!user) return;
    const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email.split('@')[0];
    if (modalMode === 'create') {
      await createFeedback({
        rating:   formData.rating,
        title:    formData.title,
        message:  formData.message,
        category: formData.category,
        userName: fullName,
        userRole: user.role,
      });
      loadFeedback(true);
    } else if (modalMode === 'edit' && editTarget) {
      await updateFeedback(editTarget.id, {
        rating:   formData.rating,
        title:    formData.title,
        message:  formData.message,
        category: formData.category,
      });
      setFeedbackList(prev => prev.map(f =>
        f.id === editTarget.id
          ? { ...f, ...formData }
          : f
      ));
    }
  };

  const ratingDist = [5, 4, 3, 2, 1].map(r => ({
    stars: r,
    count: feedbackList.filter(f => f.rating === r).length,
    pct: feedbackList.length > 0
      ? Math.round((feedbackList.filter(f => f.rating === r).length / feedbackList.length) * 100)
      : 0,
  }));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">

      {/* Hero */}
      <div className="bg-gradient-to-br from-primary-600 via-primary-700 to-accent-700 dark:from-primary-900 dark:via-gray-900 dark:to-accent-900 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-10 left-20 w-72 h-72 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-10 w-96 h-96 bg-accent-400/10 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-6xl mx-auto px-4 py-16 sm:py-20">
          <div className="text-center text-white">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full text-sm font-medium mb-6 backdrop-blur-sm">
              <Sparkles className="w-4 h-4" /> Student Reviews & Ratings
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">
              What Students Say <br className="hidden md:block" />
              <span className="text-accent-300">About CareerPilot</span>
            </h1>
            <p className="text-xl text-primary-100 dark:text-primary-200 max-w-2xl mx-auto mb-8">
              Real stories from students who found their path through career guidance, expert mentors, and AI-powered tools.
            </p>
            <button
              onClick={handleCreate}
              className="inline-flex items-center gap-2 px-8 py-4 bg-white dark:bg-gray-800 text-primary-700 dark:text-primary-300 font-bold rounded-2xl shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 text-lg"
            >
              <Plus className="w-5 h-5" />
              Write a Review
            </button>
          </div>

          {/* Stats row (Live Data Dynamic Region) */}
          <div className="grid grid-cols-2 gap-4 mt-12 max-w-xs mx-auto">
            {[
              { icon: Star, label: 'Avg Rating', value: stats.avgRating > 0 ? `${stats.avgRating}/5` : '—' },
              { icon: MessageSquare, label: 'Reviews', value: stats.total > 0 ? `${stats.total}` : '0' },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="text-center bg-white/10 backdrop-blur-sm rounded-2xl p-4">
                <Icon className="w-6 h-6 text-accent-300 mx-auto mb-1" />
                <p data-dynamic-region="true" className="text-2xl font-bold text-white">{hasFetched ? value : <span className="inline-block w-8 h-4 bg-white/20 rounded animate-pulse" aria-hidden="true" />}</p>
                <p className="text-xs text-primary-200">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Login prompt banner */}
      {showLoginPrompt && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border-b border-yellow-200 dark:border-yellow-800">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-yellow-800 dark:text-yellow-200 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>You need to <strong>login</strong> before writing a review.</span>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/login" state={{ from: '/feedback' }} className="px-4 py-1.5 bg-yellow-600 hover:bg-yellow-700 text-white text-sm font-semibold rounded-lg transition-colors">
                Login
              </Link>
              <button onClick={() => setShowLoginPrompt(false)} className="text-yellow-600 dark:text-yellow-400 hover:text-yellow-800 dark:hover:text-yellow-200">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="grid lg:grid-cols-4 gap-8">

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">

            {/* Rating breakdown (Live Data Dynamic Region) */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 shadow-sm">
              <h2 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-primary-600 dark:text-primary-400" /> Rating Breakdown
              </h2>
              <div className="text-center mb-4">
                <p data-dynamic-region="true" className="text-5xl font-bold text-gray-900 dark:text-white">{hasFetched ? (stats.avgRating || '—') : <span className="inline-block w-12 h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" aria-hidden="true" />}</p>
                <StarRating value={Math.round(stats.avgRating)} readonly size="sm" />
                <p data-dynamic-region="true" className="text-xs text-gray-500 dark:text-gray-400 mt-1">{hasFetched ? `${stats.total} reviews` : <span className="inline-block w-16 h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" aria-hidden="true" />}</p>
              </div>
              <div data-dynamic-region="true" className="space-y-2">
                {!hasFetched ? (
                  <div className="space-y-2 animate-pulse" aria-hidden="true">
                    {[5,4,3,2,1].map(s => (
                      <div key={s} className="h-4 bg-gray-200 dark:bg-gray-700 rounded" />
                    ))}
                  </div>
                ) : (
                  ratingDist.map(({ stars, count, pct }) => (
                    <div key={stars} className="flex items-center gap-2 text-xs">
                      <span className="text-gray-600 dark:text-gray-400 w-3">{stars}</span>
                      <Star className="w-3 h-3 text-yellow-400 fill-yellow-400 flex-shrink-0" />
                      <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-yellow-400 rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-gray-400 dark:text-gray-500 w-6 text-right">{count}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Category filter */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 shadow-sm">
              <h2 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Filter className="w-4 h-4 text-primary-600 dark:text-primary-400" /> Filter by Category
              </h2>
              <div className="space-y-1">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat.value}
                    onClick={() => setCategory(cat.value)}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-colors text-left ${
                      category === cat.value
                        ? 'bg-primary-50 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 font-semibold'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                    }`}
                  >
                    <span>{cat.emoji}</span> {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* CTA for login */}
            {!isAuthenticated && (
              <div className="bg-gradient-to-br from-primary-600 to-accent-600 rounded-2xl p-5 text-white text-center">
                <Award className="w-8 h-8 mx-auto mb-2 text-accent-300" />
                <p className="font-bold mb-1">Share Your Experience</p>
                <p className="text-xs text-primary-100 mb-4">Login to write a review and help fellow students</p>
                <Link to="/login" state={{ from: '/feedback' }} className="block w-full py-2.5 bg-white text-primary-700 font-bold rounded-xl text-sm hover:bg-primary-50 transition-colors">
                  Login to Review
                </Link>
              </div>
            )}
          </div>

          {/* Main content */}
          <div className="lg:col-span-3">

            {/* Sort bar */}
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
              <p data-dynamic-region="true" className="text-gray-600 dark:text-gray-400 text-sm">
                {hasFetched ? (
                  loading ? 'Loading...' : `${stats.total} review${stats.total !== 1 ? 's' : ''}${category !== 'all' ? ` in ${CATEGORIES.find(c => c.value === category)?.label}` : ''}`
                ) : (
                  <span className="inline-block w-20 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" aria-hidden="true" />
                )}
              </p>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500 dark:text-gray-400">Sort by:</span>
                {SORT_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setSortBy(opt.value)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                      sortBy === opt.value
                        ? 'bg-primary-600 text-white'
                        : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-primary-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Write Review CTA (inline) */}
            {isAuthenticated && (
              <button
                onClick={handleCreate}
                className="w-full mb-6 p-4 rounded-2xl border-2 border-dashed border-primary-300 dark:border-primary-700 bg-primary-50/50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/30 hover:border-primary-500 transition-all flex items-center justify-center gap-2 font-semibold text-sm"
              >
                <Plus className="w-5 h-5" /> Write a Review
              </button>
            )}

            {/* Feedback grid (Live Data Dynamic Region) */}
            <div data-dynamic-region="true">
            {!hasFetched || loading ? (
              <div className="min-h-[500px] grid md:grid-cols-2 gap-5" aria-hidden="true">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 animate-pulse">
                    <div className="flex gap-3 mb-4">
                      <div className="w-11 h-11 rounded-full bg-gray-200 dark:bg-gray-700" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-24" />
                        <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded w-16" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded" />
                      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded w-5/6" />
                    </div>
                  </div>
                ))}
              </div>
            ) : feedbackList.length === 0 ? (
              <div className="text-center py-20">
                <MessageSquare className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No Reviews Yet</h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6">Be the first to share your experience!</p>
                <button
                  onClick={handleCreate}
                  className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl transition-colors"
                >
                  Write the First Review
                </button>
              </div>
            ) : (
              <>
                <div className="grid md:grid-cols-2 gap-5">
                  {feedbackList.map(fb => (
                    <FeedbackCard
                      key={fb.id}
                      fb={fb}
                      currentUserId={user?.id}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                      onHelpful={handleHelpful}
                    />
                  ))}
                </div>

                {/* Load more */}
                {hasMore && (
                  <div className="text-center mt-8">
                    <button
                      onClick={() => loadFeedback(false)}
                      disabled={loadingMore}
                      className="px-8 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-2 mx-auto disabled:opacity-70"
                    >
                      {loadingMore ? <Loader2 className="w-4 h-4 animate-spin" /> : <ChevronDown className="w-4 h-4" />}
                      {loadingMore ? 'Loading...' : 'Load More Reviews'}
                    </button>
                  </div>
                )}
              </>
            )}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {modalMode && (
        <FeedbackModal
          mode={modalMode}
          initial={editTarget ? {
            rating: editTarget.rating,
            title: editTarget.title,
            message: editTarget.message,
            category: editTarget.category,
          } : {}}
          onSubmit={handleSubmit}
          onClose={() => { setModalMode(null); setEditTarget(null); }}
        />
      )}
    </div>
  );
};

export default FeedbackPage;
