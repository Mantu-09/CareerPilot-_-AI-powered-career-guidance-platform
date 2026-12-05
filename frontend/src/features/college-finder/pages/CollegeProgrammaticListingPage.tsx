import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, Link, useSearchParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  MapPin,
  GraduationCap,
  Award,
  Layers,
  ArrowLeft,
  Loader2,
  AlertCircle,
  Building2,
  ChevronRight,
  TrendingUp,
  Receipt,
  FileCheck2,
  Sparkles,
} from 'lucide-react';
import { searchColleges } from '../services/collegeFinderApi';
import { CollegeSummaryItem } from '../types/collegeFinder.types';
import { CollegeCard } from '../components/CollegeCard';
import { CollegePagination } from '../components/CollegePagination';
import { CompareTray } from '../components/CompareTray';
import { FloatingAiButton } from '../components/FloatingAiButton';
import {
  unslugifyState,
  slugifyState,
  unslugifyStream,
  slugifyStream,
  getNeighboringStates,
  generateDeterministicStateIntro,
  generateBreadcrumbJsonLd,
  generateItemListJsonLd,
  generateFaqJsonLd,
  buildRelCanonicalPagination,
  isListingIndexable,
} from '../utils/seoHelpers';

const PAGE_SIZE = 20;

export const CollegeProgrammaticListingPage: React.FC = () => {
  const { state: stateParam, stream: streamParam } = useParams<{ state: string; stream?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const stateName = unslugifyState(stateParam || '');
  const streamName = streamParam ? unslugifyStream(streamParam) : undefined;
  const stateSlug = slugifyState(stateName);
  const streamSlug = streamName ? slugifyStream(streamName) : undefined;

  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));

  const [colleges, setColleges] = useState<CollegeSummaryItem[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchColleges = useCallback(async () => {
    if (!stateName) return;
    setLoading(true);
    setError(null);
    try {
      const response = await searchColleges({
        state: stateName,
        stream: streamName,
        page,
        limit: PAGE_SIZE,
        sort: 'nirf',
      });
      setColleges(response.items || []);
      setTotalCount(response.pagination?.total ?? 0);
      setTotalPages(response.pagination?.totalPages ?? 1);
    } catch (err: any) {
      setError(err.message || 'Failed to load colleges');
      setColleges([]);
      setTotalCount(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [stateName, streamName, page]);

  useEffect(() => {
    fetchColleges();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [fetchColleges]);

  const handlePageChange = (newPage: number) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(newPage));
    setSearchParams(next);
  };

  // Derive real statistics from verified result set
  const stats = useMemo(() => {
    const nirfRanked = colleges.filter((c) => c.latestNirfRank || c.isNirfRanked || c.latestNirfBand);
    const topNames = nirfRanked
      .slice(0, 3)
      .map((c) => c.name);

    return {
      total: totalCount,
      nirfCount: nirfRanked.length,
      topInstitutions: topNames,
    };
  }, [colleges, totalCount]);

  // Compute average completeness for indexability rule
  const avgCompleteness = useMemo(() => {
    if (colleges.length === 0) return 0;
    const sum = colleges.reduce(
      (acc, c) => acc + (c.dataCompletenessScore ?? c.data_quality?.completeness_score ?? 0),
      0
    );
    return sum / colleges.length;
  }, [colleges]);

  // Indexing Rule (Completeness >= 40 & Total > 0)
  const isIndexable = isListingIndexable(totalCount, avgCompleteness);

  // SEO Meta
  const baseCanonicalUrl = streamSlug
    ? `https://careerpilot.software/colleges/state/${stateSlug}/${streamSlug}`
    : `https://careerpilot.software/colleges/state/${stateSlug}`;
  const canonicalUrl = page > 1 ? `${baseCanonicalUrl}?page=${page}` : baseCanonicalUrl;

  const pageTitle = streamName
    ? `${streamName} Colleges in ${stateName} | Institutional Directory | CareerPilot`
    : `Colleges in ${stateName} | Institutional Directory | CareerPilot`;

  const metaDesc = streamName
    ? `Browse ${totalCount.toLocaleString()} AISHE-listed ${streamName} colleges in ${stateName} with available NIRF rankings and verified details where published.`
    : `Explore ${totalCount.toLocaleString()} colleges and universities in ${stateName} with available NIRF rankings and verified details where published.`;

  // Deterministic fact-grounded intro text
  const introText = generateDeterministicStateIntro(stateName, stats, streamName);

  // Structured Data
  const breadcrumbItems = [
    { name: 'Home', url: 'https://careerpilot.software/' },
    { name: 'Colleges', url: 'https://careerpilot.software/colleges' },
    { name: stateName, url: `https://careerpilot.software/colleges/state/${stateSlug}` },
  ];
  if (streamName && streamSlug) {
    breadcrumbItems.push({ name: streamName, url: canonicalUrl });
  }

  const breadcrumbJsonLd = generateBreadcrumbJsonLd(breadcrumbItems);
  const itemListJsonLd = generateItemListJsonLd(
    colleges.map((c, i) => ({
      name: c.name,
      url: `https://careerpilot.software/colleges/${c.slug}`,
      position: (page - 1) * PAGE_SIZE + i + 1,
      description: `${c.name} in ${c.city || c.district || stateName}, ${stateName}.`,
    }))
  );

  // FAQ Schema JSON-LD (Gap 5)
  const faqJsonLd = useMemo(() => {
    const questions: Array<{ question: string; answer: string }> = [
      {
        question: `How many colleges are located in ${stateName}?`,
        answer: `According to AISHE statutory records, there are ${totalCount.toLocaleString()} institutions in ${stateName}${
          streamName ? ` offering ${streamName} programs` : ''
        }.`,
      },
      {
        question: `Which are the top NIRF-ranked institutions in ${stateName}?`,
        answer:
          stats.topInstitutions.length > 0
            ? `Top institutions in ${stateName} include ${stats.topInstitutions.join(', ')}.`
            : `Leading colleges in ${stateName} are accredited by regulatory bodies and listed in official rankings.`,
      },
      {
        question: 'Where do fee structures, cutoffs, and placements come from?',
        answer:
          'Fees, admission cutoffs, and placement details on CareerPilot are displayed only where verified data from official NIRF, AISHE, JoSAA/MCC, or institutional filings is available; unverified fields remain marked as awaiting verification.',
      },
    ];
    return generateFaqJsonLd(questions);
  }, [stateName, streamName, totalCount, stats.topInstitutions]);

  // Pagination canonical links (Gap 4)
  const { prev: paginationPrev, next: paginationNext } = buildRelCanonicalPagination(
    baseCanonicalUrl,
    page,
    totalPages
  );

  // Internal Cross-Linking: Neighboring States & Popular Streams
  const neighboringStates = getNeighboringStates(stateName);
  const popularStreams = [
    { label: 'Engineering', slug: 'engineering' },
    { label: 'Medical', slug: 'medical' },
    { label: 'Management', slug: 'management' },
    { label: 'Arts & Science', slug: 'arts-and-science' },
    { label: 'Sciences', slug: 'sciences' },
    { label: 'Commerce', slug: 'commerce' },
  ];

  if (!stateName) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-16 px-4 flex flex-col items-center justify-center text-center">
        <Helmet>
          <title>State Directory Not Found | CareerPilot</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
        <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 flex items-center justify-center text-rose-500 mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Unknown State</h1>
        <p className="text-slate-500 max-w-md mb-6 text-sm">
          The requested state location could not be identified in the AISHE directory.
        </p>
        <Link
          to="/colleges"
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-sm"
        >
          View All Colleges
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 pb-20">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={metaDesc} />
        <link rel="canonical" href={canonicalUrl} />
        <meta name="robots" content={isIndexable ? 'index, follow' : 'noindex, follow'} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={metaDesc} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="article" />
        <meta property="og:site_name" content="CareerPilot" />
        <meta property="og:image" content="https://careerpilot.software/og-image-default.png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en_IN" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={metaDesc} />
        <meta name="twitter:image" content="https://careerpilot.software/og-image-default.png" />
        {paginationPrev && <link rel="prev" href={paginationPrev} />}
        {paginationNext && <link rel="next" href={paginationNext} />}
        <script type="application/ld+json">
          {JSON.stringify(breadcrumbJsonLd)}
        </script>
        {colleges.length > 0 && (
          <script type="application/ld+json">
            {JSON.stringify(itemListJsonLd)}
          </script>
        )}
        <script type="application/ld+json">
          {JSON.stringify(faqJsonLd)}
        </script>
      </Helmet>

      {/* Breadcrumb Navigation Bar */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Link to="/colleges" className="hover:text-indigo-600 flex items-center gap-1 font-medium">
            <ArrowLeft className="w-3.5 h-3.5" />
            Colleges
          </Link>
          <span>/</span>
          {streamName ? (
            <>
              <Link to={`/colleges/state/${stateSlug}`} className="hover:text-indigo-600 font-medium">
                {stateName}
              </Link>
              <span>/</span>
              <span className="text-slate-900 dark:text-white font-semibold">{streamName}</span>
            </>
          ) : (
            <span className="text-slate-900 dark:text-white font-semibold">{stateName}</span>
          )}
        </div>
      </div>

      {/* Programmatic Hero Section with Deterministic Intro */}
      <header className="bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 text-white py-10 px-4 sm:px-6 relative shadow-sm">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              <MapPin className="w-3.5 h-3.5 text-indigo-400" />
              {stateName}
            </span>
            {streamName && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                <GraduationCap className="w-3.5 h-3.5 text-emerald-400" />
                {streamName} Stream
              </span>
            )}
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              AISHE &amp; NIRF Sourced
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {streamName ? `${streamName} Colleges in ${stateName}` : `Colleges & Universities in ${stateName}`}
          </h1>

          {/* Real counts & deterministic facts */}
          <p className="text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
            {introText}
          </p>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 max-w-2xl text-left">
            <div className="p-3 bg-white/5 border border-white/10 rounded-xl">
              <span className="text-[11px] text-slate-400 font-semibold block uppercase">Total Colleges</span>
              <span className="text-xl font-black text-white">{totalCount.toLocaleString()}</span>
            </div>
            <div className="p-3 bg-white/5 border border-white/10 rounded-xl">
              <span className="text-[11px] text-slate-400 font-semibold block uppercase">NIRF Ranked</span>
              <span className="text-xl font-black text-amber-400">{stats.nirfCount}</span>
            </div>
            <div className="p-3 bg-white/5 border border-white/10 rounded-xl">
              <span className="text-[11px] text-slate-400 font-semibold block uppercase">Location</span>
              <span className="text-base font-bold text-white truncate block">{stateName}</span>
            </div>
            <div className="p-3 bg-white/5 border border-white/10 rounded-xl">
              <span className="text-[11px] text-slate-400 font-semibold block uppercase">Verification</span>
              <span className="text-base font-bold text-emerald-400">100% AISHE</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Stream Filter Navigation for this State */}
        <section className="bg-white dark:bg-slate-850 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Explore Academic Streams in {stateName}
          </h2>
          <div className="flex flex-wrap gap-2">
            <Link
              to={`/colleges/state/${stateSlug}`}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                !streamName
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-750'
              }`}
            >
              All Streams
            </Link>
            {popularStreams.map((st) => (
              <Link
                key={st.slug}
                to={`/colleges/state/${stateSlug}/${st.slug}`}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  streamSlug === st.slug
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-750'
                }`}
              >
                {st.label}
              </Link>
            ))}
          </div>
        </section>

        {/* Loading State */}
        {loading && (
          <div className="py-20 flex flex-col items-center justify-center">
            <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mb-3" />
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
              Loading institutions in {stateName}...
            </p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="p-8 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-3xl text-center max-w-lg mx-auto shadow-sm">
            <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Live State College Feed Temporarily Unavailable</h2>
            <p className="text-sm text-slate-500 mb-6">{error}</p>
            <button
              type="button"
              onClick={fetchColleges}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-sm"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Clean Empty State */}
        {!loading && !error && colleges.length === 0 && (
          <div className="p-12 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-3xl text-center max-w-lg mx-auto shadow-sm">
            <GraduationCap className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              No {streamName || ''} Colleges Found in {stateName}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mb-6">
              There are currently no active institutions matching this stream in {stateName}.
            </p>
            <Link
              to={`/colleges/state/${stateSlug}`}
              className="px-5 py-2.5 bg-indigo-600 text-white font-bold text-sm rounded-xl shadow-sm"
            >
              View All Colleges in {stateName}
            </Link>
          </div>
        )}

        {/* Colleges Grid */}
        {!loading && !error && colleges.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Showing {colleges.length} of {totalCount.toLocaleString()} Colleges
              </p>
              <span className="text-xs text-slate-400">Sorted by NIRF Ranking</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {colleges.map((col) => (
                <CollegeCard key={col.id} college={col} />
              ))}
            </div>

            {/* Pagination */}
            <CollegePagination
              currentPage={page}
              totalPages={totalPages}
              totalItems={totalCount}
              pageSize={PAGE_SIZE}
              onPageChange={handlePageChange}
            />
          </div>
        )}

        {/* Internal Cross-Linking: Neighboring States */}
        {neighboringStates.length > 0 && (
          <section className="bg-slate-100/70 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-indigo-500" />
              Colleges in Neighboring States &amp; Regions
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Compare admission opportunities and cutoffs in states bordering {stateName}:
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {neighboringStates.map((neighbor) => (
                <Link
                  key={neighbor}
                  to={`/colleges/state/${slugifyState(neighbor)}${streamSlug ? `/${streamSlug}` : ''}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-indigo-600 hover:border-indigo-300 transition-colors shadow-xs"
                >
                  <span>{streamName ? `${streamName} in ${neighbor}` : `Colleges in ${neighbor}`}</span>
                  <ChevronRight className="w-3 h-3 text-slate-400" />
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Floating Compare Tray & AI Advisor */}
      <CompareTray />
      <FloatingAiButton />
    </div>
  );
};

export default CollegeProgrammaticListingPage;
