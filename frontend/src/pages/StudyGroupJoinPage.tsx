import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Clock, Globe, Trophy } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { STUDY_GROUPS_API_URL } from '../config/studyGroupsApiUrl';

const api = axios.create({ baseURL: STUDY_GROUPS_API_URL });
api.interceptors.request.use(c => {
  const t = localStorage.getItem('token');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});

const StudyGroupJoinPage: React.FC = () => {
  const { inviteCode } = useParams<{ inviteCode: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();
  const [group, setGroup] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!inviteCode) return;
    api.get(`/api/groups/invite/${inviteCode.toUpperCase()}`)
      .then(res => setGroup(res.data.data))
      .catch(() => setError('Invalid invite code. Please check and try again.'))
      .finally(() => setLoading(false));
  }, [inviteCode]);

  const handleJoin = async () => {
    if (!isAuthenticated) {
      // Store code for redirect back after login
      sessionStorage.setItem('pendingGroupJoin', inviteCode || '');
      navigate(`/login?redirect=/join/${inviteCode}`);
      return;
    }

    try {
      setJoining(true);
      const res = await api.post('/api/groups/join', { inviteCode: inviteCode?.toUpperCase() });
      const groupId = res.data.data.group.id;
      navigate(`/papers/group/${groupId}`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to join group');
    } finally {
      setJoining(false);
    }
  };

  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center pb-24 md:pb-0">
        <div className="w-10 h-10 border-4 border-blue-500 border-t dark:border-gray-700-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !group) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4 pb-24 md:pb-0">
        <div className="text-center">
          <div className="text-6xl mb-4">😕</div>
          <h2 className="text-xl font-bold text-white mb-2">Group Not Found</h2>
          <p className="text-slate-400 mb-6">{error || 'This invite code is invalid or expired.'}</p>
          <Link to="/papers" className="text-blue-400 hover:text-blue-300 transition-colors">
            ← Browse Papers
          </Link>
        </div>
      </div>
    );
  }

  const statusColors: Record<string, string> = {
    waiting: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
    active: 'text-green-400 bg-green-400/10 border-green-400/30',
    completed: 'text-slate-400 bg-slate-400/10 border-slate-400/30',
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4 pb-24 md:pb-0">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-blue-500/10 border dark:border-gray-700 border-blue-500/30 text-blue-400 text-sm px-4 py-2 rounded-full mb-4">
            <Trophy className="w-4 h-4" /> You're invited to a challenge!
          </div>
        </div>

        {/* Group Card */}
        <div className="bg-slate-800 border dark:border-gray-700 border-slate-700 rounded-2xl p-6 shadow-2xl">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-xl font-bold text-white">{group.name}</h1>
              <div className="text-slate-400 text-sm mt-1">Invite code: <span className="font-mono text-white">{group.inviteCode}</span></div>
            </div>
            <span className={`text-xs px-3 py-1 rounded-full border dark:border-gray-700 ${statusColors[group.status] || statusColors.waiting}`}>
              {group.status === 'waiting' ? 'Waiting to start' : group.status}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="bg-slate-900/60 rounded-xl p-3 text-center">
              <Users className="w-4 h-4 text-blue-400 mx-auto mb-1" />
              <div className="text-lg font-bold text-white">{group.memberCount}</div>
              <div className="text-xs text-slate-400">/{group.maxMembers} members</div>
            </div>
            <div className="bg-slate-900/60 rounded-xl p-3 text-center">
              <Clock className="w-4 h-4 text-purple-400 mx-auto mb-1" />
              <div className="text-lg font-bold text-white">{group.durationMinutes}</div>
              <div className="text-xs text-slate-400">minutes</div>
            </div>
            <div className="bg-slate-900/60 rounded-xl p-3 text-center">
              <Globe className="w-4 h-4 text-green-400 mx-auto mb-1" />
              <div className="text-lg font-bold text-white uppercase">{group.language}</div>
              <div className="text-xs text-slate-400">language</div>
            </div>
          </div>

          {group.status === 'completed' ? (
            <div className="text-center text-slate-400 py-4">
              This challenge has already ended.
            </div>
          ) : (
            <button onClick={handleJoin} disabled={joining}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 text-white py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2">
              {joining
                ? <div className="w-5 h-5 border-2 border-white border-t dark:border-gray-700-transparent rounded-full animate-spin" />
                : isAuthenticated
                  ? <><Trophy className="w-4 h-4" /> Join Challenge</>
                  : <><Trophy className="w-4 h-4" /> Login to Join</>
              }
            </button>
          )}

          {error && <p className="text-red-400 text-sm text-center mt-3">{error}</p>}
        </div>

        <p className="text-center text-slate-500 text-xs mt-4">
          Powered by <Link to="/" className="text-blue-400 hover:text-blue-300">CareerPilot</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default StudyGroupJoinPage;
