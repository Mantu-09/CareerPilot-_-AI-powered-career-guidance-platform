/* eslint-disable unicode-bom */
import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
  MessageSquare, Flame, Calendar, Trophy, Brain, ArrowLeft,
  Target, X, Clock, CheckCircle, AlertCircle, Heart, Sparkles,
  TrendingUp, Zap, RefreshCw, ChevronRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  fetchDashboardStats,
  deleteMemory,
  DashboardStats,
} from '../services/aiApi';

// â”€â”€â”€ Helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60_000);
  const h = Math.floor(diff / 3_600_000);
  const d = Math.floor(diff / 86_400_000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  if (h < 24) return `${h}h ago`;
  if (d === 1) return 'yesterday';
  if (d < 30) return `${d} days ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function streakLabel(n: number): { msg: string; color: string } {
  if (n >= 30) return { msg: 'Unstoppable! ðŸ†', color: 'text-yellow-400' };
  if (n >= 7) return { msg: 'One week streak! ðŸ”¥', color: 'text-orange-400' };
  if (n >= 3) return { msg: 'Great start! ðŸŒ±', color: 'text-green-400' };
  if (n >= 1) return { msg: 'Keep it up!', color: 'text-blue-400' };
  return { msg: 'Start today!', color: 'text-slate-400' };
}

const MEMORY_TYPE_CONFIG: Record<string, { color: string; bg: string; icon: React.ReactNode; label: string }> = {
  goal:       { color: 'bg-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20', icon: <Target className="w-3 h-3" />, label: 'Goal' },
  decision:   { color: 'bg-blue-500',    bg: 'bg-blue-50 dark:bg-blue-900/20',       icon: <CheckCircle className="w-3 h-3" />, label: 'Decision' },
  score:      { color: 'bg-amber-500',   bg: 'bg-amber-50 dark:bg-amber-900/20',     icon: <Trophy className="w-3 h-3" />, label: 'Score' },
  concern:    { color: 'bg-red-500',     bg: 'bg-red-50 dark:bg-red-900/20',         icon: <AlertCircle className="w-3 h-3" />, label: 'Concern' },
  preference: { color: 'bg-slate-400',   bg: 'bg-slate-50 dark:bg-slate-700/40',     icon: <Heart className="w-3 h-3" />, label: 'Preference' },
};

const TOPIC_COLORS: Record<string, string> = {
  goal: '#10b981', decision: '#3b82f6', score: '#f59e0b',
  concern: '#ef4444', preference: '#94a3b8',
};

const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };
const stagger = { show: { transition: { staggerChildren: 0.07 } } };

// â”€â”€â”€ Stat Card â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub?: string;
  gradient: string;
  accentColor: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, label, value, sub, gradient, accentColor }) => (
  <motion.div
    variants={fadeUp}
    className={`relative overflow-hidden rounded-2xl p-5 ${gradient} shadow-lg`}
  >
    <div className="absolute -right-3 -top-3 opacity-15 scale-150">{icon}</div>
    <div className={`w-10 h-10 rounded-xl ${accentColor} bg-white dark:bg-gray-800/20 flex items-center justify-center mb-3`}>
      {icon}
    </div>
    <div className="text-3xl font-black text-white tracking-tight">{value}</div>
    <div className="text-sm text-white/80 mt-1 font-medium">{label}</div>
    {sub && <div className="text-xs text-white/60 mt-0.5">{sub}</div>}
  </motion.div>
);

// â”€â”€â”€ Activity Heatmap â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const ActivityHeatmap: React.FC<{ grid: DashboardStats['activityGrid'] }> = ({ grid }) => {
  const maxCount = Math.max(...grid.map((d) => d.count), 1);
  const getLevel = (count: number) => {
    if (count === 0) return 0;
    const ratio = count / maxCount;
    if (ratio <= 0.25) return 1;
    if (ratio <= 0.5) return 2;
    if (ratio <= 0.75) return 3;
    return 4;
  };
  const colors = [
    'bg-slate-200 dark:bg-slate-700',
    'bg-emerald-200 dark:bg-emerald-800/60',
    'bg-emerald-300 dark:bg-emerald-700',
    'bg-emerald-400 dark:bg-emerald-600',
    'bg-emerald-500 dark:bg-emerald-500',
  ];

  const today = new Date();
  const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const startDay = new Date(today);
  startDay.setDate(today.getDate() - 29);
  const startDow = startDay.getDay();

  // Build weeks from grid
  const weeks: (typeof grid[0] | null)[][] = [];
  let currentWeek: (typeof grid[0] | null)[] = Array(startDow).fill(null);
  for (const day of grid) {
    currentWeek.push(day);
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }
  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) currentWeek.push(null);
    weeks.push(currentWeek);
  }

  const totalActiveDays = grid.filter((d) => d.count > 0).length;

  return (
    <div>
      {/* Day labels */}
      <div className="flex gap-[5px] mb-1 pl-0">
        {dayNames.map((d, i) => (
          <div key={i} className="w-[13px] text-[9px] text-gray-400 dark:text-gray-500 dark:text-gray-400 text-center">{d}</div>
        ))}
      </div>
      {/* Grid */}
      <div className="flex gap-[5px]">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-[5px]">
            {week.map((day, di) => (
              <div
                key={di}
                title={day ? `${day.date}: ${day.count} session${day.count !== 1 ? 's' : ''}` : ''}
                className={`w-[13px] h-[13px] rounded-[3px] transition-transform hover:scale-125 ${
                  day ? colors[getLevel(day.count)] : 'bg-transparent'
                }`}
              />
            ))}
          </div>
        ))}
      </div>
      {/* Legend */}
      <div className="flex items-center gap-1.5 mt-3">
        <span className="text-[10px] text-gray-400">Less</span>
        {colors.map((c, i) => (
          <div key={i} className={`w-3 h-3 rounded-[3px] ${c}`} />
        ))}
        <span className="text-[10px] text-gray-400">More</span>
        <span className="text-[10px] text-gray-500 dark:text-gray-400 ml-auto">{totalActiveDays} / 30 days active</span>
      </div>
    </div>
  );
};

// â”€â”€â”€ Memory Timeline Item â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const MemoryItem: React.FC<{
  memory: DashboardStats['memories'][0];
  onDelete: (id: string) => void;
  isDeleting: boolean;
}> = ({ memory, onDelete, isDeleting }) => {
  const cfg = MEMORY_TYPE_CONFIG[memory.memory_type] ?? MEMORY_TYPE_CONFIG.preference;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 10, height: 0 }}
      className="flex items-start gap-3 group"
    >
      {/* Timeline dot */}
      <div className="flex flex-col items-center flex-shrink-0 pt-1">
        <div className={`w-3 h-3 rounded-full ${cfg.color} shadow-sm ring-2 ring-white dark:ring-gray-900`} />
        <div className="w-px flex-1 bg-gray-200 dark:bg-gray-700 mt-1 min-h-[24px]" />
      </div>

      {/* Content */}
      <div className={`flex-1 rounded-xl p-3 mb-3 ${cfg.bg} border dark:border-gray-700 border-gray-100 dark:border-gray-700/50`}>
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-full mb-1.5 ${cfg.bg} ${
              cfg.color.replace('bg-', 'text-')
            }`}>
              {cfg.icon}{cfg.label}
            </span>
            <p className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed">{memory.memory_text}</p>
          </div>
          <button
            id={`delete-memory-${memory.id}`}
            onClick={() => onDelete(memory.id)}
            disabled={isDeleting}
            className="flex-shrink-0 p-2 rounded-lg md:opacity-0 md:group-hover:opacity-100 hover:bg-red-100 dark:hover:bg-red-900/40 dark:bg-red-900/40 dark:hover:bg-red-900/30 transition-all text-gray-400 hover:text-red-500 touch-manipulation h-11 w-11 flex items-center justify-center"
            title="Delete memory"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[10px] text-gray-400 dark:text-gray-500 dark:text-gray-400 mt-1.5">{timeAgo(memory.created_at)}</p>
      </div>
    </motion.div>
  );
};

// â”€â”€â”€ Main Dashboard â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [memories, setMemories] = useState<DashboardStats['memories']>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = user?.firstName || 'there';

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const data = await fetchDashboardStats();
    if (data) {
      setStats(data);
      setMemories(data.memories);
    } else {
      setError('Could not load dashboard. Please try again.');
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDeleteMemory = async (id: string) => {
    setDeletingIds((s) => new Set(s).add(id));
    const ok = await deleteMemory(id);
    if (ok) {
      setMemories((prev) => prev.filter((m) => m.id !== id));
    }
    setDeletingIds((s) => {
      const next = new Set(s);
      next.delete(id);
      return next;
    });
  };

  // Interview sessions formatted for LineChart (index-based x-axis)
  const interviewChartData = (stats?.interviewSessions ?? [])
    .slice()
    .reverse()
    .map((s, i) => ({
      name: `#${i + 1}`,
      date: shortDate(s.created_at),
      messages: s.total_messages,
      title: s.title || `Interview ${i + 1}`,
    }));

  const streakInfo = streakLabel(stats?.currentStreak ?? 0);

  // â”€â”€ Loading â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-500 border-t dark:border-gray-700-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">Loading your dashboardâ€¦</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <button
            onClick={load}
            className="flex items-center gap-2 mx-auto px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors touch-manipulation h-11"
          >
            <RefreshCw className="w-4 h-4" /> Retry
          </button>
        </div>
      </div>
    );
  }

  // â”€â”€ Render â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* â”€â”€ Header â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              id="dashboard-back-btn"
              onClick={() => navigate('/ai-chat')}
              className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-300 dark:text-primary-400 dark:hover:text-primary-400 transition-colors p-2 -ml-2 rounded-lg h-11 touch-manipulation"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Chat
            </button>
            <div className="w-px h-5 bg-gray-200 dark:bg-gray-700" />
            <div className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-primary-500" />
              <h1 className="font-bold text-gray-800 dark:text-white">My Progress</h1>
            </div>
          </div>
          <button
            onClick={load}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-400"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <motion.div initial="hidden" animate="show" variants={stagger} className="space-y-8">

          {/* â”€â”€ Welcome Banner â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
          <motion.div
            variants={fadeUp}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary-600 via-blue-600 to-purple-700 p-8 text-white"
          >
            <div className="absolute inset-0 opacity-10"
              style={{ backgroundImage: 'radial-gradient(circle at 70% 50%, #fff 0%, transparent 55%)' }} />
            <div className="relative z-10">
              <p className="text-primary-200 text-sm mb-1">{greeting},</p>
              <h2 className="text-3xl font-black">{firstName}! ðŸ‘‹</h2>
              <p className="text-primary-200 mt-2 max-w-md">
                {(stats?.currentStreak ?? 0) > 0
                  ? `You're on a ${stats!.currentStreak}-day streak! Keep the momentum going.`
                  : `You've had ${stats?.totalSessions ?? 0} chat sessions so far. Ready to continue?`}
              </p>
              <Link
                to="/ai-chat"
                id="dashboard-go-chat-btn"
                className="mt-5 inline-flex items-center gap-2 bg-white dark:bg-gray-800/20 hover:bg-white dark:bg-gray-800/30 px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors backdrop-blur-sm touch-manipulation"
              >
                <MessageSquare className="w-4 h-4" /> Open AI Chat
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>

          {/* â”€â”€ SECTION 1: Stat Cards â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
          <motion.div variants={stagger} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={<MessageSquare className="w-5 h-5 text-white" />}
              label="Total Sessions"
              value={stats?.totalSessions ?? 0}
              sub={`${stats?.totalMessages ?? 0} messages total`}
              gradient="bg-gradient-to-br from-blue-500 to-blue-700"
              accentColor="bg-blue-400/30"
            />
            <StatCard
              icon={<Calendar className="w-5 h-5 text-white" />}
              label="Days Active"
              value={stats?.activeDays ?? 0}
              sub="in the last 30 days"
              gradient="bg-gradient-to-br from-emerald-500 to-teal-700"
              accentColor="bg-emerald-400/30"
            />
            <StatCard
              icon={<Flame className="w-5 h-5 text-white" />}
              label="Current Streak ðŸ”¥"
              value={stats?.currentStreak ?? 0}
              sub={streakInfo.msg}
              gradient="bg-gradient-to-br from-orange-500 to-red-600"
              accentColor="bg-orange-400/30"
            />
            <StatCard
              icon={<Trophy className="w-5 h-5 text-white" />}
              label="Interviews Done"
              value={stats?.interviewSessions?.length ?? 0}
              sub="mock interview sessions"
              gradient="bg-gradient-to-br from-purple-500 to-purple-800"
              accentColor="bg-purple-400/30"
            />
          </motion.div>

          {/* â”€â”€ SECTION 2: Charts Row â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Interview sessions chart */}
            <motion.div
              variants={fadeUp}
              className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-6 shadow-sm"
            >
              <div className="flex items-center gap-2 mb-5">
                <TrendingUp className="w-5 h-5 text-purple-500" />
                <div>
                  <h3 className="font-bold text-gray-800 dark:text-white text-sm">Mock Interview History</h3>
                  <p className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400">Messages per session</p>
                </div>
              </div>

              {interviewChartData.length > 0 ? (
                <div className="w-full min-h-[200px]"><ResponsiveContainer width="100%" height={200}>
                  <LineChart data={interviewChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-gray-700" />
                    <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--tooltip-bg, #fff)',
                        border: '1px solid #e2e8f0',
                        borderRadius: 10,
                        fontSize: 12,
                      }}
                      formatter={(v: any) => [`${v} messages`, 'Length']}
                      labelFormatter={(label, payload) => payload?.[0]?.payload?.title || label}
                    />
                    <Line
                      type="monotone"
                      dataKey="messages"
                      stroke="#8b5cf6"
                      strokeWidth={2.5}
                      dot={{ fill: '#8b5cf6', r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer></div>
              ) : (
                <div className="h-48 flex flex-col items-center justify-center text-center text-gray-400 dark:text-gray-500 dark:text-gray-400">
                  <Trophy className="w-10 h-10 mb-3 opacity-30" />
                  <p className="text-sm font-medium">No interviews yet</p>
                  <p className="text-xs mt-1">Complete a mock interview to see your history here</p>
                  <Link
                    to="/ai-chat"
                    className="mt-3 text-xs text-primary-600 dark:text-primary-400 hover:underline font-medium"
                  >
                    Start a mock interview â†’
                  </Link>
                </div>
              )}
            </motion.div>

            {/* 30-day activity heatmap */}
            <motion.div
              variants={fadeUp}
              className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-6 shadow-sm"
            >
              <div className="flex items-center gap-2 mb-5">
                <Zap className="w-5 h-5 text-yellow-500" />
                <div>
                  <h3 className="font-bold text-gray-800 dark:text-white text-sm">Activity â€” Last 30 Days</h3>
                  <p className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400">Chat sessions per day</p>
                </div>
              </div>
              {stats?.activityGrid && stats.activityGrid.length > 0 ? (
                <ActivityHeatmap grid={stats.activityGrid} />
              ) : (
                <div className="h-48 flex items-center justify-center text-gray-400 dark:text-gray-500 dark:text-gray-400 text-sm">
                  No activity data yet
                </div>
              )}

              {/* Topics distribution */}
              {(stats?.topicsDiscussed ?? []).length > 0 && (
                <div className="mt-5 pt-4 border-t dark:border-gray-700">
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-3 uppercase tracking-wider">Memory Topics</p>
                  <div className="space-y-2">
                    {stats!.topicsDiscussed.map((t) => {
                      const total = stats!.topicsDiscussed.reduce((a, b) => a + b.count, 0);
                      const pct = total > 0 ? Math.round((t.count / total) * 100) : 0;
                      const cfg = MEMORY_TYPE_CONFIG[t.type] ?? MEMORY_TYPE_CONFIG.preference;
                      return (
                        <div key={t.type} className="flex items-center gap-2">
                          <span className={`text-xs text-gray-600 dark:text-gray-400 w-20 capitalize flex items-center gap-1`}>
                            <span className={`w-2 h-2 rounded-full ${cfg.color}`} />
                            {cfg.label}
                          </span>
                          <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ duration: 0.7, ease: 'easeOut' }}
                              className="h-full rounded-full"
                              style={{ backgroundColor: TOPIC_COLORS[t.type] ?? '#94a3b8' }}
                            />
                          </div>
                          <span className="text-xs text-gray-400 w-8 text-right">{t.count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          </div>

          {/* â”€â”€ Recent Chat Sessions â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
          {(stats?.recentSessions ?? []).length > 0 && (
            <motion.div
              variants={fadeUp}
              className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-6 shadow-sm"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-500" />
                  <h3 className="font-bold text-gray-800 dark:text-white text-sm">Recent Conversations</h3>
                </div>
                <Link
                  to="/ai-chat"
                  className="text-xs text-primary-600 dark:text-primary-400 hover:underline font-medium"
                >
                  Open chat â†’
                </Link>
              </div>
              <div className="space-y-2">
                {stats!.recentSessions.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-xl bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0">
                      <MessageSquare className="w-4 h-4 text-primary-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                        {s.title || 'Untitled session'}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400">
                        {s.total_messages} messages Â· {timeAgo(s.created_at)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* â”€â”€ SECTION 3: Memory Timeline â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
          <motion.div
            variants={fadeUp}
            className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-6 shadow-sm"
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary-500" />
                <div>
                  <h3 className="font-bold text-gray-800 dark:text-white text-sm">What CareerPilot Knows About You</h3>
                  <p className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400 mt-0.5">
                    These insights personalise your guidance. Delete anything you no longer want remembered.
                  </p>
                </div>
              </div>
              <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 px-2 py-1 rounded-full font-medium">
                {memories.length} memories
              </span>
            </div>

            <div className="mt-5">
              <AnimatePresence>
                {memories.length > 0 ? (
                  memories.map((m) => (
                    <MemoryItem
                      key={m.id}
                      memory={m}
                      onDelete={handleDeleteMemory}
                      isDeleting={deletingIds.has(m.id)}
                    />
                  ))
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="py-12 text-center"
                  >
                    <Brain className="w-10 h-10 text-gray-300 dark:text-gray-600 dark:text-gray-400 mx-auto mb-3" />
                    <p className="text-sm text-gray-500 dark:text-gray-400">No memories saved yet</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400 mt-1 max-w-xs mx-auto">
                      As you chat, CareerPilot automatically learns your goals, preferences, and scores to give personalised guidance.
                    </p>
                    <Link
                      to="/ai-chat"
                      className="mt-3 inline-flex items-center gap-1.5 text-xs text-primary-600 dark:text-primary-400 hover:underline font-medium"
                    >
                      Start chatting to build your profile â†’
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

        </motion.div>
      </div>
    </div>
  );
};

export default DashboardPage;

