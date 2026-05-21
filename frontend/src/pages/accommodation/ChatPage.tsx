import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Send, MessageSquare, Search, Check, CheckCheck
} from 'lucide-react';
import { chatApi } from '../../services/rentmateApi';
import { useAuth } from '../../context/AuthContext';
import BlockReportMenu from '../../components/rentmate/BlockReportMenu';
import RentMateNav from '../../components/rentmate/RentMateNav';
import type { Conversation, ChatMessage } from '../../types/rentmate';

// ============================================
// ChatPage — Instagram-style DMs
// /rentmate/chat           → conversation list
// /rentmate/chat/:convId   → active conversation
// ============================================

const timeAgo = (date: string): string => {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d`;
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const formatTime = (date: string) => {
  return new Date(date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
};

// ─── Conversation List Sidebar ────────────────────────────────────────────────

interface ConversationListProps {
  conversations: Conversation[];
  activeId?: string;
  onSelect: (conv: Conversation) => void;
  isLoading: boolean;
}

const ConversationList: React.FC<ConversationListProps> = ({ conversations, activeId, onSelect, isLoading }) => {
  const [search, setSearch] = useState('');

  const filtered = conversations.filter(c =>
    !search.trim() ||
    c.other_user?.display_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-100 dark:border-gray-700">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Messages</h2>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations..."
            className="w-full pl-9 pr-4 py-2 bg-slate-100 dark:bg-gray-800 rounded-xl text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 border-0 focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 px-4">
            <MessageSquare size={28} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {search ? 'No conversations found' : 'No conversations yet'}
            </p>
          </div>
        ) : (
          filtered.map((conv) => (
            <button
              key={conv.id}
              onClick={() => onSelect(conv)}
              className={`w-full flex items-center gap-3 px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-gray-800/80 transition-colors text-left ${
                activeId === conv.id ? 'bg-indigo-50 dark:bg-indigo-900/20 border-r-2 border-r-indigo-500' : ''
              }`}
            >
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                {conv.other_user?.profile_photo_url ? (
                  <img
                    src={conv.other_user.profile_photo_url}
                    alt={conv.other_user.display_name}
                    className="w-12 h-12 rounded-full object-cover border-2 border-slate-100 dark:border-gray-700"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold">
                    {conv.other_user?.display_name?.charAt(0)?.toUpperCase() || '?'}
                  </div>
                )}
                {/* Online dot */}
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-gray-900 rounded-full" />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center mb-0.5">
                  <p className={`text-sm truncate ${conv.unread_count > 0 ? 'font-bold text-slate-900 dark:text-white' : 'font-medium text-slate-700 dark:text-slate-200'}`}>
                    {conv.other_user?.display_name || 'Unknown'}
                  </p>
                  {conv.last_message && (
                    <span className="text-[11px] text-slate-400 flex-shrink-0 ml-2">
                      {timeAgo(conv.last_message.created_at)}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <p className={`text-xs truncate flex-1 ${conv.unread_count > 0 ? 'text-slate-700 dark:text-slate-300 font-medium' : 'text-slate-500 dark:text-slate-400'}`}>
                    {conv.last_message?.content || 'Start chatting...'}
                  </p>
                  {conv.unread_count > 0 && (
                    <span className="flex-shrink-0 min-w-[18px] h-[18px] bg-indigo-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                      {conv.unread_count}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

// ─── Message Thread ───────────────────────────────────────────────────────────

interface MessageThreadProps {
  conversationId: string;
  otherUser: { display_name: string; profile_photo_url?: string; user_id: string };
  onBack?: () => void;
}

const MessageThread: React.FC<MessageThreadProps> = ({ conversationId, otherUser, onBack }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Fetch messages
  useEffect(() => {
    const fetchMessages = async () => {
      setIsLoading(true);
      const result = await chatApi.getMessages(conversationId);
      if (result.success && result.data) {
        setMessages((result.data as { messages: ChatMessage[] }).messages);
      }
      setIsLoading(false);
    };

    fetchMessages();
    // Mark as read
    chatApi.markAsRead(conversationId);

    // Poll for new messages every 5s
    const interval = setInterval(async () => {
      const result = await chatApi.getMessages(conversationId);
      if (result.success && result.data) {
        setMessages((result.data as { messages: ChatMessage[] }).messages);
        chatApi.markAsRead(conversationId);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [conversationId]);

  // Auto-scroll on new messages
  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSend = async () => {
    if (!newMessage.trim() || isSending) return;

    const content = newMessage.trim();
    setNewMessage('');
    setIsSending(true);

    // Optimistic update
    const tempMsg: ChatMessage = {
      id: `temp-${Date.now()}`,
      conversation_id: conversationId,
      sender_id: user?.id || '',
      content,
      message_type: 'text',
      is_read: false,
      created_at: new Date().toISOString(),
    };
    setMessages(prev => [...prev, tempMsg]);

    try {
      const result = await chatApi.sendMessage(conversationId, content);
      if (result.success && result.data) {
        // Replace temp with real
        setMessages(prev =>
          prev.map(m => m.id === tempMsg.id ? (result.data as ChatMessage) : m)
        );
      }
    } catch (error) {
      console.error('Failed to send:', error);
      // Remove temp on failure
      setMessages(prev => prev.filter(m => m.id !== tempMsg.id));
    }
    setIsSending(false);
    inputRef.current?.focus();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 dark:border-gray-700 bg-white dark:bg-gray-900">
        {onBack && (
          <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors lg:hidden">
            <ArrowLeft size={20} className="text-slate-600 dark:text-slate-300" />
          </button>
        )}
        <Link to={`/rentmate/profile/${otherUser.user_id}`} className="flex items-center gap-3 flex-1 min-w-0">
          {otherUser.profile_photo_url ? (
            <img src={otherUser.profile_photo_url} alt="" className="w-10 h-10 rounded-full object-cover border-2 border-slate-100 dark:border-gray-700" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold">
              {otherUser.display_name?.charAt(0)?.toUpperCase()}
            </div>
          )}
          <div>
            <p className="font-semibold text-slate-900 dark:text-white text-sm">{otherUser.display_name}</p>
            <p className="text-[11px] text-emerald-500 font-medium">Online</p>
          </div>
        </Link>
        <BlockReportMenu
          targetUserId={otherUser.user_id}
          targetName={otherUser.display_name}
          isConnected
        />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1 bg-slate-50 dark:bg-gray-900/50">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-sm text-slate-500 dark:text-slate-400">No messages yet. Say hello! 👋</p>
          </div>
        ) : (
          messages.map((msg, i) => {
            const isMe = msg.sender_id === user?.id;
            const showTime = i === 0 || (i > 0 && new Date(msg.created_at).getTime() - new Date(messages[i - 1].created_at).getTime() > 300000);

            return (
              <React.Fragment key={msg.id}>
                {showTime && (
                  <div className="text-center py-2">
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 bg-white dark:bg-gray-800 px-3 py-1 rounded-full border border-slate-100 dark:border-gray-700">
                      {formatTime(msg.created_at)}
                    </span>
                  </div>
                )}
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                      isMe
                        ? 'bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-br-md'
                        : 'bg-white dark:bg-gray-800 text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-gray-700 rounded-bl-md'
                    }`}
                  >
                    <p className="break-words whitespace-pre-wrap">{msg.content}</p>
                    <div className={`flex items-center gap-1 mt-1 ${isMe ? 'justify-end' : ''}`}>
                      <span className={`text-[10px] ${isMe ? 'text-white/60' : 'text-slate-400'}`}>
                        {formatTime(msg.created_at)}
                      </span>
                      {isMe && (
                        msg.is_read
                          ? <CheckCheck size={12} className="text-cyan-300" />
                          : <Check size={12} className="text-white/50" />
                      )}
                    </div>
                  </div>
                </motion.div>
              </React.Fragment>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 border-t border-slate-100 dark:border-gray-700 bg-white dark:bg-gray-900">
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-gray-800 rounded-full text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 border-0 focus:ring-2 focus:ring-indigo-500"
            maxLength={5000}
          />
          <button
            onClick={handleSend}
            disabled={!newMessage.trim() || isSending}
            className="w-10 h-10 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-full flex items-center justify-center shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Main ChatPage ────────────────────────────────────────────────────────────

const ChatPage: React.FC = () => {
  const { convId } = useParams<{ convId?: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConv, setSelectedConv] = useState<Conversation | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchConversations = async () => {
      setIsLoading(true);
      const result = await chatApi.getConversations();
      if (result.success && result.data) {
        const data = result.data as { conversations: Conversation[] };
        setConversations(data.conversations);

        // Auto-select if convId provided
        if (convId) {
          const target = data.conversations.find(c => c.id === convId);
          if (target) {
            setSelectedConv(target);
          } else {
            // Conversation just created — may not appear in list yet; poll once more
            setTimeout(async () => {
              const retry = await chatApi.getConversations();
              if (retry.success && retry.data) {
                const retryData = retry.data as { conversations: Conversation[] };
                setConversations(retryData.conversations);
                const found = retryData.conversations.find(c => c.id === convId);
                if (found) setSelectedConv(found);
              }
            }, 1500);
          }
        }
      }
      setIsLoading(false);
    };

    fetchConversations();
    const interval = setInterval(fetchConversations, 15000);
    return () => clearInterval(interval);
  }, [isAuthenticated, convId]);

  const handleSelectConversation = (conv: Conversation) => {
    setSelectedConv(conv);
    navigate(`/rentmate/chat/${conv.id}`, { replace: true });
  };

  return (
    <div>
      {/* RentMate Sub-Navigation */}
      <RentMateNav />
      <div className="max-w-7xl mx-auto px-0 sm:px-4 lg:px-8 pb-6">
      <div className="bg-white dark:bg-gray-900 rounded-none sm:rounded-2xl border-0 sm:border border-slate-200 dark:border-gray-700 overflow-hidden shadow-sm" style={{ height: 'calc(100vh - 180px)' }}>
        <div className="flex h-full">
          {/* Sidebar — hidden on mobile when conversation is open */}
          <div className={`w-full lg:w-96 border-r border-slate-100 dark:border-gray-700 ${selectedConv ? 'hidden lg:block' : 'block'}`}>
            <ConversationList
              conversations={conversations}
              activeId={selectedConv?.id}
              onSelect={handleSelectConversation}
              isLoading={isLoading}
            />
          </div>

          {/* Chat area */}
          <div className={`flex-1 ${!selectedConv ? 'hidden lg:flex' : 'flex'} flex-col`}>
            {selectedConv && selectedConv.other_user ? (
              <MessageThread
                conversationId={selectedConv.id}
                otherUser={{
                  display_name: selectedConv.other_user.display_name || 'Unknown',
                  profile_photo_url: selectedConv.other_user.profile_photo_url,
                  user_id: selectedConv.other_user.user_id || '',
                }}
                onBack={() => {
                  setSelectedConv(null);
                  navigate('/rentmate/chat', { replace: true });
                }}
              />
            ) : (
              <div className="flex-1 flex items-center justify-center bg-slate-50 dark:bg-gray-900/50">
                <div className="text-center">
                  <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                    <MessageSquare size={32} className="text-indigo-500" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-2">Your Messages</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">
                    Select a conversation to start chatting with your connections.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default ChatPage;
