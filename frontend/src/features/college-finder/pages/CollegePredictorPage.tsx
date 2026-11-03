import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Brain,
  Search,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  TrendingDown,
  Minus,
  AlertTriangle,
  ArrowLeft,
  Loader2,
  Building2,
  MapPin,
  ChevronRight,
  Info,
  SlidersHorizontal,
} from 'lucide-react';
import {
  getPredictorExams,
  predictAdmission,
} from '../services/collegeFinderApi';
import {
  PredictorInput,
  PredictorResponseData,
  PredictorResultItem,
} from '../types/collegeFinder.types';
import { TrustBanner } from '../components/TrustBanner';
import toast from 'react-hot-toast';

const INDIAN_STATES = [
  'Delhi', 'Maharashtra', 'Karnataka', 'Tamil Nadu', 'Uttar Pradesh',
  'Telangana', 'West Bengal', 'Gujarat', 'Kerala', 'Rajasthan',
  'Punjab', 'Madhya Pradesh', 'Haryana', 'Bihar', 'Odisha',
  'Andhra Pradesh', 'Assam', 'Uttarakhand', 'Jharkhand', 'Himachal Pradesh'
];

export const CollegePredictorPage: React.FC = () => {
  const [exams, setExams] = useState<string[]>(['JEE Main', 'JEE Advanced', 'NEET', 'MHT-CET']);
  const [loadingExams, setLoadingExams] = useState(true);

  // Form State
  const [exam, setExam] = useState('JEE Main');
  const [rank, setRank] = useState<number | ''>(25000);
  const [category, setCategory] = useState('general');
  const [homeState, setHomeState] = useState('Delhi');
  const [genderPool, setGenderPool] = useState<'Gender-Neutral' | 'Female-only'>('Gender-Neutral');
  const [quota, setQuota] = useState('');
  const [branchKeyword, setBranchKeyword] = useState('');

  // Prediction State
  const [loading, setLoading] = useState(false);
  const [predictionData, setPredictionData] = useState<PredictorResponseData | null>(null);
  const [activeBucketTab, setActiveBucketTab] = useState<'all' | 'safe' | 'target' | 'reach'>('all');
  const [error, setError] = useState<string | null>(null);

  // Load available exams
  useEffect(() => {
    getPredictorExams()
      .then((data) => {
        if (data.exams && data.exams.length > 0) {
          setExams(data.exams);
          setExam(data.exams[0]);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingExams(false));
  }, []);

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rank || Number(rank) <= 0) {
      toast.error('Please enter a valid rank');
      return;
    }

    setLoading(true);
    setError(null);

    const input: PredictorInput = {
      exam,
      rank: Number(rank),
      category,
      homeState,
      genderPool,
      quota: quota || undefined,
      branchKeywords: branchKeyword.trim() ? [branchKeyword.trim()] : undefined,
    };

    try {
      const res = await predictAdmission(input);
      setPredictionData(res);
      window.scrollTo({ top: 400, behavior: 'smooth' });
    } catch (err: any) {
      setError(err.message || 'Admission prediction failed');
    } finally {
      setLoading(false);
    }
  };

  const getTrendBadge = (trend: 'up' | 'down' | 'flat' | 'insufficient_data') => {
    if (trend === 'up') {
      return (
        <span
          className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded-full border border-rose-200 dark:border-rose-800"
          title="Cutoff ranks closing earlier (competition increasing)"
        >
          <TrendingUp className="w-3 h-3" /> Cutoff Rising
        </span>
      );
    }
    if (trend === 'down') {
      return (
        <span
          className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800"
          title="Cutoff ranks easing (competition relaxed)"
        >
          <TrendingDown className="w-3 h-3" /> Cutoff Easing
        </span>
      );
    }
    if (trend === 'flat') {
      return (
        <span
          className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full"
          title="Cutoffs stable within 3% range"
        >
          <Minus className="w-3 h-3" /> Stable Trend
        </span>
      );
    }
    return (
      <span className="text-[11px] text-slate-400 italic">Historical data limited</span>
    );
  };

  const renderResultCard = (item: PredictorResultItem) => {
    const isSafe = item.bucket === 'safe';
    const isTarget = item.bucket === 'target';

    const bucketColor = isSafe
      ? 'border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/20 dark:bg-emerald-950/10'
      : isTarget
      ? 'border-indigo-200 dark:border-indigo-800/80 bg-indigo-50/20 dark:bg-indigo-950/10'
      : 'border-purple-200 dark:border-purple-800/80 bg-purple-50/20 dark:bg-purple-950/10';

    const badgeLabel = isSafe ? 'Safe Option' : isTarget ? 'Target Match' : 'Reach Option';
    const badgeCls = isSafe
      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
      : isTarget
      ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
      : 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300';

    return (
      <article
        key={item.id}
        className={`p-5 rounded-2xl border ${bucketColor} shadow-sm space-y-3 flex flex-col justify-between`}
      >
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold uppercase ${badgeCls}`}>
              {badgeLabel}
            </span>
            {getTrendBadge(item.trend)}
          </div>

          <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
            <Link to={`/colleges/${item.college.slug}`} className="hover:text-indigo-600">
              {item.college.name}
            </Link>
          </h3>

          <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            <span>{item.college.city ? `${item.college.city}, ` : ''}{item.college.state}</span>
          </p>

          <div className="mt-3 p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/60 text-xs space-y-1">
            <p className="font-bold text-indigo-600 dark:text-indigo-400">
              {item.programme}
            </p>
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 pt-1">
              <span>Closing Rank:</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white">
                #{item.closingRank.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-500 text-[11px]">
              <span>Round &amp; Category:</span>
              <span>Round {item.round} • {item.seatCategory} ({item.quota})</span>
            </div>
          </div>
        </div>

        <div className="pt-2 text-[11px] text-slate-400 italic">
          {item.calculation_explanation}
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 pb-20">
      <Helmet>
        <title>College Predictor &amp; Cutoff Probability Engine | CareerPilot</title>
        <meta
          name="description"
          content="Predict your admission chances in engineering and medical colleges based on verified closing ranks from JoSAA, CSAB, and State counseling authorities."
        />
        <link rel="canonical" href="https://careerpilot.software/colleges/predictor" />
      </Helmet>

      {/* Header */}
      <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 text-white px-4 sm:px-6 py-10 shadow-sm">
        <div className="max-w-7xl mx-auto space-y-4">
          <Link to="/colleges" className="text-xs text-indigo-300 hover:underline flex items-center gap-1 font-semibold">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Directory
          </Link>
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 mb-2">
              <Brain className="w-3.5 h-3.5" />
              Verified Cutoff Matching
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              College Predictor Engine
            </h1>
            <p className="text-sm text-slate-300 mt-2">
              Enter your exam rank and category to generate personalized Safe, Target, and Reach probability buckets calculated from official closing cutoffs.
            </p>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <TrustBanner />

        {/* Input Form */}
        <section className="bg-white dark:bg-slate-850 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-indigo-600" />
            Enter Your Academic &amp; Counseling Profile
          </h2>

          <form onSubmit={handlePredict} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Exam */}
              <div>
                <label htmlFor="predictor-exam" className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Entrance Exam
                </label>
                <select
                  id="predictor-exam"
                  value={exam}
                  onChange={(e) => setExam(e.target.value)}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold"
                >
                  {exams.map((ex) => (
                    <option key={ex} value={ex}>
                      {ex}
                    </option>
                  ))}
                </select>
              </div>

              {/* Rank */}
              <div>
                <label htmlFor="predictor-rank" className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Your Overall Rank
                </label>
                <input
                  id="predictor-rank"
                  type="number"
                  value={rank}
                  onChange={(e) => setRank(e.target.value ? parseInt(e.target.value, 10) : '')}
                  placeholder="e.g. 25000"
                  required
                  min={1}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold"
                />
              </div>

              {/* Category */}
              <div>
                <label htmlFor="predictor-category" className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Seat Category
                </label>
                <select
                  id="predictor-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold"
                >
                  <option value="general">General (Open / OPEN)</option>
                  <option value="obc">OBC-NCL</option>
                  <option value="ews">GEN-EWS</option>
                  <option value="sc">SC</option>
                  <option value="st">ST</option>
                </select>
              </div>

              {/* Home State */}
              <div>
                <label htmlFor="predictor-home-state" className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Home State (Domicile)
                </label>
                <select
                  id="predictor-home-state"
                  value={homeState}
                  onChange={(e) => setHomeState(e.target.value)}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              {/* Gender Pool */}
              <div>
                <label htmlFor="predictor-gender-pool" className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Gender Pool
                </label>
                <select
                  id="predictor-gender-pool"
                  value={genderPool}
                  onChange={(e) => setGenderPool(e.target.value as any)}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold"
                >
                  <option value="Gender-Neutral">Gender-Neutral</option>
                  <option value="Female-only">Female-only</option>
                </select>
              </div>

              {/* Branch Filter Keyword */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Target Branch / Stream (Optional)
                </label>
                <input
                  type="text"
                  value={branchKeyword}
                  onChange={(e) => setBranchKeyword(e.target.value)}
                  placeholder="e.g. Computer Science, Mechanical..."
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold text-sm rounded-xl shadow-md transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Matching Cutoffs...</span>
                </>
              ) : (
                <>
                  <Brain className="w-4 h-4" />
                  <span>Predict My Colleges</span>
                </>
              )}
            </button>
          </form>
        </section>

        {/* Prediction Results Area */}
        {predictionData && (
          <section className="space-y-6 animate-fadeIn">
            {/* Prominent Mandatory Disclaimer (Prompt 11 Requirement) */}
            <div
              data-testid="predictor-disclaimer-banner"
              className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs sm:text-sm flex items-start gap-3 shadow-sm"
            >
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold text-sm mb-0.5">Important Counseling Disclaimer</p>
                <p className="leading-relaxed">
                  {predictionData.disclaimer ||
                    'Cutoffs change every year and round based on candidate volume, seat matrix adjustments, and exam difficulty. This is a statistical estimate calculated from historical records, not an admission guarantee.'}
                </p>
              </div>
            </div>

            {/* When No Data Available for Exam (Prompt 11 Requirement) */}
            {predictionData.not_available ? (
              <div
                data-testid="predictor-not-available"
                className="p-8 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-3xl text-center max-w-lg mx-auto shadow-sm space-y-3"
              >
                <Info className="w-10 h-10 text-indigo-500 mx-auto" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  No Cutoff Records for {predictionData.exam || exam}
                </h3>
                <p className="text-xs text-slate-500">
                  We strictly report verified facts and do not guess. Cutoff data is currently available for:
                </p>
                <div className="flex flex-wrap justify-center gap-1.5 pt-2">
                  {(predictionData.available_exams || exams).map((ex) => (
                    <span
                      key={ex}
                      className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 rounded-lg text-xs font-semibold"
                    >
                      {ex}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Summary Metrics */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-center">
                    <span className="text-xs font-semibold text-slate-400">Total Viable Options</span>
                    <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                      {predictionData.summary.total_viable}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center">
                    <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">Safe Options</span>
                    <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                      {predictionData.summary.safe_count}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-center">
                    <span className="text-xs font-semibold text-indigo-800 dark:text-indigo-300">Target Matches</span>
                    <p className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1">
                      {predictionData.summary.target_count}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-center">
                    <span className="text-xs font-semibold text-purple-800 dark:text-purple-300">Reach Options</span>
                    <p className="text-2xl font-black text-purple-600 dark:text-purple-400 mt-1">
                      {predictionData.summary.reach_count}
                    </p>
                  </div>
                </div>

                {/* Filter Tabs for Buckets */}
                <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                  {(
                    [
                      { id: 'all', label: `All Viable (${predictionData.summary.total_viable})` },
                      { id: 'safe', label: `Safe (${predictionData.summary.safe_count})` },
                      { id: 'target', label: `Target (${predictionData.summary.target_count})` },
                      { id: 'reach', label: `Reach (${predictionData.summary.reach_count})` },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveBucketTab(tab.id)}
                      className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                        activeBucketTab === tab.id
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Columns View */}
                {activeBucketTab === 'all' ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Safe Column */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between pb-2 border-b-2 border-emerald-500">
                        <span className="font-extrabold text-sm text-emerald-700 dark:text-emerald-400">
                          Safe Options ({predictionData.summary.safe_count})
                        </span>
                        <span className="text-[11px] text-slate-400 font-medium">Rank &le; 0.85x Cutoff</span>
                      </div>
                      <div className="space-y-3">
                        {predictionData.buckets.safe.map(renderResultCard)}
                        {predictionData.buckets.safe.length === 0 && (
                          <p className="text-xs text-slate-400 italic py-4">No safe options in range</p>
                        )}
                      </div>
                    </div>

                    {/* Target Column */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between pb-2 border-b-2 border-indigo-500">
                        <span className="font-extrabold text-sm text-indigo-700 dark:text-indigo-400">
                          Target Options ({predictionData.summary.target_count})
                        </span>
                        <span className="text-[11px] text-slate-400 font-medium">Rank &le; 1.05x Cutoff</span>
                      </div>
                      <div className="space-y-3">
                        {predictionData.buckets.target.map(renderResultCard)}
                        {predictionData.buckets.target.length === 0 && (
                          <p className="text-xs text-slate-400 italic py-4">No target options in range</p>
                        )}
                      </div>
                    </div>

                    {/* Reach Column */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between pb-2 border-b-2 border-purple-500">
                        <span className="font-extrabold text-sm text-purple-700 dark:text-purple-400">
                          Reach Options ({predictionData.summary.reach_count})
                        </span>
                        <span className="text-[11px] text-slate-400 font-medium">Rank &le; 1.25x Cutoff</span>
                      </div>
                      <div className="space-y-3">
                        {predictionData.buckets.reach.map(renderResultCard)}
                        {predictionData.buckets.reach.length === 0 && (
                          <p className="text-xs text-slate-400 italic py-4">No reach options in range</p>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {predictionData.buckets[activeBucketTab]?.map(renderResultCard)}
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
};

export default CollegePredictorPage;
