import axios from 'axios';
import { ASSESSMENT_API_BASE_URL } from '../config/apiBaseUrl';

const api = axios.create({ baseURL: ASSESSMENT_API_BASE_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken') || localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const assessmentApi = {
  startAssessment: async (assessmentType: string) => {
    const res = await api.post('/start', { assessmentType });
    return res.data;
  },

  saveProgress: async (attemptId: string, responses: Record<string, number>, timeSpent: number) => {
    const res = await api.post('/save-progress', { attemptId, responses, timeSpent });
    return res.data;
  },

  submitAssessment: async (attemptId: string, responses: Record<string, number>, timeSpent: number) => {
    const res = await api.post('/submit', { attemptId, responses, timeSpent });
    return res.data;
  },

  getResults: async () => {
    const res = await api.get('/results');
    return res.data;
  },

  getProgress: async () => {
    const res = await api.get('/progress');
    return res.data;
  },
};

export default assessmentApi;
