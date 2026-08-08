import React, { useEffect, useState, useCallback } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Compass, Heart, UserPlus, MessageSquare } from 'lucide-react';
import { connectionApi, chatApi } from '../../services/rentmateApi';
import { useAuth } from '../../context/AuthContext';

// ============================================
// RentMateNav — Sticky sub-navigation
// Add as FIRST child of every /rentmate/* page
// ============================================

interface BadgeCounts {
  requests: number;
  messages: number;
}

const NAV_TABS = [
  { label: 'Discover', path: '/rentmate/discover', icon: Compass },
  { label: 'My Matches', path: '/rentmate/matches', icon: Heart },
  { label: 'Requests', path: '/rentmate/requests', icon: UserPlus, badgeKey: 'requests' as const },
  { label: 'Messages', path: '/rentmate/chat', icon: MessageSquare, badgeKey: 'messages' as const },
];

const RentMateNav: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const [badges, setBadges] = useState<BadgeCounts>({ requests: 0, messages: 0 });

  const fetchBadges = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const [reqResult, chatResult] = await Promise.allSettled([
        connectionApi.getReceivedRequests(),
        chatApi.getConversations(),
      ]);

      let pendingCount = 0;
      if (reqResult.status === 'fulfilled' && reqResult.value.success) {
        const reqs = (reqResult.value.data as any[]) || [];
        pendingCount = reqs.filter((r: any) => r.status === 'pending').length;
      }

      let unreadCount = 0;
      if (chatResult.status === 'fulfilled' && chatResult.value.success) {
        const convData = chatResult.value.data as any;
        const convs: any[] = Array.isArray(convData) ? convData : convData?.conversations || [];
        unreadCount = convs.reduce((sum: number, c: any) => sum + (c.unread_count || 0), 0);
      }

      setBadges({ requests: pendingCount, messages: unreadCount });
    } catch {
      // silently ignore badge fetch errors
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchBadges();
    // Re-fetch every 60s for badge freshness
    const interval = setInterval(fetchBadges, 60_000);
    return () => clearInterval(interval);
  }, [fetchBadges]);

  const isActive = (path: string) => {
    if (path === '/rentmate/chat') {
      return location.pathname.startsWith('/rentmate/chat');
    }
    return location.pathname === path;
  };

  return (
    <div className="sticky top-[72px] z-40 bg-white dark:bg-gray-800/95 dark:bg-gray-900/95 backdrop-blur-sm border-b dark:border-gray-700 border-slate-200 dark:border-gray-700 mb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-1 overflow-x-auto scrollbar-none" aria-label="RentMate navigation">
          {NAV_TABS.map((tab) => {
            const active = isActive(tab.path);
            const badgeCount = tab.badgeKey ? badges[tab.badgeKey] : 0;
            return (
              <NavLink
                key={tab.path}
                to={tab.path}
                className={`relative flex items-center gap-2 px-4 py-3.5 text-sm font-medium whitespace-nowrap transition-colors border-b dark:border-gray-700-2 -mb-px ${
                  active
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 dark:text-slate-300 dark:hover:text-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600'
                }`}
              >
                <tab.icon size={16} className="flex-shrink-0" />
                <span>{tab.label}</span>
                {badgeCount > 0 && (
                  <span className="min-w-[18px] h-[18px] text-[10px] font-bold bg-rose-500 text-white rounded-full flex items-center justify-center px-1 leading-none">
                    {badgeCount > 99 ? '99+' : badgeCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default RentMateNav;
