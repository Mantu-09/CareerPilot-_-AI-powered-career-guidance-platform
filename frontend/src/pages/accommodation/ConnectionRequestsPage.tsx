import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { UserPlus, UserCheck, Send, Users } from 'lucide-react';
import ConnectionButton from '../../components/rentmate/ConnectionButton';
import { connectionApi } from '../../services/rentmateApi';
import { useAuth } from '../../context/AuthContext';
import type { ConnectionRequest, ConnectionRelationship } from '../../types/rentmate';

// ============================================
// ConnectionRequestsPage
// /rentmate/requests — received, sent tabs
// ============================================

type Tab = 'received' | 'sent' | 'connections';

const ConnectionRequestsPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('received');
  const [receivedRequests, setReceivedRequests] = useState<any[]>([]);
  const [sentRequests, setSentRequests] = useState<any[]>([]);
  const [connections, setConnections] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) return;
    fetchData();
  }, [isAuthenticated]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [recvResult, sentResult, connResult] = await Promise.all([
        connectionApi.getReceivedRequests(),
        connectionApi.getSentRequests(),
        connectionApi.getConnections(),
      ]);

      if (recvResult.success) setReceivedRequests(recvResult.data as any[] || []);
      if (sentResult.success) setSentRequests(sentResult.data as any[] || []);
      if (connResult.success) setConnections(connResult.data as any[] || []);
    } catch (error) {
      console.error('Failed to fetch requests:', error);
    }
    setIsLoading(false);
  };

  const tabs = [
    { id: 'received' as Tab, label: 'Received', icon: UserPlus, count: receivedRequests.length },
    { id: 'sent' as Tab, label: 'Sent', icon: Send, count: sentRequests.filter(r => r.status === 'pending').length },
    { id: 'connections' as Tab, label: 'My Connections', icon: UserCheck, count: connections.length },
  ];

  const renderEmpty = (message: string) => (
    <div className="text-center py-16">
      <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
        <Users size={28} className="text-slate-400" />
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400">{message}</p>
    </div>
  );

  const renderPerson = (person: any, role: 'sender' | 'receiver' | 'connection') => {
    const profile = role === 'sender' ? person.sender : role === 'receiver' ? person.receiver : person.connected_user;
    if (!profile) return null;

    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-2xl border border-slate-100 dark:border-gray-700 p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition-all"
      >
        {/* Avatar */}
        <div className="flex-shrink-0">
          {profile.profile_photo_url ? (
            <img
              src={profile.profile_photo_url}
              alt={profile.display_name}
              className="w-14 h-14 rounded-full object-cover border-2 border-slate-100 dark:border-gray-700"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
              {profile.display_name?.charAt(0)?.toUpperCase() || '?'}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-slate-900 dark:text-white truncate">{profile.display_name}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {profile.occupation && <span className="capitalize">{profile.occupation.replace('_', ' ')}</span>}
            {profile.preferred_city && <span> · {profile.preferred_city}</span>}
          </p>
          {person.message && role === 'sender' && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 italic truncate">"{person.message}"</p>
          )}
          {person.status && role === 'receiver' && person.status !== 'pending' && (
            <span className={`inline-block mt-1 px-2 py-0.5 text-[10px] font-bold rounded-full ${
              person.status === 'accepted' ? 'bg-emerald-100 text-emerald-700' :
              person.status === 'declined' ? 'bg-rose-100 text-rose-700' :
              'bg-slate-100 text-slate-600'
            }`}>
              {person.status.charAt(0).toUpperCase() + person.status.slice(1)}
            </span>
          )}
        </div>

        {/* Action */}
        <div className="flex-shrink-0">
          {role === 'sender' && person.status === 'pending' && (
            <ConnectionButton
              targetUserId={person.sender_id}
              status="pending_received"
              requestId={person.id}
              displayName={profile.display_name}
              onStatusChange={() => fetchData()}
              size="sm"
            />
          )}
          {role === 'receiver' && person.status === 'pending' && (
            <ConnectionButton
              targetUserId={person.receiver_id}
              status="pending_sent"
              requestId={person.id}
              displayName={profile.display_name}
              onStatusChange={() => fetchData()}
              size="sm"
            />
          )}
          {role === 'connection' && (
            <ConnectionButton
              targetUserId={profile.user_id}
              status="connected"
              displayName={profile.display_name}
              size="sm"
            />
          )}
        </div>
      </motion.div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto px-4 sm:px-6 py-8"
    >
      {/* Page Header */}
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
        Connections
      </h1>
      <p className="text-slate-500 dark:text-slate-400 mb-6">
        Manage your connection requests and see your network.
      </p>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 rounded-xl p-1 mb-6 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all flex-1 justify-center ${
              activeTab === tab.id
                ? 'bg-white dark:bg-gray-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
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

      {/* Content */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-3">
          {activeTab === 'received' && (
            receivedRequests.length > 0
              ? receivedRequests.map((req) => <div key={req.id}>{renderPerson(req, 'sender')}</div>)
              : renderEmpty('No pending connection requests')
          )}
          {activeTab === 'sent' && (
            sentRequests.length > 0
              ? sentRequests.map((req) => <div key={req.id}>{renderPerson(req, 'receiver')}</div>)
              : renderEmpty('You haven\'t sent any connection requests yet')
          )}
          {activeTab === 'connections' && (
            connections.length > 0
              ? connections.map((conn) => <div key={conn.id}>{renderPerson(conn, 'connection')}</div>)
              : renderEmpty('No connections yet. Discover roommates to connect with!')
          )}
        </div>
      )}
    </motion.div>
  );
};

export default ConnectionRequestsPage;
