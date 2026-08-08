import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../config/apiBaseUrl';

const statusColors: Record<string, string> = {
  pending:   'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 dark:bg-amber-900/30 dark:text-amber-400',
  responded: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 dark:bg-green-900/30 dark:text-green-400',
  scheduled: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 dark:bg-blue-900/30 dark:text-blue-400',
  completed: 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 dark:bg-gray-700 dark:text-gray-400',
  cancelled: 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 dark:bg-red-900/30 dark:text-red-400',
};

const typeLabels: Record<string, string> = {
  visit_request: '🏠 Visit Request',
  booking: '📋 Booking',
  information: '💬 Information',
  callback: '📞 Callback',
};

const MyInquiriesPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchInquiries = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/v1/accommodation/inquiries/student/${user.id}?limit=50`
      );
      const data = await res.json();
      if (data.success) {
        setInquiries(data.data.inquiries || []);
      } else {
        setError('Failed to load your inquiries.');
      }
    } catch (err) {
      console.error(err);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirectTo=/accommodation/my-inquiries');
      return;
    }
    fetchInquiries();
  }, [isAuthenticated, fetchInquiries, navigate]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-800 rounded-lg transition-colors"
            aria-label="Go back"
          >
            <svg className="w-5 h-5 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Inquiries</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Track your PG queries and owner responses
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-indigo-500 border-t dark:border-gray-700-transparent rounded-full animate-spin" />
          </div>
        ) : error ? (
          <div className="bg-red-50 dark:bg-red-900/20 border dark:border-gray-700 border-red-200 dark:border-red-800 rounded-xl p-6 text-center text-red-600 dark:text-red-400">
            {error}
          </div>
        ) : inquiries.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-2xl border dark:border-gray-700 border-gray-100 dark:border-gray-800 p-12 text-center">
            <div className="text-5xl mb-4">💬</div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No Inquiries Yet</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              You haven't sent any inquiries to PG owners yet.
            </p>
            <Link
              to="/accommodation"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors"
            >
              🏠 Find a PG
            </Link>
          </div>
        ) : (
          <>
            {/* Summary */}
            <div className="flex flex-wrap gap-3 mb-5 text-sm">
              <span className="text-gray-600 dark:text-gray-300 font-medium">{inquiries.length} total</span>
              {(['pending', 'responded'] as const).map(s => {
                const count = inquiries.filter(i => i.status === s).length;
                if (!count) return null;
                return (
                  <span key={s} className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusColors[s]}`}>
                    {count} {s}
                  </span>
                );
              })}
              {inquiries.some(i => i.status === 'responded') && (
                <span className="text-green-600 dark:text-green-400 text-xs flex items-center gap-1">
                  ✅ You have new owner responses!
                </span>
              )}
            </div>

            <div className="space-y-4">
              {inquiries.map((inquiry: any) => {
                const isExpanded = expandedId === inquiry.id;
                const hasResponse = !!inquiry.owner_response;
                const propertyName = inquiry.property?.property_name || 'PG Property';
                const city = inquiry.property?.city || '';
                const propertyId = inquiry.property?.id;

                return (
                  <motion.div
                    key={inquiry.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`bg-white dark:bg-gray-900 rounded-2xl border dark:border-gray-700 ${hasResponse ? 'border-green-300 dark:border-green-800' : 'border-gray-100 dark:border-gray-800'} overflow-hidden shadow-sm`}
                  >
                    {/* New response badge */}
                    {hasResponse && (
                      <div className="bg-green-50 dark:bg-green-900/30 border-b dark:border-gray-700 border-green-200 dark:border-green-800 px-4 py-1.5 flex items-center gap-2">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                        <span className="text-xs font-semibold text-green-700 dark:text-green-400">Owner has responded</span>
                      </div>
                    )}

                    <div className="p-5">
                      {/* Header */}
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            {propertyId ? (
                              <Link
                                to={`/accommodation/${propertyId}`}
                                className="font-semibold text-gray-900 dark:text-white text-sm hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400 dark:hover:text-indigo-400 transition-colors"
                              >
                                {propertyName} ↗
                              </Link>
                            ) : (
                              <span className="font-semibold text-gray-900 dark:text-white text-sm">{propertyName}</span>
                            )}
                            <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${statusColors[inquiry.status] || 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>
                              {inquiry.status?.charAt(0).toUpperCase() + inquiry.status?.slice(1)}
                            </span>
                            <span className="text-xs text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 rounded-full">
                              {typeLabels[inquiry.inquiry_type] || inquiry.inquiry_type}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            📍 {city || 'India'} · Sent {inquiry.created_at ? new Date(inquiry.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
                          </p>
                        </div>

                        {/* Expand toggle */}
                        <button
                          onClick={() => setExpandedId(isExpanded ? null : inquiry.id)}
                          className="flex-shrink-0 p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-800 rounded-lg transition-colors"
                          aria-label={isExpanded ? 'Collapse' : 'Expand'}
                        >
                          <svg
                            className={`w-4 h-4 text-gray-500 dark:text-gray-400 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                            fill="none" stroke="currentColor" viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>
                      </div>

                      {/* Your message (always visible) */}
                      <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 mb-3">
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 font-medium">Your message</p>
                        <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">"{inquiry.message}"</p>
                      </div>

                      {/* Owner response — highlighted prominently */}
                      {hasResponse && (
                        <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/10 border dark:border-gray-700 border-green-200 dark:border-green-800 rounded-xl p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                              <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                              </svg>
                            </div>
                            <p className="text-xs font-bold text-green-700 dark:text-green-400">Owner's Response</p>
                            {inquiry.responded_at && (
                              <p className="text-xs text-gray-400 ml-auto">
                                {new Date(inquiry.responded_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                              </p>
                            )}
                          </div>
                          <p className="text-sm text-gray-800 dark:text-gray-100 leading-relaxed font-medium">
                            {inquiry.owner_response}
                          </p>
                        </div>
                      )}

                      {/* Expanded details */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-3 overflow-hidden"
                          >
                            <div className="grid grid-cols-2 gap-2 pt-3 border-t dark:border-gray-700 border-gray-100 dark:border-gray-800">
                              {inquiry.preferred_visit_date && (
                                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-2.5">
                                  <p className="text-xs text-gray-500 dark:text-gray-400">Preferred Visit</p>
                                  <p className="text-sm font-medium text-blue-700 dark:text-blue-300">
                                    {new Date(inquiry.preferred_visit_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                    {inquiry.preferred_time_slot && ` · ${inquiry.preferred_time_slot}`}
                                  </p>
                                </div>
                              )}
                              {inquiry.scheduled_visit_datetime && (
                                <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-lg p-2.5">
                                  <p className="text-xs text-gray-500 dark:text-gray-400">Scheduled Visit</p>
                                  <p className="text-sm font-medium text-indigo-700 dark:text-indigo-300">
                                    {new Date(inquiry.scheduled_visit_datetime).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                  </p>
                                </div>
                              )}
                            </div>

                            {/* Link back to property */}
                            {propertyId && (
                              <div className="mt-3 flex gap-2">
                                <Link
                                  to={`/accommodation/${propertyId}`}
                                  className="flex-1 text-center py-2 bg-indigo-600 text-white text-xs font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                                >
                                  View Property Details
                                </Link>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Pending status hint */}
                      {inquiry.status === 'pending' && !hasResponse && (
                        <p className="text-xs text-amber-600 dark:text-amber-400 mt-3 flex items-center gap-1">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Waiting for owner to respond…
                        </p>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default MyInquiriesPage;
