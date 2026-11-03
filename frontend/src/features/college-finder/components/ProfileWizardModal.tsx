import React, { useState, useEffect } from 'react';
import {
  X,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Check,
  Award,
  AlertCircle,
  HelpCircle,
  ShieldCheck,
  Trash2,
  Loader2,
  DollarSign,
  GraduationCap,
  MapPin,
  TrendingUp,
} from 'lucide-react';
import {
  StudentProfileInput,
  AdvisorRecommendationItem,
  RecommendationsResponse,
} from '../types/collegeFinder.types';
import {
  getRecommendations,
  getStudentPreferences,
  saveStudentPreferences,
  deleteStudentPreferences,
} from '../services/collegeFinderApi';
import { TrustBanner } from './TrustBanner';
import toast from 'react-hot-toast';

interface ProfileWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCollege?: (slug: string) => void;
}

const INDIAN_STATES = [
  'Delhi', 'Maharashtra', 'Karnataka', 'Tamil Nadu', 'Uttar Pradesh',
  'Telangana', 'West Bengal', 'Gujarat', 'Kerala', 'Rajasthan',
  'Punjab', 'Madhya Pradesh', 'Haryana', 'Bihar', 'Odisha',
  'Andhra Pradesh', 'Assam', 'Uttarakhand', 'Jharkhand', 'Himachal Pradesh'
];

export const ProfileWizardModal: React.FC<ProfileWizardModalProps> = ({
  isOpen,
  onClose,
  onSelectCollege,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1); // 4 = Results
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [stream, setStream] = useState('engineering');
  const [careerGoals, setCareerGoals] = useState('');
  const [entranceExam, setEntranceExam] = useState('JEE Main');
  const [examRank, setExamRank] = useState<number | ''>(25000);
  const [category, setCategory] = useState('general');
  const [homeState, setHomeState] = useState('Delhi');
  const [budgetLakhs, setBudgetLakhs] = useState<number | ''>(4);
  const [hostelNeeded, setHostelNeeded] = useState(true);
  const [preferredStates, setPreferredStates] = useState<string[]>(['Delhi', 'Maharashtra', 'Karnataka']);
  const [priorityWeights, setPriorityWeights] = useState({
    placements: 4,
    ranking: 4,
    affordability: 3,
    location: 3,
    brand: 3,
  });

  // Consent & Persistence
  const [saveConsent, setSaveConsent] = useState(false);
  const [hasSavedData, setHasSavedData] = useState(false);

  // Results State
  const [results, setResults] = useState<AdvisorRecommendationItem[]>([]);
  const [aiMode, setAiMode] = useState<string>('gemini');

  // Load existing preferences if available
  useEffect(() => {
    if (isOpen) {
      getStudentPreferences(true)
        .then((saved) => {
          if (saved) {
            setHasSavedData(true);
            if (saved.stream) setStream(saved.stream);
            if (saved.careerGoals) setCareerGoals(saved.careerGoals);
            if (saved.entranceExam) setEntranceExam(saved.entranceExam);
            if (saved.examRank) setExamRank(saved.examRank);
            if (saved.category) setCategory(saved.category);
            if (saved.homeState) setHomeState(saved.homeState);
            if (saved.maxAnnualBudgetInr) setBudgetLakhs(saved.maxAnnualBudgetInr / 100000);
            if (saved.hostelNeeded !== undefined) setHostelNeeded(saved.hostelNeeded);
            if (saved.preferredStates) setPreferredStates(saved.preferredStates);
            if (saved.priorityWeights) setPriorityWeights(saved.priorityWeights);
          }
        })
        .catch(() => {});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleStateToggle = (st: string) => {
    setPreferredStates((prev) =>
      prev.includes(st) ? prev.filter((s) => s !== st) : [...prev, st]
    );
  };

  const handleDeleteSavedData = async () => {
    try {
      await deleteStudentPreferences();
      setHasSavedData(false);
      setSaveConsent(false);
      toast.success('Your saved preferences have been erased per DPDP guidelines');
    } catch (err: any) {
      toast.error('Failed to erase saved preferences');
    }
  };

  const handleRunRecommendations = async () => {
    setLoading(true);
    setError(null);
    try {
      const profile: StudentProfileInput = {
        stream,
        careerGoals: careerGoals.trim() || undefined,
        entranceExam: entranceExam || undefined,
        examRank: typeof examRank === 'number' ? examRank : undefined,
        category,
        homeState,
        preferredStates,
        maxAnnualBudgetInr: typeof budgetLakhs === 'number' ? budgetLakhs * 100000 : undefined,
        hostelNeeded,
        priorityWeights,
      };

      if (saveConsent) {
        saveStudentPreferences(profile).catch(() => {});
      }

      const response: RecommendationsResponse = await getRecommendations(profile);
      setResults(response.recommendations || []);
      setAiMode(response.ai_mode);
      setStep(4);
    } catch (err: any) {
      setError(err.message || 'Failed to generate recommendations');
    } finally {
      setLoading(false);
    }
  };

  const getConfidenceBadge = (confidence: number) => {
    if (confidence >= 0.8) {
      return (
        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
          High Confidence
        </span>
      );
    }
    if (confidence >= 0.5) {
      return (
        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
          Medium Confidence
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800">
        Low Confidence
      </span>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AI College Profile Matcher Wizard"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/70 backdrop-blur-sm overflow-y-auto"
    >
      <div className="relative w-full max-w-3xl bg-white dark:bg-slate-850 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Wizard Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-indigo-50/50 to-white dark:from-slate-800 dark:to-slate-850">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-600 text-white shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                AI Matchmaker Wizard
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {step < 4 ? `Step ${step} of 3 • Tailored Institutional Recommendations` : 'Your Personalized Top Matches'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close wizard"
            className="p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Wizard Body */}
        <div className="p-6 sm:p-8 overflow-y-auto flex-1 space-y-6">
          {error && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* STEP 1: Stream & Career Goals */}
          {step === 1 && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <label className="block text-sm font-bold text-slate-900 dark:text-white mb-2">
                  Target Stream / Academic Discipline
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {['engineering', 'medical', 'management', 'law', 'commerce', 'arts', 'science', 'pharmacy'].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStream(s)}
                      className={`p-3 rounded-2xl text-xs font-bold capitalize transition-all border ${
                        stream === s
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-900 dark:text-white mb-1">
                  Career Goals &amp; Aspirations (Optional)
                </label>
                <p className="text-xs text-slate-400 mb-2">
                  Tell AI what you want to achieve (e.g. AI research, top product company placements, PSU jobs).
                </p>
                <textarea
                  value={careerGoals}
                  onChange={(e) => setCareerGoals(e.target.value.substring(0, 500))}
                  placeholder="e.g. Interested in Computer Science with a focus on Artificial Intelligence and campus placements..."
                  rows={3}
                  className="w-full p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
                <span className="text-[10px] text-slate-400 block text-right mt-1">
                  {careerGoals.length}/500 chars
                </span>
              </div>
            </div>
          )}

          {/* STEP 2: Exam, Rank, Category & Home State */}
          {step === 2 && (
            <div className="space-y-6 animate-fadeIn">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Entrance Exam
                  </label>
                  <select
                    value={entranceExam}
                    onChange={(e) => setEntranceExam(e.target.value)}
                    className="w-full p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-800 dark:text-slate-100"
                  >
                    <option value="JEE Main">JEE Main</option>
                    <option value="JEE Advanced">JEE Advanced</option>
                    <option value="NEET">NEET UG</option>
                    <option value="CAT">CAT (MBA)</option>
                    <option value="GATE">GATE</option>
                    <option value="CUET">CUET</option>
                    <option value="State CET">State CET / MHT-CET</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Rank or Score
                  </label>
                  <input
                    type="number"
                    value={examRank}
                    onChange={(e) => setExamRank(e.target.value ? parseInt(e.target.value, 10) : '')}
                    placeholder="e.g. 25000"
                    className="w-full p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Reservation Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-800 dark:text-slate-100"
                  >
                    <option value="general">General (Open)</option>
                    <option value="obc">OBC-NCL</option>
                    <option value="ews">GEN-EWS</option>
                    <option value="sc">SC</option>
                    <option value="st">ST</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Home State / Domicile
                  </label>
                  <select
                    value={homeState}
                    onChange={(e) => setHomeState(e.target.value)}
                    className="w-full p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-800 dark:text-slate-100"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Budget, Priorities & Consent */}
          {step === 3 && (
            <div className="space-y-6 animate-fadeIn">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Max Annual Budget (₹ Lakhs)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={budgetLakhs}
                    onChange={(e) => setBudgetLakhs(e.target.value ? parseFloat(e.target.value) : '')}
                    placeholder="e.g. 4 for 4 Lakh/yr"
                    className="w-full p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div className="flex items-center pt-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hostelNeeded}
                      onChange={(e) => setHostelNeeded(e.target.checked)}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      Hostel accommodation required
                    </span>
                  </label>
                </div>
              </div>

              {/* Preferred States Pills */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-2">
                  Preferred States
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {INDIAN_STATES.slice(0, 12).map((st) => {
                    const isSelected = preferredStates.includes(st);
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleStateToggle(st)}
                        className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all border ${
                          isSelected
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Priority Weights Sliders */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-2">
                  What Matters Most To You (0 to 5)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {Object.entries(priorityWeights).map(([key, val]) => (
                    <div key={key} className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl">
                      <span className="capitalize font-semibold text-slate-700 dark:text-slate-200">{key}</span>
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min="0"
                          max="5"
                          value={val}
                          onChange={(e) =>
                            setPriorityWeights((prev) => ({
                              ...prev,
                              [key]: parseInt(e.target.value, 10),
                            }))
                          }
                          className="w-24 accent-indigo-600"
                        />
                        <span className="font-bold w-4 text-center">{val}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* DPDP Consent & Saved Preferences Line */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-2">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={saveConsent}
                    onChange={(e) => setSaveConsent(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 mt-0.5"
                  />
                  <span className="text-slate-700 dark:text-slate-300 leading-snug">
                    <strong>Save my preferences</strong> for future personalized matching. Data is securely retained under DPDP consent and never shared.
                  </span>
                </label>

                {hasSavedData && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
                    <span className="text-slate-400">You have saved preferences.</span>
                    <button
                      type="button"
                      onClick={handleDeleteSavedData}
                      className="text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete saved data
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 4: Results Display */}
          {step === 4 && (
            <div className="space-y-6 animate-fadeIn">
              <TrustBanner />

              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Top Recommended Colleges ({results.length})
                </h3>
                <span className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">
                  Mode: {aiMode}
                </span>
              </div>

              {results.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 dark:bg-slate-800 rounded-2xl">
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    No colleges matched your exact constraints. Try widening your budget or state selection.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {results.map((item, idx) => (
                    <article
                      key={item.college.id || idx}
                      className="p-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm space-y-3"
                    >
                      {/* Top Header: Match Ring, Name, Confidence */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          {/* Score Ring */}
                          <div className="relative w-12 h-12 flex-shrink-0 flex items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-950/50 border-2 border-indigo-600 text-indigo-600 dark:text-indigo-400 font-extrabold text-sm shadow-sm">
                            {item.match_score}
                          </div>

                          <div>
                            <h4 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                              {item.college.name}
                            </h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              <span>{item.college.city ? `${item.college.city}, ` : ''}{item.college.state}</span>
                              {(item.college.latestNirfRank || (item.college as any).latest_nirf_rank) && (
                                <>
                                  <span>•</span>
                                  <span className="font-semibold text-amber-600">
                                    NIRF #{item.college.latestNirfRank || (item.college as any).latest_nirf_rank}
                                  </span>
                                </>
                              )}
                            </p>
                          </div>
                        </div>

                        {/* Confidence Label (Required by rule: never score without confidence) */}
                        <div className="flex flex-col items-end gap-1 flex-shrink-0">
                          {getConfidenceBadge(item.confidence)}
                          <span className="text-[10px] text-slate-400">Score: {item.match_score}/100</span>
                        </div>
                      </div>

                      {/* Why this college */}
                      {item.match_reasons && item.match_reasons.length > 0 && (
                        <div className="text-xs bg-emerald-50/50 dark:bg-emerald-950/20 p-3 rounded-xl border border-emerald-100 dark:border-emerald-900/40">
                          <span className="font-bold text-emerald-800 dark:text-emerald-300 block mb-1">
                            Why this college:
                          </span>
                          <ul className="list-disc pl-4 space-y-0.5 text-slate-700 dark:text-slate-300">
                            {item.match_reasons.map((r, i) => (
                              <li key={i}>{r}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Trade-offs & What we don't know */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {item.tradeoffs && item.tradeoffs.length > 0 && (
                          <div className="p-3 bg-amber-50/40 dark:bg-amber-950/20 rounded-xl border border-amber-100 dark:border-amber-900/40">
                            <span className="font-bold text-amber-800 dark:text-amber-300 block mb-1">
                              Trade-offs:
                            </span>
                            <ul className="list-disc pl-4 space-y-0.5 text-slate-700 dark:text-slate-300">
                              {item.tradeoffs.map((t, i) => (
                                <li key={i}>{t}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {item.unknowns && item.unknowns.length > 0 && (
                          <div className="p-3 bg-slate-50 dark:bg-slate-750 rounded-xl border border-slate-200 dark:border-slate-700">
                            <span className="font-bold text-slate-600 dark:text-slate-300 block mb-1">
                              What we don't know yet:
                            </span>
                            <ul className="list-disc pl-4 space-y-0.5 text-slate-500 dark:text-slate-400">
                              {item.unknowns.map((u, i) => (
                                <li key={i}>{u}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      {/* Sources Chips */}
                      {item.sources && item.sources.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
                          <span className="text-slate-400 font-medium">Sources:</span>
                          {item.sources.map((src, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded font-mono text-[10px]"
                            >
                              {src}
                            </span>
                          ))}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Wizard Footer Controls */}
        <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850 flex items-center justify-between">
          {step > 1 && step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((prev) => (prev - 1) as any)}
              className="inline-flex items-center gap-1 px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-750 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          ) : step === 4 ? (
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Edit Preferences
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((prev) => (prev + 1) as any)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-colors"
            >
              <span>Next Step</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : step === 3 ? (
            <button
              type="button"
              onClick={handleRunRecommendations}
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Matching Colleges...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Find My Matches</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs sm:text-sm font-semibold shadow-sm"
            >
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
