import axios from 'axios';
import { PAPERS_API_BASE_URL } from '../config/apiBaseUrl';

const PAPERS_API_URL = process.env.REACT_APP_PAPERS_API_URL || PAPERS_API_BASE_URL;

const api = axios.create({
  baseURL: PAPERS_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  // AuthContext stores the token as 'authToken'
  const token = typeof window !== 'undefined' ? (localStorage.getItem('authToken') || localStorage.getItem('token')) : null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Types
export interface PaperCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  order: number;
}

export interface Board {
  id: string;
  name: string;
  slug: string;
  shortName: string;
  type: string;
  state?: string;
  description?: string;
}

export interface ExamType {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  difficulty: string;
  duration: string;
  totalMarks?: number;
}

export interface Subject {
  id: string;
  name: string;
  slug: string;
  code: string;
  icon: string;
  color: string;
}

export interface Paper {
  id: string;
  categoryId: string;
  examTypeId: string;
  boardId: string;
  subjectId: string;
  title: string;
  slug: string;
  description?: string;
  year: number;
  classLevel?: string;
  stream?: string;
  semester?: number;
  course?: string;
  specialization?: string;
  examSession?: string;
  fileUrl: string;
  fileType: string;
  hasSolution: boolean;
  solutionUrl?: string;
  language: string;
  difficulty: string;
  duration?: string;
  durationMinutes?: number;
  totalMarks?: number;
  downloadCount: number;
  viewCount: number;
  rating: number;
  ratingCount: number;
  tags?: string;
  isVerified: boolean;
  isFeatured: boolean;
  hasDigitalExam?: boolean;
  languageEnUrl?: string;
  languageHiUrl?: string;
  solutionEnUrl?: string;
  solutionHiUrl?: string;
  isBookmarked?: boolean;
  category?: PaperCategory;
  examType?: ExamType;
  board?: Board;
  subject?: Subject;
}

export interface SearchParams {
  category?: string;
  examType?: string;
  board?: string;
  subject?: string;
  year?: number;
  classLevel?: string;
  stream?: string;
  state?: string;
  semester?: number;
  course?: string;
  language?: string;
  hasSolution?: boolean;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface PaperStats {
  totalPapers: number;
  totalDownloads: number;
  totalViews: number;
  categoryCounts: { category: string; count: number }[];
  yearCounts: { year: number; count: number }[];
}

// API Functions
export const papersApi = {
  // Categories
  getCategories: async (): Promise<PaperCategory[]> => {
    const response = await api.get('/categories');
    return response.data.data;
  },

  // Exam Types
  getExamTypes: async (categorySlug?: string): Promise<ExamType[]> => {
    const params = categorySlug ? { category: categorySlug } : {};
    const response = await api.get('/exam-types', { params });
    return response.data.data;
  },

  // Boards
  getBoards: async (type?: string): Promise<Board[]> => {
    const params = type ? { type } : {};
    const response = await api.get('/boards', { params });
    return response.data.data;
  },

  // Subjects
  getSubjects: async (): Promise<Subject[]> => {
    const response = await api.get('/subjects');
    return response.data.data;
  },

  // Search Papers
  searchPapers: async (params: SearchParams): Promise<{ papers: Paper[]; pagination: any }> => {
    const response = await api.get('/papers/search', { params });
    return response.data.data;
  },

  // Get Paper by ID or Slug
  getPaper: async (idOrSlug: string): Promise<Paper> => {
    const response = await api.get(`/papers/${idOrSlug}`);
    return response.data.data;
  },

  // Download Paper (tracks download, returns URL)
  downloadPaper: async (id: string, language: 'en' | 'hi' = 'en'): Promise<{ downloadUrl: string }> => {
    const response = await api.post(`/papers/${id}/download`, { language });
    return response.data.data;
  },

  // Category counts for landing page
  countsByCategory: async (): Promise<Record<string, number>> => {
    const response = await api.get('/papers/counts-by-category');
    return response.data.data;
  },

  // Featured Papers
  getFeaturedPapers: async (limit = 10): Promise<Paper[]> => {
    const response = await api.get('/papers/featured', { params: { limit } });
    return response.data.data;
  },

  // Popular Papers
  getPopularPapers: async (limit = 10): Promise<Paper[]> => {
    const response = await api.get('/papers/popular', { params: { limit } });
    return response.data.data;
  },

  // Recent Papers
  getRecentPapers: async (limit = 10): Promise<Paper[]> => {
    const response = await api.get('/papers/recent', { params: { limit } });
    return response.data.data;
  },

  // Available Years
  getAvailableYears: async (): Promise<number[]> => {
    const response = await api.get('/papers/years');
    return response.data.data;
  },

  // Save Paper (Bookmark)
  savePaper: async (paperId: string): Promise<void> => {
    await api.post(`/papers/${paperId}/save`);
  },

  // Get Saved Papers
  getSavedPapers: async (): Promise<Paper[]> => {
    const response = await api.get('/user/saved-papers');
    return response.data.data;
  },

  // Rate Paper
  ratePaper: async (paperId: string, rating: number, review?: string): Promise<void> => {
    await api.post(`/papers/${paperId}/rate`, { rating, review });
  },

  // Get Stats
  getStats: async (): Promise<PaperStats> => {
    const response = await api.get('/stats');
    return response.data.data;
  },

  // Bookmark toggle
  toggleBookmark: async (paperId: string): Promise<{ bookmarked: boolean }> => {
    const response = await api.post(`/papers/${paperId}/bookmark`);
    return response.data;
  },

  // Get bookmarks
  getBookmarks: async (): Promise<Paper[]> => {
    const response = await api.get('/papers/bookmarks');
    return response.data.data;
  },

  // Admin: create paper
  adminCreatePaper: async (data: any): Promise<Paper> => {
    const response = await api.post('/papers/admin/papers', data);
    return response.data.data;
  },

  // Admin: update paper
  adminUpdatePaper: async (id: string, data: any): Promise<Paper> => {
    const response = await api.put(`/papers/admin/papers/${id}`, data);
    return response.data.data;
  },

  // Admin: delete paper
  adminDeletePaper: async (id: string): Promise<void> => {
    await api.delete(`/papers/admin/papers/${id}`);
  },

  // Admin: toggle status
  adminToggleStatus: async (id: string): Promise<{ isActive: boolean }> => {
    const response = await api.put(`/papers/admin/papers/${id}/toggle-status`);
    return response.data.data;
  },

  // Admin: get stats
  adminGetStats: async () => {
    const response = await api.get('/papers/admin/stats');
    return response.data.data;
  },

  // Admin: upload PDF
  adminUploadPdf: async (file: File, onProgress?: (p: number) => void): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/papers/upload-pdf', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onProgress && e.total) onProgress(Math.round((e.loaded * 100) / e.total));
      },
    });
    return response.data.data.url;
  },

  // Admin: add question
  adminAddQuestion: async (paperId: string, data: any) => {
    const response = await api.post(`/papers/admin/papers/${paperId}/questions`, data);
    return response.data.data;
  },

  // Admin: update question
  adminUpdateQuestion: async (paperId: string, qId: string, data: any) => {
    const response = await api.put(`/papers/admin/papers/${paperId}/questions/${qId}`, data);
    return response.data.data;
  },

  // Admin: delete question
  adminDeleteQuestion: async (paperId: string, qId: string) => {
    await api.delete(`/papers/admin/papers/${paperId}/questions/${qId}`);
  },

  // Admin: bulk import CSV
  adminBulkImportQuestions: async (paperId: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post(`/papers/admin/papers/${paperId}/questions/bulk`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
};

export default papersApi;
