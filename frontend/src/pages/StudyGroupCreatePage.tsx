import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Copy, Share2, Trophy, Clock, Check } from 'lucide-react';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../hooks/useSocket';
import { STUDY_GROUPS_API_URL } from '../config/studyGroupsApiUrl';

const api = axios.create({ baseURL: STUDY_GROUPS_API_URL });
api.interceptors.request.use(c => {
  const t = localStorage.getItem('token');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});

const StudyGroupCreatePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const preFilled = params.get('paperId') || '';

  const [paperId, setPaperId] = useState(preFilled);
  const [groupName, setGroupName] = useState('');
  const [language, setLanguage] = useState<'en' | 'hi'>('en');
  const [duration, setDuration] = useState(60);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // After creation
  const [created, setCreated] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [members, setMembers] = useState<string[]>([]);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { sendChatMessage: _sendChatMessage } = useSocket({
    groupId: created?.group?.id,
    enabled: !!created?.group?.id,  // Only connect after group is created
    onMemberJoined: (data) => {
      setMembers(prev => [...prev, data.name]);
    },
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paperId.trim()) { setError('Paper ID is required'); return; }
    try {
      setLoading(true);
      setError('');
      const res = await api.post('/api/groups/create', {
        paperId: paperId.trim(),
        name: groupName || undefined,
        language,
        durationMinutes: duration,
      });
      setCreated(res.data.data);
      setMembers([user?.firstName || user?.email?.split('@')[0] || 'You']);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create group');
    } finally {
      setLoading(false);
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(created.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareWhatsApp = () => {
    const msg = encodeURIComponent(created.shareMessage);
    window.open(`https://wa.me/?text=${msg}`, '_blank');
  };

  if (created) {
    const joinUrl = created.joinUrl;
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4 pb-24 md:pb-0">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="bg-slate-800 border dark:border-gray-700 border-slate-700 rounded-2xl p-8 max-w-md w-full text-center shadow-2xl">

          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trophy className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-1">Challenge Created! 🎉</h2>
          <p className="text-slate-400 text-sm mb-6">Share this code with friends to invite them</p>

          {/* Big Invite Code */}
          <div className="bg-slate-900 rounded-xl p-6 mb-4">
            <div className="text-5xl font-black text-white tracking-widest mb-2">{created.inviteCode}</div>
            <button onClick={copyCode}
              className="flex items-center gap-2 mx-auto text-sm text-blue-400 hover:text-blue-300 transition-colors">
              {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy code'}
            </button>
          </div>

          {/* QR Code */}
          <div className="flex justify-center mb-4">
            <div className="bg-white dark:bg-gray-800 p-3 rounded-xl">
              <QRCodeSVG value={joinUrl} size={120} />
            </div>
          </div>

          {/* Share buttons */}
          <div className="flex gap-3 mb-6">
            <button onClick={shareWhatsApp}
              className="flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-medium transition-colors">
              <Share2 className="w-4 h-4" /> WhatsApp
            </button>
            <button onClick={copyCode}
              className="flex-1 flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-xl font-medium transition-colors">
              <Copy className="w-4 h-4" /> Copy Link
            </button>
          </div>

          {/* Members Waiting */}
          <div className="bg-slate-900/60 rounded-xl p-4 mb-6 text-left">
            <div className="text-sm font-semibold text-slate-300 mb-2 flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-400" />
              Members ({members.length})
            </div>
            {members.map((m, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-slate-300 py-1">
                <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-xs font-bold text-white">
                  {m[0]?.toUpperCase()}
                </div>
                {m} {i === 0 && <span className="text-xs text-blue-400 ml-auto">Host</span>}
              </div>
            ))}
            {members.length === 1 && (
              <p className="text-xs text-slate-500 mt-2">Waiting for friends to join…</p>
            )}
          </div>

          {/* Go to Lobby */}
          <button onClick={() => navigate(`/papers/group/${created.group.id}`)}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 rounded-xl font-semibold transition-all">
            {members.length >= 2 ? 'Go to Lobby & Start →' : 'Open Lobby'}
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4 pb-24 md:pb-0">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-slate-800 border dark:border-gray-700 border-slate-700 rounded-2xl p-8 max-w-md w-full shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
            <Trophy className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Challenge a Friend</h1>
            <p className="text-sm text-slate-400">Create a group practice session</p>
          </div>
        </div>

        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm text-slate-300 mb-1">Paper ID *</label>
            <input value={paperId} onChange={e => setPaperId(e.target.value)}
              placeholder="Paste the paper UUID"
              className="w-full bg-slate-900 border dark:border-gray-700 border-slate-600 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-colors" />
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">Group Name (optional)</label>
            <input value={groupName} onChange={e => setGroupName(e.target.value)}
              placeholder="e.g. JEE Revision Squad"
              className="w-full bg-slate-900 border dark:border-gray-700 border-slate-600 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-colors" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-slate-300 mb-1">Language</label>
              <div className="flex gap-2">
                {(['en', 'hi'] as const).map(l => (
                  <button key={l} type="button" onClick={() => setLanguage(l)}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                      language === l ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-400 border dark:border-gray-700 border-slate-600'
                    }`}>
                    {l === 'en' ? '🇬🇧 English' : '🇮🇳 Hindi'}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-1">
                <Clock className="w-3 h-3 inline mr-1" />Duration (min)
              </label>
              <select value={duration} onChange={e => setDuration(Number(e.target.value))}
                className="w-full bg-slate-900 border dark:border-gray-700 border-slate-600 text-white rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500">
                {[30, 45, 60, 90, 120, 180].map(d => <option key={d} value={d}>{d} min</option>)}
              </select>
            </div>
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <button type="submit" disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 text-white py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2">
            {loading ? <div className="w-5 h-5 border-2 border-white border-t dark:border-gray-700-transparent rounded-full animate-spin" /> : <><Trophy className="w-4 h-4" /> Create Challenge</>}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default StudyGroupCreatePage;
