import React, { useState, useEffect } from 'react';
import {
  Users,
  Calendar,
  DollarSign,
  Star,
  TrendingUp,
  Clock,
  MessageSquare,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Video,
  Phone,
  MessageCircle,
  Heart,
  Target,
  Activity
} from 'lucide-react';

interface DashboardStats {
  totalClients: number;
  activeClients: number;
  weekAppointments: number;
  pendingAppointments: number;
  totalEarnings: number;
  unreadMessages: number;
  rating: number;
  totalReviews: number;
}

interface Appointment {
  id: string;
  title: string;
  clientName: string;
  scheduledDate: string;
  startTime: string;
  endTime: string;
  sessionType: 'video' | 'audio' | 'chat' | 'in_person';
  status: string;
  type: string;
}

const CounselorDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalClients: 0,
    activeClients: 0,
    weekAppointments: 0,
    pendingAppointments: 0,
    totalEarnings: 0,
    unreadMessages: 0,
    rating: 0,
    totalReviews: 0
  });
  const [todayAppointments, setTodayAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Empty state - data will come from API
    setStats({
      totalClients: 0,
      activeClients: 0,
      weekAppointments: 0,
      pendingAppointments: 0,
      totalEarnings: 0,
      unreadMessages: 0,
      rating: 0,
      totalReviews: 0
    });

    setTodayAppointments([]);

    setLoading(false);
  }, []);

  const getSessionIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <Video className="w-4 h-4" />;
      case 'audio':
        return <Phone className="w-4 h-4" />;
      case 'chat':
        return <MessageCircle className="w-4 h-4" />;
      default:
        return <Users className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300';
      case 'scheduled':
        return 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300';
      case 'in_progress':
        return 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300';
      default:
        return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-500 border-t dark:border-gray-700-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Welcome back! Here's your practice overview.</p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center space-x-2">
          <span className="px-3 py-1 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 text-sm rounded-full flex items-center">
            <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
            Online
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900/40 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-teal-600 dark:text-teal-400" />
            </div>
            <span className="text-green-500 text-sm font-medium flex items-center">
              <TrendingUp className="w-4 h-4 mr-1" />
              +8%
            </span>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{stats.activeClients}</p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Active Clients</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 bg-cyan-100 dark:bg-cyan-900/40 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
            </div>
            <span className="text-blue-500 text-sm font-medium">This week</span>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{stats.weekAppointments}</p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Appointments</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/40 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <span className="text-green-500 text-sm font-medium flex items-center">
              <TrendingUp className="w-4 h-4 mr-1" />
              +12%
            </span>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">₹{stats.totalEarnings.toLocaleString()}</p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Total Earnings</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/40 rounded-lg flex items-center justify-center">
              <Star className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
            <span className="text-amber-500 text-sm font-medium">{stats.totalReviews} reviews</span>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{stats.rating}</p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Average Rating</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-xl p-4 flex items-center space-x-3 hover:shadow-lg dark:shadow-gray-900/30 transition-shadow">
          <Video className="w-6 h-6" />
          <span className="font-medium">Start Session</span>
        </button>
        <button className="bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl p-4 flex items-center space-x-3 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors">
          <Users className="w-6 h-6 text-teal-600 dark:text-teal-400" />
          <span className="font-medium">Add Client</span>
        </button>
        <button className="bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl p-4 flex items-center space-x-3 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors">
          <Clock className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
          <span className="font-medium">Set Availability</span>
        </button>
        <button className="bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl p- dark:hover:bg-gray-7004 flex items-center space-x-3 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors">
          <MessageSquare className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
          <span className="font-medium">Messages ({stats.unreadMessages})</span>
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Today's Schedule */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="p-5 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700 flex items-center justify-between">
            <h2 className="font-semibold text-gray-800 dark:text-gray-100">Today's Schedule</h2>
            <span className="text-sm text-gray-500 dark:text-gray-400">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}</span>
          </div>
          <div className="p-5 space-y-4">
            {todayAppointments.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 dark:text-gray-400">No appointments scheduled for today</p>
              </div>
            ) : (
              todayAppointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="flex items-center space-x-4 p-4 rounded-lg border dark:border-gray-700 border-gray-100 dark:border-gray-700 hover:border-teal-200 dark:border-teal-800 hover:bg-teal-50 dark:hover:bg-teal-900/30 dark:bg-teal-900/30/50 transition-all cursor-pointer"
                >
                  <div className="flex-shrink-0">
                    <div className="w-14 h-14 bg-gradient-to-br from-teal-100 to-cyan-100 rounded-lg flex flex-col items-center justify-center">
                      <span className="text-lg font-bold text-teal-700 dark:text-teal-300">{appointment.startTime.split(':')[0]}</span>
                      <span className="text-xs text-teal-600 dark:text-teal-400">{parseInt(appointment.startTime.split(':')[0]) >= 12 ? 'PM' : 'AM'}</span>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <h3 className="font-medium text-gray-800 dark:text-gray-100 truncate">{appointment.title}</h3>
                      <span className={`px-2 py-0.5 text-xs rounded-full ${getStatusColor(appointment.status)}`}>
                        {appointment.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{appointment.clientName}</p>
                    <div className="flex items-center space-x-3 mt-1 text-xs text-gray-400">
                      <span className="flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {appointment.startTime} - {appointment.endTime}
                      </span>
                      <span className="flex items-center capitalize">
                        {getSessionIcon(appointment.sessionType)}
                        <span className="ml-1">{appointment.sessionType}</span>
                      </span>
                    </div>
                  </div>
                  <button className="flex-shrink-0 px-4 py-2 bg-teal-500 text-white text-sm rounded-lg hover:bg-teal-600 transition-colors">
                    Join
                  </button>
                </div>
              ))
            )}
          </div>
          <div className="p-4 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
            <button className="w-full text-center text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 dark:text-teal-300 font-medium text-sm flex items-center justify-center">
              View Full Schedule
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Practice Overview */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-5">
            <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Practice Overview</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-teal-100 dark:bg-teal-900/40 rounded-lg flex items-center justify-center">
                    <Target className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-100">Session Completion</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">This month</p>
                  </div>
                </div>
                <span className="text-lg font-bold text-teal-600 dark:text-teal-400">94%</span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2">
                <div className="bg-gradient-to-r from-teal-500 to-cyan-500 h-2 rounded-full" style={{ width: '94%' }}></div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-cyan-100 dark:bg-cyan-900/40 rounded-lg flex items-center justify-center">
                    <Activity className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-100">Client Retention</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Last 6 months</p>
                  </div>
                </div>
                <span className="text-lg font-bold text-cyan-600 dark:text-cyan-400">87%</span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2">
                <div className="bg-gradient-to-r from-cyan-500 to-blue-500 h-2 rounded-full" style={{ width: '87%' }}></div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/40 rounded-lg flex items-center justify-center">
                    <Heart className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-100">Client Satisfaction</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Based on reviews</p>
                  </div>
                </div>
                <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">96%</span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2">
                <div className="bg-gradient-to-r from-emerald-500 to-green-500 h-2 rounded-full" style={{ width: '96%' }}></div>
              </div>
            </div>
          </div>

          {/* Pending Actions */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-5">
            <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Pending Actions</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 bg-amber-50 dark:bg-amber-900/30 rounded-lg">
                <AlertCircle className="w-5 h-5 text-amber-500" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-100">{stats.pendingAppointments} pending confirmations</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Appointment requests</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                <MessageSquare className="w-5 h-5 text-blue-500" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-100">{stats.unreadMessages} unread messages</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">From clients</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-green-50 dark:bg-green-900/30 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-100">3 session notes pending</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Complete documentation</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CounselorDashboard;
