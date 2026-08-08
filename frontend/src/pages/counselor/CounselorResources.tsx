import React, { useState } from 'react';
import {
  FileText,
  Search,
  Plus,  Download,
  Upload,
  Folder,
  File,
  Video,
  Image,
  Link,
  MoreVertical,  Trash2,
  Share2,
  Eye,  Users,
  Star,
  BookOpen,  Grid,
  List
} from 'lucide-react';

interface Resource {
  id: number;
  title: string;
  description: string;
  type: 'document' | 'video' | 'image' | 'link' | 'template';
  category: string;
  tags: string[];
  fileSize?: string;
  views: number;
  downloads: number;
  sharedWith: number;
  createdAt: string;
  updatedAt: string;
  isFeatured: boolean;
}

const CounselorResources: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showUploadModal, setShowUploadModal] = useState(false);

  const categories = [
    { id: 'all', name: 'All Resources', count: 24 },
    { id: 'career', name: 'Career Guidance', count: 8 },
    { id: 'assessment', name: 'Assessments', count: 5 },
    { id: 'worksheets', name: 'Worksheets', count: 6 },
    { id: 'templates', name: 'Templates', count: 3 },
    { id: 'reading', name: 'Reading Materials', count: 2 }
  ];

  const resources: Resource[] = [
    {
      id: 1,
      title: 'Career Path Exploration Worksheet',
      description: 'A comprehensive worksheet to help clients identify their interests, skills, and potential career paths.',
      type: 'document',
      category: 'worksheets',
      tags: ['Career', 'Self-Assessment', 'Worksheet'],
      fileSize: '2.5 MB',
      views: 156,
      downloads: 89,
      sharedWith: 45,
      createdAt: '2024-01-15',
      updatedAt: '2024-02-20',
      isFeatured: true
    },
    {
      id: 2,
      title: 'Goal Setting Template',
      description: 'SMART goals template for career planning and personal development.',
      type: 'template',
      category: 'templates',
      tags: ['Goals', 'Planning', 'Template'],
      fileSize: '1.2 MB',
      views: 234,
      downloads: 145,
      sharedWith: 78,
      createdAt: '2024-01-10',
      updatedAt: '2024-02-18',
      isFeatured: true
    },
    {
      id: 3,
      title: 'Industry Overview: IT Sector',
      description: 'Detailed overview of career opportunities in the IT sector for 2024.',
      type: 'document',
      category: 'career',
      tags: ['IT', 'Industry', 'Career Guide'],
      fileSize: '5.8 MB',
      views: 312,
      downloads: 178,
      sharedWith: 92,
      createdAt: '2024-02-01',
      updatedAt: '2024-02-15',
      isFeatured: false
    },
    {
      id: 4,
      title: 'Personality Assessment Guide',
      description: 'Instructions and interpretation guide for Myers-Briggs Type Indicator.',
      type: 'document',
      category: 'assessment',
      tags: ['MBTI', 'Personality', 'Assessment'],
      fileSize: '3.4 MB',
      views: 189,
      downloads: 98,
      sharedWith: 56,
      createdAt: '2024-01-20',
      updatedAt: '2024-02-10',
      isFeatured: false
    },
    {
      id: 5,
      title: 'Stress Management Video',
      description: 'A 15-minute video on effective stress management techniques for professionals.',
      type: 'video',
      category: 'reading',
      tags: ['Stress', 'Wellness', 'Video'],
      views: 445,
      downloads: 0,
      sharedWith: 120,
      createdAt: '2024-02-05',
      updatedAt: '2024-02-05',
      isFeatured: true
    },
    {
      id: 6,
      title: 'Resume Writing Checklist',
      description: 'Essential checklist for creating professional resumes.',
      type: 'template',
      category: 'templates',
      tags: ['Resume', 'Job Search', 'Checklist'],
      fileSize: '0.8 MB',
      views: 567,
      downloads: 423,
      sharedWith: 156,
      createdAt: '2024-01-25',
      updatedAt: '2024-02-22',
      isFeatured: false
    }
  ];

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'document': return FileText;
      case 'video': return Video;
      case 'image': return Image;
      case 'link': return Link;
      case 'template': return BookOpen;
      default: return File;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'document': return 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400';
      case 'video': return 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400';
      case 'image': return 'bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400';
      case 'link': return 'bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400';
      case 'template': return 'bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300';
    }
  };

  const filteredResources = resources.filter(resource => {
    const matchesSearch = resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         resource.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || resource.category === selectedCategory;
    const matchesType = selectedType === 'all' || resource.type === selectedType;
    return matchesSearch && matchesCategory && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Resources</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage and share counseling materials</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowUploadModal(true)}
            className="inline-flex items-center px-5 py-2.5 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:from-teal-600 hover:to-cyan-600 transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Resource
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-teal-100 dark:bg-teal-900/40 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">24</p>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Total Resources</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-cyan-100 dark:bg-cyan-900/40 rounded-lg flex items-center justify-center">
              <Download className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">933</p>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Downloads</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/40 rounded-lg flex items-center justify-center">
              <Eye className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">1.9K</p>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Views</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/40 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">547</p>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Shared With</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Categories Sidebar */}
        <div className="lg:w-64 flex-shrink-0">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-4">
            <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Categories</h3>
            <div className="space-y-1">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors ${
                    selectedCategory === cat.id
                      ? 'bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700'
                  }`}
                >
                  <span>{cat.name}</span>
                  <span className={`text-sm ${
                    selectedCategory === cat.id ? 'text-teal-600 dark:text-teal-400' : 'text-gray-400 dark:text-gray-500 dark:text-gray-400'
                  }`}>{cat.count}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-4 mt-4">
            <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Quick Actions</h3>
            <div className="space-y-2">
              <button className="w-full flex items-center px-3 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 rounded-lg transition-colors">
                <Upload className="w-5 h-5 mr-2 text-teal-500" />
                Upload Files
              </button>
              <button className="w-full flex items-center px-3 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 rounded-lg transition-colors">
                <Folder className="w-5 h-5 mr-2 text-cyan-500" />
                New Folder
              </button>
              <button className="w-full flex items-center px-3 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 rounded-lg transition-colors">
                <Link className="w-5 h-5 mr-2 text-blue-500" />
                Add Link
              </button>
            </div>
          </div>
        </div>

        {/* Resources List */}
        <div className="flex-1">
          {/* Filters */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-4 mb-4">
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 dark:text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search resources..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div className="flex items-center space-x-3">
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="all">All Types</option>
                  <option value="document">Documents</option>
                  <option value="video">Videos</option>
                  <option value="template">Templates</option>
                  <option value="link">Links</option>
                </select>
                <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded ${viewMode === 'grid' ? 'bg-white dark:bg-gray-800 shadow-sm' : ''}`}
                  >
                    <Grid className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded ${viewMode === 'list' ? 'bg-white dark:bg-gray-800 shadow-sm' : ''}`}
                  >
                    <List className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Resources Grid/List */}
          {viewMode === 'grid' ? (
            <div className="grid md:grid-cols-2 gap-4">
              {filteredResources.map((resource) => {
                const TypeIcon = getTypeIcon(resource.type);
                return (
                  <div key={resource.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-5 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getTypeColor(resource.type)}`}>
                        <TypeIcon className="w-6 h-6" />
                      </div>
                      <div className="flex items-center space-x-2">
                        {resource.isFeatured && (
                          <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                        )}
                        <button className="p-1 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded">
                          <MoreVertical className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                    <h3 className="font-semibold text-gray-800 dark:text-gray-100 mt-3">{resource.title}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{resource.description}</p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {resource.tags.slice(0, 3).map((tag, idx) => (
                        <span key={idx} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-xs rounded-full">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between mt-4 pt-4 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
                      <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                        <span className="flex items-center">
                          <Eye className="w-4 h-4 mr-1" />
                          {resource.views}
                        </span>
                        <span className="flex items-center">
                          <Download className="w-4 h-4 mr-1" />
                          {resource.downloads}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button className="p-2 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-teal-600 dark:hover:text-teal-300 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/30 dark:bg-teal-900/30 rounded-lg transition-colors">
                          <Share2 className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-teal-600 dark:hover:text-teal-300 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/30 dark:bg-teal-900/30 rounded-lg transition-colors">
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Resource</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Category</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Views</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Downloads</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {filteredResources.map((resource) => {
                    const TypeIcon = getTypeIcon(resource.type);
          return (
                      <tr key={resource.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getTypeColor(resource.type)}`}>
                              <TypeIcon className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-800 dark:text-gray-100">{resource.title}</p>
                              <p className="text-sm text-gray-500 dark:text-gray-400">{resource.fileSize || 'Link'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-sm rounded capitalize">
                            {resource.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{resource.views}</td>
                        <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{resource.downloads}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-2">
                            <button className="p-2 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-300 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 dark:bg-blue-900/30 rounded-lg">
                              <Eye className="w-4 h-4" />
                            </button>
                            <button className="p-2 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-teal-600 dark:hover:text-teal-300 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/30 dark:bg-teal-900/30 rounded-lg">
                              <Share2 className="w-4 h-4" />
                            </button>
                            <button className="p-2 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-300 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 rounded-lg">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-lg mx-4 p-6">
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4">Upload Resource</h2>
            <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl p-8 text-center hover:border-teal-300 dark:border-teal-700 transition-colors">
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 dark:text-gray-300">Drag and drop files here, or click to browse</p>
              <p className="text-sm text-gray-400 mt-1">PDF, DOC, PPT, MP4 up to 50MB</p>
              <button className="mt-4 px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors">
                Browse Files
              </button>
            </div>
            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Title</label>
                <input
                  type="text"
                  className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="Resource title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Category</label>
                <select className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500">
                  <option>Select category...</option>
                  {categories.slice(1).map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowUploadModal(false)}
                className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button className="px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:from-teal-600 hover:to-cyan-600 transition-colors">
                Upload
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CounselorResources;
