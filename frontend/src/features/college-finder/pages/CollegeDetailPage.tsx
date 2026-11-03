import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  MapPin,
  Calendar,
  Building2,
  Award,
  Globe,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  Bot,
  Receipt,
  TrendingUp,
  FileCheck2,
  GraduationCap,
  ShieldCheck,
  AlertCircle,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  Sparkles,
  Layers,
} from 'lucide-react';
import { CollegeDetail, CollegeRankingItem, CollegePlacementItem, CollegeProgramItem, CollegeFeeItem, CollegeCutoffItem } from '../types/collegeFinder.types';
import { getCollegeDetail, addBookmark, removeBookmark, getUserShortlists } from '../services/collegeFinderApi';
import { ProvenanceTooltip } from '../components/ProvenanceTooltip';
import { useCompare } from '../context/CompareContext';
import { CompareTray } from '../components/CompareTray';
import { FloatingAiButton } from '../components/FloatingAiButton';
import {
  isCollegeIndexable,
  generateCollegeJsonLd,
  generateBreadcrumbJsonLd,
  generateTuitionCostJsonLd,
  slugifyState,
} from '../utils/seoHelpers';
import toast from 'react-hot-toast';

export const CollegeDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [college, setCollege] = useState<CollegeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [savingBookmark, setSavingBookmark] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'programs' | 'rankings' | 'fees' | 'placements' | 'cutoffs'>('overview');

  const { isInCompare, addToCompare, removeFromCompare } = useCompare();
  const inCompare = college ? isInCompare(college.id) : false;

  const handleCompareToggle = () => {
    if (!college) return;
    if (inCompare) {
      removeFromCompare(college.id);
    } else {
      addToCompare({
        id: college.id,
        aisheCode: college.aisheCode || '',
        name: college.name,
        slug: college.slug,
        state: college.state,
        city: college.city || '',
        district: college.district || '',
        institutionCategory: college.institutionCategory || college.collegeType || 'college',
        collegeType: college.collegeType || undefined,
        management: college.management || '',
        yearEstablished: college.yearEstablished ?? null,
        streams: college.streams || [],
        latestNirfRank: college.latestNirfRank ?? null,
        latestNirfBand: college.latestNirfBand || null,
        latestNirfYear: college.latestNirfYear ?? null,
        isNirfRanked: Boolean(college.latestNirfRank || college.latestNirfBand),
        aicteApproved: Boolean(college.aicteApproved),
        dataCompletenessScore: college.dataCompletenessScore ?? 0,
      });
    }
  };

  const fetchCollege = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getCollegeDetail(slug);
      setCollege(data);

      // Check if bookmarked
      const token = localStorage.getItem('token') || localStorage.getItem('accessToken');
      if (token) {
        try {
          const shortlists = await getUserShortlists();
          const match = shortlists.some((s) => s.collegeId === data.id || s.slug === data.slug);
          setIsSaved(match);
        } catch {
          // Non-blocking
        }
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load college details');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchCollege();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [fetchCollege]);

  const handleBookmarkToggle = async () => {
    if (!college) return;
    const token = localStorage.getItem('token') || localStorage.getItem('accessToken');
    if (!token) {
      toast.error('Please sign in to save colleges to your shortlist');
      navigate('/login?redirect=' + encodeURIComponent(window.location.pathname));
      return;
    }

    const nextState = !isSaved;
    setIsSaved(nextState);
    setSavingBookmark(true);

    try {
      if (nextState) {
        await addBookmark(college.id);
        toast.success(`Saved ${college.name} to shortlist`);
      } else {
        await removeBookmark(college.id);
        toast.success('Removed from shortlist');
      }
    } catch (err: any) {
      setIsSaved(!nextState);
      toast.error(err.message || 'Failed to update shortlist');
    } finally {
      setSavingBookmark(false);
    }
  };

  const formatCurrency = (amount: number | null | undefined) => {
    if (amount === null || amount === undefined || isNaN(amount)) return 'Not available yet';
    return '₹' + Number(amount).toLocaleString('en-IN');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-12 px-4 flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mb-4" />
        <p className="text-slate-600 dark:text-slate-400 font-medium text-sm">Loading verified college facts...</p>
      </div>
    );
  }

  if (error || !college) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-16 px-4 flex flex-col items-center justify-center text-center">
        <Helmet>
          <title>College Profile Unavailable | CareerPilot</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
        <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 flex items-center justify-center text-rose-500 mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">College Profile Unavailable</h1>
        <p className="text-slate-500 dark:text-slate-400 max-w-md mb-6 text-sm">{error || 'College not found'}</p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={fetchCollege}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-sm transition-colors shadow-sm"
          >
            Try Again
          </button>
          <Link
            to="/colleges"
            className="px-5 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-xl text-sm transition-colors"
          >
            Back to Directory
          </Link>
        </div>
      </div>
    );
  }

  const completeness = college.dataCompletenessScore ?? (college as any).data_quality?.completeness_score ?? 0;
  const isIndexable = isCollegeIndexable(completeness);
  const canonicalUrl = `https://careerpilot.software/colleges/${college.slug}`;
  const seoTitle = `${college.name} - Fees, Cutoffs, Placements & Ranking | CareerPilot`;
  const seoDesc = `Explore verified admission cutoffs, fee structures, placement statistics, and NIRF rankings for ${college.name}, ${college.city ? `${college.city}, ` : ''}${college.state}. AISHE accredited.`;

  const collegeJsonLd = generateCollegeJsonLd(college);
  const breadcrumbJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', url: 'https://careerpilot.software/' },
    { name: 'Colleges', url: 'https://careerpilot.software/colleges' },
    { name: college.state, url: `https://careerpilot.software/colleges/state/${slugifyState(college.state)}` },
    { name: college.name, url: canonicalUrl },
  ]);

  // Tuition cost JSON-LD (Gap 6)
  const tuitionCostJsonLd =
    college.fees && college.fees.length > 0 ? generateTuitionCostJsonLd(college.fees) : null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 pb-20">
      <Helmet>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDesc} />
        <link rel="canonical" href={canonicalUrl} />
        <meta name="robots" content={isIndexable ? 'index, follow' : 'noindex, follow'} />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDesc} />
        <meta property="og:url" content={canonicalUrl} />
        {/* Gap 1 & 5: og:type=article + og:image + og:locale */}
        <meta property="og:type" content="article" />
        <meta property="og:image" content="/og-image-default.png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en_IN" />
        <meta property="og:site_name" content="CareerPilot" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seoTitle} />
        <meta name="twitter:description" content={seoDesc} />
        {/* Gap 1: twitter:image */}
        <meta name="twitter:image" content="/og-image-default.png" />
        <script type="application/ld+json">
          {JSON.stringify(collegeJsonLd)}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(breadcrumbJsonLd)}
        </script>
        {/* Gap 6: tuitionCost JSON-LD */}
        {tuitionCostJsonLd && (
          <script type="application/ld+json">
            {JSON.stringify(tuitionCostJsonLd)}
          </script>
        )}
      </Helmet>

      {/* Breadcrumb Navigation */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Link to="/colleges" className="hover:text-indigo-600 flex items-center gap-1 font-medium">
            <ArrowLeft className="w-3.5 h-3.5" />
            Colleges
          </Link>
          <span>/</span>
          <span className="capitalize">{college.state}</span>
          <span>/</span>
          <span className="truncate max-w-xs text-slate-800 dark:text-slate-200 font-medium">{college.name}</span>
        </div>
      </div>

      {/* College Header Profile */}
      <header className="bg-white dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="flex-1 min-w-0">
              {/* Badges Bar */}
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 capitalize">
                  {college.institutionCategory || college.collegeType || 'College'}
                </span>

                {college.management && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 capitalize">
                    {college.management}
                  </span>
                )}

                {college.aicteApproved && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    AICTE Approved
                  </span>
                )}

                {(college.latestNirfRank || college.latestNirfBand) && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-700/60">
                    <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    {college.latestNirfRank ? `NIRF #${college.latestNirfRank}` : `NIRF Band ${college.latestNirfBand}`}
                    {college.latestNirfYear && <span className="opacity-75">({college.latestNirfYear})</span>}
                  </span>
                )}
              </div>

              {/* Title */}
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-snug mb-3">
                {college.name}
              </h1>

              {/* Location & Metadata */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600 dark:text-slate-300">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                  <span>
                    {college.city ? `${college.city}, ` : ''}
                    {college.district ? `${college.district}, ` : ''}
                    {college.state}
                    {college.pincode ? ` - ${college.pincode}` : ''}
                  </span>
                </span>

                {college.yearEstablished && (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span>Established {college.yearEstablished}</span>
                  </span>
                )}

                {college.aisheCode && (
                  <span className="font-mono text-xs px-2 py-0.5 bg-slate-100 dark:bg-slate-700/50 rounded text-slate-500" title="AISHE Registration Code">
                    AISHE: {college.aisheCode}
                  </span>
                )}

                {college.websiteUrl && (
                  <a
                    href={college.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
                  >
                    <Globe className="w-4 h-4" />
                    <span>Official Website</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>

            {/* Actions: Compare, Shortlist & AI Advisor */}
            <div className="flex flex-wrap items-center gap-3 flex-shrink-0">
              <button
                type="button"
                onClick={handleCompareToggle}
                aria-label={inCompare ? `Remove ${college.name} from comparison` : `Add ${college.name} to comparison`}
                aria-pressed={inCompare}
                data-testid="detail-compare-btn"
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-sm ${
                  inCompare
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-750'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>{inCompare ? 'In Comparison' : 'Add to Compare'}</span>
              </button>

              <button
                type="button"
                onClick={handleBookmarkToggle}
                disabled={savingBookmark}
                aria-label={isSaved ? 'Remove from shortlist' : 'Save to shortlist'}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-sm ${
                  isSaved
                    ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-750'
                }`}
              >
                {isSaved ? <BookmarkCheck className="w-4 h-4 fill-current" /> : <Bookmark className="w-4 h-4" />}
                <span>{isSaved ? 'Shortlisted' : 'Save to Shortlist'}</span>
              </button>

              <Link
                to={`/colleges/advisor?collegeSlug=${encodeURIComponent(college.slug)}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-xl font-semibold text-sm shadow-sm transition-all"
              >
                <Bot className="w-4 h-4" />
                <span>Ask AI Advisor</span>
              </Link>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 border-t border-slate-100 dark:border-slate-800 mt-6 pt-4 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'overview', label: 'Overview' },
                { id: 'programs', label: `Programs (${college.programs?.length ?? 0})` },
                { id: 'rankings', label: `Rankings (${college.rankings?.length ?? 0})` },
                { id: 'fees', label: `Fees (${college.fees?.length ?? 0})` },
                { id: 'placements', label: `Placements (${college.placements?.length ?? 0})` },
                { id: 'cutoffs', label: `Cutoffs (${college.cutoffs?.length ?? 0})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content Sections */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Quick Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-slate-850 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                  NIRF Standing
                </span>
                <p className="text-xl font-bold text-slate-900 dark:text-white">
                  {college.latestNirfRank ? `#${college.latestNirfRank}` : college.latestNirfBand ? `Band ${college.latestNirfBand}` : 'Not available yet'}
                </p>
                <p className="text-xs text-slate-500 mt-1">National Institutional Ranking</p>
              </div>

              <div className="bg-white dark:bg-slate-850 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                  Median Package
                </span>
                <p className="text-xl font-bold text-slate-900 dark:text-white">
                  {college.placements?.[0]?.medianPackageInr
                    ? formatCurrency(college.placements[0].medianPackageInr)
                    : 'Not available yet'}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {college.placements?.[0]?.academicYear ? `Academic Year ${college.placements[0].academicYear}` : 'Verified placement record'}
                </p>
              </div>

              <div className="bg-white dark:bg-slate-850 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                  Annual Tuition
                </span>
                <p className="text-xl font-bold text-slate-900 dark:text-white">
                  {college.fees?.[0]?.amountInr
                    ? formatCurrency(college.fees[0].amountInr)
                    : 'Not available yet'}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {college.fees?.[0]?.feeType ? `${college.fees[0].feeType} (${college.fees[0].academicYear})` : 'Per fee structure record'}
                </p>
              </div>

              <div className="bg-white dark:bg-slate-850 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                  Data Completeness
                </span>
                <p className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
                  {college.dataCompletenessScore ?? 0}%
                </p>
                <p className="text-xs text-slate-500 mt-1">AISHE &amp; NIRF verified facts</p>
              </div>
            </div>

            {/* Streams & Academic Disciplines */}
            <section className="bg-white dark:bg-slate-850 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                Offered Streams &amp; Disciplines
              </h2>
              {college.streams && college.streams.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {college.streams.map((s, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold capitalize"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500 italic">Not available yet</p>
              )}
            </section>
          </div>
        )}

        {/* PROGRAMS TAB */}
        {activeTab === 'programs' && (
          <section className="bg-white dark:bg-slate-850 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-indigo-600" />
              Offered Academic Programmes
            </h2>
            {college.programs && college.programs.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {college.programs.map((p) => (
                  <div key={p.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                          {p.degreeLevel || 'UG'}
                        </span>
                        <h3 className="font-bold text-slate-900 dark:text-white text-base">{p.name}</h3>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Stream: <span className="capitalize font-medium text-slate-700 dark:text-slate-300">{p.stream}</span>
                        {p.specialization && <span> • Specialization: {p.specialization}</span>}
                        {p.durationYears && <span> • Duration: {p.durationYears} Years</span>}
                      </p>
                    </div>

                    <div className="text-right sm:flex-shrink-0">
                      {p.intake ? (
                        <p className="text-xs text-slate-600 dark:text-slate-300 font-semibold">
                          Intake: {p.intake} seats
                        </p>
                      ) : (
                        <p className="text-xs text-slate-400">Intake: Not available yet</p>
                      )}
                      {p.entranceExams && p.entranceExams.length > 0 && (
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Exams: {p.entranceExams.join(', ')}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 italic">Not available yet</p>
            )}
          </section>
        )}

        {/* RANKINGS TAB */}
        {activeTab === 'rankings' && (
          <section className="bg-white dark:bg-slate-850 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              Official NIRF Ranking History
            </h2>
            {college.rankings && college.rankings.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      <th className="py-3 px-4">Year</th>
                      <th className="py-3 px-4">Discipline / Category</th>
                      <th className="py-3 px-4">Rank / Band</th>
                      <th className="py-3 px-4">Score</th>
                      <th className="py-3 px-4">Provenance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {college.rankings.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="py-3.5 px-4 font-semibold">{r.year}</td>
                        <td className="py-3.5 px-4 capitalize">{r.category || 'Overall'}</td>
                        <td className="py-3.5 px-4 font-bold text-amber-600 dark:text-amber-400">
                          {r.rank ? `#${r.rank}` : r.rank_band ? `Band ${r.rank_band}` : 'Ranked'}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs">
                          {r.score !== null ? r.score : 'Not available yet'}
                        </td>
                        <td className="py-3.5 px-4">
                          <ProvenanceTooltip
                            sourceName={r.source_name}
                            sourceUrl={r.source_url}
                            academicYear={r.year}
                            verifiedStatus={r.verified_status}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-slate-500 italic">Not available yet</p>
            )}
          </section>
        )}

        {/* FEES TAB */}
        {activeTab === 'fees' && (
          <section className="bg-white dark:bg-slate-850 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Receipt className="w-5 h-5 text-emerald-600" />
              Verified Fee Schedule
            </h2>
            {college.fees && college.fees.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      <th className="py-3 px-4">Academic Year</th>
                      <th className="py-3 px-4">Fee Type</th>
                      <th className="py-3 px-4">Student Category</th>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4">Provenance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {college.fees.map((f) => (
                      <tr key={f.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="py-3.5 px-4 font-semibold">{f.academicYear}</td>
                        <td className="py-3.5 px-4 capitalize">{f.feeType}</td>
                        <td className="py-3.5 px-4 capitalize">{f.studentCategory || 'General'}</td>
                        <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white font-mono">
                          {formatCurrency(f.amountInr)}
                        </td>
                        <td className="py-3.5 px-4">
                          <ProvenanceTooltip
                            sourceName={f.source_name}
                            sourceUrl={f.source_url}
                            academicYear={f.academicYear}
                            verifiedStatus={f.verified_status}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-slate-500 italic">Not available yet</p>
            )}
          </section>
        )}

        {/* PLACEMENTS TAB */}
        {activeTab === 'placements' && (
          <section className="bg-white dark:bg-slate-850 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
              Verified Placement Reports
            </h2>
            {college.placements && college.placements.length > 0 ? (
              <div className="space-y-6">
                {college.placements.map((p) => (
                  <div key={p.id} className="border border-slate-200 dark:border-slate-700 rounded-2xl p-5">
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <span className="font-bold text-base text-slate-900 dark:text-white">
                        Academic Year {p.academicYear}
                      </span>
                      <ProvenanceTooltip
                        sourceName={p.source_name}
                        sourceUrl={p.source_url}
                        academicYear={p.academicYear}
                        verifiedStatus={p.verified_status}
                      />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-xs text-slate-400 block mb-1">Median Package</span>
                        <span className="font-bold text-slate-900 dark:text-white font-mono">
                          {formatCurrency(p.medianPackageInr)}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-slate-400 block mb-1">Highest Package</span>
                        <span className="font-bold text-slate-900 dark:text-white font-mono">
                          {formatCurrency(p.highestPackageInr)}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-slate-400 block mb-1">Placement Rate</span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          {p.placementRate !== null ? `${p.placementRate}%` : 'Not available yet'}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-slate-400 block mb-1">Graduates Placed</span>
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {p.studentsPlaced !== null && p.studentsGraduated !== null
                            ? `${p.studentsPlaced} / ${p.studentsGraduated}`
                            : 'Not available yet'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 italic">Not available yet</p>
            )}
          </section>
        )}

        {/* CUTOFFS TAB */}
        {activeTab === 'cutoffs' && (
          <section className="bg-white dark:bg-slate-850 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-purple-600" />
              Admission Cutoffs &amp; Closing Ranks
            </h2>
            {college.cutoffs && college.cutoffs.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      <th className="py-3 px-4">Exam</th>
                      <th className="py-3 px-4">Program</th>
                      <th className="py-3 px-4">Round / Quota</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Closing Rank</th>
                      <th className="py-3 px-4">Provenance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {college.cutoffs.map((ct) => (
                      <tr key={ct.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="py-3.5 px-4 font-bold text-indigo-600 dark:text-indigo-400 uppercase">{ct.exam}</td>
                        <td className="py-3.5 px-4 font-medium text-slate-900 dark:text-white">{ct.programName}</td>
                        <td className="py-3.5 px-4 text-xs text-slate-500">
                          Round {ct.round} • {ct.quota}
                        </td>
                        <td className="py-3.5 px-4 uppercase text-xs">{ct.seatCategory}</td>
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-white">
                          {ct.closingRank ? ct.closingRank.toLocaleString() : 'Not available yet'}
                        </td>
                        <td className="py-3.5 px-4">
                          <ProvenanceTooltip
                            sourceName={ct.source_name}
                            sourceUrl={ct.source_url}
                            academicYear={ct.academicYear}
                            verifiedStatus={ct.verified_status}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-slate-500 italic">Not available yet</p>
            )}
          </section>
        )}
      </main>

      {/* Floating Compare Tray & AI Button */}
      <CompareTray />
      <FloatingAiButton collegeSlug={college.slug} />
    </div>
  );
};

export default CollegeDetailPage;
