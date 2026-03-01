import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  FileText,
  Download,
  Upload,
  X,
  Save,
  AlertCircle,
  Star,
  TrendingUp,
  BarChart3,
  RefreshCw
} from 'lucide-react';

interface Paper {
  id: string;
  title: string;
  category: 'school' | 'college' | 'competitive';
  board: string;
  subject: string;
  year: number;
  classLevel?: string;
  semester?: number;
  examType?: string;
  stream?: string;
  state?: string;
  language: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  hasSolution: boolean;
  downloadCount: number;
  rating: number;
  isVerified: boolean;
  isFeatured: boolean;
  status: 'active' | 'inactive' | 'pending';
  fileUrl?: string;
  createdAt: string;
}

interface PaperStats {
  totalPapers: number;
  totalDownloads: number;
  activeUsers: number;
  pendingApprovals: number;
  categoryBreakdown: { category: string; count: number }[];
  topDownloaded: { title: string; downloads: number }[];
}

const API_BASE_URL = process.env.REACT_APP_PAPERS_API_URL || 'http://localhost:3008/api';

const PapersManagement: React.FC = () => {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [stats, setStats] = useState<PaperStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
  const [selectedPaper, setSelectedPaper] = useState<Paper | null>(null);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [activeTab, setActiveTab] = useState<'papers' | 'analytics' | 'bulk'>('papers');

  // Form state
  const [formData, setFormData] = useState<Partial<Paper>>({
    title: '',
    category: 'school',
    board: '',
    subject: '',
    year: new Date().getFullYear(),
    language: 'English',
    difficulty: 'medium',
    hasSolution: false,
    isVerified: false,
    isFeatured: false,
    status: 'pending'
  });

  useEffect(() => {
    fetchPapers();
    fetchStats();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchPapers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_BASE_URL}/papers?limit=100`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      if (data.success) {
        setPapers(data.data.papers || []);
      } else {
        setEmptyPapers();
      }
    } catch (error) {
      console.error('Failed to fetch papers:', error);
      setEmptyPapers();
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_BASE_URL}/papers/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      if (data.success) {
        setStats(data.data);
      } else {
        setEmptyStats();
      }
    } catch (error) {
      setEmptyStats();
    }
  };

  const setEmptyPapers = () => {
    setPapers([]);
  };

  const setEmptyStats = () => {
    setStats({
      totalPapers: 0,
      totalDownloads: 0,
      activeUsers: 0,
      pendingApprovals: 0,
      categoryBreakdown: [],
      topDownloaded: []
    });
  };

  const handleCreate = () => {
    setFormData({
      title: '',
      category: 'school',
      board: '',
      subject: '',
      year: new Date().getFullYear(),
      language: 'English',
      difficulty: 'medium',
      hasSolution: false,
      isVerified: false,
      isFeatured: false,
      status: 'pending'
    });
    setModalMode('create');
    setShowModal(true);
  };

  const handleEdit = (paper: Paper) => {
    setSelectedPaper(paper);
    setFormData(paper);
    setModalMode('edit');
    setShowModal(true);
  };

  const handleView = (paper: Paper) => {
    setSelectedPaper(paper);
    setModalMode('view');
    setShowModal(true);
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const url = modalMode === 'create' 
        ? `${API_BASE_URL}/papers` 
        : `${API_BASE_URL}/papers/${selectedPaper?.id}`;
      
      const response = await fetch(url, {
        method: modalMode === 'create' ? 'POST' : 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setShowModal(false);
        fetchPapers();
      }
    } catch (error) {
      console.error('Failed to save paper:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this paper?')) return;
    
    try {
      const token = localStorage.getItem('authToken');
      await fetch(`${API_BASE_URL}/papers/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      fetchPapers();
    } catch (error) {
      console.error('Failed to delete paper:', error);
    }
  };

  const handleToggleStatus = async (paper: Paper) => {
    try {
      const token = localStorage.getItem('authToken');
      await fetch(`${API_BASE_URL}/papers/${paper.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          status: paper.status === 'active' ? 'inactive' : 'active' 
        })
      });
      fetchPapers();
    } catch (error) {
      console.error('Failed to toggle status:', error);
    }
  };

  const handleToggleFeatured = async (paper: Paper) => {
    try {
      const token = localStorage.getItem('authToken');
      await fetch(`${API_BASE_URL}/papers/${paper.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ isFeatured: !paper.isFeatured })
      });
      fetchPapers();
    } catch (error) {
      console.error('Failed to toggle featured:', error);
    }
  };

  const filteredPapers = papers.filter(paper => {
    const matchesSearch = paper.title.toLowerCase().includes(search.toLowerCase()) ||
                          paper.subject.toLowerCase().includes(search.toLowerCase()) ||
                          paper.board.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = !filterCategory || paper.category === filterCategory;
    const matchesStatus = !filterStatus || paper.status === filterStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'school': return 'bg-blue-100 text-blue-800';
      case 'college': return 'bg-purple-100 text-purple-800';
      case 'competitive': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-orange-100 text-orange-800';
      case 'expert': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">📚 Papers Management</h1>
          <p className="text-gray-600">Manage previous year question papers across all categories</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => fetchPapers()}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <button
            onClick={handleCreate}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            <Plus className="w-4 h-4" />
            Add Paper
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100">Total Papers</p>
                <p className="text-3xl font-bold">{stats.totalPapers}</p>
              </div>
              <FileText className="w-10 h-10 text-blue-200" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100">Total Downloads</p>
                <p className="text-3xl font-bold">{(stats.totalDownloads / 1000).toFixed(0)}K</p>
              </div>
              <Download className="w-10 h-10 text-green-200" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100">Active Users</p>
                <p className="text-3xl font-bold">{(stats.activeUsers / 1000).toFixed(1)}K</p>
              </div>
              <TrendingUp className="w-10 h-10 text-purple-200" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100">Pending Approvals</p>
                <p className="text-3xl font-bold">{stats.pendingApprovals}</p>
              </div>
              <AlertCircle className="w-10 h-10 text-orange-200" />
            </div>
          </motion.div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <div className="flex gap-4">
          {[
            { id: 'papers', label: 'All Papers', icon: FileText },
            { id: 'analytics', label: 'Analytics', icon: BarChart3 },
            { id: 'bulk', label: 'Bulk Upload', icon: Upload }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Papers Tab */}
      {activeTab === 'papers' && (
        <>
          {/* Filters */}
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex-1 min-w-[300px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search papers by title, subject, or board..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </div>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Categories</option>
              <option value="school">School</option>
              <option value="college">College</option>
              <option value="competitive">Competitive</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="pending">Pending</option>
            </select>
          </div>

          {/* Papers Table */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Paper</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Category</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Board</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Year</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Downloads</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Rating</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Status</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredPapers.map((paper) => (
                  <tr key={paper.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                          <FileText className="w-5 h-5 text-primary-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-800 dark:text-gray-100">{paper.title}</p>
                          <p className="text-sm text-gray-500">{paper.subject}</p>
                        </div>
                        {paper.isFeatured && (
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${getCategoryColor(paper.category)}`}>
                        {paper.category}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-gray-600 dark:text-gray-300">{paper.board}</td>
                    <td className="px-4 py-4 text-gray-600 dark:text-gray-300">{paper.year}</td>
                    <td className="px-4 py-4 text-gray-600 dark:text-gray-300">{paper.downloadCount.toLocaleString()}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="text-gray-600 dark:text-gray-300">{paper.rating}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(paper.status)}`}>
                        {paper.status}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleView(paper)}
                          className="p-1 text-gray-500 dark:text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(paper)}
                          className="p-1 text-gray-500 dark:text-gray-400 hover:text-green-600 hover:bg-green-50 rounded"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleToggleFeatured(paper)}
                          className={`p-1 rounded ${paper.isFeatured ? 'text-yellow-600 bg-yellow-50' : 'text-gray-500 dark:text-gray-400 hover:text-yellow-600 hover:bg-yellow-50'}`}
                          title="Toggle Featured"
                        >
                          <Star className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(paper.id)}
                          className="p-1 text-gray-500 dark:text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                          title="Delete"
                        >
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
      {activeTab === 'analytics' && stats && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Category Breakdown */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Category Breakdown</h3>
            <div className="space-y-4">
              {stats.categoryBreakdown.map((item, index) => (
                <div key={index}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600 dark:text-gray-300">{item.category}</span>
                    <span className="font-medium">{item.count} papers</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full"
                      style={{ width: `${(item.count / stats.totalPapers) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Downloaded */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Top Downloaded Papers</h3>
            <div className="space-y-3">
              {stats.topDownloaded.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </span>
                    <span className="text-gray-700 dark:text-gray-300">{item.title}</span>
                  </div>
                  <span className="text-gray-500">{item.downloads.toLocaleString()} downloads</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bulk Upload Tab */}
      {activeTab === 'bulk' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Upload className="w-8 h-8 text-primary-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">Bulk Upload Papers</h3>
            <p className="text-gray-600 mb-6">Upload multiple papers at once using CSV or Excel file</p>
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 hover:border-primary-500 transition-colors">
              <input type="file" accept=".csv,.xlsx" className="hidden" id="bulk-upload" />
              <label htmlFor="bulk-upload" className="cursor-pointer">
                <p className="text-gray-500 dark:text-gray-400 mb-2">Drag and drop your file here, or click to browse</p>
                <p className="text-sm text-gray-400">Supported formats: CSV, XLSX</p>
              </label>
            </div>
            <button className="mt-6 px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
              Download Template
            </button>
          </div>
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-xl dark:shadow-gray-900/40 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b">
                <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">
                  {modalMode === 'create' ? 'Add New Paper' : modalMode === 'edit' ? 'Edit Paper' : 'Paper Details'}
                </h2>
                <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title *</label>
                    <input
                      type="text"
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      disabled={modalMode === 'view'}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100 dark:bg-gray-800"
                      placeholder="e.g., CBSE Class 12 Physics 2024"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category *</label>
                    <select
                      value={formData.category || ''}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                      disabled={modalMode === 'view'}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100 dark:bg-gray-800"
                    >
                      <option value="school">School</option>
                      <option value="college">College</option>
                      <option value="competitive">Competitive</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Board *</label>
                    <input
                      type="text"
                      value={formData.board || ''}
                      onChange={(e) => setFormData({ ...formData, board: e.target.value })}
                      disabled={modalMode === 'view'}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100 dark:bg-gray-800"
                      placeholder="e.g., CBSE, ICSE, UP Board"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subject *</label>
                    <input
                      type="text"
                      value={formData.subject || ''}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      disabled={modalMode === 'view'}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100 dark:bg-gray-800"
                      placeholder="e.g., Physics, Mathematics"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Year *</label>
                    <input
                      type="number"
                      value={formData.year || ''}
                      onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                      disabled={modalMode === 'view'}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100 dark:bg-gray-800"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Class Level</label>
                    <select
                      value={formData.classLevel || ''}
                      onChange={(e) => setFormData({ ...formData, classLevel: e.target.value })}
                      disabled={modalMode === 'view'}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100 dark:bg-gray-800"
                    >
                      <option value="">Select Class</option>
                      <option value="10">Class 10</option>
                      <option value="11">Class 11</option>
                      <option value="12">Class 12</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Language</label>
                    <select
                      value={formData.language || ''}
                      onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                      disabled={modalMode === 'view'}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100 dark:bg-gray-800"
                    >
                      <option value="English">English</option>
                      <option value="Hindi">Hindi</option>
                      <option value="Both">Bilingual</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Difficulty</label>
                    <select
                      value={formData.difficulty || ''}
                      onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as any })}
                      disabled={modalMode === 'view'}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100 dark:bg-gray-800"
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                      <option value="expert">Expert</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                    <select
                      value={formData.status || ''}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                      disabled={modalMode === 'view'}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100 dark:bg-gray-800"
                    >
                      <option value="pending">Pending</option>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>
                
                {/* Checkboxes */}
                <div className="flex flex-wrap gap-4 pt-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.hasSolution || false}
                      onChange={(e) => setFormData({ ...formData, hasSolution: e.target.checked })}
                      disabled={modalMode === 'view'}
                      className="w-4 h-4 text-primary-600"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Has Solution</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.isVerified || false}
                      onChange={(e) => setFormData({ ...formData, isVerified: e.target.checked })}
                      disabled={modalMode === 'view'}
                      className="w-4 h-4 text-primary-600"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Verified</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.isFeatured || false}
                      onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                      disabled={modalMode === 'view'}
                      className="w-4 h-4 text-primary-600"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Featured</span>
                  </label>
                </div>
              </div>

              {/* Modal Footer */}
              {modalMode !== 'view' && (
                <div className="flex justify-end gap-3 p-6 border-t">
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    {modalMode === 'create' ? 'Create Paper' : 'Save Changes'}
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PapersManagement;
