import React, { useState } from 'react';
import { MoreVertical, Ban, Flag, UserMinus } from 'lucide-react';
import { safetyApi, connectionApi } from '../../services/rentmateApi';

// ============================================
// BlockReportMenu — Three-dot menu
// Block, Report, Remove Connection
// ============================================

interface BlockReportMenuProps {
  targetUserId: string;
  targetName: string;
  isConnected?: boolean;
  onBlock?: () => void;
  onRemoveConnection?: () => void;
}

const REPORT_REASONS = [
  { value: 'harassment', label: 'Harassment' },
  { value: 'spam', label: 'Spam' },
  { value: 'fake_profile', label: 'Fake Profile' },
  { value: 'inappropriate_content', label: 'Inappropriate Content' },
  { value: 'other', label: 'Other' },
];

const BlockReportMenu: React.FC<BlockReportMenuProps> = ({
  targetUserId,
  targetName,
  isConnected,
  onBlock,
  onRemoveConnection,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showBlockConfirm, setShowBlockConfirm] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDetails, setReportDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleBlock = async () => {
    setIsSubmitting(true);
    try {
      const result = await safetyApi.blockUser(targetUserId);
      if (result.success) {
        setShowBlockConfirm(false);
        setShowMenu(false);
        onBlock?.();
      }
    } catch (error) {
      console.error('Failed to block:', error);
    }
    setIsSubmitting(false);
  };

  const handleReport = async () => {
    if (!reportReason) return;
    setIsSubmitting(true);
    try {
      const result = await safetyApi.reportUser(targetUserId, reportReason, reportDetails);
      if (result.success) {
        setShowReportModal(false);
        setShowMenu(false);
        setReportReason('');
        setReportDetails('');
      }
    } catch (error) {
      console.error('Failed to report:', error);
    }
    setIsSubmitting(false);
  };

  const handleRemoveConnection = async () => {
    setIsSubmitting(true);
    try {
      const result = await connectionApi.removeConnection(targetUserId);
      if (result.success) {
        setShowMenu(false);
        onRemoveConnection?.();
      }
    } catch (error) {
      console.error('Failed to remove connection:', error);
    }
    setIsSubmitting(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900/40 dark:bg-slate-900/40 dark:hover:bg-slate-700 transition-colors"
      >
        <MoreVertical size={16} />
      </button>

      {/* Dropdown Menu */}
      {showMenu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
          <div className="absolute right-0 top-full mt-1 bg-white dark:bg-gray-800 rounded-xl shadow-xl border dark:border-gray-700 border-slate-200 dark:border-gray-700 py-1 z-50 min-w-[180px]">
            <button
              onClick={() => { setShowBlockConfirm(true); setShowMenu(false); }}
              className="w-full text-left px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900/30 dark:bg-slate-900/30 dark:hover:bg-gray-700 flex items-center gap-2.5 transition-colors"
            >
              <Ban size={15} className="text-slate-400" />
              Block {targetName?.split(' ')[0]}
            </button>
            <button
              onClick={() => { setShowReportModal(true); setShowMenu(false); }}
              className="w-full text-left px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900/30 dark:bg-slate-900/30 dark:hover:bg-gray-700 flex items-center gap-2.5 transition-colors"
            >
              <Flag size={15} className="text-slate-400" />
              Report {targetName?.split(' ')[0]}
            </button>
            {isConnected && (
              <button
                onClick={handleRemoveConnection}
                className="w-full text-left px-4 py-2.5 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/30 dark:bg-rose-900/30 dark:hover:bg-rose-900/20 flex items-center gap-2.5 transition-colors border-t dark:border-gray-700 border-slate-100 dark:border-gray-700"
              >
                <UserMinus size={15} />
                Remove Connection
              </button>
            )}
          </div>
        </>
      )}

      {/* Block Confirmation Modal */}
      {showBlockConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setShowBlockConfirm(false)}>
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-sm w-full p-6" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Block {targetName}?</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              They won't be notified. They will no longer appear in your searches or matches.
              Existing conversations will become inaccessible.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowBlockConfirm(false)}
                className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-medium text-sm hover:bg-slate-200 dark:hover:bg-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleBlock}
                disabled={isSubmitting}
                className="flex-1 px-4 py-2.5 bg-rose-600 text-white rounded-xl font-medium text-sm hover:bg-rose-700 transition-colors disabled:opacity-60"
              >
                {isSubmitting ? 'Blocking...' : 'Block'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setShowReportModal(false)}>
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Report {targetName}</h3>
            
            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Reason
              </label>
              <div className="flex flex-wrap gap-2">
                {REPORT_REASONS.map(r => (
                  <button
                    key={r.value}
                    onClick={() => setReportReason(r.value)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      reportReason === r.value
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-600'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mt-3">
                Additional details (optional)
              </label>
              <textarea
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                className="w-full px-3 py-2 border dark:border-gray-700 border-slate-200 dark:border-gray-600 rounded-xl bg-slate-50 dark:bg-gray-900 text-slate-800 dark:text-slate-200 text-sm resize-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                rows={3}
                placeholder="Tell us more about what happened..."
                maxLength={1000}
              />
            </div>

            <div className="flex gap-3 mt-5">
              <button
                onClick={() => setShowReportModal(false)}
                className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-medium text-sm hover:bg-slate-200 dark:hover:bg-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleReport}
                disabled={!reportReason || isSubmitting}
                className="flex-1 px-4 py-2.5 bg-rose-600 text-white rounded-xl font-medium text-sm hover:bg-rose-700 transition-colors disabled:opacity-60"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BlockReportMenu;
