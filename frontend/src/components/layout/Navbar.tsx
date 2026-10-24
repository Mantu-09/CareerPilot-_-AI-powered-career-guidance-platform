import { getPublishedGuides } from '../../content/guides';
import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu, X, ChevronDown, User, LogIn, Bot, LogOut, Settings, Shield,
  GraduationCap, Users, Home, BookOpen, ClipboardCheck, MessageSquare,
  ArrowRight, Star, FileText, Briefcase, Building2, MapPin, Award,
  TrendingUp, Globe, Users2, Calendar, FileQuestion, Lightbulb, Target,
  Compass, Brain, BookMarked, Layers, Sun, Moon, BarChart2, MessageSquarePlus,
  Search,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { prefetchRoute } from '../../App';

const AISearchBar = lazy(() => import('../ai/AISearchBar'));
const NotificationDropdown = lazy(() => import('../rentmate/NotificationDropdown'));
const PWAInstallButton = lazy(() => import('../pwa/PWAInstallButton'));

const isAdminRole = (role: string) =>
  ['super_admin', 'platform_admin', 'developer', 'support', 'content_manager', 'moderator'].includes(role);

// ─── Menu config ────────────────────────────────────────────────────────────

const menuConfig = {
  services: {
    label: 'Services',
    sections: [
      {
        title: 'THE CAREERPILOT PLATFORM',
        description: 'Comprehensive career guidance platform helping students navigate their future with AI-powered tools and expert mentorship.',
        link: '/about',
        linkText: 'View the platform →',
      },
      {
        title: 'FEATURED SERVICES',
        items: [
          { to: '/teachers',       icon: Users,        label: 'Find Teachers',      description: 'Connect with verified tutors & coaching', badge: null },
          { to: '/home-tutors',    icon: Home,         label: 'Home Tuition',       description: 'Find home tutors near you',               badge: 'NEW' },
          { to: '/counselors',     icon: MessageSquare,label: 'Career Counselors',  description: 'Expert guidance for your career path',    badge: null },
          { to: '/colleges',       icon: GraduationCap,label: 'College Search',     description: 'Discover your perfect institution',       badge: null },
          { to: '/jobs',           icon: Briefcase,    label: 'Job Portal',         description: 'Find internships & job opportunities',    badge: 'NEW' },
          { to: '/papers',         icon: FileText,     label: 'Previous Papers',    description: 'Access exam papers & study materials',    badge: null },
          { to: '/accommodation',  icon: Building2,    label: 'PG & Hostels',       description: 'Find verified accommodations',            badge: 'HOT' },
        ],
      },
      {
        title: 'LEARNING TOOLS',
        items: [
          { to: '/study-planner',      icon: Calendar,     label: 'Study Planner',        description: 'AI-powered study schedules',        badge: null },
          { to: '/assessment',         icon: ClipboardCheck,label:'Career Assessment',    description: 'Discover your strengths',           badge: null },
          { to: '/ai-chat',            icon: Bot,          label: 'AI Career Guide',      description: 'Get instant career advice',         badge: 'AI' },
          { to: '/rentmate/discover',  icon: Users2,       label: 'RentMate — Discover',  description: 'Browse roommate profiles',          badge: 'NEW' },
          { to: '/rentmate/requests',  icon: MessageSquare,label: 'RentMate — Connections',description:'Manage connection requests',        badge: null },
          { to: '/rentmate/chat',      icon: Star,         label: 'RentMate — Chat',      description: 'Message your matches',             badge: null },
        ],
      },
    ],
  },
  resources: {
    label: 'Resources',
    sections: [
      {
        title: 'CAREER GUIDANCE',
        items: [
          { to: '/careers',       icon: Compass,    label: 'Career Explorer',  description: 'Browse 500+ career options', badge: null },
          { to: '/assessment',    icon: Target,     label: 'Aptitude Tests',   description: 'Know your strengths',        badge: null },
          { to: '/roadmaps',      icon: TrendingUp, label: 'Career Roadmaps',  description: 'Step-by-step career plans',  badge: null },
        ],
      },
      {
        title: 'STUDY RESOURCES',
        items: [
          { to: '/papers',        icon: FileQuestion, label: 'Question Papers', description: 'Previous year papers',       badge: null },
          { to: '/study-planner', icon: BookMarked,   label: 'Study Materials', description: 'Curated study content',      badge: null },
          { to: '/teachers',      icon: Lightbulb,    label: 'Expert Tips',     description: 'Learning strategies',        badge: null },
        ],
      },
      {
        title: 'QUICK LINKS',
        items: [
          { to: '/about',    icon: Building2,        label: 'About Us', description: 'Our mission & team',    badge: null },
          { to: '/contact',  icon: Globe,            label: 'Contact',  description: 'Get in touch',          badge: null },
          { to: '/feedback', icon: MessageSquarePlus,label: 'Reviews',  description: 'Rate your experience',  badge: 'NEW' },
          { to: '/faq',      icon: FileQuestion,     label: 'FAQs',     description: 'Common questions',      badge: null },
        ],
      },
    ],
  },
  colleges: {
    label: 'Colleges',
    sections: [
      {
        title: 'EXPLORE COLLEGES',
        items: [
          { to: '/colleges?type=engineering', icon: Layers,     label: 'Engineering', description: 'IITs, NITs, Private colleges',    badge: null },
          { to: '/colleges?type=medical',     icon: Award,      label: 'Medical',     description: 'AIIMS, Government & Private',     badge: null },
          { to: '/colleges?type=management',  icon: TrendingUp, label: 'Management',  description: 'IIMs, Top B-Schools',             badge: null },
          { to: '/colleges?type=arts',        icon: BookOpen,   label: 'Arts & Science',description:'Central & State universities',  badge: null },
        ],
      },
      {
        title: 'BY LOCATION',
        items: [
          { to: '/colleges?city=delhi',     icon: MapPin, label: 'Delhi NCR',  description: 'Colleges in Delhi NCR',    badge: null },
          { to: '/colleges?city=bangalore', icon: MapPin, label: 'Bangalore',  description: 'Colleges in Bangalore',    badge: null },
          { to: '/colleges?city=mumbai',    icon: MapPin, label: 'Mumbai',     description: 'Colleges in Mumbai',       badge: null },
          { to: '/colleges?city=pune',      icon: MapPin, label: 'Pune',       description: 'Colleges in Pune',         badge: null },
        ],
      },
      {
        title: 'ADMISSION HELP',
        items: [
          { to: '/counselors', icon: MessageSquare, label: 'Admission Counseling', description: 'Expert guidance', badge: null },
          { to: '/assessment', icon: Brain,         label: 'College Predictor',    description: 'Know your chances', badge: null },
        ],
      },
    ],
  },
};

type BadgeColor = 'NEW' | 'HOT' | 'AI';
const badgeClass: Record<BadgeColor, string> = {
  NEW: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400',
  HOT: 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-400',
  AI:  'bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-400',
};

// ─── Component ───────────────────────────────────────────────────────────────
const Navbar: React.FC = () => {
  const SHOW_EMPTY_NAV = import.meta.env.VITE_SHOW_EMPTY_NAV === 'true';

  const isDeadOrEmptyNavPath = (path?: string) => {
    if (SHOW_EMPTY_NAV) return false;
    if (!path) return false;
    if (path.startsWith('/colleges')) return true;
    if (path === '/teachers' || path === '/counselors' || path === '/roadmaps' || path === '/faq') return true;
    return false;
  };

  const activeNavKeys = SHOW_EMPTY_NAV
    ? (['services', 'resources', 'colleges'] as const)
    : (['services', 'resources'] as const);

  const publishedGuides = getPublishedGuides();
  const showGuidesHub = publishedGuides.length >= 8 || import.meta.env?.VITE_DEV_PUBLISH_ALL === 'true';

  const [isOpen, setIsOpen]               = useState(false);
  const [activeMenu, setActiveMenu]       = useState<string | null>(null);
  const [showUserMenu, setShowUserMenu]   = useState(false);
  const [mobileSubmenu, setMobileSubmenu] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen]   = useState(false);
  const [scrolled, setScrolled]           = useState(false);

  const menuTimeoutRef     = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userMenuTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const location  = useLocation();
  const navigate  = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { toggleTheme, isDark } = useTheme();

  // Scroll shadow
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close everything on route change
  useEffect(() => {
    setActiveMenu(null);
    setIsOpen(false);
    setMobileSubmenu(null);
    setIsSearchOpen(false);
  }, [location.pathname]);

  // Ctrl+K shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(p => !p);
      }
      if (e.key === 'Escape') { setIsSearchOpen(false); setActiveMenu(null); }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  const handleMenuEnter = (menu: string) => {
    if (menuTimeoutRef.current) clearTimeout(menuTimeoutRef.current);
    setActiveMenu(menu);
  };
  const handleMenuLeave = () => {
    menuTimeoutRef.current = setTimeout(() => setActiveMenu(null), 150);
  };
  const handleUserEnter = () => {
    if (userMenuTimeoutRef.current) clearTimeout(userMenuTimeoutRef.current);
    setShowUserMenu(true);
  };
  const handleUserLeave = () => {
    userMenuTimeoutRef.current = setTimeout(() => setShowUserMenu(false), 150);
  };

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(path + '/');
  const closeMobileMenu = () => { setIsOpen(false); setMobileSubmenu(null); };

  const navLinkCls = (path?: string) =>
    `flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
      path && isActive(path)
        ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20'
        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
    }`;

  return (
    <>
      {/* ── Header ── */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-white/90 dark:bg-slate-900/90 backdrop-blur-md shadow-navbar border-b border-slate-100/50 dark:border-slate-800/50'
            : 'bg-white dark:bg-gray-900 border-b border-slate-100 dark:border-gray-800'
        }`}
      >
        {/* Announcement bar */}
        <div className="hidden lg:block bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-b border-slate-800">
          <div className="max-w-screen-xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-center h-9 gap-4 text-xs">
              <div className="flex items-center gap-1.5 text-orange-400">
                <Home className="w-3.5 h-3.5 animate-pulse" />
                <span className="font-semibold">TRENDING:</span>
              </div>
              <span className="text-slate-300">Find verified PG &amp; Hostels near your college</span>
              <Link to="/accommodation" className="text-orange-400 hover:text-orange-300 font-semibold transition-colors flex items-center gap-1">
                Find PG <ArrowRight className="w-3 h-3" />
              </Link>
              <span className="text-slate-700">|</span>
              <Users2 className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span className="text-slate-300">Looking for a roommate?</span>
              <Link to="/rentmate/discover" className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors flex items-center gap-1">
                Find Roommate <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6">
          <div className="flex items-center h-16 gap-6">

            {/* ── Logo ── */}
            <Link to="/" className="flex items-center gap-2.5 flex-shrink-0 group">
              <img
                src="/cp-brand.png"
                alt="CareerPilot"
                className="w-9 h-9 rounded-xl shadow-sm group-hover:scale-105 transition-transform duration-200"
              />
              <span className="text-[17px] font-bold tracking-tight hidden sm:block">
                <span className="text-slate-900 dark:text-white">Career</span>
                <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Pilot</span>
              </span>
            </Link>

            {/* ── Desktop Nav ── */}
            <nav className="hidden lg:flex items-center gap-1 flex-1">
              {/* Dropdown triggers */}
              {activeNavKeys.map(key => (
                <div
                  key={key}
                  className="relative"
                  onMouseEnter={() => handleMenuEnter(key)}
                  onMouseLeave={handleMenuLeave}
                >
                  <button className={navLinkCls()}>
                    {menuConfig[key].label}
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${activeMenu === key ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              ))}

              {/* Direct links — Teachers & About are in dropdown menus */}
              <Link to="/jobs" className={navLinkCls('/jobs')}>
                Jobs
                <span className="px-1.5 py-0.5 text-[9px] font-bold bg-emerald-500 text-white rounded-full">NEW</span>
              </Link>
            </nav>

            {/* ── Search pill ── */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="hidden md:flex items-center gap-2 px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-slate-400 dark:text-slate-500 text-sm transition-colors group flex-shrink-0"
              title="AI Search (Ctrl+K)"
            >
              <Search className="w-4 h-4" />
              <span className="text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200 transition-colors hidden lg:block">
                Search…
              </span>
              <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-md text-slate-400 dark:text-slate-500 ml-1">
                ⌘K
              </kbd>
            </button>

            {/* ── Right actions ── */}
            <div className="hidden lg:flex items-center gap-2 flex-shrink-0">
              {/* Theme toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
              >
                {isDark ? <Sun className="w-4.5 h-4.5 text-amber-400" /> : <Moon className="w-4.5 h-4.5" />}
              </button>



              {/* Notifications */}
              {isAuthenticated && (
                <Suspense fallback={null}><NotificationDropdown /></Suspense>
              )}

              {/* AI Guide pill */}
              <Link
                to="/ai-chat"
                className="flex items-center gap-1.5 px-3.5 py-2 border border-primary-200 dark:border-primary-700/60 text-primary-700 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-950/30 rounded-xl text-sm font-medium transition-all duration-200"
              >
                <Bot className="w-4 h-4" />
                AI Guide
              </Link>

              {/* Auth buttons */}
              {!isAuthenticated ? (
                <div className="flex items-center gap-2">
                  <Link
                    to="/login"
                    className="px-3.5 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    className="flex items-center gap-1 px-4 py-2 bg-slate-900 dark:bg-white hover:bg-slate-700 dark:hover:bg-slate-100 text-white dark:text-slate-900 rounded-xl text-sm font-semibold transition-colors"
                  >
                    Start Free <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                user && (
                  <div className="relative" onMouseEnter={handleUserEnter} onMouseLeave={handleUserLeave}>
                    <button className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                      <div className="relative">
                        <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                          {(user.firstName || user.email).charAt(0).toUpperCase()}
                        </div>
                        <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-gray-900 rounded-full" />
                      </div>
                      <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${showUserMenu ? 'rotate-180' : ''}`} />
                    </button>

                    {/* User dropdown */}
                    {showUserMenu && (
                      <div className="absolute right-0 top-full pt-2 w-60">
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/60 border border-slate-100 dark:border-gray-700 overflow-hidden">
                          {/* User header */}
                          <div className="px-4 py-3.5 bg-gradient-to-r from-indigo-500 to-purple-600">
                            <p className="font-semibold text-white text-sm">
                              {user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'User'}
                            </p>
                            <p className="text-xs text-white/70 truncate mt-0.5">{user.email}</p>
                          </div>

                          {/* Role-specific portals */}
                          <div className="p-2 border-b border-slate-100 dark:border-gray-700">
                            {isAdminRole(user.role) && (
                              <Link to="/admin" onClick={() => setShowUserMenu(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors text-sm font-medium mb-1">
                                <Shield className="w-4 h-4" /> Admin Dashboard
                              </Link>
                            )}
                            {(user.role === 'teacher' || user.role === 'teacher_pending') && (
                              <Link to="/teacher" onClick={() => setShowUserMenu(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors text-sm font-medium mb-1">
                                <GraduationCap className="w-4 h-4" /> Teacher Portal
                              </Link>
                            )}
                            {user.role === 'counselor' && (
                              <Link to="/counselor" onClick={() => setShowUserMenu(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 hover:bg-teal-100 dark:hover:bg-teal-900/50 transition-colors text-sm font-medium mb-1">
                                <Users className="w-4 h-4" /> Counselor Portal
                              </Link>
                            )}
                            {user.role === 'pg_owner' && (
                              <Link to="/pg-owner" onClick={() => setShowUserMenu(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-orange-700 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/30 hover:bg-orange-100 dark:hover:bg-orange-900/50 transition-colors text-sm font-medium mb-1">
                                <Building2 className="w-4 h-4" /> PG Owner Portal
                              </Link>
                            )}
                          </div>

                          {/* Common links */}
                          <div className="p-2 border-b border-slate-100 dark:border-gray-700">
                            {[
                              { to: '/profile',              icon: User,       label: 'My Profile' },
                              { to: '/dashboard',            icon: BarChart2,  label: 'My Dashboard' },
                              { to: '/rentmate/my-profile',  icon: Home,       label: 'RentMate Profile' },
                              { to: '/settings',             icon: Settings,   label: 'Settings' },
                            ].map(item => (
                              <Link key={item.to} to={item.to} onClick={() => setShowUserMenu(false)}
                                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-gray-700 transition-colors text-sm">
                                <item.icon className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                                {item.label}
                              </Link>
                            ))}
                            {user.role === 'student' && (
                              <Link to="/home-tutors/register" onClick={() => setShowUserMenu(false)}
                                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 hover:bg-teal-100 dark:hover:bg-teal-900/50 transition-colors text-sm font-medium">
                                <BookOpen className="w-4 h-4" /> Become a Tutor
                              </Link>
                            )}
                          </div>

                          {/* Sign out */}
                          <div className="p-2">
                            <button
                              onClick={() => { logout(); navigate('/'); setShowUserMenu(false); }}
                              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors text-sm font-medium w-full"
                            >
                              <LogOut className="w-4 h-4" /> Sign Out
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )
              )}
            </div>

            {/* ── Mobile right ── */}
            <div className="flex items-center gap-2 lg:hidden ml-auto">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {isDark ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
              </button>
              {isAuthenticated && (
                <Suspense fallback={null}><NotificationDropdown /></Suspense>
              )}
              <Link to="/ai-chat" className="p-2 bg-indigo-600 text-white rounded-lg">
                <Bot className="w-5 h-5" />
              </Link>
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                aria-label={isOpen ? 'Close menu' : 'Open menu'}
              >
                {isOpen
                  ? <X className="w-5 h-5 text-slate-700 dark:text-slate-200" />
                  : <Menu className="w-5 h-5 text-slate-700 dark:text-slate-200" />}
              </button>
            </div>
          </div>
        </div>

        {/* ── Mega Menu ── */}
        {activeMenu && (
          <div
            className="absolute left-0 right-0 bg-white dark:bg-gray-900 border-t border-slate-100 dark:border-gray-800 shadow-xl shadow-slate-900/10 dark:shadow-gray-900/50"
            onMouseEnter={() => handleMenuEnter(activeMenu)}
            onMouseLeave={handleMenuLeave}
          >
            <div className="max-w-screen-xl mx-auto px-6 py-8">
              <div className="grid grid-cols-12 gap-8">
                {/* Services: left info panel */}
                {activeMenu === 'services' && menuConfig.services.sections[0] && (
                  <div className="col-span-3 border-r border-slate-100 dark:border-gray-800 pr-8">
                    <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 tracking-wider uppercase mb-3">
                      {menuConfig.services.sections[0].title}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                      {menuConfig.services.sections[0].description}
                    </p>
                    <Link
                      to={menuConfig.services.sections[0].link || '/'}
                      className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
                    >
                      {menuConfig.services.sections[0].linkText}
                    </Link>
                    <div className="mt-6 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl border border-indigo-100 dark:border-indigo-800/50">
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">AI-Powered Career Guidance</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Free platform for Indian students exploring career paths</p>
                    </div>
                  </div>
                )}

                {/* Menu item columns */}
                {menuConfig[activeMenu as keyof typeof menuConfig]?.sections
                  .slice(activeMenu === 'services' ? 1 : 0)
                  .map((section, idx) => (
                    <div key={idx} className="col-span-4">
                      <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 tracking-wider uppercase mb-3">
                        {section.title}
                      </p>
                      <div className="space-y-0.5">
                        {section.items?.filter(item => !isDeadOrEmptyNavPath(item.to)).map((item, iIdx) => (
                          <Link
                            key={iIdx}
                            to={item.to}
                            onMouseEnter={() => prefetchRoute(item.to)}
                            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group"
                          >
                            <div className="w-8 h-8 bg-slate-100 dark:bg-slate-800 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/40 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors">
                              <item.icon className="w-4 h-4 text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                  {item.label}
                                </span>
                                {item.badge && (
                                  <span className={`px-1.5 py-0.5 text-[9px] font-bold rounded-full ${badgeClass[item.badge as BadgeColor] || 'bg-slate-100 text-slate-600'}`}>
                                    {item.badge}
                                  </span>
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

              {/* Footer strip */}
              <div className="mt-6 pt-5 border-t border-slate-100 dark:border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-sm text-slate-500 dark:text-slate-400">Need personalised help?</span>
                  <Link
                    to="/ai-chat"
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-colors"
                  >
                    <Bot className="w-4 h-4" /> Chat with AI Guide
                  </Link>
                </div>
                <Link to="/contact" className="text-sm text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
                  Contact Support →
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* ── Mobile menu ── */}
        {isOpen && (
          <div className="lg:hidden border-t border-slate-100 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="max-h-[80vh] overflow-y-auto">
              <div className="p-4 space-y-2">

                {/* Mobile search */}
                <button
                  onClick={() => { setIsSearchOpen(true); closeMobileMenu(); }}
                  className="w-full flex items-center gap-3 px-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-slate-500 dark:text-slate-400 text-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  <Search className="w-4 h-4" />
                  <span>Search careers, colleges, jobs…</span>
                </button>

                {/* Accordion sections */}
                {activeNavKeys.map(key => (
                  <div key={key} className="border border-slate-100 dark:border-gray-800 rounded-xl overflow-hidden">
                    <button
                      onClick={() => setMobileSubmenu(mobileSubmenu === key ? null : key)}
                      className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                    >
                      <span className="font-medium text-slate-800 dark:text-slate-200 text-sm">{menuConfig[key].label}</span>
                      <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${mobileSubmenu === key ? 'rotate-180' : ''}`} />
                    </button>
                    {mobileSubmenu === key && (
                      <div className="p-3 grid grid-cols-2 gap-2">
                        {menuConfig[key].sections
                          .slice(key === 'services' ? 1 : 0)
                          .flatMap(s => s.items || [])
                          .map((item, idx) => (
                            <Link
                              key={idx}
                              to={item.to}
                              onClick={closeMobileMenu}
                              className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                isActive(item.to)
                                  ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400'
                                  : 'bg-white dark:bg-gray-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                              }`}
                            >
                              <item.icon className="w-4 h-4 text-slate-400 flex-shrink-0" />
                              <span className="truncate">{item.label}</span>
                              {item.badge && (
                                <span className={`px-1 py-0.5 text-[8px] font-bold rounded flex-shrink-0 ${
                                  item.badge === 'NEW' ? 'bg-emerald-500 text-white' :
                                  item.badge === 'HOT' ? 'bg-orange-500 text-white' : 'bg-purple-500 text-white'
                                }`}>{item.badge}</span>
                              )}
                            </Link>
                          ))}
                      </div>
                    )}
                  </div>
                ))}

                {/* Jobs — quick access (Teachers & About live in accordion menus) */}
                <Link
                  to="/jobs"
                  onClick={closeMobileMenu}
                  className={`relative flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                    isActive('/jobs')
                      ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <Briefcase className="w-4 h-4" />
                  Jobs &amp; Internships
                  <span className="ml-auto w-2 h-2 bg-emerald-500 rounded-full" />
                </Link>

                {/* Featured quick links */}
                <div className="pt-3 border-t border-slate-100 dark:border-gray-800">
                  <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-1 mb-2">Popular</p>
                  <div className="grid grid-cols-2 gap-2">
                    <Link to="/accommodation" onClick={closeMobileMenu}
                      className="relative flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl text-sm font-medium">
                      <Home className="w-4 h-4" /> Find PG
                      <span className="absolute -top-1 -right-1 px-1.5 py-0.5 bg-yellow-400 text-yellow-900 text-[9px] font-bold rounded-full">HOT</span>
                    </Link>
                    <Link to="/rentmate/discover" onClick={closeMobileMenu}
                      className="relative flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl text-sm font-medium">
                      <Users2 className="w-4 h-4" /> RentMate
                      <span className="absolute -top-1 -right-1 px-1.5 py-0.5 bg-green-400 text-green-900 text-[9px] font-bold rounded-full">NEW</span>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Mobile user section */}
              <div className="p-4 border-t border-slate-100 dark:border-gray-800 bg-slate-50 dark:bg-gray-800">
                {isAuthenticated && user ? (
                  <>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-sm">
                        {(user.firstName || user.email).charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm">
                          {user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'User'}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {isAdminRole(user.role) && (
                        <Link to="/admin" onClick={closeMobileMenu} className="col-span-2 flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium">
                          <Shield className="w-4 h-4" /> Admin Dashboard
                        </Link>
                      )}
                      {(user.role === 'teacher' || user.role === 'teacher_pending') && (
                        <Link to="/teacher" onClick={closeMobileMenu} className="col-span-2 flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-500 text-white rounded-xl text-sm font-medium">
                          <GraduationCap className="w-4 h-4" /> Teacher Portal
                        </Link>
                      )}
                      {user.role === 'counselor' && (
                        <Link to="/counselor" onClick={closeMobileMenu} className="col-span-2 flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-xl text-sm font-medium">
                          <Users className="w-4 h-4" /> Counselor Portal
                        </Link>
                      )}
                      {user.role === 'pg_owner' && (
                        <Link to="/pg-owner" onClick={closeMobileMenu} className="col-span-2 flex items-center justify-center gap-2 px-4 py-2.5 bg-orange-500 text-white rounded-xl text-sm font-medium">
                          <Building2 className="w-4 h-4" /> PG Owner Portal
                        </Link>
                      )}
                      <Link to="/profile" onClick={closeMobileMenu} className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-700 border border-slate-200 dark:border-gray-600 rounded-xl text-slate-700 dark:text-slate-200 text-sm font-medium">
                        <User className="w-4 h-4" /> Profile
                      </Link>
                      <Link to="/dashboard" onClick={closeMobileMenu} className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border border-blue-100 dark:border-blue-800 rounded-xl text-sm font-medium">
                        <BarChart2 className="w-4 h-4" /> Dashboard
                      </Link>
                      <button
                        onClick={() => { logout(); navigate('/'); closeMobileMenu(); }}
                        className="flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-xl text-sm font-medium"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                      {user.role === 'student' && (
                        <Link to="/home-tutors/register" onClick={closeMobileMenu} className="flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-xl text-sm font-medium">
                          <BookOpen className="w-4 h-4" /> Become a Tutor
                        </Link>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <Link to="/login" onClick={closeMobileMenu}
                      className="flex items-center justify-center gap-2 px-4 py-3 bg-white dark:bg-gray-700 border border-slate-200 dark:border-gray-600 rounded-xl text-slate-700 dark:text-slate-200 text-sm font-medium">
                      <LogIn className="w-4 h-4" /> Sign In
                    </Link>
                    <Link to="/register" onClick={closeMobileMenu}
                      className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-900 dark:bg-indigo-600 text-white rounded-xl text-sm font-semibold">
                      Start Free <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ── AI Search overlay ── */}
      {isSearchOpen && (
        <div
          className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm"
          onClick={() => setIsSearchOpen(false)}
        >
          <div
            className="max-w-2xl mx-auto mt-[12vh] px-4"
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
          >
            <Suspense fallback={<div className="p-8 text-center text-white text-sm">Loading search…</div>}>
              <AISearchBar
                modal
                autoFocus
                onClose={() => setIsSearchOpen(false)}
                placeholder="Search careers, colleges, teachers, jobs…"
              />
            </Suspense>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
