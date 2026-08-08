import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  Users,
  UserCheck,
  Calendar,
  Download,
  RefreshCcw,
  BarChart3,
  PieChart,
  Activity
} from 'lucide-react';
import { API_BASE_URL } from '../../config/apiBaseUrl';

// Progress bar segment component to avoid inline style linting issues
// eslint-disable-next-line react/forbid-component-props
const ProgressSegment: React.FC<{
  width: number;
  color: string;
  label: string;
  value: number;
  max: number;
}> = ({ width, color, label, value, max }) => (
  // Dynamic widths require inline styles for percentage-based progress bars
  // eslint-disable-next-line react/forbid-dom-props
  <div 
    className={`h-full ${color} transition-all`}
    style={{ width: `${width}%` }}
    role="progressbar"
    aria-valuenow={value}
    aria-valuemin={0}
    aria-valuemax={max}
    aria-label={label}
  />
);

interface AnalyticsData {
  userGrowth: {
    period: string;
    students: number;
    teachers: number;
    parents: number;
  }[];
  engagementMetrics: {
    dailyActiveUsers: number;
    weeklyActiveUsers: number;
    monthlyActiveUsers: number;
    avgSessionDuration: string;
    bounceRate: number;
  };
  roleDistribution: {
    role: string;
    count: number;
    percentage: number;
  }[];
  topFeatures: {
    feature: string;
    usage: number;
    trend: number;
  }[];
  retentionRate: {
    week: string;
    rate: number;
  }[];
}

const Analytics: React.FC = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30d');

  useEffect(() => {
    fetchAnalytics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/analytics?range=${dateRange}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (data.success && data.data) {
        // Transform API response to expected format if needed
        const apiData = data.data;
        setAnalytics({
          userGrowth: apiData.userGrowth || [],
          engagementMetrics: apiData.engagementMetrics || {
            dailyActiveUsers: 0,
            weeklyActiveUsers: 0,
            monthlyActiveUsers: 0,
            avgSessionDuration: '0m',
            bounceRate: 0
          },
          roleDistribution: apiData.usersByRole ? 
            Object.entries(apiData.usersByRole).map(([role, count]) => ({
              role: role.charAt(0).toUpperCase() + role.slice(1),
              count: count as number,
              percentage: 0
            })) : [],
          topFeatures: apiData.topFeatures || [],
          retentionRate: apiData.retentionRate || []
        });
      } else {
        // Set empty data if API fails
        setEmptyData();
      }
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
      // Set empty data
      setEmptyData();
    } finally {
      setLoading(false);
    }
  };

  const setEmptyData = () => {
    setAnalytics({
        userGrowth: [],
        engagementMetrics: {
          dailyActiveUsers: 0,
          weeklyActiveUsers: 0,
          monthlyActiveUsers: 0,
          avgSessionDuration: '0m',
          bounceRate: 0
        },
        roleDistribution: [],
        topFeatures: [],
        retentionRate: []
      });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b dark:border-gray-700-2 border-primary-600"></div>
      </div>
    );
  }

  if (!analytics || !analytics.engagementMetrics) {
    // Return default/empty analytics view
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-gray-500 dark:text-gray-400">Unable to load analytics data</p>
          <button 
            onClick={fetchAnalytics}
            className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Analytics Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400">Platform performance and user insights</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            aria-label="Select date range"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
          <button
            onClick={fetchAnalytics}
            className="p-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700"
            title="Refresh analytics"
            aria-label="Refresh analytics"
          >
            <RefreshCcw size={20} className="text-gray-600 dark:text-gray-300" />
          </button>
          <button className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center gap-2">
            <Download size={18} />
            Export Report
          </button>
        </div>
      </div>

      {/* Engagement Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/40 rounded-lg">
              <Activity size={24} className="text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Daily Active</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{analytics.engagementMetrics.dailyActiveUsers.toLocaleString()}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 dark:bg-green-900/40 rounded-lg">
              <Users size={24} className="text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Weekly Active</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{analytics.engagementMetrics.weeklyActiveUsers.toLocaleString()}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-100 dark:bg-purple-900/40 rounded-lg">
              <UserCheck size={24} className="text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Monthly Active</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{analytics.engagementMetrics.monthlyActiveUsers.toLocaleString()}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 bg-orange-100 dark:bg-orange-900/40 rounded-lg">
              <Calendar size={24} className="text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Avg Session</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{analytics.engagementMetrics.avgSessionDuration}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-100 dark:bg-red-900/40 rounded-lg">
              <TrendingDown size={24} className="text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Bounce Rate</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{analytics.engagementMetrics.bounceRate}%</p>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Growth Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">User Growth</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">New registrations over time</p>
            </div>
            <BarChart3 className="text-gray-400" />
          </div>
          <div className="space-y-4">
            {analytics.userGrowth.map((week, index) => {
              const studentsWidth = (week.students / 250) * 100;
              const teachersWidth = (week.teachers / 250) * 100;
              const parentsWidth = (week.parents / 250) * 100;
              return (
                <div key={index} className="flex items-center gap-4">
                  <span className="text-sm text-gray-500 dark:text-gray-400 w-16">{week.period}</span>
                  <div className="flex-1 flex items-center gap-2">
                    <div className="flex-1 h-4 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden flex">
                      <ProgressSegment
                        width={studentsWidth}
                        color="bg-blue-500"
                        label={`Students: ${week.students}`}
                        value={week.students}
                        max={250}
                      />
                      <ProgressSegment
                        width={teachersWidth}
                        color="bg-green-500"
                        label={`Teachers: ${week.teachers}`}
                        value={week.teachers}
                        max={250}
                      />
                      <ProgressSegment
                        width={parentsWidth}
                        color="bg-purple-500"
                        label={`Parents: ${week.parents}`}
                        value={week.parents}
                        max={250}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300 w-12">
                      {week.students + week.teachers + week.parents}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex items-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span className="text-gray-600 dark:text-gray-300">Students</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-gray-600 dark:text-gray-300">Teachers</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
              <span className="text-gray-600 dark:text-gray-300">Parents</span>
            </div>
          </div>
        </motion.div>

        {/* Role Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">User Distribution</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">By role</p>
            </div>
            <PieChart className="text-gray-400" />
          </div>
          <div className="space-y-4">
            {analytics.roleDistribution.map((role, index) => (
              <div key={index}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{role.role}</span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">{role.count.toLocaleString()} ({role.percentage}%)</span>
                </div>
                <div className="w-full h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${role.percentage}%` }}
                    transition={{ duration: 1, delay: 0.1 * index }}
                    className={`h-full rounded-full ${
                      index === 0 ? 'bg-blue-500' :
                      index === 1 ? 'bg-green-500' :
                      index === 2 ? 'bg-purple-500' :
                      'bg-orange-500'
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Top Features</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Most used platform features</p>
            </div>
          </div>
          <div className="space-y-4">
            {analytics.topFeatures.map((feature, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold text-gray-400">#{index + 1}</span>
                  <span className="font-medium text-gray-800 dark:text-gray-100">{feature.feature}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-600 dark:text-gray-400">{feature.usage.toLocaleString()} uses</span>
                  <div className={`flex items-center gap-1 text-sm ${feature.trend >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {feature.trend >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                    {Math.abs(feature.trend)}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Retention Rate */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Retention Rate</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">User retention over 6 weeks</p>
            </div>
          </div>
          <div className="space-y-4">
            {analytics.retentionRate.map((week, index) => (
              <div key={index}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-600 dark:text-gray-400">{week.week}</span>
                  <span className="text-sm font-medium text-gray-800 dark:text-gray-100">{week.rate}%</span>
                </div>
                <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${week.rate}%` }}
                    transition={{ duration: 1, delay: 0.1 * index }}
                    className="h-full bg-gradient-to-r from-primary-500 to-primary-600 rounded-full"
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
            <p className="text-sm text-blue-700 dark:text-blue-300">
              <strong>Insight:</strong> 42% of users remain active after 6 weeks. Focus on onboarding improvements to increase early retention.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Analytics;
