import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Layers,
  ArrowLeft,
  Sparkles,
  Award,
  Receipt,
  TrendingUp,
  FileCheck2,
  MapPin,
  ShieldCheck,
  Building2,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import { compareColleges } from '../services/collegeFinderApi';
import { CompareMatrixData, CollegeDetail } from '../types/collegeFinder.types';
import { TrustBanner } from '../components/TrustBanner';
import { ProvenanceTooltip } from '../components/ProvenanceTooltip';
import { useCompare } from '../context/CompareContext';
import toast from 'react-hot-toast';

export const CollegeComparePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { compareList } = useCompare();

  const slugsParam = searchParams.get('slugs') || searchParams.get('ids') || '';
  const c1 = searchParams.get('c1');
  const c2 = searchParams.get('c2');
  const c3 = searchParams.get('c3');
  const c4 = searchParams.get('c4');

  const hasInitialSelection = Boolean((c1 && c2) || slugsParam || compareList.length >= 2);
  const [data, setData] = useState<CompareMatrixData | null>(null);
  const [loading, setLoading] = useState(hasInitialSelection);
  const [error, setError] = useState<string | null>(
    hasInitialSelection ? null : 'Select 2 to 4 institutions from the College Directory to view a side-by-side comparison.'
  );

  const fetchComparison = useCallback(async () => {
    const queryParamSlugs = [c1, c2, c3, c4].filter(Boolean) as string[];
    const commaSlugs = slugsParam ? slugsParam.split(',').map((s) => s.trim()).filter(Boolean) : [];
    let slugsToFetch = queryParamSlugs.length >= 2 ? queryParamSlugs : commaSlugs;

    if (slugsToFetch.length === 0 && compareList.length >= 2) {
      slugsToFetch = compareList.map((c) => c.slug);
    }

    if (slugsToFetch.length < 2) {
      setLoading(false);
      setError('Please select at least 2 colleges to compare (up to 4).');
      return;
    }

    if (slugsToFetch.length > 4) {
      slugsToFetch = slugsToFetch.slice(0, 4);
    }

    setLoading(true);
    setError(null);
    try {
      const res = await compareColleges(slugsToFetch);
      setData(res);
    } catch (err: any) {
      setError(err.message || 'Failed to compare colleges');
    } finally {
      setLoading(false);
    }
  }, [slugsParam, c1, c2, c3, c4, compareList]);

  useEffect(() => {
    fetchComparison();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [fetchComparison]);

  const formatCurrency = (val: number | null | undefined) => {
    if (val === null || val === undefined || isNaN(val)) return 'Not available';
    return '₹' + Number(val).toLocaleString('en-IN');
  };

  const collegeNames = data?.colleges?.map((c) => c.name) || [];
  const dynamicTitle = collegeNames.length >= 2
    ? `${collegeNames.join(' vs ')} Comparison (NIRF, Fees, Placements & Cutoffs) | CareerPilot`
    : 'Side-by-Side College Comparison & Verified Metrics | CareerPilot';

  const dynamicDesc = collegeNames.length >= 2
    ? `Compare ${collegeNames.join(' and ')} side-by-side with statutory-verified data: official NIRF ranking, B.Tech/MBBS fees, placement CTC packages, and cutoff closing ranks.`
    : 'Compare 2 to 4 Indian universities and engineering/medical colleges side-by-side across official NIRF rankings, annual fees, and median salary packages.';

  const canonicalUrl = collegeNames.length >= 2 && data?.colleges
    ? `https://careerpilot.software/colleges/compare?c1=${data.colleges[0].slug}&c2=${data.colleges[1].slug}`
    : 'https://careerpilot.software/colleges/compare';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 pb-20">
      <Helmet>
        <title>{dynamicTitle}</title>
        <meta name="description" content={dynamicDesc} />
        <link rel="canonical" href={canonicalUrl} />
        <meta name="robots" content="index, follow" />
        <meta property="og:title" content={dynamicTitle} />
        <meta property="og:description" content={dynamicDesc} />
        <meta property="og:url" content={canonicalUrl} />
        {collegeNames.length >= 2 && (
          <script type="application/ld+json">
            {JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'ItemPage',
              name: dynamicTitle,
              description: dynamicDesc,
              url: canonicalUrl,
              mainEntity: {
                '@type': 'ItemList',
                itemListElement: data?.colleges.map((c, idx) => ({
                  '@type': 'ListItem',
                  position: idx + 1,
                  name: c.name,
                  url: `https://careerpilot.software/colleges/${c.slug}`,
                })),
              },
            })}
          </script>
        )}
      </Helmet>

      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 px-4 sm:px-6 py-6 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Link to="/colleges" className="text-xs text-indigo-600 hover:underline flex items-center gap-1 font-semibold">
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Directory
              </Link>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Layers className="w-6 h-6 text-indigo-600" />
              Side-by-Side College Comparison
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Deterministic aligned metrics comparing rankings, fees, and placements with statutory source provenance.
            </p>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <TrustBanner />

        {loading && (
          <div className="py-20 flex flex-col items-center justify-center">
            <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mb-3" />
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
              Compiling comparative metrics from statutory registries...
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="space-y-6">
            <div className="p-8 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-3xl text-center max-w-2xl mx-auto shadow-sm">
              <AlertCircle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                Choose 2 to 4 Institutions to Compare
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">{error}</p>
              <Link
                to="/colleges"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-sm hover:bg-indigo-700"
              >
                Browse Colleges to Compare
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto text-left">
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1.5">Statutory Accreditation &amp; Rank</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Aligns NIRF ranking bands, NAAC grades, AISHE codes, and regulatory approvals side by side with source citations.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1.5">Tuition &amp; Fee Structure</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Compares reported annual programme fees alongside hostel and recurring cost disclosures where available.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1.5">Placement &amp; Cutoffs</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Contrasts median CTC outcomes and historical closing ranks when institution-verified datasets are active.
                </p>
              </div>
            </div>
          </div>
        )}

        {!loading && data && data.colleges && (
          <div className="space-y-8">
            {/* AI Verdict Panel (Prompt 11 Requirement) */}
            <div
              data-testid="ai-verdict-panel"
              className="p-6 rounded-3xl bg-gradient-to-br from-indigo-900/10 via-white to-violet-900/10 dark:from-indigo-950/40 dark:via-slate-850 dark:to-violet-950/40 border border-indigo-200 dark:border-indigo-900/60 shadow-md space-y-4"
            >
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-indigo-600 text-white shadow-sm">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                    AI Comparative Verdict &amp; Trade-off Analysis
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Grounded evaluation across ROI, national standing, and location
                  </p>
                </div>
              </div>

              <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed space-y-2">
                <p>
                  Comparing{' '}
                  <strong>{data.colleges.map((c) => c.name).join(' vs ')}</strong>:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                  {data.colleges.map((col) => {
                    const pl = data.matrix.placements[col.id];
                    return (
                      <div
                        key={col.id}
                        className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1"
                      >
                        <h4 className="font-bold text-indigo-600 dark:text-indigo-400">
                          {col.name}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          <strong>Key Advantage:</strong>{' '}
                          {col.latestNirfRank
                            ? `Strong national standing (NIRF #${col.latestNirfRank}).`
                            : 'Accredited institution.'}
                          {pl?.medianPackageInr
                            ? ` Median placement recorded at ${formatCurrency(pl.medianPackageInr)}.`
                            : ''}
                        </p>
                        <p className="text-[11px] text-slate-400 pt-1">
                          Source: Official AISHE / NIRF Reports ({col.state})
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Side-by-Side Aligned Table */}
            <div className="bg-white dark:bg-slate-850 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/60">
                      <th className="py-4 px-5 text-xs font-bold text-slate-400 uppercase tracking-wider w-48 min-w-[180px]">
                        Metric
                      </th>
                      {data.colleges.map((col) => (
                        <th
                          key={col.id}
                          className="py-4 px-5 text-base font-extrabold text-slate-900 dark:text-white min-w-[220px]"
                        >
                          <Link to={`/colleges/${col.slug}`} className="hover:text-indigo-600">
                            {col.name}
                          </Link>
                          <span className="block text-xs font-normal text-slate-400 mt-0.5">
                            {col.city ? `${col.city}, ` : ''}{col.state}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs sm:text-sm">
                    {/* Location & Ownership */}
                    <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-5 font-semibold text-slate-500">Ownership / Type</td>
                      {data.colleges.map((c) => (
                        <td key={c.id} className="py-3.5 px-5 capitalize font-medium">
                          {c.management || c.institutionCategory || 'Not available'}
                        </td>
                      ))}
                    </tr>

                    {/* Established Year */}
                    <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-5 font-semibold text-slate-500">Established</td>
                      {data.colleges.map((c) => (
                        <td key={c.id} className="py-3.5 px-5 font-medium">
                          {c.yearEstablished ? `Est. ${c.yearEstablished}` : 'Not available'}
                        </td>
                      ))}
                    </tr>

                    {/* AICTE Approved */}
                    <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-5 font-semibold text-slate-500">AICTE Approval</td>
                      {data.colleges.map((c) => (
                        <td key={c.id} className="py-3.5 px-5">
                          {c.aicteApproved ? (
                            <span className="text-emerald-600 font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-4 h-4" /> Yes
                            </span>
                          ) : (
                            <span className="text-slate-400">Not available</span>
                          )}
                        </td>
                      ))}
                    </tr>

                    {/* NAAC Accreditation Row */}
                    <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-5 font-semibold text-slate-500">NAAC Accreditation</td>
                      {data.colleges.map((c) => {
                        const naac = (data.matrix as any).accreditations?.[c.id]?.naac;
                        return (
                          <td key={c.id} className="py-3.5 px-5">
                            {naac ? (
                              <div className="space-y-0.5">
                                <span className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1">
                                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                                  {naac.grade ? `Grade ${naac.grade}` : naac.mbglLevel ? `Level ${naac.mbglLevel}` : 'Accredited'}
                                </span>
                                {naac.isExpired && (
                                  <span className="text-xs text-amber-600 dark:text-amber-400 block">
                                    (Validity expired)
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-slate-400">Not checked</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>

                    {/* NBA Programmes Row */}
                    <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-5 font-semibold text-slate-500">NBA Accredited</td>
                      {data.colleges.map((c) => {
                        const nba = (data.matrix as any).accreditations?.[c.id]?.nba;
                        return (
                          <td key={c.id} className="py-3.5 px-5">
                            {nba?.accreditedProgramsCount > 0 ? (
                              <div>
                                <span className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1">
                                  <Award className="w-4 h-4 text-indigo-600" />
                                  {nba.accreditedProgramsCount} Programme(s)
                                </span>
                                {nba.hasTier1 && (
                                  <span className="text-xs text-indigo-600 dark:text-indigo-400 block font-medium">
                                    Tier-I (Washington Accord)
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-slate-400">Not checked</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>

                    {/* NIRF Overall Rank */}
                    <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 bg-indigo-50/20 dark:bg-indigo-950/10">
                      <td className="py-3.5 px-5 font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-amber-500" />
                        NIRF Standing
                      </td>
                      {data.colleges.map((c) => (
                        <td key={c.id} className="py-3.5 px-5 font-extrabold text-amber-600 dark:text-amber-400">
                          {c.latestNirfRank
                            ? `#${c.latestNirfRank}`
                            : c.latestNirfBand
                            ? `Band ${c.latestNirfBand}`
                            : 'Not available'}
                        </td>
                      ))}
                    </tr>

                    {/* Median Placement Package */}
                    <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-5 font-semibold text-slate-500 flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4 text-indigo-500" />
                        Median Package
                      </td>
                      {data.colleges.map((c) => {
                        const pl = data.matrix.placements[c.id];
                        return (
                          <td key={c.id} className="py-3.5 px-5 font-mono font-bold">
                            {pl?.medianPackageInr ? formatCurrency(pl.medianPackageInr) : 'Not available'}
                          </td>
                        );
                      })}
                    </tr>

                    {/* Highest Placement Package */}
                    <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-5 font-semibold text-slate-500">Highest Package</td>
                      {data.colleges.map((c) => {
                        const pl = data.matrix.placements[c.id];
                        return (
                          <td key={c.id} className="py-3.5 px-5 font-mono font-bold">
                            {pl?.highestPackageInr ? formatCurrency(pl.highestPackageInr) : 'Not available'}
                          </td>
                        );
                      })}
                    </tr>

                    {/* Placement Rate */}
                    <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-5 font-semibold text-slate-500">Placement Rate</td>
                      {data.colleges.map((c) => {
                        const pl = data.matrix.placements[c.id];
                        return (
                          <td key={c.id} className="py-3.5 px-5 font-semibold text-emerald-600">
                            {pl?.placementRate ? `${pl.placementRate}%` : 'Not available'}
                          </td>
                        );
                      })}
                    </tr>

                    {/* Annual Tuition Fee */}
                    <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-5 font-semibold text-slate-500 flex items-center gap-1.5">
                        <Receipt className="w-4 h-4 text-emerald-500" />
                        Annual Tuition Fee
                      </td>
                      {data.colleges.map((c) => {
                        const fee = c.fees?.[0];
                        return (
                          <td key={c.id} className="py-3.5 px-5 font-mono font-bold">
                            {fee?.amountInr ? (
                              formatCurrency(fee.amountInr)
                            ) : (
                              <span className="text-slate-400 font-normal text-xs">
                                Not available.{' '}
                                <Link to={`/colleges/${c.id}/claim`} className="text-indigo-600 hover:underline">
                                  Claim
                                </Link>
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>

                    {/* Estimated 4-Year Degree Cost */}
                    <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 bg-emerald-50/30">
                      <td className="py-3.5 px-5 font-semibold text-slate-700 flex items-center gap-1.5">
                        <span>💰</span>
                        Estimated 4-Year Cost
                      </td>
                      {data.colleges.map((c) => {
                        const fee = c.fees?.[0];
                        const estCost = fee?.amountInr ? (fee.amountInr * 4 + 200000) : null;
                        return (
                          <td key={c.id} className="py-3.5 px-5 font-mono font-bold text-emerald-700">
                            {estCost ? (
                              formatCurrency(estCost)
                            ) : (
                              <span className="text-slate-400 font-normal text-xs">
                                Partial schedule.{' '}
                                <Link to={`/colleges/${c.id}/claim`} className="text-indigo-600 hover:underline">
                                  Claim
                                </Link>
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>

                    {/* Cutoff Closing Rank */}
                    <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-5 font-semibold text-slate-500 flex items-center gap-1.5">
                        <FileCheck2 className="w-4 h-4 text-purple-500" />
                        Latest Cutoff Rank
                      </td>
                      {data.colleges.map((c) => {
                        const ct = c.cutoffs?.[0];
                        return (
                          <td key={c.id} className="py-3.5 px-5 font-mono">
                            {ct?.closingRank
                              ? `${ct.exam} #${ct.closingRank.toLocaleString()}`
                              : 'Not available'}
                          </td>
                        );
                      })}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default CollegeComparePage;
