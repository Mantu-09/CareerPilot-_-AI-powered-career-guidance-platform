import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCollegeRoi } from '../services/collegeFinderApi';
import { RoiAnalysisResponseData } from '../types/collegeFinder.types';

interface CostAndRoiTabProps {
  collegeId: string;
  collegeName: string;
}

export const CostAndRoiTab: React.FC<CostAndRoiTabProps> = ({ collegeId, collegeName }) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [data, setData] = useState<RoiAnalysisResponseData | null>(null);
  const [error, setError] = useState<string | null>(null);

  // User interactive state for loan calculator
  const [downPayment, setDownPayment] = useState<number>(0);
  const [interestRate, setInterestRate] = useState<number>(8.5);
  const [tenureYears, setTenureYears] = useState<number>(7);
  const [extras, setExtras] = useState<number>(0);
  const [activeHonestyTab, setActiveHonestyTab] = useState<'salary' | 'rate'>('salary');

  useEffect(() => {
    let isMounted = true;
    async function loadRoi() {
      setLoading(true);
      try {
        const result = await getCollegeRoi(collegeId, {
          downPayment,
          interestRate,
          tenure: tenureYears,
          extras,
        });
        if (isMounted) {
          setData(result);
          setError(null);
        }
      } catch (err: any) {
        if (isMounted) setError(err.message || 'Failed to load cost and ROI');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadRoi();
    return () => {
      isMounted = false;
    };
  }, [collegeId, downPayment, interestRate, tenureYears, extras]);

  if (loading && !data) {
    return (
      <div className="py-12 text-center text-gray-500">
        <div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-3"></div>
        <p className="text-sm">Calculating true cost and return on investment...</p>
      </div>
    );
  }

  // When no cost data exists
  if (!data || !data.roi || (!data.roi.cost.totalCostInr && !data.roi.medianSalaryInr)) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-8 text-center my-6">
        <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4 text-xl">
          ₹
        </div>
        <h3 className="text-lg font-bold text-gray-900 mb-2">Cost & ROI Data Not Available Yet</h3>
        <p className="text-sm text-gray-600 max-w-md mx-auto mb-6">
          We do not have published institutional fee schedules or NIRF DCS disclosures on file for {collegeName}.
          Are you an administrator or representative of this institution?
        </p>
        <Link
          to={`/colleges/${collegeId}/claim`}
          className="inline-flex items-center px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 transition"
        >
          Claim this college & submit fee schedule →
        </Link>
      </div>
    );
  }

  const { cost, loan, medianSalaryInr, yearsToRepayRatio, cautionFlags } = data.roi;
  const { honestyPanel } = data;

  return (
    <div className="space-y-8 my-6">
      {/* Caution Alerts */}
      {cautionFlags && cautionFlags.length > 0 && (
        <div className="bg-amber-50 border border-amber-300 rounded-lg p-4 space-y-2">
          {cautionFlags.map((flag, idx) => (
            <div key={idx} className="flex items-start gap-2 text-xs text-amber-800">
              <span className="font-bold">⚠️</span>
              <span>{flag}</span>
            </div>
          ))}
        </div>
      )}

      {/* Main Grid: Degree Cost & Loan EMI Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Degree Cost Breakdown Card */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                <span>💰</span> True Cost of Degree ({cost.durationYears} Years)
              </h3>
              <span
                className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                  cost.isComplete ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-800'
                }`}
              >
                {cost.isComplete ? 'Verified Complete' : 'Partial Schedule'}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <div className="flex justify-between items-center text-sm py-1 border-b border-gray-50">
                <span className="text-gray-600">Tuition ({cost.durationYears} yrs):</span>
                <span className="font-semibold text-gray-900">
                  {cost.tuitionTotalInr ? `₹${cost.tuitionTotalInr.toLocaleString('en-IN')}` : <span className="text-amber-600 italic">Missing</span>}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm py-1 border-b border-gray-50">
                <span className="text-gray-600">Hostel Accommodation:</span>
                <span className="font-semibold text-gray-900">
                  {cost.hostelTotalInr ? `₹${cost.hostelTotalInr.toLocaleString('en-IN')}` : <span className="text-gray-400 italic">Not reported</span>}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm py-1 border-b border-gray-50">
                <span className="text-gray-600">Mess / Catering:</span>
                <span className="font-semibold text-gray-900">
                  {cost.messTotalInr ? `₹${cost.messTotalInr.toLocaleString('en-IN')}` : <span className="text-gray-400 italic">Not reported</span>}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm py-1 border-b border-gray-50">
                <span className="text-gray-600">One-Time Admission & Caution:</span>
                <span className="font-semibold text-gray-900">
                  {cost.oneTimeTotalInr ? `₹${cost.oneTimeTotalInr.toLocaleString('en-IN')}` : <span className="text-gray-400 italic">Not reported</span>}
                </span>
              </div>

              {/* User Extras Input */}
              <div className="pt-2">
                <label className="text-xs font-medium text-gray-700 block mb-1">
                  Add personal expenses (Books, Laptop, Travel, Supplies):
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-gray-400 text-sm">₹</span>
                  <input
                    type="number"
                    min="0"
                    step="5000"
                    value={extras || ''}
                    onChange={(e) => setExtras(Math.max(0, Number(e.target.value) || 0))}
                    placeholder="0"
                    className="w-full pl-7 pr-3 py-1.5 border border-gray-300 rounded-md text-sm focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-100 bg-gray-50 -mx-6 -mb-6 p-6 rounded-b-xl">
            <div className="flex justify-between items-baseline">
              <span className="text-sm font-bold text-gray-800">Total Estimated Cost:</span>
              <span className="text-2xl font-black text-indigo-700">
                {cost.totalCostInr ? `₹${cost.totalCostInr.toLocaleString('en-IN')}` : 'N/A'}
              </span>
            </div>
            <p className="text-[11px] text-gray-500 mt-1 font-mono">
              Formula: {cost.formula}
            </p>
          </div>
        </div>

        {/* Loan Calculator & Repayment Card */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                <span>🏦</span> Student Loan & EMI Simulator
              </h3>
              <span className="text-xs bg-indigo-50 text-indigo-700 font-semibold px-2 py-0.5 rounded">
                Formula: Reducing Balance
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-4">
              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Down Payment (₹):</label>
                <input
                  type="number"
                  min="0"
                  step="10000"
                  value={downPayment || ''}
                  onChange={(e) => setDownPayment(Math.max(0, Number(e.target.value) || 0))}
                  placeholder="0"
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-md text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Loan Tenure (Years):</label>
                <select
                  value={tenureYears}
                  onChange={(e) => setTenureYears(Number(e.target.value))}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-md text-sm bg-white"
                >
                  <option value={3}>3 Years (36 mos)</option>
                  <option value={5}>5 Years (60 mos)</option>
                  <option value={7}>7 Years (84 mos)</option>
                  <option value={10}>10 Years (120 mos)</option>
                  <option value={15}>15 Years (180 mos)</option>
                </select>
              </div>

              <div className="col-span-2">
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-medium text-gray-700">Interest Rate: {interestRate}% p.a.</label>
                </div>
                <input
                  type="range"
                  min="6.5"
                  max="14.0"
                  step="0.25"
                  value={interestRate}
                  onChange={(e) => setInterestRate(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
                <div className="flex justify-between text-[10px] text-gray-400">
                  <span>6.5% (Govt Subsidized)</span>
                  <span>8.5% (Typical Bank)</span>
                  <span>14% (NBFC/Unsecured)</span>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-indigo-50/60 rounded-lg space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-600">Principal Loan Amount:</span>
                <span className="font-semibold text-gray-900">₹{loan.principalInr.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Interest Payable:</span>
                <span className="font-semibold text-gray-900">₹{loan.totalInterestInr.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Repayment:</span>
                <span className="font-bold text-gray-900">₹{loan.totalRepaymentInr.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-100 bg-gray-50 -mx-6 -mb-6 p-6 rounded-b-xl flex justify-between items-center">
            <div>
              <span className="text-xs text-gray-500 uppercase tracking-wider block">Estimated Monthly EMI</span>
              <span className="text-2xl font-black text-gray-900">
                ₹{loan.monthlyEmiInr.toLocaleString('en-IN')}
                <span className="text-xs font-normal text-gray-500"> / mo</span>
              </span>
            </div>
            {yearsToRepayRatio !== null && (
              <div className="text-right">
                <span className="text-xs text-gray-500 uppercase tracking-wider block">Years of Median Salary</span>
                <span className="text-xl font-bold text-indigo-600">
                  {yearsToRepayRatio} yrs
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Honesty Panel: Median vs Average vs Highest Package */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
        <div className="flex items-center gap-2 border-b border-gray-100 pb-3 mb-4">
          <span className="text-lg">🛡️</span>
          <h3 className="font-bold text-gray-900 text-base">Consumer Transparency & Honesty Panel</h3>
        </div>

        <div className="flex gap-2 border-b border-gray-200 mb-4">
          <button
            onClick={() => setActiveHonestyTab('salary')}
            className={`pb-2 px-3 text-sm font-semibold transition ${
              activeHonestyTab === 'salary'
                ? 'border-b-2 border-indigo-600 text-indigo-600'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            Median vs Average vs Highest Package
          </button>
          <button
            onClick={() => setActiveHonestyTab('rate')}
            className={`pb-2 px-3 text-sm font-semibold transition ${
              activeHonestyTab === 'rate'
                ? 'border-b-2 border-indigo-600 text-indigo-600'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            How to Read Placement Rates
          </button>
        </div>

        {activeHonestyTab === 'salary' ? (
          <div className="space-y-3 text-sm text-gray-700">
            <div className="bg-red-50 border-l-4 border-red-400 p-3 rounded">
              <span className="font-bold text-red-900">Why Highest Package is Misleading: </span>
              <span className="text-red-800">{honestyPanel.medianVsAverageVsHighest.highestExplainer}</span>
            </div>
            <div className="bg-amber-50 border-l-4 border-amber-400 p-3 rounded">
              <span className="font-bold text-amber-900">Why Average is Skewed: </span>
              <span className="text-amber-800">{honestyPanel.medianVsAverageVsHighest.averageExplainer}</span>
            </div>
            <div className="bg-green-50 border-l-4 border-green-500 p-3 rounded">
              <span className="font-bold text-green-900">Why Median is the Gold Standard: </span>
              <span className="text-green-800">{honestyPanel.medianVsAverageVsHighest.medianExplainer}</span>
            </div>
          </div>
        ) : (
          <div className="space-y-3 text-sm text-gray-700">
            <div className="bg-blue-50 border-l-4 border-blue-500 p-3 rounded">
              <p className="font-bold text-blue-900 mb-1">{honestyPanel.placementRateReadingGuide.title}</p>
              <p className="font-mono text-xs text-blue-800 mb-2">{honestyPanel.placementRateReadingGuide.formula}</p>
              <p className="text-blue-900 text-xs mb-1">{honestyPanel.placementRateReadingGuide.distinction}</p>
              <p className="text-blue-900 text-xs">{honestyPanel.placementRateReadingGuide.higherStudiesNote}</p>
            </div>
          </div>
        )}

        <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center text-xs text-gray-500">
          <span>{data.roi.provenance.selfDeclaredNotice}</span>
          <Link to={`/colleges/${collegeId}/claim`} className="text-indigo-600 hover:underline">
            Is this your college? Claim it →
          </Link>
        </div>
      </div>
    </div>
  );
};
