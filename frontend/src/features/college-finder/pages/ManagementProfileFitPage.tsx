import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Briefcase,
  GraduationCap,
  Scale,
  Sparkles,
  ArrowLeft,
  Building2,
  TrendingUp,
  AlertTriangle,
  Info,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Award,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import {
  evaluateManagementProfileFit,
  getManagementProfiles,
} from '../services/collegeFinderApi';
import { TrustBanner } from '../components/TrustBanner';
import toast from 'react-hot-toast';

export const ManagementProfileFitPage: React.FC = () => {
  // Candidate form state
  const [examCode, setExamCode] = useState<'CAT' | 'XAT'>('CAT');
  const [catPercentile, setCatPercentile] = useState<number | ''>(98.5);
  const [varcPercentile, setVarcPercentile] = useState<number | ''>(96.0);
  const [dilrPercentile, setDilrPercentile] = useState<number | ''>(97.0);
  const [qaPercentile, setQaPercentile] = useState<number | ''>(95.0);
  const [workExMonths, setWorkExMonths] = useState<number | ''>(24);
  const [graduationStream, setGraduationStream] = useState<string>('Engineering');
  const [graduationPercentage, setGraduationPercentage] = useState<number | ''>(82.0);
  const [category, setCategory] = useState<string>('OPEN');

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [summary, setSummary] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleEvaluate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!catPercentile || Number(catPercentile) <= 0 || Number(catPercentile) > 100) {
      toast.error('Please enter a valid overall percentile between 0 and 100');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await evaluateManagementProfileFit({
        catPercentile: Number(catPercentile),
        varcPercentile: varcPercentile ? Number(varcPercentile) : null,
        dilrPercentile: dilrPercentile ? Number(dilrPercentile) : null,
        qaPercentile: qaPercentile ? Number(qaPercentile) : null,
        workExMonths: Number(workExMonths || 0),
        graduationStream,
        graduationPercentage: graduationPercentage ? Number(graduationPercentage) : null,
        category,
        examCode,
      });

      setResults(response.results || []);
      setSummary(response.summary || null);
    } catch (err: any) {
      setError(err.message || 'Failed to evaluate management profile fit');
      toast.error(err.message || 'Evaluation error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleEvaluate();
  }, [examCode]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 pb-20">
      <Helmet>
        <title>MBA &amp; B-School Profile-Fit Analyzer | CareerPilot</title>
        <meta
          name="description"
          content="Compare your CAT / XAT percentile, work experience, and academic diversity against published IIM class profiles and shortlisting thresholds."
        />
      </Helmet>

      {/* Header */}
      <div className="bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white px-4 sm:px-6 py-10 shadow-sm">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <Link to="/colleges?stream=Management" className="text-xs text-indigo-300 hover:underline flex items-center gap-1 font-semibold">
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Management Colleges
            </Link>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 text-amber-300 text-xs font-bold rounded-xl border border-amber-500/30">
              <ShieldCheck className="w-3.5 h-3.5" />
              Honest Decision Standard
            </span>
          </div>

          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 mb-2">
              <Briefcase className="w-3.5 h-3.5" />
              Management Admissions Intelligence
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              B-School Class Profile &amp; Shortlist Fit
            </h1>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">
              Why no admission probability? Premier Indian B-schools (IIMs, XLRI, FMS) evaluate applicants using multi-factor composite scoring (Interview 30–50%, Academics 15–30%, Work-Ex 10–15%, Diversity 5–10%). A probability calculated from CAT percentile alone is statistically groundless. We show published shortlisting thresholds and class profile distributions instead.
            </p>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <TrustBanner />

        {/* Input Form */}
        <section className="bg-white dark:bg-slate-850 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-indigo-600" />
              Your Candidate Profile
            </h2>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Exam:</span>
              <button
                type="button"
                onClick={() => setExamCode('CAT')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  examCode === 'CAT'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                CAT (IIMs)
              </button>
              <button
                type="button"
                onClick={() => setExamCode('XAT')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  examCode === 'XAT'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                XAT (XLRI)
              </button>
            </div>
          </div>

          <form onSubmit={handleEvaluate} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Overall Percentile */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Overall {examCode} Percentile *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={catPercentile}
                  onChange={(e) => setCatPercentile(e.target.value === '' ? '' : parseFloat(e.target.value))}
                  placeholder="e.g. 98.50"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                  required
                />
              </div>

              {/* VARC Percentile */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  VARC / VALR Percentile
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={varcPercentile}
                  onChange={(e) => setVarcPercentile(e.target.value === '' ? '' : parseFloat(e.target.value))}
                  placeholder="e.g. 96.00"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              {/* DILR Percentile */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  DILR / DM Percentile
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={dilrPercentile}
                  onChange={(e) => setDilrPercentile(e.target.value === '' ? '' : parseFloat(e.target.value))}
                  placeholder="e.g. 97.00"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              {/* QA Percentile */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  QA Percentile
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={qaPercentile}
                  onChange={(e) => setQaPercentile(e.target.value === '' ? '' : parseFloat(e.target.value))}
                  placeholder="e.g. 95.00"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Work Experience */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Work Experience (Months)
                </label>
                <input
                  type="number"
                  min="0"
                  max="120"
                  value={workExMonths}
                  onChange={(e) => setWorkExMonths(e.target.value === '' ? '' : parseInt(e.target.value, 10))}
                  placeholder="e.g. 24"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">0 for freshers</span>
              </div>

              {/* Graduation Stream */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Undergraduate Stream
                </label>
                <select
                  value={graduationStream}
                  onChange={(e) => setGraduationStream(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="Engineering">Engineering / Tech</option>
                  <option value="Commerce">Commerce / Economics</option>
                  <option value="Arts">Arts / Humanities</option>
                  <option value="Science">Science (Non-Engineering)</option>
                  <option value="Medicine">Medicine / Healthcare</option>
                  <option value="Law">Law</option>
                  <option value="Other">Other</option>
                </select>
                <span className="text-[10px] text-slate-400 mt-1 block">Affects academic diversity points</span>
              </div>

              {/* Graduation Score */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Graduation Marks (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="40"
                  max="100"
                  value={graduationPercentage}
                  onChange={(e) => setGraduationPercentage(e.target.value === '' ? '' : parseFloat(e.target.value))}
                  placeholder="e.g. 82.5"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              {/* Reservation Category */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="OPEN">General / Open</option>
                  <option value="NC-OBC">NC-OBC (Central List)</option>
                  <option value="EWS">GEN-EWS</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold rounded-xl text-sm transition-all shadow-md flex items-center gap-2"
              >
                {loading ? 'Evaluating Fit...' : 'Evaluate Profile Fit'}
                <Sparkles className="w-4 h-4" />
              </button>
            </div>
          </form>
        </section>

        {/* Educational Policy Notice */}
        <div className="p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-xs sm:text-sm text-amber-900 dark:text-amber-200 flex items-start gap-3">
          <Info className="w-5 h-5 flex-shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">Understanding Shortlisting Cutoffs vs Admission</p>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              Meeting the published cutoff only qualifies a candidate to be considered for an interview call (shortlisting stage). Final selection depends on the institute's composite score formula. Minimum thresholds shown below are official minimums; actual shortlist percentiles for general engineers are typically higher.
            </p>
          </div>
        </div>

        {/* Results Overview */}
        {summary && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
              <span className="text-xs text-slate-500 font-semibold">Institutes Evaluated</span>
              <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{summary.total_evaluated}</p>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 shadow-sm text-center">
              <span className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold">Shortlist Threshold Met</span>
              <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{summary.eligible_for_shortlist}</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm text-center col-span-2 sm:col-span-1">
              <span className="text-xs text-slate-500 font-semibold">Below Shortlist Cutoff</span>
              <p className="text-2xl font-black text-slate-700 dark:text-slate-300 mt-1">{summary.below_threshold}</p>
            </div>
          </div>
        )}

        {/* Results Grid */}
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Target B-Schools &amp; Class Profile Fit
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {results.map((res) => {
              const meetsAll = res.meetsOverallThreshold && res.meetsSectionalThreshold;
              return (
                <div
                  key={`${res.collegeId}-${res.academicYear}`}
                  className={`p-6 rounded-3xl border shadow-sm space-y-4 transition-all ${
                    meetsAll
                      ? 'bg-white dark:bg-slate-850 border-slate-200 dark:border-slate-800'
                      : 'bg-slate-50/70 dark:bg-slate-900/40 border-slate-200/80 dark:border-slate-800/80 opacity-90'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                          {res.academicYear}
                        </span>
                        {res.latestNirfRank && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                            NIRF #{res.latestNirfRank} Management
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            res.fitTier === 'Strong Profile Match'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : res.fitTier === 'Competitive / Viable'
                                ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                                : res.fitTier === 'Threshold Met / Low Fit'
                                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                  : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                          }`}
                        >
                          {res.fitTier}
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                        {res.collegeName}
                      </h4>
                      <p className="text-xs text-slate-500 font-medium">{res.programName}</p>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Min Overall</span>
                      <span className="text-lg font-black text-slate-900 dark:text-white">
                        {res.minOverallPercentile}%ile
                      </span>
                    </div>
                  </div>

                  {/* Threshold Status Banner */}
                  <div
                    className={`p-3 rounded-2xl flex items-center justify-between text-xs font-semibold ${
                      meetsAll
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-900/50'
                        : 'bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 border border-rose-200 dark:border-rose-900/50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {meetsAll ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                      )}
                      <span>
                        {meetsAll
                          ? 'Meets minimum shortlisting cutoff'
                          : 'Below minimum cutoff for interview call'}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 italic">
                      shortlisting threshold, not an admission guarantee
                    </span>
                  </div>

                  {/* Sectional Cutoffs Checklist */}
                  <div className="grid grid-cols-3 gap-2 text-[11px] p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                    <div>
                      <span className="text-slate-400 block font-semibold">VARC</span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                        {res.sectionalDetails.varc.candidate ?? '—'} / {res.sectionalDetails.varc.min ?? '—'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-semibold">DILR</span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                        {res.sectionalDetails.dilr.candidate ?? '—'} / {res.sectionalDetails.dilr.min ?? '—'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-semibold">QA</span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                        {res.sectionalDetails.qa.candidate ?? '—'} / {res.sectionalDetails.qa.min ?? '—'}
                      </span>
                    </div>
                  </div>

                  {/* Class Profile Comparison */}
                  <div className="space-y-2 text-xs">
                    <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Scale className="w-3.5 h-3.5 text-indigo-500" />
                      Class Profile Comparison
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                      <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
                        <span className="text-slate-400 block">Batch Median Work-Ex</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {res.classProfile.medianWorkExMonths} mos (IQR: {res.classProfile.workEx25thPercentile}-{res.classProfile.workEx75thPercentile})
                        </span>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
                        <span className="text-slate-400 block">Non-Engineers</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {res.classProfile.academicDiversityPct}% of batch
                        </span>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
                        <span className="text-slate-400 block">Women Representation</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {res.classProfile.genderDiversityPct}% of batch
                        </span>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Work experience status: <strong className="text-slate-800 dark:text-slate-200">{res.workExAssessment.category}</strong>. {res.academicDiversityAdvantage.note}
                    </p>
                  </div>

                  {/* Placements & Intake from Phase 6 & Phase 8 */}
                  {res.placementOverview && (
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                        Median CTC: <strong className="text-slate-900 dark:text-white font-mono font-bold">₹{((res.placementOverview.medianSalaryInr || 0) / 100000).toFixed(1)} LPA</strong>
                      </span>
                      {res.aicteIntake && (
                        <span>Intake: <strong className="text-slate-900 dark:text-white">{res.aicteIntake} seats</strong></span>
                      )}
                    </div>
                  )}

                  <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Source: {res.sourceName}</span>
                    <Link
                      to={`/colleges/${res.collegeId}`}
                      className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline inline-flex items-center gap-0.5"
                    >
                      View College Profile <ChevronRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ManagementProfileFitPage;
