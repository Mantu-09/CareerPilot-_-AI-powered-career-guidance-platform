import React, { useRef, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, MessageSquare, Pin, Clock, Trash2, BarChart2, RefreshCw, Bot } from 'lucide-react';
import { ChatSession } from '../../types/chat';

// ─── Props ────────────────────────────────────────────────────────────────────

export interface ChatSidebarProps {
  sessions: ChatSession[];
  activeSessionId: string | null;
  isOpen: boolean;
  isMobileOpen: boolean;
  onNewChat: () => void;
  onSelectSession: (session: ChatSession) => void;
  onPinSession: (id: string, e: React.MouseEvent) => void;
  onDeleteSession: (id: string, e: React.MouseEvent) => void;
  onCloseMobile: () => void;
  formatTimestamp: (d: Date) => string;
  onRefreshSessions?: () => Promise<void>;
}

// ─── SessionItem ──────────────────────────────────────────────────────────────

interface SessionItemProps {
  session: ChatSession;
  isActive: boolean;
  onLoad: (s: ChatSession) => void;
  onPin: (id: string, e: React.MouseEvent) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  formatTimestamp: (d: Date) => string;
}

const SessionItem: React.FC<SessionItemProps> = ({
  session,
  isActive,
  onLoad,
  onPin,
  onDelete,
  formatTimestamp,
}) => (
  <div
    className={`group relative w-full text-left px-3 py-2.5 rounded-lg cursor-pointer transition-colors duration-150 ${
      isActive
        ? 'bg-[#2a2a2a] text-white'
        : 'text-gray-400 hover:bg-[#1e1e1e] hover:text-gray-200'
    }`}
    onClick={() => onLoad(session)}
  >
    <div className="flex items-center justify-between gap-2">
      <p className="text-sm truncate flex-1 leading-snug">{session.title}</p>

      {/* Action buttons — visible on hover */}
      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
        <button
          onClick={(e) => onPin(session.id, e)}
          className="p-1.5 rounded-md hover:bg-[#333] transition-colors"
          title={session.isPinned ? 'Unpin' : 'Pin'}
        >
          <Pin
            className={`w-3.5 h-3.5 ${
              session.isPinned ? 'text-amber-400 fill-amber-400' : 'text-gray-500 dark:text-gray-400'
            }`}
          />
        </button>
        <button
          onClick={(e) => onDelete(session.id, e)}
          className="p-1.5 rounded-md hover:bg-red-900/30 transition-colors"
          title="Delete"
        >
          <Trash2 className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400 hover:text-red-400" />
        </button>
      </div>
    </div>

    <p className="text-[11px] text-gray-600 dark:text-gray-400 mt-0.5 flex items-center gap-1">
      <Clock className="w-2.5 h-2.5" />
      {formatTimestamp(session.timestamp)}
    </p>
  </div>
);

// ─── PullToRefresh ────────────────────────────────────────────────────────────

const PULL_THRESHOLD = 60;

interface PullToRefreshProps {
  onRefresh: () => Promise<void>;
  children: React.ReactNode;
}

const PullToRefresh: React.FC<PullToRefreshProps> = ({ onRefresh, children }) => {
  const [pullDistance, setPullDistance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startYRef = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isPulling = useRef(false);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    if (scrollRef.current && scrollRef.current.scrollTop === 0) {
      startYRef.current = e.touches[0].clientY;
      isPulling.current = true;
    }
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isPulling.current || startYRef.current === null) return;
    const delta = e.touches[0].clientY - startYRef.current;
    if (delta > 0) {
      setPullDistance(Math.min(delta * 0.4, PULL_THRESHOLD + 20));
      if (delta > 8) e.preventDefault();
    }
  }, []);

  const onTouchEnd = useCallback(async () => {
    if (!isPulling.current) return;
    isPulling.current = false;
    startYRef.current = null;
    if (pullDistance >= PULL_THRESHOLD && !refreshing) {
      setPullDistance(PULL_THRESHOLD);
      setRefreshing(true);
      try { await onRefresh(); } finally { setRefreshing(false); setPullDistance(0); }
    } else {
      setPullDistance(0);
    }
  }, [pullDistance, refreshing, onRefresh]);

  const showIndicator = pullDistance > 10 || refreshing;
  const progress = Math.min(pullDistance / PULL_THRESHOLD, 1);

  return (
    <div className="flex-1 overflow-hidden relative flex flex-col">
      <div
        className="flex items-center justify-center overflow-hidden transition-all duration-200 flex-shrink-0"
        style={{ height: showIndicator ? Math.min(pullDistance, PULL_THRESHOLD) : 0 }}
      >
        <div className={`flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 ${refreshing ? 'opacity-100' : 'opacity-70'}`}>
          <RefreshCw
            className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
            style={{ transform: refreshing ? undefined : `rotate(${progress * 360}deg)` }}
          />
          {refreshing ? 'Refreshing...' : progress >= 1 ? 'Release to refresh' : 'Pull to refresh'}
        </div>
      </div>
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        style={{ touchAction: pullDistance > 0 ? 'none' : 'pan-y' }}
      >
        {children}
      </div>
    </div>
  );
};

// ─── SidebarContent ───────────────────────────────────────────────────────────

const SidebarContent: React.FC<Omit<ChatSidebarProps, 'isOpen' | 'isMobileOpen' | 'onCloseMobile'>> = ({
  sessions,
  activeSessionId,
  onNewChat,
  onSelectSession,
  onPinSession,
  onDeleteSession,
  formatTimestamp,
  onRefreshSessions,
}) => {
  const handleRefresh = useCallback(async () => {
    if (onRefreshSessions) await onRefreshSessions();
  }, [onRefreshSessions]);

  const pinned = sessions.filter((s) => s.isPinned);
  const recent = sessions.filter((s) => !s.isPinned);

  const sessionList = (
    <div className="px-2 pb-4 space-y-0.5">
      {/* Pinned */}
      {pinned.length > 0 && (
        <div className="mb-3">
          <p className="text-[10px] font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-widest px-3 mb-1 flex items-center gap-1">
            <Pin className="w-2.5 h-2.5" /> Pinned
          </p>
          {pinned.map((s) => (
            <SessionItem
              key={s.id}
              session={s}
              isActive={activeSessionId === s.id}
              onLoad={onSelectSession}
              onPin={onPinSession}
              onDelete={onDeleteSession}
              formatTimestamp={formatTimestamp}
            />
          ))}
        </div>
      )}

      {/* Recents */}
      {recent.length > 0 && (
        <div>
          <p className="text-[10px] font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-widest px-3 mb-1">
            Recents
          </p>
          {recent.map((s) => (
            <SessionItem
              key={s.id}
              session={s}
              isActive={activeSessionId === s.id}
              onLoad={onSelectSession}
              onPin={onPinSession}
              onDelete={onDeleteSession}
              formatTimestamp={formatTimestamp}
            />
          ))}
        </div>
      )}

      {sessions.length === 0 && (
        <p className="text-xs text-gray-600 dark:text-gray-400 text-center py-10 leading-relaxed">
          No conversations yet
          <br />
          <span className="text-gray-700 dark:text-gray-300">Start chatting below</span>
        </p>
      )}
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-[#0f0f0f]">
      {/* Logo / brand */}
      <div className="px-4 pt-5 pb-3 flex-shrink-0">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-white text-[15px] tracking-tight">CareerPilot</span>
        </div>

        {/* New chat */}
        <button
          id="new-chat-btn"
          onClick={onNewChat}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium
            text-gray-400 hover:text-white hover:bg-[#1e1e1e]
            border dark:border-gray-700 border-[#2a2a2a] hover:border-[#333]
            transition-all duration-150 group"
        >
          <Plus className="w-4 h-4 group-hover:text-white transition-colors" />
          New chat
        </button>
      </div>

      {/* Nav links */}
      <div className="px-2 mb-3 flex-shrink-0 space-y-0.5">
        <button
          onClick={onNewChat}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-500 dark:text-gray-400 hover:text-gray-300 hover:bg-[#1e1e1e] transition-colors"
        >
          <MessageSquare className="w-4 h-4" />
          Chats
        </button>
        <Link
          id="sidebar-dashboard-btn"
          to="/dashboard"
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-500 dark:text-gray-400 hover:text-gray-300 hover:bg-[#1e1e1e] transition-colors"
        >
          <BarChart2 className="w-4 h-4" />
          My Progress
        </Link>
      </div>

      {/* Divider */}
      <div className="mx-4 border-t dark:border-gray-700 border-[#1e1e1e] mb-3 flex-shrink-0" />

      {/* Session list */}
      <div className="flex-1 overflow-hidden flex flex-col min-h-0">
        {onRefreshSessions ? (
          <PullToRefresh onRefresh={handleRefresh}>{sessionList}</PullToRefresh>
        ) : (
          <div className="flex-1 overflow-y-auto"
            style={{ scrollbarWidth: 'none' }}
          >
            {sessionList}
          </div>
        )}
      </div>

      {/* Bottom user area */}
      <div className="px-3 py-3 border-t dark:border-gray-700 border-[#1e1e1e] flex-shrink-0">
        <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-[#1e1e1e] transition-colors cursor-pointer">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            CP
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-300 truncate">CareerPilot AI</p>
            <p className="text-[10px] text-gray-600 dark:text-gray-400">Gemini + RAG</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Main export ──────────────────────────────────────────────────────────────

const ChatSidebar: React.FC<ChatSidebarProps> = ({
  sessions,
  activeSessionId,
  isOpen,
  isMobileOpen,
  onNewChat,
  onSelectSession,
  onPinSession,
  onDeleteSession,
  onCloseMobile,
  formatTimestamp,
  onRefreshSessions,
}) => {
  const contentProps = {
    sessions,
    activeSessionId,
    onNewChat,
    onSelectSession,
    onPinSession,
    onDeleteSession,
    formatTimestamp,
    onRefreshSessions,
  };

  return (
    <>
      {/* ── Mobile Overlay ─────────────────────────────────────────────── */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 z-30 md:hidden"
              onClick={onCloseMobile}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 w-64 z-40 md:hidden"
            >
              <SidebarContent {...contentProps} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── Desktop Sidebar ─────────────────────────────────────────────── */}
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 256, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="hidden md:flex flex-col overflow-hidden flex-shrink-0"
          >
            <SidebarContent {...contentProps} />
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatSidebar;
