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
  VerificationResult,
  CorrectionSubmissionInput,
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

function fetchWithTimeout(url: string, options: RequestInit = {}, timeoutMs = 10000): Promise<Response> {
  if (!options.signal && typeof AbortSignal !== 'undefined' && typeof (AbortSignal as any).timeout === 'function') {
    return fetch(url, { ...options, signal: (AbortSignal as any).timeout(timeoutMs) });
  }
  return fetch(url, options);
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
  if (params.naacAccreditedOnly !== undefined) query.append('naacAccreditedOnly', String(params.naacAccreditedOnly));
  if (params.nbaAccreditedOnly !== undefined) query.append('nbaAccreditedOnly', String(params.nbaAccreditedOnly));
  if (params.min_rank !== undefined) query.append('min_rank', String(params.min_rank));
  if (params.max_rank !== undefined) query.append('max_rank', String(params.max_rank));
  if (params.min_completeness !== undefined) query.append('min_completeness', String(params.min_completeness));
  if (params.sort) query.append('sort', params.sort);
  if (params.page !== undefined) query.append('page', String(params.page));
  if (params.limit !== undefined) query.append('limit', String(params.limit));
  if (params.branch) query.append('branch', params.branch.trim());
  if (params.offer) query.append('offer', params.offer.trim());

  const url = `${CF_API_BASE}?${query.toString()}`;
  const res = await fetchWithTimeout(url);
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
  const res = await fetchWithTimeout(url, {}, 5000);
  if (!res.ok) return [];
  const json = await res.json();
  if (json.success && json.data) {
    return json.data.suggestions || json.data.items || [];
  }
  return [];
}

export async function getFilterOptions(): Promise<FilterOptionsData> {
  const url = `${CF_API_BASE}/facets`;
  const res = await fetchWithTimeout(url);
  if (!res.ok) {
    throw new Error(`Failed to load filter options: ${res.statusText}`);
  }
  const json = await res.json();
  if (!json.success || !json.data) {
    throw new Error(json.message || 'Failed to retrieve filter options');
  }
  return json.data;
}

export async function getOffersFacets(): Promise<import('../types/collegeFinder.types').OfferFacetItem[]> {
  try {
    const url = `${API_BASE_URL}/api/v1/cf/colleges/facets/offers`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const json = await res.json();
    return json.data || [];
  } catch {
    return [];
  }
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

export async function getPredictorExams(): Promise<{
  exams: Array<{ exam: string; years: number[]; counselling_bodies: string[]; total_records: number }>;
  total_exams: number;
  josaa_metadata?: { years: number[]; retrieval_date: string };
}> {
  const url = `${CF_API_BASE}/predictor/exams`;
  const res = await fetchWithTimeout(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch predictor exams: ${res.statusText}`);
  }
  const json = await res.json();
  return json.data || { exams: [], total_exams: 0 };
}

export async function predictAdmission(input: PredictorInput): Promise<PredictorResponseData> {
  const url = `${CF_API_BASE}/predictor`;
  const res = await fetchWithTimeout(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  let json: any = null;
  try {
    json = await res.json();
  } catch {
    // Handle non-JSON 503/HTML gateway responses without throwing a JSON SyntaxError
  }
  if (!res.ok || !json?.success) {
    throw new Error(json?.message || `Failed to run admission prediction (HTTP ${res.status})`);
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


// ── Phase 7: Verification & Scam Shield API ───────────────────────────────

export async function verifyCollege(params: {
  collegeId?: string;
  name?: string;
  brochureText?: string;
}): Promise<VerificationResult> {
  const url = `${API_BASE_URL}/api/v1/cf/verify`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    throw new Error(`Verification request failed: ${res.statusText}`);
  }
  const json = await res.json();
  if (!json.success || !json.data) {
    throw new Error(json.message || 'Failed to verify college recognition');
  }
  return json.data;
}

export async function getCollegeAccreditations(collegeId: string): Promise<any> {
  const url = `${API_BASE_URL}/api/v1/cf/colleges/${encodeURIComponent(collegeId)}/accreditations`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Failed to fetch college accreditations');
  }
  const json = await res.json();
  return json.data;
}

export async function submitCorrection(data: CorrectionSubmissionInput): Promise<any> {
  const url = `${API_BASE_URL}/api/v1/cf/corrections`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const errorJson = await res.json().catch(() => ({}));
    throw new Error(errorJson.message || 'Failed to submit correction');
  }
  return await res.json();
}

// ── Phase 8: Placements, Fees & ROI API ──────────────────────────────────────

export async function getCollegeFees(collegeId: string, year?: string): Promise<any> {
  const url = `${API_BASE_URL}/api/v1/cf/colleges/${encodeURIComponent(collegeId)}/fees${year ? `?year=${encodeURIComponent(year)}` : ''}`;
  const res = await fetch(url);
  if (!res.ok) {
    if (res.status === 404) return null;
    throw new Error('Failed to fetch college fee schedule');
  }
  const json = await res.json();
  return json.data;
}

export async function getCollegePlacements(collegeId: string, level?: string): Promise<any> {
  const url = `${API_BASE_URL}/api/v1/cf/colleges/${encodeURIComponent(collegeId)}/placements${level ? `?level=${encodeURIComponent(level)}` : ''}`;
  const res = await fetch(url);
  if (!res.ok) {
    if (res.status === 404) return null;
    throw new Error('Failed to fetch college placements');
  }
  const json = await res.json();
  return json.data;
}

export async function getCollegeRoi(
  collegeId: string,
  options?: {
    level?: string;
    duration?: number;
    downPayment?: number;
    interestRate?: number;
    tenure?: number;
    extras?: number;
  }
): Promise<any> {
  const params = new URLSearchParams();
  if (options?.level) params.append('level', options.level);
  if (options?.duration) params.append('duration', String(options.duration));
  if (options?.downPayment) params.append('downPayment', String(options.downPayment));
  if (options?.interestRate) params.append('interestRate', String(options.interestRate));
  if (options?.tenure) params.append('tenure', String(options.tenure));
  if (options?.extras) params.append('extras', String(options.extras));

  const qs = params.toString() ? `?${params.toString()}` : '';
  const url = `${API_BASE_URL}/api/v1/cf/colleges/${encodeURIComponent(collegeId)}/roi${qs}`;
  const res = await fetch(url);
  if (!res.ok) {
    if (res.status === 404) return null;
    throw new Error('Failed to calculate college ROI');
  }
  const json = await res.json();
  return json.data;
}

// ── Phase 10: Management Profile-Fit API ────────────────────────────────────

export async function getManagementProfiles(exam: string = 'CAT'): Promise<any> {
  const url = `${API_BASE_URL}/api/v1/colleges/management/profiles?exam=${encodeURIComponent(exam)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Failed to fetch management profiles');
  }
  const json = await res.json();
  return json.data;
}

export async function evaluateManagementProfileFit(candidate: {
  catPercentile: number;
  varcPercentile?: number | null;
  dilrPercentile?: number | null;
  qaPercentile?: number | null;
  workExMonths: number;
  graduationStream: string;
  graduationPercentage?: number | null;
  category?: string;
  examCode?: string;
}): Promise<any> {
  const url = `${API_BASE_URL}/api/v1/colleges/management/profile-fit`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(candidate),
  });
  if (!res.ok) {
    const errorJson = await res.json().catch(() => ({}));
    throw new Error(errorJson.message || 'Failed to evaluate management profile fit');
  }
  return await res.json();
}

// ── Phase 11: Actionability & Verified Voices API ────────────────────────────

export async function getCollegeOfficialLinks(collegeId: string): Promise<any> {
  const url = `${API_BASE_URL}/api/v1/colleges/${encodeURIComponent(collegeId)}/official-links`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch official links');
  const json = await res.json();
  return json.data;
}

export async function getLinkHealthStats(): Promise<any> {
  const url = `${API_BASE_URL}/api/v1/colleges/links/health`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch link health stats');
  const json = await res.json();
  return json.data;
}

export async function getCounsellingHubs(): Promise<any> {
  const url = `${API_BASE_URL}/api/v1/colleges/counselling/hubs`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch counselling hubs');
  const json = await res.json();
  return json.data;
}

export async function getCounsellingHubBySystem(system: string): Promise<any> {
  const url = `${API_BASE_URL}/api/v1/colleges/counselling/hubs/${encodeURIComponent(system)}`;
  const res = await fetch(url);
  if (!res.ok) {
    if (res.status === 404) return null;
    throw new Error(`Failed to fetch hub for ${system}`);
  }
  const json = await res.json();
  return json.data;
}

export async function getCollegeCampus(collegeId: string): Promise<any> {
  const url = `${API_BASE_URL}/api/v1/colleges/${encodeURIComponent(collegeId)}/campus`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch campus infrastructure');
  const json = await res.json();
  return json.data;
}

export async function getCampusStats(): Promise<any> {
  const url = `${API_BASE_URL}/api/v1/colleges/campus/stats`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch campus stats');
  const json = await res.json();
  return json.data;
}

export async function getCollegeMentors(collegeId: string): Promise<any> {
  const url = `${API_BASE_URL}/api/v1/colleges/${encodeURIComponent(collegeId)}/mentors`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch verified mentors');
  const json = await res.json();
  return json.data;
}

export async function getMentorCoverage(): Promise<any> {
  const url = `${API_BASE_URL}/api/v1/colleges/mentors/coverage`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch mentor coverage');
  const json = await res.json();
  return json.data;
}

export async function getCollegeInsights(collegeId: string): Promise<any> {
  const url = `${API_BASE_URL}/api/v1/colleges/${encodeURIComponent(collegeId)}/insights`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch student insights');
  const json = await res.json();
  return json.data;
}

export async function submitStudentInsight(collegeId: string, insightData: {
  hostelRating: number;
  facultyRating: number;
  placementRealityRating: number;
  campusSafetyRating: number;
  costSurprisesRating: number;
  reviewText?: string;
  displayAttributionConsent?: boolean;
  programName?: string;
  enrollmentBatchYear?: number;
  graduationYear?: number;
}): Promise<any> {
  const url = `${API_BASE_URL}/api/v1/colleges/${encodeURIComponent(collegeId)}/insights`;
  const res = await fetch(url, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(insightData),
  });
  if (!res.ok) {
    const errorJson = await res.json().catch(() => ({}));
    throw new Error(errorJson.message || 'Failed to submit student insight');
  }
  return await res.json();
}

export async function reportStudentInsight(insightId: string, reason?: string): Promise<any> {
  const url = `${API_BASE_URL}/api/v1/colleges/insights/${encodeURIComponent(insightId)}/report`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason }),
  });
  if (!res.ok) throw new Error('Failed to report review');
  return await res.json();
}

export async function getCollegeDeadlines(collegeId: string): Promise<any> {
  const url = `${API_BASE_URL}/api/v1/colleges/${encodeURIComponent(collegeId)}/deadlines`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch application deadlines');
  const json = await res.json();
  return json.data;
}

export async function getUpcomingDeadlines(days: number = 60): Promise<any> {
  const url = `${API_BASE_URL}/api/v1/colleges/deadlines/upcoming?days=${days}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch upcoming deadlines');
  const json = await res.json();
  return json.data;
}

// ── Phase 12: Multimodal Scorecard Extraction (Task 8) ────────────────────────
export async function parseScorecard(payload: {
  fileBuffer: string;
  mimeType: string;
  fileName?: string;
  storeConsent?: boolean;
}): Promise<any> {
  const url = `${API_BASE_URL}/api/v1/colleges/scorecard/parse`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const errorJson = await res.json().catch(() => ({}));
    throw new Error(errorJson.message || 'Failed to extract scorecard credentials');
  }
  return await res.json();
}


