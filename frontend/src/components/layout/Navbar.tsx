import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Menu, X, ChevronDown, User, LogIn, Bot, LogOut, Settings, Shield,
  GraduationCap, Users, Home, BookOpen, ClipboardCheck, MessageSquare, ArrowRight, Star, FileText, Briefcase,
  Building2, MapPin, Award, TrendingUp, Globe, Users2, Calendar,
  FileQuestion, Lightbulb, Target, Compass, Brain, BookMarked, Layers,
  Sun, Moon, Search, BarChart2, MessageSquarePlus
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { prefetchRoute } from '../../App';
const AISearchBar = lazy(() => import('../ai/AISearchBar'));
const NotificationDropdown = lazy(() => import('../rentmate/NotificationDropdown'));
const PWAInstallButton = lazy(() => import('../pwa/PWAInstallButton'));

const isAdminRole = (role: string) => {
  const adminRoles = ['super_admin', 'platform_admin', 'developer', 'support', 'content_manager', 'moderator'];
  return adminRoles.includes(role);
};

// Menu configuration with mega-menu structure
const menuConfig = {
  services: {
    label: 'Services',
    sections: [
      {
        title: 'THE CAREERPILOT PLATFORM',
        description: 'Comprehensive career guidance platform helping students navigate their future with AI-powered tools and expert mentorship.',
        link: '/about',
        linkText: 'View the platform >'
      },
      {
        title: 'FEATURED SERVICES',
        items: [
          { to: '/teachers', icon: Users, label: 'Find Teachers', description: 'Connect with verified tutors & coaching', badge: null },
          { to: '/home-tutors', icon: Home, label: 'Home Tuition', description: 'Find home tutors near you', badge: 'NEW' },
          { to: '/counselors', icon: MessageSquare, label: 'Career Counselors', description: 'Expert guidance for your career path', badge: null },
          { to: '/colleges', icon: GraduationCap, label: 'College Search', description: 'Discover your perfect institution', badge: null },
          { to: '/jobs', icon: Briefcase, label: 'Job Portal', description: 'Find internships & job opportunities', badge: 'NEW' },
          { to: '/papers', icon: FileText, label: 'Previous Papers', description: 'Access exam papers & study materials', badge: null },
          { to: '/accommodation', icon: Building2, label: 'PG & Hostels', description: 'Find verified accommodations', badge: 'HOT' },
        ]
      },
      {
        title: 'LEARNING TOOLS',
        items: [
          { to: '/study-planner', icon: Calendar, label: 'Study Planner', description: 'AI-powered study schedules', badge: null },
          { to: '/assessment', icon: ClipboardCheck, label: 'Career Assessment', description: 'Discover your strengths', badge: null },
          { to: '/ai-chat', icon: Bot, label: 'AI Career Guide', description: 'Get instant career advice', badge: 'AI' },
          { to: '/rentmate/discover', icon: Users2, label: 'RentMate — Discover', description: 'Browse roommate profiles', badge: 'NEW' },
          { to: '/rentmate/requests', icon: MessageSquare, label: 'RentMate — Connections', description: 'Manage connection requests', badge: null },
          { to: '/rentmate/chat', icon: Star, label: 'RentMate — Chat', description: 'Message your matches', badge: null },
        ]
      }
    ]
  },
  resources: {
    label: 'Resources',
    sections: [
      {
        title: 'CAREER GUIDANCE',
        items: [
          { to: '/careers', icon: Compass, label: 'Career Explorer', description: 'Browse 500+ career options', badge: null },
          { to: '/assessment', icon: Target, label: 'Aptitude Tests', description: 'Know your strengths', badge: null },
          { to: '/roadmaps', icon: TrendingUp, label: 'Career Roadmaps', description: 'Step-by-step career plans', badge: null },
        ]
      },
      {
        title: 'STUDY RESOURCES',
        items: [
          { to: '/papers', icon: FileQuestion, label: 'Question Papers', description: 'Previous year papers', badge: null },
          { to: '/study-planner', icon: BookMarked, label: 'Study Materials', description: 'Curated study content', badge: null },
          { to: '/teachers', icon: Lightbulb, label: 'Expert Tips', description: 'Learning strategies', badge: null },
        ]
      },
      {
        title: 'QUICK LINKS',
        items: [
          { to: '/about',    icon: Building2,          label: 'About Us',    description: 'Our mission & team',      badge: null },
          { to: '/contact',  icon: Globe,               label: 'Contact',     description: 'Get in touch',            badge: null },
          { to: '/feedback', icon: MessageSquarePlus,   label: 'Reviews',     description: 'Rate your experience',    badge: 'NEW' },
          { to: '/faq',      icon: FileQuestion,        label: 'FAQs',        description: 'Common questions',        badge: null },
        ]
      }
    ]
  },
  colleges: {
    label: 'Colleges',
    sections: [
      {
        title: 'EXPLORE COLLEGES',
        items: [
          { to: '/colleges?type=engineering', icon: Layers, label: 'Engineering', description: 'IITs, NITs, Private colleges', badge: null },
          { to: '/colleges?type=medical', icon: Award, label: 'Medical', description: 'AIIMS, Government & Private', badge: null },
          { to: '/colleges?type=management', icon: TrendingUp, label: 'Management', description: 'IIMs, Top B-Schools', badge: null },
          { to: '/colleges?type=arts', icon: BookOpen, label: 'Arts & Science', description: 'Central & State universities', badge: null },
        ]
      },
      {
        title: 'BY LOCATION',
        items: [
          { to: '/colleges?city=delhi', icon: MapPin, label: 'Delhi NCR', description: '200+ colleges', badge: null },
          { to: '/colleges?city=bangalore', icon: MapPin, label: 'Bangalore', description: '150+ colleges', badge: null },
          { to: '/colleges?city=mumbai', icon: MapPin, label: 'Mumbai', description: '180+ colleges', badge: null },
          { to: '/colleges?city=pune', icon: MapPin, label: 'Pune', description: '120+ colleges', badge: null },
        ]
      },
      {
        title: 'ADMISSION HELP',
        items: [
          { to: '/counselors', icon: MessageSquare, label: 'Admission Counseling', description: 'Expert guidance', badge: null },
          { to: '/assessment', icon: Brain, label: 'College Predictor', description: 'Know your chances', badge: null },
        ]
      }
    ]
  }
};

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false); // eslint-disable-line @typescript-eslint/no-unused-vars
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileSubmenu, setMobileSubmenu] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const menuTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const userMenuTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { toggleTheme, isDark } = useTheme();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setActiveMenu(null);
    setIsOpen(false);
    setMobileSubmenu(null);
    setIsSearchOpen(false);
  }, [location.pathname]);

  // Ctrl+K to toggle search overlay
  useEffect(() => {
    const handleSearchShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };
    document.addEventListener('keydown', handleSearchShortcut);
    return () => document.removeEventListener('keydown', handleSearchShortcut);
  }, []);

  const handleMenuEnter = (menu: string) => {
    if (menuTimeoutRef.current) clearTimeout(menuTimeoutRef.current);
    setActiveMenu(menu);
  };

  const handleMenuLeave = () => {
    menuTimeoutRef.current = setTimeout(() => setActiveMenu(null), 150);
  };

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');
  const closeMobileMenu = () => { setIsOpen(false); setMobileSubmenu(null); };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50">
        {/* Announcement Bar - Promoting PG & Roommate */}
        <div className="hidden lg:block bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-b dark:border-gray-700 border-slate-800">
          <div className="max-w-[1800px] mx-auto px-6 xl:px-10">
            <div className="flex items-center justify-center h-9 gap-4 text-xs">
              <div className="flex items-center gap-2 text-orange-400">
                <Home className="w-3.5 h-3.5 animate-pulse" />
                <span className="font-semibold">TRENDING:</span>
              </div>
              <span className="text-slate-300">Find verified PG & Hostels near your college</span>
              <Link to="/accommodation" className="text-orange-400 hover:text-orange-300 font-semibold transition-colors flex items-center gap-1">
                Find PG <ArrowRight className="w-3 h-3" />
              </Link>
              <span className="text-slate-600 dark:text-gray-300">|</span>
              <div className="flex items-center gap-2 text-cyan-400">
                <Users2 className="w-3.5 h-3.5 animate-pulse" />
              </div>
              <span className="text-slate-300">Looking for a roommate?</span>
              <Link to="/rentmate/discover" className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors flex items-center gap-1">
                Find Roommate <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>

        {/* Main Navbar */}
        <nav className="w-full bg-white dark:bg-gray-900 transition-colors duration-300">
          {/* Blue accent line at bottom */}
          <div className="relative">
            <div className="max-w-[1800px] mx-auto px-4 sm:px-6 xl:px-10">
              <div className="flex items-center justify-between h-[72px] gap-4">
                {/* Left: Logo + Navigation grouped together */}
                <div className="flex items-center min-w-0 flex-1">
                  {/* Logo */}
                  <Link to="/" className="flex items-center gap-2.5 group flex-shrink-0 mr-6 xl:mr-10">
                    <img
                      src="/cp-brand.png"
                      alt="CareerPilot"
                      className="w-11 h-11 rounded-xl shadow-lg dark:shadow-gray-900/30 shadow-purple-500/25 group-hover:shadow-purple-500/40 transition-all duration-300"
                    />
                    <span className="text-xl font-bold tracking-tight">
                      <span className="text-slate-900 dark:text-white">Career</span>
                      <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">Pilot</span>
                    </span>
                  </Link>

                  {/* Navigation - Desktop */}
                  <div className="hidden lg:flex items-center">
                {/* Services Dropdown */}
                <div className="relative" onMouseEnter={() => handleMenuEnter('services')} onMouseLeave={handleMenuLeave}>
                  <button className={`flex items-center gap-1 px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${activeMenu === 'services' ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-300 dark:text-slate-200 dark:hover:text-white'}`}>
                    Services
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${activeMenu === 'services' ? 'rotate-180' : ''}`} />
                  </button>
                </div>

                {/* Resources Dropdown */}
                <div className="relative" onMouseEnter={() => handleMenuEnter('resources')} onMouseLeave={handleMenuLeave}>
                  <button className={`flex items-center gap-1 px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${activeMenu === 'resources' ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-300 dark:text-slate-200 dark:hover:text-white'}`}>
                    Resources
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${activeMenu === 'resources' ? 'rotate-180' : ''}`} />
                  </button>
                </div>

                {/* Colleges Dropdown */}
                <div className="relative" onMouseEnter={() => handleMenuEnter('colleges')} onMouseLeave={handleMenuLeave}>
                  <button className={`flex items-center gap-1 px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${activeMenu === 'colleges' ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-300 dark:text-slate-200 dark:hover:text-white'}`}>
                    Colleges
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${activeMenu === 'colleges' ? 'rotate-180' : ''}`} />
                  </button>
                </div>

                {/* Direct Links */}
                <Link to="/teachers" className={`px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${isActive('/teachers') ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-300 dark:text-slate-200 dark:hover:text-white'}`}>
                  Teachers
                </Link>

                <Link to="/jobs" className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${isActive('/jobs') ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-300 dark:text-slate-200 dark:hover:text-white'}`}>
                  Jobs
                  <span className="px-1.5 py-0.5 text-[9px] font-bold bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-full">NEW</span>
                </Link>

                <Link to="/about" className={`px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${isActive('/about') ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-300 dark:text-slate-200 dark:hover:text-white'}`}>
                  About
                </Link>
                </div>
              </div>

              {/* AI Search Trigger - Desktop */}
              <button
                onClick={() => setIsSearchOpen(true)}
                className="hidden lg:flex items-center gap-2.5 px-4 py-2 bg-slate-50 dark:bg-slate-800/80 hover:bg-white dark:bg-gray-800 dark:hover:bg-slate-700 border dark:border-gray-700 border-slate-200 dark:border-slate-800/80 dark:border-slate-700 hover:border-indigo-300 dark:border-indigo-700 dark:hover:border-indigo-500/70 rounded-xl text-slate-400 dark:text-slate-500 hover:text-indigo-500 dark:hover:text-indigo-400 transition-all duration-300 group cursor-pointer flex-shrink-0 shadow-sm hover:shadow-md hover:shadow-indigo-500/10"
              >
                <img src="/cp-brand.png" alt="" className="w-5 h-5 rounded-md flex-shrink-0 group-hover:shadow-lg dark:shadow-gray-900/30 group-hover:shadow-indigo-500/30 transition-all duration-300" />
                <span className="text-sm text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:hover:text-slate-300 dark:text-slate-300 dark:group-hover:text-slate-200 transition-colors">AI Search</span>
                <kbd className="hidden xl:inline-flex px-1.5 py-0.5 text-[10px] font-medium bg-white dark:bg-slate-700 border dark:border-gray-700 border-slate-200 dark:border-slate-600 rounded-md text-slate-400 dark:text-slate-500 group-hover:border-indigo-200 dark:border-indigo-800 dark:group-hover:border-indigo-600 transition-colors ml-1">Ctrl+K</kbd>
              </button>

              {/* Right Side Actions */}
              <div className="hidden lg:flex items-center gap-2 flex-shrink-0">
                {/* Theme Toggle Button */}
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-700 transition-colors"
                  aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
                  title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
                >
                  {isDark ? (
                    <Sun className="w-5 h-5 text-yellow-500" />
                  ) : (
                    <Moon className="w-5 h-5 text-slate-600 dark:text-gray-300" />
                  )}
                </button>

                {/* Install App Button — Desktop */}
                <Suspense fallback={null}><PWAInstallButton /></Suspense>

                {/* Notifications Bell */}
                {isAuthenticated && (
                  <Suspense fallback={null}><NotificationDropdown /></Suspense>
                )}

                {/* Sign In - plain text like Snowflake */}
                {!isAuthenticated && (
                  <Link to="/login" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-300 dark:text-slate-200 dark:hover:text-white transition-colors whitespace-nowrap">
                    Sign in
                  </Link>
                )}

                {/* Contact - outlined button like Snowflake's "CONTACT SALES" with cyan border dark:border-gray-700 */}
                <Link to="/contact" className="px-4 py-2 text-xs font-semibold text-cyan-600 dark:text-cyan-400 border-2 border-cyan-500 dark:border-cyan-400 rounded-full hover:bg-cyan-50 dark:hover:bg-cyan-900/30 dark:bg-cyan-900/30 dark:hover:bg-cyan-900/30 transition-colors uppercase tracking-wide whitespace-nowrap">
                  Contact
                </Link>

                {/* AI Guide - filled purple button */}
                <Link to="/ai-chat" className="flex items-center gap-1.5 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-full font-semibold text-xs transition-colors uppercase tracking-wide whitespace-nowrap">
                  <Bot className="w-4 h-4" />
                  AI Guide
                </Link>

                {isAuthenticated && user && (
                  <div
                    className="relative"
                    onMouseEnter={() => {
                      if (userMenuTimeoutRef.current) clearTimeout(userMenuTimeoutRef.current);
                      setShowUserMenu(true);
                    }}
                    onMouseLeave={() => {
                      userMenuTimeoutRef.current = setTimeout(() => setShowUserMenu(false), 150);
                    }}
                  >
                    <button className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900/30 dark:bg-slate-900/30 dark:hover:bg-slate-800 transition-all duration-200">
                      <div className="relative">
                        <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                          {user.firstName ? user.firstName.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                        </div>
                        <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-gray-900 rounded-full"></span>
                      </div>
                      <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${showUserMenu ? 'rotate-180' : ''}`} />
                    </button>
                    
                    {/* pt-2 instead of mt-2 keeps the hover area continuous — no gap for mouse to leave */}
                    {showUserMenu && (
                      <div className="absolute right-0 top-full pt-2 w-64">
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl dark:shadow-gray-900/40 border dark:border-gray-700 border-slate-100 overflow-hidden">
                          <div className="px-4 py-3 bg-gradient-to-r from-indigo-500 to-purple-600">
                            <p className="font-semibold text-white">{user.firstName ? `${user.firstName} ${user.lastName || ''}` : 'User'}</p>
                            <p className="text-sm text-white/70 truncate">{user.email}</p>
                          </div>
                          <div className="p-2">
                            {isAdminRole(user.role) && (
                              <Link to="/admin" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-3 py-2.5 text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 rounded-lg transition-colors mb-1">
                                <Shield className="w-4 h-4" />
                                <span className="font-medium text-sm">Admin Dashboard</span>
                              </Link>
                            )}
                            {(user.role === 'teacher' || user.role === 'teacher_pending') && (
                              <Link to="/teacher" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-3 py-2.5 text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 rounded-lg transition-colors mb-1">
                                <GraduationCap className="w-4 h-4" />
                                <span className="font-medium text-sm">Teacher Portal</span>
                              </Link>
                            )}
                            {user.role === 'counselor' && (
                              <Link to="/counselor" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-3 py-2.5 text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 hover:bg-teal-100 dark:hover:bg-teal-900/40 rounded-lg transition-colors mb-1">
                                <Users className="w-4 h-4" />
                                <span className="font-medium text-sm">Counselor Portal</span>
                              </Link>
                            )}
                            {user.role === 'pg_owner' && (
                              <Link to="/pg-owner" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-3 py-2.5 text-orange-700 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/30 hover:bg-orange-100 dark:hover:bg-orange-900/40 rounded-lg transition-colors mb-1">
                                <Building2 className="w-4 h-4" />
                                <span className="font-medium text-sm">PG Owner Portal</span>
                              </Link>
                            )}
                            <Link to="/profile" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-3 py-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-gray-700 rounded-lg transition-colors">
                              <User className="w-4 h-4 text-slate-400" />
                              <span className="text-sm">My Profile</span>
                            </Link>
                            <Link to="/dashboard" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-3 py-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-gray-700 rounded-lg transition-colors">
                              <BarChart2 className="w-4 h-4 text-blue-400" />
                              <span className="text-sm">My Dashboard</span>
                            </Link>
                            <Link to="/rentmate/my-profile" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-3 py-2.5 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors">
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                              <span className="text-sm font-medium">My RentMate Profile</span>
                            </Link>
                            <Link to="/settings" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-3 py-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-gray-700 rounded-lg transition-colors">
                              <Settings className="w-4 h-4 text-slate-400" />
                              <span className="text-sm">Settings</span>
                            </Link>
                            {user.role === 'student' && (
                              <Link to="/home-tutors/register" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-3 py-2.5 text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 hover:bg-teal-100 dark:hover:bg-teal-900/40 rounded-lg transition-colors mt-1">
                                <BookOpen className="w-4 h-4" />
                                <span className="text-sm font-medium">Become a Tutor</span>
                              </Link>
                            )}
                          </div>
                          <div className="border-t dark:border-gray-700 border-slate-100 p-2">
                            <button onClick={() => { logout(); navigate('/'); setShowUserMenu(false); }} className="flex items-center gap-3 px-3 py-2.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg transition-colors w-full">
                              <LogOut className="w-4 h-4" />
                              <span className="text-sm font-medium">Sign Out</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                    
                  </div>
                )}

                {/* Start Free button - shown when not authenticated */}
                {!isAuthenticated && (
                  <Link to="/register" className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-full font-semibold text-xs transition-colors uppercase tracking-wide whitespace-nowrap">
                    Start Free
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>

              {/* Mobile Top-Right Actions */}
              <div className="flex items-center gap-2 lg:hidden">
                {/* Theme Toggle - Mobile */}
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-700 transition-colors"
                  aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
                >
                  {isDark ? (
                    <Sun className="w-5 h-5 text-yellow-500" />
                  ) : (
                    <Moon className="w-5 h-5 text-slate-600 dark:text-gray-300" />
                  )}
                </button>
                {/* Notification Bell - Mobile */}
                {isAuthenticated && (
                  <Suspense fallback={null}><NotificationDropdown /></Suspense>
                )}
                <Link to="/ai-chat" className="p-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-lg shadow-lg dark:shadow-gray-900/30">
                  <Bot className="w-5 h-5" />
                </Link>
                <button onClick={() => setIsOpen(!isOpen)} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-700 transition-colors" aria-label={isOpen ? 'Close menu' : 'Open menu'}>
                  {isOpen ? <X className="w-6 h-6 text-slate-700 dark:text-slate-200" /> : <Menu className="w-6 h-6 text-slate-700 dark:text-slate-200" />}
                </button>
              </div>

            </div>
          </div>
            {/* Blue accent line like Snowflake */}
            <div className="h-1 bg-gradient-to-r from-cyan-400 via-indigo-500 to-purple-600"></div>
          </div>
          {/* Mega Menu Dropdowns */}
          
            {activeMenu && (
              <div className="absolute left-0 right-0 bg-white dark:bg-gray-900 border-t dark:border-gray-700 border-slate-100 dark:border-gray-800 shadow-xl shadow-slate-900/10 dark:shadow-gray-900/50" onMouseEnter={() => handleMenuEnter(activeMenu)} onMouseLeave={handleMenuLeave}>
                <div className="max-w-[1800px] mx-auto px-6 xl:px-10 py-8">
                  <div className="grid grid-cols-12 gap-8">
                    {activeMenu === 'services' && menuConfig.services.sections[0] && (
                      <div className="col-span-3 border-r dark:border-gray-700 border-slate-100 dark:border-gray-700 pr-8">
                        <h3 className="text-xs font-semibold text-slate-400 dark:text-slate-500 tracking-wider mb-4">{menuConfig.services.sections[0].title}</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">{menuConfig.services.sections[0].description}</p>
                        <Link to={menuConfig.services.sections[0].link || '/'} className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 dark:text-indigo-300 dark:hover:text-indigo-300 transition-colors">{menuConfig.services.sections[0].linkText}</Link>
                        <div className="mt-6 p-4 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-xl border dark:border-gray-700 border-indigo-100 dark:border-indigo-800">
                          <div className="flex items-center gap-2 mb-2">
                            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">4.9 Rating</span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400">Trusted by 50,000+ students across India</p>
                        </div>
                      </div>
                    )}
                    {menuConfig[activeMenu as keyof typeof menuConfig]?.sections.slice(activeMenu === 'services' ? 1 : 0).map((section, idx) => (
                      <div key={idx} className={activeMenu === 'services' ? 'col-span-4' : 'col-span-4'}>
                        <h3 className="text-xs font-semibold text-slate-400 dark:text-slate-500 tracking-wider mb-4">{section.title}</h3>
                        <div className="space-y-1">
                          {section.items?.map((item, itemIdx) => (
                            <Link key={itemIdx} to={item.to} onMouseEnter={() => prefetchRoute(item.to)} className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900/30 dark:bg-slate-900/30 dark:hover:bg-gray-800 transition-colors group">
                              <div className="w-9 h-9 bg-slate-100 dark:bg-gray-800 group-hover:bg-indigo-100 dark:hover:bg-indigo-900/40 dark:bg-indigo-900/40 dark:group-hover:bg-indigo-900/50 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors">
                                <item.icon className="w-4 h-4 text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400 dark:group-hover:text-indigo-400 transition-colors" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400 dark:group-hover:text-indigo-400 transition-colors">{item.label}</span>
                                  {item.badge && (
                                    <span className={`px-1.5 py-0.5 text-[9px] font-bold rounded-full ${item.badge === 'NEW' ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-400' : item.badge === 'HOT' ? 'bg-orange-100 dark:bg-orange-900/50 text-orange-700 dark:text-orange-400' : item.badge === 'AI' ? 'bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-400' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>{item.badge}</span>
                                  )}
                                </div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.description}</p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-8 pt-6 border-t dark:border-gray-700 border-slate-100 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-slate-500 dark:text-slate-400">Need personalized help?</span>
                        <Link to="/ai-chat" className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-lg text-sm font-medium hover:shadow-lg dark:shadow-gray-900/30 transition-all">
                          <Bot className="w-4 h-4" />Chat with AI Guide
                        </Link>
                      </div>
                      <Link to="/contact" className="text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-300 dark:text-slate-200 dark:hover:text-white transition-colors">Contact Support →</Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          

          {/* Mobile Menu */}
          
            {isOpen && (
              <div className="lg:hidden border-t dark:border-gray-700 border-slate-100 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
                <div className="max-h-[80vh] overflow-y-auto">
                  <div className="p-4 space-y-2">
                    {/* Services Section */}
                    <div className="border dark:border-gray-700 border-slate-100 dark:border-gray-700 rounded-xl overflow-hidden">
                      <button onClick={() => setMobileSubmenu(mobileSubmenu === 'services' ? null : 'services')} className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-gray-800 hover:bg-slate-100 dark:hover:bg-slate-900/40 dark:bg-slate-900/40 dark:hover:bg-gray-700 transition-colors">
                        <span className="font-medium text-slate-800 dark:text-slate-200">Services</span>
                        <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${mobileSubmenu === 'services' ? 'rotate-180' : ''}`} />
                      </button>
                      
                        {mobileSubmenu === 'services' && (
                          <div className="overflow-hidden">
                            <div className="p-3 grid grid-cols-2 gap-2">
                              {menuConfig.services.sections.slice(1).flatMap(s => s.items || []).map((item, idx) => (
                                <Link key={idx} to={item.to} onClick={closeMobileMenu} className={`flex items-center gap-2 px-3 py-2.5 rounded-lg transition-colors ${isActive(item.to) ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400' : 'bg-white dark:bg-gray-800 hover:bg-slate-50 dark:hover:bg-slate-900/30 dark:bg-slate-900/30 dark:hover:bg-gray-700 text-slate-700 dark:text-slate-200'}`}>
                                  <item.icon className="w-4 h-4 text-slate-400" />
                                  <span className="text-sm font-medium">{item.label}</span>
                                  {item.badge && <span className={`px-1 py-0.5 text-[8px] font-bold rounded ${item.badge === 'NEW' ? 'bg-emerald-500 text-white' : item.badge === 'HOT' ? 'bg-orange-500 text-white' : 'bg-purple-500 text-white'}`}>{item.badge}</span>}
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}
                      
                    </div>

                    {/* Resources Section */}
                    <div className="border dark:border-gray-700 border-slate-100 dark:border-gray-700 rounded-xl overflow-hidden">
                      <button onClick={() => setMobileSubmenu(mobileSubmenu === 'resources' ? null : 'resources')} className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-gray-800 hover:bg-slate-100 dark:hover:bg-slate-900/40 dark:bg-slate-900/40 dark:hover:bg-gray-700 transition-colors">
                        <span className="font-medium text-slate-800 dark:text-slate-200">Resources</span>
                        <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${mobileSubmenu === 'resources' ? 'rotate-180' : ''}`} />
                      </button>
                      
                        {mobileSubmenu === 'resources' && (
                          <div className="overflow-hidden">
                            <div className="p-3 grid grid-cols-2 gap-2">
                              {menuConfig.resources.sections.flatMap(s => s.items).map((item, idx) => (
                                <Link key={idx} to={item.to} onClick={closeMobileMenu} className={`flex items-center gap-2 px-3 py-2.5 rounded-lg transition-colors ${isActive(item.to) ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400' : 'bg-white dark:bg-gray-800 hover:bg-slate-50 dark:hover:bg-slate-900/30 dark:bg-slate-900/30 dark:hover:bg-gray-700 text-slate-700 dark:text-slate-200'}`}>
                                  <item.icon className="w-4 h-4 text-slate-400" />
                                  <span className="text-sm font-medium">{item.label}</span>
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}
                      
                    </div>

                    {/* Colleges Section */}
                    <div className="border dark:border-gray-700 border-slate-100 dark:border-gray-700 rounded-xl overflow-hidden">
                      <button onClick={() => setMobileSubmenu(mobileSubmenu === 'colleges' ? null : 'colleges')} className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-gray-800 hover:bg-slate-100 dark:hover:bg-slate-900/40 dark:bg-slate-900/40 dark:hover:bg-gray-700 transition-colors">
                        <span className="font-medium text-slate-800 dark:text-slate-200">Colleges</span>
                        <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${mobileSubmenu === 'colleges' ? 'rotate-180' : ''}`} />
                      </button>
                      
                        {mobileSubmenu === 'colleges' && (
                          <div className="overflow-hidden">
                            <div className="p-3 grid grid-cols-2 gap-2">
                              {menuConfig.colleges.sections.flatMap(s => s.items).map((item, idx) => (
                                <Link key={idx} to={item.to} onClick={closeMobileMenu} className={`flex items-center gap-2 px-3 py-2.5 rounded-lg transition-colors ${isActive(item.to) ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400' : 'bg-white dark:bg-gray-800 hover:bg-slate-50 dark:hover:bg-slate-900/30 dark:bg-slate-900/30 dark:hover:bg-gray-700 text-slate-700 dark:text-slate-200'}`}>
                                  <item.icon className="w-4 h-4 text-slate-400" />
                                  <span className="text-sm font-medium">{item.label}</span>
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}
                      
                    </div>

                    {/* Quick Links */}
                    <div className="grid grid-cols-3 gap-2 pt-2">
                      <Link to="/teachers" onClick={closeMobileMenu} className={`flex flex-col items-center gap-1.5 p-3 rounded-xl transition-colors ${isActive('/teachers') ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400' : 'bg-slate-50 dark:bg-gray-800 text-slate-700 dark:text-slate-200'}`}>
                        <Users className="w-5 h-5" /><span className="text-xs font-medium">Teachers</span>
                      </Link>
                      <Link to="/jobs" onClick={closeMobileMenu} className={`flex flex-col items-center gap-1.5 p-3 rounded-xl transition-colors relative ${isActive('/jobs') ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400' : 'bg-slate-50 dark:bg-gray-800 text-slate-700 dark:text-slate-200'}`}>
                        <Briefcase className="w-5 h-5" /><span className="text-xs font-medium">Jobs</span><span className="absolute top-1 right-1 w-2 h-2 bg-emerald-500 rounded-full"></span>
                      </Link>
                      <Link to="/about" onClick={closeMobileMenu} className={`flex flex-col items-center gap-1.5 p-3 rounded-xl transition-colors ${isActive('/about') ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400' : 'bg-slate-50 dark:bg-gray-800 text-slate-700 dark:text-slate-200'}`}>
                        <Building2 className="w-5 h-5" /><span className="text-xs font-medium">About</span>
                      </Link>
                    </div>

                    {/* Featured: PG & Roommate - Highlighted */}
                    <div className="pt-4 border-t dark:border-gray-700 border-slate-100 dark:border-gray-700 mt-3">
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 px-1">🔥 Popular Features</p>
                      <div className="grid grid-cols-2 gap-3">
                        <Link 
                          to="/accommodation" 
                          onClick={closeMobileMenu} 
                          className="relative flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-medium text-sm shadow-lg dark:shadow-gray-900/30 shadow-orange-500/25 hover:shadow-orange-500/40 transition-all"
                        >
                          <Home className="w-5 h-5" />
                          <span>Find PG</span>
                          <span className="absolute -top-1 -right-1 px-1.5 py-0.5 bg-yellow-400 text-yellow-900 dark:text-yellow-200 text-[10px] font-bold rounded-full animate-pulse">HOT</span>
                        </Link>
                        <Link 
                          to="/rentmate/discover" 
                          onClick={closeMobileMenu} 
                          className="relative flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-medium text-sm shadow-lg dark:shadow-gray-900/30 shadow-blue-500/25 hover:shadow-blue-500/40 transition-all"
                        >
                          <Users2 className="w-5 h-5" />
                          <span>RentMate</span>
                          <span className="absolute -top-1 -right-1 px-1.5 py-0.5 bg-green-400 text-green-900 dark:text-green-200 text-[10px] font-bold rounded-full">NEW</span>
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* Mobile User Section */}
                  <div className="p-4 border-t dark:border-gray-700 border-slate-100 dark:border-gray-700 bg-slate-50 dark:bg-gray-800">
                    {isAuthenticated && user ? (
                      <>
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold shadow-md">{user.firstName ? user.firstName.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}</div>
                          <div className="flex-1 min-w-0"><p className="font-semibold text-slate-800 dark:text-slate-200">{user.firstName ? `${user.firstName} ${user.lastName || ''}` : 'User'}</p><p className="text-sm text-slate-500 dark:text-slate-400 truncate">{user.email}</p></div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {isAdminRole(user.role) && <Link to="/admin" onClick={closeMobileMenu} className="col-span-2 flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-medium text-sm"><Shield className="w-4 h-4" />Admin Dashboard</Link>}
                          {(user.role === 'teacher' || user.role === 'teacher_pending') && <Link to="/teacher" onClick={closeMobileMenu} className="col-span-2 flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-500 text-white rounded-xl font-medium text-sm"><GraduationCap className="w-4 h-4" />Teacher Portal</Link>}
                          {user.role === 'counselor' && <Link to="/counselor" onClick={closeMobileMenu} className="col-span-2 flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-xl font-medium text-sm"><Users className="w-4 h-4" />Counselor Portal</Link>}
                          {user.role === 'pg_owner' && <Link to="/pg-owner" onClick={closeMobileMenu} className="col-span-2 flex items-center justify-center gap-2 px-4 py-2.5 bg-orange-500 text-white rounded-xl font-medium text-sm"><Building2 className="w-4 h-4" />PG Owner Portal</Link>}
                          <Link to="/profile" onClick={closeMobileMenu} className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-700 border dark:border-gray-700 border-slate-200 dark:border-gray-600 rounded-xl text-slate-700 dark:text-slate-200 font-medium text-sm"><User className="w-4 h-4" />Profile</Link>
                          <Link to="/dashboard" onClick={closeMobileMenu} className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-xl font-medium text-sm border dark:border-gray-700 border-blue-200 dark:border-blue-700"><BarChart2 className="w-4 h-4" />Dashboard</Link>
                          <button onClick={() => { logout(); navigate('/'); closeMobileMenu(); }} className="flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-xl font-medium text-sm"><LogOut className="w-4 h-4" />Sign Out</button>
                          {user.role === 'student' && <Link to="/home-tutors/register" onClick={closeMobileMenu} className="col-span-2 flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-xl font-medium text-sm"><BookOpen className="w-4 h-4" />Become a Tutor</Link>}
                        </div>
                      </>
                    ) : (
                      <div className="grid grid-cols-2 gap-3">
                        <Link to="/login" onClick={closeMobileMenu} className="flex items-center justify-center gap-2 px-4 py-3 bg-white dark:bg-gray-700 border dark:border-gray-700 border-slate-200 dark:border-gray-600 rounded-xl text-slate-700 dark:text-slate-200 font-medium text-sm"><LogIn className="w-4 h-4" />Sign In</Link>
                        <Link to="/register" onClick={closeMobileMenu} className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-900 dark:bg-indigo-600 text-white rounded-xl font-medium text-sm">Start Free<ArrowRight className="w-4 h-4" /></Link>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          
        </nav>
      </header>
      {/* Spacer: h-[76px] (72px navbar + 4px accent) for mobile, lg: h-[76px] + h-9 announcement bar = 112px */}
      <div className="h-[76px] lg:h-[112px]" />

      {/* AI Search Overlay - Command Palette Style */}
      
        {isSearchOpen && (
          <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setIsSearchOpen(false)}
          >
            <div className="max-w-2xl mx-auto mt-[12vh] px-4"
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
            >
              <Suspense fallback={<div className="p-8 text-center text-white">Loading search...</div>}>
              <AISearchBar
                modal
                autoFocus
                onClose={() => setIsSearchOpen(false)}
                placeholder="Search careers, colleges, teachers, jobs..."
              />
              </Suspense>
            </div>
          </div>
        )}
      
    </>
  );
};

export default Navbar;
