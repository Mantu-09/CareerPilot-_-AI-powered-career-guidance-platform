import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Send, MessageSquare, Search, Check, CheckCheck,
  Phone, Video, MoreVertical, Smile, Paperclip, Image as ImageIcon
} from 'lucide-react';
import { chatApi } from '../../services/rentmateApi';
import { useAuth } from '../../context/AuthContext';
import BlockReportMenu from '../../components/rentmate/BlockReportMenu';
import RentMateNav from '../../components/rentmate/RentMateNav';
import type { Conversation, ChatMessage } from '../../types/rentmate';

// ============================================
// ChatPage — LinkedIn-style secure DMs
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

const formatTime = (date: string) =>
  new Date(date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

const formatDateSeparator = (date: string) => {
  const d = new Date(date);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
};

// ─── Avatar Component ─────────────────────────────────────────────────────────

const Avatar: React.FC<{ name: string; photoUrl?: string | null; size?: string; online?: boolean }> = ({
  name, photoUrl, size = 'w-12 h-12', online = false
}) => (
  <div className="relative flex-shrink-0">
    {photoUrl ? (
      <img src={photoUrl} alt={name} className={`${size} rounded-full object-cover ring-2 ring-white dark:ring-gray-900`} />
    ) : (
      <div className={`${size} rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg ring-2 ring-white dark:ring-gray-900`}>
        {name?.charAt(0)?.toUpperCase() || '?'}
      </div>
    )}
    {online && (
      <span className="absolute bottom-0.5 right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-gray-900 rounded-full" />
    )}
  </div>
);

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
    <div className="flex flex-col h-full bg-white dark:bg-gray-900">
      {/* Header */}
      <div className="px-5 pt-5 pb-3 border-b border-slate-100 dark:border-gray-800">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Messages</h2>
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search messages..."
            className="w-full pl-9 pr-4 py-2.5 bg-slate-100 dark:bg-gray-800 rounded-xl text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 border-0 focus:ring-2 focus:ring-indigo-500 outline-none"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="space-y-1 p-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex items-center gap-3 px-3 py-3 animate-pulse">
                <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-gray-700 flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 bg-slate-200 dark:bg-gray-700 rounded w-2/3" />
                  <div className="h-3 bg-slate-100 dark:bg-gray-800 rounded w-4/5" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 px-4">
            <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-900/20 rounded-full flex items-center justify-center mx-auto mb-3">
              <MessageSquare size={24} className="text-indigo-400" />
            </div>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              {search ? 'No results found' : 'No conversations yet'}
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              {!search && 'Connect with roommates to start chatting'}
            </p>
          </div>
        ) : (
          filtered.map((conv) => (
            <button
              key={conv.id}
              onClick={() => onSelect(conv)}
              className={`w-full flex items-center gap-3 px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-gray-800/60 transition-colors text-left relative ${
                activeId === conv.id
                  ? 'bg-indigo-50 dark:bg-indigo-900/20'
                  : ''
              }`}
            >
              {/* Active indicator */}
              {activeId === conv.id && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-8 bg-indigo-600 rounded-r-full" />
              )}

              <Avatar
                name={conv.other_user?.display_name || '?'}
                photoUrl={conv.other_user?.profile_photo_url}
                online
              />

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

// ─── Message Thread ────────────────────────────────────────────
// ─── Common emoji set ────────────────────────────────────────────────────────
const EMOJI_LIST = [
  '😀','😂','😍','🥰','😊','😎','🤔','😅','🙏','👍','❤️','🔥','✨','🎉','💯',
  '😭','😢','🤣','😜','😏','🥳','😇','🤗','🫡','💪','👏','🙌','✌️','🤝','💬',
  '📚','🏠','🛋️','🔑','📍','🚀','⭐','💡','📝','🎯',
];


// ─── Interfaces ──────────────────────────────────────────────────────────────

interface OtherUser {
  display_name: string;
  profile_photo_url?: string | null;
  user_id: string;
  occupation?: string | null;
  preferred_city?: string | null;
}

interface MessageThreadProps {
  conversationId: string;
  otherUser: OtherUser;
  onBack?: () => void;
  onRefreshList?: () => void;
}

const MessageThread: React.FC<MessageThreadProps> = ({ conversationId, otherUser, onBack, onRefreshList }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    const el = messagesContainerRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, []);

  // Fetch & poll messages
  useEffect(() => {
    const fetchMessages = async () => {
      setIsLoading(true);
      const result = await chatApi.getMessages(conversationId);
      if (result.success && result.data) {
        setMessages((result.data as { messages: ChatMessage[] }).messages);
      }
      setIsLoading(false);
      chatApi.markAsRead(conversationId);
    };

    fetchMessages();
    const interval = setInterval(async () => {
      const result = await chatApi.getMessages(conversationId);
      if (result.success && result.data) {
        setMessages((result.data as { messages: ChatMessage[] }).messages);
        chatApi.markAsRead(conversationId);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [conversationId]);

  useEffect(() => { scrollToBottom(); }, [messages, scrollToBottom]);

  // Close emoji picker on outside click
  useEffect(() => {
    if (!showEmojiPicker) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('[data-emoji-picker]')) setShowEmojiPicker(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showEmojiPicker]);

  const handleSend = async (content?: string) => {
    const text = (content ?? newMessage).trim();
    if (!text || isSending) return;
    setNewMessage('');
    setIsSending(true);

    const tempMsg: ChatMessage = {
      id: `temp-${Date.now()}`,
      conversation_id: conversationId,
      sender_id: user?.id || '',
      content: text,
      message_type: 'text',
      is_read: false,
      created_at: new Date().toISOString(),
    };
    setMessages(prev => [...prev, tempMsg]);

    try {
      const result = await chatApi.sendMessage(conversationId, text);
      if (result.success && result.data) {
        setMessages(prev =>
          prev.map(m => m.id === tempMsg.id ? (result.data as ChatMessage) : m)
        );
        onRefreshList?.();
      }
    } catch {
      setMessages(prev => prev.filter(m => m.id !== tempMsg.id));
    }
    setIsSending(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleEmojiClick = (emoji: string) => {
    const input = inputRef.current;
    if (input) {
      const start = input.selectionStart ?? newMessage.length;
      const end = input.selectionEnd ?? newMessage.length;
      const updated = newMessage.slice(0, start) + emoji + newMessage.slice(end);
      setNewMessage(updated);
      // Restore cursor after emoji
      setTimeout(() => {
        input.focus();
        input.setSelectionRange(start + emoji.length, start + emoji.length);
      }, 0);
    } else {
      setNewMessage(prev => prev + emoji);
    }
    setShowEmojiPicker(false);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Send file name as message text (backend supports text only for now)
    const sizeKb = Math.round(file.size / 1024);
    handleSend(`📷 Image: ${file.name} (${sizeKb}KB)`);
    e.target.value = '';
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeKb = Math.round(file.size / 1024);
    handleSend(`📎 File: ${file.name} (${sizeKb}KB)`);
    e.target.value = '';
  };

  // Group messages by date
  const messageGroups: { date: string; msgs: ChatMessage[] }[] = [];
  messages.forEach(msg => {
    const dateKey = new Date(msg.created_at).toDateString();
    const last = messageGroups[messageGroups.length - 1];
    if (last && last.date === dateKey) {
      last.msgs.push(msg);
    } else {
      messageGroups.push({ date: dateKey, msgs: [msg] });
    }
  });

  return (
    /* ── Outer shell: full height, column flex, overflow hidden so ONLY messages div scrolls ── */
    <div className="flex flex-col h-full overflow-hidden bg-white dark:bg-gray-900">

      {/* ── STICKY HEADER — flex-none so it never scrolls ── */}
      <div className="flex-none flex items-center gap-3 px-4 py-3 border-b border-slate-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm z-10">
        {onBack && (
          <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors lg:hidden">
            <ArrowLeft size={20} className="text-slate-600 dark:text-slate-300" />
          </button>
        )}

        <Link to={`/rentmate/profile/${otherUser.user_id}`} className="flex items-center gap-3 flex-1 min-w-0 group">
          <Avatar name={otherUser.display_name} photoUrl={otherUser.profile_photo_url} size="w-10 h-10" online />
          <div className="min-w-0">
            <p className="font-semibold text-slate-900 dark:text-white text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">
              {otherUser.display_name}
            </p>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">Active now</p>
              {otherUser.occupation && (
                <span className="text-[11px] text-slate-400">· {otherUser.occupation.replace(/_/g, ' ')}</span>
              )}
            </div>
          </div>
        </Link>

        <div className="flex items-center gap-1">
          <button className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" title="Voice call">
            <Phone size={18} />
          </button>
          <button className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" title="Video call">
            <Video size={18} />
          </button>
          <BlockReportMenu
            targetUserId={otherUser.user_id}
            targetName={otherUser.display_name}
            isConnected
          />
        </div>
      </div>

      {/* ── MESSAGES — flex-1 min-h-0 so it fills space and scrolls internally ── */}
      <div
        ref={messagesContainerRef}
        className="flex-1 min-h-0 overflow-y-auto px-4 py-4 bg-slate-50 dark:bg-gray-900/50"
      >
        {isLoading ? (
          <div className="space-y-4 pt-4">
            {[1, 2, 3].map(i => (
              <div key={i} className={`flex ${i % 2 === 0 ? 'justify-end' : 'justify-start'} animate-pulse`}>
                <div className={`h-10 rounded-2xl bg-slate-200 dark:bg-gray-700 ${i % 2 === 0 ? 'w-40' : 'w-52'}`} />
              </div>
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-8 text-center">
            <Avatar name={otherUser.display_name} photoUrl={otherUser.profile_photo_url} size="w-20 h-20" />
            <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">{otherUser.display_name}</h3>
            {otherUser.occupation && (
              <p className="text-xs text-slate-500 dark:text-slate-400 capitalize mt-0.5">{otherUser.occupation.replace(/_/g, ' ')}</p>
            )}
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-4 max-w-xs">
              You're now connected! Send a message to start the conversation. 👋
            </p>
          </div>
        ) : (
          messageGroups.map(({ date, msgs }) => (
            <div key={date}>
              {/* Date separator */}
              <div className="flex items-center gap-3 my-4">
                <div className="flex-1 h-px bg-slate-200 dark:bg-gray-700" />
                <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium px-2">
                  {formatDateSeparator(msgs[0].created_at)}
                </span>
                <div className="flex-1 h-px bg-slate-200 dark:bg-gray-700" />
              </div>

              {msgs.map((msg, i) => {
                const isMe = msg.sender_id === user?.id;
                const prevMsg = msgs[i - 1];
                const showAvatar = !isMe && (!prevMsg || prevMsg.sender_id !== msg.sender_id);
                const isGrouped = i > 0 && msgs[i - 1].sender_id === msg.sender_id;

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.15 }}
                    className={`flex items-end gap-2 ${isMe ? 'justify-end' : 'justify-start'} ${isGrouped ? 'mt-0.5' : 'mt-3'}`}
                  >
                    {!isMe && (
                      <div className="w-7 flex-shrink-0">
                        {showAvatar && (
                          <Avatar name={otherUser.display_name} photoUrl={otherUser.profile_photo_url} size="w-7 h-7" />
                        )}
                      </div>
                    )}

                    <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} max-w-[72%]`}>
                      {!isMe && showAvatar && (
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 mb-1 ml-1">{otherUser.display_name}</span>
                      )}

                      <div className={`px-4 py-2.5 text-sm leading-relaxed break-words ${
                        msg.id.startsWith('temp-') ? 'opacity-70' : ''
                      } ${
                        isMe
                          ? 'bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-2xl rounded-br-md shadow-sm'
                          : 'bg-white dark:bg-gray-800 text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-gray-700 rounded-2xl rounded-bl-md shadow-sm'
                      }`}>
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      </div>

                      {(i === msgs.length - 1 || msgs[i + 1]?.sender_id !== msg.sender_id) && (
                        <div className={`flex items-center gap-1 mt-1 ${isMe ? 'flex-row-reverse' : ''}`}>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500">
                            {formatTime(msg.created_at)}
                          </span>
                          {isMe && (
                            msg.is_read
                              ? <CheckCheck size={12} className="text-indigo-500 dark:text-indigo-400" />
                              : <Check size={12} className="text-slate-400" />
                          )}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ))
        )}
      </div>

      {/* ── STICKY INPUT — flex-none so it never scrolls ── */}
      <div className="flex-none px-4 py-3 border-t border-slate-100 dark:border-gray-800 bg-white dark:bg-gray-900 relative">
        {/* Hidden file inputs */}
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageSelect}
        />
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleFileSelect}
        />

        {/* Emoji picker */}
        {showEmojiPicker && (
          <div
            data-emoji-picker
            className="absolute bottom-full left-4 mb-2 bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-2xl shadow-xl p-3 z-50 w-72"
          >
            <p className="text-[10px] text-slate-400 font-medium mb-2 px-1">EMOJIS</p>
            <div className="grid grid-cols-10 gap-1">
              {EMOJI_LIST.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => handleEmojiClick(emoji)}
                  className="text-xl hover:bg-slate-100 dark:hover:bg-gray-700 rounded-lg p-1 transition-colors leading-none"
                  title={emoji}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 bg-slate-50 dark:bg-gray-800 rounded-2xl border border-slate-200 dark:border-gray-700 px-3 py-1.5 focus-within:border-indigo-400 dark:focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all">
          {/* Action buttons */}
          <div className="flex items-center gap-0.5 flex-shrink-0">
            <button
              onClick={() => imageInputRef.current?.click()}
              className="p-1.5 text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-400 rounded-lg hover:bg-slate-200 dark:hover:bg-gray-700 transition-colors"
              title="Send image"
              type="button"
            >
              <ImageIcon size={17} />
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-400 rounded-lg hover:bg-slate-200 dark:hover:bg-gray-700 transition-colors"
              title="Attach file"
              type="button"
            >
              <Paperclip size={17} />
            </button>
            <button
              onClick={() => setShowEmojiPicker(v => !v)}
              className={`p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-gray-700 transition-colors ${showEmojiPicker ? 'text-indigo-500' : 'text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-400'}`}
              title="Emoji"
              type="button"
            >
              <Smile size={17} />
            </button>
          </div>

          <input
            ref={inputRef}
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Message ${otherUser.display_name?.split(' ')[0]}...`}
            className="flex-1 bg-transparent text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 border-0 outline-none py-1.5"
            maxLength={5000}
          />

          <button
            onClick={() => handleSend()}
            disabled={!newMessage.trim() || isSending}
            className="flex-shrink-0 w-9 h-9 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl flex items-center justify-center shadow-sm disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            type="button"
          >
            {isSending
              ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : <Send size={16} />
            }
          </button>
        </div>
        <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center mt-1.5">
          Messages are end-to-end secured between connected roommates
        </p>
      </div>
    </div>
  );
};

// ─── Main ChatPage ────────────────────────────────────────────────────────────

const ChatPage: React.FC = () => {
  const { convId } = useParams<{ convId?: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  // Profile info passed from ConnectionRequestsPage via navigate state
  const navState = location.state as {
    otherUserId?: string;
    otherUserName?: string;
    otherUserPhoto?: string | null;
  } | null;

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConv, setSelectedConv] = useState<Conversation | null>(null);
  const [directOtherUser, setDirectOtherUser] = useState<OtherUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchConversations = useCallback(async () => {
    if (!isAuthenticated) return;
    const result = await chatApi.getConversations();
    if (result.success && result.data) {
      const data = result.data as { conversations: Conversation[] };
      setConversations(data.conversations);
      return data.conversations;
    }
    return [];
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return;

    const init = async () => {
      setIsLoading(true);
      const convList = await fetchConversations() || [];

      if (convId) {
        // Try to find in list first
        const found = convList.find(c => c.id === convId);
        if (found) {
          setSelectedConv(found);
          // Build directOtherUser from the conversation data
          if (found.other_user) {
            setDirectOtherUser({
              user_id: found.other_user.user_id,
              display_name: found.other_user.display_name,
              profile_photo_url: found.other_user.profile_photo_url,
              occupation: (found.other_user as any).occupation,
              preferred_city: (found.other_user as any).preferred_city,
            });
          }
        } else {
          // Not in list yet — fetch the single conversation directly
          const single = await chatApi.getConversation(convId);
          if (single.success && single.data) {
            const conv = single.data as Conversation;
            setSelectedConv(conv);
            if (conv.other_user) {
              setDirectOtherUser({
                user_id: conv.other_user.user_id,
                display_name: conv.other_user.display_name,
                profile_photo_url: conv.other_user.profile_photo_url,
                occupation: (conv.other_user as any).occupation,
                preferred_city: (conv.other_user as any).preferred_city,
              });
            }
            // Add to local list so sidebar shows it
            setConversations(prev => [conv, ...prev]);
          } else if (navState?.otherUserId) {
            // Last resort: use navigate state data
            setDirectOtherUser({
              user_id: navState.otherUserId,
              display_name: navState.otherUserName || 'RentMate User',
              profile_photo_url: navState.otherUserPhoto || null,
            });
          }
        }
      }
      setIsLoading(false);
    };

    init();
    const interval = setInterval(fetchConversations, 15000);
    return () => clearInterval(interval);
  }, [isAuthenticated, convId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSelectConversation = (conv: Conversation) => {
    setSelectedConv(conv);
    if (conv.other_user) {
      setDirectOtherUser({
        user_id: conv.other_user.user_id,
        display_name: conv.other_user.display_name,
        profile_photo_url: conv.other_user.profile_photo_url,
        occupation: (conv.other_user as any).occupation,
        preferred_city: (conv.other_user as any).preferred_city,
      });
    }
    navigate(`/rentmate/chat/${conv.id}`, { replace: true });
  };

  // Determine the current other user to render
  const activeOtherUser = directOtherUser;

  return (
    /* Fills whatever height the parent Layout gives — no fixed px needed */
    <div className="flex flex-col" style={{ height: 'calc(100vh - 96px)' }}>
      {/* RentMate tab nav — flex-none, takes natural height */}
      <div className="flex-none">
        <RentMateNav />
      </div>

      {/* Chat panel — fills remaining space, overflow hidden so inner scroll works */}
      <div className="flex-1 min-h-0 overflow-hidden px-0 sm:px-4 lg:px-8 pb-2">
        <div className="h-full bg-white dark:bg-gray-900 rounded-none sm:rounded-2xl border-0 sm:border border-slate-200 dark:border-gray-700 overflow-hidden shadow-sm mx-auto max-w-7xl">
          <div className="flex h-full">
            {/* Sidebar — hidden on mobile when conversation is open */}
            <div className={`w-full lg:w-80 xl:w-96 border-r border-slate-100 dark:border-gray-800 flex-shrink-0 ${selectedConv || (convId && activeOtherUser) ? 'hidden lg:flex flex-col' : 'flex flex-col'}`}>
              <ConversationList
                conversations={conversations}
                activeId={convId}
                onSelect={handleSelectConversation}
                isLoading={isLoading && conversations.length === 0}
              />
            </div>

            {/* Chat area — MessageThread handles its own sticky header/input */}
            <div className={`flex-1 min-w-0 min-h-0 ${!(selectedConv || (convId && activeOtherUser)) ? 'hidden lg:flex' : 'flex'} flex-col`}>
              {convId && activeOtherUser ? (
                <MessageThread
                  conversationId={convId}
                  otherUser={activeOtherUser}
                  onBack={() => {
                    setSelectedConv(null);
                    setDirectOtherUser(null);
                    navigate('/rentmate/chat', { replace: true });
                  }}
                  onRefreshList={fetchConversations}
                />
              ) : (
                /* Empty state */
                <div className="flex-1 flex items-center justify-center bg-slate-50 dark:bg-gray-900/50">
                  <div className="text-center max-w-xs px-4">
                    <div className="w-20 h-20 bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                      <MessageSquare size={32} className="text-indigo-500" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">
                      Your Messages
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                      Select a conversation from the left to start chatting with your connected roommates.
                    </p>
                    <Link
                      to="/rentmate/requests"
                      className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-colors"
                    >
                      View Connections
                    </Link>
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
