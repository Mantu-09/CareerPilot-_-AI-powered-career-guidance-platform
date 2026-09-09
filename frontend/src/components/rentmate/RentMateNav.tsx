import React, { useEffect, useState, useCallback } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Compass, Heart, UserPlus, MessageSquare, UserCircle } from 'lucide-react';
import { connectionApi, chatApi } from '../../services/rentmateApi';
import { useAuth } from '../../context/AuthContext';
import { useRoommateProfile } from '../../hooks/useRoommateProfile';

// ============================================
// RentMateNav — Sticky sub-navigation
// Add as FIRST child of every /rentmate/* page
// "My Profile" tab is shown only to users who
// have already created a RentMate profile.
// ============================================

interface BadgeCounts {
  requests: number;
  messages: number;
}

const BASE_TABS = [
  { label: 'Discover',    path: '/rentmate/discover',    icon: Compass },
  { label: 'My Matches',  path: '/rentmate/matches',     icon: Heart },
  { label: 'Requests',    path: '/rentmate/requests',    icon: UserPlus,    badgeKey: 'requests' as const },
  { label: 'Messages',    path: '/rentmate/chat',        icon: MessageSquare, badgeKey: 'messages' as const },
];

const MY_PROFILE_TAB = {
  label: 'My Profile',
  path: '/rentmate/my-profile',
  icon: UserCircle,
};

const RentMateNav: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const { hasProfile } = useRoommateProfile();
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
    if (path === '/rentmate/my-profile') {
      return location.pathname === '/rentmate/my-profile' || location.pathname === '/rentmate/edit-profile';
    }
    return location.pathname === path;
  };

  // Build tab list — "My Profile" appended only when user has a profile
  const tabs = hasProfile === true ? [...BASE_TABS, MY_PROFILE_TAB] : BASE_TABS;

  return (
    <div className="sticky top-[72px] z-40 bg-white dark:bg-gray-800/95 dark:bg-gray-900/95 backdrop-blur-sm border-b dark:border-gray-700 border-slate-200 dark:border-gray-700 mb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-1 overflow-x-auto scrollbar-none" aria-label="RentMate navigation">
          {tabs.map((tab) => {
            const active = isActive(tab.path);
            const badgeKey = ('badgeKey' in tab ? (tab as any).badgeKey : undefined) as keyof BadgeCounts | undefined;
            const badgeCount = badgeKey ? badges[badgeKey] : 0;

            // "My Profile" tab gets a special indigo pill style to stand out
            const isMyProfile = tab.path === '/rentmate/my-profile';

            return (
              <NavLink
                key={tab.path}
                to={tab.path}
                className={`relative flex items-center gap-2 px-4 py-3.5 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px ${
                  isMyProfile && !active
                    ? 'border-transparent text-indigo-500 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:border-indigo-300'
                    : active
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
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
