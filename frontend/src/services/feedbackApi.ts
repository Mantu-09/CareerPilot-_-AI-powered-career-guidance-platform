/**
 * Feedback API — uses the CareerPilot REST backend (no Firebase).
 * Base URL: /api/v1/feedback
 */

import { API_BASE_URL } from '../config/apiBaseUrl';

const BASE = `${API_BASE_URL}/api/v1/feedback`;

/** Get auth token from localStorage (same pattern as other API services) */
function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('authToken') || localStorage.getItem('token');
  return token
    ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
    : { 'Content-Type': 'application/json' };
}

// ─── Types ─────────────────────────────────────────────────────────────────────

export type FeedbackCategory =
  | 'general'
  | 'teachers'
  | 'counselors'
  | 'colleges'
  | 'accommodation'
  | 'ai-guide'
  | 'jobs'
  | 'study-tools';

export interface Feedback {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  rating: number;
  title: string;
  message: string;
  category: FeedbackCategory;
  helpfulCount: number;
  helpfulBy: string[];
  createdAt: string;
  updatedAt: string;
}

export interface FeedbackStats {
  total: number;
  avgRating: number;
  distribution: { stars: number; count: number }[];
}

export interface FeedbackListResult {
  items: Feedback[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasMore: boolean;
  };
}

// ─── API Calls ─────────────────────────────────────────────────────────────────

/** Get all feedback — paginated, filterable, sortable */
export async function getAllFeedback(
  sort: 'newest' | 'highest' | 'helpful' = 'newest',
  category?: FeedbackCategory,
  page: number = 1,
  limit: number = 12
): Promise<FeedbackListResult> {
  const params = new URLSearchParams({
    sort,
    page:  String(page),
    limit: String(limit),
    ...(category && category !== ('all' as any) && { category }),
  });

  const res = await fetch(`${BASE}?${params}`);
  if (!res.ok) throw new Error('Failed to load reviews');
  const json = await res.json();
  return { items: json.data, pagination: json.pagination };
}

/** Get feedback statistics (total count, average rating, distribution) */
export async function getFeedbackStats(): Promise<FeedbackStats> {
  const res = await fetch(`${BASE}/stats`);
  if (!res.ok) throw new Error('Failed to load stats');
  const json = await res.json();
  return json.data;
}

/** Create a new feedback (requires auth token) */
export async function createFeedback(input: {
  rating: number;
  title: string;
  message: string;
  category: FeedbackCategory;
  userName: string;
  userRole: string;
}): Promise<Feedback> {
  const res = await fetch(BASE, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(input),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to submit review');
  return json.data;
}

/** Update an existing feedback (owner only — enforced server-side) */
export async function updateFeedback(
  id: string,
  input: Partial<{ rating: number; title: string; message: string; category: FeedbackCategory }>
): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(input),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to update review');
}

/** Delete a feedback (owner only — enforced server-side) */
export async function deleteFeedback(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to delete review');
}

/** Toggle helpful on a feedback (auth required, cannot mark own) */
export async function toggleHelpful(
  feedbackId: string,
  _userId: string,      // kept for API compatibility — server uses token
  _isHelpful: boolean   // server auto-toggles, no need to pass
): Promise<{ helpful: boolean; helpfulCount: number }> {
  const res = await fetch(`${BASE}/${feedbackId}/helpful`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to toggle helpful');
  return { helpful: json.helpful, helpfulCount: json.helpfulCount };
}
