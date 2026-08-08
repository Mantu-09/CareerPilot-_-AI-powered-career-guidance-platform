import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Search, ArrowLeft, Edit2, Trash2, X, Eye, EyeOff,
  Calendar, Trophy, Megaphone, AlertCircle, CheckCircle,
  Star, UserPlus,
  ChevronRight, Award
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../config/apiBaseUrl';

const TEACHER_SERVICE = process.env.REACT_APP_TEACHER_API_URL
  ? process.env.REACT_APP_TEACHER_API_URL.replace(/\/api\/v1\/teachers\/?$/, '')
  : API_BASE_URL;

const AUTH_BASE_URL = API_BASE_URL;

// ────────── Types ──────────
interface StudentResult {
  name: string;
  marks?: string;
  achievement?: string;
  exam?: string;
}

interface Promotion {
  id: string;
  teacherId: string;
  title: string;
  description?: string;
  bannerImage?: string;
  type: 'promotion' | 'success_story';
  year: number;
  studentResults: StudentResult[];
  highlights?: string;
  status: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

// ────────── Helpers ──────────
const resolveImageUrl = (url?: string) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${AUTH_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};

const typeBadge = (t: string) =>
  t === 'success_story'
    ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300'
    : 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300';

const statusBadge = (s: string) => {
  const map: Record<string, string> = {
    active: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300',
    draft: 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300',
    archived: 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400',
  };
  return map[s] || 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300';
};

// ──────────────────────────────────────────────────────────────
// Component
// ──────────────────────────────────────────────────────────────
const TeacherPromotions: React.FC = () => {
  const { user, token } = useAuth();
  const teacherId = user?.id;

  // Data
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);

  // View control
  const [selectedPromotion, setSelectedPromotion] = useState<Promotion | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterYear, setFilterYear] = useState<string>('all');

  // Form state
  const [form, setForm] = useState({
    title: '',
    description: '',
    bannerImage: '',
    type: 'promotion' as 'promotion' | 'success_story',
    year: new Date().getFullYear(),
    highlights: '',
    studentResults: [] as StudentResult[],
    status: 'active',
    isPublished: false,
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Student result inline form
  const [newResult, setNewResult] = useState<StudentResult>({ name: '', marks: '', achievement: '', exam: '' });

  // ──────── API headers ────────
  const headers = useCallback(() => ({
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }), [token]);

  // ──────── Fetch ────────
  const fetchPromotions = useCallback(async () => {
    if (!teacherId) return;
    setLoading(true);
    try {
      const res = await fetch(
        `${TEACHER_SERVICE}/api/v1/teacher-portal/${teacherId}/promotions`,
        { headers: headers() }
      );
      const data = await res.json();
      if (data.success) setPromotions(data.data || []);
    } catch (err) {
      console.error('Failed to load promotions', err);
    } finally {
      setLoading(false);
    }
  }, [teacherId, headers]);

  useEffect(() => { fetchPromotions(); }, [fetchPromotions]);

  // ──────── Create / Update ────────
  const handleSubmit = async () => {
    if (!form.title.trim()) { setFormError('Title is required'); return; }
    if (!form.year) { setFormError('Year is required'); return; }
    setFormError('');
    setSubmitting(true);

    try {
      const url = editingPromotion
        ? `${TEACHER_SERVICE}/api/v1/teacher-portal/${teacherId}/promotions/${editingPromotion.id}`
        : `${TEACHER_SERVICE}/api/v1/teacher-portal/${teacherId}/promotions`;

      const res = await fetch(url, {
        method: editingPromotion ? 'PUT' : 'POST',
        headers: headers(),
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!data.success) { setFormError(data.message || 'Failed'); return; }
      setShowCreateModal(false);
      setEditingPromotion(null);
      resetForm();
      fetchPromotions();
    } catch (err: any) {
      setFormError(err.message || 'Network error');
    } finally {
      setSubmitting(false);
    }
  };

  // ──────── Delete ────────
  const handleDelete = async (id: string) => {
    try {
      await fetch(
        `${TEACHER_SERVICE}/api/v1/teacher-portal/${teacherId}/promotions/${id}`,
        { method: 'DELETE', headers: headers() }
      );
      setShowDeleteConfirm(null);
      if (selectedPromotion?.id === id) setSelectedPromotion(null);
      fetchPromotions();
    } catch (err) {
      console.error('Delete failed', err);
    }
  };

  // ──────── Toggle Publish ────────
  const togglePublish = async (id: string) => {
    try {
      await fetch(
        `${TEACHER_SERVICE}/api/v1/teacher-portal/${teacherId}/promotions/${id}/publish`,
        { method: 'PATCH', headers: headers() }
      );
      fetchPromotions();
    } catch (err) {
      console.error('Toggle publish failed', err);
    }
  };

  // ──────── Helpers ────────
  const resetForm = () => {
    setForm({
      title: '', description: '', bannerImage: '', type: 'promotion',
      year: new Date().getFullYear(), highlights: '',
      studentResults: [], status: 'active', isPublished: false,
    });
    setNewResult({ name: '', marks: '', achievement: '', exam: '' });
    setFormError('');
  };

  const openEdit = (p: Promotion) => {
    setEditingPromotion(p);
    setForm({
      title: p.title,
      description: p.description || '',
      bannerImage: p.bannerImage || '',
      type: p.type,
      year: p.year,
      highlights: p.highlights || '',
      studentResults: p.studentResults || [],
      status: p.status,
      isPublished: p.isPublished,
    });
    setShowCreateModal(true);
  };

  const addStudentResult = () => {
    if (!newResult.name.trim()) return;
    setForm(f => ({ ...f, studentResults: [...f.studentResults, { ...newResult }] }));
    setNewResult({ name: '', marks: '', achievement: '', exam: '' });
  };

  const removeStudentResult = (idx: number) => {
    setForm(f => ({ ...f, studentResults: f.studentResults.filter((_, i) => i !== idx) }));
  };

  // ──────── Filter ────────
  const years = Array.from(new Set(promotions.map(p => p.year))).sort((a, b) => b - a);

  const filtered = promotions.filter(p => {
    if (searchTerm && !p.title.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    if (filterType !== 'all' && p.type !== filterType) return false;
    if (filterYear !== 'all' && p.year !== Number(filterYear)) return false;
    return true;
  });

  // ──────────────────────────────────────────────────────────
  // RENDER
  // ──────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-b dark:border-gray-700-2 border-indigo-600" />
      </div>
    );
  }

  // ──── Detail view ────
  if (selectedPromotion) {
    const p = selectedPromotion;
    return (
      <div className="max-w-4xl mx-auto">
        <button onClick={() => setSelectedPromotion(null)} className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400 mb-4 transition-colors">
          <ArrowLeft size={18} /> Back to Promotions
        </button>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-200 dark:border-gray-700 overflow-hidden">
          {/* Banner */}
          {p.bannerImage && (
            <div className="h-56 w-full overflow-hidden">
              <img src={resolveImageUrl(p.bannerImage)} alt={p.title} className="w-full h-full object-cover" />
            </div>
          )}

          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${typeBadge(p.type)}`}>
                    {p.type === 'success_story' ? '🏆 Success Story' : '📢 Promotion'}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusBadge(p.status)}`}>
                    {p.status}
                  </span>
                  {p.isPublished ? (
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 flex items-center gap-1">
                      <Eye size={12} /> Published
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 flex items-center gap-1">
                      <EyeOff size={12} /> Draft
                    </span>
                  )}
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{p.title}</h2>
                <p className="text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-2">
                  <Calendar size={14} /> Year: {p.year}
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => togglePublish(p.id)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${p.isPublished ? 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300' : 'bg-green-600 hover:bg-green-700 text-white'}`}>
                  {p.isPublished ? 'Unpublish' : 'Publish'}
                </button>
                <button onClick={() => openEdit(p)} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">
                  <Edit2 size={14} className="inline mr-1" /> Edit
                </button>
              </div>
            </div>

            {/* Highlights */}
            {p.highlights && (
              <div className="bg-amber-50 dark:bg-amber-900/30 border dark:border-gray-700 border-amber-200 dark:border-amber-800 rounded-lg p-4 mb-4">
                <h4 className="font-semibold text-amber-800 dark:text-amber-200 flex items-center gap-2"><Star size={16} /> Highlights</h4>
                <p className="text-amber-700 dark:text-amber-300 mt-1">{p.highlights}</p>
              </div>
            )}

            {/* Description */}
            {p.description && (
              <div className="mb-6">
                <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">Description</h4>
                <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">{p.description}</p>
              </div>
            )}

            {/* Student Results */}
            {p.studentResults && p.studentResults.length > 0 && (
              <div>
                <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                  <Trophy size={16} className="text-amber-500" /> Student Results ({p.studentResults.length})
                </h4>
                <div className="grid gap-3 md:grid-cols-2">
                  {p.studentResults.map((sr, idx) => (
                    <div key={idx} className="bg-gradient-to-r from-indigo-50 to-purple-50 border dark:border-gray-700 border-indigo-100 rounded-lg p-4">
                      <div className="font-semibold text-gray-900 dark:text-white">{sr.name}</div>
                      {sr.exam && <div className="text-sm text-indigo-600 dark:text-indigo-400 font-medium">{sr.exam}</div>}
                      {sr.marks && <div className="text-sm text-gray-600 dark:text-gray-400">Marks/Score: <span className="font-bold text-green-700 dark:text-green-300">{sr.marks}</span></div>}
                      {sr.achievement && <div className="text-sm text-amber-700 dark:text-amber-300 mt-1">🏅 {sr.achievement}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ──── List view ────
  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Megaphone className="text-indigo-600 dark:text-indigo-400" size={28} />
            Promotions & Success Stories
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Showcase your achievements and attract more students</p>
        </div>
        <button
          onClick={() => { resetForm(); setEditingPromotion(null); setShowCreateModal(true); }}
          className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-sm"
        >
          <Plus size={18} /> Create New
        </button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total', value: promotions.length, icon: Megaphone, color: 'indigo' },
          { label: 'Promotions', value: promotions.filter(p => p.type === 'promotion').length, icon: Megaphone, color: 'blue' },
          { label: 'Success Stories', value: promotions.filter(p => p.type === 'success_story').length, icon: Trophy, color: 'amber' },
          { label: 'Published', value: promotions.filter(p => p.isPublished).length, icon: Eye, color: 'green' },
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700 border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg bg-${stat.color}-100`}>
                <stat.icon size={20} className={`text-${stat.color}-600`} />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
          <input
            type="text"
            placeholder="Search promotions..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        <select value={filterType} onChange={e => setFilterType(e.target.value)} className="px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500">
          <option value="all">All Types</option>
          <option value="promotion">Promotions</option>
          <option value="success_story">Success Stories</option>
        </select>
        <select value={filterYear} onChange={e => setFilterYear(e.target.value)} className="px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500">
          <option value="all">All Years</option>
          {years.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700">
          <Megaphone size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-300">No promotions yet</h3>
          <p className="text-gray-400 mt-1">Create a promotional banner or success story to attract students</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(p => (
            <div key={p.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow group">
              {/* Banner / Thumbnail */}
              <div className="h-36 bg-gradient-to-br from-indigo-500 to-purple-600 relative overflow-hidden">
                {p.bannerImage ? (
                  <img src={resolveImageUrl(p.bannerImage)} alt={p.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    {p.type === 'success_story' ? <Trophy size={40} className="text-white/50" /> : <Megaphone size={40} className="text-white/50" />}
                  </div>
                )}
                {/* Year badge */}
                <span className="absolute top-3 left-3 bg-black/60 text-white text-xs px-2.5 py-1 rounded-full font-medium">
                  {p.year}
                </span>
                {/* Published badge */}
                {p.isPublished && (
                  <span className="absolute top-3 right-3 bg-green-500 text-white text-xs px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
                    <Eye size={10} /> Live
                  </span>
                )}
              </div>

              <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${typeBadge(p.type)}`}>
                    {p.type === 'success_story' ? '🏆 Success Story' : '📢 Promotion'}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusBadge(p.status)}`}>
                    {p.status}
                  </span>
                </div>

                <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2 mb-1">{p.title}</h3>

                {p.highlights && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">{p.highlights}</p>
                )}

                {p.type === 'success_story' && p.studentResults && p.studentResults.length > 0 && (
                  <div className="text-xs text-amber-600 dark:text-amber-400 font-medium mb-3 flex items-center gap-1">
                    <Award size={12} /> {p.studentResults.length} student result{p.studentResults.length > 1 ? 's' : ''}
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2 pt-3 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
                  <button onClick={() => setSelectedPromotion(p)} className="flex-1 text-center py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 rounded-lg transition-colors">
                    View Details <ChevronRight size={14} className="inline" />
                  </button>
                  <button onClick={() => togglePublish(p.id)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 transition-colors" title={p.isPublished ? 'Unpublish' : 'Publish'}>
                    {p.isPublished ? <EyeOff size={16} className="text-gray-500 dark:text-gray-400" /> : <Eye size={16} className="text-green-500" />}
                  </button>
                  <button onClick={() => openEdit(p)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 transition-colors" title="Edit">
                    <Edit2 size={16} className="text-gray-500 dark:text-gray-400" />
                  </button>
                  <button onClick={() => setShowDeleteConfirm(p.id)} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 transition-colors" title="Delete">
                    <Trash2 size={16} className="text-red-400" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ════════════ Create/Edit Modal ════════════ */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {editingPromotion ? 'Edit Promotion' : 'Create Promotion / Success Story'}
              </h2>
              <button onClick={() => { setShowCreateModal(false); setEditingPromotion(null); resetForm(); }} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {formError && (
                <div className="bg-red-50 dark:bg-red-900/30 border dark:border-gray-700 border-red-200 dark:border-red-800 rounded-lg p-3 text-red-700 dark:text-red-300 text-sm flex items-center gap-2">
                  <AlertCircle size={16} /> {formError}
                </div>
              )}

              {/* Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Type *</label>
                <div className="flex gap-3">
                  {[
                    { value: 'promotion', label: '📢 Promotion Banner', desc: 'Advertise your tuition' },
                    { value: 'success_story', label: '🏆 Success Story', desc: 'Showcase student results' },
                  ].map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setForm(f => ({ ...f, type: opt.value as any }))}
                      className={`flex-1 p-4 rounded-xl border-2 text-left transition-all ${form.type === opt.value ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:border-gray-600'}`}
                    >
                      <div className="font-semibold text-gray-900 dark:text-white">{opt.label}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{opt.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  placeholder={form.type === 'success_story' ? 'e.g. Board Exam Results 2024' : 'e.g. Summer Batch - Special Discount'}
                  className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              {/* Year */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Year *</label>
                <input
                  type="number"
                  value={form.year}
                  onChange={e => setForm(f => ({ ...f, year: Number(e.target.value) }))}
                  min={2000}
                  max={2050}
                  className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              {/* Banner Image URL */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Banner Image URL</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.bannerImage}
                    onChange={e => setForm(f => ({ ...f, bannerImage: e.target.value }))}
                    placeholder="https://... or /uploads/..."
                    className="flex-1 px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                  {form.bannerImage && (
                    <div className="w-16 h-10 rounded-lg overflow-hidden border dark:border-gray-700">
                      <img src={resolveImageUrl(form.bannerImage)} alt="" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400 mt-1">Paste an image URL or Cloudinary link for the promotional banner</p>
              </div>

              {/* Highlights */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Highlights</label>
                <input
                  type="text"
                  value={form.highlights}
                  onChange={e => setForm(f => ({ ...f, highlights: e.target.value }))}
                  placeholder="e.g. 15 students scored 90%+ in Board Exams"
                  className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  rows={3}
                  placeholder="Detailed description of your promotion or success story..."
                  className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                />
              </div>

              {/* Student Results (for success stories) */}
              {form.type === 'success_story' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Student Results</label>
                  {/* Existing results */}
                  {form.studentResults.length > 0 && (
                    <div className="space-y-2 mb-3">
                      {form.studentResults.map((sr, idx) => (
                        <div key={idx} className="flex items-center gap-2 bg-gray-50 dark:bg-gray-900 p-3 rounded-lg">
                          <div className="flex-1">
                            <span className="font-medium text-gray-900 dark:text-white">{sr.name}</span>
                            {sr.exam && <span className="text-sm text-indigo-600 dark:text-indigo-400 ml-2">({sr.exam})</span>}
                            {sr.marks && <span className="text-sm text-green-600 dark:text-green-400 ml-2">— {sr.marks}</span>}
                            {sr.achievement && <span className="text-sm text-amber-600 dark:text-amber-400 ml-2">🏅 {sr.achievement}</span>}
                          </div>
                          <button onClick={() => removeStudentResult(idx)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/40 dark:bg-red-900/40 rounded">
                            <X size={14} className="text-red-500" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add new result */}
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={newResult.name}
                      onChange={e => setNewResult(r => ({ ...r, name: e.target.value }))}
                      placeholder="Student Name *"
                      className="px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                    />
                    <input
                      type="text"
                      value={newResult.exam || ''}
                      onChange={e => setNewResult(r => ({ ...r, exam: e.target.value }))}
                      placeholder="Exam (e.g. CBSE 10th)"
                      className="px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                    />
                    <input
                      type="text"
                      value={newResult.marks || ''}
                      onChange={e => setNewResult(r => ({ ...r, marks: e.target.value }))}
                      placeholder="Marks/Score (e.g. 98%)"
                      className="px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                    />
                    <input
                      type="text"
                      value={newResult.achievement || ''}
                      onChange={e => setNewResult(r => ({ ...r, achievement: e.target.value }))}
                      placeholder="Achievement (e.g. School Topper)"
                      className="px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <button
                    onClick={addStudentResult}
                    className="mt-2 px-4 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 dark:bg-indigo-900/40 rounded-lg transition-colors flex items-center gap-1"
                  >
                    <UserPlus size={14} /> Add Student Result
                  </button>
                </div>
              )}

              {/* Status & Publish */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                  <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500">
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isPublished}
                      onChange={e => setForm(f => ({ ...f, isPublished: e.target.checked }))}
                      className="w-5 h-5 text-indigo-600 dark:text-indigo-400 border-gray-300 dark:border-gray-600 rounded focus:ring-indigo-500"
                    />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Publish to students</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-3 p-6 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
              <button onClick={() => { setShowCreateModal(false); setEditingPromotion(null); resetForm(); }} className="px-5 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700">
                Cancel
              </button>
              <button onClick={handleSubmit} disabled={submitting} className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2">
                {submitting ? <div className="animate-spin rounded-full h-4 w-4 border-b dark:border-gray-700-2 border-white" /> : <CheckCircle size={16} />}
                {editingPromotion ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════ Delete Confirmation ════════════ */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 w-full max-w-md p-6">
            <div className="text-center">
              <div className="mx-auto w-14 h-14 bg-red-100 dark:bg-red-900/40 rounded-full flex items-center justify-center mb-4">
                <Trash2 size={24} className="text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Delete Promotion?</h3>
              <p className="text-gray-500 dark:text-gray-400 mt-2">This action cannot be undone. The promotion will be permanently removed.</p>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowDeleteConfirm(null)} className="flex-1 px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
                Cancel
              </button>
              <button onClick={() => handleDelete(showDeleteConfirm)} className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherPromotions;
