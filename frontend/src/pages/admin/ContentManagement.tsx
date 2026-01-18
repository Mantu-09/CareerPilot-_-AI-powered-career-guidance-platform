import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  GraduationCap,
  Briefcase,
  FileText,
  HelpCircle,
  Megaphone,
  ChevronRight,
  X,
  Save,
  Image,
  MapPin,
  Globe,
  Phone,
  Mail,
  Star,
  Building,
  BookOpen,
  Users,
  Filter,
  Download,
  Upload
} from 'lucide-react';

interface College {
  id: string;
  name: string;
  type: string;
  category: string;
  city: string;
  state: string;
  ranking?: number;
  rating: number;
  established: number;
  website?: string;
  phone?: string;
  email?: string;
  description?: string;
  image?: string;
  courses: string[];
  facilities: string[];
  accreditation: string[];
  status: 'active' | 'inactive' | 'pending';
  createdAt: string;
}

interface Career {
  id: string;
  title: string;
  category: string;
  description: string;
  skills: string[];
  education: string[];
  salaryRange: { min: number; max: number };
  growthRate: number;
  demandLevel: 'high' | 'medium' | 'low';
  relatedCareers: string[];
  status: 'active' | 'inactive';
  createdAt: string;
}

interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
  status: 'active' | 'inactive';
}

interface Announcement {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'success' | 'urgent';
  targetAudience: string[];
  startDate: string;
  endDate: string;
  status: 'active' | 'scheduled' | 'expired';
}

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

const ContentManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'colleges' | 'careers' | 'faqs' | 'announcements'>('colleges');
  const [colleges, setColleges] = useState<College[]>([]);
  const [careers, setCareers] = useState<Career[]>([]);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchContent();
  }, [activeTab]);

  const fetchContent = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('authToken');
      // For demo, using mock data
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Mock data
      setColleges([
        {
          id: '1',
          name: 'Indian Institute of Technology Delhi',
          type: 'government',
          category: 'engineering',
          city: 'New Delhi',
          state: 'Delhi',
          ranking: 1,
          rating: 4.8,
          established: 1961,
          website: 'https://iitd.ac.in',
          phone: '+91-11-26591999',
          email: 'info@iitd.ac.in',
          description: 'Premier engineering institution in India',
          courses: ['B.Tech', 'M.Tech', 'PhD'],
          facilities: ['Library', 'Labs', 'Sports Complex', 'Hostels'],
          accreditation: ['NAAC A++', 'NBA'],
          status: 'active',
          createdAt: '2024-01-15'
        },
        {
          id: '2',
          name: 'All India Institute of Medical Sciences',
          type: 'government',
          category: 'medical',
          city: 'New Delhi',
          state: 'Delhi',
          ranking: 1,
          rating: 4.9,
          established: 1956,
          website: 'https://aiims.edu',
          courses: ['MBBS', 'MD', 'MS', 'PhD'],
          facilities: ['Hospital', 'Research Labs', 'Library'],
          accreditation: ['MCI', 'NAAC A++'],
          status: 'active',
          createdAt: '2024-01-10'
        }
      ]);

      setCareers([
        {
          id: '1',
          title: 'Software Engineer',
          category: 'Technology',
          description: 'Design, develop, and maintain software applications',
          skills: ['Programming', 'Problem Solving', 'System Design'],
          education: ['B.Tech CS/IT', 'BCA', 'MCA'],
          salaryRange: { min: 600000, max: 3000000 },
          growthRate: 22,
          demandLevel: 'high',
          relatedCareers: ['Data Scientist', 'DevOps Engineer'],
          status: 'active',
          createdAt: '2024-01-01'
        },
        {
          id: '2',
          title: 'Data Scientist',
          category: 'Technology',
          description: 'Analyze complex data to help companies make decisions',
          skills: ['Machine Learning', 'Statistics', 'Python', 'SQL'],
          education: ['B.Tech', 'M.Tech', 'MS Data Science'],
          salaryRange: { min: 800000, max: 4000000 },
          growthRate: 35,
          demandLevel: 'high',
          relatedCareers: ['ML Engineer', 'Business Analyst'],
          status: 'active',
          createdAt: '2024-01-02'
        }
      ]);

      setFaqs([
        {
          id: '1',
          question: 'How do I take the career assessment?',
          answer: 'Navigate to the Assessment section from the main menu and follow the instructions to complete your personalized career assessment.',
          category: 'Assessment',
          order: 1,
          status: 'active'
        },
        {
          id: '2',
          question: 'How can I book a counselor session?',
          answer: 'Go to the Counselors page, browse available counselors, and click on Book Session to schedule an appointment.',
          category: 'Counseling',
          order: 2,
          status: 'active'
        }
      ]);

      setAnnouncements([
        {
          id: '1',
          title: 'New Assessment Features Released',
          content: 'We have updated our career assessment with new personality insights.',
          type: 'info',
          targetAudience: ['students', 'parents'],
          startDate: '2024-12-01',
          endDate: '2024-12-31',
          status: 'active'
        }
      ]);

    } catch (err) {
      console.error('Failed to fetch content:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    // API call to delete
    fetchContent();
  };

  const tabs = [
    { id: 'colleges', label: 'Colleges', icon: GraduationCap, count: colleges.length },
    { id: 'careers', label: 'Career Paths', icon: Briefcase, count: careers.length },
    { id: 'faqs', label: 'FAQs', icon: HelpCircle, count: faqs.length },
    { id: 'announcements', label: 'Announcements', icon: Megaphone, count: announcements.length }
  ];

  const renderCollegesTable = () => (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">College</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Type</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Location</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Ranking</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {colleges.filter(c => c.name.toLowerCase().includes(search.toLowerCase())).map(college => (
            <tr key={college.id} className="hover:bg-gray-50">
              <td className="px-4 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                    <GraduationCap className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{college.name}</p>
                    <p className="text-sm text-gray-500">{college.category}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-4">
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  college.type === 'government' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
                }`}>
                  {college.type}
                </span>
              </td>
              <td className="px-4 py-4 text-gray-600">
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {college.city}, {college.state}
                </div>
              </td>
              <td className="px-4 py-4">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span className="font-medium">{college.rating}</span>
                  {college.ranking && <span className="text-gray-500 text-sm ml-2">#{college.ranking}</span>}
                </div>
              </td>
              <td className="px-4 py-4">
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  college.status === 'active' ? 'bg-green-100 text-green-700' :
                  college.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {college.status}
                </span>
              </td>
              <td className="px-4 py-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => { setSelectedItem(college); setModalMode('view'); setShowModal(true); }}
                    className="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg"
                    title="View"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => { setSelectedItem(college); setModalMode('edit'); setShowModal(true); }}
                    className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                    title="Edit"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(college.id)}
                    className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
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
  );

  const renderCareersTable = () => (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Career</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Category</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Salary Range</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Demand</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Growth</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {careers.filter(c => c.title.toLowerCase().includes(search.toLowerCase())).map(career => (
            <tr key={career.id} className="hover:bg-gray-50">
              <td className="px-4 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-accent-100 rounded-lg flex items-center justify-center">
                    <Briefcase className="w-5 h-5 text-accent-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{career.title}</p>
                    <p className="text-sm text-gray-500">{career.skills.slice(0, 2).join(', ')}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-4 text-gray-600">{career.category}</td>
              <td className="px-4 py-4 text-gray-600">
                ₹{(career.salaryRange.min / 100000).toFixed(1)}L - ₹{(career.salaryRange.max / 100000).toFixed(1)}L
              </td>
              <td className="px-4 py-4">
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  career.demandLevel === 'high' ? 'bg-green-100 text-green-700' :
                  career.demandLevel === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {career.demandLevel}
                </span>
              </td>
              <td className="px-4 py-4">
                <span className="text-green-600 font-medium">+{career.growthRate}%</span>
              </td>
              <td className="px-4 py-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => { setSelectedItem(career); setModalMode('view'); setShowModal(true); }}
                    className="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg"
                    title="View"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => { setSelectedItem(career); setModalMode('edit'); setShowModal(true); }}
                    className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                    title="Edit"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(career.id)}
                    className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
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
  );

  const renderFAQsTable = () => (
    <div className="space-y-4">
      {faqs.filter(f => f.question.toLowerCase().includes(search.toLowerCase())).map(faq => (
        <div key={faq.id} className="bg-white border border-gray-200 rounded-xl p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2 py-1 text-xs font-medium bg-primary-100 text-primary-700 rounded-full">
                  {faq.category}
                </span>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  faq.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {faq.status}
                </span>
              </div>
              <h4 className="font-medium text-gray-900 mb-2">{faq.question}</h4>
              <p className="text-gray-600 text-sm">{faq.answer}</p>
            </div>
            <div className="flex items-center gap-2 ml-4">
              <button
                onClick={() => { setSelectedItem(faq); setModalMode('edit'); setShowModal(true); }}
                className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                title="Edit"
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(faq.id)}
                className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderAnnouncementsTable = () => (
    <div className="space-y-4">
      {announcements.filter(a => a.title.toLowerCase().includes(search.toLowerCase())).map(announcement => (
        <div key={announcement.id} className={`border rounded-xl p-4 ${
          announcement.type === 'urgent' ? 'bg-red-50 border-red-200' :
          announcement.type === 'warning' ? 'bg-yellow-50 border-yellow-200' :
          announcement.type === 'success' ? 'bg-green-50 border-green-200' :
          'bg-blue-50 border-blue-200'
        }`}>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  announcement.type === 'urgent' ? 'bg-red-100 text-red-700' :
                  announcement.type === 'warning' ? 'bg-yellow-100 text-yellow-700' :
                  announcement.type === 'success' ? 'bg-green-100 text-green-700' :
                  'bg-blue-100 text-blue-700'
                }`}>
                  {announcement.type}
                </span>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  announcement.status === 'active' ? 'bg-green-100 text-green-700' :
                  announcement.status === 'scheduled' ? 'bg-purple-100 text-purple-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {announcement.status}
                </span>
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">{announcement.title}</h4>
              <p className="text-gray-700 text-sm mb-2">{announcement.content}</p>
              <p className="text-xs text-gray-500">
                {announcement.startDate} - {announcement.endDate} | Target: {announcement.targetAudience.join(', ')}
              </p>
            </div>
            <div className="flex items-center gap-2 ml-4">
              <button
                onClick={() => { setSelectedItem(announcement); setModalMode('edit'); setShowModal(true); }}
                className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                title="Edit"
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(announcement.id)}
                className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Content Management</h1>
          <p className="text-gray-600">Manage colleges, career paths, FAQs, and announcements</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50">
            <Upload className="w-4 h-4" />
            Import
          </button>
          <button className="flex items-center gap-2 px-4 py-2 text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50">
            <Download className="w-4 h-4" />
            Export
          </button>
          <button
            onClick={() => { setSelectedItem(null); setModalMode('create'); setShowModal(true); }}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700"
          >
            <Plus className="w-4 h-4" />
            Add New
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="border-b border-gray-200">
          <div className="flex overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-primary-600 text-primary-600 bg-primary-50'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
                <span className={`px-2 py-0.5 text-xs rounded-full ${
                  activeTab === tab.id ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-600'
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Search & Filters */}
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder={`Search ${activeTab}...`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <button className="flex items-center gap-2 px-4 py-2 text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
              <Filter className="w-4 h-4" />
              Filters
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <>
              {activeTab === 'colleges' && renderCollegesTable()}
              {activeTab === 'careers' && renderCareersTable()}
              {activeTab === 'faqs' && renderFAQsTable()}
              {activeTab === 'announcements' && renderAnnouncementsTable()}
            </>
          )}
        </div>
      </div>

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
              className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">
                  {modalMode === 'create' ? `Add New ${activeTab.slice(0, -1)}` :
                   modalMode === 'edit' ? `Edit ${activeTab.slice(0, -1)}` :
                   `${activeTab.slice(0, -1)} Details`}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 rounded-lg"
                  title="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6">
                {/* Form content based on activeTab and modalMode */}
                <p className="text-gray-500 text-center py-8">
                  Form for {modalMode} {activeTab} will be implemented here
                </p>
              </div>
              <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200"
                >
                  Cancel
                </button>
                {modalMode !== 'view' && (
                  <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700">
                    <Save className="w-4 h-4" />
                    {modalMode === 'create' ? 'Create' : 'Save Changes'}
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ContentManagement;
