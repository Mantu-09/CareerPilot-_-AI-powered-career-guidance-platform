import axios from 'axios';
import { NOTES_API_BASE_URL } from '../config/apiBaseUrl';

const NOTES_API_URL = process.env.REACT_APP_NOTES_API_URL || NOTES_API_BASE_URL;

const api = axios.create({
  baseURL: NOTES_API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach auth token (same as papersApi)
api.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? (localStorage.getItem('authToken') || localStorage.getItem('token')) : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Types ───────────────────────────────────────────────────────────────────

export interface NoteStream {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  description?: string;
  order: number;
  subjectCount: number;
  notesCount: number;
}

export interface NoteSubject {
  id: string;
  name: string;
  slug: string;
  notesCount: number;
}

export interface Note {
  id: string;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  pages?: number;
  semesterOrYear?: string;
  language: string;
  viewCount: number;
  downloadCount: number;
  createdAt: string;
  subject: { id: string; name: string; slug: string };
  stream?: { id: string; name: string; slug: string; icon?: string };
}

export interface NoteDetail extends Note {
  /** Short-lived signed URL for the PDF viewer — expires in expiresInSeconds */
  viewer: {
    url: string;
    expiresInSeconds: number;
  };
}

export interface NoteFilters {
  subject?: string;      // UUID or slug
  semester?: string;
  search?: string;
  sort?: 'newest' | 'most_viewed' | 'a_z';
  page?: number;
  limit?: number;
}

export interface NotesPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// ─── API Functions ────────────────────────────────────────────────────────────

const notesApi = {
  /**
   * GET /api/notes/streams
   * Lists active streams with subject + notes counts.
   */
  getStreams: async (): Promise<NoteStream[]> => {
    const res = await api.get('/streams');
    return res.data.data;
  },

  /**
   * GET /api/notes/streams/:slug/subjects
   * Returns the stream metadata + its subjects list.
   */
  getSubjects: async (streamSlug: string): Promise<{
    stream: Pick<NoteStream, 'id' | 'name' | 'slug' | 'icon' | 'description'>;
    subjects: NoteSubject[];
  }> => {
    const res = await api.get(`/streams/${streamSlug}/subjects`);
    return res.data.data;
  },

  /**
   * GET /api/notes/streams/:slug?subject=&semester=&search=&sort=&page=
   * Paginated, filterable notes list for a stream.
   */
  getNotes: async (
    streamSlug: string,
    filters: NoteFilters = {}
  ): Promise<{
    stream: Pick<NoteStream, 'id' | 'name' | 'slug'>;
    notes: Note[];
    pagination: NotesPagination;
  }> => {
    const res = await api.get(`/streams/${streamSlug}`, { params: filters });
    return res.data.data;
  },

  /**
   * GET /api/notes/:id
   * Returns note metadata + a short-lived signed viewer URL.
   * Requires authentication — 401 if no token.
   */
  getNoteById: async (id: string): Promise<NoteDetail> => {
    const res = await api.get(`/${id}`);
    return res.data.data;
  },

  /**
   * Returns the backend PDF proxy URL for a note.
   * The iframe should point to this instead of the raw R2 signed URL,
   * so the PDF is served from the same origin (fixes Chrome iframe block).
   * Auth token is passed as a query param because iframes can't set headers.
   */
  getViewUrl: (id: string): string => {
    const token = typeof window !== 'undefined' ? (localStorage.getItem('authToken') || localStorage.getItem('token') || '') : '';
    const base = (NOTES_API_URL || '').replace(/\/+$/, '');
    // #toolbar=0  → hides Chrome PDF viewer's download + print toolbar
    // #navpanes=0 → hides the side navigation panel
    // #statusbar=0 → hides the bottom status bar
    // Fragment is NOT sent to the server — only used by Chrome's PDF viewer.
    return `${base}/${id}/view?token=${encodeURIComponent(token)}#toolbar=0&navpanes=0&statusbar=0`;
  },
};

export default notesApi;

// ─── Admin Types ──────────────────────────────────────────────────────────────

export interface AdminStream extends NoteStream {
  isActive: boolean;
}

export interface AdminSubject {
  id: string;
  name: string;
  slug: string;
  streamId: string;
  streamName: string;
  notesCount: number;
}

export interface AdminNote {
  id: string;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  pages?: number;
  semesterOrYear?: string;
  language: string;
  status: 'draft' | 'published' | 'archived';
  viewCount: number;
  downloadCount: number;
  createdAt: string;
  subject: { id: string; name: string; slug: string };
  stream:  { id: string; name: string; slug: string };
}

export interface AdminAnalytics {
  summary: {
    totalNotes: number;
    totalViews: number;
    totalDownloads: number;
    priceInPaise: number;
    revenueInPaise: number;
  };
  byStream: Array<{
    id: string; name: string; slug: string;
    noteCount: number; totalViews: number; totalDownloads: number;
  }>;
  topNotes: Array<{
    id: string; title: string; subjectName: string; streamName: string;
    viewCount: number; downloadCount: number;
  }>;
}

// Admin axios instance (same base URL, same token interceptor)
const adminApi = axios.create({
  baseURL: `${NOTES_API_URL}/admin`,
  headers: { 'Content-Type': 'application/json' },
});
adminApi.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? (localStorage.getItem('authToken') || localStorage.getItem('token')) : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Admin API ────────────────────────────────────────────────────────────────
export const notesAdminApi = {
  // ── Streams ──────────────────────────────────────────────────────────────
  getStreams:    ()                    => adminApi.get<{ success: boolean; data: AdminStream[] }>('/streams').then(r => r.data.data),
  createStream:  (body: Partial<AdminStream>) => adminApi.post<{ success: boolean; data: AdminStream }>('/streams', body).then(r => r.data.data),
  updateStream:  (id: string, body: Partial<AdminStream>) => adminApi.put<{ success: boolean; data: AdminStream }>(`/streams/${id}`, body).then(r => r.data.data),
  deleteStream:  (id: string) => adminApi.delete(`/streams/${id}`).then(r => r.data),

  // ── Subjects ─────────────────────────────────────────────────────────────
  getSubjects:   (streamId?: string) => adminApi.get<{ success: boolean; data: AdminSubject[] }>('/subjects', { params: streamId ? { streamId } : {} }).then(r => r.data.data),
  createSubject: (body: { name: string; slug?: string; streamId: string }) => adminApi.post<{ success: boolean; data: AdminSubject }>('/subjects', body).then(r => r.data.data),
  updateSubject: (id: string, body: { name?: string; slug?: string }) => adminApi.put<{ success: boolean; data: AdminSubject }>(`/subjects/${id}`, body).then(r => r.data.data),
  deleteSubject: (id: string) => adminApi.delete(`/subjects/${id}`).then(r => r.data),

  // ── Notes ────────────────────────────────────────────────────────────────
  getNotes: (params?: { streamId?: string; subjectId?: string; status?: string; page?: number; limit?: number }) =>
    adminApi.get<{ success: boolean; data: { notes: AdminNote[]; pagination: any } }>('/notes', { params }).then(r => r.data.data),

  uploadNote: (
    formData: FormData,
    onProgress?: (pct: number) => void
  ) =>
    adminApi.post<{ success: boolean; data: AdminNote }>('/notes', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onProgress && e.total) onProgress(Math.round((e.loaded * 100) / e.total));
      },
    }).then(r => r.data.data),

  /** Step 1: ask backend for a presigned PUT URL. File never goes through backend. */
  requestUploadUrl: (filename: string, size: number) =>
    adminApi.post<{ success: boolean; data: { uploadUrl: string; key: string; noteId: string } }>(
      '/notes/upload-url',
      { filename, size },
    ).then(r => r.data.data),

  /** Step 3: save the DB record after the browser has PUT the file directly to R2. */
  commitNote: (payload: {
    noteId: string;
    key: string;
    title: string;
    subjectId: string;
    description?: string;
    semesterOrYear?: string;
    language?: string;
    status?: string;
  }) =>
    adminApi.post<{ success: boolean; data: AdminNote }>('/notes/commit', payload)
      .then(r => r.data.data),

  updateNote:       (id: string, body: Partial<AdminNote>) => adminApi.put<{ success: boolean; data: AdminNote }>(`/notes/${id}`, body).then(r => r.data.data),
  toggleNoteStatus: (id: string, status: 'draft' | 'published' | 'archived') => adminApi.patch(`/notes/${id}/status`, { status }).then(r => r.data),
  deleteNote:       (id: string) => adminApi.delete(`/notes/${id}`).then(r => r.data),

  // ── Settings ─────────────────────────────────────────────────────────────
  getSettings:    () => adminApi.get<{ success: boolean; data: { notes_download_price_paise: number } }>('/settings').then(r => r.data.data),
  updateSettings: (paise: number) => adminApi.put('/settings', { notes_download_price_paise: paise }).then(r => r.data),

  // ── Analytics ─────────────────────────────────────────────────────────────
  getAnalytics: () => adminApi.get<{ success: boolean; data: AdminAnalytics }>('/analytics').then(r => r.data.data),
};

// ─── Payment / Download Types ─────────────────────────────────────────────────

export interface CreatePaymentResponse {
  alreadyPaid: boolean;
  data: {
    // If alreadyPaid === true:
    downloadUrl?:      string;
    expiresInSeconds?: number;
    // If alreadyPaid === false (new QR):
    purchaseId?:  string;
    qrImageUrl?:  string;
    expiresAt?:   number;  // Unix timestamp
    priceInPaise: number;
    noteTitle:    string;
    needsNewQr?:  boolean;
  };
}

export interface PurchaseStatus {
  status:            'pending' | 'paid' | 'expired' | 'failed';
  razorpayPaymentId?: string;
}

export interface DownloadResult {
  downloadUrl:      string;
  expiresInSeconds: number;
  noteTitle:        string;
}

export interface PurchasedNote {
  purchaseId:        string;
  noteId:            string;
  amountInPaise:     number;
  purchasedAt:       string;
  razorpayPaymentId: string | null;
  note: {
    id:           string;
    title:        string;
    thumbnailUrl: string | null;
    subjectName:  string;
    streamName:   string;
    streamSlug:   string;
  };
}

// ─── Payment API ──────────────────────────────────────────────────────────────
// Uses the same auth-bearing `api` instance as the public notes API.

export const notesPaymentApi = {
  /**
   * Create a Razorpay QR code for downloading a note.
   * If the user has already paid, returns a download URL directly (alreadyPaid=true).
   */
  createPayment: (noteId: string): Promise<CreatePaymentResponse> =>
    api.post<{ success: boolean } & CreatePaymentResponse>(`/${noteId}/create-payment`)
       .then(r => ({ alreadyPaid: r.data.alreadyPaid, data: r.data.data })),

  /**
   * Poll this to check if a QR payment has been confirmed via webhook.
   */
  getPurchaseStatus: (noteId: string, purchaseId: string): Promise<PurchaseStatus> =>
    api.get<{ success: boolean; data: PurchaseStatus }>(
      `/${noteId}/purchase-status`,
      { params: { purchase_id: purchaseId } }
    ).then(r => r.data.data),

  /**
   * Get a short-lived signed download URL. 402 if not paid.
   */
  downloadNote: (noteId: string): Promise<DownloadResult> =>
    api.get<{ success: boolean; data: DownloadResult }>(`/${noteId}/download`)
       .then(r => r.data.data),

  /**
   * List all notes the authenticated user has paid for.
   */
  getMyPurchases: (): Promise<PurchasedNote[]> =>
    api.get<{ success: boolean; data: PurchasedNote[] }>('/my-purchases')
       .then(r => r.data.data),
};
