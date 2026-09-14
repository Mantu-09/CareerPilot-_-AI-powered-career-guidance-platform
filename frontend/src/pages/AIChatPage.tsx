import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import '../styles/print.css';
import {
  Bot,
  PanelLeftClose,
  PanelLeft,
  Square,
  Trash2,
  Trophy,
  X,
  Compass,
  Building2,
  GraduationCap,
  HelpCircle,
  Briefcase,
  Award,
  Printer,
} from 'lucide-react';
import {
  aiChatStream,
  generateSessionTitle,
  fetchStudentProfile,
  saveStudentProfile,
  analyzeMarksheetFile,
  InterviewConfig,
} from '../services/aiApi';
import { getSEOMetadata, useSEO } from '../seo';
import { trackAIChatInitiated } from '../utils/analytics';
import { hapticLight, hapticMedium, hapticDouble } from '../utils/haptics';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Message, ChatSession, SuggestedPrompt } from '../types/chat';

// Sub-components
import ChatSidebar from '../components/chat/ChatSidebar';
import MessageBubble from '../components/chat/MessageBubble';
import ComposerBar from '../components/chat/ComposerBar';
import WelcomeScreen from '../components/chat/WelcomeScreen';
import OnboardingModal from '../components/chat/OnboardingModal';
import InterviewSetupModal from '../components/chat/InterviewSetupModal';
import NotificationBell from '../components/chat/NotificationBell';

// ─── Component ────────────────────────────────────────────────────────────────
const AIChatPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  useSEO(getSEOMetadata('/ai-chat'));

  // ─── Core chat state ───────────────────────────────────────────────────────
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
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
  // Keyboard-aware composer ref (keeps composer above virtual keyboard on mobile)
  const composerWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleViewportResize = () => {
      if (!composerWrapRef.current || !window.visualViewport) return;
      const keyboardHeight = Math.max(0, window.innerHeight - window.visualViewport.height);
      composerWrapRef.current.style.paddingBottom = keyboardHeight > 0 ? `${keyboardHeight}px` : '';
    };
    window.visualViewport?.addEventListener('resize', handleViewportResize);
    return () => window.visualViewport?.removeEventListener('resize', handleViewportResize);
  }, []);

  // ─── File Upload State ────────────────────────────────────────────────────
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isAnalyzingFile, setIsAnalyzingFile] = useState(false);

  const handleFileSelect = async (file: File) => {
    setSelectedFile(file);
    setIsAnalyzingFile(true);
    setShowWelcome(false);

    // Show a user-side placeholder message immediately
    const userMsgId = `msg_${Date.now()}`;
    const aiMsgId = `msg_${Date.now() + 1}`;
    setMessages((prev) => [
      ...prev,
      {
        id: userMsgId,
        role: 'user' as const,
        content: `📎 Uploaded: **${file.name}** (${(file.size / 1024).toFixed(0)} KB) — analyzing your marksheet...`,
        timestamp: new Date(),
      },
      {
        id: aiMsgId,
        role: 'assistant' as const,
        content: '',
        timestamp: new Date(),
        isStreaming: true,
        sources: [],
      },
    ]);

    try {
      const { analysis } = await analyzeMarksheetFile(file);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === aiMsgId
            ? { ...msg, content: analysis, isStreaming: false }
            : msg,
        ),
      );
    } catch (err: any) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === aiMsgId
            ? {
                ...msg,
                content:
                  '⚠️ Sorry, I couldn\'t analyze that file. Please make sure it\'s a clear PDF or image of your marksheet (under 4 MB) and try again.',
                isStreaming: false,
              }
            : msg,
        ),
      );
    } finally {
      setIsAnalyzingFile(false);
      setSelectedFile(null);
    }
  };

  const handleFileClear = () => setSelectedFile(null);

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
      hapticDouble(); // 7C — mic stopped
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = voiceLang;

    recognition.onstart = () => { setIsListening(true); hapticMedium(); }; // 7C — mic started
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

  const handleExportPDF = () => {
    const activeSession = sessions.find((s) => s.id === currentSessionId);
    const sessionTitle = activeSession?.title || 'Career Guidance Session';
    const prevTitle = document.title;
    document.title = `CareerPilot — ${sessionTitle}`;
    window.print();
    // Restore title after print dialog closes
    setTimeout(() => { document.title = prevTitle; }, 1000);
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

  // ─── Pending message queue (offline support, 8B) ─────────────────────────
  const PENDING_KEY = 'careerpilot_pending_messages';

  type PendingMessage = { id: string; text: string; sessionId: string; ts: number };

  const enqueuePendingMessage = (text: string) => {
    try {
      const stored = localStorage.getItem(PENDING_KEY);
      const queue: PendingMessage[] = stored ? JSON.parse(stored) : [];
      queue.push({ id: `pm_${Date.now()}`, text, sessionId: currentSessionId, ts: Date.now() });
      localStorage.setItem(PENDING_KEY, JSON.stringify(queue));
    } catch { /* non-fatal */ }
  };

  const flushPendingMessages = useCallback(async () => {
    try {
      const stored = localStorage.getItem(PENDING_KEY);
      if (!stored) return;
      const queue: PendingMessage[] = JSON.parse(stored);
      if (queue.length === 0) return;

      // Clear queue immediately so duplicate sends don’t occur on repeated online events
      localStorage.removeItem(PENDING_KEY);

      toast.success(`⌛ Sending ${queue.length} queued message${queue.length > 1 ? 's' : ''}…`, { duration: 3000 });
      for (const pending of queue) {
        // Small delay between messages to avoid hammering the API
        await new Promise((r) => setTimeout(r, 500));
        await handleSendMessage(pending.text);
      }
    } catch { /* non-fatal */ }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSessionId]);

  // Auto-send queued messages when device comes back online
  useEffect(() => {
    const handleOnline = () => {
      flushPendingMessages();
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [flushPendingMessages]);

  // ─── Send Message ─────────────────────────────────────────────────────────
  const handleSendMessage = async (messageText?: string, ivConfig?: InterviewConfig) => {
    const text = messageText || inputValue.trim();
    if (!text || isLoading) return;

    // ── 8B — Offline guard ──────────────────────────────────────────────────
    if (!navigator.onLine) {
      enqueuePendingMessage(text);
      setInputValue('');
      resetTextareaHeight();
      toast('📶 No internet connection. Your message will send automatically when you’re back online.', {
        icon: '⏳',
        style: { background: '#1e293b', color: '#f8fafc' },
        duration: 5000,
      });
      return;
    }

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
    hapticLight(); // 7C — message sent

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
        onSources: (sources) => {
          setMessages((prev) =>
            prev.map((msg) => (msg.id === assistantMessageId ? { ...msg, sources } : msg)),
          );
        },
        onChunk: (chunk: string) => {
          setIsRetrying(false); // first chunk means server is alive — clear retry hint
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
          setIsRetrying(false);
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
                    // Use the specific error from aiChatStream; only fall back if content is empty
                    content: err || msg.content || '⚠️ Sorry, I encountered an error. Please try again.',
                    isStreaming: false,
                  }
                : msg,
            ),
          );
          setIsLoading(false);
          setIsRetrying(false);
          abortRef.current = null;
        },
        onRetry: () => {
          // First attempt failed — server may be cold-starting. Show a hint.
          setIsRetrying(true);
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
      setIsRetrying(false);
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
    setIsRetrying(false);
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

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen" style={{ background: '#0d0d0d' }}>
      <div className="flex h-[calc(100dvh-64px)] md:h-[calc(100vh-64px)] relative">

        {/* ── Sidebar (desktop + mobile) ────────────────────────────────── */}
        <ChatSidebar
          sessions={sessions}
          activeSessionId={activeSessionId}
          isOpen={showSidebar}
          isMobileOpen={mobileSidebarOpen}
          onNewChat={startNewChat}
          onSelectSession={loadSession}
          onPinSession={togglePinSession}
          onDeleteSession={deleteSession}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          formatTimestamp={formatTimestamp}
          onRefreshSessions={async () => {
            // 7D — pull-to-refresh: reload sessions from localStorage
            await new Promise((r) => setTimeout(r, 400)); // brief delay for UX
            setSessions(loadSessions());
          }}
        />

        {/* ── Main Chat Area ───────────────────────────────────────────── */}
        <div className="flex-1 flex flex-col min-w-0" style={{ background: '#0d0d0d' }}>
          {/* Header — premium glass bar */}
          <div
            className="px-4 py-2.5 flex items-center justify-between flex-shrink-0"
            style={{
              borderBottom: '1px solid rgba(255,255,255,0.05)',
              backdropFilter: 'blur(12px)',
            }}
          >

            <div className="flex items-center gap-2">
              {/* Mobile menu button */}
              <button
                id="mobile-sidebar-btn"
                onClick={() => setMobileSidebarOpen(true)}
                className="p-2 h-9 w-9 flex items-center justify-center rounded-lg transition-colors touch-manipulation md:hidden"
                style={{ color: '#666' }}
                title="Open chat history"
              >
                <PanelLeft className="w-5 h-5" />
              </button>
              {/* Desktop sidebar toggle */}
              <button
                id="toggle-sidebar-btn"
                onClick={() => setShowSidebar(!showSidebar)}
                className="p-2 rounded-lg transition-colors hidden md:flex items-center justify-center"
                style={{ color: '#666' }}
                title={showSidebar ? 'Hide sidebar' : 'Show sidebar'}
              >
                {showSidebar ? (
                  <PanelLeftClose className="w-5 h-5" />
                ) : (
                  <PanelLeft className="w-5 h-5" />
                )}
              </button>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-0.5">
              {isLoading && (
                <button
                  id="stop-generation-btn"
                  onClick={handleStopGeneration}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg transition-all duration-200 font-medium"
                  style={{
                    background: 'rgba(239,68,68,0.1)',
                    color: '#f87171',
                    border: '1px solid rgba(239,68,68,0.2)',
                  }}
                >
                  <Square className="w-3 h-3 fill-current" />
                  Stop
                </button>
              )}
              <NotificationBell
                isAuthenticated={isAuthenticated}
                onAskAI={(prompt) => {
                  setInputValue(prompt);
                  setShowWelcome(false);
                  setTimeout(() => inputRef.current?.focus(), 50);
                }}
              />
              {!showWelcome && (
                <button
                  id="export-pdf-btn"
                  onClick={handleExportPDF}
                  className="p-2 rounded-lg transition-all duration-150"
                  style={{ color: '#374151' }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = '#9ca3af'; (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = '#374151'; (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                  title="Export chat as PDF"
                >
                  <Printer className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} />
                </button>
              )}
              <button
                id="new-chat-header-btn"
                onClick={startNewChat}
                className="p-2 rounded-lg transition-all duration-150"
                style={{ color: '#374151' }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = '#9ca3af'; (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = '#374151'; (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                title="New chat"
              >
                <Trash2 className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} />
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
                className="flex items-center justify-between px-4 py-2 text-white text-sm"
                style={{ background: 'linear-gradient(90deg, #4f46e5, #7c3aed)' }}
              >
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-yellow-300 flex-shrink-0" />
                  <span className="font-semibold">Mock Interview</span>
                  <span style={{ color: 'rgba(255,255,255,0.5)' }}>—</span>
                  <span className="truncate max-w-[200px]" style={{ color: 'rgba(255,255,255,0.85)' }}>{interviewConfig.target}</span>
                  {latestQNum > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold" style={{ background: 'rgba(255,255,255,0.15)' }}>
                      Q{latestQNum}/{interviewConfig.questionCount}
                    </span>
                  )}
                </div>
                <button
                  onClick={endInterview}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all duration-150 flex-shrink-0"
                  style={{ background: 'rgba(255,255,255,0.15)' }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.25)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
                >
                  <X className="w-3 h-3" />
                  End Interview
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto flex flex-col" style={{ background: '#0d0d0d' }}>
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
              <div className="max-w-3xl mx-auto w-full px-3 sm:px-4 py-6 space-y-8">
                {/* Hidden print header — shown only during window.print() */}
                <div className="print-header">
                  <h1>CareerPilot — Career Guidance Session</h1>
                  <p>Session: {sessions.find((s) => s.id === currentSessionId)?.title || 'Chat Session'}</p>
                  <p>Date: {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  <p>Powered by CareerPilot AI — careerpilot.in</p>
                </div>
                {messages.map((message) => (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    copiedId={copiedId}
                    expandedSources={expandedSources}
                    onCopy={copyMessage}
                    onFeedback={provideFeedback}
                    onToggleSources={(id) =>
                      setExpandedSources(expandedSources === id ? null : id)
                    }
                  />
                ))}

                {/* Premium typing indicator */}
                {isLoading && messages[messages.length - 1]?.content === '' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-3 items-start"
                  >
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{
                        background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
                        boxShadow: '0 2px 12px rgba(124,58,237,0.35)',
                      }}
                    >
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                    <div
                      className="flex flex-col gap-2 px-4 py-3.5 rounded-2xl rounded-tl-md"
                      style={{
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,255,255,0.06)',
                        minWidth: 80,
                      }}
                    >
                      <div className="flex gap-1.5 items-center">
                        {[0, 150, 300].map((delay) => (
                          <span
                            key={delay}
                            className="w-1.5 h-1.5 rounded-full animate-bounce"
                            style={{
                              background: '#7c3aed',
                              animationDelay: `${delay}ms`,
                              animationDuration: '1s',
                            }}
                          />
                        ))}
                      </div>
                      {isRetrying && (
                        <p className="text-xs" style={{ color: '#6b7280' }}>
                          ☁️ Server is waking up — retrying…
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}
                <div ref={messagesEndRef} />
              </div>

            )}
          </div>

          {/* Composer Bar — keyboard-aware wrapper keeps it above virtual keyboard */}
          <div ref={composerWrapRef} className="flex-shrink-0">
            <ComposerBar
              inputRef={inputRef}
              value={inputValue}
              isLoading={isLoading}
              isListening={isListening}
              voiceLang={voiceLang}
              speechSupported={speechSupported}
              selectedFile={selectedFile}
              isAnalyzingFile={isAnalyzingFile}
              onChange={handleInputChange}
              onSend={handleSendMessage}
              onKeyDown={handleKeyPress}
              onMicToggle={startVoice}
              onLangChange={setVoiceLang}
              onFileSelect={handleFileSelect}
              onFileClear={handleFileClear}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChatPage;
