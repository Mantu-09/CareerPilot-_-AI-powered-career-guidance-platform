import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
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
  Square,
  ChevronRight,
  Mic,
  MicOff,
  Trophy,
  X,
} from 'lucide-react';
import {
  aiChatStream,
  AISearchResult,
  ENTITY_TYPE_LABELS,
  generateSessionTitle,
  fetchStudentProfile,
  saveStudentProfile,
  InterviewConfig,
} from '../services/aiApi';
import CardRenderer from '../components/chat/CardRenderer';
import { getSEOMetadata, useSEO } from '../seo';
import { trackAIChatInitiated } from '../utils/analytics';
import { useAuth } from '../context/AuthContext';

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
  category: string;
}

// ─── Markdown Renderer ────────────────────────────────────────────────────────
// Sanitize href props to prevent javascript: protocol injection
const safeLinkProps = (href: string | undefined) => {
  if (!href) return {};
  const sanitized = DOMPurify.sanitize(href, { ALLOWED_URI_REGEXP: /^(https?|\/)/i });
  if (!sanitized) return {};
  const isExternal = sanitized.startsWith('http');
  return {
    href: sanitized,
    ...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {}),
  };
};

const MarkdownRenderer: React.FC<{ content: string }> = ({ content }) => (
  <ReactMarkdown
    remarkPlugins={[remarkGfm]}
    rehypePlugins={[rehypeRaw]}
    components={{
      // Code blocks with syntax highlighting
      code({ node, className, children, ...props }: any) {
        const match = /language-(\w+)/.exec(className || '');
        const inline = !match;

        // Intercept ```card blocks → render structured AI cards
        if (match && match[1] === 'card') {
          return <CardRenderer rawJson={String(children).replace(/\n$/, '')} />;
        }

        return !inline ? (
          <SyntaxHighlighter
            style={oneDark as any}
            language={match![1]}
            PreTag="div"
            className="rounded-lg text-sm my-3 overflow-x-auto"
            {...props}
          >
            {String(children).replace(/\n$/, '')}
          </SyntaxHighlighter>
        ) : (
          <code
            className="bg-gray-100 dark:bg-gray-700 text-pink-600 dark:text-pink-400 px-1.5 py-0.5 rounded text-sm font-mono"
            {...props}
          >
            {children}
          </code>
        );
      },
      // Tables
      table: ({ children }) => (
        <div className="overflow-x-auto my-3">
          <table className="min-w-full border-collapse border border-gray-200 dark:border-gray-700 rounded-lg text-sm">
            {children}
          </table>
        </div>
      ),
      thead: ({ children }) => (
        <thead className="bg-gray-50 dark:bg-gray-800">{children}</thead>
      ),
      th: ({ children }) => (
        <th className="border border-gray-200 dark:border-gray-700 px-3 py-2 text-left font-semibold text-gray-700 dark:text-gray-300">
          {children}
        </th>
      ),
      td: ({ children }) => (
        <td className="border border-gray-200 dark:border-gray-700 px-3 py-2 text-gray-600 dark:text-gray-400">
          {children}
        </td>
      ),
      // Headings
      h1: ({ children }) => (
        <h1 className="text-xl font-bold text-gray-900 dark:text-white mt-4 mb-2">{children}</h1>
      ),
      h2: ({ children }) => (
        <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mt-4 mb-2">{children}</h2>
      ),
      h3: ({ children }) => (
        <h3 className="text-base font-semibold text-gray-800 dark:text-gray-100 mt-3 mb-1">{children}</h3>
      ),
      // Links
      a: ({ href, children }) => {
        const linkProps = safeLinkProps(href);
        return (
          <a
            {...linkProps}
            className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
          >
            {children}
          </a>
        );
      },
      // Lists
      ul: ({ children }) => (
        <ul className="list-disc list-outside ml-5 space-y-1 my-2 text-gray-700 dark:text-gray-300">
          {children}
        </ul>
      ),
      ol: ({ children }) => (
        <ol className="list-decimal list-outside ml-5 space-y-1 my-2 text-gray-700 dark:text-gray-300">
          {children}
        </ol>
      ),
      li: ({ children }) => <li className="leading-relaxed">{children}</li>,
      // Paragraphs
      p: ({ children }) => (
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-2">{children}</p>
      ),
      // Block quotes
      blockquote: ({ children }) => (
        <blockquote className="border-l-4 border-blue-400 pl-4 my-3 italic text-gray-600 dark:text-gray-400">
          {children}
        </blockquote>
      ),
      // Horizontal rule
      hr: () => <hr className="border-gray-200 dark:border-gray-700 my-4" />,
      // Strong/bold
      strong: ({ children }) => (
        <strong className="font-semibold text-gray-900 dark:text-white">{children}</strong>
      ),
      // Emphasis/italic
      em: ({ children }) => <em className="italic text-gray-700 dark:text-gray-300">{children}</em>,
    }}
  >
    {content}
  </ReactMarkdown>
);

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
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const abortRef = useRef<(() => void) | null>(null);
  // Track whether the current exchange is the first in a session (for auto-title)
  const isFirstMessageRef = useRef<boolean>(false);
  // Store user text at send time so onDone closure can access it
  const firstUserTextRef = useRef<string>('');

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // ─── Auth & Onboarding ─────────────────────────────────────────────────────
  const { user, isAuthenticated } = useAuth();
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [onboardingData, setOnboardingData] = useState<{
    currentClass: string;
    targetExams: string;
    city: string;
  }>({ currentClass: '', targetExams: '', city: '' });
  const [onboardingSaving, setOnboardingSaving] = useState(false);
  const onboardingChecked = useRef(false);

  // Check if user needs onboarding (once after auth)
  useEffect(() => {
    if (!isAuthenticated || onboardingChecked.current) return;
    onboardingChecked.current = true;

    fetchStudentProfile().then((data) => {
      if (data && (data.needsOnboarding || !data.profileExists)) {
        setShowOnboarding(true);
      }
    });
  }, [isAuthenticated]);

  const handleOnboardingSelect = (field: string, value: string) => {
    setOnboardingData((prev) => ({ ...prev, [field]: value }));
    if (field !== 'city') {
      // Auto-advance to next step for card selections
      setTimeout(() => setOnboardingStep((s) => s + 1), 200);
    }
  };

  const handleOnboardingSubmit = async () => {
    setOnboardingSaving(true);
    try {
      await saveStudentProfile({
        firstName: user?.firstName || 'Student',
        lastName: user?.lastName || '',
        currentClass: onboardingData.currentClass,
        targetExams: JSON.stringify(onboardingData.targetExams ? [onboardingData.targetExams] : []),
        city: onboardingData.city || undefined,
        onboardingCompleted: true,
        onboardingStep: 7,
        country: 'India',
      });
    } catch {
      // Non-fatal — profile save failure shouldn't block chat
    }
    setOnboardingSaving(false);
    setShowOnboarding(false);
  };

  // ─── Voice Input ──────────────────────────────────────────────────────────
  const [isListening, setIsListening] = useState(false);
  const [voiceLang, setVoiceLang] = useState<'en-IN' | 'hi-IN'>('hi-IN');
  const recognitionRef = useRef<any>(null);

  const speechSupported = typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  const startVoice = useCallback(() => {
    if (!speechSupported) {
      alert('Voice input not supported in this browser. Try Chrome.');
      return;
    }

    // If already listening, stop
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = voiceLang;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };
    recognition.onerror = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((r: any) => r[0].transcript)
        .join('');
      setInputValue(transcript);
      // Auto-resize textarea after voice fills it
      if (inputRef.current) {
        inputRef.current.style.height = 'auto';
        inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 200) + 'px';
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [speechSupported, isListening, voiceLang]);

  // Cleanup recognition on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  // ─── Interview Mode ──────────────────────────────────────────────────────────
  const [showInterviewSetup, setShowInterviewSetup] = useState(false);
  const [interviewActive, setInterviewActive] = useState(false);
  const [interviewConfig, setInterviewConfig] = useState<InterviewConfig | null>(null);

  const startInterview = (config: InterviewConfig) => {
    setInterviewConfig(config);
    setInterviewActive(true);
    setShowInterviewSetup(false);
    // Send the initialisation message — backend generates Q1
    handleSendMessage('__INTERVIEW_START__', config);
  };

  const endInterview = () => {
    setInterviewActive(false);
    setInterviewConfig(null);
  };

  // Count AI questions to update banner — detect 'Q\d+.' pattern in last AI message
  const lastAIContent = messages.filter((m) => m.role === 'assistant').slice(-1)[0]?.content || '';
  const questionMatch = lastAIContent.match(/Q(\d+)\./g);
  const latestQNum = questionMatch ? Number(questionMatch[questionMatch.length - 1].replace('Q', '').replace('.', '')) : 0;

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

  // ─── Update session title (called after AI title generation) ─────────────
  const updateSessionTitle = useCallback((sessionId: string, title: string) => {
    setSessions((prev) => {
      const updated = prev.map((s) => (s.id === sessionId ? { ...s, title } : s));
      saveSessions(updated);
      return updated;
    });
  }, []);

  const startNewChat = () => {
    if (messages.length > 0) saveCurrentChat();
    abortRef.current?.();
    setCurrentSessionId(`session_${Date.now()}`);
    setMessages([]);
    setShowWelcome(true);
    setActiveSessionId(null);
    setMobileSidebarOpen(false);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const loadSession = (session: ChatSession) => {
    if (messages.length > 0 && currentSessionId !== session.id) saveCurrentChat();
    abortRef.current?.();
    setCurrentSessionId(session.id);
    setMessages(session.messages);
    setShowWelcome(false);
    setActiveSessionId(session.id);
    setMobileSidebarOpen(false);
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

  // ─── Auto-resize textarea ────────────────────────────────────────────────
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
    // Auto-resize
    const ta = e.target;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 200) + 'px';
  };

  const resetTextareaHeight = () => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
    }
  };

  // ─── Suggested prompts ────────────────────────────────────────────────────
  const suggestedPrompts: SuggestedPrompt[] = [
    {
      id: '1',
      text: "I'm in Class 10, help me choose a stream",
      icon: <Compass className="w-5 h-5" />,
      category: 'Stream Selection',
    },
    {
      id: '2',
      text: 'Best engineering colleges in India under ₹5L fees?',
      icon: <Building2 className="w-5 h-5" />,
      category: 'College Search',
    },
    {
      id: '3',
      text: 'How to prepare for NEET 2025 in 6 months?',
      icon: <GraduationCap className="w-5 h-5" />,
      category: 'Exam Prep',
    },
    {
      id: '4',
      text: "I'm confused about my career — I like both art and science",
      icon: <HelpCircle className="w-5 h-5" />,
      category: 'Career Guidance',
    },
    {
      id: '5',
      text: 'Find internships for computer science students in Bangalore',
      icon: <Briefcase className="w-5 h-5" />,
      category: 'Jobs & Internships',
    },
    {
      id: '6',
      text: 'Compare IIT vs NIT vs BITS for CS/ECE',
      icon: <Award className="w-5 h-5" />,
      category: 'College Comparison',
    },
  ];

  // ─── Effects ──────────────────────────────────────────────────────────────
  useEffect(() => {
    setCurrentSessionId(`session_${Date.now()}`);
    setSessions(loadSessions());
    setTimeout(() => inputRef.current?.focus(), 300);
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

  // Close mobile sidebar on resize to desktop
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 768) setMobileSidebarOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // ─── Send Message ─────────────────────────────────────────────────────────
  const handleSendMessage = async (messageText?: string, ivConfig?: InterviewConfig) => {
    const text = messageText || inputValue.trim();
    if (!text || isLoading) return;

    // Detect stop/exit keywords during interview
    const exitKeywords = ['stop', 'exit', 'quit', 'end interview', 'cancel interview'];
    if (interviewActive && exitKeywords.some((k) => text.toLowerCase().includes(k))) {
      endInterview();
      return;
    }

    if (messages.length === 0) {
      trackAIChatInitiated(text);
      // Mark this as the first message for auto-title generation
      isFirstMessageRef.current = true;
      firstUserTextRef.current = text;
    } else {
      isFirstMessageRef.current = false;
    }

    setShowWelcome(false);
    setInputValue('');
    resetTextareaHeight();

    const userMessage: Message = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: text === '__INTERVIEW_START__' ? '🎤 Starting mock interview...' : text,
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
      // Determine interview context
      const activeInterviewConfig = ivConfig || (interviewActive ? interviewConfig : null);
      const isInterviewMessage = !!(ivConfig || interviewActive);

      const controller = aiChatStream(text === '__INTERVIEW_START__' ? `Start the interview` : text, currentSessionId, history, {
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
          setTimeout(() => inputRef.current?.focus(), 100);

          // Auto-generate session title after first exchange completes
          if (isFirstMessageRef.current) {
            isFirstMessageRef.current = false;
            const capturedSessionId = currentSessionId;
            const capturedText = firstUserTextRef.current;
            generateSessionTitle(capturedText).then((generatedTitle) => {
              updateSessionTitle(capturedSessionId, generatedTitle);
            });
          }
        },
        onError: (err: string) => {
          console.error('AI chat error:', err);
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMessageId
                ? {
                    ...msg,
                    content:
                      msg.content ||
                      '⚠️ Sorry, I encountered an error. Please try again — or check your internet connection.',
                    isStreaming: false,
                  }
                : msg,
            ),
          );
          setIsLoading(false);
          abortRef.current = null;
        },
      },
        isInterviewMessage ? true : undefined,
        activeInterviewConfig ?? undefined,
      );
      abortRef.current = () => controller.abort();
    } catch (err) {
      console.error('Chat stream init error:', err);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMessageId
            ? {
                ...msg,
                content: '⚠️ Failed to connect to CareerPilot AI. Please try again.',
                isStreaming: false,
              }
            : msg,
        ),
      );
      setIsLoading(false);
    }
  };

  const handleStopGeneration = () => {
    abortRef.current?.();
    setMessages((prev) =>
      prev.map((msg) =>
        msg.isStreaming
          ? {
              ...msg,
              isStreaming: false,
              content: msg.content + '\n\n*[Response stopped]*',
            }
          : msg,
      ),
    );
    setIsLoading(false);
    abortRef.current = null;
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

  // ─── Sidebar Component ────────────────────────────────────────────────────
  const SidebarContent = () => (
    <>
      <div className="p-4 border-b dark:border-gray-700 flex-shrink-0">
        <button
          id="new-chat-btn"
          onClick={startNewChat}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-primary-600 to-blue-600 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-primary-500/25 transition-all duration-200 active:scale-[0.98]"
        >
          <MessageSquare className="w-5 h-5" />
          New Chat
        </button>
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

      <div className="p-4 border-t dark:border-gray-700 flex-shrink-0">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <Brain className="w-5 h-5 text-primary-500" />
          <span className="font-medium">CareerPilot AI v3.0</span>
        </div>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Powered by Gemini + RAG</p>
      </div>
    </>
  );

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      <div className="flex h-[calc(100vh-64px)] relative">

        {/* ── Mobile Sidebar Overlay ───────────────────────────────────── */}
        <AnimatePresence>
          {mobileSidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 z-30 md:hidden"
                onClick={() => setMobileSidebarOpen(false)}
              />
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="fixed left-0 top-0 bottom-0 w-72 z-40 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col md:hidden"
              >
                <SidebarContent />
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* ── Desktop Sidebar ───────────────────────────────────────────── */}
        <AnimatePresence>
          {showSidebar && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="hidden md:flex bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex-col overflow-hidden flex-shrink-0"
            >
              <SidebarContent />
            </motion.aside>
          )}
        </AnimatePresence>

        {/* ── Main Chat Area ───────────────────────────────────────────── */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <div className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 px-4 py-3 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-3">
              {/* Mobile menu button */}
              <button
                id="mobile-sidebar-btn"
                onClick={() => setMobileSidebarOpen(true)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors md:hidden"
                title="Open chat history"
              >
                <PanelLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>
              {/* Desktop toggle */}
              <button
                id="toggle-sidebar-btn"
                onClick={() => setShowSidebar(!showSidebar)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors hidden md:block"
                title={showSidebar ? 'Hide sidebar' : 'Show sidebar'}
              >
                {showSidebar ? (
                  <PanelLeftClose className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                ) : (
                  <PanelLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                )}
              </button>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-blue-600 rounded-xl flex items-center justify-center shadow-md">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="font-semibold text-gray-800 dark:text-white text-base">CareerPilot AI</h1>
                  <div className="flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    Online &bull; Searches across all platform data
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isLoading && (
                <button
                  id="stop-generation-btn"
                  onClick={handleStopGeneration}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors font-medium border border-red-200 dark:border-red-800"
                >
                  <Square className="w-3 h-3 fill-current" />
                  Stop
                </button>
              )}
              <button
                id="new-chat-header-btn"
                onClick={startNewChat}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400"
                title="New chat"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Interview Mode Banner */}
          <AnimatePresence>
            {interviewActive && interviewConfig && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="flex items-center justify-between px-4 py-2 bg-indigo-600 dark:bg-indigo-700 text-white text-sm"
              >
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-yellow-300 flex-shrink-0" />
                  <span className="font-semibold">Mock Interview</span>
                  <span className="text-indigo-200">—</span>
                  <span className="text-indigo-100 truncate max-w-[200px]">{interviewConfig.target}</span>
                  {latestQNum > 0 && (
                    <span className="bg-indigo-500 px-2 py-0.5 rounded-full text-xs font-bold">
                      Q{latestQNum}/{interviewConfig.questionCount}
                    </span>
                  )}
                </div>
                <button
                  onClick={endInterview}
                  className="flex items-center gap-1 px-2.5 py-1 bg-indigo-500 hover:bg-indigo-400 rounded-lg text-xs font-medium transition-colors flex-shrink-0"
                >
                  <X className="w-3 h-3" />
                  End Interview
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto">
            {showWelcome ? (
              <>
                <WelcomeScreen
                  suggestedPrompts={suggestedPrompts}
                  onPromptClick={handleSendMessage}
                  onInterviewClick={() => setShowInterviewSetup(true)}
                />
                {/* Interview Setup Modal */}
                <AnimatePresence>
                  {showInterviewSetup && (
                    <InterviewSetupModal
                      onStart={startInterview}
                      onClose={() => setShowInterviewSetup(false)}
                    />
                  )}
                </AnimatePresence>
                {/* Onboarding Modal — overlays welcome screen */}
                <AnimatePresence>
                  {showOnboarding && isAuthenticated && (
                    <OnboardingModal
                      step={onboardingStep}
                      data={onboardingData}
                      saving={onboardingSaving}
                      userName={user?.firstName || ''}
                      onSelect={handleOnboardingSelect}
                      onBack={() => setOnboardingStep((s) => Math.max(1, s - 1))}
                      onSubmit={handleOnboardingSubmit}
                      onSkip={() => setShowOnboarding(false)}
                    />
                  )}
                </AnimatePresence>
              </>
            ) : (
              <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
                  >
                    {/* Avatar */}
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm ${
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
                    <div className={`flex-1 ${message.role === 'user' ? 'flex flex-col items-end' : ''}`}>
                      <div
                        className={`rounded-2xl px-5 py-4 max-w-[85%] md:max-w-[80%] ${
                          message.role === 'user'
                            ? 'bg-gradient-to-br from-primary-600 to-blue-600 text-white shadow-lg shadow-primary-500/20'
                            : 'bg-white dark:bg-gray-800 shadow-soft border border-gray-100 dark:border-gray-700 text-gray-800 dark:text-gray-200'
                        }`}
                      >
                        {message.role === 'user' ? (
                          <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
                        ) : (
                          <div className="prose prose-sm max-w-none dark:prose-invert text-sm leading-relaxed">
                            {message.content ? (
                              <MarkdownRenderer content={message.content} />
                            ) : null}
                            {message.isStreaming && (
                              <span className="inline-block w-2 h-4 bg-primary-500 animate-pulse ml-0.5 rounded-sm align-middle" />
                            )}
                          </div>
                        )}
                      </div>

                      {/* Sources */}
                      {message.role === 'assistant' &&
                        message.sources &&
                        message.sources.length > 0 && (
                          <div className="mt-2 max-w-[85%] md:max-w-[80%]">
                            <button
                              onClick={() =>
                                setExpandedSources(expandedSources === message.id ? null : message.id)
                              }
                              className="flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 hover:underline"
                            >
                              <Search className="w-3 h-3" />
                              {message.sources.length} platform sources found
                              <ChevronRight
                                className={`w-3 h-3 transition-transform ${
                                  expandedSources === message.id ? 'rotate-90' : ''
                                }`}
                              />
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
                                          className="flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-500 transition-colors text-left max-w-xs group"
                                        >
                                          <span className="text-base flex-shrink-0">
                                            {meta?.icon || '📄'}
                                          </span>
                                          <div className="min-w-0">
                                            <p className="text-xs font-medium text-gray-800 dark:text-gray-200 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400">
                                              {src.title}
                                            </p>
                                            <p className="text-[10px] text-gray-500 dark:text-gray-400">
                                              {meta?.label} &bull; {src.relevance}% match
                                            </p>
                                          </div>
                                          <ExternalLink className="w-3 h-3 text-gray-400 dark:text-gray-500 flex-shrink-0 group-hover:text-blue-500" />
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
                      {message.role === 'assistant' && !message.isStreaming && message.content && (
                        <div className="flex items-center gap-1 mt-2">
                          <button
                            id={`copy-msg-${message.id}`}
                            onClick={() => copyMessage(message.id, message.content)}
                            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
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
                                : 'text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300'
                            }`}
                            title="Good response"
                          >
                            <ThumbsUp className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => provideFeedback(message.id, 'negative')}
                            className={`p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors ${
                              message.feedback === 'negative'
                                ? 'text-red-500'
                                : 'text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300'
                            }`}
                            title="Bad response"
                          >
                            <ThumbsDown className="w-4 h-4" />
                          </button>
                        </div>
                      )}

                      {/* Timestamp */}
                      <p className="text-[10px] text-gray-400 dark:text-gray-600 mt-1 px-1">
                        {new Date(message.timestamp).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </motion.div>
                ))}

                {/* Typing indicator - only when no content yet */}
                {isLoading && messages[messages.length - 1]?.content === '' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-blue-600 flex items-center justify-center shadow-sm">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-2xl px-5 py-4 shadow-soft border border-gray-100 dark:border-gray-700">
                      <div className="flex gap-1.5 items-center">
                        <span className="typing-dot typing-dot-delay-0" />
                        <span className="typing-dot typing-dot-delay-150" />
                        <span className="typing-dot typing-dot-delay-300" />
                      </div>
                    </div>
                  </motion.div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="bg-white dark:bg-gray-800 border-t dark:border-gray-700 px-4 py-4 flex-shrink-0">
            <div className="max-w-3xl mx-auto">
              <div className="relative flex items-end gap-2">
                <div className="flex-1 relative">
                  <textarea
                    ref={inputRef}
                    id="chat-input"
                    value={inputValue}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyPress}
                    placeholder={isListening ? 'Listening... speak now' : 'Ask me anything about careers, colleges, exams, or your future...'}
                    disabled={isLoading}
                    className={`w-full resize-none rounded-2xl border bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 px-4 py-3.5 pr-4 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent focus:bg-white dark:focus:bg-gray-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm leading-relaxed ${
                      isListening
                        ? 'border-red-400 dark:border-red-500 ring-2 ring-red-200 dark:ring-red-900/30'
                        : 'border-gray-200 dark:border-gray-600'
                    }`}
                    rows={1}
                    style={{ maxHeight: '200px', minHeight: '52px' }}
                  />
                </div>

                {/* Voice input button */}
                <div className="flex flex-col items-center gap-1 flex-shrink-0">
                  <button
                    id="voice-input-btn"
                    onClick={startVoice}
                    disabled={!speechSupported || isLoading}
                    className={`relative p-3.5 rounded-xl transition-all duration-200 ${
                      isListening
                        ? 'bg-red-500 text-white shadow-lg shadow-red-500/30'
                        : speechSupported && !isLoading
                          ? 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 hover:text-gray-700 dark:hover:text-gray-200'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-300 dark:text-gray-600 cursor-not-allowed'
                    }`}
                    title={!speechSupported ? 'Voice input works best on Chrome' : isListening ? 'Stop listening' : `Voice input (${voiceLang === 'hi-IN' ? 'Hindi' : 'English'})`}
                  >
                    {isListening ? (
                      <>
                        <MicOff className="w-5 h-5 relative z-10" />
                        {/* Pulsing ring animation */}
                        <span className="absolute inset-0 rounded-xl bg-red-400 animate-ping opacity-40" />
                      </>
                    ) : (
                      <Mic className="w-5 h-5" />
                    )}
                  </button>

                  {/* Language toggle */}
                  {speechSupported && (
                    <div className="flex rounded-lg overflow-hidden border border-gray-200 dark:border-gray-600">
                      <button
                        onClick={() => setVoiceLang('en-IN')}
                        className={`px-1.5 py-0.5 text-[9px] font-bold transition-colors ${
                          voiceLang === 'en-IN'
                            ? 'bg-primary-500 text-white'
                            : 'bg-gray-50 dark:bg-gray-700 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
                        }`}
                        title="English voice input"
                      >
                        EN
                      </button>
                      <button
                        onClick={() => setVoiceLang('hi-IN')}
                        className={`px-1.5 py-0.5 text-[9px] font-bold transition-colors ${
                          voiceLang === 'hi-IN'
                            ? 'bg-primary-500 text-white'
                            : 'bg-gray-50 dark:bg-gray-700 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
                        }`}
                        title="Hindi voice input"
                      >
                        HI
                      </button>
                    </div>
                  )}
                </div>

                {/* Send button */}
                <button
                  id="send-message-btn"
                  onClick={() => handleSendMessage()}
                  disabled={!inputValue.trim() || isLoading}
                  className={`p-3.5 rounded-xl transition-all duration-200 flex-shrink-0 ${
                    inputValue.trim() && !isLoading
                      ? 'bg-gradient-to-r from-primary-600 to-blue-600 text-white hover:shadow-lg hover:shadow-primary-500/30 active:scale-95'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                  }`}
                  title="Send (Enter)"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                </button>
              </div>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 text-center mt-3">
                Press <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-gray-500 dark:text-gray-400 font-mono text-[10px]">Enter</kbd> to send &nbsp;·&nbsp;
                <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-gray-500 dark:text-gray-400 font-mono text-[10px]">Shift+Enter</kbd> for new line &nbsp;·&nbsp;
                🎤 Voice supports Hindi &amp; English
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

// ─── Onboarding Modal ────────────────────────────────────────────────────────

interface OnboardingModalProps {
  step: number;
  data: { currentClass: string; targetExams: string; city: string };
  saving: boolean;
  userName: string;
  onSelect: (field: string, value: string) => void;
  onBack: () => void;
  onSubmit: () => void;
  onSkip: () => void;
}

const stageOptions = [
  { value: '9', label: 'Class 9/10', emoji: '📚', desc: 'Exploring streams' },
  { value: '11', label: 'Class 11/12', emoji: '🎯', desc: 'Preparing for exams' },
  { value: 'dropper', label: 'Dropper', emoji: '🔄', desc: 'Gap year / retaking' },
  { value: 'graduate', label: 'Graduate', emoji: '🎓', desc: 'College student / passed out' },
];

const goalOptions = [
  { value: 'JEE', label: 'JEE / Engineering', emoji: '⚙️', desc: 'IITs, NITs, BITS' },
  { value: 'NEET', label: 'NEET / Medical', emoji: '🩺', desc: 'MBBS, BDS, BAMS' },
  { value: 'Other', label: 'Other Exam', emoji: '📝', desc: 'CLAT, CAT, UPSC, etc.' },
  { value: 'Not sure', label: 'Not Sure Yet', emoji: '🤔', desc: "Let's figure it out!" },
];

const OnboardingModal: React.FC<OnboardingModalProps> = ({
  step,
  data,
  saving,
  userName,
  onSelect,
  onBack,
  onSubmit,
  onSkip,
}) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 z-50 flex items-center justify-center p-4"
  >
    {/* Backdrop */}
    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onSkip} />

    {/* Modal */}
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92, y: 20 }}
      transition={{ type: 'spring', damping: 25, stiffness: 300 }}
      className="relative bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-md overflow-hidden"
    >
      {/* Progress bar */}
      <div className="h-1 bg-gray-100 dark:bg-gray-800">
        <motion.div
          className="h-full bg-gradient-to-r from-primary-500 to-blue-600 rounded-r-full"
          initial={{ width: 0 }}
          animate={{ width: `${(step / 3) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <div className="p-6 pt-5">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-primary-500/25">
            <Sparkles className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-xl font-bold text-gray-800 dark:text-white">
            {step === 1 && `Hey${userName ? ` ${userName}` : ''}! 👋`}
            {step === 2 && "What's your goal?"}
            {step === 3 && 'Almost done!'}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {step === 1 && 'Quick setup so I can give you personalized guidance'}
            {step === 2 && 'This helps me tailor my advice for you'}
            {step === 3 && 'One last thing — totally optional'}
          </p>
        </div>

        {/* Step content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {step === 1 && (
              <div className="grid grid-cols-2 gap-3">
                {stageOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => onSelect('currentClass', opt.value)}
                    className={`p-4 rounded-2xl border-2 transition-all text-left hover:scale-[1.02] active:scale-[0.98] ${
                      data.currentClass === opt.value
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 shadow-md shadow-primary-500/10'
                        : 'border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 bg-white dark:bg-gray-800'
                    }`}
                  >
                    <span className="text-2xl mb-2 block">{opt.emoji}</span>
                    <span className="font-semibold text-sm text-gray-800 dark:text-white block">{opt.label}</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">{opt.desc}</span>
                  </button>
                ))}
              </div>
            )}

            {step === 2 && (
              <div className="grid grid-cols-2 gap-3">
                {goalOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => onSelect('targetExams', opt.value)}
                    className={`p-4 rounded-2xl border-2 transition-all text-left hover:scale-[1.02] active:scale-[0.98] ${
                      data.targetExams === opt.value
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 shadow-md shadow-primary-500/10'
                        : 'border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 bg-white dark:bg-gray-800'
                    }`}
                  >
                    <span className="text-2xl mb-2 block">{opt.emoji}</span>
                    <span className="font-semibold text-sm text-gray-800 dark:text-white block">{opt.label}</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">{opt.desc}</span>
                  </button>
                ))}
              </div>
            )}

            {step === 3 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Which city are you from? <span className="text-gray-400">(optional)</span>
                </label>
                <input
                  type="text"
                  value={data.city}
                  onChange={(e) => onSelect('city', e.target.value)}
                  placeholder="e.g., Mumbai, Delhi, Kota..."
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all text-sm"
                  autoFocus
                />
                <button
                  onClick={onSubmit}
                  disabled={saving}
                  className="w-full mt-4 py-3 px-6 bg-gradient-to-r from-primary-600 to-blue-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-primary-500/25 active:scale-[0.98] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Start My Journey
                    </>
                  )}
                </button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Footer */}
        <div className="flex items-center justify-between mt-5 pt-4 border-t border-gray-100 dark:border-gray-800">
          {step > 1 ? (
            <button
              onClick={onBack}
              className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
            >
              ← Back
            </button>
          ) : (
            <div />
          )}
          <button
            onClick={onSkip}
            className="text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            Skip for now
          </button>
        </div>
      </div>
    </motion.div>
  </motion.div>
);

// ─── Interview Setup Modal ────────────────────────────────────────────────────

const INTERVIEW_TYPES = [
  { value: 'College Admission', label: 'College Admission', emoji: '🎓', desc: 'IIT, NIT, BITS, private college' },
  { value: 'Campus Placement', label: 'Campus Placement', emoji: '💼', desc: 'TCS, Infosys, Google, startup, etc.' },
  { value: 'Competitive Exam Viva', label: 'Exam Viva', emoji: '📋', desc: 'UPSC, GATE, medical, law' },
  { value: 'General HR', label: 'General HR', emoji: '🤝', desc: 'Strengths, goals, situational questions' },
];

const DURATIONS = [
  { count: 5, label: 'Short', sub: '5 questions, ~10 min' },
  { count: 10, label: 'Medium', sub: '10 questions, ~20 min' },
  { count: 20, label: 'Full', sub: '20 questions, ~40 min' },
];

const InterviewSetupModal: React.FC<{
  onStart: (config: InterviewConfig) => void;
  onClose: () => void;
}> = ({ onStart, onClose }) => {
  const [interviewType, setInterviewType] = React.useState('College Admission');
  const [target, setTarget] = React.useState('');
  const [questionCount, setQuestionCount] = React.useState(10);

  const placeholders: Record<string, string> = {
    'College Admission': 'e.g., IIT Delhi CSE, NIT Trichy ECE, BITS Pilani',
    'Campus Placement': 'e.g., Google SWE, TCS, Infosys, Zepto',
    'Competitive Exam Viva': 'e.g., UPSC Geography Optional, GATE CS, NEET Biology',
    'General HR': 'e.g., Software Engineer, Marketing Intern, Analyst',
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 24 }}
        transition={{ type: 'spring', damping: 25, stiffness: 280 }}
        className="relative bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-lg overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Trophy className="w-5 h-5 text-yellow-300" />
            </div>
            <div>
              <h2 className="font-bold text-white text-lg">Mock Interview Setup</h2>
              <p className="text-indigo-200 text-xs">Configure your practice session</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-lg flex items-center justify-center transition-colors">
            <X className="w-4 h-4 text-white" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Interview type */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              What type of interview?
            </label>
            <div className="grid grid-cols-2 gap-2">
              {INTERVIEW_TYPES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setInterviewType(t.value)}
                  className={`p-3 rounded-xl border-2 text-left transition-all hover:scale-[1.02] active:scale-[0.98] ${
                    interviewType === t.value
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                      : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                  }`}
                >
                  <span className="text-xl block mb-1">{t.emoji}</span>
                  <span className="text-sm font-semibold text-gray-800 dark:text-white block">{t.label}</span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">{t.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Target input */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Specific target <span className="text-gray-400 font-normal">(helps AI tailor questions)</span>
            </label>
            <input
              type="text"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder={placeholders[interviewType]}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-sm"
            />
          </div>

          {/* Duration */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Duration
            </label>
            <div className="flex gap-2">
              {DURATIONS.map((d) => (
                <button
                  key={d.count}
                  onClick={() => setQuestionCount(d.count)}
                  className={`flex-1 py-2.5 px-3 rounded-xl border-2 transition-all text-center hover:scale-[1.02] active:scale-[0.98] ${
                    questionCount === d.count
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                      : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                  }`}
                >
                  <span className="text-sm font-bold text-gray-800 dark:text-white block">{d.label}</span>
                  <span className="text-[10px] text-gray-500 dark:text-gray-400">{d.sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Start button */}
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onStart({ interviewType, target: target.trim() || interviewType, questionCount })}
            className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-indigo-500/25 transition-all flex items-center justify-center gap-2"
          >
            <Trophy className="w-5 h-5 text-yellow-300" />
            Start Interview
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};

const WelcomeScreen: React.FC<{
  suggestedPrompts: SuggestedPrompt[];
  onPromptClick: (text: string) => void;
  onInterviewClick: () => void;
}> = ({ suggestedPrompts, onPromptClick, onInterviewClick }) => (
  <div className="max-w-3xl mx-auto px-4 py-10">
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
      <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-primary-500/25">
        <Bot className="w-10 h-10 text-white" />
      </div>
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-3">
        Welcome to{' '}
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-blue-600">
          CareerPilot AI
        </span>
      </h1>
      <p className="text-base text-gray-600 dark:text-gray-400 max-w-xl mx-auto leading-relaxed">
        Your AI career counselor for Indian students — Class 10 to first job.
        I search across <strong>all platform data</strong> and give you{' '}
        <strong>personalized guidance</strong> with direct links.
      </p>
    </motion.div>

    {/* Feature pills */}
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="grid grid-cols-3 gap-3 mb-6"
    >
      {[
        { icon: <Search className="w-5 h-5 text-blue-600" />, bg: 'bg-blue-50 dark:bg-blue-900/20', label: 'Platform-Wide Search', desc: 'Colleges, coaching, jobs, papers, tutors' },
        { icon: <Sparkles className="w-5 h-5 text-purple-600" />, bg: 'bg-purple-50 dark:bg-purple-900/20', label: 'AI-Powered Guidance', desc: 'Personalized to your profile & goals' },
        { icon: <Zap className="w-5 h-5 text-green-600" />, bg: 'bg-green-50 dark:bg-green-900/20', label: 'Real-Time Streaming', desc: 'Answers appear token by token' },
      ].map((f, i) => (
        <div
          key={i}
          className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-soft border border-gray-100 dark:border-gray-700"
        >
          <div className={`w-10 h-10 ${f.bg} rounded-xl flex items-center justify-center mb-3`}>
            {f.icon}
          </div>
          <h3 className="font-semibold text-gray-800 dark:text-white text-sm mb-1">{f.label}</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">{f.desc}</p>
        </div>
      ))}
    </motion.div>

    {/* Mock Interview CTA */}
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className="mb-8"
    >
      <motion.button
        whileHover={{ scale: 1.01, y: -2 }}
        whileTap={{ scale: 0.98 }}
        onClick={onInterviewClick}
        className="w-full flex items-center gap-4 p-4 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl shadow-lg shadow-indigo-500/20 hover:shadow-xl hover:shadow-indigo-500/30 transition-all text-white group"
      >
        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-white/30 transition-colors">
          <Trophy className="w-6 h-6 text-yellow-300" />
        </div>
        <div className="text-left">
          <p className="font-bold text-base">Mock Interview Mode</p>
          <p className="text-indigo-200 text-sm">Practice for IIT/NIT admissions, placements, UPSC viva & more</p>
        </div>
        <ChevronRight className="w-5 h-5 text-indigo-300 ml-auto flex-shrink-0 group-hover:translate-x-1 transition-transform" />
      </motion.button>
    </motion.div>

    {/* Suggested prompts */}
    <div>
      <h2 className="text-base font-semibold text-gray-700 dark:text-gray-300 mb-4 text-center">
        Try asking me...
      </h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {suggestedPrompts.map((prompt, i) => (
          <motion.button
            key={prompt.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.05 * i }}
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onPromptClick(prompt.text)}
            className="flex items-start gap-3 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-md hover:shadow-primary-500/10 transition-all text-left group"
          >
            <div className="w-9 h-9 bg-primary-50 dark:bg-primary-900/30 group-hover:bg-primary-100 dark:group-hover:bg-primary-900/50 rounded-lg flex items-center justify-center text-primary-600 flex-shrink-0 transition-colors">
              {prompt.icon}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-primary-600 dark:text-primary-400 mb-0.5">
                {prompt.category}
              </p>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-snug">{prompt.text}</p>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  </div>
);

export default AIChatPage;
