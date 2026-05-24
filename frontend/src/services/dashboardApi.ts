import axios from 'axios';
import { API_BASE_URL } from '../config/apiBaseUrl';

const api = axios.create({ baseURL: API_BASE_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Types
export interface DashboardSummary {
  student: {
    id: string; name: string; email: string; role: string;
    memberSince: string; profileCompletion: number;
  };
  streak: { current: number; longest: number; totalActiveDays: number; lastActiveDate: string | null };
  papers: {
    totalDownloaded: number; totalPracticed: number;
    averageScorePercent: number; bestScorePercent: number; examsThisWeek: number;
  };
  subjects: { subject: string; accuracy: number; attempts: number; averageScore: number; bestScore: number }[];
  weakestSubjects: string[];
  strongestSubjects: string[];
  upcomingExams: { name: string; date: string; category: string; daysLeft: number }[];
  recentActivity: { type: string; date: string; metadata: any; createdAt: string }[];
  totalActivityDays: number;
}

export interface HeatmapData {
  grid: { date: string; count: number; level: number }[];
  totalActiveDays: number;
}

export interface ScoreTrendPoint {
  id: string; score: number; totalMarks: number; percentage: string;
  submittedAt: string; paperTitle: string; subject: string;
}

export const dashboardApi = {
  getSummary: () => api.get<{ success: boolean; data: DashboardSummary }>('/api/v1/dashboard/summary'),
  getHeatmap: () => api.get<{ success: boolean; data: HeatmapData }>('/api/v1/dashboard/activity/heatmap'),
  getScoreTrend: () => api.get<{ success: boolean; data: ScoreTrendPoint[] }>('/api/v1/dashboard/score-trend'),
  getRecommendations: () => api.get('/api/v1/dashboard/recommendations'),
  logActivity: (activityType: string, activityRefId?: string, metadata?: any) =>
    api.post('/api/v1/dashboard/activity', { activityType, activityRefId, metadata }),
};
