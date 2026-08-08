import React, { useState } from 'react';
import { Routes, Route, NavLink, useNavigate, useLocation, Navigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Calendar,
  Clock,
  DollarSign,
  BarChart3,
  User,
  Settings,
  MessageSquare,
  Star,
  FileText,
  ClipboardList,
  LogOut,
  Menu,
  X,
  Bell,
  Heart,
  ChevronDown,
  CheckCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

// Counselor Portal Pages
import CounselorDashboard from './CounselorDashboard';
import CounselorClients from './CounselorClients';
import CounselorAppointments from './CounselorAppointments';
import CounselorSchedule from './CounselorSchedule';
import CounselorSessions from './CounselorSessions';
import CounselorEarnings from './CounselorEarnings';
import CounselorAnalytics from './CounselorAnalytics';
import CounselorResources from './CounselorResources';
import CounselorMessages from './CounselorMessages';
import CounselorReviews from './CounselorReviews';
import CounselorProfile from './CounselorProfile';
import CounselorSettings from './CounselorSettings';
import CounselorOnboarding from './CounselorOnboarding';
import { getSEOMetadata, useSEO } from '../../seo';

// Counselor roles that can access the portal
const menuItems = [
  { path: '/counselor', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { path: '/counselor/clients', icon: Users, label: 'Clients' },
  { path: '/counselor/appointments', icon: Calendar, label: 'Appointments' },
  { path: '/counselor/schedule', icon: Clock, label: 'Schedule' },
  { path: '/counselor/sessions', icon: ClipboardList, label: 'Sessions' },
  { path: '/counselor/earnings', icon: DollarSign, label: 'Earnings' },
  { path: '/counselor/analytics', icon: BarChart3, label: 'Analytics' },
  { path: '/counselor/resources', icon: FileText, label: 'Resources' },
  { path: '/counselor/messages', icon: MessageSquare, label: 'Messages' },
  { path: '/counselor/reviews', icon: Star, label: 'Reviews' },
  { path: '/counselor/profile', icon: User, label: 'Profile' },
  { path: '/counselor/settings', icon: Settings, label: 'Settings' },
];

const CounselorLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  useSEO(getSEOMetadata(location.pathname));
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Notifications - will be populated from API
  const [notifications] = useState<any[]>([]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'appointment': return '📅';
      case 'payment': return '💰';
      case 'review': return '⭐';
      case 'reminder': return '⏰';
      default: return '🔔';
    }
  };

  // Check if on onboarding page - render without the portal layout
  const isOnboardingPage = location.pathname === '/counselor/onboarding';
  
  if (isOnboardingPage) {
    return <CounselorOnboarding />;
  }

  // Gate access: require verification before accessing the portal
  const isCounselorVerified = user?.counselorVerified === true || user?.counselorApplicationStatus === 'approved';
  const applicationStatus = user?.counselorApplicationStatus;

  if (!isCounselorVerified) {
    // Application pending — show review message
    if (applicationStatus === 'pending') {
      return (
        <div className="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-900 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 max-w-md text-center">
            <div className="w-20 h-20 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <Clock className="w-10 h-10 text-yellow-600 dark:text-yellow-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Application Under Review</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Your counselor application is being reviewed by our team. This usually takes 2-3 business days. We'll notify you via email once it's approved.
            </p>
            <div className="flex gap-3 justify-center">
              <Link to="/" className="px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition-all">
                Return to Home
              </Link>
            </div>
          </div>
        </div>
      );
    }

    // Application rejected
    if (applicationStatus === 'rejected') {
      return (
        <div className="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-900 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 max-w-md text-center">
            <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <X className="w-10 h-10 text-red-600 dark:text-red-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Application Not Approved</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Unfortunately, your counselor application was not approved. Please review the requirements and try again, or contact support for details.
            </p>
            <div className="flex gap-3 justify-center">
              <Link to="/" className="px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition-all">
                Return to Home
              </Link>
              <Link to="/counselor/onboarding" className="px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-xl font-medium hover:from-teal-600 hover:to-cyan-700 transition-all">
                Apply Again
              </Link>
            </div>
          </div>
        </div>
      );
    }

    // No application submitted — redirect to onboarding
    return <Navigate to="/counselor/onboarding" replace />;
  }

  const getVerificationBadge = () => {
    if (isCounselorVerified) {
      return (
        <span className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30 px-2 py-0.5 rounded-full">
          <CheckCircle size={12} />
          Verified
        </span>
      );
    }
    
    return null;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex">
      {/* Sidebar - Desktop */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 flex flex-col bg-white dark:bg-gray-800 shadow-xl dark:shadow-gray-900/40 transition-all duration-300 ${
          sidebarOpen ? 'w-64' : 'w-20'
        } ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-4 border-b dark:border-gray-700 bg-gradient-to-r from-teal-500 to-cyan-600">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white dark:bg-gray-800/20 rounded-xl flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" />
            </div>
            {sidebarOpen && (
              <div>
                <h1 className="font-bold text-white">CareerPilot</h1>
                <p className="text-xs text-teal-100">Counselor Portal</p>
              </div>
            )}
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1 text-white hover:bg-white dark:bg-gray-800/10 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Info */}
        {sidebarOpen && (
          <div className="p-4 border-b dark:border-gray-700 bg-gradient-to-r from-teal-50 to-cyan-50">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-full flex items-center justify-center text-white font-semibold">
                {user?.firstName?.[0] || 'C'}{user?.lastName?.[0] || 'P'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-800 dark:text-gray-100 truncate">
                  {user?.firstName || 'Counselor'} {user?.lastName || 'User'}
                </p>
                {getVerificationBadge()}
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3">
          <ul className="space-y-1">
            {menuItems.map((item) => {
              const isActive = item.exact 
                ? location.pathname === item.path
                : location.pathname.startsWith(item.path) && item.path !== '/counselor';
              
              return (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center space-x-3 px-4 py-2.5 rounded-xl transition-all duration-200 ${
                      isActive || (item.exact && location.pathname === '/counselor')
                        ? 'bg-gradient-to-r from-teal-500 to-cyan-600 text-white shadow-md'
                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700'
                    }`}
                    title={!sidebarOpen ? item.label : undefined}
                  >
                    <item.icon className="w-5 h-5 flex-shrink-0" />
                    {sidebarOpen && <span className="font-medium">{item.label}</span>}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Sidebar Toggle & Logout */}
        <div className="p-3 border-t dark:border-gray-700">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden lg:flex items-center justify-center w-full px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-xl mb-2"
          >
            <Menu className="w-5 h-5" />
            {sidebarOpen && <span className="ml-2 font-medium">Collapse</span>}
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center space-x-3 w-full px-4 py-2.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 rounded-xl transition-colors"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-40 bg-white dark:bg-gray-800 border-b dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between px-4 h-16">
            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(true)}
           className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg"
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* Page Title */}
            <div className="hidden lg:block">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
                {menuItems.find(item => 
                  item.exact 
                    ? location.pathname === item.path 
                    : location.pathname.startsWith(item.path) && item.path !== '/counselor'
                )?.label || 'Dashboard'}
              </h2>
            </div>

            {/* Right side actions */}
            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setNotificationsOpen(!notificationsOpen)}
                  className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-xl transition-colors"
                >
                  <Bell className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:shadow-gray-900/30 border dark:border-gray-700 py-2 z-50">
                    <div className="px-4 py-2 border-b dark:border-gray-700">
                      <h3 className="font-semibold text-gray-800 dark:text-gray-100">Notifications</h3>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 cursor-pointer ${
                            !notification.read ? 'bg-teal-50 dark:bg-teal-900/30' : ''
                          }`}
                        >
                          <div className="flex items-start space-x-3">
                            <span className="text-xl">{getNotificationIcon(notification.type)}</span>
                            <div className="flex-1">
                              <p className="text-sm text-gray-800 dark:text-gray-100">{notification.message}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{notification.time}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="px-4 py-2 border-t dark:border-gray-700">
                      <button className="text-sm text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 dark:text-teal-300 font-medium">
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
                  className="flex items-center space-x-3 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-xl transition-colors"
                >
                  <div className="w-9 h-9 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                    {user?.firstName?.[0] || 'C'}{user?.lastName?.[0] || 'P'}
                  </div>
                  <div className="hidden md:block text-left">
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-100">
                      {user?.firstName || 'Counselor'} {user?.lastName || 'User'}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Counselor</p>
                  </div>
                  <ChevronDown className="w-4 h-4 text-gray-400 dark:text-gray-500 dark:text-gray-400 hidden md:block" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:shadow-gray-900/30 border dark:border-gray-700 py-2 z-50">
                    <NavLink
                      to="/counselor/profile"
                      className="flex items-center space-x-2 px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <User size={16} />
                      <span>Profile</span>
                    </NavLink>
                    <NavLink
                      to="/counselor/settings"
                      className="flex items-center space-x-2 px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <Settings size={16} />
                      <span>Settings</span>
                    </NavLink>
                    <hr className="my-2" />
                    <button
                      onClick={handleLogout}
                      className="flex items-center space-x-2 px-4 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 w-full"
                    >
                      <LogOut size={16} />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <Routes>
            <Route path="/" element={<CounselorDashboard />} />
            <Route path="/dashboard" element={<CounselorDashboard />} />
            <Route path="/clients" element={<CounselorClients />} />
            <Route path="/appointments" element={<CounselorAppointments />} />
            <Route path="/schedule" element={<CounselorSchedule />} />
            <Route path="/sessions" element={<CounselorSessions />} />
            <Route path="/earnings" element={<CounselorEarnings />} />
            <Route path="/analytics" element={<CounselorAnalytics />} />
            <Route path="/resources" element={<CounselorResources />} />
            <Route path="/messages" element={<CounselorMessages />} />
            <Route path="/reviews" element={<CounselorReviews />} />
            <Route path="/profile" element={<CounselorProfile />} />
            <Route path="/settings" element={<CounselorSettings />} />
            <Route path="/onboarding" element={<CounselorOnboarding />} />
          </Routes>
        </main>
      </div>

      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Click outside to close dropdowns */}
      {(dropdownOpen || notificationsOpen) && (
        <div
          className="fixed inset-0 z-30"
          onClick={() => {
            setDropdownOpen(false);
            setNotificationsOpen(false);
          }}
        />
      )}
    </div>
  );
};

export default CounselorLayout;
