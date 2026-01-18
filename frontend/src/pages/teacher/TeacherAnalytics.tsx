import React, { useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Users,
  Calendar,
  Clock,
  Star,
  BookOpen,
  DollarSign,
  Target,
  Award,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  Download
} from 'lucide-react';

// Mock data
const mockAnalytics = {
  totalStudents: 45,
  studentGrowth: 15.3,
  totalSessions: 128,
  sessionGrowth: 8.2,
  avgRating: 4.8,
  ratingChange: 0.2,
  completionRate: 94,
  responseTime: '2.5 hrs',
  conversionRate: 68,
  repeatRate: 82,
};

const mockMonthlyStats = [
  { month: 'Jul', students: 32, sessions: 85, earnings: 22000 },
  { month: 'Aug', students: 38, sessions: 96, earnings: 28000 },
  { month: 'Sep', students: 35, sessions: 92, earnings: 25000 },
  { month: 'Oct', students: 42, sessions: 110, earnings: 31000 },
  { month: 'Nov', students: 40, sessions: 105, earnings: 29000 },
  { month: 'Dec', students: 45, sessions: 128, earnings: 32500 },
];

const mockSubjectPerformance = [
  { subject: 'Mathematics', students: 18, rating: 4.9, sessions: 52 },
  { subject: 'Physics', students: 12, rating: 4.8, sessions: 35 },
  { subject: 'Chemistry', students: 10, rating: 4.7, sessions: 28 },
  { subject: 'Biology', students: 5, rating: 4.6, sessions: 13 },
];

const mockStudentRetention = [
  { label: '1-3 months', value: 30 },
  { label: '3-6 months', value: 25 },
  { label: '6-12 months', value: 28 },
  { label: '12+ months', value: 17 },
];

const mockRecentReviews = [
  { id: '1', student: 'Rahul K.', rating: 5, comment: 'Excellent teaching methodology!', date: '2025-12-25' },
  { id: '2', student: 'Priya S.', rating: 5, comment: 'Very patient and explains well.', date: '2025-12-24' },
  { id: '3', student: 'Amit P.', rating: 4, comment: 'Good sessions, helps with doubts.', date: '2025-12-23' },
];

const TeacherAnalytics: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedMetric, setSelectedMetric] = useState('students');

  const maxValue = Math.max(...mockMonthlyStats.map(d => {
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
          <h1 className="text-2xl font-bold text-gray-800">Analytics</h1>
          <p className="text-gray-500">Track your teaching performance and growth</p>
        </div>
        <div className="flex gap-3">
          <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
            {['week', 'month', 'year'].map((period) => (
              <button 
                key={period}
                onClick={() => setSelectedPeriod(period)}
                className={`px-3 py-1.5 text-sm rounded-md transition-colors capitalize ${
                  selectedPeriod === period ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-600'
                }`}
              >
                {period}
              </button>
            ))}
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50">
            <Download size={18} />
            Export
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <Users className="w-5 h-5 text-indigo-600" />
            </div>
            <span className={`flex items-center gap-1 text-sm ${
              mockAnalytics.studentGrowth >= 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {mockAnalytics.studentGrowth >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
              {Math.abs(mockAnalytics.studentGrowth)}%
            </span>
          </div>
          <p className="text-3xl font-bold text-gray-800">{mockAnalytics.totalStudents}</p>
          <p className="text-gray-500 text-sm mt-1">Total Students</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Calendar className="w-5 h-5 text-green-600" />
            </div>
            <span className={`flex items-center gap-1 text-sm ${
              mockAnalytics.sessionGrowth >= 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {mockAnalytics.sessionGrowth >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
              {Math.abs(mockAnalytics.sessionGrowth)}%
            </span>
          </div>
          <p className="text-3xl font-bold text-gray-800">{mockAnalytics.totalSessions}</p>
          <p className="text-gray-500 text-sm mt-1">Total Sessions</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Star className="w-5 h-5 text-yellow-600" />
            </div>
            <span className="flex items-center gap-1 text-sm text-green-600">
              <ArrowUpRight size={16} />
              +{mockAnalytics.ratingChange}
            </span>
          </div>
          <p className="text-3xl font-bold text-gray-800">{mockAnalytics.avgRating}</p>
          <p className="text-gray-500 text-sm mt-1">Avg Rating</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Target className="w-5 h-5 text-purple-600" />
            </div>
            <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">Excellent</span>
          </div>
          <p className="text-3xl font-bold text-gray-800">{mockAnalytics.completionRate}%</p>
          <p className="text-gray-500 text-sm mt-1">Completion Rate</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-800">Growth Overview</h3>
            <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
              {['students', 'sessions', 'earnings'].map((metric) => (
                <button 
                  key={metric}
                  onClick={() => setSelectedMetric(metric)}
                  className={`px-3 py-1.5 text-sm rounded-md transition-colors capitalize ${
                    selectedMetric === metric ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-600'
                  }`}
                >
                  {metric}
                </button>
              ))}
            </div>
          </div>
          
          <div className="h-56 flex items-end justify-between gap-4 px-4">
            {mockMonthlyStats.map((data, index) => (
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
                <span className="text-xs text-gray-500">{data.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Conversion Stats */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Key Rates</h3>
          
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600">Demo Conversion</span>
                <span className="font-semibold text-gray-800">{mockAnalytics.conversionRate}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                  style={{ width: `${mockAnalytics.conversionRate}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600">Repeat Rate</span>
                <span className="font-semibold text-gray-800">{mockAnalytics.repeatRate}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-green-500 rounded-full transition-all duration-500"
                  style={{ width: `${mockAnalytics.repeatRate}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600">Completion Rate</span>
                <span className="font-semibold text-gray-800">{mockAnalytics.completionRate}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-purple-500 rounded-full transition-all duration-500"
                  style={{ width: `${mockAnalytics.completionRate}%` }}
                ></div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Avg Response Time</p>
                  <p className="font-semibold text-gray-800">{mockAnalytics.responseTime}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subject Performance & Retention */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Subject Performance */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Subject Performance</h3>
          <div className="space-y-4">
            {mockSubjectPerformance.map((subject, index) => (
              <div key={index} className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-indigo-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-gray-800">{subject.subject}</span>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500 fill-current" />
                      <span className="font-medium">{subject.rating}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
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
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Student Retention</h3>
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
                <p className="text-2xl font-bold text-gray-800">45</p>
                <p className="text-sm text-gray-500">Students</p>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-4">
            {mockStudentRetention.map((item, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${
                  index === 0 ? 'bg-indigo-500' :
                  index === 1 ? 'bg-green-500' :
                  index === 2 ? 'bg-yellow-500' : 'bg-purple-500'
                }`}></div>
                <span className="text-sm text-gray-600">{item.label}</span>
                <span className="text-sm font-medium text-gray-800 ml-auto">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Reviews */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Recent Reviews</h3>
          <button className="text-indigo-600 hover:text-indigo-800 text-sm">View All</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {mockRecentReviews.map((review) => (
            <div key={review.id} className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-gray-800">{review.student}</span>
                <div className="flex items-center gap-1">
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-yellow-500 fill-current" />
                  ))}
                </div>
              </div>
              <p className="text-gray-600 text-sm mb-2">"{review.comment}"</p>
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
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
            <div className="text-3xl mb-1">🏆</div>
            <p className="font-medium">Top Rated</p>
            <p className="text-sm text-white/70">4.8+ Rating</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
            <div className="text-3xl mb-1">🎯</div>
            <p className="font-medium">100 Sessions</p>
            <p className="text-sm text-white/70">Milestone</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
            <div className="text-3xl mb-1">⭐</div>
            <p className="font-medium">Super Teacher</p>
            <p className="text-sm text-white/70">Dec 2025</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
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
