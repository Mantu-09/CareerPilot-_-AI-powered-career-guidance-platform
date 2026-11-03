import React, { useState, useEffect } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Database,
  FileSpreadsheet,
  GraduationCap,
  Layers,
  RefreshCw,
  Search,
  Sparkles,
  TrendingUp,
  XCircle,
  ArrowRight,
} from 'lucide-react';
import { fetchDashboardMetrics } from '../services/cfAdmin.api';

interface DashboardData {
  completenessBands: {
    band_0_24: number;
    band_25_49: number;
    band_50_74: number;
    band_75_100: number;
    totalColleges: number;
  };
  missingData: {
    missingFees: number;
    missingPlacements: number;
    missingCutoffs: number;
    missingPrograms: number;
  };
  staleData: {
    staleFees: number;
    stalePlacements: number;
    staleCutoffs: number;
    totalStale: number;
  };
  candidates: {
    pending: number;
    approved: number;
    rejected: number;
  };
  totals: {
    colleges: number;
    fees: number;
    placements: number;
    cutoffs: number;
    programs: number;
  };
}

interface CfDataHealthDashboardProps {
  onNavigateTab?: (tab: 'dashboard' | 'import' | 'editor' | 'review') => void;
}

export const CfDataHealthDashboard: React.FC<CfDataHealthDashboardProps> = ({ onNavigateTab }) => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchDashboardMetrics();
      if (res.success && res.dashboard) {
        setData(res.dashboard);
      } else {
        setError(res.message || 'Failed to load dashboard metrics');
      }
    } catch (err: any) {
      setError(err.message || 'Network error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-16">
        <RefreshCw className="w-8 h-8 text-primary-600 animate-spin mb-4" />
        <p className="text-gray-600 dark:text-gray-300 font-medium">Computing Data Health Metrics...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 text-center">
        <XCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-red-800 dark:text-red-300 mb-1">Failed to Load Metrics</h3>
        <p className="text-sm text-red-600 dark:text-red-400 mb-4">{error}</p>
        <button
          onClick={loadData}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition"
        >
          Retry
        </button>
      </div>
    );
  }

  const { completenessBands, missingData, staleData, candidates, totals } = data;
  const total = totals.colleges || 1;

  const pct0_24 = Math.round((completenessBands.band_0_24 / total) * 100);
  const pct25_49 = Math.round((completenessBands.band_25_49 / total) * 100);
  const pct50_74 = Math.round((completenessBands.band_50_74 / total) * 100);
  const pct75_100 = Math.round((completenessBands.band_75_100 / total) * 100);

  return (
    <div className="space-y-6">
      {/* Top Banner Alert if Pending Candidates or Stale Records */}
      {candidates.pending > 0 && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-400 flex-shrink-0" />
            <div>
              <h4 className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                {candidates.pending} Pending Match Candidates Require Review
              </h4>
              <p className="text-xs text-amber-700 dark:text-amber-300">
                Unresolved fuzzy match candidates from official NIRF/AICTE imports waiting for administrative verification.
              </p>
            </div>
          </div>
          {onNavigateTab && (
            <button
              onClick={() => onNavigateTab('review')}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
            >
              Open Queue <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Total Institutions</span>
            <GraduationCap className="w-5 h-5 text-primary-500" />
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {totals.colleges.toLocaleString()}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Colleges, Universities & Standalone</div>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Fees Records</span>
            <Layers className="w-5 h-5 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {totals.fees.toLocaleString()}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Tuition, hostel, and total packages</div>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Placements</span>
            <TrendingUp className="w-5 h-5 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {totals.placements.toLocaleString()}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Median salaries & placement rates</div>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Cutoff Ranks</span>
            <Activity className="w-5 h-5 text-purple-500" />
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {totals.cutoffs.toLocaleString()}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">JoSAA & state counselling ranks</div>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Programmes</span>
            <Database className="w-5 h-5 text-orange-500" />
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {totals.programs.toLocaleString()}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Degrees, streams & specializations</div>
        </div>
      </div>

      {/* Completeness Distribution Section */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary-500" />
              Data Completeness Score Distribution
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Score (0–100) reflects verified facts: Identity (30), Ranking (15), Fees (20), Placements (20), Cutoffs (15).
            </p>
          </div>
          <button
            onClick={loadData}
            title="Refresh metrics"
            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-500 dark:text-gray-400 transition"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Multi-segment Progress Bar */}
        <div className="h-4 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden flex mb-4">
          <div
            style={{ width: `${pct0_24}%` }}
            className="bg-red-400 h-full transition-all"
            title={`0-24% (Needs Basic Data): ${completenessBands.band_0_24}`}
          />
          <div
            style={{ width: `${pct25_49}%` }}
            className="bg-amber-400 h-full transition-all"
            title={`25-49% (Ranked / Base Identity): ${completenessBands.band_25_49}`}
          />
          <div
            style={{ width: `${pct50_74}%` }}
            className="bg-blue-400 h-full transition-all"
            title={`50-74% (Partially Enriched): ${completenessBands.band_50_74}`}
          />
          <div
            style={{ width: `${pct75_100}%` }}
            className="bg-emerald-500 h-full transition-all"
            title={`75-100% (High Quality AI Grounding): ${completenessBands.band_75_100}`}
          />
        </div>

        {/* Legend */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <div className="font-semibold text-red-800 dark:text-red-300">0 – 24 (Base Identity Only)</div>
            <div className="text-lg font-bold text-red-900 dark:text-red-100 mt-1">
              {completenessBands.band_0_24.toLocaleString()}{' '}
              <span className="text-xs font-normal text-red-700 dark:text-red-400">({pct0_24}%)</span>
            </div>
          </div>

          <div className="p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
            <div className="font-semibold text-amber-800 dark:text-amber-300">25 – 49 (Ranked / Identity)</div>
            <div className="text-lg font-bold text-amber-900 dark:text-amber-100 mt-1">
              {completenessBands.band_25_49.toLocaleString()}{' '}
              <span className="text-xs font-normal text-amber-700 dark:text-amber-400">({pct25_49}%)</span>
            </div>
          </div>

          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <div className="font-semibold text-blue-800 dark:text-blue-300">50 – 74 (Partially Enriched)</div>
            <div className="text-lg font-bold text-blue-900 dark:text-blue-100 mt-1">
              {completenessBands.band_50_74.toLocaleString()}{' '}
              <span className="text-xs font-normal text-blue-700 dark:text-blue-400">({pct50_74}%)</span>
            </div>
          </div>

          <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
            <div className="font-semibold text-emerald-800 dark:text-emerald-300">75 – 100 (Full Facts Ready)</div>
            <div className="text-lg font-bold text-emerald-900 dark:text-emerald-100 mt-1">
              {completenessBands.band_75_100.toLocaleString()}{' '}
              <span className="text-xs font-normal text-emerald-700 dark:text-emerald-400">({pct75_100}%)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Grid: Missing Data vs Stale Data */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Missing Facts */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm">
          <h3 className="text-base font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            Fact Coverage Deficits
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
            Institutions that lack specific grounding dimensions for student comparisons.
          </p>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <span className="text-sm text-gray-700 dark:text-gray-200 font-medium">Missing Fee Structures</span>
              <span className="text-sm font-bold text-gray-900 dark:text-white">
                {missingData.missingFees.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <span className="text-sm text-gray-700 dark:text-gray-200 font-medium">Missing Placement Statistics</span>
              <span className="text-sm font-bold text-gray-900 dark:text-white">
                {missingData.missingPlacements.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <span className="text-sm text-gray-700 dark:text-gray-200 font-medium">Missing Admission Cutoff Ranks</span>
              <span className="text-sm font-bold text-gray-900 dark:text-white">
                {missingData.missingCutoffs.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <span className="text-sm text-gray-700 dark:text-gray-200 font-medium">Missing Academic Programmes</span>
              <span className="text-sm font-bold text-gray-900 dark:text-white">
                {missingData.missingPrograms.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Stale Data & Candidate Queue */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-500" />
              Data Freshness & Review Queue
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
              Records older than 12 months require updated circulars or current academic year audits.
            </p>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <span className="text-sm text-gray-700 dark:text-gray-200 font-medium">Stale Fees (&gt;12 Months / &lt;2024)</span>
                <span className="text-sm font-bold text-amber-600 dark:text-amber-400">
                  {staleData.staleFees.toLocaleString()}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <span className="text-sm text-gray-700 dark:text-gray-200 font-medium">Stale Placement Data</span>
                <span className="text-sm font-bold text-amber-600 dark:text-amber-400">
                  {staleData.stalePlacements.toLocaleString()}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <span className="text-sm text-gray-700 dark:text-gray-200 font-medium">Stale Cutoffs</span>
                <span className="text-sm font-bold text-amber-600 dark:text-amber-400">
                  {staleData.staleCutoffs.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {onNavigateTab && (
            <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <button
                onClick={() => onNavigateTab('import')}
                className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-semibold flex items-center gap-2 transition"
              >
                <FileSpreadsheet className="w-4 h-4" /> Start Bulk Import
              </button>
              <button
                onClick={() => onNavigateTab('editor')}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-100 rounded-lg text-xs font-semibold flex items-center gap-2 transition"
              >
                <Search className="w-4 h-4" /> Open College Editor
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
