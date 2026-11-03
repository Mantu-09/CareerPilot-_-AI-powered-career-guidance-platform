import React, { useState, useEffect } from 'react';
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Search,
  Building2,
  MapPin,
  ExternalLink,
  ArrowRight,
  Filter,
} from 'lucide-react';
import {
  fetchMatchCandidates,
  approveMatchCandidate,
  rejectMatchCandidate,
} from '../services/cfAdmin.api';

export const CfMatchReviewQueue: React.FC = () => {
  const [status, setStatus] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [page, setPage] = useState(1);
  const [limit] = useState(15);

  const [candidates, setCandidates] = useState<any[]>([]);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadCandidates = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetchMatchCandidates(status, page, limit);
      if (res.success) {
        setCandidates(res.data || []);
        setPagination(res.pagination || { total: 0, totalPages: 1 });
      } else {
        setFeedback({ type: 'error', message: res.message || 'Failed to fetch candidates' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Network error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCandidates();
  }, [status, page]);

  const handleApprove = async (id: string, collegeId?: string) => {
    setProcessingId(id);
    setFeedback(null);
    try {
      const res = await approveMatchCandidate(id, collegeId);
      if (res.success) {
        setFeedback({ type: 'success', message: 'Candidate approved and ranking/placement data linked!' });
        await loadCandidates();
      } else {
        setFeedback({ type: 'error', message: res.message || 'Approval failed' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id: string) => {
    if (!window.confirm('Reject this match candidate?')) return;
    setProcessingId(id);
    setFeedback(null);
    try {
      const res = await rejectMatchCandidate(id);
      if (res.success) {
        setFeedback({ type: 'success', message: 'Candidate rejected.' });
        await loadCandidates();
      } else {
        setFeedback({ type: 'error', message: res.message || 'Rejection failed' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm space-y-6">
      {/* Header & Status Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-700 pb-5">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Building2 className="w-5 h-5 text-primary-600" />
            Institution Match Review Queue
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Verify ambiguous fuzzy matches (similarity 0.60–0.88) before linking rankings into production.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center bg-gray-100 dark:bg-gray-700 p-1 rounded-lg text-xs font-semibold">
          <button
            onClick={() => { setStatus('pending'); setPage(1); }}
            className={`px-3 py-1.5 rounded-md transition ${
              status === 'pending'
                ? 'bg-white dark:bg-gray-800 text-primary-600 shadow-sm'
                : 'text-gray-600 dark:text-gray-300 hover:text-gray-900'
            }`}
          >
            Pending Review
          </button>
          <button
            onClick={() => { setStatus('approved'); setPage(1); }}
            className={`px-3 py-1.5 rounded-md transition ${
              status === 'approved'
                ? 'bg-white dark:bg-gray-800 text-emerald-600 shadow-sm'
                : 'text-gray-600 dark:text-gray-300 hover:text-gray-900'
            }`}
          >
            Approved
          </button>
          <button
            onClick={() => { setStatus('rejected'); setPage(1); }}
            className={`px-3 py-1.5 rounded-md transition ${
              status === 'rejected'
                ? 'bg-white dark:bg-gray-800 text-red-600 shadow-sm'
                : 'text-gray-600 dark:text-gray-300 hover:text-gray-900'
            }`}
          >
            Rejected
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl text-xs flex items-center gap-2.5 border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
              : 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
          ) : (
            <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {loading && (
        <div className="py-16 text-center text-gray-500 text-sm">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-primary-600" />
          Loading Match Candidates...
        </div>
      )}

      {!loading && candidates.length === 0 && (
        <div className="py-16 text-center text-gray-400">
          <CheckCircle className="w-10 h-10 mx-auto mb-2 text-emerald-500" />
          <h4 className="text-sm font-bold text-gray-700 dark:text-gray-200">No {status} candidates</h4>
          <p className="text-xs text-gray-500 mt-1">All candidates in this queue have been resolved.</p>
        </div>
      )}

      {/* Candidate Cards (Side-by-Side Comparison) */}
      {!loading && candidates.length > 0 && (
        <div className="space-y-4">
          {candidates.map((cand) => {
            const payload = cand.incoming_payload || {};
            const simPct = cand.similarity ? Math.round(Number(cand.similarity) * 100) : null;

            return (
              <div
                key={cand.id}
                className="border border-gray-200 dark:border-gray-700 rounded-xl p-5 hover:border-gray-300 dark:hover:border-gray-600 transition bg-gray-50/50 dark:bg-gray-800/50"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-gray-200 dark:border-gray-700">
                  {/* Incoming Unmatched Source Record */}
                  <div className="flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 px-2 py-0.5 rounded">
                      Source: {cand.incoming_source}
                    </span>
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white mt-1.5">
                      {cand.incoming_name}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mt-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{cand.incoming_district ? `${cand.incoming_district}, ` : ''}{cand.incoming_state || 'State Unknown'}</span>
                    </div>

                    {/* Held Payload Details */}
                    {(payload.rank || payload.category) && (
                      <div className="mt-2 text-xs text-gray-600 dark:text-gray-300 flex items-center gap-3">
                        <span className="font-semibold text-primary-600">
                          {payload.ranking_body || 'NIRF'} {payload.year || 2025}
                        </span>
                        <span>• Category: {payload.category}</span>
                        {payload.rank && <span className="font-bold">Rank #{payload.rank}</span>}
                        {payload.rank_band && <span>Band: {payload.rank_band}</span>}
                        {payload.score && <span>Score: {payload.score}</span>}
                      </div>
                    )}
                  </div>

                  {/* Similarity Badge Divider */}
                  <div className="flex items-center justify-center px-4">
                    <div className="text-center">
                      <div
                        className={`text-sm font-extrabold px-3 py-1 rounded-full ${
                          simPct && simPct >= 80
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                        }`}
                      >
                        {simPct !== null ? `${simPct}% Match` : 'Unrated'}
                      </div>
                      <span className="text-[10px] text-gray-400 mt-0.5 block">pg_trgm</span>
                    </div>
                  </div>

                  {/* Suggested Production College */}
                  <div className="flex-1 lg:border-l lg:border-gray-200 lg:dark:border-gray-700 lg:pl-6">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded">
                      Suggested Match in DB
                    </span>
                    {cand.suggested_college_name ? (
                      <>
                        <h4 className="text-sm font-bold text-gray-900 dark:text-white mt-1.5">
                          {cand.suggested_college_name}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mt-1">
                          <span className="font-mono text-primary-600 dark:text-primary-400 font-bold">
                            {cand.suggested_college_aishe || 'No AISHE'}
                          </span>
                          <span>•</span>
                          <span>{cand.suggested_college_district ? `${cand.suggested_college_district}, ` : ''}{cand.suggested_college_state}</span>
                        </div>
                      </>
                    ) : (
                      <p className="text-xs text-gray-400 italic mt-2">No suggested candidate match found in state.</p>
                    )}
                  </div>
                </div>

                {/* Bottom Actions if status is pending */}
                {status === 'pending' && (
                  <div className="flex items-center justify-between pt-4">
                    <div className="text-[11px] text-gray-400">
                      Import Date: {new Date(cand.created_at).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleReject(cand.id)}
                        disabled={processingId === cand.id}
                        className="px-3.5 py-1.5 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject Match
                      </button>

                      <button
                        onClick={() => handleApprove(cand.id, cand.suggested_college_id)}
                        disabled={processingId === cand.id || !cand.suggested_college_id}
                        className={`px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 text-white transition ${
                          !cand.suggested_college_id
                            ? 'bg-gray-400 cursor-not-allowed'
                            : 'bg-emerald-600 hover:bg-emerald-700'
                        }`}
                      >
                        {processingId === cand.id ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CheckCircle className="w-3.5 h-3.5" />
                        )}
                        Approve & Import Payload
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700 text-xs">
              <span className="text-gray-500">
                Page {page} of {pagination.totalPages} ({pagination.total} candidates)
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className="px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage(page + 1)}
                  className="px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
