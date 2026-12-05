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
  Scale,
} from 'lucide-react';
import { CollegeDetail, CollegeRankingItem, CollegePlacementItem, CollegeProgramItem, CollegeFeeItem, CollegeCutoffItem } from '../types/collegeFinder.types';
import { getCollegeDetail, addBookmark, removeBookmark, getUserShortlists } from '../services/collegeFinderApi';
import { ProvenanceTooltip } from '../components/ProvenanceTooltip';
import { TrustBadge } from '../components/TrustBadge';
import { CollegeProgramsTab } from '../components/CollegeProgramsTab';
import { CostAndRoiTab } from '../components/CostAndRoiTab';
import { PlacementsTab } from '../components/PlacementsTab';
import { useCompare } from '../context/CompareContext';
import { CompareTray } from '../components/CompareTray';
import { FloatingAiButton } from '../components/FloatingAiButton';
import { CampusInfrastructureTab } from '../components/CampusInfrastructureTab';
import { VerifiedVoicesSection } from '../components/VerifiedVoicesSection';
import { ApplicationDeadlinesCard } from '../components/ApplicationDeadlinesCard';
import { getCollegeOfficialLinks } from '../services/collegeFinderApi';
import {
  generateCollegeJsonLd,
  generateBreadcrumbJsonLd,
  generateTuitionCostJsonLd,
  slugifyState,
} from '../utils/seoHelpers';
import toast from 'react-hot-toast';
import { publishedCollege } from '../../../seo/collegePublication.mjs';
import { normalizeCollegeSlug } from '../../../seo/collegeSlug.shared.mjs';

function formatTaxonomyLabel(raw?: string | null, fallback = 'College'): string {
  if (!raw || typeof raw !== 'string') return fallback;
  const cleaned = raw.trim().replace(/_/g, ' ');
  if (/^arts\s+science$/i.test(cleaned)) return 'Arts & Science';
  return cleaned.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export const CollegeDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const normalizedSlug = normalizeCollegeSlug(slug);
  const navigate = useNavigate();

  const [college, setCollege] = useState<CollegeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [savingBookmark, setSavingBookmark] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'programs' | 'campus' | 'voices' | 'rankings' | 'fees' | 'placements' | 'cutoffs'>('overview');
  const [officialLinks, setOfficialLinks] = useState<any[]>([]);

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
    if (!normalizedSlug) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getCollegeDetail(normalizedSlug);
      setCollege(data);
      getCollegeOfficialLinks(data.id).then(setOfficialLinks).catch(() => {});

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
  }, [normalizedSlug]);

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
        <p className="text-slate-600 dark:text-slate-400 font-medium text-sm">Loading statutory college facts...</p>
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

  const canonicalSlug = normalizeCollegeSlug(college.slug || normalizedSlug);
  const reviewed = publishedCollege(canonicalSlug, process.env.CF_INDEX_COLLEGES === 'true');
  const isIndexable = Boolean(reviewed && reviewed.directoryId === college.aisheCode && reviewed.name === college.name);
  const canonicalUrl = `https://careerpilot.software/colleges/${canonicalSlug}`;
  const reference = college.aisheCode || canonicalSlug;
  const seoTitle = `${college.name} · ${reference} | CareerPilot`;
  const titleCaseLabel = (s?: string | null) =>
    String(s || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');
  const location = [college.district || college.city, titleCaseLabel(college.state)].filter(Boolean).join(', ');
  const seoDesc = `${college.name} in ${location}. Directory reference ${reference}. View institutional facts and data sources.`;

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
      {isIndexable && reviewed && <p>{reviewed.admissionFact} <a href={reviewed.sourceUrl}>Official admissions source</a> · Verified {reviewed.verifiedOn}</p>}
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
        {isIndexable && (
          <script type="application/ld+json">
            {JSON.stringify(collegeJsonLd)}
          </script>
        )}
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
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                  {formatTaxonomyLabel(college.institutionCategory || college.collegeType, 'College')}
                </span>

                {college.management && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                    {formatTaxonomyLabel(college.management, '')}
                  </span>
                )}

                {college.aicteApproved && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    AICTE Approved
                  </span>
                )}

                {/* NAAC Badge */}
                {college.accreditations?.some((a) => a.body === 'NAAC') && (() => {
                  const naac = college.accreditations.find((a) => a.body === 'NAAC')!;
                  const isExpired = naac.validTo ? new Date(naac.validTo).getTime() < Date.now() : false;
                  return (
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                        isExpired
                          ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 border-amber-200 dark:border-amber-700/60'
                          : 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200 border-blue-200 dark:border-blue-700/60'
                      }`}
                      title={isExpired ? `NAAC accreditation validity expired on ${naac.validTo}` : 'NAAC Accredited Institution'}
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      NAAC {naac.grade ? `Grade ${naac.grade}` : naac.mbglLevel ? `Level ${naac.mbglLevel}` : 'Accredited'}
                      {isExpired && <span className="text-[10px] text-amber-600 dark:text-amber-400 font-normal">(Validity Expired)</span>}
                    </span>
                  );
                })()}

                {/* NBA Badge */}
                {college.accreditations?.some((a) => a.body === 'NBA') && (() => {
                  const nbaProgs = college.accreditations.filter((a) => a.body === 'NBA');
                  const hasTier1 = nbaProgs.some((a) => a.grade === 'Tier-I');
                  return (
                    <span
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200 border border-indigo-200 dark:border-indigo-700/60"
                      title={hasTier1 ? 'Tier-I Washington Accord internationally recognized programmes' : 'NBA accredited programmes'}
                    >
                      <Award className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      NBA ({nbaProgs.length} Programmes{hasTier1 ? ' · Tier-I' : ''})
                    </span>
                  );
                })()}

                {/* BCI Badge (Bar Council of India) */}
                {college.accreditations?.some((a) => a.body === 'BCI') && (
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-200 border border-purple-200 dark:border-purple-700/60"
                    title="Bar Council of India Approved Centre of Legal Education under Advocates Act, 1961"
                  >
                    <Scale className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                    BCI Approved Law College
                  </span>
                )}

                {/* Scam Shield Verification Link */}
                <Link
                  to={`/colleges/verify?collegeId=${college.id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Scam Shield Check
                </Link>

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
                { id: 'campus', label: 'Campus & Facilities 🏛️' },
                { id: 'voices', label: 'Student Voices & Mentors 🎓' },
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
            {/* Phase 11: Independent Application Deadlines */}
            <ApplicationDeadlinesCard collegeId={college.id} />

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
                  {college.placements?.[0]?.academicYear ? `Academic Year ${college.placements[0].academicYear}` : 'NIRF DCS placement record'}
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
                <p className="text-xs text-slate-500 mt-1">AISHE &amp; NIRF statutory facts</p>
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
                      className="px-3 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold"
                    >
                      {formatTaxonomyLabel(s, s)}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="py-4 text-center text-slate-500 text-sm">
  <span>Not available. Is this your college? </span>
  <Link to={`/colleges/${college.id}/claim`} className="text-indigo-600 hover:underline font-semibold">
    Claim it to update official records →
  </Link>
</div>
              )}
            </section>

            {/* Phase 11: Official Links & Helplines */}
            {officialLinks && officialLinks.length > 0 && (
              <section className="bg-white dark:bg-slate-850 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>🌐</span>
                    <span>Official Links &amp; Institutional Helplines</span>
                  </h2>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 font-semibold border border-emerald-200 dark:border-emerald-800">
                    ✓ Official Portals
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {officialLinks.map((link) => (
                    <div
                      key={link.id}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          {link.linkType}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                            link.status === 'verified'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          }`}
                        >
                          {link.status === 'verified' ? '✓ Official' : '⚠️ Outdated'}
                        </span>
                      </div>
                      {link.url && (
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 truncate"
                        >
                          <span>{link.url.replace(/^https?:\/\//, '')}</span>
                          <span>↗</span>
                        </a>
                      )}
                      {link.email && (
                        <p className="text-xs text-slate-700 dark:text-slate-300 truncate">
                          ✉️ {link.email}
                        </p>
                      )}
                      {link.phone && (
                        <p className="text-xs text-slate-700 dark:text-slate-300">
                          📞 {link.phone}
                        </p>
                      )}
                      {link.checkedAt && (
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 block pt-1">
                          Checked{' '}
                          {new Date(link.checkedAt).toLocaleDateString('en-IN', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* PROGRAMS TAB */}
        {activeTab === 'programs' && (
          <CollegeProgramsTab
            collegeId={college.id}
            collegeName={college.name}
            collegeWebsite={college.websiteUrl}
            programs={college.programs || []}
          />
        )}

        {/* Phase 11: CAMPUS & INFRASTRUCTURE TAB */}
        {activeTab === 'campus' && (
          <CampusInfrastructureTab
            collegeId={college.id}
            collegeName={college.name}
          />
        )}

        {/* Phase 11: VERIFIED VOICES & MENTORS TAB */}
        {activeTab === 'voices' && (
          <VerifiedVoicesSection
            collegeId={college.id}
            collegeName={college.name}
          />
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
                          <TrustBadge table="cf_rankings" id={r.id}>{r.rank ? `#${r.rank}` : r.rank_band ? `Band ${r.rank_band}` : 'Ranked'}</TrustBadge>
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
              <div className="py-4 text-center text-slate-500 text-sm">
  <span>Not available. Is this your college? </span>
  <Link to={`/colleges/${college.id}/claim`} className="text-indigo-600 hover:underline font-semibold">
    Claim it to update official records →
  </Link>
</div>
            )}
          </section>
        )}

        {/* FEES & ROI TAB */}
        {activeTab === 'fees' && (
          <section className="bg-white dark:bg-slate-850 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Receipt className="w-5 h-5 text-emerald-600" />
              Fee Schedule &amp; True Cost of Degree
            </h2>
            <CostAndRoiTab collegeId={college.id} collegeName={college.name} />
          </section>
        )}

        {/* PLACEMENTS TAB */}
        {activeTab === 'placements' && (
          <section className="bg-white dark:bg-slate-850 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
              NIRF DCS Placement Reports
            </h2>
            <PlacementsTab collegeId={college.id} collegeName={college.name} />
          </section>
        )}

        {/* CUTOFFS TAB */}
        {activeTab === 'cutoffs' && (
          <section className="bg-white dark:bg-slate-850 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-purple-600" />
              Admission Cutoffs &amp; Closing Ranks
            </h2>

            {/* Quick Predictor & Counselling Action Banner for Internal Link Equity & Conversions */}
            <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 dark:from-slate-800 dark:via-indigo-950/40 dark:to-slate-800 border border-indigo-100 dark:border-indigo-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  Predict Your Admission Probability at {college.name}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Enter your entrance exam rank to calculate calibrated admission odds across Safe, Target &amp; Reach bands.
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Link
                  to={`/colleges/predictor?collegeId=${college.id}&exam=${college.cutoffs?.[0]?.exam || 'JEE-Main'}`}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm transition-colors"
                >
                  Predict My Chance →
                </Link>
                <Link
                  to="/colleges/counselling"
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Counselling Hubs
                </Link>
              </div>
            </div>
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
              <div className="py-4 text-center text-slate-500 text-sm">
  <span>Not available. Is this your college? </span>
  <Link to={`/colleges/${college.id}/claim`} className="text-indigo-600 hover:underline font-semibold">
    Claim it to update official records →
  </Link>
</div>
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
