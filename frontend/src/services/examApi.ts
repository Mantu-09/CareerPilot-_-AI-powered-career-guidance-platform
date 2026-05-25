import axios from 'axios';
import { PAPERS_API_BASE_URL } from '../config/apiBaseUrl';

const PAPERS_API_URL = process.env.REACT_APP_PAPERS_API_URL || PAPERS_API_BASE_URL;

const api = axios.create({ baseURL: PAPERS_API_URL });

api.interceptors.request.use((config) => {
  // App stores token as 'authToken' (set in AuthContext)
  const token = localStorage.getItem('authToken') || localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const examApi = {
  startExam: async (paperId: string, language: 'en' | 'hi') => {
    const res = await api.post(`/papers/exam/${paperId}/start`, { language });
    return res.data.data;
  },

  getAttempt: async (attemptId: string) => {
    const res = await api.get(`/papers/exam/attempt/${attemptId}`);
    return res.data.data;
  },

  saveAnswer: async (attemptId: string, questionId: string, answer: string | null) => {
    await api.put(`/papers/exam/attempt/${attemptId}/answer`, { questionId, answer });
  },

  submitExam: async (attemptId: string) => {
    const res = await api.post(`/papers/exam/attempt/${attemptId}/submit`);
    return res.data.data;
  },

  getResult: async (attemptId: string) => {
    const res = await api.get(`/papers/exam/attempt/${attemptId}/result`);
    return res.data.data;
  },

  downloadResultCard: (attemptId: string) => {
    const token = localStorage.getItem('authToken') || localStorage.getItem('token');
    window.open(
      `${PAPERS_API_URL}/papers/exam/attempt/${attemptId}/result/card?token=${token}`,
      '_blank'
    );
  },

  getUserHistory: async (page = 1, limit = 10) => {
    const res = await api.get('/papers/exam/history', { params: { page, limit } });
    return res.data.data;
  },

  getUserStats: async () => {
    const res = await api.get('/papers/exam/stats');
    return res.data.data;
  },
};

export default examApi;
