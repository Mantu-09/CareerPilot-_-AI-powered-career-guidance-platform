import { SITE_CONFIG } from '../../config/siteConfig';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, ChevronRight, ChevronDown, User, LogIn, Bot, Sparkles, LogOut, Settings, Shield,
  GraduationCap, Users, Home, BookOpen, ClipboardCheck, MessageSquare,
  Heart, ArrowRight, Phone, Mail, Rocket, Info, FileText,
  Menu, X, Search, BadgeCheck, Building2, Users2, Briefcase
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

const isAdminRole = (role: string) => {
  const adminRoles = ['super_admin', 'platform_admin', 'developer', 'support', 'content_manager', 'moderator'];
  return adminRoles.includes(role);
};

// Navigation groups defined outside component to prevent recreation
const navGroups = [
  {
    id: 'main',
    label: 'Main',
    items: [
      { to: '/', icon: 'Home', label: 'Home', keywords: ['home', 'dashboard', 'main'] },
      { to: '/ai-chat', icon: 'Bot', label: 'AI Guide', badge: 'AI', badgeColor: 'purple', keywords: ['ai', 'chat', 'guide', 'assistant', 'help', 'career'] },
    ]
  },
  {
    id: 'discover',
    label: 'Discover',
    items: [
      { to: '/teachers', icon: 'Users', label: 'Find Teachers', keywords: ['teachers', 'tutors', 'find', 'search', 'education'] },
      { to: '/counselors', icon: 'MessageSquare', label: 'Counselors', keywords: ['counselors', 'guidance', 'career', 'advice'] },
      { to: '/colleges', icon: 'GraduationCap', label: 'Colleges', keywords: ['colleges', 'universities', 'education', 'admission'] },
    ]
  },
  {
    id: 'study',
    label: 'Study',
    items: [
      { to: '/papers', icon: 'FileText', label: 'Previous Papers', badge: 'NEW', badgeColor: 'green', keywords: ['papers', 'previous', 'exam', 'question', 'study'] },
      { to: '/study-planner', icon: 'BookOpen', label: 'Study Planner', keywords: ['study', 'planner', 'schedule', 'plan', 'timetable'] },
      { to: '/assessment', icon: 'ClipboardCheck', label: 'Assessment', keywords: ['assessment', 'test', 'quiz', 'evaluate'] },
    ]
  },
  {
    id: 'accommodation',
    label: 'Accommodation',
    items: [
      { to: '/accommodation', icon: 'Home', label: 'PG & Rooms', badge: 'HOT', badgeColor: 'red', keywords: ['pg', 'rooms', 'accommodation', 'hostel', 'rent', 'housing'] },
      { to: '/rentmate/discover', icon: 'Users2', label: 'Find Roommate', badge: 'NEW', badgeColor: 'blue', keywords: ['find', 'roommate', 'flatmate', 'match', 'secure', 'partner'] },
    ]
  },
  {
    id: 'career',
    label: 'Career',
    items: [
      { to: '/jobs', icon: 'Briefcase', label: 'Jobs & Internships', badge: 'NEW', badgeColor: 'purple', keywords: ['jobs', 'internships', 'career', 'employment', 'work', 'hiring', 'apply'] },
    ]
  },
  {
    id: 'info',
    label: 'Information',
    items: [
      { to: '/about', icon: 'Info', label: 'About Us', keywords: ['about', 'info', 'company', 'team'] },
      { to: '/contact', icon: 'Mail', label: 'Contact', keywords: ['contact', 'support', 'help', 'email'] },
    ]
  }
];

// Icon mapping
const iconMap: Record<string, React.ReactNode> = {
  Home: <Home className="w-5 h-5" />,
  Bot: <Bot className="w-5 h-5" />,
  Users: <Users className="w-5 h-5" />,
  Users2: <Users2 className="w-5 h-5" />,
  MessageSquare: <MessageSquare className="w-5 h-5" />,
  GraduationCap: <GraduationCap className="w-5 h-5" />,
  FileText: <FileText className="w-5 h-5" />,
  BookOpen: <BookOpen className="w-5 h-5" />,
  ClipboardCheck: <ClipboardCheck className="w-5 h-5" />,
  Heart: <Heart className="w-5 h-5" />,
  Info: <Info className="w-5 h-5" />,
  Mail: <Mail className="w-5 h-5" />,
  User: <User className="w-5 h-5" />,
  Settings: <Settings className="w-5 h-5" />,
  LogIn: <LogIn className="w-5 h-5" />,
  ArrowRight: <ArrowRight className="w-5 h-5" />,
  Briefcase: <Briefcase className="w-5 h-5" />,
};

// Flatten all items for search (computed once)
const allSearchItems = (() => {
  const items: Array<{ to: string; icon: string; label: string; badge?: string; badgeColor?: string; keywords: string[]; group: string }> = [];
  navGroups.forEach(group => {
    group.items.forEach(item => {
      items.push({ ...item, group: group.label, keywords: item.keywords || [] });
    });
  });
  // Add additional searchable pages
  items.push(
    { to: '/profile', icon: 'User', label: 'My Profile', group: 'Account', keywords: ['profile', 'account', 'user', 'settings'] },
    { to: '/settings', icon: 'Settings', label: 'Settings', group: 'Account', keywords: ['settings', 'preferences', 'config'] },
    { to: '/login', icon: 'LogIn', label: 'Login', group: 'Account', keywords: ['login', 'signin', 'auth'] },
    { to: '/register', icon: 'ArrowRight', label: 'Register', group: 'Account', keywords: ['register', 'signup', 'create account'] }
  );
  return items;
})();

interface SidebarProps {
  children: React.ReactNode;
}

const Sidebar: React.FC<SidebarProps> = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [expandedGroup, setExpandedGroup] = useState<string | null>('main');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [selectedSearchIndex, setSelectedSearchIndex] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Keyboard shortcut for search (Cmd/Ctrl + K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setShowSearchResults(true);
      }
      if (e.key === 'Escape') {
        setShowSearchResults(false);
        setSearchQuery('');
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSearchResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

  // Filter search results
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase();
    return allSearchItems.filter(item => {
      const labelMatch = item.label.toLowerCase().includes(query);
      const keywordMatch = item.keywords.some(k => k.toLowerCase().includes(query));
      return labelMatch || keywordMatch;
    }).slice(0, 8); // Limit to 8 results
  }, [searchQuery]);

  // Handle search keyboard navigation
  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (!showSearchResults || searchResults.length === 0) return;
    
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedSearchIndex(prev => (prev + 1) % searchResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedSearchIndex(prev => (prev - 1 + searchResults.length) % searchResults.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const selectedItem = searchResults[selectedSearchIndex];
      if (selectedItem) {
        navigate(selectedItem.to);
        setSearchQuery('');
        setShowSearchResults(false);
        searchInputRef.current?.blur();
      }
    }
  };

  // Handle search item click
  const handleSearchItemClick = (to: string) => {
    navigate(to);
    setSearchQuery('');
    setShowSearchResults(false);
  };

  const getBadgeStyle = (color: string) => {
    const styles: Record<string, string> = {
      purple: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      green: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
      red: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
      pink: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
    };
    return styles[color] || styles.purple;
  };

  const toggleGroup = (groupId: string) => {
    setExpandedGroup(expandedGroup === groupId ? null : groupId);
  };

  // Sidebar content as JSX (not a component to prevent re-mounting on state change)
  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo Section */}
      <div className={`flex items-center ${isCollapsed ? 'justify-center px-3' : 'px-5'} py-5 border-b dark:border-gray-700 border-slate-800/50`}>
        <Link to="/" className="flex items-center gap-3 group">
          <div className="relative">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-500 rounded-xl flex items-center justify-center shadow-lg dark:shadow-gray-900/30 shadow-purple-500/30 group-hover:shadow-purple-500/50 transition-all duration-300">
              <Rocket className="w-5 h-5 text-white" />
            </div>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-slate-900 animate-pulse" />
          </div>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <span className="text-xl font-bold whitespace-nowrap">
                  <span className="text-white">Career</span>
                  <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">Pilot</span>
                </span>
                <p className="text-[10px] text-slate-500 dark:text-gray-400 font-medium tracking-wider uppercase">Navigate Your Future</p>
              </motion.div>
            )}
          </AnimatePresence>
        </Link>
      </div>

      {/* Search Bar (Desktop) */}
      {!isCollapsed && (
        <div className="px-4 py-3" ref={searchContainerRef}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-gray-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchResults(true);
                setSelectedSearchIndex(0);
              }}
              onFocus={() => setShowSearchResults(true)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Quick search..."
              className="w-full pl-10 pr-12 py-2.5 bg-slate-800/50 border dark:border-gray-700 border-slate-700/50 rounded-xl text-sm text-slate-300 placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 focus:bg-slate-800 transition-all"
            />
            <kbd className="absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:text-gray-400 bg-slate-800 border dark:border-gray-700 border-slate-700 rounded">⌘K</kbd>
            
            {/* Search Results Dropdown */}
            <AnimatePresence>
              {showSearchResults && (searchQuery.trim() || searchResults.length > 0) && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full left-0 right-0 mt-2 bg-slate-800 border dark:border-gray-700 border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50"
                >
                  {searchResults.length > 0 ? (
                    <div className="py-2 max-h-80 overflow-y-auto">
                      {searchResults.map((item, index) => (
                        <button
                          key={item.to}
                          onClick={() => handleSearchItemClick(item.to)}
                          onMouseEnter={() => setSelectedSearchIndex(index)}
                          className={`flex items-center gap-3 w-full px-4 py-2.5 text-left transition-colors ${
                            selectedSearchIndex === index
                              ? 'bg-indigo-500/20 text-white'
                              : 'text-slate-300 hover:bg-slate-700/50'
                          }`}
                        >
                          <span className={`flex-shrink-0 ${selectedSearchIndex === index ? 'text-indigo-400' : 'text-slate-500 dark:text-gray-400'}`}>
                            {iconMap[item.icon] || <FileText className="w-5 h-5" />}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{item.label}</p>
                            <p className="text-xs text-slate-500 dark:text-gray-400">{item.group}</p>
                          </div>
                          {item.badge && (
                            <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border dark:border-gray-700 ${getBadgeStyle(item.badgeColor || 'purple')}`}>
                              {item.badge}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  ) : searchQuery.trim() ? (
                    <div className="px-4 py-6 text-center">
                      <Search className="w-8 h-8 text-slate-600 dark:text-gray-300 mx-auto mb-2" />
                      <p className="text-sm text-slate-400">No results found for "{searchQuery}"</p>
                      <p className="text-xs text-slate-500 mt-1">Try searching for pages like "teachers" or "papers"</p>
                    </div>
                  ) : (
                    <div className="px-4 py-3">
                      <p className="text-xs text-slate-500 dark:text-gray-400 mb-2">Quick Links</p>
                      <div className="space-y-1">
                        {allSearchItems.slice(0, 5).map((item) => (
                          <button
                            key={item.to}
                            onClick={() => handleSearchItemClick(item.to)}
                            className="flex items-center gap-3 w-full px-2 py-2 text-slate-400 hover:text-white hover:bg-slate-700/50 rounded-lg transition-colors"
                          >
                            <span className="text-slate-500 dark:text-gray-400">{iconMap[item.icon] || <FileText className="w-5 h-5" />}</span>
                            <span className="text-sm">{item.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Search footer with keyboard hints */}
                  <div className="px-4 py-2 border-t dark:border-gray-700 border-slate-700 bg-slate-800/80 flex items-center justify-between text-[10px] text-slate-500 dark:text-gray-400">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <kbd className="px-1 py-0.5 bg-slate-700 rounded">↑</kbd>
                        <kbd className="px-1 py-0.5 bg-slate-700 rounded">↓</kbd>
                        to navigate
                      </span>
                      <span className="flex items-center gap-1">
                        <kbd className="px-1 py-0.5 bg-slate-700 rounded">↵</kbd>
                        to select
                      </span>
                    </div>
                    <span className="flex items-center gap-1">
                      <kbd className="px-1 py-0.5 bg-slate-700 rounded">esc</kbd>
                      to close
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
        {navGroups.map((group) => (
          <div key={group.id} className="mb-2">
            {/* Group Header */}
            {!isCollapsed && (
              <button
                onClick={() => toggleGroup(group.id)}
                className="flex items-center justify-between w-full px-3 py-2 text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider hover:text-slate-400 transition-colors"
              >
                <span>{group.label}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${expandedGroup === group.id ? 'rotate-180' : ''}`} />
              </button>
            )}

            {/* Group Items */}
            <AnimatePresence initial={false}>
              {(isCollapsed || expandedGroup === group.id) && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  {group.items.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 mb-1 ${
                        isActive(item.to)
                          ? 'bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-white border dark:border-gray-700 border-indigo-500/30'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                      } ${isCollapsed ? 'justify-center' : ''}`}
                      title={isCollapsed ? item.label : undefined}
                    >
                      <span className={`flex-shrink-0 transition-colors ${isActive(item.to) ? 'text-indigo-400' : 'text-slate-500 dark:text-gray-400 group-hover:text-indigo-400'}`}>
                        {iconMap[item.icon] || <FileText className="w-5 h-5" />}
                      </span>
                      {!isCollapsed && (
                        <>
                          <span className="flex-1 text-sm font-medium">{item.label}</span>
                          {item.badge && (
                            <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border dark:border-gray-700 ${getBadgeStyle(item.badgeColor || 'purple')}`}>
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                      {isCollapsed && item.badge && (
                        <span className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap shadow-xl dark:shadow-gray-900/40 border dark:border-gray-700 border-slate-700 z-50">
                          {item.label}
                        </span>
                      )}
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </nav>

      {/* AI Assistant Card */}
      {!isCollapsed && (
        <div className="px-4 py-3">
          <Link
            to="/ai-chat"
            className="block p-4 bg-gradient-to-br from-violet-600/20 via-purple-600/20 to-indigo-600/20 border dark:border-gray-700 border-violet-500/30 rounded-2xl hover:border-violet-500/50 transition-all group"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg dark:shadow-gray-900/30 shadow-purple-500/30">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white flex items-center gap-1.5">
                  AI Career Guide
                  <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
                </h4>
                <p className="text-[11px] text-slate-400">Get personalized advice</p>
              </div>
            </div>
            <p className="text-xs text-slate-400 group-hover:text-slate-300 transition-colors">
              Ask anything about your career path →
            </p>
          </Link>
        </div>
      )}

      {/* Teacher Verification Banner - For teachers who haven't applied */}
      {!isCollapsed && isAuthenticated && user && user.role === 'teacher' && !user.teacherVerified && user.teacherApplicationStatus !== 'pending' && user.teacherApplicationStatus !== 'approved' && (
        <div className="px-4 py-2">
          <Link
            to="/teacher/onboarding"
            className="block p-4 bg-gradient-to-br from-amber-500/20 via-orange-500/20 to-red-500/20 border dark:border-gray-700 border-amber-500/40 rounded-2xl hover:border-amber-500/60 transition-all group animate-pulse hover:animate-none"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg dark:shadow-gray-900/30 shadow-orange-500/30">
                <BadgeCheck className="w-5 h-5 text-white" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white flex items-center gap-1.5">
                  Get Verified
                  <span className="text-[10px] bg-red-500 text-white px-1.5 py-0.5 rounded-full font-bold animate-bounce">!</span>
                </h4>
                <p className="text-[11px] text-amber-400">Required to teach</p>
              </div>
            </div>
            <p className="text-xs text-slate-400 group-hover:text-slate-300 transition-colors">
              Complete your profile to start teaching →
            </p>
          </Link>
        </div>
      )}

      {/* Teacher Verification Pending */}
      {!isCollapsed && isAuthenticated && user && user.role === 'teacher' && (user.teacherApplicationStatus === 'pending' || user.status === 'pending_verification') && !user.teacherVerified && (
        <div className="px-4 py-2">
          <div className="p-3 bg-yellow-500/10 border dark:border-gray-700 border-yellow-500/30 rounded-xl">
            <div className="flex items-center gap-2 text-yellow-400">
              <ClipboardCheck className="w-4 h-4" />
              <span className="text-xs font-medium">Verification Pending</span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-gray-400 mt-1">Under review (2-3 days)</p>
          </div>
        </div>
      )}

      {/* PG Owner Verification Banner - For PG owners who haven't applied */}
      {!isCollapsed && isAuthenticated && user && user.role === 'pg_owner' && !user.pgOwnerVerified && user.pgOwnerApplicationStatus !== 'pending' && user.pgOwnerApplicationStatus !== 'approved' && (
        <div className="px-4 py-2">
          <Link
            to="/pg-owner/onboarding"
            className="block p-4 bg-gradient-to-br from-orange-500/20 via-amber-500/20 to-yellow-500/20 border dark:border-gray-700 border-orange-500/40 rounded-2xl hover:border-orange-500/60 transition-all group animate-pulse hover:animate-none"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl flex items-center justify-center shadow-lg dark:shadow-gray-900/30 shadow-orange-500/30">
                <BadgeCheck className="w-5 h-5 text-white" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white flex items-center gap-1.5">
                  Get Verified
                  <span className="text-[10px] bg-red-500 text-white px-1.5 py-0.5 rounded-full font-bold animate-bounce">!</span>
                </h4>
                <p className="text-[11px] text-orange-400">Required to list PG</p>
              </div>
            </div>
            <p className="text-xs text-slate-400 group-hover:text-slate-300 transition-colors">
              Complete verification to list your property →
            </p>
          </Link>
        </div>
      )}

      {/* PG Owner Verification Pending */}
      {!isCollapsed && isAuthenticated && user && user.role === 'pg_owner' && (user.pgOwnerApplicationStatus === 'pending' || user.status === 'pending_verification') && !user.pgOwnerVerified && (
        <div className="px-4 py-2">
          <div className="p-3 bg-yellow-500/10 border dark:border-gray-700 border-yellow-500/30 rounded-xl">
            <div className="flex items-center gap-2 text-yellow-400">
              <ClipboardCheck className="w-4 h-4" />
              <span className="text-xs font-medium">Verification Pending</span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-gray-400 mt-1">Under review (2-3 days)</p>
          </div>
        </div>
      )}

      {/* Support Banner */}
      {!isCollapsed && (
        <div className="px-4 py-2">
          <a
            href={`tel:${SITE_CONFIG.phoneRaw}`}
            className="flex items-center gap-3 px-4 py-2.5 bg-emerald-500/10 border dark:border-gray-700 border-emerald-500/20 rounded-xl hover:bg-emerald-500/20 transition-colors group"
          >
            <Phone className="w-4 h-4 text-emerald-400" />
            <div className="flex-1">
              <p className="text-xs font-medium text-emerald-400">Support Helpdesk</p>
              <p className="text-[10px] text-slate-500 dark:text-gray-400">{SITE_CONFIG.phone}</p>
            </div>
          </a>
        </div>
      )}

      {/* User Section */}
      <div className={`border-t dark:border-gray-700 border-slate-800/50 ${isCollapsed ? 'px-3' : 'px-4'} py-4`}>
        {isAuthenticated && user ? (
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className={`flex items-center gap-3 w-full p-2 rounded-xl hover:bg-slate-800/50 transition-colors ${isCollapsed ? 'justify-center' : ''}`}
            >
              <div className="relative flex-shrink-0">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-semibold shadow-lg dark:shadow-gray-900/30">
                  {user.firstName ? user.firstName.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-slate-900 rounded-full" />
              </div>
              {!isCollapsed && (
                <>
                  <div className="flex-1 text-left min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                      {user.firstName ? `${user.firstName} ${user.lastName || ''}` : 'User'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-gray-400 truncate">{user.email}</p>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-slate-500 dark:text-gray-400 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
                </>
              )}
            </button>

            <AnimatePresence>
              {showUserMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className={`absolute bottom-full mb-2 ${isCollapsed ? 'left-full ml-2' : 'left-0 right-0'} bg-slate-800 border dark:border-gray-700 border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50`}
                  style={{ minWidth: '200px' }}
                >
                  {isAdminRole(user.role) && (
                    <Link
                      to="/admin"
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-3 px-4 py-3 text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 transition-colors border-b dark:border-gray-700 border-slate-700"
                    >
                      <Shield className="w-4 h-4" />
                      <span className="text-sm font-medium">Admin Dashboard</span>
                    </Link>
                  )}
                  {user.role === 'teacher' && (
                    <>
                      <Link
                        to="/teacher"
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-3 px-4 py-3 text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 transition-colors border-b dark:border-gray-700 border-slate-700"
                      >
                        <GraduationCap className="w-4 h-4" />
                        <span className="text-sm font-medium">Teacher Portal</span>
                      </Link>
                      {!user.teacherVerified && user.teacherApplicationStatus !== 'pending' && user.teacherApplicationStatus !== 'approved' && (
                        <Link
                          to="/teacher/onboarding"
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center gap-3 px-4 py-3 text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 transition-colors border-b dark:border-gray-700 border-slate-700"
                        >
                          <BadgeCheck className="w-4 h-4" />
                          <div className="flex-1">
                            <span className="text-sm font-medium">Get Verified</span>
                            <span className="ml-2 text-[10px] bg-red-500 text-white px-1.5 py-0.5 rounded-full">Required</span>
                          </div>
                        </Link>
                      )}
                    </>
                  )}
                  {user.role === 'counselor' && (
                    <>
                      <Link
                        to="/counselor"
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-3 px-4 py-3 text-teal-400 bg-teal-500/10 hover:bg-teal-500/20 transition-colors border-b dark:border-gray-700 border-slate-700"
                      >
                        <Heart className="w-4 h-4" />
                        <span className="text-sm font-medium">Counselor Portal</span>
                      </Link>
                      {!user.counselorVerified && user.counselorApplicationStatus !== 'pending' && user.counselorApplicationStatus !== 'approved' && (
                        <Link
                          to="/counselor/onboarding"
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center gap-3 px-4 py-3 text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 transition-colors border-b dark:border-gray-700 border-slate-700"
                        >
                          <BadgeCheck className="w-4 h-4" />
                          <div className="flex-1">
                            <span className="text-sm font-medium">Get Verified</span>
                            <span className="ml-2 text-[10px] bg-red-500 text-white px-1.5 py-0.5 rounded-full">Required</span>
                          </div>
                        </Link>
                      )}
                    </>
                  )}
                  {user.role === 'pg_owner' && (
                    <>
                      <Link
                        to="/pg-owner"
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-3 px-4 py-3 text-orange-400 bg-orange-500/10 hover:bg-orange-500/20 transition-colors border-b dark:border-gray-700 border-slate-700"
                      >
                        <Building2 className="w-4 h-4" />
                        <span className="text-sm font-medium">PG Owner Portal</span>
                      </Link>
                      {!user.pgOwnerVerified && user.pgOwnerApplicationStatus !== 'pending' && user.pgOwnerApplicationStatus !== 'approved' && (
                        <Link
                          to="/pg-owner/onboarding"
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center gap-3 px-4 py-3 text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 transition-colors border-b dark:border-gray-700 border-slate-700"
                        >
                          <BadgeCheck className="w-4 h-4" />
                          <div className="flex-1">
                            <span className="text-sm font-medium">Get Verified</span>
                            <span className="ml-2 text-[10px] bg-red-500 text-white px-1.5 py-0.5 rounded-full">Required</span>
                          </div>
                        </Link>
                      )}
                    </>
                  )}
                  <Link
                    to="/profile"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-3 px-4 py-3 text-slate-300 hover:bg-slate-700/50 transition-colors"
                  >
                    <User className="w-4 h-4 text-slate-500 dark:text-gray-400" />
                    <span className="text-sm">My Profile</span>
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-3 px-4 py-3 text-slate-300 hover:bg-slate-700/50 transition-colors"
                  >
                    <Settings className="w-4 h-4 text-slate-500 dark:text-gray-400" />
                    <span className="text-sm">Settings</span>
                  </Link>
                  <button
                    onClick={() => { logout(); navigate('/'); setShowUserMenu(false); }}
                    className="flex items-center gap-3 px-4 py-3 text-rose-400 hover:bg-rose-500/10 transition-colors w-full border-t dark:border-gray-700 border-slate-700"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm font-medium">Logout</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <div className={`space-y-2 ${isCollapsed ? 'flex flex-col items-center' : ''}`}>
            {isCollapsed ? (
              <>
                <Link
                  to="/login"
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all"
                  title="Login"
                >
                  <LogIn className="w-5 h-5" />
                </Link>
                <Link
                  to="/register"
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg dark:shadow-gray-900/30 shadow-purple-500/30 hover:shadow-purple-500/50 transition-all"
                  title="Get Started"
                >
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all text-sm font-medium"
                >
                  <LogIn className="w-4 h-4" />
                  Login
                </Link>
                <Link
                  to="/register"
                  className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg dark:shadow-gray-900/30 shadow-purple-500/30 hover:shadow-purple-500/50 transition-all text-sm font-medium"
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        )}
      </div>

      {/* Collapse Button (Desktop) */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="hidden lg:flex absolute -right-3 top-20 w-6 h-6 bg-slate-800 border dark:border-gray-700 border-slate-700 rounded-full items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700 transition-all shadow-lg dark:shadow-gray-900/30 z-10"
      >
        {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
      </button>
    </div>
  );

  // Define bottom navigation items for mobile
  const bottomNavItems = [
    { to: '/', icon: Home, label: 'Home' },
    { to: '/teachers', icon: Users, label: 'Teachers' },
    { to: '/papers', icon: FileText, label: 'Papers' },
    { to: '/ai-chat', icon: Bot, label: 'AI Guide' },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-900/30">
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white dark:bg-gray-800 border-b dark:border-gray-700 border-slate-200 dark:border-gray-700 px-4 h-14 flex items-center justify-between shadow-sm">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-500 rounded-lg flex items-center justify-center shadow-lg dark:shadow-gray-900/30">
            <Rocket className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-bold">
            <span className="text-slate-900 dark:text-white">Career</span>
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Pilot</span>
          </span>
        </Link>
        <div className="flex items-center gap-1">
          {isAuthenticated && user ? (
            <Link to="/profile" className="p-2 rounded-lg bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-slate-800 dark:bg-slate-900/50 transition-colors">
              <User className="w-5 h-5 text-slate-700 dark:text-gray-300" />
            </Link>
          ) : (
            <Link to="/login" className="p-2 rounded-lg bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-slate-800 dark:bg-slate-900/50 transition-colors">
              <LogIn className="w-5 h-5 text-slate-700 dark:text-gray-300" />
            </Link>
          )}
          <button
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            className="p-2 rounded-lg bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-slate-800 dark:bg-slate-900/50 transition-colors"
          >
            <Menu className="w-5 h-5 text-slate-700 dark:text-gray-300" />
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar - Always Visible */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-gray-800 border-t dark:border-gray-700 border-slate-200 dark:border-gray-700 px-2 pb-safe shadow-lg dark:shadow-gray-900/30">
        <div className="flex items-center justify-around py-2">
          {bottomNavItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex flex-col items-center justify-center min-w-[4rem] py-1 px-2 rounded-xl transition-all ${
                  active
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400'
                }`}
              >
                <div className={`p-1.5 rounded-lg transition-all ${active ? 'bg-indigo-100 dark:bg-indigo-900/40' : ''}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className={`text-[10px] font-medium mt-0.5 ${active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-600 dark:text-gray-300'}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
          <button
            onClick={() => setIsMobileOpen(true)}
            className="flex flex-col items-center justify-center min-w-[4rem] py-1 px-2 rounded-xl text-slate-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400 transition-all"
          >
            <div className="p-1.5 rounded-lg">
              <Menu className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-medium mt-0.5 text-slate-600 dark:text-gray-300">More</span>
          </button>
        </div>
      </nav>

      {/* Mobile Sidebar Overlay - Full Screen Menu */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
              onClick={() => setIsMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="lg:hidden fixed right-0 top-0 bottom-0 w-full max-w-sm bg-white dark:bg-gray-800 z-[60] shadow-2xl overflow-y-auto"
            >
              {/* Mobile Menu Header */}
              <div className="sticky top-0 bg-white dark:bg-gray-800 border-b dark:border-gray-700 border-slate-200 dark:border-gray-700 px-4 py-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">All Features</h2>
                <button
                  onClick={() => setIsMobileOpen(false)}
                  className="p-2 rounded-lg bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-slate-800 dark:bg-slate-900/50 transition-colors"
                >
                  <X className="w-5 h-5 text-slate-700 dark:text-gray-300" />
                </button>
              </div>

              {/* Mobile Menu Content */}
              <div className="p-4 pb-24">
                {/* Search Bar for Mobile */}
                <div className="relative mb-4">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search features..."
                    className="w-full pl-10 pr-4 py-3 bg-slate-100 dark:bg-gray-800 border dark:border-gray-700 border-slate-200 dark:border-gray-700 rounded-xl text-sm text-slate-700 dark:text-gray-300 placeholder-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all"
                  />
                </div>

                {/* AI Guide Card */}
                <Link
                  to="/ai-chat"
                  onClick={() => setIsMobileOpen(false)}
                  className="block p-4 bg-gradient-to-br from-violet-600 to-purple-700 rounded-2xl mb-4 shadow-lg dark:shadow-gray-900/30 shadow-purple-500/20"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-white dark:bg-gray-800/20 rounded-xl flex items-center justify-center">
                      <Bot className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-white font-semibold flex items-center gap-2">
                        AI Career Guide
                        <Sparkles className="w-4 h-4 text-yellow-300" />
                      </h3>
                      <p className="text-white/70 text-sm">Get personalized career advice</p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-white/70" />
                  </div>
                </Link>

                {/* Navigation Groups */}
                {navGroups.map((group) => (
                  <div key={group.id} className="mb-4">
                    <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-2 mb-2">
                      {group.label}
                    </h3>
                    <div className="space-y-1">
                      {group.items.map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setIsMobileOpen(false)}
                          className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${
                            isActive(item.to)
                              ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border dark:border-gray-700 border-indigo-200 dark:border-indigo-800'
                              : 'text-slate-700 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-slate-900/40 dark:bg-slate-900/40'
                          }`}
                        >
                          <span className={`flex-shrink-0 ${isActive(item.to) ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-gray-400'}`}>
                            {iconMap[item.icon] || <FileText className="w-5 h-5" />}
                          </span>
                          <span className="flex-1 text-sm font-medium">{item.label}</span>
                          {item.badge && (
                            <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                              item.badgeColor === 'green' ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300' :
                              item.badgeColor === 'red' ? 'bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300' :
                              item.badgeColor === 'pink' ? 'bg-pink-100 dark:bg-pink-900/40 text-pink-700 dark:text-pink-300' :
                              'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300'
                            }`}>
                              {item.badge}
                            </span>
                          )}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}

                {/* Account Section */}
                <div className="mt-6 pt-4 border-t dark:border-gray-700 border-slate-200 dark:border-gray-700">
                  <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-2 mb-2">
                    Account
                  </h3>
                  {isAuthenticated && user ? (
                    <div className="space-y-1">
                      <div className="flex items-center gap-3 px-3 py-3 bg-slate-50 dark:bg-gray-900 rounded-xl mb-2">
                        <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-semibold">
                          {user.firstName ? user.firstName.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-slate-900 dark:text-white">
                            {user.firstName ? `${user.firstName} ${user.lastName || ''}` : 'User'}
                          </p>
                          <p className="text-xs text-slate-500 truncate">{user.email}</p>
                        </div>
                      </div>
                      {isAdminRole(user.role) && (
                        <Link
                          to="/admin"
                          onClick={() => setIsMobileOpen(false)}
                          className="flex items-center gap-3 px-3 py-3 rounded-xl text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-900/30 border dark:border-gray-700 border-indigo-200 dark:border-indigo-800"
                        >
                          <Shield className="w-5 h-5" />
                          <span className="text-sm font-medium">Admin Dashboard</span>
                        </Link>
                      )}
                      {user.role === 'teacher' && (
                        <Link
                          to="/teacher"
                          onClick={() => setIsMobileOpen(false)}
                          className="flex items-center gap-3 px-3 py-3 rounded-xl text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/30 border dark:border-gray-700 border-emerald-200 dark:border-emerald-800"
                        >
                          <GraduationCap className="w-5 h-5" />
                          <span className="text-sm font-medium">Teacher Portal</span>
                        </Link>
                      )}
                      {user.role === 'counselor' && (
                        <Link
                          to="/counselor"
                          onClick={() => setIsMobileOpen(false)}
                          className="flex items-center gap-3 px-3 py-3 rounded-xl text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-900/30 border dark:border-gray-700 border-teal-200 dark:border-teal-800"
                        >
                          <Heart className="w-5 h-5" />
                          <span className="text-sm font-medium">Counselor Portal</span>
                        </Link>
                      )}
                      {user.role === 'pg_owner' && (
                        <Link
                          to="/pg-owner"
                          onClick={() => setIsMobileOpen(false)}
                          className="flex items-center gap-3 px-3 py-3 rounded-xl text-orange-700 dark:text-orange-300 bg-orange-50 dark:bg-orange-900/30 border dark:border-gray-700 border-orange-200 dark:border-orange-800"
                        >
                          <Building2 className="w-5 h-5" />
                          <span className="text-sm font-medium">PG Owner Portal</span>
                        </Link>
                      )}
                      <Link
                        to="/profile"
                        onClick={() => setIsMobileOpen(false)}
                        className="flex items-center gap-3 px-3 py-3 rounded-xl text-slate-700 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-slate-900/40 dark:bg-slate-900/40"
                      >
                        <User className="w-5 h-5 text-slate-500" />
                        <span className="text-sm font-medium">My Profile</span>
                      </Link>
                      <Link
                        to="/settings"
                        onClick={() => setIsMobileOpen(false)}
                        className="flex items-center gap-3 px-3 py-3 rounded-xl text-slate-700 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-slate-900/40 dark:bg-slate-900/40"
                      >
                        <Settings className="w-5 h-5 text-slate-500" />
                        <span className="text-sm font-medium">Settings</span>
                      </Link>
                      <button
                        onClick={() => { logout(); navigate('/'); setIsMobileOpen(false); }}
                        className="flex items-center gap-3 px-3 py-3 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/30 dark:bg-rose-900/30 w-full"
                      >
                        <LogOut className="w-5 h-5" />
                        <span className="text-sm font-medium">Logout</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Link
                        to="/login"
                        onClick={() => setIsMobileOpen(false)}
                        className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-slate-800 dark:bg-slate-900/50 text-slate-700 dark:text-gray-300 transition-all text-sm font-medium"
                      >
                        <LogIn className="w-4 h-4" />
                        Login
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setIsMobileOpen(false)}
                        className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg dark:shadow-gray-900/30 shadow-purple-500/30 transition-all text-sm font-medium"
                      >
                        Get Started
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  )}
                </div>

                {/* Support */}
                <div className="mt-4">
                  <a
                    href={`tel:${SITE_CONFIG.phoneRaw}`}
                    className="flex items-center gap-3 px-4 py-3 bg-emerald-50 dark:bg-emerald-900/30 border dark:border-gray-700 border-emerald-200 dark:border-emerald-800 rounded-xl"
                  >
                    <Phone className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">Support Helpdesk</p>
                      <p className="text-xs text-emerald-600 dark:text-emerald-400">{SITE_CONFIG.phone}</p>
                    </div>
                  </a>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block fixed left-0 top-0 bottom-0 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-r dark:border-gray-700 border-slate-800/50 shadow-2xl transition-all duration-300 z-40 ${
          isCollapsed ? 'w-20' : 'w-72'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Main Content */}
      <main className={`flex-1 transition-all duration-300 ${isCollapsed ? 'lg:ml-20' : 'lg:ml-72'} mt-14 lg:mt-0 pb-20 lg:pb-0`}>
        {children}
      </main>
    </div>
  );
};

export default Sidebar;
