import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ShieldCheck,
  Brain,
  TrendingUp,
  AlertCircle,
  HelpCircle,
  ArrowLeft,
  CheckCircle2,
  Scale,
  Sparkles,
  BarChart3,
  BookOpen,
} from 'lucide-react';
import { TrustBanner } from '../components/TrustBanner';

export const PredictorMethodologyPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 py-10 px-4 sm:px-6 lg:px-8">
      <Helmet>
        <title>Admission Predictor Methodology & Calibration Guide | CareerPilot</title>
        <meta
          name="description"
          content="Learn how CareerPilot's admission predictor calculates calibrated probabilities using 5 years of official JoSAA and MCC counselling records with Bayesian shrinkage."
        />
      </Helmet>

      <div className="max-w-4xl mx-auto space-y-8">
        {/* Navigation Breadcrumb */}
        <div>
          <Link
            to="/colleges/predictor"
            className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to College Predictor
          </Link>
        </div>

        {/* Header */}
        <header className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider">
            <Scale className="w-4 h-4" />
            Transparent Science for Parents & Students
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            How Our Admission Predictor Works
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            Students often encounter rule-of-thumb rank tools that quote artificial certainty or use rigid &plusmn;15% cutoffs. Here is the statistical methodology documented for CareerPilot&rsquo;s rank-to-cutoff model (live interactive predictor results remain unavailable until official cutoff tables are published).
          </p>
        </header>

        <TrustBanner />

        {/* 1. What Makes CareerPilot Different */}
        <section className="bg-white dark:bg-slate-850 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-black">
              1
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Why We Replaced Fixed 15% Cutoff Windows
            </h2>
          </div>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Most college websites take last year&rsquo;s closing rank and add 15% to call a seat &ldquo;Safe&rdquo;. In the real world, entrance counselling does not move in uniform 15% blocks:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 space-y-2">
              <span className="text-xs font-bold uppercase text-red-700 dark:text-red-400">Traditional Predictors</span>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Assume all colleges have identical &plusmn;15% volatility.
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                IIT Bombay CSE barely fluctuates by &plusmn;2% year-to-year, whereas newer GFTIs can shift by &plusmn;35%. Treating them the same creates false security for top colleges and unwarranted panic for mid-tier ones.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 space-y-2">
              <span className="text-xs font-bold uppercase text-emerald-700 dark:text-emerald-400">CareerPilot Predictor v2</span>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Models program-specific volatility (&sigma;) and trend (&beta;).
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                The offline model design fits log-normal closing-rank distributions across consecutive counselling cycles to reflect branch, institute tier, and reservation category volatility once source tables are connected.
              </p>
            </div>
          </div>
        </section>

        {/* 2. The Five Calibrated Probability Bands */}
        <section className="bg-white dark:bg-slate-850 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-black">
              2
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Understanding the Five Probability Bands
            </h2>
          </div>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            We never display misleading exact percentages like &ldquo;73.4% chance&rdquo; because counselling choices involve hundreds of thousands of independent human decisions. Instead, we group admission probabilities into five rigorously calibrated bands:
          </p>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-start gap-4">
              <span className="px-3 py-1 bg-emerald-600 text-white rounded-lg text-xs font-black uppercase mt-0.5">
                Safe (&ge; 85%)
              </span>
              <div>
                <p className="font-bold text-slate-900 dark:text-white text-sm">Safe — about 9 in 10 similar past cases were admitted</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  Empirically validated &ldquo;Safe&rdquo; threshold (marginal 85%–89% bin: 88.0% Dev / 88.8% 3-yr / 90.3% clean 2026 OOS; overall &ge; 85%: 92.9% admitted). Your rank comfortably exceeds historical closing ranges.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 flex items-start gap-4">
              <span className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-xs font-black uppercase mt-0.5">
                60%–84%
              </span>
              <div>
                <p className="font-bold text-slate-900 dark:text-white text-sm">Likely — about 7–8 in 10 similar past cases were admitted</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  Strong chance of allotment (observed 74.6% overall / 76.2% on clean 2026 out-of-sample holdout), kept separate from &ldquo;Safe&rdquo; because roughly 1 in 4 similar past cases missed out.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-start gap-4">
              <span className="px-3 py-1 bg-amber-600 text-white rounded-lg text-xs font-black uppercase mt-0.5">
                35%–59%
              </span>
              <div>
                <p className="font-bold text-slate-900 dark:text-white text-sm">Target / Borderline — about 5 in 10 similar past cases were admitted</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  Toss-up range (observed 49.5% admitted). Your rank is near the projected closing median; admission often hinges on later rounds and withdrawal trends.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800 flex items-start gap-4">
              <span className="px-3 py-1 bg-orange-600 text-white rounded-lg text-xs font-black uppercase mt-0.5">
                15%–34%
              </span>
              <div>
                <p className="font-bold text-slate-900 dark:text-white text-sm">Reach (Unlikely) — about 1 in 4 similar past cases were admitted</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  Observed 26.1% admit rate (overall Reach &lt; 35%: 21.4%). Requires favorable cutoff movement or seat expansion; include above Safe and Likely backups.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 flex items-start gap-4">
              <span className="px-3 py-1 bg-purple-600 text-white rounded-lg text-xs font-black uppercase mt-0.5">
                &lt; 15%
              </span>
              <div>
                <p className="font-bold text-slate-900 dark:text-white text-sm">Reach (Long Shot) — fewer than 1 in 10 similar past cases were admitted</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  Observed 8.1% admit rate. Historically out of range for your rank; never rely on Long Shot seats without Safe and Likely options below them.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. The Insufficient Data Protection Rule */}
        <section className="bg-white dark:bg-slate-850 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-black">
              3
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              The &ldquo;Insufficient Data&rdquo; Protection Rule
            </h2>
          </div>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            When a new college opens or a university changes its branches, there might only be 0 or 1 year of counselling records.
          </p>

          <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 space-y-2">
            <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
              <AlertCircle className="w-4 h-4 text-amber-500" />
              <span>We Strictly Refuse to Guess Numbers</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              If an academic program has fewer than 2 years of official counselling data, our engine labels it with <strong className="text-indigo-600 dark:text-indigo-400">&ldquo;Insufficient Data&rdquo;</strong> rather than fabricating an artificial percentage. We protect families from making life-altering decisions on unverified assumptions.
            </p>
          </div>
        </section>

        {/* 4. Provenance & Official Source Verification */}
        <section className="bg-white dark:bg-slate-850 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-black">
              4
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Official Data Sources & Backtesting Proof
            </h2>
          </div>

          <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-1 flex-shrink-0" />
              <span>
                <strong>Official JoSAA Archives (2022–2026):</strong> 312,986 opening and closing ranks across 28 counselling rounds with cryptographic SHA-256 provenance.
              </span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-1 flex-shrink-0" />
              <span>
                <strong>MCC NEET UG Allotment Data (2026):</strong> 1,270 Round 1 allotment-derived rows (`unverified`, refused automated percentages until multi-year history exists).
              </span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-1 flex-shrink-0" />
              <span>
                <strong>Honest Out-of-Sample Accuracy (LOYO &amp; Walk-Forward):</strong> Production variance inflation (<code>k = 1.55</code>) and PAV calibration are fitted on 2024–2025; consequently, <strong>2024 and 2025 &ldquo;after&rdquo; numbers are in-sample for calibration, only 2026 (<code>0.1574</code> vs baseline <code>0.1798</code>, <code>+12.47%</code>, <code>81.3%</code> 80% coverage) is a clean out-of-sample test, and the model beats the baseline in 2 of 3 years</strong> (2025 and 2026) while <strong>trailing the baseline in 2024 under every protocol</strong> (<code>-3.19%</code> LOYO OOS, <code>-5.43%</code> uncalibrated, <code>-2.39%</code> in-sample). Under strict Leave-One-Year-Out (LOYO) validation across all 3 years (<code>313,379</code> probes), out-of-sample Brier improves by <strong>+5.88%</strong> (<code>0.1664</code> vs <code>0.1768</code>, <code>79.9%</code> coverage); causal walk-forward improves <code>+5.54%</code> (<code>2024&rarr;2025</code>) and <code>+12.47%</code> (<code>2024+2025&rarr;2026</code>). Empirical band admit rates are <strong>92.9% (Safe &ge; 85%)</strong>, <strong>74.7% (Likely 60–84%)</strong>, <strong>49.4% (Target 35–59%)</strong>, and <strong>21.3% (Reach &lt; 35%)</strong>.
              </span>
            </div>
          </div>
        </section>

        {/* Footer CTA */}
        <div className="text-center pt-4">
          <Link
            to="/colleges/predictor"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold text-sm rounded-2xl shadow-lg transition-all"
          >
            <Brain className="w-4 h-4" />
            <span>Launch the Calibrated Predictor</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PredictorMethodologyPage;
