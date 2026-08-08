import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Trophy, Users, Send, Crown, Medal, Star,
  Share2, RefreshCw
} from 'lucide-react';
import html2canvas from 'html2canvas';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../hooks/useSocket';
import { STUDY_GROUPS_API_URL } from '../config/studyGroupsApiUrl';

const api = axios.create({ baseURL: STUDY_GROUPS_API_URL });
api.interceptors.request.use(c => {
  const t = localStorage.getItem('token');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});

interface LeaderboardEntry {
  userId: string; name: string; score: number | null;
  rank: number | null; status: string; joinedAt: string;
}

const RankIcon: React.FC<{ rank: number | null }> = ({ rank }) => {
  if (rank === 1) return <Crown className="w-5 h-5 text-yellow-400" />;
  if (rank === 2) return <Medal className="w-5 h-5 text-slate-300" />;
  if (rank === 3) return <Medal className="w-5 h-5 text-orange-400" />;
  return <Star className="w-4 h-4 text-slate-500" />;
};

const StudyGroupLobbyPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = (user as any)?.id || '';
  const userName = user?.firstName || user?.email?.split('@')[0] || 'Student';

  const [group, setGroup] = useState<any>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [chatMessages, setChatMessages] = useState<{ name: string; message: string; ts: string }[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [examStarted, setExamStarted] = useState(false);
  const leaderboardRef = useRef<HTMLDivElement>(null);

  const fetchGroup = useCallback(async () => {
    if (!id) return;
    try {
      const [groupRes, lbRes] = await Promise.all([
        api.get(`/api/groups/${id}`),
        api.get(`/api/groups/${id}/leaderboard`),
      ]);
      setGroup(groupRes.data.data);
      setLeaderboard(lbRes.data.data?.leaderboard || []);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => { fetchGroup(); }, [fetchGroup]);

  const { sendChatMessage } = useSocket({
    groupId: id,
    enabled: true,  // Only connect on the actual lobby page
    onMemberJoined: (d) => {
      setLeaderboard(prev => {
        if (prev.find(m => m.userId === d.userId)) return prev;
        return [...prev, { userId: d.userId, name: d.name, score: null, rank: null, status: 'joined', joinedAt: new Date().toISOString() }];
      });
    },
    onExamStarted: (d) => {
      setExamStarted(true);
      setGroup((g: any) => g ? { ...g, status: 'active', paperId: d.paperId, language: d.language } : g);
    },
    onMemberSubmitted: (d) => {
      setLeaderboard(prev => prev.map(m =>
        m.userId === d.userId ? { ...m, score: d.score, rank: d.rank, status: 'submitted' } : m
      ));
    },
    onLeaderboardUpdate: (data: LeaderboardEntry[]) => {
      setLeaderboard(data);
    },
    onChatMessage: (d) => {
      setChatMessages(prev => [...prev, { name: d.userName, message: d.message, ts: d.timestamp }]);
    },
  });

  const handleStart = async () => {
    try {
      setStarting(true);
      await api.post(`/api/groups/${id}/start`);
      setGroup((g: any) => g ? { ...g, status: 'active' } : g);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to start');
    } finally {
      setStarting(false);
    }
  };

  const handleSendChat = () => {
    if (!chatInput.trim() || !id) return;
    sendChatMessage(id, chatInput.trim(), userName);
    setChatMessages(prev => [...prev, { name: 'You', message: chatInput.trim(), ts: new Date().toISOString() }]);
    setChatInput('');
  };

  const shareLeaderboard = async () => {
    if (!leaderboardRef.current) return;
    try {
      const canvas = await html2canvas(leaderboardRef.current, { backgroundColor: '#0f172a' });
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = 'leaderboard.png';
      a.click();
    } catch { alert('Could not capture screenshot.'); }
  };

  const handleRematch = async () => {
    if (!group) return;
    navigate(`/papers/group/create?paperId=${group.paperId || ''}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center pb-24 md:pb-0">
        <div className="w-10 h-10 border-4 border-blue-500 border-t dark:border-gray-700-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const isCreator = group?.createdBy === userId;
  const isCompleted = group?.status === 'completed';
  const isActive = group?.status === 'active';
  const isWaiting = group?.status === 'waiting';
  const submittedCount = leaderboard.filter(m => m.status === 'submitted').length;

  return (
    <div className="min-h-screen bg-[#0f172a] text-white pb-24 md:pb-0">
      <div className="max-w-5xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">{group?.name || 'Study Group'}</h1>
            <div className="flex items-center gap-3 mt-1 text-sm text-slate-400">
              <span className="font-mono bg-slate-800 px-2 py-0.5 rounded">{group?.inviteCode}</span>
              <span>·</span>
              <span><Users className="w-3 h-3 inline mr-1" />{leaderboard.length} members</span>
              <span>·</span>
              <span className={`${isCompleted ? 'text-slate-400' : isActive ? 'text-green-400' : 'text-yellow-400'}`}>
                {isCompleted ? '✅ Completed' : isActive ? '🔴 Live' : '⏳ Waiting'}
              </span>
            </div>
          </div>
          <Link to="/papers" className="text-slate-400 hover:text-white transition-colors text-sm">
            ← Papers
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── Leaderboard ── */}
          <div className="lg:col-span-2">
            <div ref={leaderboardRef} className="bg-slate-800 border dark:border-gray-700 border-slate-700 rounded-2xl overflow-hidden">
              <div className="p-4 border-b dark:border-gray-700 border-slate-700 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-400" />
                  <span className="font-semibold">Leaderboard</span>
                </div>
                {isCompleted && (
                  <div className="flex gap-2">
                    <button onClick={shareLeaderboard}
                      className="flex items-center gap-1 text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded-lg transition-colors">
                      <Share2 className="w-3 h-3" /> Save Image
                    </button>
                    <button onClick={handleRematch}
                      className="flex items-center gap-1 text-xs bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded-lg transition-colors">
                      <RefreshCw className="w-3 h-3" /> Rematch
                    </button>
                  </div>
                )}
              </div>

              {/* Progress bar */}
              {(isActive || isCompleted) && (
                <div className="px-4 py-2 bg-slate-900/40 border-b dark:border-gray-700 border-slate-700/50">
                  <div className="flex justify-between text-xs text-slate-400 mb-1">
                    <span>Submitted</span>
                    <span>{submittedCount}/{leaderboard.length}</span>
                  </div>
                  <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500"
                      style={{ width: `${leaderboard.length ? (submittedCount / leaderboard.length) * 100 : 0}%` }} />
                  </div>
                </div>
              )}

              <div className="divide-y divide-slate-700/50">
                {leaderboard.length === 0 ? (
                  <div className="p-8 text-center text-slate-500">
                    No members yet. Share the invite code!
                  </div>
                ) : (
                  leaderboard.map((m, i) => (
                    <motion.div key={m.userId} layout
                      initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className={`flex items-center gap-4 px-4 py-3 ${
                        m.userId === userId ? 'bg-blue-500/5' : ''
                      } ${m.rank === 1 && isCompleted ? 'bg-yellow-500/5' : ''}`}>

                      <div className="w-8 text-center">
                        {m.status === 'submitted' ? <RankIcon rank={m.rank} /> : (
                          <span className="text-slate-500 text-sm">{i + 1}</span>
                        )}
                      </div>

                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                        {(m.name || 'S')[0].toUpperCase()}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm truncate">
                          {m.name || 'Student'}
                          {m.userId === userId && <span className="text-blue-400 text-xs ml-2">(You)</span>}
                        </div>
                        <div className="text-xs text-slate-500">
                          {m.status === 'submitted' ? 'Submitted' : m.status === 'started' ? 'In progress…' : 'Waiting'}
                        </div>
                      </div>

                      <div className="text-right">
                        {m.score !== null ? (
                          <>
                            <div className="font-bold text-lg">{m.score}%</div>
                            {m.rank === 1 && isCompleted && <div className="text-xs text-yellow-400">🏆 Winner!</div>}
                          </>
                        ) : (
                          <div className="text-slate-500 text-sm">—</div>
                        )}
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>

            {/* Controls */}
            <div className="mt-4 flex gap-3">
              {isWaiting && isCreator && (
                <button onClick={handleStart} disabled={starting}
                  className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 text-white py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2">
                  {starting ? <div className="w-5 h-5 border-2 border-white border-t dark:border-gray-700-transparent rounded-full animate-spin" /> : '🚀 Start Exam'}
                </button>
              )}
              {isWaiting && !isCreator && (
                <div className="flex-1 bg-slate-800 border dark:border-gray-700 border-slate-700 text-slate-400 py-3 rounded-xl text-center text-sm">
                  ⏳ Waiting for host to start…
                </div>
              )}
              {(isActive || examStarted) && (
                <Link to={`/papers/${group?.paperId}`}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 text-center">
                  📝 Go to Exam
                </Link>
              )}
              {isCompleted && (
                <div className="flex-1 flex gap-3">
                  <button onClick={handleRematch}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2">
                    <RefreshCw className="w-4 h-4" /> Rematch
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* ── Chat Sidebar ── */}
          <div className="bg-slate-800 border dark:border-gray-700 border-slate-700 rounded-2xl flex flex-col h-[500px]">
            <div className="p-4 border-b dark:border-gray-700 border-slate-700 flex items-center gap-2">
              <Send className="w-4 h-4 text-blue-400" />
              <span className="font-semibold text-sm">Group Chat</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2">
              {chatMessages.length === 0 && (
                <div className="text-center text-slate-500 text-xs mt-4">Say hi to your friends! 👋</div>
              )}
              {chatMessages.map((m, i) => (
                <div key={i} className={`text-sm ${m.name === 'You' ? 'text-right' : ''}`}>
                  {m.name !== 'You' && <div className="text-xs text-slate-400 mb-0.5">{m.name}</div>}
                  <span className={`inline-block px-3 py-1.5 rounded-xl text-sm ${
                    m.name === 'You'
                      ? 'bg-blue-600 text-white rounded-br-none'
                      : 'bg-slate-700 text-slate-200 rounded-bl-none'
                  }`}>{m.message}</span>
                </div>
              ))}
            </div>

            <div className="p-3 border-t dark:border-gray-700 border-slate-700 flex gap-2">
              <input
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSendChat()}
                placeholder="Type a message…"
                className="flex-1 bg-slate-900 border dark:border-gray-700 border-slate-600 text-white text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500"
              />
              <button onClick={handleSendChat}
                className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-xl transition-colors">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default StudyGroupLobbyPage;
