import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCollegePlacements } from '../services/collegeFinderApi';
import { PlacementItem } from '../types/collegeFinder.types';

interface PlacementsTabProps {
  collegeId: string;
  collegeName: string;
}

export const PlacementsTab: React.FC<PlacementsTabProps> = ({ collegeId, collegeName }) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [placements, setPlacements] = useState<PlacementItem[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<string>('ALL');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      setLoading(true);
      try {
        const result = await getCollegePlacements(collegeId);
        if (isMounted) {
          if (result && result.placements) {
            setPlacements(result.placements);
          } else {
            setPlacements([]);
          }
          setError(null);
        }
      } catch (err: any) {
        if (isMounted) setError(err.message || 'Failed to load placements');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    load();
    return () => {
      isMounted = false;
    };
  }, [collegeId]);

  if (loading) {
    return (
      <div className="py-12 text-center text-gray-500">
        <div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-3"></div>
        <p className="text-sm">Loading verified NIRF DCS placement figures...</p>
      </div>
    );
  }

  if (placements.length === 0) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-8 text-center my-6">
        <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4 text-xl">
          📊
        </div>
        <h3 className="text-lg font-bold text-gray-900 mb-2">Placement Records Not Available Yet</h3>
        <p className="text-sm text-gray-600 max-w-md mx-auto mb-6">
          Official NIRF DCS placement disclosures have not yet been linked for {collegeName}.
          Are you an administrator or representative of this institution?
        </p>
        <Link
          to={`/colleges/${collegeId}/claim`}
          className="inline-flex items-center px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 transition"
        >
          Claim this college & submit placement data →
        </Link>
      </div>
    );
  }

  const distinctLevels = Array.from(new Set(placements.map((p) => p.level)));
  const filtered = selectedLevel === 'ALL' ? placements : placements.filter((p) => p.level === selectedLevel);
  const latest = filtered[0] || placements[0];

  return (
    <div className="space-y-6 my-6">
      {/* Top Banner KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Median Salary Card */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">
            Annual Median Salary ({latest.level})
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-gray-900">
              ₹{Number(latest.medianSalaryInr).toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-gray-500">/ year</span>
          </div>
          {latest.amountInWords && (
            <div className="mt-2 text-[11px] text-green-700 bg-green-50 px-2 py-0.5 rounded inline-block font-medium">
              ✓ Verified in words: "{latest.amountInWords}"
            </div>
          )}
        </div>

        {/* Placement Rate Card */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">
            Graduation Placement Rate
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`text-3xl font-black ${
                latest.isLowPlacement ? 'text-amber-600' : 'text-indigo-600'
              }`}
            >
              {latest.placementRatePct}%
            </span>
            <span className="text-xs text-gray-500">
              ({latest.placed} placed / {latest.graduates} graduates)
            </span>
          </div>
          <div className="mt-2 text-[11px] text-gray-500">
            Formula: Placed ÷ Graduating in Minimum Time
          </div>
        </div>

        {/* Higher Studies Card */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">
            Higher Studies Progression
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-purple-600">
              {latest.higherStudiesRatePct}%
            </span>
            <span className="text-xs text-gray-500">
              ({latest.higherStudies} opted for M.Tech/MS/MBA)
            </span>
          </div>
          <div className="mt-2 text-[11px] text-purple-700 bg-purple-50 px-2 py-0.5 rounded inline-block">
            Excluded from placement numerator
          </div>
        </div>
      </div>

      {/* Level Filter Tabs */}
      {distinctLevels.length > 1 && (
        <div className="flex gap-2 border-b border-gray-200 pb-2">
          <button
            onClick={() => setSelectedLevel('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              selectedLevel === 'ALL'
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            All Programmes ({placements.length})
          </button>
          {distinctLevels.map((lvl) => (
            <button
              key={lvl}
              onClick={() => setSelectedLevel(lvl)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                selectedLevel === lvl
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {lvl} ({placements.filter((p) => p.level === lvl).length})
            </button>
          ))}
        </div>
      )}

      {/* Historical Batches Table */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h4 className="font-bold text-gray-900 text-sm">
            NIRF DCS Self-Disclosed Placement History
          </h4>
          <span className="text-xs text-gray-500">
            Scope: Programme-Level (Not Branch-Specific)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-600">
            <thead className="bg-gray-50/50 text-gray-500 uppercase tracking-wider text-[10px] border-b border-gray-100">
              <tr>
                <th className="py-3 px-4">Batch</th>
                <th className="py-3 px-4">Level</th>
                <th className="py-3 px-4">Intake</th>
                <th className="py-3 px-4">Graduated</th>
                <th className="py-3 px-4">Placed</th>
                <th className="py-3 px-4">Placement Rate</th>
                <th className="py-3 px-4">Higher Studies</th>
                <th className="py-3 px-4">Median Salary</th>
                <th className="py-3 px-4">Status / Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50/50 transition">
                  <td className="py-3 px-4 font-bold text-gray-900">
                    {row.graduatingBatchYear}
                    <span className="block text-[10px] text-gray-400 font-normal">
                      AY {row.academicYear}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded font-mono text-[11px]">
                      {row.level}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {row.intake || 'N/A'}
                    {row.lateralEntry ? <span className="text-gray-400"> (+{row.lateralEntry} lat)</span> : ''}
                  </td>
                  <td className="py-3 px-4 font-medium text-gray-800">{row.graduates}</td>
                  <td className="py-3 px-4 font-semibold text-indigo-700">{row.placed}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`font-bold ${
                        row.isLowPlacement ? 'text-amber-600' : 'text-gray-900'
                      }`}
                    >
                      {row.placementRatePct}%
                    </span>
                    {row.isLowPlacement && (
                      <span className="block text-[10px] text-amber-600">Under 50%</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {row.higherStudies} ({row.higherStudiesRatePct}%)
                  </td>
                  <td className="py-3 px-4 font-bold text-gray-900">
                    ₹{Number(row.medianSalaryInr).toLocaleString('en-IN')}
                    {row.amountInWords && (
                      <span className="block text-[10px] text-gray-500 font-normal truncate max-w-[150px]">
                        {row.amountInWords}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {row.salaryWordsMatched ? (
                      <span className="text-green-700 bg-green-50 px-2 py-0.5 rounded text-[10px] font-semibold">
                        Words Matched
                      </span>
                    ) : (
                      <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded text-[10px] font-semibold">
                        Review Needed
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer Receipt Notice */}
        <div className="px-6 py-3 bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs text-gray-500">
          <span>
            ℹ️ <strong>Legal Notice:</strong> Placements and median salaries are self-declared by the institution to NIRF (not third-party audited).
          </span>
          <Link to={`/colleges/${collegeId}/claim`} className="text-indigo-600 hover:underline">
            Is this your college? Claim it →
          </Link>
        </div>
      </div>
    </div>
  );
};
