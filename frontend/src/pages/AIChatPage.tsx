import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import DOMPurify from 'dompurify';
import {
  Send,
  Bot,
  User,
  Loader2,
  ThumbsUp,
  ThumbsDown,
  Copy,
  Check,
  MessageSquare,
  Trash2,
  Zap,
  Brain,
  Compass,
  Award,
  HelpCircle,
  PanelLeftClose,
  PanelLeft,
  Pin,
  Clock,
  ExternalLink,
  Search,
  Sparkles,
  GraduationCap,
  Building2,
  Briefcase,
} from 'lucide-react';
import {
  aiChatStream,
  AISearchResult,
  ENTITY_TYPE_LABELS,
} from '../services/aiApi';
import { formatSafeInlineMarkdown } from '../utils/sanitizeHtml';
import { getSEOMetadata, useSEO } from '../seo';
import { trackAIChatInitiated } from '../utils/analytics';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
  feedback?: 'positive' | 'negative';
  sources?: AISearchResult[];
}

interface ChatSession {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: Date;
  messageCount: number;
  messages: Message[];
  isPinned: boolean;
}

interface SuggestedPrompt {
  id: string;
  text: string;
  icon: React.ReactNode;
}

// ─── Component ────────────────────────────────────────────────────────────────
const AIChatPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  useSEO(getSEOMetadata('/ai-chat'));

  // State
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState('');
  const [showWelcome, setShowWelcome] = useState(true);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [expandedSources, setExpandedSources] = useState<string | null>(null);
  const abortRef = useRef<(() => void) | null>(null);

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // ─── Session Persistence ──────────────────────────────────────────────────
  const loadSessions = (): ChatSession[] => {
    try {
      const saved = localStorage.getItem('careerPilotChatHistory');
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.map((s: ChatSession) => ({
          ...s,
          timestamp: new Date(s.timestamp),
          messages: s.messages.map((m: Message) => ({
            ...m,
            timestamp: new Date(m.timestamp),
          })),
        }));
      }
    } catch (e) {
      console.error('Error loading sessions:', e);
    }
    return [];
  };

  const saveSessions = (sessionsToSave: ChatSession[]) => {
    try {
      localStorage.setItem('careerPilotChatHistory', JSON.stringify(sessionsToSave));
    } catch (e) {
      console.error('Error saving sessions:', e);
    }
  };

  const saveCurrentChat = useCallback(() => {
    if (messages.length === 0) return;
    const firstUserMsg = messages.find((m) => m.role === 'user');
    const title = firstUserMsg
      ? firstUserMsg.content.slice(0, 40) + (firstUserMsg.content.length > 40 ? '...' : '')
      : 'New Chat';
    const lastMessage = messages[messages.length - 1];

    const session: ChatSession = {
      id: currentSessionId,
      title,
      lastMessage: lastMessage.content.slice(0, 60) + (lastMessage.content.length > 60 ? '...' : ''),
      timestamp: new Date(),
      messageCount: messages.length,
      messages,
      isPinned: false,
    };

    setSessions((prev) => {
      const idx = prev.findIndex((s) => s.id === currentSessionId);
      let updated: ChatSession[];
      if (idx >= 0) {
        updated = [...prev];
        updated[idx] = { ...session, isPinned: prev[idx].isPinned };
      } else {
        updated = [session, ...prev];
      }
      updated.sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      });
      updated = updated.slice(0, 50);
      saveSessions(updated);
      return updated;
    });
  }, [messages, currentSessionId]);

  const startNewChat = () => {
    if (messages.length > 0) saveCurrentChat();
    abortRef.current?.();
    setCurrentSessionId(`session_${Date.now()}`);
    setMessages([]);
    setShowWelcome(true);
    setActiveSessionId(null);
  };

  const loadSession = (session: ChatSession) => {
    if (messages.length > 0 && currentSessionId !== session.id) saveCurrentChat();
    abortRef.current?.();
    setCurrentSessionId(session.id);
    setMessages(session.messages);
    setShowWelcome(false);
    setActiveSessionId(session.id);
  };

  const togglePinSession = (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions((prev) => {
      const updated = prev.map((s) => (s.id === sessionId ? { ...s, isPinned: !s.isPinned } : s));
      updated.sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      });
      saveSessions(updated);
      return updated;
    });
  };

  const deleteSession = (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Delete this chat? This cannot be undone.')) return;
    setSessions((prev) => {
      const updated = prev.filter((s) => s.id !== sessionId);
      saveSessions(updated);
      return updated;
    });
    if (sessionId === currentSessionId) startNewChat();
  };

  const formatTimestamp = (date: Date): string => {
    const days = Math.floor((Date.now() - new Date(date).getTime()) / 86_400_000);
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  // ─── Suggested prompts ─────────────────────────────────────────────────────
  const suggestedPrompts: SuggestedPrompt[] = [
    { id: '1', text: "I'm in Class 10, help me choose a stream", icon: <Compass className="w-5 h-5" /> },
    { id: '2', text: 'Best engineering colleges in India?', icon: <Building2 className="w-5 h-5" /> },
    { id: '3', text: 'How to prepare for NEET 2025?', icon: <GraduationCap className="w-5 h-5" /> },
    { id: '4', text: "I'm confused about my career path", icon: <HelpCircle className="w-5 h-5" /> },
    { id: '5', text: 'Find internships for computer science', icon: <Briefcase className="w-5 h-5" /> },
    { id: '6', text: 'Compare IIT vs NIT vs BITS', icon: <Award className="w-5 h-5" /> },
  ];

  // ─── Effects ───────────────────────────────────────────────────────────────
  useEffect(() => {
    setCurrentSessionId(`session_${Date.now()}`);
    setSessions(loadSessions());
  }, []);

  useEffect(() => {
    if (messages.length > 0 && currentSessionId) saveCurrentChat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle ?q= query param from search bar's "Continue in AI Chat"
  useEffect(() => {
    const q = searchParams.get('q');
    if (q && messages.length === 0) {
      handleSendMessage(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // ─── Send Message (uses AI service with RAG + streaming) ──────────────────
  const handleSendMessage = async (messageText?: string) => {
    const text = messageText || inputValue.trim();
    if (!text || isLoading) return;

    if (messages.length === 0) {
      trackAIChatInitiated(text);
    }

    setShowWelcome(false);
    setInputValue('');

    const userMessage: Message = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    const assistantMessageId = `msg_${Date.now() + 1}`;
    const assistantMessage: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      isStreaming: true,
      sources: [],
    };

    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setIsLoading(true);

    // Build conversation history for context
    const history = messages
      .filter((m) => m.role !== 'system')
      .slice(-10)
      .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));

    try {
      const abort = aiChatStream(text, currentSessionId, history, {
        onSources: (sources: AISearchResult[]) => {
          setMessages((prev) =>
            prev.map((msg) => (msg.id === assistantMessageId ? { ...msg, sources } : msg)),
          );
        },
        onChunk: (chunk: string) => {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMessageId ? { ...msg, content: msg.content + chunk } : msg,
            ),
          );
        },
        onDone: () => {
          setMessages((prev) =>
            prev.map((msg) => (msg.id === assistantMessageId ? { ...msg, isStreaming: false } : msg)),
          );
          setIsLoading(false);
          abortRef.current = null;
        },
        onError: (err: string) => {
          console.error('AI chat error:', err);
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMessageId
                ? {
                    ...msg,
                    content: msg.content || 'Sorry, I encountered an error. Please try again.',
                    isStreaming: false,
                  }
                : msg,
            ),
          );
          setIsLoading(false);
          abortRef.current = null;
        },
      });
      abortRef.current = () => abort.abort();
    } catch (err) {
      console.error('Chat stream init error:', err);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMessageId
            ? { ...msg, content: 'Failed to connect to AI. Please try again.', isStreaming: false }
            : msg,
        ),
      );
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const copyMessage = (id: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const provideFeedback = (messageId: string, feedback: 'positive' | 'negative') => {
    setMessages((prev) => prev.map((msg) => (msg.id === messageId ? { ...msg, feedback } : msg)));
  };

  // ─── Format Content (markdown-like) ──────────────────────────────────────
  // SECURITY: formatSafeInlineMarkdown escapes raw input first, then DOMPurify
  // acts as a final output safety net to strip any remaining injection vectors.
  const PURIFY_CONFIG: DOMPurify.Config = {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br', 'ul', 'ol', 'li',
                   'code', 'pre', 'span', 'h1', 'h2', 'h3', 'a'],
    ALLOWED_ATTR: ['class', 'href', 'target', 'rel'],
  };

  const formatContent = (content: string) => {
    const lines = content.split('\n');
    return lines.map((line, index) => {
      if (line.startsWith('## '))
        return (
          <h2 key={index} className="text-xl font-bold text-gray-800 dark:text-gray-100 mt-4 mb-2">
            {line.replace('## ', '')}
          </h2>
        );
      if (line.startsWith('### '))
        return (
          <h3 key={index} className="text-lg font-semibold text-gray-800 dark:text-gray-100 mt-3 mb-2">
            {line.replace('### ', '')}
          </h3>
        );

      const processed = formatSafeInlineMarkdown(line);

      if (line.startsWith('- ') || line.startsWith('• '))
        return (
          <li
            key={index}
            className="ml-4 text-gray-700 dark:text-gray-300"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(processed.replace(/^[-•]\s/, ''), PURIFY_CONFIG) }}
          />
        );
      if (line.match(/^\d+\.\s/))
        return (
          <li
            key={index}
            className="ml-4 text-gray-700 dark:text-gray-300 list-decimal"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(processed.replace(/^\d+\.\s/, ''), PURIFY_CONFIG) }}
          />
        );
      if (!line.trim()) return <br key={index} />;
      return (
        <p
          key={index}
          className="text-gray-700 dark:text-gray-300 my-1"
          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(processed, PURIFY_CONFIG) }}
        />
      );
    });
  };

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      <div className="flex h-[calc(100vh-64px)]">
        {/* ── Sidebar ─────────────────────────────────────────────────── */}
        <AnimatePresence>
          {showSidebar && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden"
            >
              <div className="p-4 border-b dark:border-gray-700">
                <button
                  onClick={startNewChat}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-primary-600 to-blue-600 text-white rounded-xl font-medium hover:shadow-lg dark:shadow-gray-900/30 transition-all"
                >
                  <MessageSquare className="w-5 h-5" />
                  New Chat
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                {/* Pinned */}
                {sessions.filter((s) => s.isPinned).length > 0 && (
                  <div className="mb-4">
                    <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-3 flex items-center gap-1">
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
                            onLoad={loadSession}
                            onPin={togglePinSession}
                            onDelete={deleteSession}
                            formatTimestamp={formatTimestamp}
                          />
                        ))}
                    </div>
                  </div>
                )}

                {/* Recent */}
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-3 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Recent Chats
                  </h3>
                  {sessions.filter((s) => !s.isPinned).length === 0 ? (
                    <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-4">No previous chats</p>
                  ) : (
                    <div className="space-y-1">
                      {sessions
                        .filter((s) => !s.isPinned)
                        .map((session) => (
                          <SessionItem
                            key={session.id}
                            session={session}
                            isActive={activeSessionId === session.id}
                            onLoad={loadSession}
                            onPin={togglePinSession}
                            onDelete={deleteSession}
                            formatTimestamp={formatTimestamp}
                          />
                        ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="p-4 border-t dark:border-gray-700">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Brain className="w-5 h-5 text-primary-500" />
                  <span>CareerPilot AI v3.0</span>
                </div>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Powered by Gemini + RAG</p>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* ── Main Chat ───────────────────────────────────────────────── */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowSidebar(!showSidebar)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                title={showSidebar ? 'Hide sidebar' : 'Show sidebar'}
              >
                {showSidebar ? (
                  <PanelLeftClose className="w-5 h-5" />
                ) : (
                  <PanelLeft className="w-5 h-5" />
                )}
              </button>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-blue-600 rounded-xl flex items-center justify-center">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="font-semibold text-gray-800 dark:text-white">CareerPilot AI</h1>
                  <div className="flex items-center gap-1 text-xs text-green-600">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    Online &bull; Searches across all platform data
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isLoading && (
                <button
                  onClick={() => abortRef.current?.()}
                  className="px-3 py-1.5 text-xs bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium"
                >
                  Stop
                </button>
              )}
              <button
                onClick={startNewChat}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400"
                title="New chat"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto">
            {showWelcome ? (
              <WelcomeScreen suggestedPrompts={suggestedPrompts} onPromptClick={handleSendMessage} />
            ) : (
              <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-4 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
                  >
                    {/* Avatar */}
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        message.role === 'user'
                          ? 'bg-gradient-to-br from-green-500 to-emerald-600'
                          : 'bg-gradient-to-br from-primary-500 to-blue-600'
                      }`}
                    >
                      {message.role === 'user' ? (
                        <User className="w-5 h-5 text-white" />
                      ) : (
                        <Bot className="w-5 h-5 text-white" />
                      )}
                    </div>

                    {/* Content */}
                    <div className={`flex-1 max-w-[80%] ${message.role === 'user' ? 'text-right' : ''}`}>
                      <div
                        className={`inline-block rounded-2xl px-5 py-4 ${
                          message.role === 'user'
                            ? 'bg-gradient-to-br from-primary-600 to-blue-600 text-white'
                            : 'bg-white dark:bg-gray-800 shadow-soft border border-gray-100 dark:border-gray-700'
                        }`}
                      >
                        {message.role === 'user' ? (
                          <p className="whitespace-pre-wrap">{message.content}</p>
                        ) : (
                          <div className="prose prose-sm max-w-none dark:prose-invert">
                            {formatContent(message.content)}
                            {message.isStreaming && (
                              <span className="inline-block w-2 h-5 bg-primary-500 animate-pulse ml-1" />
                            )}
                          </div>
                        )}
                      </div>

                      {/* Sources (RAG context cards) */}
                      {message.role === 'assistant' &&
                        message.sources &&
                        message.sources.length > 0 && (
                          <div className="mt-2">
                            <button
                              onClick={() =>
                                setExpandedSources(expandedSources === message.id ? null : message.id)
                              }
                              className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline"
                            >
                              <Search className="w-3 h-3" />
                              {message.sources.length} sources found
                              <span className="text-gray-400 dark:text-gray-500">
                                {expandedSources === message.id ? '▲' : '▼'}
                              </span>
                            </button>
                            <AnimatePresence>
                              {expandedSources === message.id && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  className="overflow-hidden"
                                >
                                  <div className="mt-2 flex flex-wrap gap-2">
                                    {message.sources.map((src, i) => {
                                      const meta = ENTITY_TYPE_LABELS[src.type];
                                      return (
                                        <a
                                          key={i}
                                          href={src.url}
                                          className="flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-500 transition-colors text-left max-w-xs"
                                        >
                                          <span className="text-lg flex-shrink-0">
                                            {meta?.icon || '📄'}
                                          </span>
                                          <div className="min-w-0">
                                            <p className="text-xs font-medium text-gray-800 dark:text-gray-200 truncate">
                                              {src.title}
                                            </p>
                                            <p className="text-[10px] text-gray-500 dark:text-gray-400">
                                              {meta?.label} &bull; {src.relevance}% match
                                            </p>
                                          </div>
                                          <ExternalLink className="w-3 h-3 text-gray-400 dark:text-gray-500 flex-shrink-0" />
                                        </a>
                                      );
                                    })}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        )}

                      {/* Actions */}
                      {message.role === 'assistant' && !message.isStreaming && (
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            onClick={() => copyMessage(message.id, message.content)}
                            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-400 hover:text-gray-600 dark:text-gray-300"
                            title="Copy"
                          >
                            {copiedId === message.id ? (
                              <Check className="w-4 h-4 text-green-500" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            onClick={() => provideFeedback(message.id, 'positive')}
                            className={`p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors ${
                              message.feedback === 'positive'
                                ? 'text-green-500'
                                : 'text-gray-400 hover:text-gray-600 dark:text-gray-300'
                            }`}
                            title="Good"
                          >
                            <ThumbsUp className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => provideFeedback(message.id, 'negative')}
                            className={`p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors ${
                              message.feedback === 'negative'
                                ? 'text-red-500'
                                : 'text-gray-400 hover:text-gray-600 dark:text-gray-300'
                            }`}
                            title="Bad"
                          >
                            <ThumbsDown className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}

                {/* Typing indicator */}
                {isLoading && messages[messages.length - 1]?.content === '' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-blue-600 flex items-center justify-center">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-2xl px-5 py-4 shadow-soft border border-gray-100 dark:border-gray-700">
                      <div className="flex gap-1">
                        <span
                          className="typing-dot typing-dot-delay-0"
                        />
                        <span
                          className="typing-dot typing-dot-delay-150"
                        />
                        <span
                          className="typing-dot typing-dot-delay-300"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Input */}
          <div className="bg-white dark:bg-gray-800 border-t dark:border-gray-700 px-4 py-4">
            <div className="max-w-4xl mx-auto">
              <div className="relative flex items-end gap-3">
                <div className="flex-1 relative">
                  <textarea
                    ref={inputRef}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyPress}
                    placeholder="Ask me anything — I'll search across colleges, careers, jobs, coaching & more..."
                    className="w-full resize-none rounded-2xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all max-h-32 min-h-12"
                    rows={1}
                  />
                </div>
                <button
                  onClick={() => handleSendMessage()}
                  disabled={!inputValue.trim() || isLoading}
                  className={`p-3 rounded-xl transition-all ${
                    inputValue.trim() && !isLoading
                      ? 'bg-gradient-to-r from-primary-600 to-blue-600 text-white hover:shadow-lg dark:shadow-gray-900/30'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                </button>
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-500 text-center mt-3">
                AI searches across all CareerPilot data — colleges, coaching, careers, jobs, papers,
                tutors & more. Always verify important info.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Sub-components ──────────────────────────────────────────────────────────

const SessionItem: React.FC<{
  session: ChatSession;
  isActive: boolean;
  onLoad: (s: ChatSession) => void;
  onPin: (id: string, e: React.MouseEvent) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  formatTimestamp: (d: Date) => string;
}> = ({ session, isActive, onLoad, onPin, onDelete, formatTimestamp }) => (
  <div
    className={`group relative w-full text-left p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer ${
      isActive ? 'bg-blue-50 dark:bg-blue-900/30 border-l-2 border-blue-500' : ''
    }`}
    onClick={() => onLoad(session)}
  >
    <div className="flex items-start justify-between gap-2">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{session.title}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{session.lastMessage}</p>
        <div className="flex items-center gap-1 mt-1 text-xs text-gray-400">
          <Clock className="w-3 h-3" />
          {formatTimestamp(session.timestamp)}
        </div>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => onPin(session.id, e)}
          className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors"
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
          className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded transition-colors"
          title="Delete"
        >
          <Trash2 className="w-3.5 h-3.5 text-red-500" />
        </button>
      </div>
    </div>
  </div>
);

const WelcomeScreen: React.FC<{
  suggestedPrompts: SuggestedPrompt[];
  onPromptClick: (text: string) => void;
}> = ({ suggestedPrompts, onPromptClick }) => (
  <div className="max-w-4xl mx-auto px-4 py-12">
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
      <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg dark:shadow-gray-900/30">
        <Bot className="w-10 h-10 text-white" />
      </div>
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-3">
        Welcome to{' '}
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-blue-600">
          CareerPilot AI
        </span>
      </h1>
      <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
        Your AI-powered career assistant. I search across <strong>all platform data</strong> —
        colleges, coaching, careers, jobs, papers, tutors & accommodation — and give you answers with
        direct links.
      </p>
    </motion.div>

    <div className="grid md:grid-cols-3 gap-4 mb-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-soft border border-gray-100 dark:border-gray-700"
      >
        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center mb-4">
          <Search className="w-6 h-6 text-blue-600" />
        </div>
        <h3 className="font-semibold text-gray-800 dark:text-white mb-2">Platform-Wide Search</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Searches across ALL platform data and returns results with direct links
        </p>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-soft border border-gray-100 dark:border-gray-700"
      >
        <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center mb-4">
          <Sparkles className="w-6 h-6 text-purple-600" />
        </div>
        <h3 className="font-semibold text-gray-800 dark:text-white mb-2">AI-Powered Answers</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Gemini AI understands context and gives personalized career guidance
        </p>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-soft border border-gray-100 dark:border-gray-700"
      >
        <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center mb-4">
          <Zap className="w-6 h-6 text-green-600" />
        </div>
        <h3 className="font-semibold text-gray-800 dark:text-white mb-2">Real-Time Streaming</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          See answers appear in real-time with RAG source citations
        </p>
      </motion.div>
    </div>

    <div>
      <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 text-center">
        Try asking me...
      </h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {suggestedPrompts.map((prompt) => (
          <motion.button
            key={prompt.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.02 }}
            onClick={() => onPromptClick(prompt.text)}
            className="flex items-center gap-3 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-600 hover:shadow-md transition-all text-left"
          >
            <div className="w-10 h-10 bg-primary-50 dark:bg-primary-900/30 rounded-lg flex items-center justify-center text-primary-600">
              {prompt.icon}
            </div>
            <span className="text-sm text-gray-700 dark:text-gray-300">{prompt.text}</span>
          </motion.button>
        ))}
      </div>
    </div>
  </div>
);

export default AIChatPage;
