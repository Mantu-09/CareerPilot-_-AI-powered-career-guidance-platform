import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Send, MessageSquare, Search, Check, CheckCheck,
  Phone, Video, Smile, Paperclip, Image as ImageIcon, Mic,
} from 'lucide-react';
import { chatApi } from '../../services/rentmateApi';
import { useAuth } from '../../context/AuthContext';
import BlockReportMenu from '../../components/rentmate/BlockReportMenu';
import RentMateNav from '../../components/rentmate/RentMateNav';
import type { Conversation, ChatMessage } from '../../types/rentmate';

// ============================================
// ChatPage — WhatsApp-style premium DMs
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

// ─── Emoji List ───────────────────────────────────────────────────────────────
const EMOJI_LIST = [
  '😀','😂','😍','🥰','😊','😎','🤔','😅','🙏','👍','❤️','🔥','✨','🎉','💯',
  '😭','😢','🤣','😜','😏','🥳','😇','🤗','🫡','💪','👏','🙌','✌️','🤝','💬',
  '📚','🏠','🛋️','🔑','📍','🚀','⭐','💡','📝','🎯',
];

// ─── Avatar ───────────────────────────────────────────────────────────────────
const Avatar: React.FC<{ name: string; photoUrl?: string | null; size?: string; online?: boolean }> = ({
  name, photoUrl, size = 'w-10 h-10', online = false,
}) => (
  <div className="relative flex-shrink-0">
    {photoUrl ? (
      <img src={photoUrl} alt={name} className={`${size} rounded-full object-cover`} />
    ) : (
      <div className={`${size} rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold`}>
        {name?.charAt(0)?.toUpperCase() || '?'}
      </div>
    )}
    {online && (
      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 border-2 border-[#1a2332] rounded-full" />
    )}
  </div>
);

// ─── Interfaces ───────────────────────────────────────────────────────────────
interface OtherUser {
  display_name: string;
  profile_photo_url?: string | null;
  user_id: string;
  occupation?: string | null;
  preferred_city?: string | null;
}

interface ConversationListProps {
  conversations: Conversation[];
  activeId?: string;
  onSelect: (conv: Conversation) => void;
  isLoading: boolean;
}

interface MessageThreadProps {
  conversationId: string;
  otherUser: OtherUser;
  onBack: () => void;
  onRefreshList?: () => void;
}

// ─── Conversation List Sidebar ────────────────────────────────────────────────
const ConversationList: React.FC<ConversationListProps> = ({ conversations, activeId, onSelect, isLoading }) => {
  const [search, setSearch] = useState('');

  const filtered = conversations.filter(c =>
    !search.trim() ||
    c.other_user?.display_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#111b21]">
      {/* Header */}
      <div className="px-5 pt-5 pb-3 border-b dark:border-gray-700 border-slate-100 dark:border-[#2a3942]">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Messages</h2>
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search messages..."
            className="w-full pl-9 pr-4 py-2.5 bg-slate-100 dark:bg-[#2a3942] rounded-xl text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 border-0 focus:ring-2 focus:ring-indigo-500 outline-none"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="space-y-1 p-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex items-center gap-3 px-3 py-3 animate-pulse">
                <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-[#2a3942] flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 bg-slate-200 dark:bg-[#2a3942] rounded w-2/3" />
                  <div className="h-3 bg-slate-100 dark:bg-[#1f2c34] rounded w-4/5" />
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
              className={`w-full flex items-center gap-3 px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-900/30 dark:bg-slate-900/30 dark:hover:bg-[#2a3942]/50 transition-colors text-left relative ${
                activeId === conv.id ? 'bg-indigo-50 dark:bg-[#2a3942]' : ''
              }`}
            >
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

// ─── Message Thread — WhatsApp Premium Style ──────────────────────────────────
const MessageThread: React.FC<MessageThreadProps> = ({ conversationId, otherUser, onBack, onRefreshList }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  // Tracks the screen Y position of the input bar so the emoji picker
  // can use position:fixed (avoids being clipped by overflow:hidden parents)
  const [emojiPickerBottom, setEmojiPickerBottom] = useState(0);

  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputBarRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    const el = messagesContainerRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, []);

  // Fetch & poll messages
  useEffect(() => {
    let mounted = true;
    const fetchMessages = async () => {
      setIsLoading(true);
      const result = await chatApi.getMessages(conversationId);
      if (mounted && result.success && result.data) {
        setMessages((result.data as { messages: ChatMessage[] }).messages);
      }
      if (mounted) setIsLoading(false);
      chatApi.markAsRead(conversationId);
    };

    fetchMessages();
    const interval = setInterval(async () => {
      const result = await chatApi.getMessages(conversationId);
      if (mounted && result.success && result.data) {
        setMessages((result.data as { messages: ChatMessage[] }).messages);
        chatApi.markAsRead(conversationId);
      }
    }, 5000);

    return () => { mounted = false; clearInterval(interval); };
  }, [conversationId]);

  useEffect(() => { scrollToBottom(); }, [messages, scrollToBottom]);

  // Close emoji picker on outside click
  useEffect(() => {
    if (!showEmojiPicker) return;
    const handler = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('[data-emoji-picker]')) {
        setShowEmojiPicker(false);
      }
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
        setMessages(prev => prev.map(m => m.id === tempMsg.id ? (result.data as ChatMessage) : m));
        onRefreshList?.();
      }
    } catch {
      setMessages(prev => prev.filter(m => m.id !== tempMsg.id));
    }
    setIsSending(false);
    setTimeout(() => inputRef.current?.focus(), 50);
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
    handleSend(`📷 Image: ${file.name} (${Math.round(file.size / 1024)}KB)`);
    e.target.value = '';
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    handleSend(`📎 File: ${file.name} (${Math.round(file.size / 1024)}KB)`);
    e.target.value = '';
  };

  // Group messages by date
  const messageGroups: { date: string; msgs: ChatMessage[] }[] = [];
  messages.forEach(msg => {
    const dateKey = new Date(msg.created_at).toDateString();
    const last = messageGroups[messageGroups.length - 1];
    if (last && last.date === dateKey) last.msgs.push(msg);
    else messageGroups.push({ date: dateKey, msgs: [msg] });
  });

  return (
    <div className="flex flex-col h-full overflow-hidden">

      {/* ── STICKY HEADER ── */}
      <div className="flex-none flex items-center gap-2.5 px-3 py-2.5 bg-[#1a2332] dark:bg-[#1a2332] border-b dark:border-gray-700 border-[#2a3942] z-10 shadow-md">
        {/* Back — always visible (on mobile goes back to list) */}
        <button
          onClick={onBack}
          className="p-1.5 -ml-1 rounded-full hover:bg-white dark:bg-gray-800/10 transition-colors flex-shrink-0"
        >
          <ArrowLeft size={21} className="text-white" />
        </button>

        <Link to={`/rentmate/profile/${otherUser.user_id}`} className="flex items-center gap-2.5 flex-1 min-w-0 group">
          <Avatar name={otherUser.display_name} photoUrl={otherUser.profile_photo_url} size="w-9 h-9" online />
          <div className="min-w-0">
            <p className="font-semibold text-white text-sm leading-tight group-hover:text-indigo-300 transition-colors truncate">
              {otherUser.display_name}
            </p>
            <p className="text-[11px] text-emerald-400 leading-tight">Active now</p>
          </div>
        </Link>

        <div className="flex items-center gap-0.5 flex-shrink-0">
          <button className="p-2 rounded-full text-slate-300 hover:bg-white dark:bg-gray-800/10 transition-colors" title="Voice call">
            <Phone size={18} />
          </button>
          <button className="p-2 rounded-full text-slate-300 hover:bg-white dark:bg-gray-800/10 transition-colors" title="Video call">
            <Video size={18} />
          </button>
          <BlockReportMenu
            targetUserId={otherUser.user_id}
            targetName={otherUser.display_name}
            isConnected
          />
        </div>
      </div>

      {/* ── MESSAGES AREA — WhatsApp dark patterned background ── */}
      <div
        ref={messagesContainerRef}
        className="flex-1 min-h-0 overflow-y-auto px-3 py-3"
        style={{
          backgroundColor: '#0b141a',
          backgroundImage: `
            radial-gradient(circle at 1px 1px, rgba(255,255,255,0.025) 1px, transparent 0),
            radial-gradient(circle at 13px 13px, rgba(255,255,255,0.015) 1px, transparent 0)
          `,
          backgroundSize: '24px 24px',
        }}
      >
        {isLoading ? (
          <div className="flex flex-col gap-3 pt-4">
            {[140, 200, 120, 180, 100].map((w, i) => (
              <div key={i} className={`flex ${i % 2 === 0 ? 'justify-start' : 'justify-end'} animate-pulse`}>
                <div style={{ width: w }} className="h-10 rounded-2xl bg-white dark:bg-gray-800/10" />
              </div>
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-8 text-center">
            <div className="w-16 h-16 rounded-full bg-indigo-500/20 flex items-center justify-center mb-3">
              <Avatar name={otherUser.display_name} photoUrl={otherUser.profile_photo_url} size="w-16 h-16" />
            </div>
            <h3 className="font-semibold text-white mt-2">{otherUser.display_name}</h3>
            {otherUser.occupation && (
              <p className="text-xs text-slate-400 capitalize mt-0.5">{otherUser.occupation.replace(/_/g, ' ')}</p>
            )}
            <p className="text-sm text-slate-400 mt-3 max-w-[240px] leading-relaxed">
              You're now connected! Say hi 👋
            </p>
          </div>
        ) : (
          messageGroups.map(({ date, msgs }) => (
            <div key={date}>
              {/* Date separator — WhatsApp pill style */}
              <div className="flex justify-center my-4">
                <span className="bg-[#1f2c34] text-slate-400 text-[11px] font-medium px-3 py-1 rounded-full shadow-sm">
                  {formatDateSeparator(msgs[0].created_at)}
                </span>
              </div>

              {msgs.map((msg, i) => {
                const isMe = msg.sender_id === user?.id;
                const prevMsg = msgs[i - 1];
                const nextMsg = msgs[i + 1];
                const showAvatar = !isMe && (!prevMsg || prevMsg.sender_id !== msg.sender_id);
                const isGrouped = i > 0 && msgs[i - 1].sender_id === msg.sender_id;
                const isLastInGroup = !nextMsg || nextMsg.sender_id !== msg.sender_id;
                const isTemp = msg.id.startsWith('temp-');

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.15 }}
                    className={`flex items-end gap-1.5 ${isMe ? 'justify-end' : 'justify-start'} ${isGrouped ? 'mt-0.5' : 'mt-2.5'}`}
                  >
                    {/* Other user avatar — only on first of group */}
                    {!isMe && (
                      <div className="w-7 flex-shrink-0 mb-0.5">
                        {showAvatar ? (
                          <Avatar name={otherUser.display_name} photoUrl={otherUser.profile_photo_url} size="w-7 h-7" />
                        ) : null}
                      </div>
                    )}

                    <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} max-w-[78%] sm:max-w-[65%]`}>
                      {/* Name label for other user's first bubble in group */}
                      {!isMe && showAvatar && (
                        <span className="text-[11px] text-indigo-400 font-medium mb-0.5 ml-1">
                          {otherUser.display_name}
                        </span>
                      )}

                      {/* Bubble */}
                      <div
                        className={`relative px-3 py-2 text-[14px] leading-relaxed break-words shadow-sm ${isTemp ? 'opacity-60' : ''} ${
                          isMe
                            ? `bg-[#005c4b] text-white ${isLastInGroup ? 'rounded-2xl rounded-br-[4px]' : 'rounded-2xl'}`
                            : `bg-[#1f2c34] text-slate-100 ${isLastInGroup ? 'rounded-2xl rounded-bl-[4px]' : 'rounded-2xl'}`
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.content}</p>

                        {/* Timestamp + read receipt inside bubble */}
                        <div className={`flex items-center gap-1 mt-0.5 ${isMe ? 'justify-end' : 'justify-start'}`}>
                          <span className={`text-[10px] ${isMe ? 'text-emerald-200/70' : 'text-slate-400'}`}>
                            {formatTime(msg.created_at)}
                          </span>
                          {isMe && !isTemp && (
                            msg.is_read
                              ? <CheckCheck size={13} className="text-sky-400" />
                              : <Check size={13} className="text-emerald-200/70" />
                          )}
                          {isTemp && (
                            <div className="w-2.5 h-2.5 border-2 border-emerald-200 dark:border-emerald-800/40 border-t dark:border-gray-700-transparent rounded-full animate-spin" />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* My side spacer to match avatar width */}
                    {isMe && <div className="w-1 flex-shrink-0" />}
                  </motion.div>
                );
              })}
            </div>
          ))
        )}
      </div>

      {/* ── INPUT BAR — WhatsApp style ── */}
      <div
        ref={inputBarRef}
        className="flex-none bg-[#1a2332] dark:bg-[#1a2332] border-t dark:border-gray-700 border-[#2a3942]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        {/* Hidden file inputs */}
        <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageSelect} />
        <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileSelect} />

        {/* Emoji picker — position:fixed so overflow:hidden parents don't clip it */}
        {showEmojiPicker && (
          <div
            data-emoji-picker
            className="fixed left-2 right-2 sm:left-auto sm:w-72 bg-[#1f2c34] border dark:border-gray-700 border-[#2a3942] rounded-2xl shadow-2xl p-3 z-[200]"
            style={{ bottom: emojiPickerBottom }}
          >
            <p className="text-[10px] text-slate-400 font-medium mb-2 px-1">EMOJIS</p>
            <div className="grid grid-cols-10 gap-1">
              {EMOJI_LIST.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => handleEmojiClick(emoji)}
                  className="text-xl hover:bg-white dark:bg-gray-800/10 rounded-lg p-1 transition-colors leading-none"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 px-2 py-2">
          {/* Input pill */}
          <div className="flex-1 flex items-center bg-[#2a3942] rounded-full px-3 py-2 gap-2 min-h-[44px]">
            <button
              onClick={() => {
                // Measure input bar position to anchor emoji picker above it
                if (inputBarRef.current) {
                  const rect = inputBarRef.current.getBoundingClientRect();
                  setEmojiPickerBottom(window.innerHeight - rect.top + 4);
                }
                setShowEmojiPicker(v => !v);
              }}
              className={`flex-shrink-0 transition-colors ${showEmojiPicker ? 'text-indigo-400' : 'text-slate-400 hover:text-slate-200'}`}
              type="button"
              title="Emoji"
            >
              <Smile size={22} />
            </button>

            <input
              ref={inputRef}
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message"
              className="flex-1 bg-transparent text-[15px] text-white placeholder-slate-500 border-0 outline-none"
              maxLength={5000}
            />

            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                onClick={() => imageInputRef.current?.click()}
                className="text-slate-400 hover:text-slate-200 transition-colors"
                type="button"
                title="Image"
              >
                <ImageIcon size={20} />
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="text-slate-400 hover:text-slate-200 transition-colors"
                type="button"
                title="Attach"
              >
                <Paperclip size={20} />
              </button>
            </div>
          </div>

          {/* Send/Mic button — large circle, WhatsApp style */}
          <button
            onClick={() => handleSend()}
            disabled={isSending}
            className={`flex-shrink-0 w-11 h-11 rounded-full flex items-center justify-center shadow-lg transition-all ${
              newMessage.trim()
                ? 'bg-indigo-600 hover:bg-indigo-700 scale-100'
                : 'bg-[#2a3942] hover:bg-[#3a4952] scale-95'
            }`}
            type="button"
          >
            {isSending ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t dark:border-gray-700-white rounded-full animate-spin" />
            ) : newMessage.trim() ? (
              <Send size={18} className="text-white ml-0.5" />
            ) : (
              <Mic size={19} className="text-slate-300" />
            )}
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
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  const navState = location.state as {
    otherUserId?: string;
    otherUserName?: string;
    otherUserPhoto?: string | null;
  } | null;

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [, setSelectedConv] = useState<Conversation | null>(null);
  const [directOtherUser, setDirectOtherUser] = useState<OtherUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // ── visualViewport tracking: gives us the TRUE visible height that shrinks
  //    when the keyboard opens on Android/iOS, eliminating the dead black gap.
  const [vpHeight, setVpHeight] = useState(() =>
    typeof window !== 'undefined'
      ? (window.visualViewport?.height ?? window.innerHeight)
      : 600
  );
  useEffect(() => {
    const vp = window.visualViewport;
    if (!vp) return;
    const update = () => setVpHeight(vp.height);
    vp.addEventListener('resize', update);
    vp.addEventListener('scroll', update);
    return () => {
      vp.removeEventListener('resize', update);
      vp.removeEventListener('scroll', update);
    };
  }, []);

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
        const found = convList.find(c => c.id === convId);
        if (found) {
          setSelectedConv(found);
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
            setConversations(prev => [conv, ...prev]);
          } else if (navState?.otherUserId) {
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

  const handleBack = () => {
    setSelectedConv(null);
    setDirectOtherUser(null);
    navigate('/rentmate/chat', { replace: true });
  };

  const activeOtherUser = directOtherUser;
  const isConversationOpen = !!(convId && activeOtherUser);

  // ── Container height = visual viewport height minus the main navbar (trending
  //    bar ~36px + navbar ~64px = ~100px). Subtract nothing else — flex handles
  //    RentMateNav naturally.
  const chatHeight = Math.max(300, vpHeight - 100);

  return (
    <div className="flex flex-col" style={{ height: chatHeight }}>

      {/* RentMate tab nav — ALWAYS visible (user wants Discover/Matches/Requests/Messages accessible) */}
      <div className="flex-none">
        <RentMateNav />
      </div>

      {/* Chat panel */}
      <div className="flex-1 min-h-0 overflow-hidden px-0 sm:px-4 lg:px-8">
        <div className="h-full bg-white dark:bg-[#111b21] rounded-none sm:rounded-t-2xl border-0 sm:border sm:border-b-0 border-slate-200 dark:border-[#2a3942] overflow-hidden shadow-sm mx-auto max-w-7xl">
          <div className="flex h-full">

            {/* Sidebar — full width on mobile when no conversation open, hidden when conversation is open */}
            <div className={`
              flex-shrink-0 border-r dark:border-gray-700 border-slate-100 dark:border-[#2a3942]
              ${isConversationOpen
                ? 'hidden lg:flex lg:w-80 xl:w-96 flex-col'
                : 'flex flex-col w-full lg:w-80 xl:w-96'}
            `}>
              <ConversationList
                conversations={conversations}
                activeId={convId}
                onSelect={handleSelectConversation}
                isLoading={isLoading && conversations.length === 0}
              />
            </div>

            {/* Chat area */}
            <div className={`
              flex-1 min-w-0 min-h-0 flex-col
              ${isConversationOpen ? 'flex' : 'hidden lg:flex'}
            `}>
              {convId && activeOtherUser ? (
                <MessageThread
                  conversationId={convId}
                  otherUser={activeOtherUser}
                  onBack={handleBack}
                  onRefreshList={fetchConversations}
                />
              ) : (
                /* Desktop empty state */
                <div className="flex-1 flex items-center justify-center bg-[#0b141a]"
                  style={{
                    backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.025) 1px, transparent 0)',
                    backgroundSize: '24px 24px',
                  }}
                >
                  <div className="text-center max-w-xs px-4">
                    <div className="w-20 h-20 bg-indigo-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                      <MessageSquare size={32} className="text-indigo-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2">Your Messages</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      Select a conversation to start chatting with your connected roommates.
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
