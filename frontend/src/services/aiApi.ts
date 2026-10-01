import axios from 'axios';
import { API_BASE_URL, getAiApiBaseUrl } from '../config/apiBaseUrl';

// Always use the smart resolver so production uses the unified Render backend
// and localhost dev uses http://localhost:3001/api/v1/ai.
// Do NOT read REACT_APP_AI_API_URL directly — stale Render env vars have caused
// this to point to dead old services in the past.
const AI_API_URL = getAiApiBaseUrl();

const aiApi = axios.create({
  baseURL: AI_API_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Add auth token to requests
aiApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ============================================================
// Types
// ============================================================

export interface AISearchResult {
  type: string;
  id: string;
  title: string;
  summary: string;
  url: string;
  metadata: Record<string, any>;
  relevance: number;
}

export interface AISearchResponse {
  query: string;
  aiResponse?: string;
  results: AISearchResult[];
  totalResults: number;
  responseTimeMs: number;
}

export interface AIChatResponse {
  sessionId: string;
  response: string;
  sources: Array<{
    type: string;
    title: string;
    url: string;
    relevance: number;
  }>;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  total_messages: number;
  last_intent: string;
  created_at: string;
  updated_at: string;
}

// ============================================================
// API Functions
// ============================================================

/**
 * Platform-wide AI search (Grok-like)
 * Searches across all platform content and returns AI-powered results
 */
export async function aiSearch(
  query: string,
  options?: {
    entityTypes?: string[];
    filters?: Record<string, any>;
    limit?: number;
    includeAIResponse?: boolean;
  }
): Promise<AISearchResponse> {
  const response = await aiApi.post('/search', {
    query,
    ...options,
  });
  return response.data.data;
}

/**
 * AI Chat - conversational AI with RAG
 */
export async function aiChat(
  message: string,
  sessionId?: string,
  conversationHistory?: ChatMessage[]
): Promise<AIChatResponse> {
  const response = await aiApi.post('/chat', {
    message,
    sessionId,
    conversationHistory,
  });
  return response.data.data;
}

export interface InterviewConfig {
  interviewType: string;
  target: string;
  questionCount: number;
}

/**
 * AI Chat with streaming (Server-Sent Events)
 *
 * Improvements over the original:
 * - 60-second fetch timeout (via AbortSignal.timeout) to handle Render cold starts
 * - One automatic retry when the initial request fails due to a network/timeout error
 * - Specific, user-friendly error messages per failure type
 */
export function aiChatStream(
  message: string,
  sessionId: string | undefined,
  conversationHistory: ChatMessage[],
  callbacks: {
    onSources?: (sources: any[]) => void;
    onChunk?: (text: string) => void;
    onDone?: (sessionId: string) => void;
    onError?: (error: string) => void;
    /** Called when the first attempt failed and an automatic retry is about to begin */
    onRetry?: () => void;
  },
  interviewMode?: boolean,
  interviewConfig?: InterviewConfig
): AbortController {
  // The caller can abort via this controller (e.g. "Stop generation" button)
  const userAbortController = new AbortController();

  const token = localStorage.getItem('token');
  const TIMEOUT_MS = 60_000; // 60 s — enough time for Render free tier cold starts

  /**
   * Execute one fetch attempt.  Returns true if the stream was fully handled
   * (success or a definitive HTTP error), false if it failed in a way that
   * warrants a retry (network error, timeout before first byte).
   */
  async function attempt(isRetry: boolean): Promise<boolean> {
    // Compose a combined signal: user abort OR fetch-level timeout
    const timeoutController = new AbortController();
    const timeoutId = setTimeout(() => timeoutController.abort(), TIMEOUT_MS);

    // Combine user abort + timeout into one signal
    const combinedSignal = AbortSignal.any
      ? AbortSignal.any([userAbortController.signal, timeoutController.signal])
      : timeoutController.signal; // fallback for older browsers

    try {
      const response = await fetch(`${AI_API_URL}/chat/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          message,
          sessionId,
          conversationHistory,
          interviewMode,
          interviewConfig,
        }),
        signal: combinedSignal,
      });

      // ⚠️ Do NOT clearTimeout here — keep it active to also guard body-reading.
      // It's cleared in the finally block after the stream loop ends.

      // ── Handle HTTP-level errors ────────────────────────────────────────────
      if (!response.ok) {
        clearTimeout(timeoutId);
        if (response.status === 429) {
          callbacks.onError?.('🕐 You\'re sending messages too quickly. Please wait a moment and try again.');
          return true;
        }
        if (response.status === 401) {
          callbacks.onError?.('🔒 Your session has expired. Please log in again to continue.');
          return true;
        }
        if (response.status === 400) {
          try {
            const errData = await response.json();
            callbacks.onError?.(errData.message || 'Invalid request. Please try again.');
          } catch {
            callbacks.onError?.('Invalid request. Please try again.');
          }
          return true;
        }
        if (response.status === 503 || response.status === 502) return false;
        callbacks.onError?.('⚠️ Sorry, something went wrong on our end. Please try again in a moment.');
        return true;
      }

      // ── Stream the SSE response ─────────────────────────────────────────────
      const reader = response.body?.getReader();
      if (!reader) {
        clearTimeout(timeoutId);
        callbacks.onError?.('⚠️ Could not start streaming. Please try again.');
        return true;
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let streamFinished = false; // track if we got a proper 'done' or 'error' event

      // Per-read silence guard: if Gemini stops sending chunks for 90s, bail out.
      const CHUNK_SILENCE_MS = 90_000;
      const readWithTimeout = (): Promise<ReadableStreamReadResult<Uint8Array>> =>
        new Promise((resolve, reject) => {
          const t = setTimeout(() => {
            reader.cancel().catch(() => {});
            reject(new Error('chunk-timeout'));
          }, CHUNK_SILENCE_MS);
          reader.read()
            .then((r) => { clearTimeout(t); resolve(r); })
            .catch((e) => { clearTimeout(t); reject(e); });
        });

      // Process all complete SSE lines in a string
      const processLines = (text: string) => {
        const lines = text.split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              switch (data.type) {
                case 'sources':  callbacks.onSources?.(data.sources);                    break;
                case 'chunk':    callbacks.onChunk?.(data.text);                          break;
                case 'done':     streamFinished = true; callbacks.onDone?.(data.sessionId); break;
                case 'error':    streamFinished = true; callbacks.onError?.(data.message);  break;
              }
            } catch { /* skip malformed lines */ }
          }
        }
      };

      try {
        while (true) {
          if (userAbortController.signal.aborted) { streamFinished = true; break; }

          const { done, value } = await readWithTimeout();

          if (done) {
            // ── Drain any remaining buffer before exiting ──────────────────
            // The 'done' SSE event may be in the buffer without a trailing \n
            if (buffer.trim()) {
              processLines(buffer);
              buffer = '';
            }
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || ''; // keep last incomplete line in buffer
          processLines(lines.join('\n'));
        }

        // ── Safety net: if the stream closed without a done/error event ──────
        // This happens when Render kills the connection mid-response.
        if (!streamFinished && !userAbortController.signal.aborted) {
          callbacks.onError?.(
            '⚠️ The connection was interrupted. Please try again.'
          );
        }

      } catch (streamErr: any) {
        if (streamErr.message === 'chunk-timeout') {
          if (!isRetry) return false; // trigger one retry
          callbacks.onError?.('⏱️ The AI stopped responding mid-stream. Please try again.');
          return true;
        }
        throw streamErr;
      } finally {
        clearTimeout(timeoutId); // always clear, even if stream errored
      }

      return true; // stream completed normally
    } catch (err: any) {
      clearTimeout(timeoutId);

      // User pressed "Stop" — silently swallow
      if (userAbortController.signal.aborted) return true;

      // Timeout before the first byte arrived (likely Render cold start)
      if (timeoutController.signal.aborted || err.name === 'TimeoutError') {
        if (!isRetry) {
          // Signal to caller to retry
          return false;
        }
        callbacks.onError?.(
          '⏱️ The AI is taking too long to respond — our server may be waking up. ' +
          'Please try again in a few seconds.',
        );
        return true;
      }

      // Generic network error (offline, DNS, etc.)
      if (!isRetry) return false; // worth one retry

      if (!navigator.onLine) {
        callbacks.onError?.(
          '📶 No internet connection. Please check your network and try again.',
        );
      } else {
        callbacks.onError?.(
          '🌐 Could not reach CareerPilot AI. Please check your connection and try again.',
        );
      }
      return true;
    }
  }

  // Run the attempt chain asynchronously
  (async () => {
    const succeeded = await attempt(false);
    if (!succeeded && !userAbortController.signal.aborted) {
      // Notify the UI so it can show a "waking up" hint
      callbacks.onRetry?.();
      // One automatic retry after a short pause (lets cold-start server finish booting)
      await new Promise((r) => setTimeout(r, 3000));
      if (!userAbortController.signal.aborted) {
        await attempt(true);
      }
    }
  })();

  return userAbortController;
}

/**
 * Get similar entities
 */
export async function findSimilar(
  entityType: string,
  entityId: string,
  limit: number = 5
): Promise<AISearchResult[]> {
  const response = await aiApi.get(`/similar/${entityType}/${entityId}`, {
    params: { limit },
  });
  return response.data.data;
}

/**
 * Get chat history
 */
export async function getChatHistory(): Promise<ChatSession[]> {
  const response = await aiApi.get('/chat/history');
  return response.data.data;
}

/**
 * Get a specific chat session
 */
export async function getChatSession(sessionId: string) {
  const response = await aiApi.get(`/chat/session/${sessionId}`);
  return response.data.data;
}

/**
 * Entity type display mapping
 */
export const ENTITY_TYPE_LABELS: Record<string, { label: string; icon: string; color: string }> = {
  college: { label: 'College', icon: '🎓', color: 'blue' },
  coaching: { label: 'Coaching', icon: '📚', color: 'purple' },
  career: { label: 'Career', icon: '💼', color: 'green' },
  job: { label: 'Job', icon: '🏢', color: 'orange' },
  paper: { label: 'Paper', icon: '📝', color: 'yellow' },
  tutor: { label: 'Tutor', icon: '👨‍🏫', color: 'teal' },
  accommodation: { label: 'PG/Hostel', icon: '🏠', color: 'red' },
  counselor: { label: 'Counselor', icon: '🧑‍💼', color: 'indigo' },
  faq: { label: 'FAQ', icon: '❓', color: 'gray' },
};

/**
 * Generate a short session title from the user's first message.
 * Non-fatal: falls back to truncated message text if the API call fails.
 */
export async function generateSessionTitle(message: string): Promise<string> {
  const fallback = message.trim().slice(0, 40) + (message.trim().length > 40 ? '...' : '');
  try {
    const response = await aiApi.post('/generate-title', { message: message.slice(0, 200) });
    const title = response.data?.data?.title;
    if (title && typeof title === 'string' && title.length >= 3) {
      return title;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

// ============================================================
// Profile & Memory Helpers
// ============================================================

const AUTH_API_URL = `${API_BASE_URL}/api/v1`;

/**
 * Fetch the current student's profile (needs auth token in localStorage).
 * Returns { profile, profileExists, needsOnboarding, completionPercentage }.
 */
export async function fetchStudentProfile(): Promise<{
  profile: any;
  profileExists: boolean;
  needsOnboarding: boolean;
  completionPercentage: number;
} | null> {
  try {
    const token = localStorage.getItem('token');
    if (!token) return null;

    const response = await axios.get(`${AUTH_API_URL}/profile`, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 8000,
    });

    if (response.data?.success) {
      return response.data.data;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Create or update the student profile via auth-service.
 */
export async function saveStudentProfile(data: Record<string, any>): Promise<boolean> {
  try {
    const token = localStorage.getItem('token');
    if (!token) return false;

    const response = await axios.post(`${AUTH_API_URL}/profile`, data, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });

    return response.data?.success === true;
  } catch {
    return false;
  }
}

// ============================================================
// Notifications
// ============================================================

export interface AppNotification {
  id: string;
  type: 'deadline_alert' | 're_engagement' | 'study_reminder';
  title: string;
  message: string;
  action_prompt: string | null;
  is_read: boolean;
  created_at: string;
  expires_at: string | null;
}

/**
 * Fetch the last 20 notifications for the current user.
 */
export async function fetchNotifications(): Promise<{
  notifications: AppNotification[];
  unreadCount: number;
} | null> {
  try {
    const token = localStorage.getItem('token');
    if (!token) return null;
    const response = await aiApi.get('/notifications');
    if (response.data?.success) return response.data.data;
    return null;
  } catch {
    return null;
  }
}

/**
 * Mark a single notification as read.
 */
export async function markNotificationRead(id: string): Promise<void> {
  try {
    const token = localStorage.getItem('token');
    if (!token) return;
    await aiApi.patch(`/notifications/${id}/read`);
  } catch {
    // Non-fatal
  }
}

/**
 * Mark all notifications as read.
 */
export async function markAllNotificationsRead(): Promise<void> {
  try {
    const token = localStorage.getItem('token');
    if (!token) return;
    await aiApi.post('/notifications/read-all');
  } catch {
    // Non-fatal
  }
}

// ============================================================
// Dashboard Stats
// ============================================================

export interface DashboardStats {
  totalSessions: number;
  totalMessages: number;
  activeDays: number;
  currentStreak: number;
  topicsDiscussed: Array<{ type: string; count: number }>;
  interviewSessions: Array<{ id: string; title: string; total_messages: number; created_at: string }>;
  memories: Array<{ id: string; memory_text: string; memory_type: string; created_at: string }>;
  recentSessions: Array<{ id: string; title: string; total_messages: number; created_at: string }>;
  activityGrid: Array<{ date: string; count: number }>;
}

/**
 * Fetch all dashboard stats for the current user.
 */
export async function fetchDashboardStats(): Promise<DashboardStats | null> {
  try {
    const token = localStorage.getItem('token');
    if (!token) return null;
    const response = await aiApi.get('/stats');
    if (response.data?.success) return response.data.data as DashboardStats;
    return null;
  } catch {
    return null;
  }
}

/**
 * Delete a single student memory (user can only delete their own).
 */
export async function deleteMemory(id: string): Promise<boolean> {
  try {
    const token = localStorage.getItem('token');
    if (!token) return false;
    await aiApi.delete(`/memories/${id}`);
    return true;
  } catch {
    return false;
  }
}

// ─── Shared Roadmaps ──────────────────────────────────────────────────────────

export interface ShareRoadmapResponse {
  shareId: string;
  shareUrl: string;
}

export interface SharedRoadmapData {
  title: string;
  roadmapData: {
    title: string;
    steps: { step: string; duration: string; action?: string }[];
    exam_date?: string;
    weeks?: any[];
  };
  viewCount: number;
  createdAt: string;
  expiresAt: string;
}

/**
 * POST /roadmaps/share — creates a 90-day shareable public link.
 * Authenticated: requires JWT token.
 */
export async function shareRoadmap(
  title: string,
  roadmapData: Record<string, any>,
): Promise<ShareRoadmapResponse> {
  const resp = await aiApi.post('/roadmaps/share', { title, roadmapData });
  return resp.data.data as ShareRoadmapResponse;
}

/**
 * GET /roadmaps/:shareId — public, no auth required.
 * Uses a plain axios instance (no Authorization header) so the public
 * shared roadmap page works without a logged-in session.
 */
export async function getSharedRoadmap(shareId: string): Promise<SharedRoadmapData> {
  // publicAiApi reuses the same base URL but has no auth interceptor
  const publicAiApi = axios.create({ baseURL: AI_API_URL, timeout: 10000 });
  const resp = await publicAiApi.get(`/roadmaps/${shareId}`);
  return resp.data.data as SharedRoadmapData;
}
// ─── File / Marksheet Analysis ────────────────────────────────────────────────

/**
 * POST /chat/analyze-file
 * Accepts a File object (PDF or image ≤ 4 MB), converts it to base64,
 * and sends it to Gemini Vision for marksheet analysis.
 * Returns { analysis: string, fileName: string }.
 */
export async function analyzeMarksheetFile(file: File): Promise<{
  analysis: string;
  fileName: string;
}> {
  // Convert File → base64 string using FileReader
  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      // result is "data:mime/type;base64,XXXX" — strip the prefix
      const result = reader.result as string;
      const base64Data = result.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });

  const response = await aiApi.post(
    '/chat/analyze-file',
    {
      fileBase64: base64,
      mimeType: file.type || 'image/jpeg',
      fileName: file.name,
    },
    { timeout: 60000 }, // Vision analysis can take up to 30–60 s
  );

  return response.data.data as { analysis: string; fileName: string };
}

