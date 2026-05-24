import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import {
  Flame, BookOpen, Trophy, Target, TrendingUp, TrendingDown,
  Calendar, Zap, ChevronRight, Star, Clock, Download, Brain,
  Users, Lightbulb, Award, BarChart2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { dashboardApi, DashboardSummary, HeatmapData, ScoreTrendPoint } from '../services/dashboardApi';

// ── Heatmap level colors ───────────────────────────────────────────────────────
const HEATMAP_COLORS = ['#1e293b', '#1d4ed8', '#2563eb', '#3b82f6', '#93c5fd'];

const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };
const stagger = { show: { transition: { staggerChildren: 0.08 } } };

// ── Streak message ─────────────────────────────────────────────────────────────
function getStreakMsg(n: number) {
  if (n >= 100) return { msg: "Legend status! 👑", color: "text-yellow-400" };
  if (n >= 30) return { msg: "Incredible dedication! 🏆", color: "text-purple-400" };
  if (n >= 7)  return { msg: "One week strong! 🔥", color: "text-orange-400" };
  if (n >= 3)  return { msg: "Great start! 🌱", color: "text-green-400" };
  return { msg: "Start your streak today!", color: "text-slate-400" };
}

// ── Activity heatmap cell ──────────────────────────────────────────────────────
const HeatmapGrid: React.FC<{ data: HeatmapData }> = ({ data }) => {
  const weeks: { date: string; count: number; level: number }[][] = [];
  for (let i = 0; i < data.grid.length; i += 7) {
    weeks.push(data.grid.slice(i, i + 7));
  }
  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-[3px]" style={{ minWidth: weeks.length * 14 }}>
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-[3px]">
            {week.map((day, di) => (
              <div
                key={di}
                title={`${day.date}: ${day.count} activities`}
                className="w-[11px] h-[11px] rounded-[2px] cursor-pointer transition-transform hover:scale-125"
                style={{ backgroundColor: HEATMAP_COLORS[day.level] }}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-1 mt-2">
        <span className="text-xs text-slate-500">Less</span>
        {HEATMAP_COLORS.map((c, i) => (
          <div key={i} className="w-3 h-3 rounded-sm" style={{ backgroundColor: c }} />
        ))}
        <span className="text-xs text-slate-500">More</span>
        <span className="text-xs text-slate-500 ml-auto">{data.totalActiveDays} active days</span>
      </div>
    </div>
  );
};

// ── Stat Card ──────────────────────────────────────────────────────────────────
const StatCard: React.FC<{
  icon: React.ReactNode; label: string; value: string | number;
  sub?: string; gradient: string; delay?: number;
}> = ({ icon, label, value, sub, gradient, delay = 0 }) => (
  <motion.div variants={fadeUp} transition={{ delay }}
    className={`relative overflow-hidden rounded-2xl p-5 ${gradient} text-white shadow-lg`}>
    <div className="absolute -right-4 -top-4 opacity-20">{icon}</div>
    <div className="text-2xl font-bold">{value}</div>
    <div className="text-sm opacity-80 mt-1">{label}</div>
    {sub && <div className="text-xs opacity-60 mt-0.5">{sub}</div>}
    <div className="mt-3 text-white/70">{icon}</div>
  </motion.div>
);

// ── Main Dashboard ─────────────────────────────────────────────────────────────
const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [heatmap, setHeatmap] = useState<HeatmapData | null>(null);
  const [scoreTrend, setScoreTrend] = useState<ScoreTrendPoint[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = user?.firstName || summary?.student?.name?.split(' ')[0] || 'there';

  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      const [summaryRes, heatmapRes, trendRes, recRes] = await Promise.allSettled([
        dashboardApi.getSummary(),
        dashboardApi.getHeatmap(),
        dashboardApi.getScoreTrend(),
        dashboardApi.getRecommendations(),
      ]);

      if (summaryRes.status === 'fulfilled') setSummary(summaryRes.value.data.data);
      if (heatmapRes.status === 'fulfilled') setHeatmap(heatmapRes.value.data.data);
      if (trendRes.status === 'fulfilled') setScoreTrend(trendRes.value.data.data);
      if (recRes.status === 'fulfilled') setRecommendations(recRes.value.data.data?.recommendations || []);

      // Log dashboard visit as activity
      dashboardApi.logActivity('dashboard_visit').catch(() => {});
    } catch {
      setError('Failed to load dashboard. Please refresh.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const radarData = summary?.subjects?.map(s => ({
    subject: s.subject.length > 8 ? s.subject.slice(0, 8) + '…' : s.subject,
    accuracy: s.accuracy,
  })) || [];

  const trendData = scoreTrend.map((p, i) => ({
    name: `#${i + 1}`,
    score: parseFloat(p.percentage),
    title: p.paperTitle,
  }));

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading your dashboard…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
        <div className="text-center text-red-400">{error}</div>
      </div>
    );
  }

  const streak = summary?.streak || { current: 0, longest: 0, totalActiveDays: 0 };
  const papers = summary?.papers || { totalDownloaded: 0, totalPracticed: 0, averageScorePercent: 0, bestScorePercent: 0, examsThisWeek: 0 };
  const streakInfo = getStreakMsg(streak.current);

  return (
    <div className="min-h-screen bg-[#0f172a] text-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <motion.div initial="hidden" animate="show" variants={stagger}
          className="grid grid-cols-1 lg:grid-cols-4 gap-6">

          {/* ── LEFT SIDEBAR ─────────────────────────────────────── */}
          <div className="lg:col-span-1 flex flex-col gap-4">

            {/* Profile Card */}
            <motion.div variants={fadeUp}
              className="bg-gradient-to-b from-slate-800 to-slate-900 rounded-2xl p-5 border border-slate-700 text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mx-auto flex items-center justify-center text-2xl font-bold mb-3">
                {firstName[0]?.toUpperCase()}
              </div>
              <div className="font-bold text-lg">{summary?.student?.name || firstName}</div>
              <div className="text-slate-400 text-sm">{user?.email}</div>
              <div className="text-blue-400 text-xs mt-1 capitalize">{user?.role || 'Student'}</div>

              {/* Profile Completion */}
              <div className="mt-4">
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Profile complete</span>
                  <span>{summary?.student?.profileCompletion || 0}%</span>
                </div>
                <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${summary?.student?.profileCompletion || 0}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                  />
                </div>
                {(summary?.student?.profileCompletion || 0) < 100 && (
                  <Link to="/profile" className="text-xs text-blue-400 mt-2 block hover:text-blue-300 transition-colors">
                    Complete your profile →
                  </Link>
                )}
              </div>
            </motion.div>

            {/* Streak Card */}
            <motion.div variants={fadeUp}
              className="bg-gradient-to-br from-orange-500/10 to-red-500/10 border border-orange-500/20 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Flame className="w-5 h-5 text-orange-400" />
                <span className="font-semibold text-orange-300">Study Streak</span>
              </div>
              <div className="text-4xl font-black text-orange-400">{streak.current}</div>
              <div className="text-sm text-orange-300/70">day{streak.current !== 1 ? 's' : ''} in a row</div>
              <div className={`text-xs mt-2 ${streakInfo.color}`}>{streakInfo.msg}</div>
              <div className="flex gap-4 mt-3 text-xs text-slate-400">
                <div><span className="text-white font-semibold">{streak.longest}</span> longest</div>
                <div><span className="text-white font-semibold">{streak.totalActiveDays}</span> total</div>
              </div>
            </motion.div>

            {/* Upcoming Exams */}
            <motion.div variants={fadeUp}
              className="bg-slate-800/60 border border-slate-700 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Calendar className="w-4 h-4 text-blue-400" />
                <span className="font-semibold text-sm">Upcoming Exams</span>
              </div>
              <div className="flex flex-col gap-2">
                {(summary?.upcomingExams || []).map((exam, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="text-xs text-slate-300 truncate pr-2">{exam.name}</div>
                    <div className={`text-xs font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${
                      exam.daysLeft <= 30 ? 'bg-red-500/20 text-red-400' :
                      exam.daysLeft <= 90 ? 'bg-orange-500/20 text-orange-400' :
                      'bg-blue-500/20 text-blue-400'
                    }`}>
                      {exam.daysLeft}d
                    </div>
                  </div>
                ))}
                {(summary?.upcomingExams || []).length === 0 && (
                  <p className="text-xs text-slate-500">No upcoming exams</p>
                )}
              </div>
            </motion.div>

            {/* Quick Links */}
            <motion.div variants={fadeUp}
              className="bg-slate-800/60 border border-slate-700 rounded-2xl p-4">
              <div className="text-sm font-semibold mb-3 text-slate-300">Quick Links</div>
              {[
                { label: 'Practice Papers', icon: <BookOpen className="w-4 h-4" />, to: '/papers', color: 'text-blue-400' },
                { label: 'AI Career Guide', icon: <Brain className="w-4 h-4" />, to: '/ai-chat', color: 'text-purple-400' },
                { label: 'Study Planner', icon: <Calendar className="w-4 h-4" />, to: '/study-planner', color: 'text-green-400' },
                { label: 'Find Counselor', icon: <Users className="w-4 h-4" />, to: '/counselors', color: 'text-orange-400' },
              ].map(({ label, icon, to, color }) => (
                <Link key={to} to={to}
                  className="flex items-center gap-3 py-2 text-sm text-slate-300 hover:text-white transition-colors group">
                  <span className={color}>{icon}</span>
                  <span>{label}</span>
                  <ChevronRight className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              ))}
            </motion.div>
          </div>

          {/* ── RIGHT MAIN AREA ───────────────────────────────────── */}
          <div className="lg:col-span-3 flex flex-col gap-6">

            {/* Welcome Banner */}
            <motion.div variants={fadeUp}
              className="bg-gradient-to-r from-blue-600 to-purple-700 rounded-2xl p-6 relative overflow-hidden">
              <div className="absolute inset-0 opacity-10" style={{
                backgroundImage: 'radial-gradient(circle at 80% 50%, #fff 0%, transparent 60%)'
              }} />
              <div className="text-sm text-blue-200 mb-1">{greeting},</div>
              <h1 className="text-2xl font-bold">{firstName}! 👋</h1>
              <p className="text-blue-200 mt-1 text-sm">
                {papers.examsThisWeek > 0
                  ? `You've practiced ${papers.examsThisWeek} exam${papers.examsThisWeek > 1 ? 's' : ''} this week. Keep going!`
                  : "Ready to practice today? Pick a paper and get started!"}
              </p>
              <Link to="/papers"
                className="mt-4 inline-flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white text-sm px-4 py-2 rounded-xl transition-colors">
                <BookOpen className="w-4 h-4" /> Browse Papers
              </Link>
            </motion.div>

            {/* 4 Stat Cards */}
            <motion.div variants={stagger} className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <StatCard icon={<Download className="w-8 h-8" />} label="Papers Downloaded"
                value={papers.totalDownloaded} gradient="bg-gradient-to-br from-blue-600 to-blue-800" />
              <StatCard icon={<Target className="w-8 h-8" />} label="Exams Practiced"
                value={papers.totalPracticed} gradient="bg-gradient-to-br from-purple-600 to-purple-800" />
              <StatCard icon={<BarChart2 className="w-8 h-8" />} label="Avg. Score"
                value={`${papers.averageScorePercent}%`} sub="across all exams"
                gradient="bg-gradient-to-br from-emerald-600 to-teal-800" />
              <StatCard icon={<Flame className="w-8 h-8" />} label="Day Streak"
                value={streak.current} sub={`Best: ${streak.longest}`}
                gradient="bg-gradient-to-br from-orange-600 to-red-700" />
            </motion.div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Radar Chart */}
              <motion.div variants={fadeUp}
                className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Target className="w-4 h-4 text-purple-400" />
                  <span className="font-semibold text-sm">Subject Accuracy</span>
                </div>
                {radarData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="#334155" />
                      {/* eslint-disable-next-line @typescript-eslint/ban-ts-comment */}
                      {/* @ts-ignore recharts type issue with TS5 */}
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                      {/* @ts-ignore */}
                      <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} />
                      <Radar name="Accuracy" dataKey="accuracy" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
                    </RadarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-40 flex items-center justify-center text-slate-500 text-sm">
                    Attempt some exams to see subject performance
                  </div>
                )}
              </motion.div>

              {/* Score Trend Line Chart */}
              <motion.div variants={fadeUp}
                className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  <span className="font-semibold text-sm">Score Trend (last 10)</span>
                </div>
                {trendData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} />
                      <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} unit="%" />
                      <Tooltip
                        contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
                        labelStyle={{ color: '#94a3b8' }}
                        formatter={(v: any) => [`${v}%`, 'Score']}
                      />
                      <Line type="monotone" dataKey="score" stroke="#10b981" strokeWidth={2}
                        dot={{ fill: '#10b981', r: 4 }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-40 flex items-center justify-center text-slate-500 text-sm">
                    Complete exams to see your score trend
                  </div>
                )}
              </motion.div>
            </div>

            {/* Activity Heatmap */}
            <motion.div variants={fadeUp}
              className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-4 h-4 text-yellow-400" />
                <span className="font-semibold text-sm">Activity Heatmap</span>
                <span className="text-xs text-slate-500 ml-auto">Last 12 months</span>
              </div>
              {heatmap ? (
                <HeatmapGrid data={heatmap} />
              ) : (
                <div className="h-24 flex items-center justify-center text-slate-500 text-sm">
                  No activity data yet
                </div>
              )}
            </motion.div>

            {/* Recommended Papers */}
            {recommendations.length > 0 && (
              <motion.div variants={fadeUp}
                className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Lightbulb className="w-4 h-4 text-yellow-400" />
                  <span className="font-semibold text-sm">Recommended for You</span>
                  {summary?.weakestSubjects?.[0] && (
                    <span className="text-xs text-slate-500 ml-auto">
                      Based on: {summary.weakestSubjects.join(', ')}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {recommendations.map((p: any) => (
                    <Link key={p.id} to={`/papers`}
                      className="bg-slate-900/60 hover:bg-slate-900 border border-slate-700 hover:border-blue-500/50 rounded-xl p-4 transition-all group">
                      <div className="text-sm font-semibold group-hover:text-blue-400 transition-colors line-clamp-2">{p.title}</div>
                      <div className="flex gap-2 mt-2 text-xs text-slate-400">
                        {p.subjectName && <span>{p.subjectName}</span>}
                        <span>·</span>
                        <span>{p.year}</span>
                        {p.hasDigitalExam && (
                          <span className="ml-auto text-emerald-400 flex items-center gap-1">
                            <Target className="w-3 h-3" /> Practice
                          </span>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Recent Activity Feed */}
            <motion.div variants={fadeUp}
              className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-4 h-4 text-blue-400" />
                <span className="font-semibold text-sm">Recent Activity</span>
              </div>
              {(summary?.recentActivity || []).length > 0 ? (
                <div className="flex flex-col gap-3">
                  {summary!.recentActivity.map((a, i) => {
                    const icons: Record<string, React.ReactNode> = {
                      exam_attempt: <Target className="w-4 h-4 text-purple-400" />,
                      paper_download: <Download className="w-4 h-4 text-blue-400" />,
                      chatbot_session: <Brain className="w-4 h-4 text-green-400" />,
                      assessment: <Award className="w-4 h-4 text-yellow-400" />,
                      study_plan_task: <Calendar className="w-4 h-4 text-orange-400" />,
                      dashboard_visit: <Star className="w-4 h-4 text-slate-400" />,
                    };
                    const labels: Record<string, string> = {
                      exam_attempt: 'Attempted an exam',
                      paper_download: 'Downloaded a paper',
                      chatbot_session: 'Used AI Career Guide',
                      assessment: 'Completed assessment',
                      study_plan_task: 'Completed study task',
                      dashboard_visit: 'Visited dashboard',
                    };
                    return (
                      <div key={i} className="flex items-center gap-3 text-sm">
                        <div className="w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center flex-shrink-0">
                          {icons[a.type] || <Zap className="w-4 h-4 text-slate-400" />}
                        </div>
                        <div className="flex-1">
                          <div className="text-slate-200">{labels[a.type] || a.type.replace(/_/g, ' ')}</div>
                          <div className="text-xs text-slate-500">{a.date}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-slate-500 text-sm text-center py-6">
                  No activity yet. Start by practicing a paper!
                </div>
              )}
            </motion.div>

          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default DashboardPage;
