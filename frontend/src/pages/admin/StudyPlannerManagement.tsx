import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Users,
  TrendingUp,
  Clock,
  Target,
  CheckCircle,
  Settings,
  BarChart3,
  Plus,
  Edit,
  Trash2,
  Eye,
  RefreshCw,
  Save,
  Download,
  Search,
  Star,
  Zap,
  BookMarked
} from 'lucide-react';

interface StudyPlanStats {
  totalPlans: number;
  activePlans: number;
  completedPlans: number;
  totalUsers: number;
  avgCompletionRate: number;
  totalStudyHours: number;
}

interface StudyPlanTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  targetExam: string;
  duration: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  subjects: string[];
  weeklyHours: number;
  usageCount: number;
  rating: number;
  isActive: boolean;
  isFeatured: boolean;
}

interface UserPlan {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  templateName: string;
  targetExam: string;
  startDate: string;
  endDate: string;
  progress: number;
  status: 'active' | 'paused' | 'completed' | 'abandoned';
  totalTasks: number;
  completedTasks: number;
  streak: number;
}

interface PlannerSettings {
  defaultStudyHoursPerDay: number;
  reminderEnabled: boolean;
  reminderTime: string;
  streakBonusEnabled: boolean;
  gamificationEnabled: boolean;
  maxActiveGoals: number;
  aiSuggestionsEnabled: boolean;
  autoRescheduleEnabled: boolean;
}

const StudyPlannerManagement: React.FC = () => {
  const [stats, setStats] = useState<StudyPlanStats | null>(null);
  const [templates, setTemplates] = useState<StudyPlanTemplate[]>([]);
  const [userPlans, setUserPlans] = useState<UserPlan[]>([]);
  const [settings, setSettings] = useState<PlannerSettings>({
    defaultStudyHoursPerDay: 4,
    reminderEnabled: true,
    reminderTime: '18:00',
    streakBonusEnabled: true,
    gamificationEnabled: true,
    maxActiveGoals: 5,
    aiSuggestionsEnabled: true,
    autoRescheduleEnabled: true
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'templates' | 'user-plans' | 'settings'>('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [showModal, setShowModal] = useState(false);
  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchStats(),
        fetchTemplates(),
        fetchUserPlans()
      ]);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    setStats({
      totalPlans: 12450,
      activePlans: 8920,
      completedPlans: 2850,
      totalUsers: 15680,
      avgCompletionRate: 72.5,
      totalStudyHours: 456780
    });
  };

  const fetchTemplates = async () => {
    setTemplates([
      {
        id: '1',
        name: 'JEE Main Complete Preparation',
        description: 'Comprehensive 12-month study plan covering Physics, Chemistry, and Mathematics',
        category: 'Engineering',
        targetExam: 'JEE Main',
        duration: '12 months',
        difficulty: 'Advanced',
        subjects: ['Physics', 'Chemistry', 'Mathematics'],
        weeklyHours: 35,
        usageCount: 5420,
        rating: 4.8,
        isActive: true,
        isFeatured: true
      },
      {
        id: '2',
        name: 'NEET Crash Course',
        description: '6-month intensive preparation for NEET aspirants',
        category: 'Medical',
        targetExam: 'NEET',
        duration: '6 months',
        difficulty: 'Advanced',
        subjects: ['Physics', 'Chemistry', 'Biology'],
        weeklyHours: 40,
        usageCount: 4280,
        rating: 4.7,
        isActive: true,
        isFeatured: true
      },
      {
        id: '3',
        name: 'CAT Preparation Plan',
        description: '8-month structured plan for CAT exam preparation',
        category: 'Management',
        targetExam: 'CAT',
        duration: '8 months',
        difficulty: 'Intermediate',
        subjects: ['Quantitative Aptitude', 'Verbal Ability', 'Data Interpretation', 'Logical Reasoning'],
        weeklyHours: 25,
        usageCount: 2150,
        rating: 4.6,
        isActive: true,
        isFeatured: false
      },
      {
        id: '4',
        name: 'UPSC CSE Foundation',
        description: '18-month foundation plan for Civil Services Examination',
        category: 'Government',
        targetExam: 'UPSC CSE',
        duration: '18 months',
        difficulty: 'Advanced',
        subjects: ['History', 'Geography', 'Polity', 'Economy', 'Science', 'Current Affairs'],
        weeklyHours: 45,
        usageCount: 3890,
        rating: 4.9,
        isActive: true,
        isFeatured: true
      },
      {
        id: '5',
        name: 'Class 12 Board Exam Prep',
        description: '6-month preparation plan for Class 12 Board Exams',
        category: 'School',
        targetExam: 'Board Exams',
        duration: '6 months',
        difficulty: 'Beginner',
        subjects: ['All Subjects'],
        weeklyHours: 20,
        usageCount: 8920,
        rating: 4.5,
        isActive: true,
        isFeatured: false
      }
    ]);
  };

  const fetchUserPlans = async () => {
    setUserPlans([
      {
        id: '1',
        userId: 'usr_001',
        userName: 'Rahul Sharma',
        userEmail: 'rahul.sharma@email.com',
        templateName: 'JEE Main Complete Preparation',
        targetExam: 'JEE Main 2025',
        startDate: '2024-06-01',
        endDate: '2025-05-31',
        progress: 68,
        status: 'active',
        totalTasks: 420,
        completedTasks: 286,
        streak: 45
      },
      {
        id: '2',
        userId: 'usr_002',
        userName: 'Priya Patel',
        userEmail: 'priya.patel@email.com',
        templateName: 'NEET Crash Course',
        targetExam: 'NEET 2025',
        startDate: '2024-08-01',
        endDate: '2025-02-28',
        progress: 42,
        status: 'active',
        totalTasks: 280,
        completedTasks: 118,
        streak: 23
      },
      {
        id: '3',
        userId: 'usr_003',
        userName: 'Amit Kumar',
        userEmail: 'amit.kumar@email.com',
        templateName: 'CAT Preparation Plan',
        targetExam: 'CAT 2024',
        startDate: '2024-03-01',
        endDate: '2024-11-30',
        progress: 95,
        status: 'active',
        totalTasks: 320,
        completedTasks: 304,
        streak: 89
      },
      {
        id: '4',
        userId: 'usr_004',
        userName: 'Sneha Gupta',
        userEmail: 'sneha.gupta@email.com',
        templateName: 'UPSC CSE Foundation',
        targetExam: 'UPSC CSE 2025',
        startDate: '2024-01-01',
        endDate: '2025-06-30',
        progress: 55,
        status: 'paused',
        totalTasks: 540,
        completedTasks: 297,
        streak: 0
      },
      {
        id: '5',
        userId: 'usr_005',
        userName: 'Vikram Singh',
        userEmail: 'vikram.singh@email.com',
        templateName: 'Class 12 Board Exam Prep',
        targetExam: 'Board Exams 2024',
        startDate: '2023-09-01',
        endDate: '2024-02-28',
        progress: 100,
        status: 'completed',
        totalTasks: 180,
        completedTasks: 180,
        streak: 156
      }
    ]);
  };

  const handleToggleTemplate = (id: string, field: 'isActive' | 'isFeatured') => {
    setTemplates(prev => prev.map(t =>
      t.id === id ? { ...t, [field]: !t[field] } : t
    ));
  };

  const handleDeleteTemplate = (id: string) => {
    if (window.confirm('Are you sure you want to delete this template?')) {
      setTemplates(prev => prev.filter(t => t.id !== id));
    }
  };

  const handleSaveSettings = async () => {
    try {
      // Save settings to backend
      alert('Settings saved successfully!');
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300';
      case 'paused': return 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-300';
      case 'completed': return 'bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300';
      case 'abandoned': return 'bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-300';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner': return 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300';
      case 'Intermediate': return 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-300';
      case 'Advanced': return 'bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-300';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b dark:border-gray-700-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">📚 Study Planner Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage study plans, templates, and user progress</p>
        </div>
        <button
          onClick={fetchData}
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-4 text-white"
          >
            <BookOpen className="w-6 h-6 text-blue-200 mb-2" />
            <p className="text-blue-100 text-sm">Total Plans</p>
            <p className="text-2xl font-bold">{(stats.totalPlans / 1000).toFixed(1)}K</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-4 text-white"
          >
            <Target className="w-6 h-6 text-green-200 mb-2" />
            <p className="text-green-100 text-sm">Active Plans</p>
            <p className="text-2xl font-bold">{(stats.activePlans / 1000).toFixed(1)}K</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-4 text-white"
          >
            <CheckCircle className="w-6 h-6 text-purple-200 mb-2" />
            <p className="text-purple-100 text-sm">Completed</p>
            <p className="text-2xl font-bold">{(stats.completedPlans / 1000).toFixed(1)}K</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl p-4 text-white"
          >
            <Users className="w-6 h-6 text-yellow-200 mb-2" />
            <p className="text-yellow-100 text-sm">Total Users</p>
            <p className="text-2xl font-bold">{(stats.totalUsers / 1000).toFixed(1)}K</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl p-4 text-white"
          >
            <TrendingUp className="w-6 h-6 text-emerald-200 mb-2" />
            <p className="text-emerald-100 text-sm">Avg Completion</p>
            <p className="text-2xl font-bold">{stats.avgCompletionRate}%</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl p-4 text-white"
          >
            <Clock className="w-6 h-6 text-indigo-200 mb-2" />
            <p className="text-indigo-100 text-sm">Study Hours</p>
            <p className="text-2xl font-bold">{(stats.totalStudyHours / 1000).toFixed(0)}K</p>
          </motion.div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b dark:border-gray-700 border-gray-200 dark:border-gray-700">
        <div className="flex gap-4">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'templates', label: 'Plan Templates', icon: BookMarked },
            { id: 'user-plans', label: 'User Plans', icon: Users },
            { id: 'settings', label: 'Settings', icon: Settings }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3 border-b dark:border-gray-700-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-primary-600 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Popular Templates */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Top Templates</h3>
            <div className="space-y-3">
              {templates.slice(0, 5).map((template, index) => (
                <div key={template.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400 rounded-full flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-gray-800 dark:text-gray-100 font-medium">{template.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{template.targetExam}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                      <span className="text-sm font-medium">{template.rating}</span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{template.usageCount.toLocaleString()} users</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent User Activity */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Top Streaks</h3>
            <div className="space-y-3">
              {userPlans
                .filter(p => p.streak > 0)
                .sort((a, b) => b.streak - a.streak)
                .slice(0, 5)
                .map((plan, index) => (
                  <div key={plan.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-medium ${
                        index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-amber-600' : 'bg-primary-500'
                      }`}>
                        {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                      </span>
                      <div>
                        <p className="text-gray-800 dark:text-gray-100 font-medium">{plan.userName}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{plan.templateName}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-orange-500" />
                      <span className="font-bold text-orange-600 dark:text-orange-400">{plan.streak} days</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Category Distribution */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 lg:col-span-2">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Plans by Category</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { category: 'Engineering', count: 5420, color: 'bg-blue-500', icon: '🔧' },
                { category: 'Medical', count: 4280, color: 'bg-green-500', icon: '⚕️' },
                { category: 'Management', count: 2150, color: 'bg-purple-500', icon: '📊' },
                { category: 'Government', count: 3890, color: 'bg-orange-500', icon: '🏛️' }
              ].map((item) => (
                <div key={item.category} className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl text-center">
                  <span className="text-3xl mb-2 block">{item.icon}</span>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">{item.category}</p>
                  <p className="text-xl font-bold text-gray-800 dark:text-gray-100">{item.count.toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Templates Tab */}
      {activeTab === 'templates' && (
        <>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex gap-4 flex-1">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 dark:text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search templates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                />
              </div>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
              >
                <option value="all">All Categories</option>
                <option value="Engineering">Engineering</option>
                <option value="Medical">Medical</option>
                <option value="Management">Management</option>
                <option value="Government">Government</option>
                <option value="School">School</option>
              </select>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              <Plus className="w-4 h-4" />
              Add Template
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {templates
              .filter(t => filterCategory === 'all' || t.category === filterCategory)
              .filter(t => t.name.toLowerCase().includes(searchTerm.toLowerCase()))
              .map((template) => (
                <motion.div
                  key={template.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 relative"
                >
                  {template.isFeatured && (
                    <div className="absolute top-4 right-4">
                      <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                    </div>
                  )}
                  <h4 className="font-semibold text-gray-800 dark:text-gray-100 mb-2 pr-6">{template.name}</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">{template.description}</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="px-2 py-1 bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 rounded text-xs">
                      {template.targetExam}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs ${getDifficultyColor(template.difficulty)}`}>
                      {template.difficulty}
                    </span>
                    <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded text-xs">
                      {template.duration}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-4">
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" /> {template.weeklyHours}h/week
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-4 h-4" /> {template.usageCount.toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500" /> {template.rating}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => handleToggleTemplate(template.id, 'isActive')}
                      className={`px-3 py-1 rounded-full text-xs ${
                        template.isActive ? 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300' : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100'
                      }`}
                    >
                      {template.isActive ? 'Active' : 'Inactive'}
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleTemplate(template.id, 'isFeatured')}
                        className={`p-1 rounded ${template.isFeatured ? 'text-yellow-500' : 'text-gray-400 dark:text-gray-500 dark:text-gray-400'} hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700`}
                      >
                        <Star className={`w-4 h-4 ${template.isFeatured ? 'fill-yellow-500' : ''}`} />
                      </button>
                      <button className="p-1 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-300 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 dark:bg-blue-900/30 rounded">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteTemplate(template.id)}
                        className="p-1 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-300 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
          </div>
        </>
      )}

      {/* User Plans Tab */}
      {activeTab === 'user-plans' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 border-b dark:border-gray-700 border-gray-200 dark:border-gray-700">
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 dark:text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search users or plans..."
                  className="w-full pl-10 pr-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                />
              </div>
              <select className="px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg">
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="completed">Completed</option>
                <option value="abandoned">Abandoned</option>
              </select>
              <button className="flex items-center gap-2 px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
                <Download className="w-4 h-4" />
                Export
              </button>
            </div>
          </div>
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">User</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Plan</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Target</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Progress</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Streak</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Status</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {userPlans.map((plan) => (
                <tr key={plan.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900">
                  <td className="px-4 py-4">
                    <div>
                      <p className="font-medium text-gray-800 dark:text-gray-100">{plan.userName}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{plan.userEmail}</p>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-gray-800 dark:text-gray-100">{plan.templateName}</p>
                  </td>
                  <td className="px-4 py-4">
                    <div>
                      <p className="text-gray-800 dark:text-gray-100">{plan.targetExam}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Due: {new Date(plan.endDate).toLocaleDateString()}</p>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="w-32">
                      <div className="flex justify-between text-sm mb-1">
                        <span>{plan.completedTasks}/{plan.totalTasks}</span>
                        <span className="font-medium">{plan.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            plan.progress >= 80 ? 'bg-green-500' : plan.progress >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${plan.progress}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    {plan.streak > 0 ? (
                      <div className="flex items-center gap-1">
                        <Zap className="w-4 h-4 text-orange-500" />
                        <span className="font-bold text-orange-600 dark:text-orange-400">{plan.streak}</span>
                      </div>
                    ) : (
                      <span className="text-gray-400 dark:text-gray-500 dark:text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs capitalize ${getStatusColor(plan.status)}`}>
                      {plan.status}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-1 text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-300 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/30 dark:bg-primary-900/30 rounded">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-1 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-300 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 dark:bg-blue-900/30 rounded">
                        <Edit className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-6">Planner Configuration</h3>
          <div className="space-y-6">
            {/* General Settings */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Default Study Hours/Day</label>
                <input
                  type="number"
                  value={settings.defaultStudyHoursPerDay}
                  onChange={(e) => setSettings({ ...settings, defaultStudyHoursPerDay: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                  min="1"
                  max="12"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Max Active Goals</label>
                <input
                  type="number"
                  value={settings.maxActiveGoals}
                  onChange={(e) => setSettings({ ...settings, maxActiveGoals: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                  min="1"
                  max="10"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Reminder Time</label>
                <input
                  type="time"
                  value={settings.reminderTime}
                  onChange={(e) => setSettings({ ...settings, reminderTime: e.target.value })}
                  className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                />
              </div>
            </div>

            {/* Feature Toggles */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <label className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.reminderEnabled}
                  onChange={(e) => setSettings({ ...settings, reminderEnabled: e.target.checked })}
                  className="w-5 h-5 text-primary-600 dark:text-primary-400 rounded"
                />
                <div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 block">Reminders</span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">Send study reminders</span>
                </div>
              </label>
              <label className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.streakBonusEnabled}
                  onChange={(e) => setSettings({ ...settings, streakBonusEnabled: e.target.checked })}
                  className="w-5 h-5 text-primary-600 dark:text-primary-400 rounded"
                />
                <div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 block">Streak Bonus</span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">Reward consecutive days</span>
                </div>
              </label>
              <label className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.gamificationEnabled}
                  onChange={(e) => setSettings({ ...settings, gamificationEnabled: e.target.checked })}
                  className="w-5 h-5 text-primary-600 dark:text-primary-400 rounded"
                />
                <div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 block">Gamification</span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">Points, badges, levels</span>
                </div>
              </label>
              <label className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.aiSuggestionsEnabled}
                  onChange={(e) => setSettings({ ...settings, aiSuggestionsEnabled: e.target.checked })}
                  className="w-5 h-5 text-primary-600 dark:text-primary-400 rounded"
                />
                <div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 block">AI Suggestions</span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">Smart recommendations</span>
                </div>
              </label>
            </div>

            <label className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg cursor-pointer">
              <input
                type="checkbox"
                checked={settings.autoRescheduleEnabled}
                onChange={(e) => setSettings({ ...settings, autoRescheduleEnabled: e.target.checked })}
                className="w-5 h-5 text-primary-600 dark:text-primary-400 rounded"
              />
              <div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 block">Auto Reschedule</span>
                <span className="text-xs text-gray-500 dark:text-gray-400">Automatically reschedule missed tasks to the next available slot</span>
              </div>
            </label>

            <button
              onClick={handleSaveSettings}
              className="flex items-center gap-2 px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              <Save className="w-4 h-4" />
              Save Settings
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudyPlannerManagement;
