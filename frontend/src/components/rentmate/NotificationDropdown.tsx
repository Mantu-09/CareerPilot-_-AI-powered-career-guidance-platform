import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, UserPlus, Check, MessageSquare, Star, CheckCheck } from 'lucide-react';
import { notificationApi } from '../../services/rentmateApi';
import type { AppNotification } from '../../types/rentmate';
import { useAuth } from '../../context/AuthContext';
import useSocket from '../../hooks/useSocket';

// ============================================
// NotificationDropdown — Bell icon with dropdown
// Notifications: real-time via Socket.io + initial load via REST
// ============================================

const typeIcons: Record<string, React.ReactNode> = {
  'connection:request_received': <UserPlus size={16} className="text-indigo-500" />,
  'connection:accepted': <Check size={16} className="text-emerald-500" />,
  'message:new': <MessageSquare size={16} className="text-cyan-500" />,
  'match:new': <Star size={16} className="text-amber-500" />,
};

const timeAgo = (date: string): string => {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return new Date(date).toLocaleDateString();
};

const getNotificationLink = (notification: AppNotification): string => {
  const meta = notification.metadata || {};
  switch (notification.type) {
    case 'connection:request_received':
      return '/rentmate/requests';
    case 'connection:accepted':
      return '/rentmate/requests';
    case 'message:new':
      return meta.conversation_id ? `/rentmate/chat/${meta.conversation_id}` : '/rentmate/chat';
    case 'match:new':
      return '/rentmate/matches';
    default:
      return '/rentmate/discover';
  }
};

const NotificationDropdown: React.FC = () => {
  const { isAuthenticated, token, user } = useAuth();
  // Socket.IO is only supported by the study-groups service.
  // The main API (careerpilot-apii) is a monolith without Socket.IO,
  // so we keep enabled:false here to avoid WebSocket spam in console.
  const { socket, isConnected } = useSocket({ enabled: false });
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [shake, setShake] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const prevCountRef = useRef(0);

  // ── Initial REST load: fetch existing notifications on mount ──────────────
  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchInitial = async () => {
      const result = await notificationApi.getUnreadCount();
      if (result.success && result.data) {
        const count = (result.data as { unread_count: number }).unread_count;
        setUnreadCount(count);
        prevCountRef.current = count;
      }
    };

    fetchInitial();
    // No setInterval — real-time updates come via Socket.io
  }, [isAuthenticated]);

  // ── Socket.io: real-time notification listeners ───────────────────────────
  useEffect(() => {
    if (!socket || !isConnected || !user || !token) return;

    // Authenticate socket so server adds us to `user:{userId}` room
    // (join:user is already emitted by useSocket hook on connect,
    //  but authenticate also triggers unread count push from server)
    socket.emit('authenticate', token);

    // ── notification:new — a new notification arrived ────────────────────
    const handleNew = (notif: AppNotification) => {
      setNotifications(prev => {
        // Avoid duplicates
        if (prev.some(n => n.id === notif.id)) return prev;
        return [notif, ...prev];
      });

      // Increment badge and trigger shake animation
      setUnreadCount(prev => {
        const next = prev + 1;
        prevCountRef.current = next;
        return next;
      });
      setShake(true);
      setTimeout(() => setShake(false), 1000);
    };

    // ── notification:unread_count — server-authoritative count sync ───────
    const handleCount = ({ count }: { count: number }) => {
      if (count !== prevCountRef.current) {
        if (count > prevCountRef.current) {
          setShake(true);
          setTimeout(() => setShake(false), 1000);
        }
        prevCountRef.current = count;
        setUnreadCount(count);
      }
    };

    socket.on('notification:new', handleNew);
    socket.on('notification:unread_count', handleCount);

    return () => {
      socket.off('notification:new', handleNew);
      socket.off('notification:unread_count', handleCount);
    };
  }, [socket, isConnected, user, token]);

  // ── Fetch full list when dropdown opens ───────────────────────────────────
  useEffect(() => {
    if (!isOpen || !isAuthenticated) return;

    const fetchNotifications = async () => {
      const result = await notificationApi.getNotifications(1, 10);
      if (result.success && result.data) {
        const data = result.data as { notifications: AppNotification[]; unread_count: number };
        setNotifications(data.notifications);
        setUnreadCount(data.unread_count);
        prevCountRef.current = data.unread_count;
      }
    };

    fetchNotifications();
  }, [isOpen, isAuthenticated]);

  // ── Close on click outside ────────────────────────────────────────────────
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAllRead = async () => {
    await notificationApi.markAllRead();
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    setUnreadCount(0);
    prevCountRef.current = 0;
    // Server will also emit notification:unread_count → 0 via Socket.io
  };

  const handleMarkRead = async (id: string) => {
    await notificationApi.markRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    setUnreadCount(prev => {
      const next = Math.max(0, prev - 1);
      prevCountRef.current = next;
      return next;
    });
    // Server will emit updated count via Socket.io
  };

  if (!isAuthenticated) return null;

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        animate={shake ? { rotate: [0, -10, 10, -10, 10, 0] } : {}}
        transition={{ duration: 0.5 }}
        className="relative p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        aria-label="Notifications"
      >
        <Bell size={20} className="text-slate-600 dark:text-slate-300" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </motion.button>

      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-gray-700 overflow-hidden z-50"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 dark:text-white">Notifications</h3>
                {/* Socket connection status indicator */}
                <span
                  title={isConnected ? 'Real-time active' : 'Connecting...'}
                  className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                    isConnected ? 'bg-emerald-500' : 'bg-amber-400 animate-pulse'
                  }`}
                />
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 flex items-center gap-1"
                >
                  <CheckCheck size={14} />
                  Mark all read
                </button>
              )}
            </div>

            {/* Notification List */}
            <div className="max-h-[400px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="py-12 text-center">
                  <Bell size={32} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
                  <p className="text-sm text-slate-500 dark:text-slate-400">No notifications yet</p>
                </div>
              ) : (
                notifications.map((n) => (
                  <Link
                    key={n.id}
                    to={getNotificationLink(n)}
                    onClick={() => {
                      if (!n.is_read) handleMarkRead(n.id);
                      setIsOpen(false);
                    }}
                    className={`flex items-start gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-gray-700/50 transition-colors border-b border-slate-50 dark:border-gray-700/50 ${
                      !n.is_read ? 'bg-indigo-50/50 dark:bg-indigo-900/10 border-l-2 border-l-indigo-500' : ''
                    }`}
                  >
                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                      {typeIcons[n.type] || <Bell size={16} className="text-slate-400" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm ${!n.is_read ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'}`}>
                        {n.title}
                      </p>
                      {n.body && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">{n.body}</p>
                      )}
                      <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">{timeAgo(n.created_at)}</p>
                    </div>
                  </Link>
                ))
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <Link
                to="/rentmate/notifications"
                onClick={() => setIsOpen(false)}
                className="block text-center py-3 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:bg-slate-50 dark:hover:bg-gray-700/50 transition-colors border-t border-slate-100 dark:border-gray-700"
              >
                View all notifications
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationDropdown;
