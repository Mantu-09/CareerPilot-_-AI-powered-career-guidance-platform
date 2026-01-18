import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Menu, X, ChevronDown, User, LogIn, Bot, Sparkles, LogOut, Settings, Shield,
  GraduationCap, Users, Home, BookOpen, ClipboardCheck, MessageSquare,
  Heart, ArrowRight, Phone, Mail, Rocket, Star, Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

const isAdminRole = (role: string) => {
  const adminRoles = ['super_admin', 'platform_admin', 'developer', 'support', 'content_manager', 'moderator'];
  return adminRoles.includes(role);
};

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hideTopBar, setHideTopBar] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const lastScrollY = useRef(0);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollDelta = currentScrollY - lastScrollY.current;
      
      setIsScrolled(currentScrollY > 10);
      
      // Only change state if scroll delta exceeds threshold (prevents flickering)
      // Require at least 5px of scroll movement to trigger state change
      if (Math.abs(scrollDelta) < 5) return;
      
      // Hide top bar when scrolling down past 100px, show when scrolling up significantly
      if (scrollDelta > 0 && currentScrollY > 100) {
        setHideTopBar(true);
      } else if (scrollDelta < -10) {
        // Require more scroll-up distance to show again (hysteresis)
        setHideTopBar(false);
      }
      
      lastScrollY.current = currentScrollY;
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');
  const closeMobileMenu = () => setIsOpen(false);

  const navItems = [
    { to: '/teachers', icon: <Users className="w-4 h-4" />, label: 'Teachers' },
    { to: '/counselors', icon: <MessageSquare className="w-4 h-4" />, label: 'Counselors' },
    { to: '/colleges', icon: <GraduationCap className="w-4 h-4" />, label: 'Colleges' },
    { to: '/accommodation', icon: <Home className="w-4 h-4" />, label: 'PG & Rooms', badge: 'HOT' },
    { to: '/study-planner', icon: <BookOpen className="w-4 h-4" />, label: 'Study Planner' },
    { to: '/assessment', icon: <ClipboardCheck className="w-4 h-4" />, label: 'Assessment' },
  ];

  return (
    <>
      {/* Fixed Navbar Container */}
      <header className="fixed top-0 left-0 right-0 z-50">
        {/* Top Info Bar - CSS transition for hide/show */}
        <div 
          className={`hidden lg:block bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 transition-all duration-300 ease-out overflow-hidden ${
            hideTopBar ? 'max-h-0 opacity-0' : 'max-h-12 opacity-100'
          }`}
        >
          <div className="w-full px-8 xl:px-12">
            <div className="flex items-center justify-between h-10">
              <div className="flex items-center gap-8">
                <span className="flex items-center gap-2 text-xs text-slate-300">
                  <div className="flex items-center gap-1 px-2 py-0.5 bg-amber-500/20 rounded-full">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    <span className="font-semibold text-amber-400">4.9</span>
                  </div>
                  <span className="text-slate-500">|</span>
                  <span className="font-medium">Trusted by 50K+ Students</span>
                </span>
                <span className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
                  <Zap className="w-3 h-3 text-cyan-400" />
                  <span>AI-Powered Career Guidance</span>
                </span>
              </div>
              <div className="flex items-center gap-6 text-xs">
                <Link to="/about" className="text-slate-400 hover:text-white transition-colors">About Us</Link>
                <Link to="/contact" className="text-slate-400 hover:text-cyan-400 transition-colors flex items-center gap-1.5">
                  <Mail className="w-3 h-3" />Contact
                </Link>
                <a href="tel:+919876543210" className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full hover:bg-emerald-500/30 transition-colors">
                  <Phone className="w-3 h-3" />
                  <span className="font-medium">24/7 Support</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Main Navbar */}
        <nav 
          className={`w-full transition-all duration-300 ${
            isScrolled 
              ? 'bg-white/95 backdrop-blur-xl shadow-lg shadow-slate-900/5 border-b border-slate-100' 
              : 'bg-white'
          }`}
        >
          <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12">
            <div className={`flex items-center justify-between transition-all duration-300 ${isScrolled ? 'h-16' : 'h-[68px]'}`}>
              {/* Logo */}
              <Link to="/" className="flex items-center gap-3 group flex-shrink-0">
                <div className={`bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/30 transition-all duration-300 ${isScrolled ? 'w-10 h-10' : 'w-11 h-11'}`}>
                  <Rocket className={`text-white transition-all duration-300 ${isScrolled ? 'w-5 h-5' : 'w-6 h-6'}`} />
                </div>
                <div className="flex flex-col">
                  <span className={`font-extrabold tracking-tight leading-none transition-all duration-300 ${isScrolled ? 'text-lg' : 'text-xl'}`}>
                    <span className="text-slate-900">Career</span>
                    <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">Pilot</span>
                  </span>
                  <span className={`text-[10px] text-slate-400 font-medium tracking-wider uppercase hidden sm:block transition-all duration-300 ${isScrolled ? 'opacity-0 h-0' : 'opacity-100 h-auto'}`}>
                    Navigate Your Future
                  </span>
                </div>
              </Link>

              {/* Center Navigation - Desktop */}
              <div className="hidden xl:flex items-center">
                <div className={`flex items-center gap-1 bg-slate-50 border border-slate-200/60 transition-all duration-300 ${isScrolled ? 'rounded-full px-1.5 py-1' : 'rounded-2xl p-1.5'}`}>
                  {navItems.map((item) => (
                    <Link 
                      key={item.to}
                      to={item.to} 
                      className={`flex items-center gap-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                        isScrolled ? 'px-3 py-2' : 'px-4 py-2.5'
                      } ${
                        isActive(item.to) 
                          ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md' 
                          : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                      }`}
                    >
                      <span className={isActive(item.to) ? 'text-white' : 'text-slate-400'}>{item.icon}</span>
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className="px-1.5 py-0.5 text-[9px] font-bold bg-gradient-to-r from-rose-500 to-orange-500 text-white rounded-full">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              </div>

              {/* Right Side - Desktop */}
              <div className="hidden lg:flex items-center gap-3">
                {/* AI Guide Button */}
                <Link 
                  to="/ai-chat" 
                  className={`flex items-center gap-2 bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 text-white rounded-xl font-semibold text-sm shadow-lg shadow-purple-500/25 hover:shadow-xl hover:shadow-purple-500/40 transition-all duration-200 ${isScrolled ? 'px-4 py-2' : 'px-5 py-2.5'}`}
                >
                  <Bot className="w-4 h-4" />
                  <span>AI Guide</span>
                  <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                </Link>

                {isAuthenticated && user ? (
                  <div className="relative" onMouseEnter={() => setShowUserMenu(true)} onMouseLeave={() => setShowUserMenu(false)}>
                    <button className={`flex items-center gap-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-all duration-200 ${isScrolled ? 'p-1 pr-2' : 'p-1.5 pr-3'}`}>
                      <div className="relative">
                        <div className={`bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-semibold shadow-md transition-all ${isScrolled ? 'w-8 h-8 text-sm' : 'w-9 h-9'}`}>
                          {user.firstName ? user.firstName.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                        </div>
                        <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></span>
                      </div>
                      <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${showUserMenu ? 'rotate-180' : ''}`} />
                    </button>
                    
                    <AnimatePresence>
                      {showUserMenu && (
                        <motion.div 
                          initial={{ opacity: 0, y: 8 }} 
                          animate={{ opacity: 1, y: 0 }} 
                          exit={{ opacity: 0, y: 8 }} 
                          transition={{ duration: 0.15 }} 
                          className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden"
                        >
                          <div className="px-4 py-3 bg-gradient-to-r from-indigo-500 to-purple-600">
                            <p className="font-semibold text-white">{user.firstName ? `${user.firstName} ${user.lastName || ''}` : 'User'}</p>
                            <p className="text-sm text-white/70 truncate">{user.email}</p>
                          </div>
                          <div className="p-2">
                            {isAdminRole(user.role) && (
                              <Link to="/admin" className="flex items-center gap-3 px-3 py-2.5 text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors mb-1">
                                <Shield className="w-4 h-4" />
                                <span className="font-medium text-sm">Admin Dashboard</span>
                              </Link>
                            )}
                            <Link to="/profile" className="flex items-center gap-3 px-3 py-2.5 text-slate-700 hover:bg-slate-50 rounded-xl transition-colors">
                              <User className="w-4 h-4 text-slate-400" />
                              <span className="text-sm">My Profile</span>
                            </Link>
                            <Link to="/settings" className="flex items-center gap-3 px-3 py-2.5 text-slate-700 hover:bg-slate-50 rounded-xl transition-colors">
                              <Settings className="w-4 h-4 text-slate-400" />
                              <span className="text-sm">Settings</span>
                            </Link>
                          </div>
                          <div className="border-t border-slate-100 p-2">
                            <button onClick={() => { logout(); navigate('/'); setShowUserMenu(false); }} className="flex items-center gap-3 px-3 py-2.5 text-rose-600 hover:bg-rose-50 rounded-xl transition-colors w-full">
                              <LogOut className="w-4 h-4" />
                              <span className="text-sm font-medium">Logout</span>
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Link to="/login" className={`flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-medium text-sm transition-colors rounded-lg hover:bg-slate-100 ${isScrolled ? 'px-3 py-2' : 'px-4 py-2.5'}`}>
                      <LogIn className="w-4 h-4" />
                      <span>Login</span>
                    </Link>
                    <Link to="/register" className={`flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-medium text-sm transition-all duration-200 shadow-lg hover:shadow-xl ${isScrolled ? 'px-4 py-2' : 'px-5 py-2.5'}`}>
                      <span>Get Started</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                )}
              </div>

              {/* Tablet Navigation */}
              <div className="hidden lg:flex xl:hidden items-center gap-1 flex-1 justify-center mx-4">
                {navItems.slice(0, 4).map((item) => (
                  <Link 
                    key={item.to} 
                    to={item.to} 
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      isActive(item.to) 
                        ? 'text-indigo-600 bg-indigo-50' 
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>

              {/* Mobile Buttons */}
              <div className="flex items-center gap-2 lg:hidden">
                <Link to="/ai-chat" className="p-2.5 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl shadow-lg">
                  <Bot className="w-5 h-5" />
                </Link>
                <button 
                  onClick={() => setIsOpen(!isOpen)} 
                  className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors"
                  aria-label={isOpen ? 'Close menu' : 'Open menu'}
                >
                  {isOpen ? <X className="w-6 h-6 text-slate-700" /> : <Menu className="w-6 h-6 text-slate-700" />}
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Menu */}
          <AnimatePresence>
            {isOpen && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: 'auto' }} 
                exit={{ opacity: 0, height: 0 }} 
                transition={{ duration: 0.2 }} 
                className="xl:hidden border-t border-slate-100 bg-white overflow-hidden"
              >
                <div className="px-4 py-4 max-h-[75vh] overflow-y-auto">
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    {navItems.map((item) => (
                      <Link 
                        key={item.to}
                        to={item.to} 
                        onClick={closeMobileMenu} 
                        className={`flex items-center gap-2.5 px-3 py-3 rounded-xl transition-all ${
                          isActive(item.to) 
                            ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white' 
                            : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <span className={isActive(item.to) ? 'text-white' : 'text-slate-400'}>{item.icon}</span>
                        <span className="font-medium text-sm">{item.label}</span>
                        {item.badge && <span className="px-1.5 py-0.5 text-[8px] font-bold bg-gradient-to-r from-rose-500 to-orange-500 text-white rounded-full">{item.badge}</span>}
                      </Link>
                    ))}
                    <Link to="/accommodation/rentmate" onClick={closeMobileMenu} className={`flex items-center gap-2.5 px-3 py-3 rounded-xl transition-colors ${isActive('/accommodation/rentmate') ? 'bg-pink-50 text-pink-600' : 'bg-slate-50 text-slate-700 hover:bg-slate-100'}`}>
                      <Heart className="w-4 h-4 text-pink-500" />
                      <span className="font-medium text-sm">RentMate</span>
                      <span className="px-1.5 py-0.5 text-[8px] font-bold bg-pink-500 text-white rounded-full">NEW</span>
                    </Link>
                  </div>
                  
                  <div className="flex gap-4 px-1 py-3 border-t border-slate-100">
                    <Link to="/about" onClick={closeMobileMenu} className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">About</Link>
                    <Link to="/contact" onClick={closeMobileMenu} className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">Contact</Link>
                    <a href="tel:+919876543210" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">Support</a>
                  </div>
                  
                  <div className="pt-4 border-t border-slate-100">
                    {isAuthenticated && user ? (
                      <>
                        <div className="flex items-center gap-3 px-2 py-3 mb-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold shadow-md">
                            {user.firstName ? user.firstName.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-slate-800 text-sm">{user.firstName ? `${user.firstName} ${user.lastName || ''}` : 'User'}</p>
                            <p className="text-xs text-slate-500 truncate">{user.email}</p>
                          </div>
                        </div>
                        {isAdminRole(user.role) && (
                          <Link to="/admin" onClick={closeMobileMenu} className="flex items-center gap-3 px-3 py-2.5 text-indigo-700 bg-indigo-50 rounded-xl mb-2">
                            <Shield className="w-4 h-4" />
                            <span className="font-medium text-sm">Admin Dashboard</span>
                          </Link>
                        )}
                        <div className="flex gap-2">
                          <Link to="/profile" onClick={closeMobileMenu} className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-slate-700 bg-slate-100 rounded-xl font-medium text-sm hover:bg-slate-200 transition-colors">
                            <User className="w-4 h-4" />Profile
                          </Link>
                          <button onClick={() => { logout(); navigate('/'); closeMobileMenu(); }} className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-rose-600 bg-rose-50 rounded-xl font-medium text-sm hover:bg-rose-100 transition-colors">
                            <LogOut className="w-4 h-4" />Logout
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="flex gap-2">
                        <Link to="/login" onClick={closeMobileMenu} className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-slate-700 bg-slate-100 rounded-xl font-medium text-sm hover:bg-slate-200 transition-colors">
                          <LogIn className="w-4 h-4" />Login
                        </Link>
                        <Link to="/register" onClick={closeMobileMenu} className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-xl font-medium text-sm hover:bg-slate-800 transition-colors">
                          Get Started<ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </header>

      {/* Spacer */}
      <div className={`transition-all duration-300 ${hideTopBar ? 'h-16 lg:h-16' : 'h-16 lg:h-[108px]'}`} />
    </>
  );
};

export default Navbar;
