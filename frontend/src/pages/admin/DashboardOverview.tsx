import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  BookOpen,
  Calendar,
  TrendingUp,
  Activity,
  Bell,
  Clock,
  Target,
  Award,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  UserPlus,
  GraduationCap,
  School,
  MessageSquare,
  Settings,
  FileText,
  DollarSign,
  Eye,
  Heart,
  Star
} from 'lucide-react';
import { API_BASE_URL } from '../../config/apiBaseUrl';

// Types
interface DashboardStats {
  overview: {
    totalUsers: number;
    activeUsers: number;
    totalAssessments: number;
    totalColleges: number;
    totalTeachers: number;
    totalBookings: number;
    revenue: number;
    conversionRate: number;
  };
  usersByRole: {
    student: number;
    teacher: number;
    parent: number;
    admin: number;
  };
  recentActivity: {
    id: string;
    type: string;
    message: string;
    time: string;
    user?: string;
    icon?: string;
  }[];
  weeklySignups: number[];
  platformHealth: {
    uptime: number;
    responseTime: number;
    errorRate: number;
    activeConnections: number;
  };
  topColleges: {
    name: string;
    views: number;
    applications: number;
  }[];
  notifications: {
    id: string;
    type: 'info' | 'warning' | 'success' | 'error';
    message: string;
    time: string;
  }[];
}

// Mini Line Chart Component
const MiniLineChart: React.FC<{ data: number[]; color: string; height?: number }> = ({ 
  data, 
  color, 
  height = 40 
}) => {
  if (!data || data.length === 0) return null;
  
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  
  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * 100;
    const y = ((max - value) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width="100%" height={height} className="overflow-visible">
      <defs>
        <linearGradient id={`gradient-${color}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
      <polygon
        fill={`url(#gradient-${color})`}
        points={`0,${height} ${points} 100,${height}`}
      />
    </svg>
  );
};

// Circular Progress Component
const CircularProgress: React.FC<{ 
  value: number; 
  size?: number; 
  strokeWidth?: number;
  color?: string;
}> = ({ value, size = 60, strokeWidth = 6, color = '#6366f1' }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="#e5e7eb"
        strokeWidth={strokeWidth}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        className="transition-all duration-500"
      />
    </svg>
  );
};

// Bar Chart Component
const BarChart: React.FC<{ data: number[]; labels: string[]; color: string }> = ({ 
  data, 
  labels, 
  color 
}) => {
  const max = Math.max(...data);
  
  return (
    <div className="flex items-end justify-between h-32 gap-1">
      {data.map((value, index) => (
        <div key={index} className="flex flex-col items-center flex-1">
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: `${(value / max) * 100}%` }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="w-full rounded-t-md"
            style={{ backgroundColor: color, minHeight: 4 }}
          />
          <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">{labels[index]}</span>
        </div>
      ))}
    </div>
  );
};

const DashboardOverview: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDashboardStats();
    const interval = setInterval(fetchDashboardStats, 30000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setRefreshing(true);
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/dashboard`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(`Unexpected response type: ${contentType || 'unknown'}`);
      }

      const data = await response.json();
      if (response.ok && data.success && data.data) {
        const overview = data.data.overview || {};
        const usersByRole = data.data.usersByRole || {};
        setStats({
          overview: {
            totalUsers: overview.totalUsers || 0,
            activeUsers: overview.activeUsers || 0,
            totalAssessments: data.data.totalAssessments || 0,
            totalColleges: data.data.totalColleges || 0,
            totalTeachers: data.data.totalTeachers || 0,
            totalBookings: data.data.totalBookings || 0,
            revenue: 125000,
            conversionRate: 3.2
          },
          usersByRole: {
            student: usersByRole.students || 0,
            teacher: usersByRole.teachers || 0,
            parent: usersByRole.parents || 0,
            admin: usersByRole.admins || 0,
          },
          recentActivity: data.data.recentActivity || [],
          weeklySignups: [45, 52, 38, 65, 72, 58, 83],
          platformHealth: {
            uptime: 99.9,
            responseTime: 145,
            errorRate: 0.12,
            activeConnections: 234
          },
          topColleges: [
            { name: 'MIT', views: 12500, applications: 450 },
            { name: 'Stanford', views: 11200, applications: 380 },
            { name: 'Harvard', views: 10800, applications: 350 },
            { name: 'IIT Delhi', views: 9500, applications: 520 },
            { name: 'Oxford', views: 8900, applications: 290 }
          ],
          notifications: [
            { id: '1', type: 'success', message: 'System backup completed successfully', time: '5m ago' },
            { id: '2', type: 'warning', message: '3 teacher approvals pending', time: '15m ago' },
            { id: '3', type: 'info', message: 'New feature deployed: AI Chat 2.0', time: '1h ago' },
            { id: '4', type: 'error', message: 'Payment gateway timeout (resolved)', time: '2h ago' }
          ]
        });
      } else {
        setEmptyStats();
      }
    } catch (err) {
      console.error('Failed to fetch dashboard stats:', err);
      setEmptyStats();
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLastUpdated(new Date());
    }
  };

  const setEmptyStats = () => {
    setStats({
      overview: {
        totalUsers: 0,
        activeUsers: 0,
        totalAssessments: 0,
        totalColleges: 0,
        totalTeachers: 0,
        totalBookings: 0,
        revenue: 0,
        conversionRate: 0
      },
      usersByRole: {
        student: 0,
        teacher: 0,
        parent: 0,
        admin: 0
      },
      recentActivity: [],
      weeklySignups: [0, 0, 0, 0, 0, 0, 0],
      platformHealth: {
        uptime: 0,
        responseTime: 0,
        errorRate: 0,
        activeConnections: 0
      },
      topColleges: [],
      notifications: []
    });
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'user': return <UserPlus className="w-4 h-4 text-blue-500" />;
      case 'assessment': return <Target className="w-4 h-4 text-green-500" />;
      case 'booking': return <Calendar className="w-4 h-4 text-purple-500" />;
      case 'teacher': return <GraduationCap className="w-4 h-4 text-orange-500" />;
      case 'payment': return <DollarSign className="w-4 h-4 text-emerald-500" />;
      default: return <Activity className="w-4 h-4 text-gray-500 dark:text-gray-400" />;
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'warning': return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case 'error': return <AlertCircle className="w-5 h-5 text-red-500" />;
      default: return <Bell className="w-5 h-5 text-blue-500" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b dark:border-gray-700-2 border-primary-600"></div>
          <p className="text-gray-500 dark:text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const statCards = [
    {
      title: 'Total Users',
      value: stats.overview.totalUsers.toLocaleString(),
      change: '+12.5%',
      isPositive: true,
      icon: Users,
      color: 'from-blue-500 to-blue-600',
      bgLight: 'bg-blue-50 dark:bg-blue-900/30',
      sparkData: [30, 40, 35, 50, 49, 60, 70]
    },
    {
      title: 'Active Users',
      value: stats.overview.activeUsers.toLocaleString(),
      change: '+8.2%',
      isPositive: true,
      icon: Activity,
      color: 'from-green-500 to-green-600',
      bgLight: 'bg-green-50 dark:bg-green-900/30',
      sparkData: [40, 45, 42, 55, 58, 62, 68]
    },
    {
      title: 'Assessments',
      value: stats.overview.totalAssessments.toLocaleString(),
      change: '+15.3%',
      isPositive: true,
      icon: Target,
      color: 'from-purple-500 to-purple-600',
      bgLight: 'bg-purple-50 dark:bg-purple-900/30',
      sparkData: [20, 35, 45, 40, 55, 60, 75]
    },
    {
      title: 'Teachers',
      value: stats.overview.totalTeachers.toLocaleString(),
      change: '+5.1%',
      isPositive: true,
      icon: GraduationCap,
      color: 'from-orange-500 to-orange-600',
      bgLight: 'bg-orange-50 dark:bg-orange-900/30',
      sparkData: [25, 30, 28, 35, 40, 38, 45]
    },
    {
      title: 'Bookings',
      value: stats.overview.totalBookings.toLocaleString(),
      change: '-2.4%',
      isPositive: false,
      icon: Calendar,
      color: 'from-pink-500 to-pink-600',
      bgLight: 'bg-pink-50 dark:bg-pink-900/30',
      sparkData: [50, 48, 45, 42, 40, 38, 35]
    },
    {
      title: 'Revenue',
      value: `₹${(stats.overview.revenue / 1000).toFixed(0)}K`,
      change: '+22.8%',
      isPositive: true,
      icon: DollarSign,
      color: 'from-emerald-500 to-emerald-600',
      bgLight: 'bg-emerald-50 dark:bg-emerald-900/30',
      sparkData: [30, 35, 40, 50, 55, 65, 80]
    }
  ];

  const quickActions = [
    { label: 'Add User', icon: UserPlus, color: 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-800 dark:bg-blue-900/50' },
    { label: 'View Reports', icon: FileText, color: 'bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-800 dark:bg-green-900/50' },
    { label: 'Manage Teachers', icon: GraduationCap, color: 'bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 hover:bg-purple-200 dark:hover:bg-purple-800 dark:bg-purple-900/50' },
    { label: 'Settings', icon: Settings, color: 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard Overview</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Welcome back! Here's what's happening with CareerPilot today.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500 dark:text-gray-400">
            Last updated: {lastUpdated.toLocaleTimeString()}
          </span>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={fetchDashboardStats}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </motion.button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6 hover:shadow-lg dark:shadow-gray-900/30 transition-all duration-300"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color}`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <span className={`flex items-center gap-1 text-sm font-medium ${
                stat.isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}>
                {stat.isPositive ? (
                  <ArrowUpRight className="w-4 h-4" />
                ) : (
                  <ArrowDownRight className="w-4 h-4" />
                )}
                {stat.change}
              </span>
            </div>
            <div className="space-y-2">
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stat.value}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{stat.title}</p>
            </div>
            <div className="mt-4 pt-4 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
              <MiniLineChart 
                data={stat.sparkData} 
                color={stat.isPositive ? '#10b981' : '#ef4444'} 
                height={30}
              />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.3 }}
        className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6"
      >
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <motion.button
              key={action.label}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`flex flex-col items-center gap-3 p-4 rounded-xl transition-colors ${action.color}`}
            >
              <action.icon className="w-6 h-6" />
              <span className="text-sm font-medium">{action.label}</span>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Signups Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
          className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Weekly Signups</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">User registrations over the past week</p>
            </div>
            <div className="flex items-center gap-2 text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30 px-3 py-1 rounded-full">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm font-medium">+18.4%</span>
            </div>
          </div>
          <BarChart 
            data={stats.weeklySignups} 
            labels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']}
            color="#6366f1"
          />
        </motion.div>

        {/* Platform Health */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.5 }}
          className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6"
        >
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Platform Health</h2>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CircularProgress value={stats.platformHealth.uptime} color="#10b981" />
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Uptime</p>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.platformHealth.uptime}%</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
                  <Zap className="w-4 h-4" />
                  <span className="text-xs">Response</span>
                </div>
                <p className="text-lg font-bold text-gray-900 dark:text-white">{stats.platformHealth.responseTime}ms</p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-xs">Error Rate</span>
                </div>
                <p className="text-lg font-bold text-gray-900 dark:text-white">{stats.platformHealth.errorRate}%</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-4 bg-blue-50 dark:bg-blue-900/30 rounded-xl">
              <Activity className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <div>
                <p className="text-sm text-blue-600 dark:text-blue-400">Active Connections</p>
                <p className="text-xl font-bold text-blue-700 dark:text-blue-300">{stats.platformHealth.activeConnections}</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* User Distribution & Top Colleges */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.6 }}
          className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6"
        >
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">User Distribution</h2>
          <div className="space-y-4">
            {[
              { label: 'Students', count: stats.usersByRole.student, color: 'bg-blue-500', icon: BookOpen },
              { label: 'Teachers', count: stats.usersByRole.teacher, color: 'bg-green-500', icon: GraduationCap },
              { label: 'Parents', count: stats.usersByRole.parent, color: 'bg-purple-500', icon: Heart },
              { label: 'Admins', count: stats.usersByRole.admin, color: 'bg-orange-500', icon: Star }
            ].map((role) => {
              const total = Object.values(stats.usersByRole).reduce((a, b) => a + b, 0);
              const percentage = total > 0 ? ((role.count / total) * 100).toFixed(1) : 0;
              
              return (
                <div key={role.label} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <role.icon className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{role.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-gray-900 dark:text-white">{role.count.toLocaleString()}</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">({percentage}%)</span>
                    </div>
                  </div>
                  <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 0.5 }}
                      className={`h-full ${role.color} rounded-full`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Top Colleges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.7 }}
          className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Top Colleges</h2>
            <button className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 dark:text-primary-300">View All</button>
          </div>
          <div className="space-y-4">
            {stats.topColleges.map((college, index) => (
              <div key={college.name} className="flex items-center gap-4">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                  index === 0 ? 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300' :
                  index === 1 ? 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300' :
                  index === 2 ? 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300' :
                  'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                }`}>
                  {index + 1}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900 dark:text-white">{college.name}</span>
                    <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" /> {(college.views / 1000).toFixed(1)}K
                      </span>
                      <span className="flex items-center gap-1">
                        <School className="w-3 h-3" /> {college.applications}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Activity & Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.8 }}
          className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Activity</h2>
            <button className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 dark:text-primary-300">View All</button>
          </div>
          <div className="space-y-4">
            {stats.recentActivity.slice(0, 5).map((activity) => (
              <div key={activity.id} className="flex items-start gap-4">
                <div className="p-2 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  {getActivityIcon(activity.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 dark:text-white">{activity.message}</p>
                  {activity.user && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{activity.user}</p>
                  )}
                </div>
                <span className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400 whitespace-nowrap">{activity.time}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Notifications */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.9 }}
          className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">System Notifications</h2>
            <span className="px-2 py-1 bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 text-xs font-medium rounded-full">
              {stats.notifications.length} new
            </span>
          </div>
          <div className="space-y-4">
            {stats.notifications.map((notification) => (
              <div key={notification.id} className={`flex items-start gap-4 p-3 rounded-lg ${
                notification.type === 'success' ? 'bg-green-50 dark:bg-green-900/30' :
                notification.type === 'warning' ? 'bg-yellow-50 dark:bg-yellow-900/30' :
                notification.type === 'error' ? 'bg-red-50 dark:bg-red-900/30' :
                'bg-blue-50 dark:bg-blue-900/30'
              }`}>
                {getNotificationIcon(notification.type)}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 dark:text-white">{notification.message}</p>
                  <span className="text-xs text-gray-500 dark:text-gray-400">{notification.time}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Engagement Metrics Footer */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 1.0 }}
        className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl p-6 text-white"
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <MessageSquare className="w-5 h-5 opacity-75" />
            </div>
            <p className="text-3xl font-bold">24.5K</p>
            <p className="text-sm opacity-75">Total Messages</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Award className="w-5 h-5 opacity-75" />
            </div>
            <p className="text-3xl font-bold">89%</p>
            <p className="text-sm opacity-75">Satisfaction Rate</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Clock className="w-5 h-5 opacity-75" />
            </div>
            <p className="text-3xl font-bold">12m</p>
            <p className="text-sm opacity-75">Avg. Session Time</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 opacity-75" />
            </div>
            <p className="text-3xl font-bold">3.2%</p>
            <p className="text-sm opacity-75">Conversion Rate</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default DashboardOverview;
