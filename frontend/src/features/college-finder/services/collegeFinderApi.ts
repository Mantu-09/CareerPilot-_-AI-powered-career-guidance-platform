/**
 * College Finder — API Service
 * Comprehensive typed client functions for college search, autocomplete, facets,
 * smart semantic search, profile wizard recommendations, cutoff prediction,
 * multi-college comparison, student shortlists, and streaming AI advisor chat.
 */

import { API_BASE_URL } from '../../../config/apiBaseUrl';
import {
  CollegeSearchParams,
  CollegeSuggestion,
  CollegeSearchResponseData,
  FilterOptionsData,
  CollegeDetail,
  UserShortlistItem,
  SmartSearchResponse,
  StudentProfileInput,
  RecommendationsResponse,
  PredictorInput,
  PredictorResponseData,
  CompareMatrixData,
  AdvisorConversationSummary,
  AdvisorChatMessage,
} from '../types/collegeFinder.types';

const CF_API_BASE = `${API_BASE_URL}/api/v1/colleges`;

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('token') || localStorage.getItem('accessToken');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

// ── 1. Basic Search, Facets, Suggest & Detail ────────────────────────────────

export async function searchColleges(params: CollegeSearchParams): Promise<CollegeSearchResponseData> {
  const query = new URLSearchParams();

  if (params.q) query.append('q', params.q.trim());
  if (params.state) query.append('state', params.state.trim());
  if (params.city) query.append('city', params.city.trim());
  if (params.district) query.append('district', params.district.trim());
  if (params.category) query.append('category', params.category.trim());
  if (params.type) query.append('type', params.type.trim());
  if (params.stream) query.append('stream', params.stream.trim());
  if (params.management) query.append('management', params.management.trim());
  if (params.nirfRankedOnly !== undefined) query.append('nirfRankedOnly', String(params.nirfRankedOnly));
  if (params.aicteApproved !== undefined) query.append('aicteApproved', String(params.aicteApproved));
  if (params.min_rank !== undefined) query.append('min_rank', String(params.min_rank));
  if (params.max_rank !== undefined) query.append('max_rank', String(params.max_rank));
  if (params.min_completeness !== undefined) query.append('min_completeness', String(params.min_completeness));
  if (params.sort) query.append('sort', params.sort);
  if (params.page !== undefined) query.append('page', String(params.page));
  if (params.limit !== undefined) query.append('limit', String(params.limit));

  const url = `${CF_API_BASE}?${query.toString()}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch colleges: ${res.statusText}`);
  }
  const json = await res.json();
  if (!json.success || !json.data) {
    throw new Error(json.message || 'Failed to retrieve college search results');
  }
  return json.data;
}

export async function getSuggestions(q: string): Promise<CollegeSuggestion[]> {
  if (!q || q.trim().length === 0) return [];
  const url = `${CF_API_BASE}/suggest?q=${encodeURIComponent(q.trim())}`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const json = await res.json();
  if (json.success && json.data) {
    return json.data.suggestions || json.data.items || [];
  }
  return [];
}

export async function getFilterOptions(): Promise<FilterOptionsData> {
  const url = `${CF_API_BASE}/facets`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to load filter options: ${res.statusText}`);
  }
  const json = await res.json();
  if (!json.success || !json.data) {
    throw new Error(json.message || 'Failed to retrieve filter options');
  }
  return json.data;
}

export async function getCollegeDetail(slugOrId: string): Promise<CollegeDetail> {
  if (!slugOrId) {
    throw new Error('College identifier is required');
  }
  const url = `${CF_API_BASE}/${encodeURIComponent(slugOrId)}`;
  const res = await fetch(url);
  if (!res.ok) {
    if (res.status === 404) throw new Error('College not found');
    throw new Error(`Failed to load college profile: ${res.statusText}`);
  }
  const json = await res.json();
  if (!json.success || !json.data) {
    throw new Error(json.message || 'Failed to load college profile');
  }
  return json.data.college || json.data;
}

// ── 2. Smart Search (Prompt 7 & 11) ──────────────────────────────────────────

export async function smartSearchColleges(queryText: string, limit = 20): Promise<SmartSearchResponse> {
  if (!queryText || queryText.trim().length === 0) {
    throw new Error('Query string is required for AI Smart Search');
  }
  const url = `${CF_API_BASE}/smart-search?q=${encodeURIComponent(queryText.trim())}&limit=${limit}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Smart Search failed: ${res.statusText}`);
  }
  const json = await res.json();
  if (!json.success) {
    throw new Error(json.message || 'Failed to execute smart search');
  }
  return json;
}

// ── 3. Profile Wizard & Recommendations (Prompt 6 & 11) ──────────────────────

export async function getRecommendations(profile: StudentProfileInput): Promise<RecommendationsResponse> {
  const url = `${CF_API_BASE}/advisor/recommend`;
  const res = await fetch(url, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(profile),
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.message || 'Failed to calculate recommendations');
  }
  return json;
}

export async function getStudentPreferences(prefill = true): Promise<any> {
  const url = `${CF_API_BASE}/advisor/preferences?prefill=${prefill ? 'true' : 'false'}`;
  const res = await fetch(url, { headers: getAuthHeaders() });
  if (!res.ok) {
    if (res.status === 401) return null;
    throw new Error(`Failed to fetch preferences: ${res.statusText}`);
  }
  const json = await res.json();
  return json.data || null;
}

export async function saveStudentPreferences(profile: Partial<StudentProfileInput>): Promise<void> {
  const url = `${CF_API_BASE}/advisor/preferences`;
  const res = await fetch(url, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(profile),
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.message || 'Failed to persist preferences');
  }
}

export async function deleteStudentPreferences(): Promise<void> {
  const url = `${CF_API_BASE}/advisor/preferences`;
  const res = await fetch(url, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.message || 'Failed to clear preferences');
  }
}

// ── 4. College Predictor (Prompt 8 & 11) ──────────────────────────────────────

export async function getPredictorExams(): Promise<{ exams: string[]; years: number[]; counsellingBodies: string[] }> {
  const url = `${CF_API_BASE}/predictor/exams`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch predictor exams: ${res.statusText}`);
  }
  const json = await res.json();
  return json.data || { exams: [], years: [], counsellingBodies: [] };
}

export async function predictAdmission(input: PredictorInput): Promise<PredictorResponseData> {
  const url = `${CF_API_BASE}/predictor`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.message || 'Failed to run admission prediction');
  }
  return json.data;
}

// ── 5. Multi-College Comparison (Prompt 4 & 11) ──────────────────────────────

export async function compareColleges(slugsOrIds: string[]): Promise<CompareMatrixData> {
  if (!slugsOrIds || slugsOrIds.length < 2) {
    throw new Error('At least 2 colleges are required for comparison');
  }
  const url = `${CF_API_BASE}/compare`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slugs: slugsOrIds }),
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.message || 'Failed to compare colleges');
  }
  return json.data;
}

// ── 6. Student Shortlists (Prompt 4 & 10) ─────────────────────────────────────

export async function getUserShortlists(): Promise<UserShortlistItem[]> {
  const url = `${CF_API_BASE}/shortlists`;
  const res = await fetch(url, { headers: getAuthHeaders() });
  if (!res.ok) {
    if (res.status === 401) return [];
    throw new Error(`Failed to load bookmarks: ${res.statusText}`);
  }
  const json = await res.json();
  if (json.success && json.data?.shortlists) {
    return json.data.shortlists;
  }
  return [];
}

export async function addBookmark(collegeId: string, note?: string): Promise<{ success: boolean; message: string }> {
  const url = `${CF_API_BASE}/shortlist`;
  const res = await fetch(url, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ collegeId, note: note || null }),
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.message || 'Failed to bookmark college');
  }
  return json;
}

export async function removeBookmark(collegeId: string): Promise<{ success: boolean; message: string }> {
  const url = `${CF_API_BASE}/shortlist/${encodeURIComponent(collegeId)}`;
  const res = await fetch(url, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.message || 'Failed to remove bookmark');
  }
  return json;
}

// ── 7. Streaming AI Advisor Chat (Prompt 9 & 11) ──────────────────────────────

export async function streamAdvisorChat(
  params: {
    conversationId?: string;
    message: string;
    context?: { collegeSlug?: string };
  },
  onEvent: (event: string, data: any) => void,
  onError: (error: Error) => void,
  signal?: AbortSignal
): Promise<void> {
  const url = `${CF_API_BASE}/college-advisor/chat`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(params),
      signal,
    });
  } catch (err: any) {
    if (err.name === 'AbortError') return;
    onError(err);
    return;
  }

  if (!response.ok) {
    if (response.status === 401) {
      onError(new Error('Authentication required. Please sign in to chat with the AI Advisor.'));
      return;
    }
    const errText = await response.text().catch(() => 'Server error');
    onError(new Error(errText || `Advisor chat error (${response.status})`));
    return;
  }

  if (!response.body) {
    onError(new Error('Readable stream not supported by browser'));
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const blocks = buffer.split('\n\n');
      buffer = blocks.pop() || '';

      for (const block of blocks) {
        if (!block.trim()) continue;
        const lines = block.split('\n');
        let eventName = 'message';
        let dataStr = '';

        for (const line of lines) {
          if (line.startsWith('event: ')) {
            eventName = line.substring(7).trim();
          } else if (line.startsWith('data: ')) {
            dataStr = line.substring(6).trim();
          }
        }

        if (dataStr) {
          try {
            const parsed = JSON.parse(dataStr);
            onEvent(eventName, parsed);
          } catch {
            onEvent(eventName, dataStr);
          }
        }
      }
    }
  } catch (readErr: any) {
    if (readErr.name === 'AbortError') return;
    onError(readErr);
  } finally {
    reader.releaseLock();
  }
}

export async function listAdvisorConversations(): Promise<AdvisorConversationSummary[]> {
  const url = `${CF_API_BASE}/college-advisor/conversations`;
  const res = await fetch(url, { headers: getAuthHeaders() });
  if (!res.ok) {
    if (res.status === 401) return [];
    throw new Error('Failed to load past advisor conversations');
  }
  const json = await res.json();
  return json.data?.conversations || [];
}

export async function getAdvisorConversation(id: string): Promise<{ conversation: any; messages: AdvisorChatMessage[] }> {
  const url = `${CF_API_BASE}/college-advisor/conversations/${encodeURIComponent(id)}`;
  const res = await fetch(url, { headers: getAuthHeaders() });
  if (!res.ok) {
    throw new Error('Failed to load conversation details');
  }
  const json = await res.json();
  return json.data;
}

export async function deleteAdvisorConversation(id: string): Promise<void> {
  const url = `${CF_API_BASE}/college-advisor/conversations/${encodeURIComponent(id)}`;
  const res = await fetch(url, { method: 'DELETE', headers: getAuthHeaders() });
  if (!res.ok) throw new Error('Failed to delete conversation');
}

export async function clearAllAdvisorConversations(): Promise<void> {
  const url = `${CF_API_BASE}/college-advisor/conversations`;
  const res = await fetch(url, { method: 'DELETE', headers: getAuthHeaders() });
  if (!res.ok) throw new Error('Failed to clear conversation history');
}
