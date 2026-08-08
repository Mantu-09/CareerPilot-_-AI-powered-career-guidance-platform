import React, { useState } from 'react';
import {
  Users,
  Calendar,
  IndianRupee,
  TrendingUp,
  Clock,  BookOpen,
  Star,
  ArrowUpRight,
  ArrowDownRight,
  Video,
  ChevronRight,  Target
} from 'lucide-react';

// Empty initial data - will be populated from API
const initialStats = {
  todaySessions: 0,
  pendingBookings: 0,
  activeStudents: 0,
  monthEarnings: 0,
  weekCompletedSessions: 0,
  totalClasses: 0,
  rating: 0,
  totalReviews: 0,
};

const TeacherDashboard: React.FC = () => {
  const [stats] = useState(initialStats);
  const [upcomingSessions] = useState<any[]>([]);
  const [pendingBookings] = useState<any[]>([]);
  const [recentReviews] = useState<any[]>([]);  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? 'Good Morning' : currentHour < 17 ? 'Good Afternoon' : 'Good Evening';

  const StatCard: React.FC<{
    title: string;
    value: string | number;
    icon: React.ReactNode;
    trend?: { value: number; isUp: boolean };
    color: string;
    subtitle?: string;
  }> = ({ title, value, icon, trend, color, subtitle }) => (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{value}</p>
          {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
          {trend && (
            <div className={`flex items-center gap-1 mt-2 text-sm ${trend.isUp ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
              {trend.isUp ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
              <span>{trend.value}% vs last week</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 text-white">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">{greeting}! 👋</h1>
            <p className="text-indigo-100 mt-1">
              You have {stats.todaySessions} sessions scheduled for today
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 rounded-lg font-medium hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 transition-colors">
              <Video size={18} />
              Start Class
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800/20 text-white rounded-lg font-medium hover:bg-white dark:bg-gray-800/30 transition-colors">
              <Calendar size={18} />
              View Schedule
            </button>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Today's Sessions"
          value={stats.todaySessions}
          icon={<Clock className="w-6 h-6 text-blue-600 dark:text-blue-400" />}
          color="bg-blue-50 dark:bg-blue-900/30"
          subtitle="2 completed, 1 upcoming"
        />
        <StatCard
          title="Active Students"
          value={stats.activeStudents}
          icon={<Users className="w-6 h-6 text-green-600 dark:text-green-400" />}
          color="bg-green-50 dark:bg-green-900/30"
          trend={{ value: 12, isUp: true }}
        />
        <StatCard
          title="This Month"
          value={`₹${stats.monthEarnings.toLocaleString()}`}
          icon={<IndianRupee className="w-6 h-6 text-purple-600 dark:text-purple-400" />}
          color="bg-purple-50 dark:bg-purple-900/30"
          trend={{ value: 18, isUp: true }}
        />
        <StatCard
          title="Rating"
          value={stats.rating}
          icon={<Star className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />}
          color="bg-yellow-50 dark:bg-yellow-900/30"
          subtitle={`${stats.totalReviews} reviews`}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="p-5 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Today's Schedule</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
            </div>
            <a href="/teacher/schedule" className="text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 dark:text-indigo-200 flex items-center gap-1">
              View All <ChevronRight size={16} />
            </a>
          </div>
          <div className="p-5 space-y-4">
            {upcomingSessions.length > 0 ? (
              upcomingSessions.map((session) => (
                <div
                  key={session.id}
                  className={`flex items-center justify-between p-4 rounded-xl border dark:border-gray-700 ${
                    session.status === 'pending' ? 'border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/30/50' : 'border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 dark:bg-gray-700/50'
                  } hover:border-indigo-200 dark:border-indigo-800 transition-colors`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      session.mode === 'online' ? 'bg-indigo-100 dark:bg-indigo-900/40' : 'bg-green-100 dark:bg-green-900/40'
                    }`}>
                      {session.mode === 'online' ? (
                        <Video className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                      ) : (
                        <Users className="w-6 h-6 text-green-600 dark:text-green-400" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-800 dark:text-gray-100">{session.studentName}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{session.subject} • {session.time}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                      session.status === 'confirmed' 
                        ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300'
                        : 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300'
                    }`}>
                      {session.status}
                    </span>
                    <button className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors">
                      {session.mode === 'online' ? 'Join' : 'Details'}
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 dark:text-gray-400">No sessions scheduled for today</p>
              </div>
            )}
          </div>
        </div>

        {/* Pending Booking Requests */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="p-5 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Pending Requests</h2>
              <span className="px-2 py-0.5 bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 text-xs font-medium rounded-full">
                {pendingBookings.length}
              </span>
            </div>
            <a href="/teacher/bookings" className="text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 dark:text-indigo-200">
              View All
            </a>
          </div>
          <div className="p-5 space-y-3">
            {pendingBookings.map((booking) => (
              <div key={booking.id} className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-medium text-gray-800 dark:text-gray-100">{booking.studentName}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{booking.subject}</p>
                  </div>
                  <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                    booking.type === 'demo' ? 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300' : 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300'
                  }`}>
                    {booking.type}
                  </span>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                  {booking.requestedDate} at {booking.requestedTime}
                </p>
                <div className="flex gap-2">
                  <button className="flex-1 px-3 py-1.5 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors">
                    Accept
                  </button>
                  <button className="flex-1 px-3 py-1.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 text-sm font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors">
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-5">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <button className="flex flex-col items-center gap-2 p-4 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl hover:bg-indigo-100 dark:hover:bg-indigo-900/40 dark:bg-indigo-900/40 transition-colors">
              <BookOpen className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">New Class</span>
            </button>
            <button className="flex flex-col items-center gap-2 p-4 bg-green-50 dark:bg-green-900/30 rounded-xl hover:bg-green-100 dark:hover:bg-green-900/40 dark:bg-green-900/40 transition-colors">
              <Users className="w-6 h-6 text-green-600 dark:text-green-400" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Add Student</span>
            </button>
            <button className="flex flex-col items-center gap-2 p-4 bg-purple-50 dark:bg-purple-900/30 rounded-xl hover:bg-purple-100 dark:hover:bg-purple-900/40 dark:bg-purple-900/40 transition-colors">
              <Calendar className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Update Slots</span>
            </button>
            <button className="flex flex-col items-center gap-2 p-4 bg-yellow-50 dark:bg-yellow-900/30 rounded-xl hover:bg-yellow-100 dark:hover:bg-yellow-900/40 dark:bg-yellow-900/40 transition-colors">
              <Target className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Set Goals</span>
            </button>
          </div>
        </div>

        {/* Recent Reviews */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="p-5 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Recent Reviews</h2>
            <a href="/teacher/reviews" className="text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 dark:text-indigo-200 flex items-center gap-1">
              View All <ChevronRight size={16} />
            </a>
          </div>
          <div className="p-5 space-y-4">
            {recentReviews.map((review) => (
              <div key={review.id} className="flex gap-4">
                <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="font-medium text-gray-600 dark:text-gray-300">
                    {review.studentName.charAt(0)}
                  </span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-gray-800 dark:text-gray-100">{review.studentName}</span>
                    <div className="flex items-center gap-0.5">
                      {[...Array(review.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <span className="text-sm text-gray-400">{review.date}</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300">{review.comment}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Performance Tips */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-5 border dark:border-gray-700 border-green-100">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-green-100 dark:bg-green-900/40 rounded-xl">
            <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-1">Performance Tip</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Your response time is excellent! Students who receive quick responses are 40% more likely to book sessions. 
              Keep maintaining your average response time of under 2 hours.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
