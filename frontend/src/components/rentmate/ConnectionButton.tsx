import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, Clock, Check, MessageSquare, ChevronDown, X } from 'lucide-react';
import { connectionApi, chatApi } from '../../services/rentmateApi';
import type { ConnectionRelationship } from '../../types/rentmate';

// ============================================
// ConnectionButton — Dynamic CTA
// Renders different states based on relationship
// ============================================

interface ConnectionButtonProps {
  targetUserId: string;
  status: ConnectionRelationship;
  requestId?: string;
  displayName?: string;
  onStatusChange?: (newStatus: ConnectionRelationship) => void;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

const ConnectionButton: React.FC<ConnectionButtonProps> = ({
  targetUserId,
  status,
  requestId,
  displayName,
  onStatusChange,
  size = 'md',
  fullWidth = false,
}) => {
  const [currentStatus, setCurrentStatus] = useState<ConnectionRelationship>(status);
  const [isLoading, setIsLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs gap-1',
    md: 'px-4 py-2 text-sm gap-1.5',
    lg: 'px-6 py-2.5 text-base gap-2',
  };

  const iconSize = { sm: 14, md: 16, lg: 18 };

  const updateStatus = useCallback((newStatus: ConnectionRelationship) => {
    setCurrentStatus(newStatus);
    onStatusChange?.(newStatus);
  }, [onStatusChange]);

  const handleSendRequest = async () => {
    setIsLoading(true);
    try {
      const result = await connectionApi.sendRequest(targetUserId);
      if (result.success) {
        updateStatus('pending_sent');
      }
    } catch (error) {
      console.error('Failed to send request:', error);
    }
    setIsLoading(false);
  };

  const handleAccept = async () => {
    if (!requestId) return;
    setIsLoading(true);
    try {
      const result = await connectionApi.acceptRequest(requestId);
      if (result.success) {
        updateStatus('connected');
      }
    } catch (error) {
      console.error('Failed to accept:', error);
    }
    setIsLoading(false);
  };

  const handleDecline = async () => {
    if (!requestId) return;
    setIsLoading(true);
    try {
      const result = await connectionApi.declineRequest(requestId);
      if (result.success) {
        updateStatus('declined');
      }
    } catch (error) {
      console.error('Failed to decline:', error);
    }
    setIsLoading(false);
  };

  const handleWithdraw = async () => {
    if (!requestId) return;
    setIsLoading(true);
    try {
      const result = await connectionApi.withdrawRequest(requestId);
      if (result.success) {
        updateStatus('none');
      }
    } catch (error) {
      console.error('Failed to withdraw:', error);
    }
    setIsLoading(false);
    setShowDropdown(false);
  };

  const handleMessage = async () => {
    try {
      const result = await chatApi.createConversation(targetUserId);
      if (result.success && result.data) {
        navigate(`/rentmate/chat/${(result.data as { id: string }).id}`);
      }
    } catch (error) {
      console.error('Failed to create conversation:', error);
    }
  };

  const baseClasses = `inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 ${sizeClasses[size]} ${fullWidth ? 'w-full' : ''}`;

  return (
    <AnimatePresence mode="wait">
      {/* Default: Send Request */}
      {currentStatus === 'none' && (
        <motion.button
          key="connect"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={handleSendRequest}
          disabled={isLoading}
          className={`${baseClasses} bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-md shadow-indigo-500/25 hover:shadow-lg hover:shadow-indigo-500/30 disabled:opacity-60`}
        >
          <UserPlus size={iconSize[size]} />
          <span>{isLoading ? 'Sending...' : 'Connect'}</span>
        </motion.button>
      )}

      {/* Pending Sent */}
      {currentStatus === 'pending_sent' && (
        <motion.div
          key="pending-sent"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative"
        >
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className={`${baseClasses} bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700`}
          >
            <Clock size={iconSize[size]} />
            <span>Request Sent</span>
            <ChevronDown size={12} className={`transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
          </button>
          {showDropdown && (
            <div className="absolute top-full mt-1 right-0 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-slate-200 dark:border-gray-700 py-1 z-50 min-w-[140px]">
              <button
                onClick={handleWithdraw}
                className="w-full text-left px-4 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 flex items-center gap-2"
              >
                <X size={14} />
                Withdraw
              </button>
            </div>
          )}
        </motion.div>
      )}

      {/* Pending Received */}
      {currentStatus === 'pending_received' && (
        <motion.div
          key="pending-received"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className={`flex gap-2 ${fullWidth ? 'w-full' : ''}`}
        >
          <button
            onClick={handleAccept}
            disabled={isLoading}
            className={`flex-1 inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 ${sizeClasses[size]} bg-emerald-600 hover:bg-emerald-700 text-white shadow-md disabled:opacity-60`}
          >
            <Check size={iconSize[size]} />
            <span>Accept</span>
          </button>
          <button
            onClick={handleDecline}
            disabled={isLoading}
            className={`inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 ${sizeClasses[size]} bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-rose-50 dark:hover:bg-rose-900/20 hover:text-rose-600`}
          >
            <X size={iconSize[size]} />
          </button>
        </motion.div>
      )}

      {/* Connected */}
      {currentStatus === 'connected' && (
        <motion.button
          key="connected"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={handleMessage}
          className={`${baseClasses} bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white shadow-md shadow-cyan-500/25`}
        >
          <MessageSquare size={iconSize[size]} />
          <span>Message</span>
        </motion.button>
      )}

      {/* Declined/Withdrawn: Show connect again */}
      {(currentStatus === 'declined' || currentStatus === 'withdrawn') && (
        <motion.button
          key="reconnect"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={handleSendRequest}
          disabled={isLoading}
          className={`${baseClasses} bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600 hover:border-indigo-300 disabled:opacity-60`}
        >
          <UserPlus size={iconSize[size]} />
          <span>{isLoading ? 'Sending...' : 'Connect Again'}</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
};

export default ConnectionButton;
