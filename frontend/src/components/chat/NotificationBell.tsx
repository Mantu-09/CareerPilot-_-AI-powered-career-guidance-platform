import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, BellOff, Check, CheckCheck, Clock, Trophy, RefreshCw, MessageSquare } from 'lucide-react';
import {
  AppNotification,
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../../services/aiApi';

// ─── Props ────────────────────────────────────────────────────────────────────

export interface NotificationBellProps {
  isAuthenticated: boolean;
  onAskAI: (prompt: string) => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const POLL_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

function timeAgo(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days = Math.floor(diff / 86_400_000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

const TYPE_ICONS: Record<string, React.ReactNode> = {
  deadline_alert: <Clock className="w-4 h-4 text-orange-500" />,
  re_engagement: <MessageSquare className="w-4 h-4 text-blue-500" />,
  study_reminder: <Trophy className="w-4 h-4 text-purple-500" />,
};

const TYPE_BG: Record<string, string> = {
  deadline_alert: 'bg-orange-50 dark:bg-orange-900/20 border-orange-100 dark:border-orange-800/30',
  re_engagement: 'bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-800/30',
  study_reminder: 'bg-purple-50 dark:bg-purple-900/20 border-purple-100 dark:border-purple-800/30',
};

// ─── Component ────────────────────────────────────────────────────────────────

const NotificationBell: React.FC<NotificationBellProps> = ({ isAuthenticated, onAskAI }) => {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Fetch ───────────────────────────────────────────────────────────────────
  const loadNotifications = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    const data = await fetchNotifications();
    if (data) {
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    }
    setLoading(false);
  }, [isAuthenticated]);

  // On mount + polling
  useEffect(() => {
    if (!isAuthenticated) return;
    loadNotifications();
    pollRef.current = setInterval(loadNotifications, POLL_INTERVAL_MS);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [isAuthenticated, loadNotifications]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // ── Actions ─────────────────────────────────────────────────────────────────
  const handleMarkRead = async (notif: AppNotification) => {
    if (notif.is_read) return;
    await markNotificationRead(notif.id);
    setNotifications((prev) => prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n)));
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const handleMarkAllRead = async () => {
    await markAllNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);
  };

  const handleAskAI = (notif: AppNotification) => {
    handleMarkRead(notif);
    setOpen(false);
    if (notif.action_prompt) {
      onAskAI(notif.action_prompt);
    }
  };

  // Don't render for unauthenticated users
  if (!isAuthenticated) return null;

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        id="notification-bell-btn"
        onClick={() => setOpen((o) => !o)}
        className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400"
        title="Notifications"
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
      >
        {unreadCount > 0 ? (
          <Bell className="w-5 h-5 text-gray-600 dark:text-gray-300" />
        ) : (
          <BellOff className="w-5 h-5" />
        )}
        {/* Unread badge */}
        <AnimatePresence>
          {unreadCount > 0 && (
            <motion.span
              key="badge"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1 shadow"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      {/* Dropdown Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 z-50 overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b dark:border-gray-700">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                <span className="font-semibold text-sm text-gray-800 dark:text-white">Notifications</span>
                {unreadCount > 0 && (
                  <span className="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs font-bold px-2 py-0.5 rounded-full">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={loadNotifications}
                  className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-400"
                  title="Refresh"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                </button>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="flex items-center gap-1 px-2 py-1 text-xs text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/30 dark:bg-primary-900/30 dark:hover:bg-primary-900/20 rounded-lg transition-colors font-medium"
                    title="Mark all as read"
                  >
                    <CheckCheck className="w-3 h-3" />
                    All read
                  </button>
                )}
              </div>
            </div>

            {/* List */}
            <div className="max-h-[400px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="py-12 text-center">
                  <Bell className="w-8 h-8 text-gray-300 dark:text-gray-600 dark:text-gray-400 mx-auto mb-3" />
                  <p className="text-sm text-gray-500 dark:text-gray-400">No notifications yet</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400 mt-1">
                    We'll alert you about exam deadlines here
                  </p>
                </div>
              ) : (
                <div className="divide-y dark:divide-gray-700">
                  {notifications.map((notif) => (
                    <motion.div
                      key={notif.id}
                      layout
                      className={`px-4 py-3 cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700/50 ${
                        !notif.is_read ? 'bg-blue-50 dark:bg-blue-900/30/40 dark:bg-blue-900/10' : ''
                      }`}
                      onClick={() => handleMarkRead(notif)}
                    >
                      <div className="flex items-start gap-3">
                        {/* Icon */}
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 border dark:border-gray-700 ${
                            TYPE_BG[notif.type] || 'bg-gray-50 dark:bg-gray-700 border-gray-100 dark:border-gray-600'
                          }`}
                        >
                          {TYPE_ICONS[notif.type] || <Bell className="w-4 h-4 text-gray-400" />}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className={`text-sm font-semibold leading-snug ${notif.is_read ? 'text-gray-600 dark:text-gray-400' : 'text-gray-800 dark:text-white'}`}>
                              {notif.title}
                            </p>
                            {!notif.is_read && (
                              <span className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full mt-1.5" />
                            )}
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">
                            {notif.message}
                          </p>
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-[10px] text-gray-400 dark:text-gray-500 dark:text-gray-400">
                              {timeAgo(notif.created_at)}
                            </span>
                            <div className="flex items-center gap-1">
                              {notif.action_prompt && (
                                <button
                                  id={`notif-ask-ai-${notif.id}`}
                                  onClick={(e) => { e.stopPropagation(); handleAskAI(notif); }}
                                  className="flex items-center gap-1 px-2 py-0.5 bg-primary-600 hover:bg-primary-700 text-white text-[10px] font-semibold rounded-lg transition-colors"
                                >
                                  Ask AI ↗
                                </button>
                              )}
                              {!notif.is_read && (
                                <button
                                  onClick={(e) => { e.stopPropagation(); handleMarkRead(notif); }}
                                  className="p-1 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-lg transition-colors text-gray-400"
                                  title="Mark read"
                                >
                                  <Check className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="px-4 py-2 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                <p className="text-[10px] text-gray-400 dark:text-gray-500 dark:text-gray-400 text-center">
                  Notifications auto-expire after 30 days · Deadline alerts run daily at 9:00 AM IST
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationBell;
