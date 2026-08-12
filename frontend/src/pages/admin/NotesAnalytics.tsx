import React, { useEffect, useState } from 'react';
import {
  BarChart3, TrendingUp, Eye, Download, IndianRupee,
  FileText, RefreshCw, Loader2, BookOpen
} from 'lucide-react';
import { notesAdminApi, AdminAnalytics } from '../../services/notesApi';

// ─── Summary Card ─────────────────────────────────────────────────────────────
const StatCard: React.FC<{
  icon: React.ReactNode; label: string; value: string | number;
  sub?: string; color: string;
}> = ({ icon, label, value, sub, color }) => (
  <div className="bg-white dark:bg-gray-800 rounded-2xl shadow border border-gray-100 dark:border-gray-700 p-6 flex items-start gap-4">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
      {icon}
    </div>
    <div className="min-w-0">
      <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-bold text-gray-800 dark:text-white mt-0.5">{value}</p>
      {sub && <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{sub}</p>}
    </div>
  </div>
);

// ─── Simple inline bar ────────────────────────────────────────────────────────
const MiniBar: React.FC<{ value: number; max: number }> = ({ value, max }) => (
  <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden w-20">
    <div
      className="h-full bg-teal-500 rounded-full"
      style={{ width: max > 0 ? `${Math.round((value / max) * 100)}%` : '0%' }}
    />
  </div>
);

// ─── Page ─────────────────────────────────────────────────────────────────────
const NotesAnalytics: React.FC = () => {
  const [data, setData]       = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  const fetchData = () => {
    setLoading(true); setError('');
    notesAdminApi.getAnalytics()
      .then(setData)
      .catch(() => setError('Failed to load analytics'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const fmt = (n: number) => n.toLocaleString('en-IN');
  const fmtRs = (paise: number) => `₹${(paise / 100).toLocaleString('en-IN')}`;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <Loader2 className="w-10 h-10 text-teal-400 animate-spin"/>
        <p className="text-gray-400 text-sm">Loading analytics…</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="text-center py-20">
        <p className="text-red-500 mb-4">{error}</p>
        <button onClick={fetchData} className="px-5 py-2.5 bg-teal-600 text-white rounded-xl font-semibold hover:bg-teal-700 transition-colors">Retry</button>
      </div>
    );
  }

  const { summary, byStream, topNotes } = data;
  const maxStreamViews = Math.max(...byStream.map(s => s.totalViews), 1);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-teal-600"/> Notes Analytics
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Live stats — published notes only
          </p>
        </div>
        <button onClick={fetchData} className="p-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-500 hover:text-teal-600 transition-colors">
          <RefreshCw className="w-5 h-5"/>
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<FileText className="w-6 h-6 text-white"/>}
          label="Total Notes" value={fmt(summary.totalNotes)}
          color="bg-gradient-to-br from-teal-500 to-emerald-600"
        />
        <StatCard
          icon={<Eye className="w-6 h-6 text-white"/>}
          label="Total Views" value={fmt(summary.totalViews)}
          color="bg-gradient-to-br from-blue-500 to-indigo-600"
        />
        <StatCard
          icon={<Download className="w-6 h-6 text-white"/>}
          label="Downloads" value={fmt(summary.totalDownloads)}
          sub={`Price: ${fmtRs(summary.priceInPaise)}`}
          color="bg-gradient-to-br from-violet-500 to-purple-600"
        />
        <StatCard
          icon={<IndianRupee className="w-6 h-6 text-white"/>}
          label="Revenue" value={fmtRs(summary.revenueInPaise)}
          sub={`${fmt(summary.totalDownloads)} × ${fmtRs(summary.priceInPaise)}`}
          color="bg-gradient-to-br from-amber-500 to-orange-600"
        />
      </div>

      {/* Per-stream breakdown */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow border border-gray-100 dark:border-gray-700">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-teal-600"/>
          <h2 className="font-semibold text-gray-800 dark:text-white">By Stream</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700/50">
              <tr>
                {['Stream','Notes','Views','Downloads','Revenue'].map(h => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
              {byStream.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-400">No data yet</td></tr>
              ) : byStream.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-800 dark:text-white">{s.name}</td>
                  <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{fmt(s.noteCount)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <span className="text-gray-600 dark:text-gray-400 text-sm">{fmt(s.totalViews)}</span>
                      <MiniBar value={s.totalViews} max={maxStreamViews}/>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{fmt(s.totalDownloads)}</td>
                  <td className="px-6 py-4 font-semibold text-gray-700 dark:text-gray-300">
                    {fmtRs(s.totalDownloads * summary.priceInPaise)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top notes table */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow border border-gray-100 dark:border-gray-700">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-teal-600"/>
          <h2 className="font-semibold text-gray-800 dark:text-white">Top 20 Notes by Views</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700/50">
              <tr>
                {['#','Title','Stream › Subject','Views','Downloads'].map(h => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
              {topNotes.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-400">No published notes yet</td></tr>
              ) : topNotes.map((n, i) => (
                <tr key={n.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
                  <td className="px-6 py-4 text-sm font-bold text-gray-400 w-10">
                    {i < 3
                      ? <span className="text-lg">{['🥇','🥈','🥉'][i]}</span>
                      : <span>{i + 1}</span>}
                  </td>
                  <td className="px-6 py-4 font-medium text-gray-800 dark:text-white text-sm max-w-[240px]">
                    <span className="line-clamp-2">{n.title}</span>
                  </td>
                  <td className="px-6 py-4 text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                    {n.streamName} › {n.subjectName}
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-blue-600 dark:text-blue-400">
                    {fmt(n.viewCount)}
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-violet-600 dark:text-violet-400">
                    {fmt(n.downloadCount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default NotesAnalytics;
