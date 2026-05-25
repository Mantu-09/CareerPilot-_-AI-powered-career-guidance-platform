import { useEffect, useRef, useCallback, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { STUDY_GROUPS_API_URL } from '../config/studyGroupsApiUrl';

interface UseSocketOptions {
  groupId?: string;
  enabled?: boolean; // NEW: opt-in connection, defaults to false so idle pages don't spam
  onMemberJoined?: (data: any) => void;
  onExamStarted?: (data: any) => void;
  onMemberSubmitted?: (data: any) => void;
  onLeaderboardUpdate?: (data: any) => void;
  onChatMessage?: (data: any) => void;
}

export function useSocket(options: UseSocketOptions = {}) {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const {
    groupId,
    enabled = false, // default OFF — callers must opt in
    onMemberJoined, onExamStarted, onMemberSubmitted, onLeaderboardUpdate, onChatMessage
  } = options;

  useEffect(() => {
    // Only attempt connection when explicitly enabled (e.g. on study group pages)
    if (!enabled) return;

    const socket = io(STUDY_GROUPS_API_URL, {
      transports: ['websocket', 'polling'],
      auth: { token: localStorage.getItem('authToken') || localStorage.getItem('token') },
      reconnection: true,
      reconnectionAttempts: 3,        // was unlimited → now max 3 tries
      reconnectionDelay: 3000,
      timeout: 8000,
    });
    socketRef.current = socket;

    if (groupId) {
      socket.emit('join_group', groupId);
    }

    socket.on('connect', () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));
    socket.on('connect_error', () => {
      // Silently swallow — server may not have Socket.IO
      setIsConnected(false);
    });

    if (onMemberJoined) socket.on('member_joined', onMemberJoined);
    if (onExamStarted) socket.on('exam_started', onExamStarted);
    if (onMemberSubmitted) socket.on('member_submitted', onMemberSubmitted);
    if (onLeaderboardUpdate) socket.on('leaderboard_update', onLeaderboardUpdate);
    if (onChatMessage) socket.on('chat_message', onChatMessage);

    return () => {
      if (groupId) socket.emit('leave_group', groupId);
      socket.disconnect();
      socketRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupId, enabled]);

  const sendChatMessage = useCallback((gId: string, message: string, userName: string) => {
    socketRef.current?.emit('chat_message', { groupId: gId, message, userName });
  }, []);

  return { socket: socketRef.current, isConnected, sendChatMessage };
}

export default useSocket;
