import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { UserPlus, UserCheck, Send, Users, MessageSquare, Clock, CheckCircle2, XCircle, ExternalLink, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import RentMateNav from '../../components/rentmate/RentMateNav';
import ConnectionButton from '../../components/rentmate/ConnectionButton';
import BlockReportMenu from '../../components/rentmate/BlockReportMenu';
import { connectionApi, chatApi } from '../../services/rentmateApi';
import { useAuth } from '../../context/AuthContext';

// ============================================
// ConnectionRequestsPage
// /rentmate/requests — Received / Sent / Connected
// ============================================

type Tab = 'received' | 'sent' | 'connections';

const ConnectionRequestsPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('received');
  const [receivedRequests, setReceivedRequests] = useState<any[]>([]);
  const [sentRequests, setSentRequests] = useState<any[]>([]);
  const [connections, setConnections] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [chatError, setChatError] = useState<string | null>(null);
  const [chatLoading, setChatLoading] = useState<string | null>(null); // userId being loaded

  const fetchData = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoading(true);
    try {
      const [recvResult, sentResult, connResult] = await Promise.all([
        connectionApi.getReceivedRequests(),
        connectionApi.getSentRequests(),
        connectionApi.getConnections(),
      ]);
      if (recvResult.success) setReceivedRequests((recvResult.data as any[]) || []);
      if (sentResult.success) setSentRequests((sentResult.data as any[]) || []);
      if (connResult.success) setConnections((connResult.data as any[]) || []);
    } catch (error) {
      console.error('Failed to fetch requests:', error);
    }
    setIsLoading(false);
  }, [isAuthenticated]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleMessage = async (userId: string, displayName: string, photoUrl?: string | null) => {
    if (!userId) return;
    setChatError(null);
    setChatLoading(userId);
    try {
      const result = await chatApi.createConversation(userId);
      if (result.success && result.data) {
        const convId = (result.data as { id: string }).id;
        navigate(`/rentmate/chat/${convId}`, {
          state: { otherUserId: userId, otherUserName: displayName, otherUserPhoto: photoUrl || null }
        });
      } else {
        setChatError(result.message || 'Could not open chat. Please try again.');
        setTimeout(() => setChatError(null), 4000);
      }
    } catch {
      setChatError('Chat unavailable. Please try again later.');
      setTimeout(() => setChatError(null), 4000);
    }
    setChatLoading(null);
  };

  const tabs = [
    { id: 'received' as Tab, label: 'Received', icon: UserPlus, count: receivedRequests.filter(r => r.status === 'pending').length },
    { id: 'sent' as Tab, label: 'Sent', icon: Send, count: sentRequests.filter(r => r.status === 'pending').length },
    { id: 'connections' as Tab, label: 'Connected', icon: UserCheck, count: connections.length },
  ];

  const renderEmpty = (message: string) => (
    <div className="text-center py-16">
      <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
        <Users size={28} className="text-slate-400" />
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400">{message}</p>
    </div>
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded-full text-[11px] font-bold">
            <Clock size={10} /> Pending
          </span>
        );
      case 'accepted':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 rounded-full text-[11px] font-bold">
            <CheckCircle2 size={10} /> Accepted
          </span>
        );
      case 'declined':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 rounded-full text-[11px] font-bold">
            <XCircle size={10} /> Declined
          </span>
        );
      default:
        return null;
    }
  };

  const renderAvatar = (profile: any, size = 'w-14 h-14') =>
    profile?.profile_photo_url ? (
      <img src={profile.profile_photo_url} alt={profile.display_name} className={`${size} rounded-full object-cover border-2 border-slate-100 dark:border-gray-700`} />
    ) : (
      <div className={`${size} rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg`}>
        {profile?.display_name?.charAt(0)?.toUpperCase() || '?'}
      </div>
    );

  // ─── Received Request Card ───────────────────────────────────────────────────
  const renderReceivedCard = (req: any) => {
    const profile = req.sender || {
      user_id: req.sender_id,
      display_name: 'RentMate User',
      occupation: null,
      preferred_city: null,
      profile_photo_url: null,
    };
    return (
      <motion.div
        key={req.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 border-slate-100 dark:border-gray-700 p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition-all"
      >
        <div className="flex-shrink-0">{renderAvatar(profile)}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-semibold text-slate-900 dark:text-white truncate">{profile.display_name}</p>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {profile.occupation && <span className="capitalize">{profile.occupation.replace(/_/g, ' ')}</span>}
            {profile.preferred_city && <span> · {profile.preferred_city}</span>}
            {!profile.occupation && !profile.preferred_city && (
              <span className="italic text-slate-400">No profile info yet</span>
            )}
          </p>
          {req.message && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 italic truncate">"{req.message}"</p>
          )}
          {profile.user_id && (
            <Link to={`/rentmate/profile/${profile.user_id}`} className="inline-flex items-center gap-1 text-[11px] text-indigo-500 hover:text-indigo-700 dark:hover:text-indigo-300 dark:text-indigo-300 mt-1">
              <ExternalLink size={10} /> View Profile
            </Link>
          )}
        </div>
        <div className="flex-shrink-0">
          {req.status === 'pending' && (
            <ConnectionButton
              targetUserId={req.sender_id}
              status="pending_received"
              requestId={req.id}
              displayName={profile.display_name}
              onStatusChange={() => fetchData()}
              size="sm"
            />
          )}
        </div>
      </motion.div>
    );
  };


  // ─── Sent Request Card ───────────────────────────────────────────────────────
  const renderSentCard = (req: any) => {
    const profile = req.receiver;
    if (!profile) return null;
    const sentAgo = req.created_at
      ? (() => {
          const diff = Date.now() - new Date(req.created_at).getTime();
          const days = Math.floor(diff / 86400000);
          const hours = Math.floor(diff / 3600000);
          if (days > 0) return `${days}d ago`;
          if (hours > 0) return `${hours}h ago`;
          return 'Just now';
        })()
      : '';

    return (
      <motion.div
        key={req.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 border-slate-100 dark:border-gray-700 p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition-all"
      >
        <div className="flex-shrink-0">{renderAvatar(profile)}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold text-slate-900 dark:text-white truncate">{profile.display_name}</p>
            {getStatusBadge(req.status)}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {profile.occupation && <span className="capitalize">{profile.occupation.replace(/_/g, ' ')}</span>}
            {profile.preferred_city && <span> · {profile.preferred_city}</span>}
          </p>
          {sentAgo && (
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">Sent {sentAgo}</p>
          )}
          <Link to={`/rentmate/profile/${profile.user_id}`} className="inline-flex items-center gap-1 text-[11px] text-indigo-500 hover:text-indigo-700 dark:hover:text-indigo-300 dark:text-indigo-300 mt-1">
            <ExternalLink size={10} /> View Profile
          </Link>
        </div>
        <div className="flex-shrink-0">
          {req.status === 'pending' && (
            <ConnectionButton
              targetUserId={req.receiver_id}
              status="pending_sent"
              requestId={req.id}
              displayName={profile.display_name}
              onStatusChange={() => fetchData()}
              size="sm"
            />
          )}
          {req.status === 'accepted' && (
            <button
              onClick={() => handleMessage(req.receiver_id, profile.display_name, profile.profile_photo_url)}
              disabled={chatLoading === req.receiver_id}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white rounded-xl text-xs font-medium shadow-sm transition-all disabled:opacity-60"
            >
              {chatLoading === req.receiver_id
                ? <div className="w-3 h-3 border-2 border-white/30 border-t dark:border-gray-700-white rounded-full animate-spin" />
                : <MessageSquare size={13} />}
              Message
            </button>
          )}
        </div>
      </motion.div>
    );
  };

  // ─── Connection Card ─────────────────────────────────────────────────────────
  const renderConnectionCard = (conn: any) => {
    const profile = conn.connected_user || conn.receiver || conn.sender;
    if (!profile) return null;
    const userId = profile.user_id;

    return (
      <motion.div
        key={conn.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 border-slate-100 dark:border-gray-700 p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition-all"
      >
        <div className="flex-shrink-0">{renderAvatar(profile)}</div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-slate-900 dark:text-white truncate">{profile.display_name}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {profile.occupation && <span className="capitalize">{profile.occupation.replace(/_/g, ' ')}</span>}
            {profile.preferred_city && <span> · {profile.preferred_city}</span>}
          </p>
          <Link to={`/rentmate/profile/${userId}`} className="inline-flex items-center gap-1 text-[11px] text-indigo-500 hover:text-indigo-700 dark:hover:text-indigo-300 dark:text-indigo-300 mt-1">
            <ExternalLink size={10} /> View Profile
          </Link>
        </div>
        <div className="flex-shrink-0 flex items-center gap-2">
          <button
            onClick={() => handleMessage(userId, profile.display_name, profile.profile_photo_url)}
            disabled={chatLoading === userId}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white rounded-xl text-xs font-medium shadow-sm transition-all disabled:opacity-60"
          >
            {chatLoading === userId
              ? <div className="w-3 h-3 border-2 border-white/30 border-t dark:border-gray-700-white rounded-full animate-spin" />
              : <MessageSquare size={13} />}
            Message
          </button>
          <BlockReportMenu
            targetUserId={userId}
            targetName={profile.display_name}
            isConnected
            onBlock={() => fetchData()}
            onRemoveConnection={() => fetchData()}
          />
        </div>
      </motion.div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <RentMateNav />

      {chatError && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-rose-600 text-white px-4 py-3 rounded-2xl shadow-xl text-sm font-medium">
          <AlertCircle size={16} />
          {chatError}
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 pb-12">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
            Connections
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage your connection requests and network.
          </p>
        </div>

        <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 rounded-xl p-1 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all flex-1 justify-center ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-gray-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 dark:text-slate-300 dark:hover:text-slate-200'
              }`}
            >
              <tab.icon size={16} />
              <span className="hidden sm:inline">{tab.label}</span>
              {tab.count > 0 && (
                <span className={`min-w-[20px] h-5 text-[10px] font-bold rounded-full flex items-center justify-center px-1 ${
                  activeTab === tab.id
                    ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-indigo-200 dark:border-indigo-800 border-t dark:border-gray-700-indigo-600 rounded-full animate-spin" />
          </div>
        ) : (
          <div className="space-y-3">
            {activeTab === 'received' && (
              receivedRequests.filter(r => r.status === 'pending').length > 0
                ? receivedRequests.filter(r => r.status === 'pending').map((req) => renderReceivedCard(req))
                : renderEmpty('No pending connection requests')
            )}
            {activeTab === 'sent' && (
              sentRequests.length > 0
                ? sentRequests.map((req) => renderSentCard(req))
                : renderEmpty("You haven't sent any connection requests yet")
            )}
            {activeTab === 'connections' && (
              connections.length > 0
                ? connections.map((conn) => renderConnectionCard(conn))
                : renderEmpty('No connections yet. Discover roommates to connect with!')
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ConnectionRequestsPage;
