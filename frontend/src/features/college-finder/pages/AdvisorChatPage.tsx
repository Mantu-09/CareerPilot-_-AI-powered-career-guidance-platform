import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Bot,
  Send,
  Square,
  Sparkles,
  AlertTriangle,
  RotateCcw,
  Trash2,
  Plus,
  MessageSquare,
  ShieldCheck,
  Building2,
  ExternalLink,
  ChevronRight,
  Layers,
  Award,
  Loader2,
  LogIn,
  FileText,
  Volume2,
  VolumeX,
  Globe,
} from 'lucide-react';
import {
  streamAdvisorChat,
  listAdvisorConversations,
  getAdvisorConversation,
  deleteAdvisorConversation,
  clearAllAdvisorConversations,
} from '../services/collegeFinderApi';
import {
  AdvisorChatMessage,
  AdvisorConversationSummary,
  CollegeSummaryItem,
  ChatSourceItem,
} from '../types/collegeFinder.types';
import { TrustBanner } from '../components/TrustBanner';
import { VoiceInputButton } from '../components/VoiceInputButton';
import { CollegeCard } from '../components/CollegeCard';
import { ScorecardUploadModal } from '../components/ScorecardUploadModal';
import { SUPPORTED_LANGUAGES, getTranslation } from '../i18n';
import toast from 'react-hot-toast';

export const AdvisorChatPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const collegeSlugParam = searchParams.get('collegeSlug') || undefined;

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [conversations, setConversations] = useState<AdvisorConversationSummary[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AdvisorChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [aiMode, setAiMode] = useState<'llm' | 'fallback' | 'gemini' | 'groq' | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [currentLang, setCurrentLang] = useState('en');
  const [isScorecardModalOpen, setIsScorecardModalOpen] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);

  const t = getTranslation(currentLang);

  const handleToggleSpeak = (msgId: string, text: string) => {
    if (!('speechSynthesis' in window)) {
      toast.error('Text-to-speech not supported in this browser.');
      return;
    }
    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[*#_`]/g, '').slice(0, 500);
    const langObj = SUPPORTED_LANGUAGES.find((l) => l.code === currentLang);
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = langObj?.speechLocale || 'en-IN';
    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);
    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Check auth
  useEffect(() => {
    const token = localStorage.getItem('token') || localStorage.getItem('accessToken');
    setIsAuthenticated(Boolean(token));
  }, []);

  // Load conversation history on mount
  useEffect(() => {
    if (isAuthenticated) {
      setLoadingHistory(true);
      listAdvisorConversations()
        .then((list) => {
          setConversations(list);
        })
        .catch(() => {})
        .finally(() => setLoadingHistory(false));
    }
  }, [isAuthenticated]);

  // Initial welcome message or college context message
  useEffect(() => {
    if (messages.length === 0) {
      const welcomeText = collegeSlugParam
        ? `Hello! I see you are inquiring about **${collegeSlugParam}**. How can I help you evaluate fees, NIRF rankings, cutoff trends, or comparisons for this college?`
        : `Hello! I am your AI College Advisor. Ask me anything about 71,000+ AISHE-listed Indian colleges, official NIRF rankings, cutoff closing ranks, or fee structures.`;

      setMessages([
        {
          id: 'welcome-msg',
          role: 'assistant',
          content: welcomeText,
          followUpSuggestions: collegeSlugParam
            ? [
                `What are the placement statistics for ${collegeSlugParam}?`,
                `What is the annual fee structure for ${collegeSlugParam}?`,
                `Compare ${collegeSlugParam} with top institutes`,
              ]
            : [
                'Which are the top 5 engineering colleges in Maharashtra?',
                'Best colleges for CSE under 4 lakh annual budget',
                'What are the closing ranks for IIT Delhi and IIT Bombay?',
              ],
        },
      ]);
    }
  }, [collegeSlugParam]);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView?.({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  // Select a past conversation
  const handleSelectConversation = async (convId: string) => {
    if (isStreaming) handleStopGeneration();
    setActiveConvId(convId);
    try {
      const { messages: pastMsgs } = await getAdvisorConversation(convId);
      setMessages(
        pastMsgs.map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          toolNames: m.toolNames,
          collegeCards: m.collegeCards,
          comparisonData: m.comparisonData,
          sources: m.sources,
          followUpSuggestions: m.followUpSuggestions,
        }))
      );
    } catch (err: any) {
      toast.error('Failed to load conversation');
    }
  };

  const handleNewConversation = () => {
    if (isStreaming) handleStopGeneration();
    setActiveConvId(null);
    setMessages([
      {
        id: 'new-welcome',
        role: 'assistant',
        content: `Starting a new consultation. How can I help you find your dream college today?`,
        followUpSuggestions: [
          'Best engineering colleges in India',
          'Medical colleges with low fees',
          'Colleges matching JEE rank 30000',
        ],
      },
    ]);
  };

  const handleDeleteConversation = async (e: React.MouseEvent, convId: string) => {
    e.stopPropagation();
    try {
      await deleteAdvisorConversation(convId);
      setConversations((prev) => prev.filter((c) => c.id !== convId));
      if (activeConvId === convId) {
        handleNewConversation();
      }
      toast.success('Conversation deleted');
    } catch {
      toast.error('Failed to delete conversation');
    }
  };

  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isStreaming) return;

    if (!isAuthenticated) {
      toast.error('Please sign in to chat with the AI College Advisor');
      navigate('/login?redirectTo=/colleges/advisor');
      return;
    }

    const userMessageId = 'msg-' + Date.now();
    const assistantMessageId = 'asst-' + (Date.now() + 1);

    const nextUserMsg: AdvisorChatMessage = {
      id: userMessageId,
      role: 'user',
      content: text,
    };

    const nextAssistantMsg: AdvisorChatMessage = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      isStreaming: true,
      collegeCards: [],
      sources: [],
      followUpSuggestions: [],
    };

    setMessages((prev) => [...prev, nextUserMsg, nextAssistantMsg]);
    setInputMessage('');
    setIsStreaming(true);

    const abortCtrl = new AbortController();
    abortControllerRef.current = abortCtrl;

    await streamAdvisorChat(
      {
        conversationId: activeConvId || undefined,
        message: text,
        context: collegeSlugParam ? { collegeSlug: collegeSlugParam } : undefined,
      },
      (eventName, data) => {
        if (eventName === 'meta') {
          if (data.conversationId) setActiveConvId(data.conversationId);
          if (data.ai_mode) setAiMode(data.ai_mode);
        } else if (eventName === 'token') {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMessageId
                ? { ...m, content: m.content + (data.content || '') }
                : m
            )
          );
        } else if (eventName === 'college_cards') {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMessageId
                ? {
                    ...m,
                    collegeCards: [...(m.collegeCards || []), ...(data.colleges || [])],
                  }
                : m
            )
          );
        } else if (eventName === 'comparison') {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMessageId
                ? { ...m, comparisonData: data.comparison }
                : m
            )
          );
        } else if (eventName === 'sources') {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMessageId
                ? { ...m, sources: [...(m.sources || []), ...(data.sources || [])] }
                : m
            )
          );
        } else if (eventName === 'follow_up_suggestions') {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMessageId
                ? { ...m, followUpSuggestions: data.suggestions || [] }
                : m
            )
          );
        } else if (eventName === 'verified_marker' || data.type === 'verified_marker') {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMessageId
                ? { ...m, verifiedMarker: data }
                : m
            )
          );
        } else if (eventName === 'done') {
          setIsStreaming(false);
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMessageId ? { ...m, isStreaming: false } : m
            )
          );
          // Refresh list of conversations
          listAdvisorConversations().then(setConversations).catch(() => {});
        } else if (eventName === 'error') {
          toast.error(data.message || 'Advisor error');
          setIsStreaming(false);
        }
      },
      (err) => {
        setIsStreaming(false);
        toast.error(err.message || 'Stream connection error');
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMessageId ? { ...m, isStreaming: false } : m
          )
        );
      },
      abortCtrl.signal
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 flex flex-col">
      <Helmet>
        <title>AI College Advisor &amp; Admissions Counselor | CareerPilot</title>
        <meta
          name="description"
          content="Chat with CareerPilot's AI College Advisor. Compare universities, verify NIRF rankings, evaluate fee schedules, and get grounded admission guidance."
        />
        <link rel="canonical" href="https://careerpilot.software/colleges/advisor" />
      </Helmet>

      {/* Header Bar */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 px-4 sm:px-6 py-3.5 flex items-center justify-between shadow-sm sticky top-16 z-20">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                AI College Advisor
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                Grounded Facts
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Grounded responses • Statutory NIRF, AISHE &amp; Cutoff Data
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Language Selector (Phase 12 Task 6) */}
          <div className="relative inline-flex items-center">
            <Globe className="w-3.5 h-3.5 text-slate-400 mr-1" />
            <select
              value={currentLang}
              onChange={(e) => setCurrentLang(e.target.value)}
              className="text-xs bg-slate-100 dark:bg-slate-750 text-slate-700 dark:text-slate-200 rounded-lg px-2 py-1 font-medium border-0 focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.native} {l.isBeta ? '(Beta)' : ''}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleNewConversation}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-750 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">New Chat</span>
          </button>
        </div>
      </header>

      {/* Fallback Mode Banner (Prompt 11 Requirement) */}
      {aiMode === 'fallback' && (
        <div
          data-testid="advisor-fallback-banner"
          className="bg-amber-500/10 dark:bg-amber-950/40 border-b border-amber-300 dark:border-amber-800 px-4 py-2 text-xs text-amber-800 dark:text-amber-200 flex items-center justify-center gap-2"
        >
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <span>
            <strong>Deterministic Fallback Active:</strong> AI model is operating in degraded factual mode. Answers are compiled strictly from direct database tables.
          </span>
        </div>
      )}

      {/* Main Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex overflow-hidden">
        {/* Sidebar History (Desktop) */}
        <aside className="hidden md:flex w-72 flex-col border-r border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-850/70 p-4 space-y-4">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
            <span>Past Consultations</span>
            {conversations.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  clearAllAdvisorConversations().then(() => setConversations([]));
                }}
                title="Clear all conversations"
                className="hover:text-rose-500 text-[11px]"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto space-y-1.5 no-scrollbar">
            {conversations.map((c) => (
              <div
                key={c.id}
                onClick={() => handleSelectConversation(c.id)}
                className={`p-2.5 rounded-xl cursor-pointer text-xs transition-colors flex items-center justify-between group ${
                  activeConvId === c.id
                    ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-900 dark:text-indigo-200 font-semibold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <MessageSquare className="w-3.5 h-3.5 flex-shrink-0 text-slate-400" />
                  <span className="truncate">{c.title || 'College inquiry'}</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => handleDeleteConversation(e, c.id)}
                  aria-label="Delete conversation"
                  className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500 p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            {conversations.length === 0 && !loadingHistory && (
              <p className="text-xs text-slate-400 italic text-center py-4">No past chats yet</p>
            )}
          </div>

          <TrustBanner compact />
        </aside>

        {/* Chat Feed */}
        <main className="flex-1 flex flex-col bg-slate-50/50 dark:bg-slate-900 overflow-hidden">
          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            {!isAuthenticated && (
              <div className="p-4 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 rounded-2xl text-xs sm:text-sm text-indigo-900 dark:text-indigo-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <LogIn className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                  <span>
                    <strong>Sign in required:</strong> You can read advice, but signing in allows you to save shortlists, retain chat sessions, and personalize recommendations.
                  </span>
                </div>
                <Link
                  to="/login?redirect=/colleges/advisor"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold whitespace-nowrap shadow-sm text-xs"
                >
                  Sign In
                </Link>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-3xl ${
                  msg.role === 'user' ? 'ml-auto justify-end' : 'mr-auto justify-start'
                }`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm mt-1">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div className="space-y-3 max-w-[90%] sm:max-w-2xl">
                  {/* Bubble Content */}
                  <div
                    className={`p-4 rounded-2xl text-sm leading-relaxed whitespace-pre-line relative group ${
                      msg.role === 'user'
                        ? 'bg-indigo-600 text-white rounded-br-none shadow-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-bl-none shadow-sm'
                    }`}
                  >
                    {msg.content}
                    {msg.isStreaming && (
                      <span className="inline-block w-2 h-4 bg-indigo-500 animate-pulse ml-1 align-middle" />
                    )}

                    {/* Text to Speech Speaker Button (Phase 12 Task 7) */}
                    {msg.role === 'assistant' && !msg.isStreaming && (
                      <button
                        type="button"
                        onClick={() => handleToggleSpeak(msg.id, msg.content)}
                        title={speakingMsgId === msg.id ? 'Stop speaking' : 'Read aloud in selected language'}
                        className="absolute bottom-2 right-2 p-1 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors opacity-70 hover:opacity-100"
                      >
                        {speakingMsgId === msg.id ? (
                          <VolumeX className="w-4 h-4 text-rose-500 animate-pulse" />
                        ) : (
                          <Volume2 className="w-4 h-4" />
                        )}
                      </button>
                    )}
                  </div>

                  {/* Tele-MANAS Crisis Care Banner (Phase 12 Task 5) */}
                  {msg.content.includes('Tele-MANAS') && (
                    <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-xl text-xs text-rose-900 dark:text-rose-200 space-y-1 shadow-sm">
                      <div className="font-bold flex items-center gap-1.5">
                        <span className="text-base">🤝</span>
                        <span>{t.advisor.crisisBannerTitle}</span>
                      </div>
                      <p className="font-medium">{t.advisor.crisisBannerHelpline}</p>
                    </div>
                  )}

                  {/* Verified Marker Badge (Phase 12 Task 2) */}
                  {msg.role === 'assistant' && (msg.verifiedMarker || (!msg.isStreaming && msg.id !== 'welcome-msg' && msg.id !== 'new-welcome')) && (
                    <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{t.advisor.groundedBadge}</span>
                    </div>
                  )}

                  {/* Rendered College Cards from Tools */}
                  {msg.collegeCards && msg.collegeCards.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      {msg.collegeCards.map((col) => (
                        <CollegeCard key={col.id} college={col} />
                      ))}
                    </div>
                  )}

                  {/* Sources Chips */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] pt-1">
                      <span className="text-slate-400 font-medium">Grounded Sources:</span>
                      {msg.sources.map((s, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-750 text-slate-600 dark:text-slate-300 font-mono text-[10px]"
                        >
                          {s.source_name || s.name || 'Official AISHE/NIRF Report'}
                          {s.academic_year || s.year ? ` (${s.academic_year || s.year})` : ''}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Follow-up Suggestion Chips */}
                  {msg.followUpSuggestions && msg.followUpSuggestions.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {msg.followUpSuggestions.map((sug, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => handleSendMessage(sug)}
                          className="px-3 py-1.5 rounded-full text-xs font-medium bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors"
                        >
                          {sug}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Sticky Composer Area */}
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850">
            <div className="max-w-3xl mx-auto space-y-2">
              <TrustBanner compact />

              <div className="relative flex items-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm focus-within:ring-2 focus-within:ring-indigo-500 overflow-hidden">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="Ask about cutoffs, fees, NIRF rank, placements, or comparisons..."
                  disabled={isStreaming}
                  className="w-full py-3.5 pl-4 pr-24 bg-transparent text-sm sm:text-base text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
                />

                <div className="absolute right-2 flex items-center gap-1">
                  {/* Scorecard Upload Trigger (Phase 12 Task 8) */}
                  <button
                    type="button"
                    onClick={() => setIsScorecardModalOpen(true)}
                    title={t.advisor.uploadScorecard}
                    className="p-2 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                  </button>

                  <VoiceInputButton
                    onTranscript={(t) => setInputMessage(t)}
                    defaultLang={currentLang === 'hi' ? 'hi-IN' : 'en-IN'}
                  />

                  {isStreaming ? (
                    <button
                      type="button"
                      onClick={handleStopGeneration}
                      aria-label="Stop generation"
                      className="p-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors flex items-center gap-1"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span className="hidden sm:inline">Stop</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSendMessage()}
                      disabled={!inputMessage.trim()}
                      aria-label="Send message"
                      className="p-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-xl shadow-sm transition-colors"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Multimodal Scorecard Modal (Phase 12 Task 8) */}
      <ScorecardUploadModal
        isOpen={isScorecardModalOpen}
        onClose={() => setIsScorecardModalOpen(false)}
        lang={currentLang}
        onConfirmCredentials={(sc) => {
          const prompt = `I received rank ${sc.allIndiaRank || 'unspecified'} in ${sc.exam} (${sc.year}) under ${sc.category} category from ${sc.state || 'my state'}. Which colleges are realistic for me?`;
          setInputMessage(prompt);
          handleSendMessage(prompt);
        }}
      />
    </div>
  );
};

export default AdvisorChatPage;
