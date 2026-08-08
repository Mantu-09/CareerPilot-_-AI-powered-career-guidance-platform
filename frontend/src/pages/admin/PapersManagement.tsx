import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plus, Edit, Trash2, FileText, Download, BookOpen,
  RefreshCw, ChevronRight, BarChart3,
  GraduationCap, Trophy, Building2, Search,
  CheckCircle
} from 'lucide-react';
import papersApi from '../../services/papersApi';

// ─── Category config ──────────────────────────────────────────────────────────
const CATS = [
  {
    slug: 'school',
    label: 'School Board Exams',
    emoji: '🎒',
    icon: GraduationCap,
    gradient: 'from-blue-500 to-indigo-600',
    border: 'border-blue-200 dark:border-blue-800',
    accent: 'blue',
    accentBg: 'bg-blue-50 dark:bg-blue-950/30',
    accentText: 'text-blue-600 dark:text-blue-400',
    accentBtn: 'bg-blue-600 hover:bg-blue-700',
    description: 'Class 10, 11 & 12 papers from CBSE, ICSE and State Boards',
    badge: 'bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-200 dark:bg-blue-900/40 dark:text-blue-300',
  },
  {
    slug: 'competitive',
    label: 'Competitive Exams',
    emoji: '🏆',
    icon: Trophy,
    gradient: 'from-orange-500 to-red-600',
    border: 'border-orange-200 dark:border-orange-800',
    accent: 'orange',
    accentBg: 'bg-orange-50 dark:bg-orange-950/30',
    accentText: 'text-orange-600 dark:text-orange-400',
    accentBtn: 'bg-orange-600 hover:bg-orange-700',
    description: 'JEE, NEET, UPSC, SSC, Banking and more',
    badge: 'bg-orange-100 dark:bg-orange-900/40 text-orange-800 dark:text-orange-200 dark:bg-orange-900/40 dark:text-orange-300',
  },
  {
    slug: 'college',
    label: 'College & University',
    emoji: '🎓',
    icon: Building2,
    gradient: 'from-purple-500 to-pink-600',
    border: 'border-purple-200 dark:border-purple-800',
    accent: 'purple',
    accentBg: 'bg-purple-50 dark:bg-purple-950/30',
    accentText: 'text-purple-600 dark:text-purple-400',
    accentBtn: 'bg-purple-600 hover:bg-purple-700',
    description: 'B.Tech, BCA, MBA, MCA, B.Sc semester papers',
    badge: 'bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-200 dark:bg-purple-900/40 dark:text-purple-300',
  },
];

const PapersManagement: React.FC = () => {
  const navigate = useNavigate();
  const [papers, setPapers] = useState<any[]>([]);
  const [, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<'overview' | string>('overview');
  const [search, setSearch] = useState('');
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [papersRes, statsRes, countsRes] = await Promise.all([
        papersApi.searchPapers({ limit: 500 }),
        papersApi.adminGetStats().catch(() => null),
        papersApi.countsByCategory().catch(() => ({})),
      ]);
      setPapers(papersRes.papers || []);
      setStats(statsRes);
      setCounts(countsRes || {});
    } catch (err) {
      console.error('Failed to fetch papers data:', err);
      setPapers([]);
    }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this paper? This action cannot be undone.')) return;
    try {
      await papersApi.adminDeletePaper(id);
      setPapers(prev => prev.filter(p => p.id !== id));
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to delete paper');
    }
  };

  const handleToggleStatus = async (paper: any) => {
    try {
      const result = await papersApi.adminToggleStatus(paper.id);
      setPapers(prev => prev.map(p => p.id === paper.id ? { ...p, isActive: result.isActive } : p));
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to toggle status');
    }
  };

  const totalPapers = papers.length;
  const activePapers = papers.filter(p => p.isActive).length;
  const totalDownloads = papers.reduce((s, p) => s + (p.downloadCount || 0), 0);
  const practiceCount = papers.filter(p => p.hasDigitalExam).length;

  const statsCards = [
    { label: 'Total Papers', value: totalPapers, color: 'from-blue-500 to-blue-600', icon: FileText },
    { label: 'Active', value: activePapers, color: 'from-emerald-500 to-emerald-600', icon: CheckCircle },
    { label: 'Downloads', value: `${(totalDownloads / 1000).toFixed(1)}K`, color: 'from-purple-500 to-purple-600', icon: Download },
    { label: 'With Practice', value: practiceCount, color: 'from-violet-500 to-violet-600', icon: BookOpen },
  ];

  if (loading) return (
    <div className="flex items-center justify-center h-96">
      <div className="animate-spin rounded-full h-12 w-12 border-b dark:border-gray-700-2 border-indigo-600" />
    </div>
  );

  // ─── Category Table View ────────────────────────────────────────────────────
  if (activeView !== 'overview') {
    const cat = CATS.find(c => c.slug === activeView)!;
    const filtered = papers.filter(p => {
      const matchCat = p.category?.slug === activeView;
      const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase()) ||
        p.subject?.name?.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });

    return (
      <div className="space-y-5">
        {/* Back + Header */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => { setActiveView('overview'); setSearch(''); }}
              className="flex items-center gap-2 px-3 py-2 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800 text-sm transition-all">
              ← Back
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">
                {cat.emoji} {cat.label}
              </h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm">{filtered.length} papers</p>
            </div>
          </div>
          <button
            onClick={() => navigate(`/admin/papers/new?category=${activeView}`)}
            className={`flex items-center gap-2 px-5 py-2 ${cat.accentBtn} text-white rounded-xl font-semibold transition-all`}>
            <Plus className="w-4 h-4" /> Upload Paper
          </button>
        </div>

        {/* Search */}
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input type="text" placeholder="Search papers..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
        </div>

        {/* Table */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-900/50 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700">
              <tr>
                {['Title', 'Subject / Board', 'Year', 'Language', 'Practice', 'Downloads', 'Status', 'Actions'].map(h => (
                  <th key={h} className={`px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider ${h === 'Actions' ? 'text-right' : 'text-left'}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-16 text-center text-gray-400">
                    <FileText size={32} className="mx-auto mb-3 opacity-40" />
                    <p>No papers found. <button onClick={() => navigate(`/admin/papers/new?category=${activeView}`)} className={`${cat.accentText} font-semibold underline`}>Upload one now →</button></p>
                  </td>
                </tr>
              ) : filtered.map((paper) => (
                <tr key={paper.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700/50 transition-colors">
                  <td className="px-4 py-4 max-w-xs">
                    <p className="font-semibold text-gray-800 dark:text-gray-100 text-sm truncate">{paper.title}</p>
                    {paper.hasDigitalExam && <span className="text-xs text-violet-500">✦ Practice exam</span>}
                    {paper.hasSolution && <span className="text-xs text-emerald-500 ml-2">✓ Solutions</span>}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">
                    {paper.subject?.name || '—'}<br/>
                    <span className="text-xs text-gray-400">{paper.board?.shortName || paper.examType?.name || ''}</span>
                  </td>
                  <td className="px-4 py-4 text-sm font-medium text-gray-700 dark:text-gray-200">{paper.year}</td>
                  <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">
                    <span className="mr-1">🇬🇧</span>
                    {(paper as any).languageHiUrl && <span>🇮🇳</span>}
                  </td>
                  <td className="px-4 py-4">
                    {paper.hasDigitalExam
                      ? <span className="px-2 py-0.5 rounded-full text-xs bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300 dark:bg-violet-900/40 dark:text-violet-300 font-semibold">✓ Yes</span>
                      : <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 dark:bg-gray-700 dark:text-gray-400">No</span>}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">{(paper.downloadCount || 0).toLocaleString()}</td>
                  <td className="px-4 py-4">
                    <button onClick={() => handleToggleStatus(paper)}
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${paper.isActive
                        ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-800 dark:bg-emerald-900/50'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 dark:bg-gray-700 dark:text-gray-400 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'}`}>
                      {paper.isActive ? 'Active' : 'Draft'}
                    </button>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => navigate(`/admin/papers/${paper.id}/edit`)}
                        className="p-2 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 dark:hover:bg-indigo-950/30 rounded-lg transition-all" title="Edit">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => navigate(`/admin/papers/${paper.id}/questions`)}
                        className="p-2 text-gray-400 hover:text-violet-600 dark:hover:text-violet-300 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-900/30 dark:bg-violet-900/30 dark:hover:bg-violet-950/30 rounded-lg transition-all" title="Manage Questions">
                        <BookOpen className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(paper.id)}
                        className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-300 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 dark:hover:bg-red-950/30 rounded-lg transition-all" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // ─── Overview (3 category panels) ────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">📚 Paper Management</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">Manage previous year papers, MCQ exams & uploads by category</p>
        </div>
        <div className="flex gap-3">
          <button onClick={fetchData}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-700 transition-all">
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
          <button onClick={() => navigate('/admin/papers/new')}
            className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold transition-all">
            <Plus className="w-4 h-4" /> Add Paper
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statsCards.map(({ label, value, color, icon: Icon }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className={`bg-gradient-to-br ${color} rounded-2xl p-5 text-white`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm">{label}</p>
                <p className="text-3xl font-bold mt-1">{value}</p>
              </div>
              <Icon className="w-9 h-9 opacity-30" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* 3 Category Panels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {CATS.map((cat, i) => {
          const count = counts[cat.slug] ?? papers.filter(p => p.category?.slug === cat.slug).length;
          const Icon = cat.icon;
          return (
            <motion.div key={cat.slug}
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.08 }}
              className={`bg-white dark:bg-gray-800 rounded-2xl border-2 ${cat.border} shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden`}>
              {/* Panel header */}
              <div className={`bg-gradient-to-r ${cat.gradient} p-5`}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{cat.emoji}</span>
                    <h3 className="text-white font-bold text-base">{cat.label}</h3>
                  </div>
                  <Icon className="w-6 h-6 text-white/50" />
                </div>
                <p className="text-white/80 text-xs">{cat.description}</p>
              </div>
              {/* Panel body */}
              <div className="p-5 flex flex-col gap-4">
                {/* Count */}
                <div className="text-center py-3">
                  <div className="text-5xl font-extrabold text-gray-800 dark:text-gray-100">{count}</div>
                  <div className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">papers available</div>
                </div>
                {/* Quick stats */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2 text-center">
                    <div className="font-bold text-gray-700 dark:text-gray-200">
                      {papers.filter(p => p.category?.slug === cat.slug && p.isActive).length}
                    </div>
                    <div className="text-gray-400">Active</div>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2 text-center">
                    <div className="font-bold text-gray-700 dark:text-gray-200">
                      {papers.filter(p => p.category?.slug === cat.slug && p.hasDigitalExam).length}
                    </div>
                    <div className="text-gray-400">Practice</div>
                  </div>
                </div>
                {/* Action buttons */}
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => navigate(`/admin/papers/new?category=${cat.slug}`)}
                    className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-white text-sm font-semibold transition-all ${cat.accentBtn}`}>
                    <Plus size={16} /> Upload Paper
                  </button>
                  <button
                    onClick={() => { setSearch(''); setActiveView(cat.slug); }}
                    className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 ${cat.border} ${cat.accentText} text-sm font-semibold hover:${cat.accentBg} transition-all`}>
                    View All <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Analytics mini-panel */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
        <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-5 flex items-center gap-2">
          <BarChart3 size={18} className="text-indigo-500" /> Top Downloads
        </h3>
        <div className="space-y-3">
          {[...papers].sort((a, b) => (b.downloadCount || 0) - (a.downloadCount || 0)).slice(0, 5).map((p, i) => (
            <div key={p.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900/50 rounded-xl">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-6 h-6 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">{i + 1}</span>
                <div className="min-w-0">
                  <p className="text-sm text-gray-700 dark:text-gray-300 truncate">{p.title}</p>
                  <p className="text-xs text-gray-400">{p.category?.name || '—'}</p>
                </div>
              </div>
              <div className="text-right flex-shrink-0 ml-3">
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">{(p.downloadCount || 0).toLocaleString()}</p>
                <p className="text-xs text-gray-400">downloads</p>
              </div>
            </div>
          ))}
          {papers.length === 0 && <p className="text-center text-gray-400 py-4 text-sm">No data yet</p>}
        </div>
      </div>
    </div>
  );
};

export default PapersManagement;
