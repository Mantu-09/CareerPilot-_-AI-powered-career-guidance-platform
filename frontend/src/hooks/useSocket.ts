import { useEffect, useRef, useCallback, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { STUDY_GROUPS_API_URL } from '../config/studyGroupsApiUrl';

// ─── Safety guard ──────────────────────────────────────────────────────────────
// The main API (careerpilot-apii.onrender.com) does NOT have Socket.IO.
// We only allow socket connections when a DEDICATED Socket.IO server URL is
// configured via REACT_APP_STUDY_GROUPS_API_URL env var AND it differs from
// the main API base.
// In production, if no dedicated server is configured, all socket calls are no-ops.
const MAIN_API_HOSTS = [
  'careerpilot-apii.onrender.com',
  'careerpilot.software',
];

function isSocketIOAvailable(): boolean {
  try {
    const url = new URL(STUDY_GROUPS_API_URL);
    const isMainApi = MAIN_API_HOSTS.some(h => url.hostname.includes(h));
    if (isMainApi) return false; // Main API has no Socket.IO — never connect
    return true;
  } catch {
    return false;
  }
}

const SOCKET_IO_AVAILABLE = isSocketIOAvailable();

// ─── Hook ──────────────────────────────────────────────────────────────────────
interface UseSocketOptions {
  groupId?: string;
  enabled?: boolean;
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
    enabled = false,
    onMemberJoined, onExamStarted, onMemberSubmitted, onLeaderboardUpdate, onChatMessage
  } = options;

  useEffect(() => {
    // Double guard: must be explicitly enabled AND server must support Socket.IO
    if (!enabled || !SOCKET_IO_AVAILABLE) return;

    const socket = io(STUDY_GROUPS_API_URL, {
      transports: ['websocket', 'polling'],
      auth: { token: localStorage.getItem('authToken') || localStorage.getItem('token') },
      reconnection: true,
      reconnectionAttempts: 3,
      reconnectionDelay: 3000,
      timeout: 8000,
    });
    socketRef.current = socket;

    if (groupId) socket.emit('join_group', groupId);

    socket.on('connect', () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));
    socket.on('connect_error', () => setIsConnected(false));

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
