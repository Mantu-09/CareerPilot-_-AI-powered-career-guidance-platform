import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search, Plus, Edit, Trash2, Eye, FileText, Download,
  Upload, Star, TrendingUp, BarChart3, RefreshCw, BookOpen,
  AlertCircle, ToggleLeft, ToggleRight
} from 'lucide-react';
import papersApi from '../../services/papersApi';

const PapersManagement: React.FC = () => {
  const navigate = useNavigate();
  const [papers, setPapers] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [activeTab, setActiveTab] = useState<'papers' | 'analytics'>('papers');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [papersRes, statsRes] = await Promise.all([
        papersApi.searchPapers({ limit: 100 }),
        papersApi.adminGetStats().catch(() => null),
      ]);
      setPapers(papersRes.papers || []);
      setStats(statsRes);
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

  const filteredPapers = papers.filter(p => {
    const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.subject?.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.board?.shortName?.toLowerCase().includes(search.toLowerCase());
    const matchCat = !filterCategory || p.category?.slug === filterCategory;
    return matchSearch && matchCat;
  });

  const getCatColor = (slug: string) => ({
    school: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
    college: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300',
    competitive: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300',
  }[slug] || 'bg-gray-100 text-gray-700');

  const statsCards = [
    { label: 'Total Papers', value: stats?.totalPapers ?? papers.length, color: 'from-blue-500 to-blue-600', icon: FileText },
    { label: 'Active Papers', value: stats?.activePapers ?? papers.filter(p => p.isActive).length, color: 'from-emerald-500 to-emerald-600', icon: ToggleRight },
    { label: 'Total Downloads', value: stats?.totalDownloads ?? 0, color: 'from-purple-500 to-purple-600', icon: Download, format: 'K' },
    { label: 'With Practice Exam', value: stats?.papersWithDigitalExam ?? papers.filter(p => p.hasDigitalExam).length, color: 'from-violet-500 to-violet-600', icon: BookOpen },
  ];

  if (loading) return (
    <div className="flex items-center justify-center h-96">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">📚 Papers Management</h1>
          <p className="text-gray-500 text-sm mt-0.5">Manage previous year papers, MCQ exams & bulk imports</p>
        </div>
        <div className="flex gap-3">
          <button onClick={fetchData}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-all">
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
          <button onClick={() => navigate('/admin/papers/new')}
            className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold transition-all">
            <Plus className="w-4 h-4" /> Add Paper
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statsCards.map(({ label, value, color, icon: Icon, format }) => (
          <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className={`bg-gradient-to-br ${color} rounded-2xl p-5 text-white`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm">{label}</p>
                <p className="text-3xl font-bold mt-1">
                  {format === 'K' ? `${((value as number) / 1000).toFixed(0)}K` : (value ?? 0)}
                </p>
              </div>
              <Icon className="w-9 h-9 opacity-30" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1 w-fit">
        {[{ id: 'papers', label: 'All Papers', icon: FileText }, { id: 'analytics', label: 'Analytics', icon: BarChart3 }].map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id as any)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${activeTab === t.id ? 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      {/* Papers Tab */}
      {activeTab === 'papers' && (
        <>
          {/* Filters */}
          <div className="flex flex-wrap gap-4 items-center">
            <div className="relative flex-1 min-w-[280px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input type="text" placeholder="Search by title, subject, board..." value={search} onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
            </div>
            <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-500">
              <option value="">All Categories</option>
              <option value="school">School</option>
              <option value="college">College</option>
              <option value="competitive">Competitive</option>
            </select>
          </div>

          {/* Table */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-100 dark:border-gray-700">
                <tr>
                  {['Paper', 'Category', 'Board', 'Year', 'Downloads', 'Status', 'Actions'].map(h => (
                    <th key={h} className={`px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider ${h === 'Actions' ? 'text-right' : 'text-left'}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                {filteredPapers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-16 text-center text-gray-400">
                      <FileText size={32} className="mx-auto mb-3 opacity-40" />
                      <p>No papers found. {!search && !filterCategory && 'Add your first paper!'}</p>
                    </td>
                  </tr>
                ) : filteredPapers.map((paper) => (
                  <tr key={paper.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
                          <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800 dark:text-gray-100 text-sm truncate max-w-xs">{paper.title}</p>
                          <div className="flex gap-1 mt-0.5">
                            <p className="text-xs text-gray-400">{paper.subject?.name || ''}</p>
                            {paper.hasDigitalExam && <span className="text-xs text-violet-500">· ✦ Practice</span>}
                            {paper.hasSolution && <span className="text-xs text-emerald-500">· ✓ Solutions</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCatColor(paper.category?.slug || '')}`}>
                        {paper.category?.name || '—'}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">{paper.board?.shortName || '—'}</td>
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300 font-medium">{paper.year}</td>
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">{(paper.downloadCount || 0).toLocaleString()}</td>
                    <td className="px-4 py-4">
                      <button onClick={() => handleToggleStatus(paper)}
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${paper.isActive ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 hover:bg-emerald-200' : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400 hover:bg-gray-200'}`}>
                        {paper.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => navigate(`/admin/papers/${paper.id}/edit`)}
                          className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 rounded-lg transition-all" title="Edit Paper">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button onClick={() => navigate(`/admin/papers/${paper.id}/questions`)}
                          className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-950/30 rounded-lg transition-all" title="Manage Questions">
                          <BookOpen className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(paper.id)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-all" title="Delete">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
            <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-5">Category Breakdown</h3>
            <div className="space-y-4">
              {[
                { label: 'School Board', count: papers.filter(p => p.category?.slug === 'school').length, color: 'bg-blue-500' },
                { label: 'College & University', count: papers.filter(p => p.category?.slug === 'college').length, color: 'bg-purple-500' },
                { label: 'Competitive Exams', count: papers.filter(p => p.category?.slug === 'competitive').length, color: 'bg-orange-500' },
              ].map(item => (
                <div key={item.label}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-gray-600 dark:text-gray-300">{item.label}</span>
                    <span className="font-semibold">{item.count} papers</span>
                  </div>
                  <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                    <motion.div className={`h-full ${item.color} rounded-full`}
                      initial={{ width: 0 }}
                      animate={{ width: papers.length > 0 ? `${(item.count / papers.length) * 100}%` : '0%' }}
                      transition={{ duration: 0.8, ease: 'easeOut' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
            <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-5">Top Downloads</h3>
            <div className="space-y-3">
              {[...papers].sort((a, b) => (b.downloadCount || 0) - (a.downloadCount || 0)).slice(0, 5).map((p, i) => (
                <div key={p.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900/50 rounded-xl">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                      {i + 1}
                    </span>
                    <span className="text-sm text-gray-700 dark:text-gray-300 truncate">{p.title}</span>
                  </div>
                  <span className="text-xs text-gray-500 flex-shrink-0 ml-2">{(p.downloadCount || 0).toLocaleString()}</span>
                </div>
              ))}
              {papers.length === 0 && <p className="text-center text-gray-400 py-4 text-sm">No data yet</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PapersManagement;
