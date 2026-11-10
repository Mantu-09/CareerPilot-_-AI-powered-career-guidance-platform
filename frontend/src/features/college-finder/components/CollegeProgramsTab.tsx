import React, { useState, useMemo } from 'react';
import {
  GraduationCap,
  Search,
  Filter,
  TrendingDown,
  TrendingUp,
  Minus,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Building2,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  FileText,
  Send,
} from 'lucide-react';
import { CollegeProgramItem } from '../types/collegeFinder.types';

interface CollegeProgramsTabProps {
  collegeId: string;
  collegeName: string;
  collegeWebsite?: string | null;
  programs: CollegeProgramItem[];
}

export const CollegeProgramsTab: React.FC<CollegeProgramsTabProps> = ({
  collegeId,
  collegeName,
  collegeWebsite,
  programs,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'all' | 'ug' | 'pg' | 'diploma' | 'integrated'>('all');
  const [expandedProgramId, setExpandedProgramId] = useState<string | null>(null);

  // Claim College Form State
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [claimName, setClaimName] = useState('');
  const [claimEmail, setClaimEmail] = useState('');
  const [claimDesignation, setClaimDesignation] = useState('');
  const [claimPhone, setClaimPhone] = useState('');
  const [claimEoaUrl, setClaimEoaUrl] = useState('');
  const [claimSubmitting, setClaimSubmitting] = useState(false);
  const [claimSuccess, setClaimSuccess] = useState<string | null>(null);
  const [claimError, setClaimError] = useState<string | null>(null);

  const filteredPrograms = useMemo(() => {
    return programs.filter((p) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.canonicalName && p.canonicalName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (p.specialization && p.specialization.toLowerCase().includes(searchQuery.toLowerCase()));

      const pLevel = (p.degreeLevel || 'ug').toLowerCase();
      const matchesLevel =
        levelFilter === 'all' ||
        (levelFilter === 'ug' && (pLevel === 'ug' || pLevel === 'under graduate')) ||
        (levelFilter === 'pg' && (pLevel === 'pg' || pLevel === 'post graduate')) ||
        (levelFilter === 'diploma' && pLevel === 'diploma') ||
        (levelFilter === 'integrated' && (pLevel === 'integrated' || pLevel === 'pg_integrated'));

      return matchesSearch && matchesLevel;
    });
  }, [programs, searchQuery, levelFilter]);

  const handleClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setClaimSubmitting(true);
    setClaimError(null);
    setClaimSuccess(null);

    try {
      const res = await fetch(`/api/v1/cf/colleges/${collegeId}/claim`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submitterName: claimName,
          submitterEmail: claimEmail,
          submitterDesignation: claimDesignation,
          submitterPhone: claimPhone,
          eoaDocumentUrl: claimEoaUrl,
          academicYear: '2025-26',
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit claim.');
      }

      setClaimSuccess('Claim submitted successfully! Our team will review the submitted EoA letter against your institutional domain.');
      setClaimName('');
      setClaimEmail('');
      setClaimDesignation('');
      setClaimPhone('');
      setClaimEoaUrl('');
    } catch (err: any) {
      setClaimError(err.message || 'Submission error');
    } finally {
      setClaimSubmitting(false);
    }
  };

  const getTrendBadge = (program: CollegeProgramItem) => {
    const history = program.intakeHistory;
    if (!history || history.length < 2) return null;

    const curr = history[0].intake;
    const prev = history[1].intake;

    if (curr < prev) {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800">
          <TrendingDown className="w-3.5 h-3.5" />
          Shrinking ({prev} → {curr})
        </span>
      );
    } else if (curr > prev) {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
          <TrendingUp className="w-3.5 h-3.5" />
          Growing ({prev} → {curr})
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
          <Minus className="w-3.5 h-3.5" />
          Steady ({curr} seats)
        </span>
      );
    }
  };

  return (
    <section className="bg-white dark:bg-slate-850 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
      {/* Header with Title and Claim Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            Programmes & Approved Seat Matrix
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real degrees, branches, approved intake, and historical seat trends verified from official JoSAA & AICTE EoA records.
          </p>
        </div>

        <button
          onClick={() => setShowClaimModal(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 border border-indigo-200 dark:border-indigo-800 transition"
        >
          <Building2 className="w-3.5 h-3.5" />
          Claim / Update Programmes
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search branches, specialisations (e.g. Computer Science, AI, Mechanical)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {(['all', 'ug', 'pg', 'integrated', 'diploma'] as const).map((lvl) => (
            <button
              key={lvl}
              onClick={() => setLevelFilter(lvl)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium uppercase transition ${
                levelFilter === lvl
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Programme Cards List */}
      {filteredPrograms.length > 0 ? (
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {filteredPrograms.map((p) => {
            const isClosed = p.status === 'closed';
            const isReduced = p.flags?.intake_reduced;
            const isNew = p.flags?.is_new_course;
            const isExpanded = expandedProgramId === p.id;
            const activeIntake = isClosed ? null : (p.intakeCurrent ?? p.intake);

            return (
              <div key={p.id} className="py-4.5 transition hover:bg-slate-50/50 dark:hover:bg-slate-800/20 px-2 rounded-xl">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                        {p.degreeLevel || 'UG'}
                      </span>

                      {/* Status Badges */}
                      {isClosed ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 px-2 py-0.5 rounded border border-rose-200 dark:border-rose-800">
                          <XCircle className="w-3.5 h-3.5" />
                          Programme Closed
                        </span>
                      ) : isNew ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Approved New Course
                        </span>
                      ) : null}

                      {/* Footnote Flags */}
                      {isReduced && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          {p.flags?.reduced_reason || 'Intake Reduced (30% Rule)'}
                        </span>
                      )}

                      {p.flags?.nri_approved && (
                        <span className="text-[11px] font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60 px-2 py-0.5 rounded">
                          NRI Quota Approved
                        </span>
                      )}

                      {getTrendBadge(p)}
                    </div>

                    <h3 className="font-bold text-slate-900 dark:text-white text-base">
                      {p.name}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mt-2">
                      {p.durationYears && <span>Duration: <strong className="text-slate-700 dark:text-slate-300">{p.durationYears} Years</strong></span>}
                      {p.affiliatingBody && (
                        <span>Affiliating Body: <strong className="text-slate-700 dark:text-slate-300">{p.affiliatingBody}</strong></span>
                      )}
                      {p.entranceExams && p.entranceExams.length > 0 && (
                        <span>Exams: <strong className="text-slate-700 dark:text-slate-300">{p.entranceExams.join(', ')}</strong></span>
                      )}
                    </div>
                  </div>

                  {/* Seat Intake Metric */}
                  <div className="text-left sm:text-right flex flex-col sm:items-end">
                    {isClosed ? (
                      <span className="text-xs font-semibold text-slate-400 italic">No active intake (Closed)</span>
                    ) : activeIntake ? (
                      <div>
                        <div className="text-base font-extrabold text-slate-900 dark:text-white">
                          {activeIntake.toLocaleString()} <span className="text-xs font-semibold text-slate-500">Seats</span>
                        </div>
                        {p.flags?.female_supernumerary_seats > 0 && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            +{p.flags?.female_supernumerary_seats} Female Supernumerary
                          </p>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">Intake not published</span>
                    )}

                    {/* History Expand Toggle */}
                    {p.intakeHistory && p.intakeHistory.length > 1 && (
                      <button
                        onClick={() => setExpandedProgramId(isExpanded ? null : p.id)}
                        className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        {isExpanded ? 'Hide Trends' : 'View Seat History'}
                        {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </button>
                    )}
                  </div>
                </div>

                {/* Expanded Multi-Year Intake History */}
                {isExpanded && p.intakeHistory && (
                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 p-3 rounded-lg">
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Approved Intake Trends Across Academic Years:</p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {p.intakeHistory.map((h, i) => (
                        <div key={i} className="bg-white dark:bg-slate-800 p-2 rounded border border-slate-200 dark:border-slate-700">
                          <p className="text-[11px] text-slate-500 font-medium">{h.academicYear}</p>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">{h.intake} seats</p>
                          {h.status && h.status !== 'approved' && (
                            <span className="text-[10px] uppercase font-bold text-rose-600">{h.status}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12">
          <GraduationCap className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            No programmes match your current filter criteria.
          </p>
        </div>
      )}

      {/* Claim Modal */}
      {showClaimModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-850 w-full max-w-lg rounded-2xl p-6 shadow-xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-900 dark:text-white text-base">Claim & Update {collegeName}</h3>
              </div>
              <button
                onClick={() => setShowClaimModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg leading-none"
              >
                &times;
              </button>
            </div>

            {claimSuccess ? (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-xl text-emerald-800 dark:text-emerald-200 text-sm">
                <CheckCircle2 className="w-5 h-5 mb-1 text-emerald-600" />
                {claimSuccess}
                <button
                  onClick={() => setShowClaimModal(false)}
                  className="mt-4 w-full py-2 bg-emerald-600 text-white rounded-lg font-semibold text-xs"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleClaimSubmit} className="space-y-3.5">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Institutional representatives can submit current approved EoA letters. Submissions are verified via your institutional domain.
                </p>

                {claimError && (
                  <div className="p-3 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 rounded-lg text-rose-700 dark:text-rose-300 text-xs">
                    {claimError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Your Full Name *</label>
                  <input
                    type="text"
                    required
                    value={claimName}
                    onChange={(e) => setClaimName(e.target.value)}
                    placeholder="e.g. Dr. Rajesh Sharma"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Official Institutional Email *</label>
                  <input
                    type="email"
                    required
                    value={claimEmail}
                    onChange={(e) => setClaimEmail(e.target.value)}
                    placeholder="e.g. registrar@mitcorer.edu.in"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                  <span className="text-[11px] text-slate-400 mt-0.5 block">
                    Must belong to an official domain or match college website ({collegeWebsite || 'academic TLD'}).
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Designation *</label>
                    <input
                      type="text"
                      required
                      value={claimDesignation}
                      onChange={(e) => setClaimDesignation(e.target.value)}
                      placeholder="e.g. Principal / Registrar"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Contact Phone</label>
                    <input
                      type="tel"
                      value={claimPhone}
                      onChange={(e) => setClaimPhone(e.target.value)}
                      placeholder="+91..."
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">AICTE EoA Document URL *</label>
                  <input
                    type="url"
                    required
                    value={claimEoaUrl}
                    onChange={(e) => setClaimEoaUrl(e.target.value)}
                    placeholder="https://your-college.edu.in/approvals/eoa-2025-26.pdf"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="pt-3 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowClaimModal(false)}
                    className="px-4 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={claimSubmitting}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {claimSubmitting ? 'Submitting...' : 'Submit Claim'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
