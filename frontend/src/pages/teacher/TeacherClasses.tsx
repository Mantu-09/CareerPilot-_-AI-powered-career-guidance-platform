import React, { useState } from 'react';
import {
  Plus,
  Search,  MoreVertical,
  Users,
  Clock,
  IndianRupee,
  Star,  Edit2,  Copy,
  X,
  BookOpen,
  Video,
  MapPin,
  Globe,
  ChevronRight
} from 'lucide-react';

// Empty initial data - will be populated from API
const initialClasses: any[] = [];

const TeacherClasses: React.FC = () => {
  const [classes] = useState(initialClasses);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);  const filteredClasses = classes.filter(cls => {
    const matchesSearch = cls.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         cls.subject.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || cls.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: classes.length,
    active: classes.filter(c => c.status === 'active').length,
    draft: classes.filter(c => c.status === 'draft').length,
    totalStudents: classes.reduce((sum, c) => sum + c.currentEnrollment, 0),
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      active: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300',
      draft: 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300',
      paused: 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300',
      completed: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300',
    };
    return styles[status] || styles.draft;
  };

  const getModeIcon = (mode: string) => {
    switch (mode) {
      case 'online': return <Video className="w-4 h-4 text-blue-500" />;
      case 'offline': return <MapPin className="w-4 h-4 text-green-500" />;
      case 'hybrid': return <Globe className="w-4 h-4 text-purple-500" />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">My Classes</h1>
          <p className="text-gray-500 dark:text-gray-400">Create and manage your classes</p>
        </div>
        <button 
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus size={18} />
          Create New Class
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Classes</p>
          <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{stats.total}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
          <p className="text-sm text-gray-500 dark:text-gray-400">Active</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.active}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
          <p className="text-sm text-gray-500 dark:text-gray-400">Drafts</p>
          <p className="text-2xl font-bold text-gray-600 dark:text-gray-300">{stats.draft}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Students</p>
          <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{stats.totalStudents}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 dark:text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search classes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="paused">Paused</option>
          </select>
        </div>
      </div>

      {/* Classes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredClasses.map((cls) => (
          <div key={cls.id} className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
            {/* Card Header */}
            <div className="p-5 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  {getModeIcon(cls.mode)}
                  <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">{cls.mode}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusBadge(cls.status)}`}>
                    {cls.status}
                  </span>
                  <button className="p-1 text-gray-400 hover:text-gray-600 dark:text-gray-300 rounded">
                    <MoreVertical size={18} />
                  </button>
                </div>
              </div>
              <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-1">{cls.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">{cls.description}</p>
            </div>

            {/* Card Body */}
            <div className="p-5 space-y-4">
              {/* Subject & Grade */}
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600 dark:text-gray-300">{cls.subject}</span>
                </div>
                <span className="text-gray-300">•</span>
                <span className="text-gray-600 dark:text-gray-300">{cls.grade}</span>
              </div>

              {/* Schedule */}
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                <Clock className="w-4 h-4 text-gray-400" />
                <span>{cls.schedule.days.join(', ')}</span>
              </div>

              {/* Stats Row */}
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600 dark:text-gray-300">
                    {cls.currentEnrollment}/{cls.maxStudents} students
                  </span>
                </div>
                {cls.rating > 0 && (
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-gray-600 dark:text-gray-300">{cls.rating}</span>
                    <span className="text-gray-400">({cls.totalReviews})</span>
                  </div>
                )}
              </div>

              {/* Pricing */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-semibold">
                  <IndianRupee className="w-4 h-4" />
                  {cls.pricePerSession}/session
                </div>
                {cls.pricePerMonth && (
                  <span className="text-sm text-gray-400 dark:text-gray-500 dark:text-gray-400">
                    or ₹{cls.pricePerMonth.toLocaleString()}/month
                  </span>
                )}
              </div>

              {/* Progress */}
              {cls.totalSessions > 0 && (
                <div>
                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                    <span>Sessions Progress</span>
                    <span>{cls.sessionsCompleted}/{cls.totalSessions}</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                    <div 
                      className="bg-indigo-500 h-1.5 rounded-full"
                      style={{ width: `${(cls.sessionsCompleted / cls.totalSessions) * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>

            {/* Card Footer */}
            <div className="px-5 py-3 bg-gray-50 dark:bg-gray-900 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700 flex items-center justify-between">
              <button className="text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 dark:text-indigo-200 font-medium flex items-center gap-1">
                View Details <ChevronRight size={16} />
              </button>
              <div className="flex items-center gap-2">
                <button className="p-2 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 rounded-lg transition-colors">
                  <Edit2 size={16} />
                </button>
                <button className="p-2 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 rounded-lg transition-colors">
                  <Copy size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredClasses.length === 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm p-12 text-center">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-800 dark:text-gray-100 mb-2">No classes found</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">Create your first class to start teaching</p>
          <button 
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            <Plus size={18} />
            Create Class
          </button>
        </div>
      )}

      {/* Create Class Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700 flex items-center justify-between sticky top-0 bg-white dark:bg-gray-800">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">Create New Class</h2>
              <button onClick={() => setShowCreateModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Class Title *</label>
                <input 
                  type="text" 
                  placeholder="e.g., Mathematics - JEE Advanced"
                  className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500" 
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description *</label>
                <textarea 
                  rows={3}
                  placeholder="Describe what students will learn..."
                  className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500" 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subject *</label>
                  <select className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500">
                    <option>Mathematics</option>
                    <option>Physics</option>
                    <option>Chemistry</option>
                    <option>Biology</option>
                    <option>English</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Grade Level *</label>
                  <select className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500">
                    <option>8th-9th</option>
                    <option>10th</option>
                    <option>11th</option>
                    <option>12th</option>
                    <option>College</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Class Type *</label>
                  <select className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500">
                    <option value="individual">Individual (1-on-1)</option>
                    <option value="group">Group (2-10 students)</option>
                    <option value="batch">Batch (10+ students)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Teaching Mode *</label>
                  <select className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500">
                    <option value="online">Online</option>
                    <option value="offline">Offline</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Max Students</label>
                  <input 
                    type="number" 
                    min="1"
                    placeholder="10"
                    className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Session Duration (mins)</label>
                  <input 
                    type="number" 
                    min="30"
                    step="15"
                    placeholder="60"
                    className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price per Session (₹)</label>
                  <input 
                    type="number" 
                    min="0"
                    placeholder="500"
                    className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Monthly Package Price (₹)</label>
                  <input 
                    type="number" 
                    min="0"
                    placeholder="8000"
                    className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500" 
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Schedule *</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                    <label key={day} className="flex items-center gap-2 px-3 py-1.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
                      <input type="checkbox" className="rounded text-indigo-600 dark:text-indigo-400 focus:ring-indigo-500" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">{day.slice(0, 3)}</span>
                    </label>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-4 mt-3">
                  <div>
                    <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Start Time</label>
                    <input type="time" className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">End Time</label>
                    <input type="time" className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500" />
                  </div>
                </div>
              </div>
            </div>
            <div className="p-6 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700 flex gap-3 justify-end sticky bottom-0 bg-white dark:bg-gray-800">
              <button 
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button className="px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
                Save as Draft
              </button>
              <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                Create & Publish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherClasses;
