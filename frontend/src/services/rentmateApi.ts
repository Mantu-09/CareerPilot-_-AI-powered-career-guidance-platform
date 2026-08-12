import { ACCOM_API_BASE_URL } from '../config/apiBaseUrl';

// ============================================
// RentMate API Utility
// Wraps fetch with auth headers and base URL
// ============================================

const getAuthHeaders = (): HeadersInit => {
  // AuthContext stores the JWT under 'token' (not 'authToken')
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const BASE = ACCOM_API_BASE_URL; // e.g. http://localhost:3009/api/v1/accommodation

/**
 * Generic fetch wrapper with error handling
 */
async function apiFetch<T>(path: string, options?: RequestInit): Promise<{ success: boolean; data?: T; message?: string }> {
  try {
    const response = await fetch(`${BASE}${path}`, {
      headers: getAuthHeaders(),
      ...options,
    });

    // Guard: 429 returns plain text "Too Many Requests", not JSON
    if (response.status === 429) {
      return { success: false, message: 'Too many requests — please slow down' };
    }

    // Guard: only parse JSON if content-type is JSON
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return { success: false, message: `Unexpected response (${response.status})` };
    }

    const json = await response.json();

    if (!response.ok) {
      return { success: false, message: json.message || `Error ${response.status}` };
    }

    return { success: true, data: json.data, message: json.message };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Network error';
    console.error(`API error: ${path}`, msg);
    return { success: false, message: msg };
  }
}

// ─── Connection Requests ──────────────────────────────────────────────────────

export const connectionApi = {
  sendRequest: (receiver_id: string, message?: string) =>
    apiFetch('/connections/request', {
      method: 'POST',
      body: JSON.stringify({ receiver_id, message }),
    }),

  getReceivedRequests: () =>
    apiFetch('/connections/requests/received'),

  getSentRequests: () =>
    apiFetch('/connections/requests/sent'),

  acceptRequest: (id: string) =>
    apiFetch(`/connections/request/${id}/accept`, { method: 'PATCH' }),

  declineRequest: (id: string) =>
    apiFetch(`/connections/request/${id}/decline`, { method: 'PATCH' }),

  withdrawRequest: (id: string) =>
    apiFetch(`/connections/request/${id}`, { method: 'DELETE' }),

  getConnections: () =>
    apiFetch('/connections/list'),

  getConnectionStatus: (userId: string) =>
    apiFetch(`/connections/status/${userId}`),

  removeConnection: (userId: string) =>
    apiFetch(`/connections/remove/${userId}`, { method: 'DELETE' }),
};

// ─── Discover ─────────────────────────────────────────────────────────────────

export const discoverApi = {
  getProfiles: (params: Record<string, string>) => {
    const qs = new URLSearchParams(params).toString();
    return apiFetch(`/rentmate/discover?${qs}`);
  },

  getPublicProfile: (userId: string) =>
    apiFetch(`/rentmate/discover/profile/${userId}`),
};

// ─── Chat ─────────────────────────────────────────────────────────────────────

export const chatApi = {
  getConversations: () =>
    apiFetch('/chat/conversations'),

  getConversation: (convId: string) =>
    apiFetch(`/chat/conversations/${convId}`),

  createConversation: (other_user_id: string) =>
    apiFetch('/chat/conversations', {
      method: 'POST',
      body: JSON.stringify({ other_user_id }),
    }),

  getMessages: (convId: string, page = 1, limit = 30) =>
    apiFetch(`/chat/conversations/${convId}/messages?page=${page}&limit=${limit}`),

  sendMessage: (convId: string, content: string, message_type = 'text') =>
    apiFetch(`/chat/conversations/${convId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content, message_type }),
    }),

  markAsRead: (convId: string) =>
    apiFetch(`/chat/conversations/${convId}/read`, { method: 'PATCH' }),
};

// ─── Safety ───────────────────────────────────────────────────────────────────

export const safetyApi = {
  blockUser: (userId: string) =>
    apiFetch(`/safety/block/${userId}`, { method: 'POST' }),

  unblockUser: (userId: string) =>
    apiFetch(`/safety/block/${userId}`, { method: 'DELETE' }),

  reportUser: (userId: string, reason: string, details?: string) =>
    apiFetch(`/safety/report/${userId}`, {
      method: 'POST',
      body: JSON.stringify({ reason, details }),
    }),

  getBlockedUsers: () =>
    apiFetch('/safety/blocked'),
};

// ─── Notifications ────────────────────────────────────────────────────────────

export const notificationApi = {
  getNotifications: (page = 1, limit = 20) =>
    apiFetch(`/notifications?page=${page}&limit=${limit}`),

  getUnreadCount: () =>
    apiFetch('/notifications/unread-count'),

  markAllRead: () =>
    apiFetch('/notifications/read-all', { method: 'PATCH' }),

  markRead: (id: string) =>
    apiFetch(`/notifications/${id}/read`, { method: 'PATCH' }),

  deleteNotification: (id: string) =>
    apiFetch(`/notifications/${id}`, { method: 'DELETE' }),
};

// ─── Existing Roommate API ────────────────────────────────────────────────────

export const roommateApi = {
  /** JWT-authenticated: user_id is read from JWT on server, no need to pass it */
  getMyProfile: () =>
    apiFetch(`/roommates/profile/me`),

  getProfileById: (id: string, viewerId?: string) =>
    apiFetch(`/roommates/profile/${id}${viewerId ? `?viewer_id=${viewerId}` : ''}`),

  /** JWT-authenticated: user_id is read from JWT on server */
  getMatches: (status = 'all') =>
    apiFetch(`/roommates/matches?status=${status}`),
};

// ─── My Matches (mutual swipe-based) ─────────────────────────────────────────

export const matchesApi = {
  /**
   * GET /roommates/matches/my
   * JWT-authenticated. Returns only mutual matches.
   * sort: 'score' | 'newest' | 'random'
   * seed: integer [0, 999999] — same seed = same random order (prevents jarring double-click reshuffles)
   */
  getMyMatches: (sort: 'score' | 'newest' | 'random' = 'score', seed?: number) => {
    const params = new URLSearchParams({ sort });
    if (seed !== undefined) params.set('seed', String(seed));
    return apiFetch(`/roommates/matches/my?${params.toString()}`);
  },

  /**
   * GET /roommates/matches/new-since?since=ISO_DATE
   * Returns { count, latest_score } of new mutual matches since the given date.
   * Used by the "X new matches available" nudge polling.
   */
  getNewSince: (since: string) =>
    apiFetch(`/roommates/matches/new-since?since=${encodeURIComponent(since)}`),
};

// ─── Profile Edit (secure JWT-based update) ───────────────────────────────────

export const profileApi = {
  /** Update your own RentMate profile — user_id read from JWT on server */
  updateMyProfile: (fields: Record<string, any>) =>
    apiFetch('/roommates/profile/me', {
      method: 'PATCH',
      body: JSON.stringify(fields),
    }),
};

// ─── Photo Upload (Cloudinary via accommodation-service) ─────────────────────

/** Convert a File to base64 data URL */
export const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export const uploadApi = {
  uploadProfilePhoto: async (file: File) => {
    const base64 = await fileToBase64(file);
    return apiFetch<{ url: string }>('/upload/profile-photo', {
      method: 'POST',
      body: JSON.stringify({ image: base64 }),
    });
  },
  uploadCoverPhoto: async (file: File) => {
    const base64 = await fileToBase64(file);
    return apiFetch<{ url: string }>('/upload/cover-photo', {
      method: 'POST',
      body: JSON.stringify({ image: base64 }),
    });
  },
};

