import React, { useState } from 'react';
import {  TrendingUp,
  TrendingDown,
  Users,
  Calendar,
  DollarSign,
  Star,
  Clock,
  Target,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Download,} from 'lucide-react';

const CounselorAnalytics: React.FC = () => {
  const [period, setPeriod] = useState<'week' | 'month' | 'quarter' | 'year'>('month');

  const stats = {
    clients: { total: 48, new: 8, growth: 15 },
    sessions: { total: 42, completed: 38, cancelled: 4, completionRate: 90.5 },
    earnings: { total: 52500, average: 1312.5, growth: 12.5 },
    reviews: { total: 12, average: 4.8, newCount: 5 }
  };

  const weeklyData = [
    { day: 'Mon', sessions: 6, earnings: 7500 },
    { day: 'Tue', sessions: 8, earnings: 10000 },
    { day: 'Wed', sessions: 5, earnings: 6250 },
    { day: 'Thu', sessions: 7, earnings: 8750 },
    { day: 'Fri', sessions: 4, earnings: 5000 },
    { day: 'Sat', sessions: 3, earnings: 3750 },
    { day: 'Sun', sessions: 0, earnings: 0 }
  ];

  const topClients = [
    { name: 'Rahul Sharma', sessions: 12, spent: 18000 },
    { name: 'Priya Patel', sessions: 8, spent: 12000 },
    { name: 'Amit Kumar', sessions: 6, spent: 9000 },
    { name: 'Sneha Reddy', sessions: 5, spent: 7500 },
    { name: 'Vikram Singh', sessions: 4, spent: 6000 }
  ];

  const sessionTypes = [
    { type: 'Video', count: 28, percentage: 67 },
    { type: 'Audio', count: 10, percentage: 24 },
    { type: 'Chat', count: 4, percentage: 9 }
  ];

  const maxSessions = Math.max(...weeklyData.map(d => d.sessions));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Analytics</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Track your performance and insights</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            {(['week', 'month', 'quarter', 'year'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors capitalize ${
                  period === p ? 'bg-white dark:bg-gray-800 shadow-sm text-teal-600 dark:text-teal-400' : 'text-gray-600 dark:text-gray-300'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <button className="inline-flex items-center px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors">
            <Download className="w-5 h-5 mr-2" />
            Export
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900/40 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-teal-600 dark:text-teal-400" />
            </div>
            <span className={`text-sm font-medium flex items-center ${
              stats.clients.growth >= 0 ? 'text-green-500' : 'text-red-500'
            }`}>
              {stats.clients.growth >= 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
              {stats.clients.growth}%
            </span>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{stats.clients.total}</p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Total Clients</p>
            <p className="text-xs text-teal-600 dark:text-teal-400 mt-1">+{stats.clients.new} new this {period}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 bg-cyan-100 dark:bg-cyan-900/40 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
            </div>
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{stats.sessions.completionRate}%</span>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{stats.sessions.total}</p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Sessions</p>
            <p className="text-xs text-cyan-600 dark:text-cyan-400 mt-1">{stats.sessions.completed} completed</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/40 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <span className={`text-sm font-medium flex items-center ${
              stats.earnings.growth >= 0 ? 'text-green-500' : 'text-red-500'
            }`}>
              {stats.earnings.growth >= 0 ? <ArrowUpRight className="w-4 h-4 mr-1" /> : <ArrowDownRight className="w-4 h-4 mr-1" />}
              {stats.earnings.growth}%
            </span>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">₹{stats.earnings.total.toLocaleString()}</p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Earnings</p>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">Avg ₹{stats.earnings.average.toLocaleString()}/session</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/40 rounded-lg flex items-center justify-center">
              <Star className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
            <span className="text-sm font-medium text-amber-500">{stats.reviews.total} reviews</span>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{stats.reviews.average}</p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Avg Rating</p>
            <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">+{stats.reviews.newCount} new reviews</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Sessions Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
          <h2 className="font-semibold text-gray-800 dark:text-gray-100 mb-6">Weekly Sessions</h2>
          <div className="flex items-end space-x-4 h-48">
            {weeklyData.map((day, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center">
                <div 
                  className="w-full bg-gradient-to-t from-teal-500 to-cyan-400 rounded-t-lg transition-all hover:from-teal-400 hover:to-cyan-300"
                  style={{ height: `${(day.sessions / maxSessions) * 100}%`, minHeight: day.sessions > 0 ? '20px' : '4px' }}
                ></div>
                <span className="text-xs text-gray-500 dark:text-gray-400 mt-2">{day.day}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between mt-6 pt-4 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Sessions</p>
              <p className="text-lg font-semibold text-gray-800 dark:text-gray-100">{weeklyData.reduce((sum, d) => sum + d.sessions, 0)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Earnings</p>
              <p className="text-lg font-semibold text-teal-600 dark:text-teal-400">₹{weeklyData.reduce((sum, d) => sum + d.earnings, 0).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Busiest Day</p>
              <p className="text-lg font-semibold text-gray-800 dark:text-gray-100">Tuesday</p>
            </div>
          </div>
        </div>

        {/* Session Types */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
          <h2 className="font-semibold text-gray-800 dark:text-gray-100 mb-6">Session Types</h2>
          <div className="space-y-4">
            {sessionTypes.map((type, idx) => (
              <div key={idx}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-600 dark:text-gray-400">{type.type}</span>
                  <span className="font-medium text-gray-800 dark:text-gray-100">{type.count} ({type.percentage}%)</span>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      idx === 0 ? 'bg-teal-500' : idx === 1 ? 'bg-cyan-500' : 'bg-blue-500'
                    }`}
                    style={{ width: `${type.percentage}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 pt-4 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">Avg Duration</span>
              <span className="font-medium text-gray-800 dark:text-gray-100">52 mins</span>
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">Peak Hours</span>
              <span className="font-medium text-gray-800 dark:text-gray-100">10AM - 2PM</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top Clients */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
          <h2 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Top Clients</h2>
          <div className="space-y-4">
            {topClients.map((client, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                    {client.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800 dark:text-gray-100">{client.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{client.sessions} sessions</p>
                  </div>
                </div>
                <span className="text-teal-600 dark:text-teal-400 font-semibold">₹{client.spent.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
          <h2 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Performance Metrics</h2>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <Target className="w-4 h-4 text-teal-500" />
                  <span className="text-gray-600 dark:text-gray-300">Session Completion Rate</span>
                </div>
                <span className="font-semibold text-teal-600 dark:text-teal-400">{stats.sessions.completionRate}%</span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2">
                <div className="bg-teal-500 h-2 rounded-full" style={{ width: `${stats.sessions.completionRate}%` }}></div>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <Activity className="w-4 h-4 text-cyan-500" />
                  <span className="text-gray-600 dark:text-gray-300">Client Retention</span>
                </div>
                <span className="font-semibold text-cyan-600 dark:text-cyan-400">87%</span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2">
                <div className="bg-cyan-500 h-2 rounded-full" style={{ width: '87%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-blue-500" />
                  <span className="text-gray-600 dark:text-gray-300">Response Time</span>
                </div>
                <span className="font-semibold text-blue-600 dark:text-blue-400">2.5 hrs</span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2">
                <div className="bg-blue-500 h-2 rounded-full" style={{ width: '75%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <Star className="w-4 h-4 text-amber-500" />
                  <span className="text-gray-600 dark:text-gray-300">Client Satisfaction</span>
                </div>
                <span className="font-semibold text-amber-600 dark:text-amber-400">96%</span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2">
                <div className="bg-amber-500 h-2 rounded-full" style={{ width: '96%' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CounselorAnalytics;
