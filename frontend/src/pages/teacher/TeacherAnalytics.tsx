import React, { useState } from 'react';
import {  Users,
  Calendar,
  Clock,
  Star,
  BookOpen,  Target,
  Award,
  ArrowUpRight,
  ArrowDownRight,  Download
} from 'lucide-react';

// Empty initial data - will be populated from API
const initialAnalytics = {
  totalStudents: 0,
  studentGrowth: 0,
  totalSessions: 0,
  sessionGrowth: 0,
  avgRating: 0,
  ratingChange: 0,
  completionRate: 0,
  responseTime: '0 hrs',
  conversionRate: 0,
  repeatRate: 0,
};

const initialMonthlyStats: any[] = [];

const initialSubjectPerformance: any[] = [];

const initialStudentRetention: any[] = [];

const initialRecentReviews: any[] = [];

const TeacherAnalytics: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedMetric, setSelectedMetric] = useState('students');
  const [analytics] = useState(initialAnalytics);
  const [monthlyStats] = useState(initialMonthlyStats);
  const [subjectPerformance] = useState(initialSubjectPerformance);
  const [studentRetention] = useState(initialStudentRetention);
  const [recentReviews] = useState(initialRecentReviews);

  const maxValue = Math.max(1, ...monthlyStats.map(d => {
    if (selectedMetric === 'students') return d.students;
    if (selectedMetric === 'sessions') return d.sessions;
    return d.earnings;
  }));

  const getBarHeight = (data: any) => {
    let value = data.students;
    if (selectedMetric === 'sessions') value = data.sessions;
    if (selectedMetric === 'earnings') value = data.earnings;
    return (value / maxValue) * 180;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Analytics</h1>
          <p className="text-gray-500 dark:text-gray-400">Track your teaching performance and growth</p>
        </div>
        <div className="flex gap-3">
          <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            {['week', 'month', 'year'].map((period) => (
              <button 
                key={period}
                onClick={() => setSelectedPeriod(period)}
                className={`px-3 py-1.5 text-sm rounded-md transition-colors capitalize ${
                  selectedPeriod === period ? 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 shadow-sm' : 'text-gray-600 dark:text-gray-400'
                }`}
              >
                {period}
              </button>
            ))}
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
            <Download size={18} />
            Export
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-indigo-100 dark:bg-indigo-900/40 rounded-lg">
              <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <span className={`flex items-center gap-1 text-sm ${
              analytics.studentGrowth >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
            }`}>
              {analytics.studentGrowth >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
              {Math.abs(analytics.studentGrowth)}%
            </span>
          </div>
          <p className="text-3xl font-bold text-gray-800 dark:text-gray-100">{analytics.totalStudents}</p>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Total Students</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-green-100 dark:bg-green-900/40 rounded-lg">
              <Calendar className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <span className={`flex items-center gap-1 text-sm ${
              analytics.sessionGrowth >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
            }`}>
              {analytics.sessionGrowth >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
              {Math.abs(analytics.sessionGrowth)}%
            </span>
          </div>
          <p className="text-3xl font-bold text-gray-800 dark:text-gray-100">{analytics.totalSessions}</p>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Total Sessions</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-yellow-100 dark:bg-yellow-900/40 rounded-lg">
              <Star className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
            </div>
            <span className="flex items-center gap-1 text-sm text-green-600 dark:text-green-400">
              <ArrowUpRight size={16} />
              +{analytics.ratingChange}
            </span>
          </div>
          <p className="text-3xl font-bold text-gray-800 dark:text-gray-100">{analytics.avgRating}</p>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Avg Rating</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/40 rounded-lg">
              <Target className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 text-xs rounded-full">Excellent</span>
          </div>
          <p className="text-3xl font-bold text-gray-800 dark:text-gray-100">{analytics.completionRate}%</p>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Completion Rate</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm p-5">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Growth Overview</h3>
            <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
              {['students', 'sessions', 'earnings'].map((metric) => (
                <button 
                  key={metric}
                  onClick={() => setSelectedMetric(metric)}
                  className={`px-3 py-1.5 text-sm rounded-md transition-colors capitalize ${
                    selectedMetric === metric ? 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 shadow-sm' : 'text-gray-600 dark:text-gray-400'
                  }`}
                >
                  {metric}
                </button>
              ))}
            </div>
          </div>
          
          <div className="h-56 flex items-end justify-between gap-4 px-4">
            {monthlyStats.map((data, index) => (
              <div key={index} className="flex-1 flex flex-col items-center gap-2">
                <div 
                  className="w-full bg-indigo-500 rounded-t-lg transition-all duration-300 hover:bg-indigo-600 relative group"
                  style={{ height: `${getBarHeight(data)}px`, minHeight: '20px' }}
                >
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 hidden group-hover:block bg-gray-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                    {selectedMetric === 'earnings' 
                      ? `₹${data.earnings.toLocaleString()}`
                      : selectedMetric === 'sessions' 
                        ? `${data.sessions} sessions` 
                        : `${data.students} students`
                    }
                  </div>
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400">{data.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Conversion Stats */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm p-5">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Key Rates</h3>
          
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600 dark:text-gray-400">Demo Conversion</span>
                <span className="font-semibold text-gray-800 dark:text-gray-100">{analytics.conversionRate}%</span>
              </div>
              <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                  style={{ width: `${analytics.conversionRate}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600 dark:text-gray-400">Repeat Rate</span>
                <span className="font-semibold text-gray-800 dark:text-gray-100">{analytics.repeatRate}%</span>
              </div>
              <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-green-500 rounded-full transition-all duration-500"
                  style={{ width: `${analytics.repeatRate}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600 dark:text-gray-400">Completion Rate</span>
                <span className="font-semibold text-gray-800 dark:text-gray-100">{analytics.completionRate}%</span>
              </div>
              <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-purple-500 rounded-full transition-all duration-500"
                  style={{ width: `${analytics.completionRate}%` }}
                ></div>
              </div>
            </div>

            <div className="pt-4 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Avg Response Time</p>
                  <p className="font-semibold text-gray-800 dark:text-gray-100">{analytics.responseTime}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subject Performance & Retention */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Subject Performance */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm p-5">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Subject Performance</h3>
          <div className="space-y-4">
            {subjectPerformance.map((subject, index) => (
              <div key={index} className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-gray-800 dark:text-gray-100">{subject.subject}</span>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500 fill-current" />
                      <span className="font-medium">{subject.rating}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                    <span>{subject.students} students</span>
                    <span>•</span>
                    <span>{subject.sessions} sessions</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Student Retention */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm p-5">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Student Retention</h3>
          <div className="flex items-center justify-center h-48">
            <div className="relative w-40 h-40">
              {/* Simple Donut Chart */}
              <svg viewBox="0 0 100 100" className="transform -rotate-90">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#e5e7eb" strokeWidth="12" />
                <circle 
                  cx="50" cy="50" r="40" fill="none" stroke="#6366f1" strokeWidth="12"
                  strokeDasharray={`${30 * 2.51} 251`} strokeDashoffset="0"
                />
                <circle 
                  cx="50" cy="50" r="40" fill="none" stroke="#10b981" strokeWidth="12"
                  strokeDasharray={`${25 * 2.51} 251`} strokeDashoffset={`${-30 * 2.51}`}
                />
                <circle 
                  cx="50" cy="50" r="40" fill="none" stroke="#f59e0b" strokeWidth="12"
                  strokeDasharray={`${28 * 2.51} 251`} strokeDashoffset={`${-55 * 2.51}`}
                />
                <circle 
                  cx="50" cy="50" r="40" fill="none" stroke="#8b5cf6" strokeWidth="12"
                  strokeDasharray={`${17 * 2.51} 251`} strokeDashoffset={`${-83 * 2.51}`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">45</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Students</p>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-4">
            {studentRetention.map((item, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${
                  index === 0 ? 'bg-indigo-500' :
                  index === 1 ? 'bg-green-500' :
                  index === 2 ? 'bg-yellow-500' : 'bg-purple-500'
                }`}></div>
                <span className="text-sm text-gray-600 dark:text-gray-400">{item.label}</span>
                <span className="text-sm font-medium text-gray-800 dark:text-gray-100 ml-auto">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Reviews */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Recent Reviews</h3>
          <button className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 dark:text-indigo-200 text-sm">View All</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recentReviews.map((review) => (
            <div key={review.id} className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-gray-800 dark:text-gray-100">{review.student}</span>
                <div className="flex items-center gap-1">
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-yellow-500 fill-current" />
                  ))}
                </div>
              </div>
              <p className="text-gray-600 dark:text-gray-300 text-sm mb-2">"{review.comment}"</p>
              <p className="text-xs text-gray-400">
                {new Date(review.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Achievements */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white">
        <div className="flex items-center gap-3 mb-4">
          <Award className="w-8 h-8" />
          <h3 className="text-xl font-semibold">Your Achievements</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-800/10 backdrop-blur-sm rounded-xl p-4 text-center">
            <div className="text-3xl mb-1">🏆</div>
            <p className="font-medium">Top Rated</p>
            <p className="text-sm text-white/70">4.8+ Rating</p>
          </div>
          <div className="bg-white dark:bg-gray-800/10 backdrop-blur-sm rounded-xl p-4 text-center">
            <div className="text-3xl mb-1">🎯</div>
            <p className="font-medium">100 Sessions</p>
            <p className="text-sm text-white/70">Milestone</p>
          </div>
          <div className="bg-white dark:bg-gray-800/10 backdrop-blur-sm rounded-xl p-4 text-center">
            <div className="text-3xl mb-1">⭐</div>
            <p className="font-medium">Super Teacher</p>
            <p className="text-sm text-white/70">Dec 2025</p>
          </div>
          <div className="bg-white dark:bg-gray-800/10 backdrop-blur-sm rounded-xl p-4 text-center">
            <div className="text-3xl mb-1">🔥</div>
            <p className="font-medium">Rising Star</p>
            <p className="text-sm text-white/70">Fast Growth</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherAnalytics;
