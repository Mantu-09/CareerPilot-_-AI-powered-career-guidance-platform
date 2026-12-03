import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { 
  ShieldCheck, 
  FileText, 
  Database, 
  TrendingUp, 
  History, 
  Mail, 
  ExternalLink, 
  CheckCircle2, 
  AlertTriangle,
  Lock,
  Award
} from 'lucide-react';
import { SITE_CONFIG } from '../../../config/siteConfig';
import { API_BASE_URL } from '../../../config/apiBaseUrl';
import { isReversibleNoindex } from '../../../seo/noindexOverrides';

interface TransparencyData {
  neutralityCharter: {
    title: string;
    statement: string;
    pillars: Array<{
      title: string;
      commitment: string;
      enforcement: string;
    }>;
  };
  statutorySources: Array<{
    name: string;
    authority: string;
    role: string;
    license: string;
    url: string;
    attributionRequirement: string;
  }>;
  domainFreshness: Array<{
    domain: string;
    displayName: string;
    latestVerifiedDate: string;
    latestCycleYear: number;
    sourcesCount: number;
    unreadAlertsCount: number;
    isStale: boolean;
    staleNotice: string;
  }>;
  methodologyOverview: {
    predictorModel: string;
    varianceShrinkage: string;
    monotonicityGuarantee: string;
    trueCostRoi: string;
    studentInsightPrivacy: string;
  };
  backtestAccuracy: {
    model: string;
    date: string;
    brierScore2026: number;
    baselineBrier2026: number;
    improvementPercent: number;
    coverage80PercentInterval: number;
    holdoutYears: string;
  };
  correctionsLog: Array<{
    id: string;
    date: string;
    entity: string;
    description: string;
    status: string;
  }>;
  grievanceRedressal: {
    officer: string;
    email: string;
    address: string;
    responseSla: string;
  };
}

const STATIC_TRANSPARENCY_FALLBACK: TransparencyData = {
  neutralityCharter: {
    title: 'CareerPilot Neutrality & Statutory Sourcing Charter',
    statement: 'Zero paid rankings, zero student lead selling, and strict separation between editorial facts and unavailable datasets.',
    pillars: [
      {
        title: 'Zero Paid Rankings',
        commitment: 'No college or university can pay to be listed or boost its placement in search.',
        enforcement: 'Only statutory AISHE and NIRF datasets appear in production directory views.',
      },
      {
        title: 'Zero Student Lead Selling',
        commitment: 'Student contact details and ranks are never sold to third-party counselors or commercial aggregators.',
        enforcement: 'Ephemeral scorecard handling and atomic deletion controls.',
      },
    ],
  },
  statutorySources: [
    {
      name: 'AISHE Directory',
      authority: 'Ministry of Education, Govt. of India',
      role: 'Canonical institution identifiers, state/district taxonomy, establishment year',
      license: 'Public Government Data',
      url: 'https://aishe.gov.in/',
      attributionRequirement: 'Statutory identifier (AISHE code) retained per institution record',
    },
    {
      name: 'NIRF Rankings 2025',
      authority: 'National Institutional Ranking Framework',
      role: 'Published 2025 category ranking entries (543 rows across 326 institutions)',
      license: 'Public Government Data',
      url: 'https://www.nirfindia.org/',
      attributionRequirement: 'Cycle year and ranking category shown per entry',
    },
    {
      name: 'JoSAA & MCC Counselling',
      authority: 'NIC / MoHFW Counselling Portals',
      role: 'Historical closing-rank provenance (0 active rows)',
      license: 'Official Public Advisories',
      url: 'https://josaa.nic.in/',
      attributionRequirement: 'Predictions remain disabled until verified cutoff datasets load',
    },
  ],
  domainFreshness: [
    {
      domain: 'aishe',
      displayName: 'AISHE Institutional Directory',
      latestVerifiedDate: '2026-11-06',
      latestCycleYear: 2026,
      sourcesCount: 1,
      unreadAlertsCount: 0,
      isStale: false,
      staleNotice: '71,023 active AISHE-indexed institutions served from statutory registry.',
    },
    {
      domain: 'nirf',
      displayName: 'NIRF Ranking Snapshot',
      latestVerifiedDate: '2026-11-06',
      latestCycleYear: 2025,
      sourcesCount: 1,
      unreadAlertsCount: 0,
      isStale: false,
      staleNotice: '543 NIRF 2025 ranking rows mapped across 326 institutions.',
    },
    {
      domain: 'cutoffs',
      displayName: 'Counselling Cutoff Predictor',
      latestVerifiedDate: '2026-11-27',
      latestCycleYear: 2025,
      sourcesCount: 0,
      unreadAlertsCount: 0,
      isStale: true,
      staleNotice: 'Cutoff prediction remains disabled until verified JoSAA/MCC datasets are loaded.',
    },
  ],
  methodologyOverview: {
    predictorModel: 'Log-normal closing rank residual model with offline backtest documentation',
    varianceShrinkage: 'Hierarchical Bayesian shrinkage toward branch and institutional tier priors',
    monotonicityGuarantee: 'Rank monotonicity enforced across category/quota bands when active',
    trueCostRoi: 'Fee/placement metrics withheld from production until audited sources load',
    studentInsightPrivacy: 'k >= 5 minimum-count suppression and ephemeral document parsing',
  },
  backtestAccuracy: {
    model: 'Offline Validation v2',
    date: '2026-11-06',
    brierScore2026: 0.1574,
    baselineBrier2026: 0.1798,
    improvementPercent: 12.47,
    coverage80PercentInterval: 81.3,
    holdoutYears: '2024-2026 offline probe',
  },
  correctionsLog: [
    {
      id: 'COR-2026-11-27-01',
      date: '2026-11-27',
      entity: 'indexable-colleges.json / AIIMS Delhi',
      description: 'Corrected institution name mapping mismatch on all-india-institute-of-medical-sciences-delhi.',
      status: 'resolved',
    },
  ],
    grievanceRedressal: {
      officer: SITE_CONFIG.grievanceOfficer.name,
      email: SITE_CONFIG.emails.grievance,
      address: SITE_CONFIG.address.full,
      responseSla: 'We aim to acknowledge general support requests within 3 business days.',
  },
};

export const TransparencyPage: React.FC = () => {
  const location = useLocation();
  const isAliasRoute = isReversibleNoindex(location.pathname);
  const [activeTab, setActiveTab] = useState<'charter' | 'sources' | 'methodology' | 'corrections' | 'dpdp'>('charter');
  const [data, setData] = useState<TransparencyData>(STATIC_TRANSPARENCY_FALLBACK);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_BASE_URL}/api/v1/colleges/transparency`, { signal: controller.signal })
      .then(async (res) => {
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) return null;
        return res.json();
      })
      .then((json) => {
        if (json?.success && json.data) {
          setData(json.data);
        }
      })
      .catch(() => {
        // Keep static statutory fallback cleanly without console noise while backend is unavailable
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <Helmet>
        <title>Data Sources, Methods &amp; Neutrality Charter | CareerPilot</title>
        <meta
          name="description"
          content="Open provenance documentation for CareerPilot College Finder: live AISHE and NIRF coverage, neutrality standards, DPDP rights, and offline validation methodology."
        />
        <link rel="canonical" href="https://careerpilot.software/colleges/transparency" />
        <meta name="robots" content={isAliasRoute ? 'noindex, follow' : 'index, follow'} />
      </Helmet>
      <div className="max-w-6xl mx-auto">
        {/* Header Breadcrumbs */}
        <div className="mb-6 flex items-center gap-2 text-sm text-slate-500">
          <Link to="/colleges" className="hover:text-blue-600">College Finder</Link>
          <span>/</span>
          <span className="text-slate-800 font-medium">Data, Methods & Neutrality</span>
        </div>

        {/* Hero Section */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-8 mb-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-3">
                <ShieldCheck className="w-4 h-4" />
                Public Transparency & Governance
              </div>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                Data Sources, Methods & Neutrality Charter
              </h1>
              <p className="mt-2 text-base text-slate-600 max-w-3xl">
                CareerPilot operates on an uncompromising policy of statutory data provenance and zero student lead monetization. Production today serves 71,023 active AISHE-indexed institutions (71,024 records) and 543 NIRF 2025 ranking rows across 326 institutions, while the cutoff-based admission predictor remains disabled until verified cutoff data is loaded.
              </p>
            </div>
            <div className="shrink-0 bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
              <span className="block text-2xl font-black text-emerald-700">100%</span>
              <span className="text-xs font-medium text-emerald-800">Primary Sourced Data</span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="mt-8 border-b border-slate-200 flex flex-wrap gap-2 sm:gap-6">
            <button
              onClick={() => setActiveTab('charter')}
              className={`pb-3 px-1 text-sm font-semibold border-b-2 flex items-center gap-2 transition-colors ${
                activeTab === 'charter'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              Neutrality Charter
            </button>
            <button
              onClick={() => setActiveTab('sources')}
              className={`pb-3 px-1 text-sm font-semibold border-b-2 flex items-center gap-2 transition-colors ${
                activeTab === 'sources'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              <Database className="w-4 h-4" />
              Statutory Sources & Freshness
            </button>
            <button
              onClick={() => setActiveTab('methodology')}
              className={`pb-3 px-1 text-sm font-semibold border-b-2 flex items-center gap-2 transition-colors ${
                activeTab === 'methodology'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              Methodology & Backtest Accuracy
            </button>
            <button
              onClick={() => setActiveTab('corrections')}
              className={`pb-3 px-1 text-sm font-semibold border-b-2 flex items-center gap-2 transition-colors ${
                activeTab === 'corrections'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              <History className="w-4 h-4" />
              Corrections Log
            </button>
            <button
              onClick={() => setActiveTab('dpdp')}
              className={`pb-3 px-1 text-sm font-semibold border-b-2 flex items-center gap-2 transition-colors ${
                activeTab === 'dpdp'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              <Lock className="w-4 h-4" />
              DPDP Rights & Grievance
            </button>
          </div>
        </div>

        {/* Tab 1: Neutrality Charter */}
        {activeTab === 'charter' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-8">
              <h2 className="text-xl font-bold text-slate-900 mb-2">Our Neutrality Statement</h2>
              <p className="text-slate-700 leading-relaxed text-base italic border-l-4 border-blue-500 pl-4 py-1 mb-8">
                &ldquo;CareerPilot College Finder operates on an uncompromising charter of algorithmic neutrality, institutional independence, and student-first data ethics. Our recommendations exist solely to guide students and families to honest decisions.&rdquo;
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-lg mb-4">
                    1
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">Zero Paid Rankings</h3>
                  <p className="text-sm text-slate-600 mb-3">
                    No college or university can pay to be listed, boost its search ranking, appear prominently, or alter its calculated admission probability.
                  </p>
                  <p className="text-xs text-slate-500 font-mono bg-white p-2 rounded border border-slate-200">
                    Enforcement: All rankings originate strictly from statutory bodies (NIRF, NAAC). Algorithms contain zero sponsored weight coefficients.
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
                  <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-lg mb-4">
                    2
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">Zero Student Lead Selling</h3>
                  <p className="text-sm text-slate-600 mb-3">
                    We strictly refuse to sell student phone numbers, email addresses, names, or entrance ranks to private coaching centres, admission sales agents, or marketing agencies.
                  </p>
                  <p className="text-xs text-slate-500 font-mono bg-white p-2 rounded border border-slate-200">
                    Enforcement: Student data is handled under DPDP principles with ephemeral scorecard parsing and one-click atomic erasure.
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
                  <div className="w-10 h-10 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-lg mb-4">
                    3
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">Zero Sponsored Placement</h3>
                  <p className="text-sm text-slate-600 mb-3">
                    Choice-list order and counselling copilot recommendations will follow deterministic mathematical expected-utility logic based purely on student preferences and verified historical cutoffs once cutoff datasets are loaded into production.
                  </p>
                  <p className="text-xs text-slate-500 font-mono bg-white p-2 rounded border border-slate-200">
                    Enforcement: The choice-list builder code is open to student inspection; when active, every choice explains why it was selected.
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
                  <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-lg mb-4">
                    4
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">Audited Primary Sources with Provenance</h3>
                  <p className="text-sm text-slate-600 mb-3">
                    Live production data covers AISHE (71,023 active colleges) and NIRF 2025 (543 rank entries). When verified JoSAA/MCC cutoff, seat matrix, fee, and placement datasets are loaded, each record will link to its statutory source, cycle year, and SHA-256 snapshot digest.
                  </p>
                  <p className="text-xs text-slate-500 font-mono bg-white p-2 rounded border border-slate-200">
                    Enforcement: Cutoff, fee, and placement tables remain at 0 promoted production rows until verified imports complete.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-8 space-y-4">
              <h2 className="text-xl font-bold text-slate-900">
                Production Indexing Boundaries &amp; Institutional Verification Protocol
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                To protect prospective students from incomplete directory pages or speculative probabilities, CareerPilot separates statutory catalog facts from indexable recommendation claims through strict technical gates:
              </p>
              <ul className="list-disc list-inside space-y-2 text-sm text-slate-700 leading-relaxed">
                <li><strong>Gated College Profile Indexing:</strong> Static and dynamic college profiles expose AISHE code, district/state classification, institution category, and establishment year while retaining <code>noindex, follow</code> in build output until manual statutory source review passes all required verification fields.</li>
                <li><strong>Deterministic API &amp; Fallback Separation:</strong> When educational prediction tables are unpopulated or under maintenance, <Link to="/colleges/predictor" className="text-blue-700 underline">College Predictor</Link> withholds speculative probabilities and refers students to official JoSAA/MCC notices documented under <Link to="/colleges/predictor/methodology" className="text-blue-700 underline">/colleges/predictor/methodology</Link>.</li>
                <li><strong>Direct Institutional Amendments:</strong> Accredited registrar offices and authorized representatives can submit directory updates via <Link to="/colleges/verify" className="text-blue-700 underline">/colleges/verify</Link> or report discrepancies on <Link to="/corrections" className="text-blue-700 underline">/corrections</Link> without any commercial listing requirement.</li>
                <li><strong>Privacy &amp; Review Aggregation Thresholds:</strong> Student-contributed campus insights enforce a minimum k &ge; 5 anonymity threshold before aggregated distributions appear, paired with DPDP Act data-erasure controls detailed in the DPDP tab above.</li>
              </ul>
            </div>
          </div>
        )}

        {/* Tab 2: Statutory Sources & Freshness */}
        {activeTab === 'sources' && (
          <div className="space-y-6">
            {/* Domain Freshness Monitor Status */}
            <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-8">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Domain Freshness &amp; Last Synced Cycles</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(data?.domainFreshness || []).map((dom) => (
                  <div key={dom.domain} className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-slate-900 text-sm">{dom.displayName}</span>
                      <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        <CheckCircle2 className="w-3 h-3" />
                        Tracked
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mb-1">
                      Latest Cycle: <strong className="text-slate-700">{dom.latestCycleYear}</strong>
                    </p>
                    <p className="text-xs text-slate-500 mb-2">
                      Last Checked: <span className="font-mono">{new Date(dom.latestVerifiedDate).toLocaleDateString()}</span>
                    </p>
                    <div className="text-xs text-slate-600 bg-white p-2 rounded border border-slate-200">
                      {dom.staleNotice}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Registered Authority Sources Table */}
            <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-8 overflow-hidden">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Statutory Sources & Attribution Table</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-slate-700 font-semibold">
                    <tr>
                      <th className="py-3 px-4">Source System</th>
                      <th className="py-3 px-4">Governing Authority</th>
                      <th className="py-3 px-4">Role & Scope</th>
                      <th className="py-3 px-4">License Type</th>
                      <th className="py-3 px-4">Portal Link</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-600">
                    {(data?.statutorySources || []).map((src) => (
                      <tr key={src.name} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-medium text-slate-900">{src.name}</td>
                        <td className="py-3 px-4">{src.authority}</td>
                        <td className="py-3 px-4">{src.role}</td>
                        <td className="py-3 px-4">
                          <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-xs font-mono text-slate-800">
                            {src.license}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <a
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 inline-flex items-center gap-1 font-medium"
                          >
                            Official Portal <ExternalLink className="w-3 h-3" />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Known Coverage Gaps (Quarantine Policy for Future JoSAA Imports) */}
            <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-8 overflow-hidden">
              <h2 className="text-xl font-bold text-slate-900 mb-2">Cutoff Import Quarantine Policy (Planned Pipeline Rules)</h2>
              <p className="text-sm text-slate-600 mb-4">
                Zero cutoff rows are currently published (<code>cf_cutoffs = 0</code>) while official cutoff datasets are prepared against primary sources. When verified JoSAA cutoff datasets are loaded, unresolved off-campus or unmapped institution names identified in prior offline reconciliation tests will remain quarantined until exact statutory AISHE identities are matched or approved:
              </p>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-slate-700 font-semibold">
                    <tr>
                      <th className="py-3 px-4">Institution / Group</th>
                      <th className="py-3 px-4">Gap Category</th>
                      <th className="py-3 px-4">Cycles</th>
                      <th className="py-3 px-4">Skipped Rows</th>
                      <th className="py-3 px-4">Policy Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-600">
                    {((data as any)?.knownCoverageGaps || []).map((gap: any) => (
                      <tr key={gap.institutionName} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-medium text-slate-900">{gap.institutionName}</td>
                        <td className="py-3 px-4">{gap.category}</td>
                        <td className="py-3 px-4 whitespace-nowrap">{gap.cycles}</td>
                        <td className="py-3 px-4 font-mono">{Number(gap.skippedRows).toLocaleString()}</td>
                        <td className="py-3 px-4 text-xs text-slate-500">{gap.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Methodology & Backtest Accuracy */}
        {activeTab === 'methodology' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-8">
              <h2 className="text-xl font-bold text-slate-900 mb-2">Planned Predictor v2 Model &amp; Offline Validation Notes</h2>
              <p className="text-sm text-slate-600 mb-6">
                The live admission predictor stays disabled until verified cutoff data is loaded into production. When verified cutoff data is loaded, predictions will use the statistical methodology validated offline below against historical closing-rank benchmarks.
              </p>

              {/* Accuracy Key Metrics (Honest Out-of-Sample LOYO & Clean Untouched 2026) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
                  <span className="block text-2xl font-black text-blue-700">0.1664</span>
                  <span className="text-xs font-semibold text-blue-900">LOYO Out-of-Sample Brier</span>
                  <span className="block text-[11px] text-blue-600 mt-1">Clean 2026 OOS: 0.1574 (vs 0.1798)</span>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
                  <span className="block text-2xl font-black text-emerald-700">+5.88%</span>
                  <span className="text-xs font-semibold text-emerald-900">LOYO OOS Brier Improvement</span>
                  <span className="block text-[11px] text-emerald-600 mt-1">Beats baseline in 2 of 3 yrs (2026 OOS: +12.47%)</span>
                </div>
                <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 text-center">
                  <span className="block text-2xl font-black text-purple-700">79.9%</span>
                  <span className="text-xs font-semibold text-purple-900">LOYO 80% Interval Coverage</span>
                  <span className="block text-[11px] text-purple-600 mt-1">Clean 2026 OOS: 81.3% (nominal 80%)</span>
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
                  <span className="block text-2xl font-black text-amber-700">313,379</span>
                  <span className="text-xs font-semibold text-amber-900">Holdout Probe Predictions</span>
                  <span className="block text-[11px] text-amber-600 mt-1">Walk-forward 24→25: +5.54%, 24+25→26: +12.47%</span>
                </div>
              </div>
              <p className="text-xs text-slate-500 mb-8">
                Methodological honesty note: On the shipped production weights (calibrated on 2024–2025), 2024 and 2025 &ldquo;after&rdquo; metrics are in-sample for calibration; only 2026 (+12.47%) is a clean out-of-sample test. The model beats the 15% baseline in 2 of 3 years (2025 and 2026) and trails the baseline in 2024 under every protocol (-3.19% LOYO OOS, -5.43% uncalibrated, -2.39% in-sample calibration).
              </p>

              {/* Mathematical Foundations */}
              <h3 className="text-lg font-bold text-slate-900 mb-3">Planned Mathematical Foundations</h3>
              <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <h4 className="font-bold text-slate-900 mb-1">1. Log-Normal Distribution Model</h4>
                  <p>
                    Closing rank movements in entrance exams operate on multiplicative ratios rather than additive rank increments. When verified cutoff data is loaded, residuals will be modeled as Gaussian in log-space: <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200">ln(R) ~ N(&mu;, &sigma;&sup2;)</code>.
                  </p>
                </div>
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <h4 className="font-bold text-slate-900 mb-1">2. Hierarchical Bayesian Variance Shrinkage</h4>
                  <p>
                    For programs with fewer than 3 years of counselling history once cutoffs are loaded, sample variance will be shrunk towards branch group and institutional tier empirical priors to prevent variance collapse on short series.
                  </p>
                </div>
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <h4 className="font-bold text-slate-900 mb-1">3. Strict Monotonicity Guarantee</h4>
                  <p>
                    When active, the cumulative distribution function will ensure that for candidate rank <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200">R1 &lt; R2</code> (a better rank), <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200">P(Admission | R1) &ge; P(Admission | R2)</code> across every college and seat category.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Public Corrections Log */}
        {activeTab === 'corrections' && (
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-8">
            <h2 className="text-xl font-bold text-slate-900 mb-2">Public Corrections & Reconciliation Log</h2>
            <p className="text-sm text-slate-600 mb-6">
              In accordance with our data ethics charter, all catalog adjustments, deduplication reconciliations, and reporting corrections are logged publicly.
            </p>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-slate-700 font-semibold">
                  <tr>
                    <th className="py-3 px-4">Correction ID</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Entity</th>
                    <th className="py-3 px-4">Description</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-600">
                  {(data?.correctionsLog || []).map((corr) => (
                    <tr key={corr.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-blue-600">{corr.id}</td>
                      <td className="py-3 px-4 text-xs font-mono">{corr.date}</td>
                      <td className="py-3 px-4 font-medium text-slate-900">{corr.entity}</td>
                      <td className="py-3 px-4">{corr.description}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-medium capitalize">
                          <CheckCircle2 className="w-3 h-3" />
                          {corr.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 5: DPDP Rights & Grievance Contact */}
        {activeTab === 'dpdp' && (
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-8">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Student Rights under DPDP Act, 2023</h2>
            <div className="space-y-4 text-sm text-slate-700 leading-relaxed mb-8">
              <p>
                CareerPilot complies with India&apos;s Digital Personal Data Protection (DPDP) Act, 2023. We maintain a zero-compromise posture regarding student information:
              </p>
              <ul className="list-disc list-inside space-y-2 pl-2">
                <li><strong>Purpose Limitation:</strong> Your data is used exclusively to evaluate admission probabilities and provide counselling guidance. It is never sold, leased, or transferred.</li>
                <li><strong>Ephemeral Scorecard Processing:</strong> Exam scorecards uploaded for document verification are parsed in-memory and discarded immediately without persistent file storage.</li>
                <li><strong>Right to Complete Erasure:</strong> You can atomically delete your profile, preferences, and advisor conversation history anytime via account settings (<code className="bg-slate-100 px-1 rounded font-mono text-xs">DELETE /colleges/user/data</code>).</li>
                <li><strong>Minimum-Count Suppression (k &ge; 5):</strong> Student campus reviews are suppressed until at least 5 students submit ratings (k &ge; 5) to prevent personal identification.</li>
              </ul>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
              <h3 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
                <Mail className="w-5 h-5 text-blue-600" />
                Data Protection & Grievance Redressal Officer
              </h3>
              <p className="text-sm text-slate-600 mb-1">
                For corrections, data disputes, or privacy inquiries:
              </p>
              <p className="text-sm font-semibold text-blue-700 mb-1">
                <a href={`mailto:${SITE_CONFIG.emails.grievance}`}>{SITE_CONFIG.emails.grievance}</a>
              </p>
              <p className="text-xs text-slate-500">
                {data.grievanceRedressal.responseSla}{' '}
                See <Link to="/privacy-policy#grievance-officer" className="text-blue-700 underline">Grievance Officer</Link> details under Privacy Policy for statutory IT Rules 2021 redressal.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TransparencyPage;

