import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { notificationApi } from '../../services/rentmateApi';
import { prefetchRoute } from '../../App';

// ── SVG icon pairs (outline = inactive, fill = active) ───────────────────────

const HomeIcon = ({ filled }: { filled: boolean }) =>
  filled ? (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor">
      <path d="M10.707 2.293a1 1 0 0 1 1.414 0l9 9A1 1 0 0 1 20 13h-1v7a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-4h-2v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-7H4a1 1 0 0 1-.707-1.707l9-9Z" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m3 12 2-2m0 0 7-7 7 7M5 10v10a1 1 0 0 0 1 1h3m10-11 2 2m-2-2v10a1 1 0 0 1-1 1h-3m-6 0a1 1 0 0 0 1-1v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4a1 1 0 0 0 1 1m-6 0h6" />
    </svg>
  );

const ChatIcon = ({ filled }: { filled: boolean }) =>
  filled ? (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor">
      <path d="M12 2C6.477 2 2 6.284 2 11.5c0 2.34.923 4.475 2.438 6.063L3 21.5l4.563-1.438A10.51 10.51 0 0 0 12 21c5.523 0 10-4.284 10-9.5S17.523 2 12 2Z" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-5l-5 5v-5Z" />
    </svg>
  );

const CalendarIcon = ({ filled }: { filled: boolean }) =>
  filled ? (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor">
      <path fillRule="evenodd" d="M6.75 2.25A.75.75 0 0 1 7.5 3v1.5h9V3A.75.75 0 0 1 18 3v1.5h.75a3 3 0 0 1 3 3v11.25a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3H6V3a.75.75 0 0 1 .75-.75Zm13.5 9a1.5 1.5 0 0 0-1.5-1.5H5.25a1.5 1.5 0 0 0-1.5 1.5v7.5a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5v-7.5Z" clipRule="evenodd" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
    </svg>
  );

const DashboardIcon = ({ filled }: { filled: boolean }) =>
  filled ? (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor">
      <path d="M3 3h8v8H3V3Zm0 10h8v8H3v-8Zm10-10h8v8h-8V3Zm0 10h8v8h-8v-8Z" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <rect x="3" y="3" width="7" height="7" rx="1" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="14" y="3" width="7" height="7" rx="1" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="3" y="14" width="7" height="7" rx="1" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="14" y="14" width="7" height="7" rx="1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );

const ProfileIcon = ({ filled }: { filled: boolean }) =>
  filled ? (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor">
      <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z" clipRule="evenodd" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
    </svg>
  );

// ── Tab definitions ────────────────────────────────────────────────────────────

interface Tab {
  to: string;
  label: string;
  Icon: React.FC<{ filled: boolean }>;
  showBadge?: boolean;
}

const TABS: Tab[] = [
  { to: '/',             label: 'Home',      Icon: HomeIcon      },
  { to: '/ai-chat',      label: 'AI Chat',   Icon: ChatIcon, showBadge: true },
  { to: '/exam-calendar',label: 'Exams',     Icon: CalendarIcon  },
  { to: '/dashboard',    label: 'Dashboard', Icon: DashboardIcon },
  { to: '/profile',      label: 'Profile',   Icon: ProfileIcon   },
];

// Routes where the nav should be hidden entirely
const HIDE_PREFIXES = [
  '/admin',
  '/teacher',
  '/counselor',
  '/pg-owner',
  '/papers/exam',
  '/rentmate/chat',
  '/plan/',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/profile/complete',
];

// ── Component ─────────────────────────────────────────────────────────────────

const MobileBottomNav: React.FC = () => {
  const { pathname } = useLocation();
  const { isAuthenticated } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [pressedTab, setPressedTab] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fetch unread notification count (polls every 60s)
  const fetchUnread = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const result = await notificationApi.getUnreadCount();
      if (result.success && result.data) {
        const count = (result.data as { unread_count: number }).unread_count;
        setUnreadCount(count);
      }
    } catch {
      // non-fatal — badge just won't show
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchUnread();
    intervalRef.current = setInterval(fetchUnread, 60_000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchUnread]);

  // Hide on portal / auth / public-only routes
  if (HIDE_PREFIXES.some((p) => pathname.startsWith(p))) return null;

  const isActive = (to: string) =>
    to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(to + '/');

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      {/* Glassmorphism container */}
      <div className="bg-white dark:bg-gray-800/95 dark:bg-gray-900/95 backdrop-blur-xl border-t dark:border-gray-700 border-gray-200 dark:border-gray-700/80 dark:border-gray-700/80 shadow-[0_-4px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_-4px_24px_rgba(0,0,0,0.4)]">
        <div className="flex items-stretch justify-around h-[60px]">
          {TABS.map(({ to, label, Icon, showBadge }) => {
            const active = isActive(to);
            const badgeCount = showBadge ? unreadCount : 0;

            return (
              <Link
                key={to}
                to={to}
                id={`mobile-nav-${label.toLowerCase().replace(/\s+/g, '-')}`}
                aria-label={label}
                aria-current={active ? 'page' : undefined}
                onMouseEnter={() => prefetchRoute(to)}
                onTouchStart={() => prefetchRoute(to)}
                onPointerDown={() => setPressedTab(to)}
                onPointerUp={() => setPressedTab(null)}
                onPointerLeave={() => setPressedTab(null)}
                className="relative flex flex-col items-center justify-center flex-1 gap-0.5 py-2 touch-manipulation select-none outline-none"
              >
                {/* Active pill background */}
                <AnimatePresence>
                  {active && (
                    <motion.span
                      layoutId="active-pill"
                      initial={{ opacity: 0, scale: 0.7 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.7 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                      className="absolute inset-x-3 top-1.5 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-900/40"
                    />
                  )}
                </AnimatePresence>

                {/* Press ripple */}
                {pressedTab === to && (
                  <span className="absolute inset-0 rounded-xl bg-gray-100 dark:bg-gray-700 opacity-60 pointer-events-none" />
                )}

                {/* Icon + badge */}
                <motion.div
                  className="relative z-10"
                  animate={active ? { scale: 1.1 } : { scale: pressedTab === to ? 0.92 : 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                >
                  <span className={active ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 dark:text-gray-500 dark:text-gray-400'}>
                    <Icon filled={active} />
                  </span>

                  {/* Notification badge */}
                  {badgeCount > 0 && (
                    <motion.span
                      key={badgeCount}
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="absolute -top-1.5 -right-2 min-w-[16px] h-4 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center px-1 leading-none shadow-sm"
                    >
                      {badgeCount > 99 ? '99+' : badgeCount}
                    </motion.span>
                  )}
                </motion.div>

                {/* Label */}
                <span
                  className={`relative z-10 text-[10px] leading-tight font-medium transition-colors duration-150 ${
                    active
                      ? 'text-indigo-600 dark:text-indigo-400 font-semibold'
                      : 'text-gray-400 dark:text-gray-500 dark:text-gray-400'
                  }`}
                >
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default MobileBottomNav;
