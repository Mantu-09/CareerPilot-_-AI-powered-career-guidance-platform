import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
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
  X,
  Scale,
  HelpCircle,
  CheckCircle2,
  Activity,
  BookOpen,
} from 'lucide-react';
import {
  getPredictorExams,
  predictAdmission,
} from '../services/collegeFinderApi';
import {
  PredictorInput,
  PredictorResponseData,
  PredictorResultItem,
  PredictorV2ResultItem,
  ProbabilityBand,
} from '../types/collegeFinder.types';
import { TrustBanner } from '../components/TrustBanner';
import toast from 'react-hot-toast';

const INDIAN_STATES = [
  'Delhi', 'Maharashtra', 'Karnataka', 'Tamil Nadu', 'Uttar Pradesh',
  'Telangana', 'West Bengal', 'Gujarat', 'Kerala', 'Rajasthan',
  'Punjab', 'Madhya Pradesh', 'Haryana', 'Bihar', 'Odisha',
  'Andhra Pradesh', 'Assam', 'Uttarakhand', 'Jharkhand', 'Himachal Pradesh'
];

export const EXAM_GUIDE_MAP: Record<string, { slug: string; name: string }> = {
  'JEE-Main': { slug: 'jee-main', name: 'JEE Main Preparation Guide' },
  'JEE-Advanced': { slug: 'jee-advanced', name: 'JEE Advanced Preparation Guide' },
  'NEET-UG': { slug: 'neet-ug', name: 'NEET UG Preparation Guide' },
  'GATE': { slug: 'gate', name: 'GATE Scoring & Pattern Guide' },
  'CAT': { slug: 'cat', name: 'CAT MBA Blueprint & IIM Criteria' },
  'CLAT': { slug: 'clat', name: 'CLAT Law Entrance Guide' },
  'CUET': { slug: 'cuet-ug', name: 'CUET UG Blueprint & Cutoffs' },
  'WBJEE': { slug: 'wbjee', name: 'WBJEE Engineering Guide' },
  'BITSAT': { slug: 'bitsat', name: 'BITSAT Admission Guide' },
};

export const CollegePredictorPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [exams, setExams] = useState<string[]>([
    'JEE-Main',
    'JEE-Advanced',
    'NEET-UG',
    'MHT-CET',
    'KCET',
    'TNEA',
    'WBJEE',
    'UPTAC',
    'CLAT',
    'AILET',
    'CUET',
  ]);
  const [loadingExams, setLoadingExams] = useState(true);
  const [josaaMeta, setJosaaMeta] = useState<{ years: number[]; retrievalDate: string } | null>(null);

  // Form State
  const [exam, setExam] = useState(() => {
    const p = searchParams.get('exam');
    if (p) {
      const match = ['JEE-Main', 'JEE-Advanced', 'NEET-UG', 'MHT-CET', 'KCET', 'TNEA', 'WBJEE', 'UPTAC', 'CLAT', 'AILET', 'CUET']
        .find(e => e.toLowerCase() === p.toLowerCase());
      if (match) return match;
    }
    return 'JEE-Main';
  });
  const [rank, setRank] = useState<number | ''>(25000);
  const [score, setScore] = useState<number | ''>(192.5);
  const [categoryRank, setCategoryRank] = useState<number | ''>('');
  const [category, setCategory] = useState('OPEN');
  const [homeState, setHomeState] = useState('Maharashtra');
  const [genderPool, setGenderPool] = useState<'Gender-Neutral' | 'Female-only'>('Gender-Neutral');
  const [neetQuotaType, setNeetQuotaType] = useState<'15% All India Quota (AIQ)' | '85% State Quota'>('15% All India Quota (AIQ)');
  const [mhtQuotaType, setMhtQuotaType] = useState<'Home University' | 'Other than Home University' | 'All India'>('Home University');
  const [kcetHkQuota, setKcetHkQuota] = useState(false);
  const [branchKeyword, setBranchKeyword] = useState('');
  const [sortBy, setSortBy] = useState<'chance' | 'nirf' | 'rank'>('chance');

  // Prediction State
  const [loading, setLoading] = useState(false);
  const [predictionData, setPredictionData] = useState<PredictorResponseData | null>(null);
  const [activeBandFilter, setActiveBandFilter] = useState<'all' | ProbabilityBand>('all');
  const [selectedDrawerItem, setSelectedDrawerItem] = useState<PredictorV2ResultItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cutoffDataUnavailable, setCutoffDataUnavailable] = useState(false);

  // Load available exams
  useEffect(() => {
    let active = true;
    getPredictorExams()
      .then((data) => {
        if (!active) return;
        const examRows = Array.isArray(data?.exams) ? data.exams : [];
        const hasPopulatedExam =
          examRows.length > 0 &&
          examRows.some((e: any) => typeof e === 'string' || typeof e?.total_records !== 'number' || e.total_records > 0);
        if (hasPopulatedExam) {
          setCutoffDataUnavailable(false);
          const examNames = examRows.map((e: any) => (typeof e === 'string' ? e : e.exam));
          setExams(examNames);
          const p = searchParams.get('exam');
          if (p) {
            const match = examNames.find(e => e.toLowerCase() === p.toLowerCase());
            if (match) {
              setExam(match);
              return;
            }
          }
          if (!examNames.includes(exam)) {
            setExam(examNames[0]);
          }
        } else {
          setCutoffDataUnavailable(true);
        }
        if (data?.josaa_metadata) {
          setJosaaMeta({
            years: data.josaa_metadata.years,
            retrievalDate: data.josaa_metadata.retrieval_date,
          });
        }
      })
      .catch(() => {
        if (active) setCutoffDataUnavailable(true);
      })
      .finally(() => {
        if (active) setLoadingExams(false);
      });
    return () => {
      active = false;
    };
  }, [searchParams]);

  // Sync exam param if URL changes
  useEffect(() => {
    const p = searchParams.get('exam');
    if (p && exams.length > 0) {
      const match = exams.find(e => e.toLowerCase() === p.toLowerCase());
      if (match) {
        setExam(match);
      }
    }
  }, [searchParams, exams]);

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    const isScoreExam = exam === 'TNEA';
    if (isScoreExam) {
      if (score === '' || Number(score) < 0 || Number(score) > 200) {
        toast.error('Please enter a valid aggregate score between 0 and 200');
        return;
      }
    } else {
      if (!rank || Number(rank) <= 0) {
        toast.error('Please enter a valid rank');
        return;
      }
    }

    setLoading(true);
    setError(null);

    const input: PredictorInput = {
      exam,
      rank: isScoreExam ? undefined : Number(rank),
      score: isScoreExam ? Number(score) : undefined,
      rankKind: isScoreExam ? 'score' : 'rank',
      categoryRank: categoryRank ? Number(categoryRank) : undefined,
      category,
      homeState,
      genderPool,
      stateQuota: exam === 'NEET-UG' && neetQuotaType === '85% State Quota' ? 'State Quota 85%' : undefined,
      homeUniversity: exam === 'MHT-CET' ? mhtQuotaType : undefined,
      subReservations: exam === 'KCET' && kcetHkQuota ? ['HK'] : undefined,
      branchKeywords: branchKeyword.trim() ? [branchKeyword.trim()] : undefined,
    };

    try {
      const res = await predictAdmission(input);
      setPredictionData(res);
      if ((res.items_v2?.length ?? 0) > 0) {
        setCutoffDataUnavailable(false);
      }
      window.scrollTo({ top: 400, behavior: 'smooth' });
    } catch (err: any) {
      setPredictionData(null);
      setError(err?.message || 'Admission prediction failed');
      setCutoffDataUnavailable(true);
    } finally {
      setLoading(false);
    }
  };

  const getUiFrequencyLabel = (band: ProbabilityBand): string => {
    switch (band) {
      case 'very_likely':
        return 'About 9 in 10 similar past cases were admitted';
      case 'likely':
        return 'About 7–8 in 10 similar past cases were admitted';
      case 'borderline':
        return 'About 5 in 10 similar past cases were admitted';
      case 'unlikely':
        return 'About 1 in 4 similar past cases were admitted';
      case 'long_shot':
        return 'Fewer than 1 in 10 similar past cases were admitted';
      case 'insufficient_data':
      default:
        return 'Not enough historical data — odds withheld';
    }
  };

  const getBandBadge = (band: ProbabilityBand, percent: number | null) => {
    switch (band) {
      case 'very_likely':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
            Safe (&ge; 85%)
          </span>
        );
      case 'likely':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold uppercase bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-800">
            Likely (60–84%)
          </span>
        );
      case 'borderline':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold uppercase bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
            Target / Borderline (35–59%)
          </span>
        );
      case 'unlikely':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold uppercase bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300 border border-orange-300 dark:border-orange-800">
            Reach — Unlikely (15–34%)
          </span>
        );
      case 'long_shot':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold uppercase bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300 dark:border-rose-800">
            Reach — Long Shot (&lt; 15%)
          </span>
        );
      case 'insufficient_data':
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700">
            Insufficient Data (&lt; 2 yrs)
          </span>
        );
    }
  };

  const renderV2Card = (item: PredictorV2ResultItem, idx: number) => {
    const band = item.probability.band;
    const isScoreBased = exam === 'TNEA';
    const quotaLower = (item.seat.quota || '').toLowerCase();
    const isStateQuota = quotaLower.includes('state quota') || quotaLower.includes('85%') || quotaLower.includes('home university') || quotaLower.includes('home state');
    const isAiqQuota = quotaLower.includes('all india') || quotaLower.includes('15%') || item.seat.quota === 'AI' || item.seat.quota === 'OS';

    const borderColor =
      band === 'very_likely'
        ? 'border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/15'
        : band === 'likely'
        ? 'border-indigo-200 dark:border-indigo-800/80 bg-indigo-50/15'
        : band === 'borderline'
        ? 'border-amber-200 dark:border-amber-800/80 bg-amber-50/15'
        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850';

    return (
      <article
        key={`${item.college.id}-${item.programme.name}-${idx}`}
        className={`p-5 rounded-2xl border ${borderColor} shadow-sm space-y-3 flex flex-col justify-between transition-all hover:shadow-md`}
      >
        <div>
          <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
            {getBandBadge(item.probability.band, item.probability.percent)}
            <div className="flex items-center gap-1 flex-wrap">
              {isStateQuota ? (
                <span className="text-[11px] font-bold text-teal-700 bg-teal-50 dark:bg-teal-950/60 dark:text-teal-300 border border-teal-200 dark:border-teal-800 px-2 py-0.5 rounded-full">
                  85% State Quota
                </span>
              ) : isAiqQuota ? (
                <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 px-2 py-0.5 rounded-full">
                  15% All India Quota
                </span>
              ) : (
                <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                  {item.seat.quota} Quota
                </span>
              )}
              <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                {item.seat.seat_type}
              </span>
              {((item as any).cutoff_method === 'derived_from_allotment' || (item as any).cutoffMethod === 'derived_from_allotment' || item.trust_receipt?.governance_notice?.includes('derived') || item.trust_receipt?.source?.includes('Allotment')) && (
                <span className="text-[10px] font-bold text-amber-700 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800 px-2 py-0.5 rounded-full">
                  Derived Allotment
                </span>
              )}
            </div>
          </div>

          <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
            <Link to={`/colleges/${item.college.slug}`} className="hover:text-indigo-600 transition-colors">
              {item.college.name}
            </Link>
          </h3>

          <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            <span>{item.college.city ? `${item.college.city}, ` : ''}{item.college.state}</span>
            {item.college.latest_nirf_rank && (
              <span className="ml-auto font-bold text-indigo-600 dark:text-indigo-400">
                NIRF #{item.college.latest_nirf_rank}
              </span>
            )}
          </p>

          <div className="mt-3 p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/60 text-xs space-y-1.5">
            <p className="font-bold text-indigo-600 dark:text-indigo-400">
              {item.programme.name}
            </p>
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 pt-1">
              <span>{isScoreBased ? 'Projected Cutoff Score:' : 'Projected Cutoff:'}</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white">
                {isScoreBased
                  ? `~${item.model_params.projected_median_rank.toFixed(2)} / 200`
                  : `~#${item.model_params.projected_median_rank.toLocaleString('en-IN')}`}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-500 text-[11px]">
              <span>Last Year Closing:</span>
              <span className="font-mono">
                {isScoreBased
                  ? `${item.model_params.last_year_closing_rank.toFixed(2)} / 200`
                  : `#${item.model_params.last_year_closing_rank.toLocaleString('en-IN')}`}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-500 text-[11px]">
              <span>Counselling Cycles:</span>
              <span>{item.model_params.years_range} ({item.model_params.data_points_count} yrs)</span>
            </div>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800/80">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {item.probability.is_sufficient_data
              ? item.probability.frequency_text || getUiFrequencyLabel(item.probability.band)
              : 'Odds withheld (< 2 yrs data)'}
          </span>
          <button
            type="button"
            onClick={() => setSelectedDrawerItem(item)}
            className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 hover:underline flex-shrink-0"
          >
            <span>Why this chance?</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </article>
    );
  };

  const v2Items = predictionData?.items_v2 || [];
  const filteredV2Items = v2Items.filter((it) => {
    if (activeBandFilter === 'all') return true;
    return it.probability.band === activeBandFilter;
  });

  const isRefusalResponse = Boolean(
    predictionData &&
      (predictionData.status === 'insufficient_data' ||
        predictionData.refused ||
        predictionData.status === 'profile_fit_only' ||
        predictionData.status === 'not_available')
  );
  const hasEmptyPredictionResults = Boolean(
    predictionData &&
      !isRefusalResponse &&
      (predictionData.items_v2?.length === 0 ||
        (predictionData.summary?.total_eligible === 0 && predictionData.summary?.total_viable === 0))
  );
  const showNoCutoffBanner =
    (!loadingExams && cutoffDataUnavailable && !isRefusalResponse) ||
    Boolean(error && !isRefusalResponse) ||
    hasEmptyPredictionResults;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 pb-20">
      <Helmet>
        <title>Calibrated College Predictor &amp; Cutoff Probability Engine | CareerPilot</title>
        <meta
          name="description"
          content="Calibrated admission probability predictor based on 5 years of official JoSAA and MCC counselling data with Bayesian shrinkage."
        />
        <meta
          name="robots"
          content={process.env.CF_PREDICTOR_DATA_READY === 'true' ? 'index, follow' : 'noindex, follow'}
        />
        <link rel="canonical" href="https://careerpilot.software/colleges/predictor" />
      </Helmet>

      {/* Header */}
      <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 text-white px-4 sm:px-6 py-10 shadow-sm">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <Link to="/colleges" className="text-xs text-indigo-300 hover:underline flex items-center gap-1 font-semibold">
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Directory
            </Link>
            <Link
              to="/colleges/predictor/methodology"
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 hover:bg-white/20 text-indigo-200 text-xs font-bold rounded-xl transition-colors"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Read Methodology for Parents</span>
            </Link>
          </div>

          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 mb-2">
              <Brain className="w-3.5 h-3.5" />
              Probabilistic Predictor v2
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Calibrated College Admission Predictor
            </h1>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">
              Replace fixed 15% rule-of-thumb guesses with a mathematically calibrated probability model fitted across 5 years of official JoSAA and MCC counselling records.
            </p>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <TrustBanner />

        {josaaMeta && josaaMeta.years && josaaMeta.years.length > 0 && (
          <div
            role="note"
            aria-label="Cutoff Source Information"
            className="p-4 rounded-2xl border border-indigo-200/80 dark:border-indigo-900/60 bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 text-xs sm:text-sm flex items-center justify-between gap-3 font-medium flex-wrap"
          >
            <div className="flex items-center gap-2.5">
              <Info className="w-5 h-5 flex-shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <p>
                Source: Official JoSAA OR-CR archives (2022–2026, 28 rounds) &amp; MCC NEET UG. Backtested on holdout cycles.
              </p>
            </div>
            <Link
              to="/colleges/predictor/methodology"
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
            >
              Methodology Proof <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
        )}

        {/* Input Form */}
        <section className="bg-white dark:bg-slate-850 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-indigo-600" />
            Enter Your Counselling Profile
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

                {EXAM_GUIDE_MAP[exam] && (
                  <div className="mt-2.5 p-2.5 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5 text-indigo-950 dark:text-indigo-200 truncate">
                      <BookOpen className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
                      <span className="truncate">Need {exam} syllabus &amp; pattern?</span>
                    </div>
                    <Link
                      to={`/exams/${EXAM_GUIDE_MAP[exam].slug}`}
                      className="inline-flex items-center gap-0.5 font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors whitespace-nowrap flex-shrink-0"
                    >
                      <span>View Guide</span>
                      <ChevronRight className="w-3 h-3" />
                    </Link>
                  </div>
                )}
              </div>

              {/* Rank or Score */}
              <div>
                <label htmlFor="predictor-rank" className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  {exam === 'TNEA' ? 'TNEA Aggregate Cutoff Score (out of 200)' : 'Common Rank List (CRL / AIR)'}
                </label>
                {exam === 'TNEA' ? (
                  <input
                    id="predictor-rank"
                    type="number"
                    value={score}
                    onChange={(e) => setScore(e.target.value ? parseFloat(e.target.value) : '')}
                    placeholder="e.g. 192.50"
                    required
                    min={0}
                    max={200}
                    step={0.25}
                    className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold"
                  />
                ) : (
                  <input
                    id="predictor-rank"
                    type="number"
                    value={rank}
                    onChange={(e) => setRank(e.target.value ? parseInt(e.target.value, 10) : '')}
                    placeholder="e.g. 15000"
                    required
                    min={1}
                    className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold"
                  />
                )}
                {exam === 'TNEA' && (
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Tamil Nadu engineering cutoff mark (Maths 100 + Physics 50 + Chemistry 50).
                  </span>
                )}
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
                  <option value="OPEN">OPEN (General)</option>
                  <option value="OBC-NCL">OBC-NCL</option>
                  <option value="GEN-EWS">GEN-EWS</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                </select>
              </div>

              {/* Category Rank */}
              <div>
                <label htmlFor="predictor-category-rank" className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Category Rank {category === 'OPEN' ? '(Not Required for Open)' : '(Required for Reserved Seats)'}
                </label>
                <input
                  id="predictor-category-rank"
                  type="number"
                  value={categoryRank}
                  onChange={(e) => setCategoryRank(e.target.value ? parseInt(e.target.value, 10) : '')}
                  placeholder={category === 'OPEN' ? 'Not applicable for OPEN' : 'e.g. 3500'}
                  disabled={category === 'OPEN'}
                  min={1}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold disabled:opacity-50"
                />
              </div>

              {/* Home State */}
              <div>
                <label htmlFor="predictor-home-state" className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Home State (Class XII Domicile)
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
                  <option value="Female-only">Female-only (including Supernumerary)</option>
                </select>
              </div>

              {/* State Counselling & Quota Customizations */}
              {exam === 'NEET-UG' && (
                <div>
                  <label htmlFor="predictor-neet-quota" className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Medical Quota Scope
                  </label>
                  <select
                    id="predictor-neet-quota"
                    value={neetQuotaType}
                    onChange={(e) => setNeetQuotaType(e.target.value as any)}
                    className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold"
                  >
                    <option value="15% All India Quota (AIQ)">15% All India Quota (AIQ - MCC)</option>
                    <option value="85% State Quota">85% State Quota (State Authorities)</option>
                  </select>
                </div>
              )}

              {exam === 'MHT-CET' && (
                <div>
                  <label htmlFor="predictor-mht-hu" className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Maharashtra Area Quota
                  </label>
                  <select
                    id="predictor-mht-hu"
                    value={mhtQuotaType}
                    onChange={(e) => setMhtQuotaType(e.target.value as any)}
                    className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold"
                  >
                    <option value="Home University">Home University (HU - 70% Quota)</option>
                    <option value="Other than Home University">Other than Home University (OHU - 30% Quota)</option>
                    <option value="All India">All India Seats (AI)</option>
                  </select>
                </div>
              )}

              {exam === 'KCET' && (
                <div className="flex items-center gap-2 pt-6">
                  <input
                    id="predictor-kcet-hk"
                    type="checkbox"
                    checked={kcetHkQuota}
                    onChange={(e) => setKcetHkQuota(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 rounded border-slate-300"
                  />
                  <label htmlFor="predictor-kcet-hk" className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Hyderabad-Karnataka Quota (Article 371-J)
                  </label>
                </div>
              )}

              {/* Branch Filter Keyword */}
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Filter by Branch Keyword (Optional)
                </label>
                <input
                  type="text"
                  value={branchKeyword}
                  onChange={(e) => setBranchKeyword(e.target.value)}
                  placeholder="e.g. Computer Science, Mechanical, Electronics..."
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
                  <span>Computing Calibrated Probabilities...</span>
                </>
              ) : (
                <>
                  <Brain className="w-4 h-4" />
                  <span>Predict My Admission Probabilities</span>
                </>
              )}
            </button>
          </form>
        </section>

        {/* Prediction Results */}
        {predictionData && (predictionData.status === 'insufficient_data' || predictionData.refused || predictionData.status === 'profile_fit_only' || predictionData.status === 'not_available') && (
          <section className="space-y-4 animate-fadeIn">
            <div
              data-testid="predictor-refusal-banner"
              className="p-6 rounded-3xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-100 space-y-3 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <h3 className="font-extrabold text-base">
                    {predictionData.status === 'profile_fit_only'
                      ? 'Profile-Fit Assessment Required'
                      : 'Not Enough Data — Automated Odds Refused'}
                  </h3>
                  <p className="text-sm leading-relaxed">
                    {predictionData.message ||
                      'Fewer than 2 historical counselling cycles are available for this exam. Admission percentages are refused rather than guessed.'}
                  </p>
                  {predictionData.redirect && (
                    <Link
                      to={predictionData.redirect}
                      className="inline-flex items-center gap-1.5 mt-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                    >
                      Open Profile-Fit Analyzer <ChevronRight className="w-4 h-4" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}


        {/* Honest empty / unavailable cutoff state — shown whenever cf_cutoffs is empty or backend is unavailable */}
        {showNoCutoffBanner && (
          <section className="space-y-4 animate-fadeIn">
            <div
              data-testid="predictor-no-cutoff-data-banner"
              className="p-6 rounded-3xl bg-slate-100 dark:bg-slate-800/60 border-2 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 space-y-3 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-amber-500 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1.5">
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Cutoff Dataset Currently Unavailable</h3>
                  <p className="text-sm leading-relaxed">
                    Official round-wise cutoff records are currently unavailable while counselling datasets are compiled from official releases.
                    We only publish calibrated probabilities once official counselling records are loaded.
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    In the meantime, use the official counselling portals (JoSAA, MCC, Consortium of NLUs) for authoritative closing rank data.
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {predictionData && predictionData.status !== 'insufficient_data' && !predictionData.refused && predictionData.status !== 'profile_fit_only' && predictionData.status !== 'not_available' && (predictionData.items_v2?.length ?? 0) > 0 && (
          <section className="space-y-6 animate-fadeIn">
            {/* Mandatory Regulatory Notice */}
            <div
              data-testid="predictor-disclaimer-banner"
              className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs sm:text-sm flex items-start gap-3 shadow-sm"
            >
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold text-sm mb-0.5">Mandatory Counselling Disclaimer</p>
                <p className="leading-relaxed">
                  {predictionData.disclaimer ||
                    'Estimated admission probability calculated from official historical counselling data. Does not guarantee admission.'}
                </p>
              </div>
            </div>

            {/* Missing Category Rank Notice */}
            {predictionData.missing_category_rank_notice && (
              <div
                data-testid="predictor-category-rank-notice"
                className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200 text-xs sm:text-sm flex items-start gap-3 shadow-sm"
              >
                <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-extrabold text-sm mb-0.5">JoSAA Rank Basis Notice</p>
                  <p className="leading-relaxed">{predictionData.missing_category_rank_notice}</p>
                </div>
              </div>
            )}

            {/* Summary Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-center">
                <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Eligible</span>
                <p className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-0.5">
                  {predictionData.summary.total_eligible ?? predictionData.summary.total_viable}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center">
                <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 uppercase">Safe (&ge; 85%)</span>
                <p className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {predictionData.summary.safe_count ?? predictionData.summary.very_likely_count ?? 0}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-center">
                <span className="text-[11px] font-semibold text-indigo-800 dark:text-indigo-300 uppercase">Likely</span>
                <p className="text-xl sm:text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-0.5">
                  {predictionData.summary.likely_count ?? 0}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-center">
                <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-300 uppercase">Borderline</span>
                <p className="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-400 mt-0.5">
                  {predictionData.summary.borderline_count ?? predictionData.summary.target_count}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800 text-center">
                <span className="text-[11px] font-semibold text-orange-800 dark:text-orange-300 uppercase">Unlikely</span>
                <p className="text-xl sm:text-2xl font-black text-orange-600 dark:text-orange-400 mt-0.5">
                  {predictionData.summary.unlikely_count ?? 0}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-center">
                <span className="text-[11px] font-semibold text-rose-800 dark:text-rose-300 uppercase">Long Shot</span>
                <p className="text-xl sm:text-2xl font-black text-rose-600 dark:text-rose-400 mt-0.5">
                  {predictionData.summary.long_shot_count ?? predictionData.summary.reach_count}
                </p>
              </div>
            </div>

            {/* Filter Tabs by Calibrated Chance Band */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                {(
                  [
                    { id: 'all', label: 'All Bands' },
                    { id: 'very_likely', label: 'Safe (>= 85%)' },
                    { id: 'likely', label: 'Likely (60-84%)' },
                    { id: 'borderline', label: 'Target / Borderline (35-59%)' },
                    { id: 'unlikely', label: 'Reach — Unlikely (15-34%)' },
                    { id: 'long_shot', label: 'Reach — Long Shot (< 15%)' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveBandFilter(tab.id as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                      activeBandFilter === tab.id
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <span className="text-xs text-slate-500 font-semibold">
                Showing {filteredV2Items.length} matched options
              </span>
            </div>

            {/* Card Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredV2Items.map((item, idx) => renderV2Card(item, idx))}
              {filteredV2Items.length === 0 && (
                <div className="col-span-full py-12 text-center text-slate-400">
                  <p className="text-sm font-semibold">No options in the selected probability band.</p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* 'Why This Chance' Drawer / Modal */}
        {selectedDrawerItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/50 backdrop-blur-sm animate-fadeIn">
            <div className="w-full max-w-lg h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 p-6 overflow-y-auto space-y-6 shadow-2xl">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold uppercase text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5" />
                    Why This Chance?
                  </span>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white leading-tight">
                    {selectedDrawerItem.college.name}
                  </h3>
                  <p className="text-xs text-slate-500">{selectedDrawerItem.programme.name}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDrawerItem(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Band & Primary Metric */}
              <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-indigo-900 dark:text-indigo-200">
                    Admission Probability
                  </span>
                  {getBandBadge(selectedDrawerItem.probability.band, selectedDrawerItem.probability.percent)}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {selectedDrawerItem.probability.how_we_calculated}
                </p>
              </div>

              {/* Mathematical Drivers */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Statistical Model Drivers
                </h4>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                    <span className="text-slate-400">{exam === 'TNEA' ? 'Projected Cutoff Score (\u03bc)' : 'Projected Cutoff (\u03bc)'}</span>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 font-mono">
                      {exam === 'TNEA'
                        ? `${selectedDrawerItem.model_params.projected_median_rank.toFixed(2)} / 200`
                        : `#${selectedDrawerItem.model_params.projected_median_rank.toLocaleString('en-IN')}`}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                    <span className="text-slate-400">Residual Volatility (&sigma;)</span>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 font-mono">
                      &plusmn;{(selectedDrawerItem.model_params.sigma_log * 100).toFixed(1)}%
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                    <span className="text-slate-400">Annual Trend (&beta;)</span>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 font-mono">
                      {(selectedDrawerItem.model_params.trend_log * 100).toFixed(1)}%/yr
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                    <span className="text-slate-400">Cycles Analyzed</span>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 font-mono">
                      {selectedDrawerItem.model_params.data_points_count} years ({selectedDrawerItem.model_params.years_range})
                    </p>
                  </div>
                </div>
              </div>

              {/* What-If Scenario Shift Explorer */}
              {selectedDrawerItem.scenarios && selectedDrawerItem.scenarios.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    What-If Rank Movement Scenarios
                  </h4>
                  <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden text-xs">
                    <table className="w-full text-left">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-700">
                        <tr>
                          <th className="p-2.5">Hypothetical Rank</th>
                          <th className="p-2.5">Chance</th>
                          <th className="p-2.5">Impact</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {selectedDrawerItem.scenarios.map((sc, i) => (
                          <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                            <td className="p-2.5 font-mono font-medium">
                              #{sc.newRank?.toLocaleString('en-IN')}
                            </td>
                            <td className="p-2.5 font-bold">
                              {sc.bandLabel}
                            </td>
                            <td className={`p-2.5 font-bold ${sc.probabilityDelta >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                              {sc.probabilityDelta > 0 ? `+${(sc.probabilityDelta * 100).toFixed(0)}%` : `${(sc.probabilityDelta * 100).toFixed(0)}%`}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Governance & Source Trust Receipt */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>Audited Official Governance Receipt</span>
                </div>
                <p className="text-slate-500 leading-relaxed">
                  Source: {selectedDrawerItem.trust_receipt.source}. Model version: <code className="bg-slate-200 dark:bg-slate-700 px-1 py-0.5 rounded text-[11px]">{selectedDrawerItem.trust_receipt.model_version}</code>.
                </p>
                <p className="text-[11px] text-slate-400 italic">
                  {selectedDrawerItem.trust_receipt.governance_notice}
                </p>
              </div>

              <div className="pt-2">
                <Link
                  to="/colleges/predictor/methodology"
                  className="block text-center text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Read full methodology and mathematical proof &rarr;
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default CollegePredictorPage;
