import React, { useState, useEffect } from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserCog,
  BarChart3,
  Shield,
  Activity,
  FileText,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  ChevronDown,
  GraduationCap,
  UserCheck,
  Headphones,
  Calendar,
  IndianRupee,
  Download,
  Lock,
  FileQuestion,
  Home,
  Bot,
  BookOpen,
  Brain,
  Building2,
  Briefcase,
  NotebookPen
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

// Admin Pages
import DashboardOverview from './DashboardOverview';
import UserManagement from './UserManagement';
import EmployeeManagement from './EmployeeManagement';
import Analytics from './Analytics';
import AuditLogs from './AuditLogs';
import SystemHealth from './SystemHealth';
import AdminSettings from './AdminSettings';
import ContentManagement from './ContentManagement';
import TeacherApproval from './TeacherApproval';
import CounselorApproval from './CounselorApproval';
import PGOwnerApproval from './PGOwnerApproval';
import SupportTickets from './SupportTickets';
import BookingManagement from './BookingManagement';
import FinancialManagement from './FinancialManagement';
import ReportsExport from './ReportsExport';
import RolePermissionManager from './RolePermissionManager';
import PapersManagement from './PapersManagement';
import AdminPaperFormPage from './AdminPaperFormPage';
import AdminQuestionsPage from './AdminQuestionsPage';
import AccommodationManagement from './AccommodationManagement';
import ChatbotManagement from './ChatbotManagement';
import StudyPlannerManagement from './StudyPlannerManagement';
import InternshipJobManagement from './InternshipJobManagement';
import CollegeManagement from './CollegeManagement';
import CoachingManagement from './CoachingManagement';
import HomeTutorApproval from './HomeTutorApproval';
import { getSEOMetadata, useSEO } from '../../seo';
import NotesManagement from './NotesManagement';
import NotesSettings from './NotesSettings';
import NotesAnalytics from './NotesAnalytics';

// Admin roles that can access the dashboard
const ADMIN_ROLES = ['super_admin', 'platform_admin', 'developer', 'support', 'content_manager', 'moderator', 'admin'];

// Role-based menu items
const getMenuItems = (role: string) => {
  const allItems = [
    { path: '/admin', icon: LayoutDashboard, label: 'Dashboard', roles: ADMIN_ROLES },
    { path: '/admin/users', icon: Users, label: 'Users', roles: ['super_admin', 'platform_admin', 'support', 'moderator', 'admin'] },
    { path: '/admin/employees', icon: UserCog, label: 'Employees', roles: ['super_admin', 'platform_admin'] },
    { path: '/admin/content', icon: GraduationCap, label: 'Content', roles: ['super_admin', 'platform_admin', 'content_manager'] },
    { path: '/admin/papers',          icon: FileQuestion,  label: 'Papers',             roles: ['super_admin', 'platform_admin', 'content_manager'] },
    { path: '/admin/notes-mgmt',      icon: NotebookPen,   label: 'Handwritten Notes',  roles: ['super_admin', 'platform_admin', 'content_manager'] },
    { path: '/admin/notes-settings',  icon: IndianRupee,   label: 'Notes Pricing',      roles: ['super_admin', 'platform_admin'] },
    { path: '/admin/notes-analytics', icon: BarChart3,     label: 'Notes Analytics',    roles: ['super_admin', 'platform_admin', 'content_manager'] },
    { path: '/admin/jobs', icon: Briefcase, label: 'Jobs & Internships', roles: ['super_admin', 'platform_admin', 'content_manager'] },
    { path: '/admin/colleges', icon: GraduationCap, label: 'Colleges', roles: ['super_admin', 'platform_admin', 'content_manager'] },
    { path: '/admin/coaching', icon: Brain, label: 'Coaching', roles: ['super_admin', 'platform_admin', 'content_manager'] },
    { path: '/admin/accommodation', icon: Home, label: 'Accommodation', roles: ['super_admin', 'platform_admin', 'support'] },
    { path: '/admin/chatbot', icon: Bot, label: 'AI Chatbot', roles: ['super_admin', 'platform_admin', 'developer'] },
    { path: '/admin/study-planner', icon: BookOpen, label: 'Study Planner', roles: ['super_admin', 'platform_admin', 'content_manager'] },
    { path: '/admin/teachers', icon: UserCheck, label: 'Teacher Approval', roles: ['super_admin', 'platform_admin', 'content_manager', 'moderator'] },
    { path: '/admin/counselors', icon: Brain, label: 'Counselor Approval', roles: ['super_admin', 'platform_admin', 'content_manager', 'moderator'] },
    { path: '/admin/pg-owners', icon: Building2, label: 'PG Owner Approval', roles: ['super_admin', 'platform_admin', 'content_manager', 'moderator'] },
    { path: '/admin/home-tutors', icon: Home, label: 'Home Tutor Approval', roles: ['super_admin', 'platform_admin', 'content_manager', 'moderator'] },
    { path: '/admin/support', icon: Headphones, label: 'Support Tickets', roles: ['super_admin', 'platform_admin', 'support'] },
    { path: '/admin/bookings', icon: Calendar, label: 'Bookings', roles: ['super_admin', 'platform_admin', 'support'] },
    { path: '/admin/financials', icon: IndianRupee, label: 'Financials', roles: ['super_admin', 'platform_admin'] },
    { path: '/admin/analytics', icon: BarChart3, label: 'Analytics', roles: ['super_admin', 'platform_admin', 'developer', 'content_manager'] },
    { path: '/admin/reports', icon: Download, label: 'Reports', roles: ['super_admin', 'platform_admin', 'developer'] },
    { path: '/admin/audit-logs', icon: FileText, label: 'Audit Logs', roles: ['super_admin', 'platform_admin'] },
    { path: '/admin/roles', icon: Lock, label: 'Roles & Permissions', roles: ['super_admin'] },
    { path: '/admin/system', icon: Activity, label: 'System Health', roles: ['super_admin', 'platform_admin', 'developer'] },
    { path: '/admin/settings', icon: Settings, label: 'Settings', roles: ['super_admin'] },
  ];

  return allItems.filter(item => item.roles.includes(role));
};

const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  useSEO(getSEOMetadata('/admin'));
  const { user, logout, isAuthenticated } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Check if user is admin
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    if (!user || !ADMIN_ROLES.includes(user.role)) {
      navigate('/');
      return;
    }
  }, [isAuthenticated, user, navigate]);

  if (!user || !ADMIN_ROLES.includes(user.role)) {
    return null;
  }

  const menuItems = getMenuItems(user.role);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleBadgeColor = (role: string) => {
    const colors: Record<string, string> = {
      super_admin: 'bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-300',
      platform_admin: 'bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-300',
      developer: 'bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300',
      support: 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300',
      content_manager: 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-300',
      moderator: 'bg-orange-100 dark:bg-orange-900/40 text-orange-800 dark:text-orange-300',
      admin: 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-800 dark:text-indigo-300'
    };
    return colors[role] || 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100';
  };

  const formatRole = (role: string) => {
    return role.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-800">
      {/* Mobile Menu Button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-md"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 bg-gray-900 text-white transition-all duration-300 
          ${sidebarOpen ? 'w-64' : 'w-20'} 
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-4 border-b dark:border-gray-700 border-gray-800">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-primary-500" />
            {sidebarOpen && (
              <span className="font-bold text-lg">Admin Panel</span>
            )}
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden lg:block p-1 hover:bg-gray-800 rounded"
            title="Toggle sidebar"
            aria-label="Toggle sidebar"
          >
            <Menu size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/admin'}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`
              }
            >
              <item.icon size={20} />
              {sidebarOpen && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User Section */}
        <div className="p-4 border-t dark:border-gray-700 border-gray-800">
          <div className={`flex items-center gap-3 ${sidebarOpen ? '' : 'justify-center'}`}>
            <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center">
              <span className="font-medium">{user.email.charAt(0).toUpperCase()}</span>
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user.email}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full ${getRoleBadgeColor(user.role)}`}>
                  {formatRole(user.role)}
                </span>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-20'}`}>
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white dark:bg-gray-800 border-b dark:border-gray-700 border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between h-16 px-4 lg:px-8">
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-semibold text-gray-800 dark:text-gray-100">CareerPilot Admin</h1>
            </div>

            <div className="flex items-center gap-4">
              {/* Notifications */}
              <button 
                className="relative p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-full"
                title="Notifications"
                aria-label="Notifications"
              >
                <Bell size={20} />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>

              {/* User Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap- dark:hover:bg-gray-7002 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg"
                >
                  <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white">
                    {user.email.charAt(0).toUpperCase()}
                  </div>
                  <ChevronDown size={16} className="text-gray-500 dark:text-gray-400" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg dark:shadow-gray-900/30 border dark:border-gray-700 border-gray-200 dark:border-gray-700 py-1">
                    <div className="px-4 py-2 border-b dark:border-gray-700 border-gray-100">
                      <p className="text-sm font-medium text-gray-800 dark:text-gray-100">{user.email}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{formatRole(user.role)}</p>
                    </div>
                    <button
                      onClick={() => navigate('/')}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
                    >
                      Back to Platform
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full px-4 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 flex items-center gap-2"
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
        <main className="p-4 lg:p-8">
          <Routes>
            <Route index element={<DashboardOverview />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="employees" element={<EmployeeManagement />} />
            <Route path="content" element={<ContentManagement />} />
            <Route path="papers" element={<PapersManagement />} />
            <Route path="papers/new" element={<AdminPaperFormPage />} />
            <Route path="papers/:id/edit" element={<AdminPaperFormPage />} />
            <Route path="papers/:paperId/questions" element={<AdminQuestionsPage />} />
            {/* Handwritten Notes admin screens */}
            <Route path="notes-mgmt"      element={<NotesManagement />} />
            <Route path="notes-settings"  element={<NotesSettings />} />
            <Route path="notes-analytics" element={<NotesAnalytics />} />
            <Route path="jobs" element={<InternshipJobManagement />} />
            <Route path="colleges" element={<CollegeManagement />} />
            <Route path="coaching" element={<CoachingManagement />} />
            <Route path="accommodation" element={<AccommodationManagement />} />
            <Route path="chatbot" element={<ChatbotManagement />} />
            <Route path="study-planner" element={<StudyPlannerManagement />} />
            <Route path="teachers" element={<TeacherApproval />} />
            <Route path="counselors" element={<CounselorApproval />} />
            <Route path="pg-owners" element={<PGOwnerApproval />} />
            <Route path="home-tutors" element={<HomeTutorApproval />} />
            <Route path="support" element={<SupportTickets />} />
            <Route path="bookings" element={<BookingManagement />} />
            <Route path="financials" element={<FinancialManagement />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="reports" element={<ReportsExport />} />
            <Route path="audit-logs" element={<AuditLogs />} />
            <Route path="roles" element={<RolePermissionManager />} />
            <Route path="system" element={<SystemHealth />} />
            <Route path="settings" element={<AdminSettings />} />
          </Routes>
        </main>
      </div>

      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};

export default AdminLayout;
