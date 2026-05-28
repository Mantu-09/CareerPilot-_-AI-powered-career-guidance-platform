import axios from 'axios';
import { API_BASE_URL } from '../config/apiBaseUrl';

const AI_API_URL = process.env.REACT_APP_AI_API_URL || `${API_BASE_URL}/api/v1/ai`;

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
  },
  interviewMode?: boolean,
  interviewConfig?: InterviewConfig
): AbortController {
  const controller = new AbortController();

  const token = localStorage.getItem('token');

  fetch(`${AI_API_URL}/chat/stream`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ message, sessionId, conversationHistory, interviewMode, interviewConfig }),
    signal: controller.signal,
  })
    .then(async (response) => {
      const reader = response.body?.getReader();
      if (!reader) return;

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              switch (data.type) {
                case 'sources':
                  callbacks.onSources?.(data.sources);
                  break;
                case 'chunk':
                  callbacks.onChunk?.(data.text);
                  break;
                case 'done':
                  callbacks.onDone?.(data.sessionId);
                  break;
                case 'error':
                  callbacks.onError?.(data.message);
                  break;
              }
            } catch {
              // Skip malformed SSE data
            }
          }
        }
      }
    })
    .catch((err) => {
      if (err.name !== 'AbortError') {
        callbacks.onError?.(err.message);
      }
    });

  return controller;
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
