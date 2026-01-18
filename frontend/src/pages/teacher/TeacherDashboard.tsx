import React, { useState, useEffect } from 'react';
import {
  Users,
  Calendar,
  IndianRupee,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  BookOpen,
  Star,
  ArrowUpRight,
  ArrowDownRight,
  Video,
  ChevronRight,
  Bell,
  Target
} from 'lucide-react';

// Mock data for demonstration
const mockStats = {
  todaySessions: 3,
  pendingBookings: 5,
  activeStudents: 28,
  monthEarnings: 24500,
  weekCompletedSessions: 12,
  totalClasses: 8,
  rating: 4.8,
  totalReviews: 156,
};

const mockUpcomingSessions = [
  {
    id: 1,
    studentName: 'Rahul Kumar',
    subject: 'Mathematics',
    time: '10:00 AM - 11:00 AM',
    mode: 'online',
    status: 'confirmed',
  },
  {
    id: 2,
    studentName: 'Priya Sharma',
    subject: 'Physics',
    time: '11:30 AM - 12:30 PM',
    mode: 'online',
    status: 'confirmed',
  },
  {
    id: 3,
    studentName: 'Amit Singh',
    subject: 'Chemistry',
    time: '2:00 PM - 3:00 PM',
    mode: 'offline',
    status: 'pending',
  },
];

const mockPendingBookings = [
  {
    id: 1,
    studentName: 'Neha Gupta',
    subject: 'Mathematics',
    requestedDate: 'Dec 28, 2025',
    requestedTime: '4:00 PM',
    type: 'demo',
  },
  {
    id: 2,
    studentName: 'Vikram Patel',
    subject: 'Physics',
    requestedDate: 'Dec 29, 2025',
    requestedTime: '11:00 AM',
    type: 'regular',
  },
];

const mockRecentReviews = [
  {
    id: 1,
    studentName: 'Rahul Kumar',
    rating: 5,
    comment: 'Excellent teaching! Very patient and explains concepts clearly.',
    date: '2 days ago',
  },
  {
    id: 2,
    studentName: 'Priya Sharma',
    rating: 5,
    comment: 'Great teacher, helped me improve my grades significantly.',
    date: '5 days ago',
  },
];

const TeacherDashboard: React.FC = () => {
  const [stats, setStats] = useState(mockStats);
  const [upcomingSessions, setUpcomingSessions] = useState(mockUpcomingSessions);
  const [pendingBookings, setPendingBookings] = useState(mockPendingBookings);
  const [recentReviews, setRecentReviews] = useState(mockRecentReviews);
  const [loading, setLoading] = useState(false);

  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? 'Good Morning' : currentHour < 17 ? 'Good Afternoon' : 'Good Evening';

  const StatCard: React.FC<{
    title: string;
    value: string | number;
    icon: React.ReactNode;
    trend?: { value: number; isUp: boolean };
    color: string;
    subtitle?: string;
  }> = ({ title, value, icon, trend, color, subtitle }) => (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-800">{value}</p>
          {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
          {trend && (
            <div className={`flex items-center gap-1 mt-2 text-sm ${trend.isUp ? 'text-green-600' : 'text-red-600'}`}>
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
            <button className="flex items-center gap-2 px-4 py-2 bg-white text-indigo-600 rounded-lg font-medium hover:bg-indigo-50 transition-colors">
              <Video size={18} />
              Start Class
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-white/20 text-white rounded-lg font-medium hover:bg-white/30 transition-colors">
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
          icon={<Clock className="w-6 h-6 text-blue-600" />}
          color="bg-blue-50"
          subtitle="2 completed, 1 upcoming"
        />
        <StatCard
          title="Active Students"
          value={stats.activeStudents}
          icon={<Users className="w-6 h-6 text-green-600" />}
          color="bg-green-50"
          trend={{ value: 12, isUp: true }}
        />
        <StatCard
          title="This Month"
          value={`₹${stats.monthEarnings.toLocaleString()}`}
          icon={<IndianRupee className="w-6 h-6 text-purple-600" />}
          color="bg-purple-50"
          trend={{ value: 18, isUp: true }}
        />
        <StatCard
          title="Rating"
          value={stats.rating}
          icon={<Star className="w-6 h-6 text-yellow-600" />}
          color="bg-yellow-50"
          subtitle={`${stats.totalReviews} reviews`}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">Today's Schedule</h2>
              <p className="text-sm text-gray-500">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
            </div>
            <a href="/teacher/schedule" className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center gap-1">
              View All <ChevronRight size={16} />
            </a>
          </div>
          <div className="p-5 space-y-4">
            {upcomingSessions.length > 0 ? (
              upcomingSessions.map((session) => (
                <div
                  key={session.id}
                  className={`flex items-center justify-between p-4 rounded-xl border ${
                    session.status === 'pending' ? 'border-yellow-200 bg-yellow-50/50' : 'border-gray-100 bg-gray-50/50'
                  } hover:border-indigo-200 transition-colors`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      session.mode === 'online' ? 'bg-indigo-100' : 'bg-green-100'
                    }`}>
                      {session.mode === 'online' ? (
                        <Video className="w-6 h-6 text-indigo-600" />
                      ) : (
                        <Users className="w-6 h-6 text-green-600" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-800">{session.studentName}</h3>
                      <p className="text-sm text-gray-500">{session.subject} • {session.time}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                      session.status === 'confirmed' 
                        ? 'bg-green-100 text-green-700'
                        : 'bg-yellow-100 text-yellow-700'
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
                <p className="text-gray-500">No sessions scheduled for today</p>
              </div>
            )}
          </div>
        </div>

        {/* Pending Booking Requests */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-gray-800">Pending Requests</h2>
              <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-medium rounded-full">
                {pendingBookings.length}
              </span>
            </div>
            <a href="/teacher/bookings" className="text-sm text-indigo-600 hover:text-indigo-800">
              View All
            </a>
          </div>
          <div className="p-5 space-y-3">
            {pendingBookings.map((booking) => (
              <div key={booking.id} className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-medium text-gray-800">{booking.studentName}</h3>
                    <p className="text-sm text-gray-500">{booking.subject}</p>
                  </div>
                  <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                    booking.type === 'demo' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                  }`}>
                    {booking.type}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mb-3">
                  {booking.requestedDate} at {booking.requestedTime}
                </p>
                <div className="flex gap-2">
                  <button className="flex-1 px-3 py-1.5 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors">
                    Accept
                  </button>
                  <button className="flex-1 px-3 py-1.5 border border-gray-200 text-gray-600 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors">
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
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <button className="flex flex-col items-center gap-2 p-4 bg-indigo-50 rounded-xl hover:bg-indigo-100 transition-colors">
              <BookOpen className="w-6 h-6 text-indigo-600" />
              <span className="text-sm font-medium text-gray-700">New Class</span>
            </button>
            <button className="flex flex-col items-center gap-2 p-4 bg-green-50 rounded-xl hover:bg-green-100 transition-colors">
              <Users className="w-6 h-6 text-green-600" />
              <span className="text-sm font-medium text-gray-700">Add Student</span>
            </button>
            <button className="flex flex-col items-center gap-2 p-4 bg-purple-50 rounded-xl hover:bg-purple-100 transition-colors">
              <Calendar className="w-6 h-6 text-purple-600" />
              <span className="text-sm font-medium text-gray-700">Update Slots</span>
            </button>
            <button className="flex flex-col items-center gap-2 p-4 bg-yellow-50 rounded-xl hover:bg-yellow-100 transition-colors">
              <Target className="w-6 h-6 text-yellow-600" />
              <span className="text-sm font-medium text-gray-700">Set Goals</span>
            </button>
          </div>
        </div>

        {/* Recent Reviews */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-800">Recent Reviews</h2>
            <a href="/teacher/reviews" className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center gap-1">
              View All <ChevronRight size={16} />
            </a>
          </div>
          <div className="p-5 space-y-4">
            {recentReviews.map((review) => (
              <div key={review.id} className="flex gap-4">
                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="font-medium text-gray-600">
                    {review.studentName.charAt(0)}
                  </span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-gray-800">{review.studentName}</span>
                    <div className="flex items-center gap-0.5">
                      {[...Array(review.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <span className="text-sm text-gray-400">{review.date}</span>
                  </div>
                  <p className="text-sm text-gray-600">{review.comment}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Performance Tips */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-5 border border-green-100">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-green-100 rounded-xl">
            <TrendingUp className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 mb-1">Performance Tip</h3>
            <p className="text-sm text-gray-600">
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
