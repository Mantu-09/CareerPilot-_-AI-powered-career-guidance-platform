import React, { useState, useEffect } from 'react';
import { Routes, Route, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Calendar,
  IndianRupee,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  ChevronDown,
  GraduationCap,
  Clock,
  MessageSquare,
  FileText,
  Star,
  CheckCircle,
  AlertCircle,
  Video,
  User
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

// Teacher Portal Pages
import TeacherDashboard from './TeacherDashboard';
import TeacherStudents from './TeacherStudents';
import TeacherClasses from './TeacherClasses';
import TeacherSchedule from './TeacherSchedule';
import TeacherBookings from './TeacherBookings';
import TeacherEarnings from './TeacherEarnings';
import TeacherAnalytics from './TeacherAnalytics';
import TeacherProfile from './TeacherProfile';
import TeacherSettings from './TeacherSettings';
import TeacherMessages from './TeacherMessages';
import TeacherReviews from './TeacherReviews';
import TeacherMaterials from './TeacherMaterials';

// Teacher roles that can access the portal
const TEACHER_ROLES = ['teacher', 'teacher_pending', 'counselor'];

const menuItems = [
  { path: '/teacher', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { path: '/teacher/bookings', icon: Calendar, label: 'Bookings' },
  { path: '/teacher/schedule', icon: Clock, label: 'Schedule' },
  { path: '/teacher/students', icon: Users, label: 'Students' },
  { path: '/teacher/classes', icon: BookOpen, label: 'Classes' },
  { path: '/teacher/earnings', icon: IndianRupee, label: 'Earnings' },
  { path: '/teacher/analytics', icon: BarChart3, label: 'Analytics' },
  { path: '/teacher/materials', icon: FileText, label: 'Materials' },
  { path: '/teacher/messages', icon: MessageSquare, label: 'Messages' },
  { path: '/teacher/reviews', icon: Star, label: 'Reviews' },
  { path: '/teacher/profile', icon: User, label: 'Profile' },
  { path: '/teacher/settings', icon: Settings, label: 'Settings' },
];

const TeacherLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, isAuthenticated } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Mock notifications
  const [notifications] = useState([
    { id: 1, type: 'booking', message: 'New booking request from Rahul Kumar', time: '5 min ago', read: false },
    { id: 2, type: 'payment', message: 'Payment of ₹1,500 received', time: '1 hour ago', read: false },
    { id: 3, type: 'review', message: 'New 5-star review from Priya Sharma', time: '2 hours ago', read: true },
    { id: 4, type: 'reminder', message: 'Session with Amit in 30 minutes', time: '30 min ago', read: false },
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  // Check if user is a teacher
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    if (!user || !TEACHER_ROLES.includes(user.role)) {
      navigate('/');
      return;
    }
  }, [isAuthenticated, user, navigate]);

  if (!user || !TEACHER_ROLES.includes(user.role)) {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getVerificationBadge = (status: string) => {
    if (status === 'approved' || user.role === 'teacher') {
      return (
        <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
          <CheckCircle size={12} />
          Verified
        </span>
      );
    }
    return (
      <span className="flex items-center gap-1 text-xs text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded-full">
        <AlertCircle size={12} />
        Pending Verification
      </span>
    );
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'booking': return <Calendar className="text-blue-500" size={16} />;
      case 'payment': return <IndianRupee className="text-green-500" size={16} />;
      case 'review': return <Star className="text-yellow-500" size={16} />;
      case 'reminder': return <Clock className="text-orange-500" size={16} />;
      default: return <Bell className="text-gray-500" size={16} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Menu Button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 bg-white rounded-lg shadow-md hover:bg-gray-50 transition-colors"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 bg-gradient-to-b from-indigo-900 to-indigo-800 text-white transition-all duration-300 
          ${sidebarOpen ? 'w-64' : 'w-20'} 
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-indigo-700/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-indigo-200" />
            </div>
            {sidebarOpen && (
              <div>
                <span className="font-bold text-lg">Teacher Portal</span>
                <p className="text-xs text-indigo-300">CareerPilot</p>
              </div>
            )}
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden lg:block p-1.5 hover:bg-white/10 rounded-lg transition-colors"
            title="Toggle sidebar"
          >
            <Menu size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.exact}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                  isActive
                    ? 'bg-white text-indigo-900 shadow-lg'
                    : 'text-indigo-100 hover:bg-white/10'
                }`
              }
            >
              <item.icon size={20} className="flex-shrink-0" />
              {sidebarOpen && <span className="font-medium">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Quick Actions */}
        {sidebarOpen && (
          <div className="px-4 py-3 border-t border-indigo-700/50">
            <button className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white text-indigo-900 rounded-lg font-medium hover:bg-indigo-50 transition-colors">
              <Video size={18} />
              Start Live Class
            </button>
          </div>
        )}

        {/* User Section */}
        <div className="p-4 border-t border-indigo-700/50">
          <div className={`flex items-center gap-3 ${sidebarOpen ? '' : 'justify-center'}`}>
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center ring-2 ring-white/30">
              <span className="font-semibold text-white">
                {user.firstName?.charAt(0) || user.email.charAt(0).toUpperCase()}
              </span>
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate text-white">
                  {user.firstName || user.email}
                </p>
                {getVerificationBadge('approved')}
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-20'}`}>
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm">
          <div className="flex items-center justify-between h-16 px-4 lg:px-8">
            <div className="flex items-center gap-4 ml-12 lg:ml-0">
              <h1 className="text-xl font-semibold text-gray-800">
                {menuItems.find(item => 
                  item.exact 
                    ? location.pathname === item.path 
                    : location.pathname.startsWith(item.path) && item.path !== '/teacher'
                )?.label || 'Dashboard'}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              {/* Quick Stats */}
              <div className="hidden md:flex items-center gap-4 mr-4">
                <div className="text-right">
                  <p className="text-xs text-gray-500">Today's Sessions</p>
                  <p className="text-sm font-semibold text-gray-800">3 sessions</p>
                </div>
                <div className="w-px h-8 bg-gray-200"></div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">This Month</p>
                  <p className="text-sm font-semibold text-green-600">₹24,500</p>
                </div>
              </div>

              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setNotificationsOpen(!notificationsOpen)}
                  className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
                  title="Notifications"
                >
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50">
                    <div className="px-4 py-2 border-b border-gray-100 flex items-center justify-between">
                      <h3 className="font-semibold text-gray-800">Notifications</h3>
                      <button className="text-xs text-indigo-600 hover:text-indigo-800">Mark all read</button>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`px-4 py-3 hover:bg-gray-50 cursor-pointer flex items-start gap-3 ${
                            !notification.read ? 'bg-indigo-50/50' : ''
                          }`}
                        >
                          <div className="mt-0.5">{getNotificationIcon(notification.type)}</div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-800">{notification.message}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{notification.time}</p>
                          </div>
                          {!notification.read && (
                            <div className="w-2 h-2 bg-indigo-500 rounded-full mt-1.5"></div>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="px-4 py-2 border-t border-gray-100">
                      <button className="w-full text-center text-sm text-indigo-600 hover:text-indigo-800 font-medium">
                        View all notifications
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* User Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white">
                    {user.firstName?.charAt(0) || user.email.charAt(0).toUpperCase()}
                  </div>
                  <ChevronDown size={16} className="text-gray-500" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="font-medium text-gray-800">
                        {user.firstName ? `${user.firstName} ${user.lastName || ''}` : user.email}
                      </p>
                      <p className="text-sm text-gray-500 truncate">{user.email}</p>
                      {getVerificationBadge('approved')}
                    </div>
                    <button
                      onClick={() => {
                        navigate('/teacher/profile');
                        setDropdownOpen(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                    >
                      <User size={16} />
                      My Profile
                    </button>
                    <button
                      onClick={() => {
                        navigate('/teacher/settings');
                        setDropdownOpen(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                    >
                      <Settings size={16} />
                      Settings
                    </button>
                    <div className="border-t border-gray-100 my-1"></div>
                    <button
                      onClick={() => navigate('/')}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                    >
                      Back to Platform
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 lg:p-6">
          <Routes>
            <Route path="/" element={<TeacherDashboard />} />
            <Route path="/students" element={<TeacherStudents />} />
            <Route path="/classes" element={<TeacherClasses />} />
            <Route path="/schedule" element={<TeacherSchedule />} />
            <Route path="/bookings" element={<TeacherBookings />} />
            <Route path="/earnings" element={<TeacherEarnings />} />
            <Route path="/analytics" element={<TeacherAnalytics />} />
            <Route path="/profile" element={<TeacherProfile />} />
            <Route path="/settings" element={<TeacherSettings />} />
            <Route path="/messages" element={<TeacherMessages />} />
            <Route path="/reviews" element={<TeacherReviews />} />
            <Route path="/materials" element={<TeacherMaterials />} />
          </Routes>
        </main>
      </div>

      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Click outside to close dropdowns */}
      {(dropdownOpen || notificationsOpen) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setDropdownOpen(false);
            setNotificationsOpen(false);
          }}
        />
      )}
    </div>
  );
};

export default TeacherLayout;
