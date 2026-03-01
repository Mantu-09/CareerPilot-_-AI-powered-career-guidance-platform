import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route, NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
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
  User,
  ClipboardCheck,
  ArrowRight,
  Layers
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
import TeacherOnboarding from './TeacherOnboarding';
import TeacherBatches from './TeacherBatches';
import TeacherPromotions from './TeacherPromotions';

// Teacher roles that can access the portal
const TEACHER_ROLES = ['teacher', 'teacher_pending', 'counselor'];

const menuItems = [
  { path: '/teacher', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { path: '/teacher/bookings', icon: Calendar, label: 'Bookings' },
  { path: '/teacher/schedule', icon: Clock, label: 'Schedule' },
  { path: '/teacher/students', icon: Users, label: 'Students' },
  { path: '/teacher/classes', icon: BookOpen, label: 'Classes' },
  { path: '/teacher/batches', icon: Layers, label: 'Batches' },
  { path: '/teacher/promotions', icon: Star, label: 'Promotions' },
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
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // Handle navigation from dropdown
  const handleDropdownNavigation = (path: string) => {
    setDropdownOpen(false);
    navigate(path);
  };

  // Handle logout from dropdown
  const handleDropdownLogout = () => {
    setDropdownOpen(false);
    logout();
    navigate('/login');
  };

  // Notifications - will be populated from API
  const [notifications] = useState<any[]>([]);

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

  // Check if on onboarding page - render without the portal layout
  const isOnboardingPage = location.pathname === '/teacher/onboarding';
  
  if (isOnboardingPage) {
    return <TeacherOnboarding />;
  }

  const handleLogout = () => {
    setDropdownOpen(false);
    logout();
    setTimeout(() => {
      navigate('/login');
    }, 100);
  };

  const getVerificationBadge = () => {
    // Only show Verified when admin has actually approved
    const isVerified = user.teacherVerified === true || user.teacherApplicationStatus === 'approved';
    const isPending = user.teacherApplicationStatus === 'pending' || user.status === 'pending_verification';
    
    if (isVerified) {
      return (
        <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
          <CheckCircle size={12} />
          Verified
        </span>
      );
    }
    
    if (isPending) {
      return (
        <span className="flex items-center gap-1 text-xs text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded-full">
          <AlertCircle size={12} />
          Pending Verification
        </span>
      );
    }
    
    // Not applied yet
    return (
      <span className="flex items-center gap-1 text-xs text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
        <AlertCircle size={12} />
        Not Verified
      </span>
    );
  };

  // Check if teacher is verified
  const isTeacherVerified = user.teacherVerified || user.teacherApplicationStatus === 'approved';
  const isPendingVerification = user.teacherApplicationStatus === 'pending' || user.status === 'pending_verification';
  const hasNotApplied = !isTeacherVerified && !isPendingVerification;

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'booking': return <Calendar className="text-blue-500" size={16} />;
      case 'payment': return <IndianRupee className="text-green-500" size={16} />;
      case 'review': return <Star className="text-yellow-500" size={16} />;
      case 'reminder': return <Clock className="text-orange-500" size={16} />;
      default: return <Bell className="text-gray-500 dark:text-gray-400" size={16} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Mobile Menu Button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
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
                    ? 'bg-white dark:bg-gray-800 text-indigo-900 shadow-lg dark:shadow-gray-900/30'
                    : 'text-indigo-100 hover:bg-white/10'
                }`
              }
            >
              <item.icon size={20} className="flex-shrink-0" />
              {sidebarOpen && <span className="font-medium">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Apply for Verification - Show if not verified and not pending */}
        {hasNotApplied && sidebarOpen && (
          <div className="px-4 py-3 border-t border-indigo-700/50">
            <NavLink
              to="/teacher/onboarding"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-lg font-medium hover:from-yellow-500 hover:to-orange-600 transition-all shadow-lg dark:shadow-gray-900/30"
            >
              <ClipboardCheck size={18} />
              Apply for Verification
            </NavLink>
          </div>
        )}

        {/* Quick Actions */}
        {sidebarOpen && (
          <div className="px-4 py-3 border-t border-indigo-700/50">
            <button className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-800 text-indigo-900 rounded-lg font-medium hover:bg-indigo-50 transition-colors">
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
                {getVerificationBadge()}
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-20'}`}>
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between h-16 px-4 lg:px-8">
            <div className="flex items-center gap-4 ml-12 lg:ml-0">
              <h1 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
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
                  <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">3 sessions</p>
                </div>
                <div className="w-px h-8 bg-gray-200"></div>
                <div className="text-right">
                  <p className="text-xs text-gray-500 dark:text-gray-400">This Month</p>
                  <p className="text-sm font-semibold text-green-600">₹24,500</p>
                </div>
              </div>

              {/* Notifications */}
              <div className="relative" ref={notificationsRef}>
                <button
                  onClick={() => setNotificationsOpen(!notificationsOpen)}
                  className="relative p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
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
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-xl dark:shadow-gray-900/40 border border-gray-200 dark:border-gray-700 py-2 z-50">
                    <div className="px-4 py-2 border-b border-gray-100 flex items-center justify-between">
                      <h3 className="font-semibold text-gray-800 dark:text-gray-100">Notifications</h3>
                      <button className="text-xs text-indigo-600 hover:text-indigo-800">Mark all read</button>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`px- dark:hover:bg-gray-7004 py-3 hover:bg-gray-50 cursor-pointer flex items-start gap-3 ${
                            !notification.read ? 'bg-indigo-50/50' : ''
                          }`}
                        >
                          <div className="mt-0.5">{getNotificationIcon(notification.type)}</div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-800 dark:text-gray-100">{notification.message}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{notification.time}</p>
                          </div>
                          {!notification.read && (
                            <div className="w-2 h-2 bg-indigo-500 rounded-full mt-1.5"></div>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="px-4 py-2 border-t border-gray-100 dark:border-gray-700">
                      <button className="w-full text-center text-sm text-indigo-600 hover:text-indigo-800 font-medium">
                        View all notifications
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* User Dropdown */}
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen(prev => !prev)}
                  className="flex items-center gap-2 p-1.5 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white">
                    {user.firstName?.charAt(0) || user.email.charAt(0).toUpperCase()}
                  </div>
                  <ChevronDown size={16} className="text-gray-500 dark:text-gray-400" />
                </button>

                {dropdownOpen && (
                  <div 
                    className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-xl shadow-xl dark:shadow-gray-900/40 border border-gray-200 dark:border-gray-700 py-2 z-[200]"
                  >
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="font-medium text-gray-800 dark:text-gray-100">
                        {user.firstName ? `${user.firstName} ${user.lastName || ''}` : user.email}
                      </p>
                      <p className="text-sm text-gray-500 truncate">{user.email}</p>
                      {getVerificationBadge()}
                    </div>
                    <button
                      onClick={() => { setDropdownOpen(false); navigate('/teacher/profile'); }}
                      className="flex w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 items-center gap-2 cursor-pointer"
                    >
                      <User size={16} />
                      My Profile
                    </button>
                    <button
                      onClick={() => { setDropdownOpen(false); navigate('/teacher/settings'); }}
                      className="flex w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 items-center gap-2 cursor-pointer"
                    >
                      <Settings size={16} />
                      Settings
                    </button>
                    <div className="border-t border-gray-100 dark:border-gray-700 my-1"></div>
                    <button
                      onClick={() => { setDropdownOpen(false); navigate('/'); }}
                     className="flex w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                    >
                      Back to Platform
                    </button>
                    <button
                      onClick={() => { setDropdownOpen(false); logout(); navigate('/login'); }}
                      className="flex w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 items-center gap-2 cursor-pointer"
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
          {/* Pending Verification Banner */}
          {isPendingVerification && !isTeacherVerified && (
            <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="font-semibold text-yellow-800">Verification Pending</h3>
                <p className="text-sm text-yellow-700 mt-1">
                  Your teacher application is under review. Your profile will be visible to students only after verification is complete.
                  This usually takes 2-3 business days.
                </p>
                <button 
                  onClick={() => navigate('/teacher/onboarding')}
                  className="mt-2 text-sm font-medium text-yellow-800 hover:text-yellow-900 underline"
                >
                  Update your application →
                </button>
              </div>
            </div>
          )}
          
          {/* Not Applied Banner - Prominent CTA for unverified teachers */}
          {hasNotApplied && (
            <div className="mb-6 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-xl p-6 text-white shadow-lg dark:shadow-gray-900/30">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <ClipboardCheck className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold">Complete Your Teacher Application</h3>
                  <p className="text-white/90 mt-2">
                    You're just a few steps away from getting verified! Complete your application to:
                  </p>
                  <ul className="mt-2 space-y-1 text-white/80 text-sm">
                    <li className="flex items-center gap-2">
                      <CheckCircle size={14} />
                      Appear in the "Find Teachers" section for students to discover you
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle size={14} />
                      Get a verified badge on your profile
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle size={14} />
                      Start accepting bookings and earning
                    </li>
                  </ul>
                  <button 
                    onClick={() => navigate('/teacher/onboarding')}
                    className="mt-4 px-6 py-3 bg-white dark:bg-gray-800 text-indigo- dark:hover:bg-gray-700600 rounded-lg font-semibold hover:bg-gray-100 transition-colors flex items-center gap-2 shadow-md"
                  >
                    <ClipboardCheck size={18} />
                    Complete Application Now
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            </div>
          )}
          
          <Routes>
            <Route path="/" element={<TeacherDashboard />} />
            <Route path="/onboarding" element={<TeacherOnboarding />} />
            <Route path="/students" element={<TeacherStudents />} />
            <Route path="/classes" element={<TeacherClasses />} />
            <Route path="/batches" element={<TeacherBatches />} />
            <Route path="/promotions" element={<TeacherPromotions />} />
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


    </div>
  );
};

export default TeacherLayout;
