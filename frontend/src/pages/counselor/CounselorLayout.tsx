import React, { useState, useEffect } from 'react';
import { Routes, Route, NavLink, useNavigate, useLocation } from 'react-router-dom';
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
  Shield,
  ChevronDown,
  CheckCircle,
  AlertCircle,
  ArrowRight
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

// Counselor roles that can access the portal
const COUNSELOR_ROLES = ['counselor', 'counselor_pending', 'counselor_verified', 'career_counselor', 'college_counselor', 'mental_health_counselor'];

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
  const { user, logout, isAuthenticated } = useAuth();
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

  // Check if counselor is verified
  const isCounselorVerified = user?.counselorVerified || user?.counselorApplicationStatus === 'approved';
  const isPendingVerification = user?.counselorApplicationStatus === 'pending' || user?.status === 'pending_verification';
  const hasNotApplied = !isCounselorVerified && !isPendingVerification;

  const getVerificationBadge = () => {
    if (isCounselorVerified) {
      return (
        <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
          <CheckCircle size={12} />
          Verified
        </span>
      );
    }
    
    if (isPendingVerification) {
      return (
        <span className="flex items-center gap-1 text-xs text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded-full">
          <AlertCircle size={12} />
          Pending Verification
        </span>
      );
    }
    
    return (
      <span className="flex items-center gap-1 text-xs text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
        <AlertCircle size={12} />
        Not Verified
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar - Desktop */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 flex flex-col bg-white dark:bg-gray-800 shadow-xl dark:shadow-gray-900/40 transition-all duration-300 ${
          sidebarOpen ? 'w-64' : 'w-20'
        } ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-4 border-b bg-gradient-to-r from-teal-500 to-cyan-600">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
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
            className="lg:hidden p-1 text-white hover:bg-white/10 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Info */}
        {sidebarOpen && (
          <div className="p-4 border-b bg-gradient-to-r from-teal-50 to-cyan-50">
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
                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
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

        {/* Apply for Verification - Show if not verified and not pending */}
        {hasNotApplied && sidebarOpen && (
          <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700">
            <NavLink
              to="/counselor/onboarding"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-teal-400 to-cyan-500 text-white rounded-lg font-medium hover:from-teal-500 hover:to-cyan-600 transition-all shadow-lg dark:shadow-gray-900/30"
            >
              <ClipboardList size={18} />
              Apply for Verification
            </NavLink>
          </div>
        )}

        {/* Pending verification banner */}
        {isPendingVerification && !isCounselorVerified && sidebarOpen && (
          <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <div className="flex items-center gap-2 text-yellow-700 mb-1">
                <AlertCircle size={16} />
                <span className="font-medium text-sm">Verification Pending</span>
              </div>
              <p className="text-xs text-yellow-600">
                Your application is under review. We'll notify you once verified.
              </p>
              <button
                onClick={() => navigate('/counselor/onboarding')}
                className="mt-2 text-xs text-yellow-700 hover:text-yellow-800 flex items-center gap-1"
              >
                View Application <ArrowRight size={12} />
              </button>
            </div>
          </div>
        )}

        {/* Sidebar Toggle & Logout */}
        <div className="p-3 border-t">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden lg:flex items-center justify-center w-full px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 rounded-xl mb-2"
          >
            <Menu className="w-5 h-5" />
            {sidebarOpen && <span className="ml-2 font-medium">Collapse</span>}
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center space-x-3 w-full px-4 py-2.5 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-40 bg-white dark:bg-gray-800 border-b shadow-sm">
          <div className="flex items-center justify-between px-4 h-16">
            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(true)}
           className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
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
                  className="relative p-2 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  <Bell className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:shadow-gray-900/30 border py-2 z-50">
                    <div className="px-4 py-2 border-b">
                      <h3 className="font-semibold text-gray-800 dark:text-gray-100">Notifications</h3>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer ${
                            !notification.read ? 'bg-teal-50' : ''
                          }`}
                        >
                          <div className="flex items-start space-x-3">
                            <span className="text-xl">{getNotificationIcon(notification.type)}</span>
                            <div className="flex-1">
                              <p className="text-sm text-gray-800 dark:text-gray-100">{notification.message}</p>
                              <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="px-4 py-2 border-t">
                      <button className="text-sm text-teal-600 hover:text-teal-700 font-medium">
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
                  className="flex items-center space-x-3 p-2 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  <div className="w-9 h-9 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                    {user?.firstName?.[0] || 'C'}{user?.lastName?.[0] || 'P'}
                  </div>
                  <div className="hidden md:block text-left">
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-100">
                      {user?.firstName || 'Counselor'} {user?.lastName || 'User'}
                    </p>
                    <p className="text-xs text-gray-500">Counselor</p>
                  </div>
                  <ChevronDown className="w-4 h-4 text-gray-400 dark:text-gray-500 hidden md:block" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:shadow-gray-900/30 border py-2 z-50">
                    <NavLink
                      to="/counselor/profile"
                      className="flex items-center space-x-2 px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-50"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <User size={16} />
                      <span>Profile</span>
                    </NavLink>
                    <NavLink
                      to="/counselor/settings"
                      className="flex items-center space-x-2 px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-50"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <Settings size={16} />
                      <span>Settings</span>
                    </NavLink>
                    <hr className="my-2" />
                    <button
                      onClick={handleLogout}
                      className="flex items-center space-x-2 px-4 py-2 text-red-600 hover:bg-red-50 w-full"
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
