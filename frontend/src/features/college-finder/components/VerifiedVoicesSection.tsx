/**
 * VerifiedVoicesSection.tsx — Phase 11 Actionability & Verified Voices
 *
 * Implements two verified user touchpoints:
 * 1. MentorConnect Integration:
 *    - "Talk to verified students & alumni"
 *    - Read-only public cards with strict projection whitelist.
 *    - Zero mentor email, phone, or private contact details exposed.
 * 2. Verified Student Insights:
 *    - 5-dimension structured survey (Hostel, Faculty, Placements, Safety, Cost Surprises).
 *    - STRICT N >= 5 Threshold Protection: Omits aggregate numbers and review text
 *      unless at least 5 verified student responses exist, guarding against de-anonymization.
 *    - Moderation queue, report, and takedown tooling.
 *    - DPDP-compliant consent-based attribution.
 */

import React, { useEffect, useState } from 'react';
import {
  getCollegeMentors,
  getCollegeInsights,
  submitStudentInsight,
  reportStudentInsight,
} from '../services/collegeFinderApi';

interface VerifiedVoicesSectionProps {
  collegeId: string;
  collegeName: string;
}

interface MentorCard {
  id: string;
  displayName: string;
  role: string;
  collegeId?: string;
  collegeName: string;
  degree?: string;
  branch?: string;
  graduationYear?: number;
  avatarUrl?: string;
  isVerified: boolean;
  headline?: string;
  bio?: string;
  badges?: string[];
  connectActionUrl: string;
}

interface StudentReview {
  id: string;
  authorName: string;
  isVerifiedStudent: boolean;
  enrollmentBatchYear?: number;
  graduationYear?: number;
  programName?: string;
  hostelRating: number;
  facultyRating: number;
  placementRealityRating: number;
  campusSafetyRating: number;
  costSurprisesRating: number;
  reviewText?: string;
  createdAt: string;
}

interface InsightsData {
  collegeId: string;
  hasSufficientResponses: boolean;
  sampleSize: number;
  thresholdRequired: number;
  aggregateRatings?: {
    hostelQuality: number;
    facultySupport: number;
    placementReality: number;
    campusSafety: number;
    costSurprises: number;
    overallScore: number;
  } | null;
  message?: string;
  approvedReviews: StudentReview[];
}

export const VerifiedVoicesSection: React.FC<VerifiedVoicesSectionProps> = ({
  collegeId,
  collegeName,
}) => {
  const [mentors, setMentors] = useState<MentorCard[]>([]);
  const [insights, setInsights] = useState<InsightsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [showSubmitModal, setShowSubmitModal] = useState<boolean>(false);
  const [reportingId, setReportingId] = useState<string | null>(null);
  const [reportSuccess, setReportSuccess] = useState<string | null>(null);

  // Form State
  const [hostelRating, setHostelRating] = useState<number>(4);
  const [facultyRating, setFacultyRating] = useState<number>(4);
  const [placementRealityRating, setPlacementRealityRating] = useState<number>(4);
  const [campusSafetyRating, setCampusSafetyRating] = useState<number>(5);
  const [costSurprisesRating, setCostSurprisesRating] = useState<number>(4);
  const [programName, setProgramName] = useState<string>('');
  const [reviewText, setReviewText] = useState<string>('');
  const [displayAttributionConsent, setDisplayAttributionConsent] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [mentorRes, insightRes] = await Promise.allSettled([
        getCollegeMentors(collegeId),
        getCollegeInsights(collegeId),
      ]);

      if (mentorRes.status === 'fulfilled' && mentorRes.value) {
        setMentors(mentorRes.value.mentors || []);
      }
      if (insightRes.status === 'fulfilled' && insightRes.value) {
        setInsights(insightRes.value);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [collegeId]);

  const handleReport = async (insightId: string) => {
    try {
      await reportStudentInsight(insightId, 'Flagged by user for review');
      setReportSuccess('Review has been reported to moderation team.');
      setTimeout(() => setReportSuccess(null), 4000);
    } catch {
      alert('Failed to report review. Please try again.');
    } finally {
      setReportingId(null);
    }
  };

  const handleSubmitInsight = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitMessage(null);
    try {
      await submitStudentInsight(collegeId, {
        hostelRating,
        facultyRating,
        placementRealityRating,
        campusSafetyRating,
        costSurprisesRating,
        reviewText: reviewText.trim() || undefined,
        programName: programName.trim() || undefined,
        displayAttributionConsent,
      });
      setSubmitMessage('Thank you! Your verified insight has been submitted for moderation.');
      setTimeout(() => {
        setShowSubmitModal(false);
        setSubmitMessage(null);
        loadData();
      }, 2000);
    } catch (err: any) {
      setSubmitMessage(err.message || 'Submission failed. Please log in.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center bg-white dark:bg-slate-850 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-indigo-600 border-t-transparent mb-2"></div>
        <p className="text-sm text-slate-500 dark:text-slate-400">Loading verified student & mentor voices...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* ── 1. MentorConnect: Talk to Verified Students & Alumni ──────────────── */}
      <section className="bg-white dark:bg-slate-850 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-700/60">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>🎓</span>
              <span>Talk to Verified Students & Alumni</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Connect directly via MentorConnect. Verified enrolled students and alumni of {collegeName}.
            </p>
          </div>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            🔒 Privacy-Safe Platform Chat
          </span>
        </div>

        {mentors.length === 0 ? (
          <div className="p-6 text-center bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              No mentors currently registered for {collegeName}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
              Are you an alumnus or current student? Apply to become a verified mentor on MentorConnect to guide upcoming applicants.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mentors.map((mentor) => (
              <div
                key={mentor.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 flex flex-col justify-between hover:border-indigo-400 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-base shadow-sm">
                      {mentor.displayName.slice(0, 1)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="font-bold text-sm text-slate-900 dark:text-white truncate">
                          {mentor.displayName}
                        </p>
                        {mentor.isVerified && (
                          <span className="text-blue-500 text-xs" title="Verified College Student/Alum">
                            ✓
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {mentor.degree || 'Degree'} {mentor.branch ? `• ${mentor.branch}` : ''}
                      </p>
                      {mentor.graduationYear && (
                        <p className="text-[11px] text-slate-400 dark:text-slate-500">
                          Class of {mentor.graduationYear}
                        </p>
                      )}
                    </div>
                  </div>

                  {mentor.headline && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 italic">
                      "{mentor.headline}"
                    </p>
                  )}

                  {mentor.badges && mentor.badges.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {mentor.badges.map((b, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded text-[10px] font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-4 mt-3 border-t border-slate-200 dark:border-slate-700/60">
                  <a
                    href={mentor.connectActionUrl}
                    className="w-full inline-flex items-center justify-center px-3 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm transition-colors"
                  >
                    Connect on Platform →
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── 2. Verified Student Insights ─────────────────────────────────────── */}
      <section className="bg-white dark:bg-slate-850 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-700/60">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>💬</span>
              <span>Verified Student Insights</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Structured 5-dimension experience survey answered only by verified enrolled students.
            </p>
          </div>

          <button
            onClick={() => setShowSubmitModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white dark:bg-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors shadow-sm"
          >
            <span>✍️</span>
            <span>Share Verified Insight</span>
          </button>
        </div>

        {reportSuccess && (
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs text-emerald-700 dark:text-emerald-300">
            ✓ {reportSuccess}
          </div>
        )}

        {/* N < 5 THRESHOLD PROTECTION BANNER */}
        {insights && !insights.hasSufficientResponses ? (
          <div className="p-6 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-2xl space-y-3">
            <div className="flex items-start gap-3">
              <span className="text-2xl">🛡️</span>
              <div>
                <h3 className="text-sm font-bold text-amber-900 dark:text-amber-200">
                  Statistical Integrity & Privacy Protection Active
                </h3>
                <p className="text-xs text-amber-800/90 dark:text-amber-300/90 mt-1 leading-relaxed">
                  We have received <strong>{insights.sampleSize}</strong> verified student response{insights.sampleSize === 1 ? '' : 's'}{' '}
                  (minimum <strong>{insights.thresholdRequired}</strong> required).
                </p>
                <p className="text-xs text-amber-800/80 dark:text-amber-300/80 mt-1 leading-relaxed">
                  To prevent de-anonymization of individual students and maintain strict statistical honesty,
                  numerical scores and reviews unlock only once at least 5 verified students submit feedback.
                </p>
              </div>
            </div>

            <div className="w-full bg-amber-200 dark:bg-amber-900/60 rounded-full h-2.5 mt-2">
              <div
                className="bg-amber-600 h-2.5 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (insights.sampleSize / 5) * 100)}%` }}
              ></div>
            </div>
            <p className="text-[11px] text-amber-700 dark:text-amber-400 text-right font-medium">
              {insights.sampleSize} of 5 verified reviews collected ({5 - insights.sampleSize} more needed to unlock)
            </p>
          </div>
        ) : insights?.aggregateRatings ? (
          /* N >= 5 UNLOCKED VIEW */
          <div className="space-y-6">
            {/* Aggregate Score Card */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-slate-800 dark:to-slate-800/80 border border-indigo-100 dark:border-slate-700 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="text-center md:text-left">
                <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 uppercase tracking-wide">
                  Verified Student Score (N = {insights.sampleSize})
                </span>
                <div className="flex items-baseline gap-2 mt-1 justify-center md:justify-start">
                  <span className="text-4xl font-black text-slate-900 dark:text-white">
                    {insights.aggregateRatings.overallScore}
                  </span>
                  <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">/ 5.0</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Calibrated across 5 operational dimensions
                </p>
              </div>

              {/* 5-Dimension Rating Bars */}
              <div className="flex-1 max-w-md w-full space-y-2 text-xs">
                {[
                  { label: 'Hostel Quality', val: insights.aggregateRatings.hostelQuality },
                  { label: 'Faculty Support', val: insights.aggregateRatings.facultySupport },
                  { label: 'Placement Reality', val: insights.aggregateRatings.placementReality },
                  { label: 'Campus Safety', val: insights.aggregateRatings.campusSafety },
                  { label: 'Cost Transparency', val: insights.aggregateRatings.costSurprises },
                ].map((dim) => (
                  <div key={dim.label} className="space-y-0.5">
                    <div className="flex justify-between font-medium text-slate-700 dark:text-slate-300">
                      <span>{dim.label}</span>
                      <span className="font-bold">{dim.val} / 5</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                      <div
                        className="bg-indigo-600 dark:bg-indigo-500 h-2 rounded-full"
                        style={{ width: `${(dim.val / 5) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Approved Reviews List */}
            {insights.approvedReviews && insights.approvedReviews.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Verified Student Reviews ({insights.approvedReviews.length})
                </h3>

                <div className="space-y-3">
                  {insights.approvedReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/40 dark:bg-slate-800/30 space-y-2"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 dark:text-white">
                            {rev.authorName}
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-semibold">
                            ✓ Verified Student
                          </span>
                          {rev.programName && (
                            <span className="hidden sm:inline text-slate-400">• {rev.programName}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <span>
                            {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                          <button
                            onClick={() => handleReport(rev.id)}
                            className="text-slate-400 hover:text-rose-600 transition-colors text-[11px]"
                            title="Report inaccurate or abusive feedback"
                          >
                            Flag / Report
                          </button>
                        </div>
                      </div>

                      {rev.reviewText && (
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed italic">
                          "{rev.reviewText}"
                        </p>
                      )}

                      <div className="flex flex-wrap gap-3 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <span>Hostel: <strong className="text-slate-700 dark:text-slate-200">{rev.hostelRating}/5</strong></span>
                        <span>Faculty: <strong className="text-slate-700 dark:text-slate-200">{rev.facultyRating}/5</strong></span>
                        <span>Placements: <strong className="text-slate-700 dark:text-slate-200">{rev.placementRealityRating}/5</strong></span>
                        <span>Safety: <strong className="text-slate-700 dark:text-slate-200">{rev.campusSafetyRating}/5</strong></span>
                        <span>Cost: <strong className="text-slate-700 dark:text-slate-200">{rev.costSurprisesRating}/5</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </section>

      {/* ── 3. Survey Submission Modal ────────────────────────────────────────── */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 max-w-lg w-full rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Submit Verified Student Insight
              </h3>
              <button
                onClick={() => setShowSubmitModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitInsight} className="space-y-4 text-xs">
              <p className="text-slate-500 dark:text-slate-400">
                Your feedback helps future applicants make honest, data-backed decisions.
                Ratings are calibrated on a 1 (Poor) to 5 (Exceptional) scale.
              </p>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Degree / Program Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. B.Tech Computer Science and Engineering"
                  value={programName}
                  onChange={(e) => setProgramName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              {/* Sliders */}
              {[
                { label: 'Hostel & Living Quality', val: hostelRating, set: setHostelRating },
                { label: 'Faculty Support & Teaching', val: facultyRating, set: setFacultyRating },
                { label: 'Placement Reality vs Marketing', val: placementRealityRating, set: setPlacementRealityRating },
                { label: 'Campus Safety & Culture', val: campusSafetyRating, set: setCampusSafetyRating },
                { label: 'Cost Transparency (No Hidden Fees)', val: costSurprisesRating, set: setCostSurprisesRating },
              ].map((field) => (
                <div key={field.label} className="space-y-1">
                  <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>{field.label}</span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">{field.val} / 5</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    step="1"
                    value={field.val}
                    onChange={(e) => field.set(Number(e.target.value))}
                    className="w-full cursor-pointer accent-indigo-600"
                  />
                </div>
              ))}

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Written Feedback (Optional — strictly moderated)
                </label>
                <textarea
                  rows={3}
                  placeholder="Share constructive feedback regarding academics, facilities, and campus reality..."
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              {/* DPDP Consent */}
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={displayAttributionConsent}
                    onChange={(e) => setDisplayAttributionConsent(e.target.checked)}
                    className="mt-0.5 accent-indigo-600"
                  />
                  <span className="text-[11px] text-slate-600 dark:text-slate-300 leading-tight">
                    <strong>DPDP Consent:</strong> I agree to publicly display my first name alongside this review.
                    If unchecked, my submission remains strictly anonymous while contributing to the college aggregate.
                  </span>
                </label>
              </div>

              {submitMessage && (
                <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  {submitMessage}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition-colors shadow-sm disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit Verified Insight'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
