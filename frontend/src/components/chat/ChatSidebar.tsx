import React from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Pin, Clock, Brain, Trash2, BarChart2 } from 'lucide-react';
import { ChatSession } from '../../types/chat';

// ─── Props ────────────────────────────────────────────────────────────────────

export interface ChatSidebarProps {
  sessions: ChatSession[];
  activeSessionId: string | null;
  isOpen: boolean;           // desktop: controls AnimatePresence width
  isMobileOpen: boolean;     // mobile: controls slide-in drawer
  onNewChat: () => void;
  onSelectSession: (session: ChatSession) => void;
  onPinSession: (id: string, e: React.MouseEvent) => void;
  onDeleteSession: (id: string, e: React.MouseEvent) => void;
  onCloseMobile: () => void;
  formatTimestamp: (d: Date) => string;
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

const SessionItem: React.FC<SessionItemProps> = ({ session, isActive, onLoad, onPin, onDelete, formatTimestamp }) => (
  <div
    className={`group relative w-full text-left p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer ${
      isActive
        ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/50'
        : 'border border-transparent'
    }`}
    onClick={() => onLoad(session)}
  >
    <div className="flex items-start justify-between gap-2">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{session.title}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">{session.lastMessage}</p>
        <div className="flex items-center gap-1 mt-1.5 text-[10px] text-gray-400 dark:text-gray-500">
          <Clock className="w-3 h-3" />
          {formatTimestamp(session.timestamp)}
        </div>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
        <button
          onClick={(e) => onPin(session.id, e)}
          className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
          title={session.isPinned ? 'Unpin' : 'Pin'}
        >
          <Pin
            className={`w-3.5 h-3.5 ${
              session.isPinned ? 'text-primary-600 fill-primary-600' : 'text-gray-500 dark:text-gray-400'
            }`}
          />
        </button>
        <button
          onClick={(e) => onDelete(session.id, e)}
          className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
          title="Delete"
        >
          <Trash2 className="w-3.5 h-3.5 text-red-500" />
        </button>
      </div>
    </div>
  </div>
);

// ─── Inner content (shared between desktop and mobile) ────────────────────────

const SidebarContent: React.FC<Omit<ChatSidebarProps, 'isOpen' | 'isMobileOpen' | 'onCloseMobile'>> = ({
  sessions,
  activeSessionId,
  onNewChat,
  onSelectSession,
  onPinSession,
  onDeleteSession,
  formatTimestamp,
}) => (
  <>
    <div className="p-4 border-b dark:border-gray-700 flex-shrink-0 space-y-2">
      <button
        id="new-chat-btn"
        onClick={onNewChat}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-primary-600 to-blue-600 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-primary-500/25 transition-all duration-200 active:scale-[0.98]"
      >
        <MessageSquare className="w-5 h-5" />
        New Chat
      </button>
      <Link
        id="sidebar-dashboard-btn"
        to="/dashboard"
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-100 dark:bg-gray-700/60 text-gray-600 dark:text-gray-300 rounded-xl font-medium hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 dark:hover:text-primary-400 transition-all duration-200 text-sm"
      >
        <BarChart2 className="w-4 h-4" />
        My Progress
      </Link>
    </div>

    <div className="flex-1 overflow-y-auto p-4">
      {/* Pinned */}
      {sessions.filter((s) => s.isPinned).length > 0 && (
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-3 flex items-center gap-1 tracking-wider">
            <Pin className="w-3 h-3" /> Pinned
          </h3>
          <div className="space-y-1">
            {sessions
              .filter((s) => s.isPinned)
              .map((session) => (
                <SessionItem
                  key={session.id}
                  session={session}
                  isActive={activeSessionId === session.id}
                  onLoad={onSelectSession}
                  onPin={onPinSession}
                  onDelete={onDeleteSession}
                  formatTimestamp={formatTimestamp}
                />
              ))}
          </div>
        </div>
      )}

      {/* Recent */}
      <div>
        <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-3 flex items-center gap-1 tracking-wider">
          <Clock className="w-3 h-3" /> Recent Chats
        </h3>
        {sessions.filter((s) => !s.isPinned).length === 0 ? (
          <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-8">
            No previous chats
            <br />
            <span className="text-xs">Start a conversation below</span>
          </p>
        ) : (
          <div className="space-y-1">
            {sessions
              .filter((s) => !s.isPinned)
              .map((session) => (
                <SessionItem
                  key={session.id}
                  session={session}
                  isActive={activeSessionId === session.id}
                  onLoad={onSelectSession}
                  onPin={onPinSession}
                  onDelete={onDeleteSession}
                  formatTimestamp={formatTimestamp}
                />
              ))}
          </div>
        )}
      </div>
    </div>

    <div className="p-4 border-t dark:border-gray-700 flex-shrink-0">
      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
        <Brain className="w-5 h-5 text-primary-500" />
        <span className="font-medium">CareerPilot AI v3.0</span>
      </div>
      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Powered by Gemini + RAG</p>
    </div>
  </>
);

// ─── Main export (renders both desktop and mobile variants) ───────────────────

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
}) => {
  const contentProps = {
    sessions,
    activeSessionId,
    onNewChat,
    onSelectSession,
    onPinSession,
    onDeleteSession,
    formatTimestamp,
  };

  return (
    <>
      {/* ── Mobile Sidebar Overlay ───────────────────────────────────── */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-30 md:hidden"
              onClick={onCloseMobile}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 w-72 z-40 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col md:hidden"
            >
              <SidebarContent {...contentProps} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── Desktop Sidebar ───────────────────────────────────────────── */}
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 280, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="hidden md:flex bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex-col overflow-hidden flex-shrink-0"
          >
            <SidebarContent {...contentProps} />
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatSidebar;
