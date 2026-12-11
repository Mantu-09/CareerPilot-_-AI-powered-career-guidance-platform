import React, { useState, useEffect, useCallback, useMemo, lazy, Suspense } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Search,
  Filter,
  GraduationCap,
  RotateCcw,
  AlertCircle,
  Loader2,
  Building2,
  Award,
  Sparkles,
  Briefcase,
  Scale,
  ShieldCheck,
  TrendingUp,
  Info,
  ChevronRight,
  Calculator,
} from 'lucide-react';
import { CollegeSearchBar } from '../features/college-finder/components/CollegeSearchBar';
import { AiSearchBar } from '../features/college-finder/components/AiSearchBar';
const ProfileWizardModal = lazy(() =>
  import('../features/college-finder/components/ProfileWizardModal').then((m) => ({ default: m.ProfileWizardModal }))
);
import { CompareTray } from '../features/college-finder/components/CompareTray';
import { FloatingAiButton } from '../features/college-finder/components/FloatingAiButton';
import { CollegeFilterPanel, FilterState } from '../features/college-finder/components/CollegeFilterPanel';
import { CollegeCard } from '../features/college-finder/components/CollegeCard';
import { CollegeSortSelect } from '../features/college-finder/components/CollegeSortSelect';
import { CollegePagination } from '../features/college-finder/components/CollegePagination';
import {
  searchColleges,
  getFilterOptions,
  getUserShortlists,
} from '../features/college-finder/services/collegeFinderApi';
import {
  CollegeSummaryItem,
  FilterOptionsData,
  CollegeSearchParams,
} from '../features/college-finder/types/collegeFinder.types';
import {
  generateWebSiteJsonLd,
  generateItemListJsonLd,
  buildRelCanonicalPagination,
} from '../features/college-finder/utils/seoHelpers';

const PAGE_SIZE = 20;
const SITE_BASE = 'https://careerpilot.software';
const OG_IMAGE = `${SITE_BASE}/og-image-default.png`;

interface StreamTool {
  label: string;
  href: string;
  highlight?: boolean;
}

interface StreamMeta {
  name: string;
  badge: string;
  description: string;
  dataNote: string;
  tools: StreamTool[];
}

const STREAM_CONFIGS: Record<string, StreamMeta> = {
  Engineering: {
    name: 'Engineering & Technology',
    badge: 'JoSAA + State CETs',
    description: 'B.Tech / B.E. programmes across 23 IITs, 32 NITs, IIITs, and accredited engineering institutions.',
    dataNote: 'Official JoSAA 2022–2026 opening & closing ranks across 28 rounds, plus MHT-CET, KCET, TNEA, WBJEE, and UPTAC state allocations. NBA accreditation at programme level.',
    tools: [
      { label: 'JoSAA & State CET Predictor', href: '/colleges/predictor?exam=JEE-Main', highlight: true },
      { label: 'AICTE Approved Intake', href: '/colleges?stream=Engineering&aicteApproved=true' },
    ],
  },
  Medical: {
    name: 'Medical & Healthcare',
    badge: 'MCC NEET UG + State 85%',
    description: 'MBBS, BDS, and allied medical colleges approved by the National Medical Commission (NMC).',
    dataNote: 'MCC 15% All India Quota derived from round seat allotment lists (cutoff_method = derived_from_allotment, unverified). 85% state quota sample records for Maharashtra, Karnataka, and Tamil Nadu. Statutory NMC recognition tracked.',
    tools: [
      { label: 'NEET UG Predictor', href: '/colleges/predictor?exam=NEET-UG', highlight: true },
      { label: 'NMC Approved Colleges', href: '/colleges?stream=Medical' },
    ],
  },
  Management: {
    name: 'Management & B-Schools',
    badge: 'Profile Fit Standard',
    description: 'MBA and PGDM programmes across 21 IIMs, XLRI, and premier management institutes.',
    dataNote: 'No probability predictions generated: IIMs & premier B-schools evaluate via multi-factor composite scores (Interview + Academics + Diversity). Minimum shortlisting thresholds shown as thresholds, not admission guarantees. Placements sourced from NIRF DCS reports.',
    tools: [
      { label: 'Management Profile-Fit Analyzer', href: '/colleges/management/profile-fit', highlight: true },
      { label: 'NIRF Management Placements', href: '/colleges?stream=Management&nirfRankedOnly=true' },
    ],
  },
  Law: {
    name: 'Law & Judicial Studies',
    badge: 'CLAT + AILET Official Cutoffs',
    description: '5-year integrated B.A. LL.B., B.B.A. LL.B., and LL.M. programmes across 24+ National Law Universities.',
    dataNote: 'Official published All India Closing Ranks from Consortium of NLUs (CLAT 2024–2025, 5 rounds) and NLU Delhi (AILET 2024–2025). Statutory recognition sourced from the Bar Council of India approved directory.',
    tools: [
      { label: 'CLAT Predictor (24+ NLUs)', href: '/colleges/predictor?exam=CLAT', highlight: true },
      { label: 'AILET Predictor (NLU Delhi)', href: '/colleges/predictor?exam=AILET' },
      { label: 'BCI Approved Verification', href: '/colleges/verify?body=BCI' },
    ],
  },
  Science: {
    name: 'Arts, Science & Humanities',
    badge: 'CUET Central Universities',
    description: 'Undergraduate and postgraduate programmes across Central Universities including DU, BHU, and JNU.',
    dataNote: 'DU CSAS closing scores are derived from candidate allocations in official allocation rounds (cutoff_method = derived_from_allotment), not university cutoffs. Where universities do not publish marks, no numeric guesses are shown.',
    tools: [
      { label: 'CUET DU CSAS Score Finder', href: '/colleges/predictor?exam=CUET', highlight: true },
      { label: 'Central University Directory', href: '/colleges?type=Central%20University' },
    ],
  },
  Commerce: {
    name: 'Commerce & Financial Studies',
    badge: 'B.Com (Hons) & Professional',
    description: 'B.Com (Hons), Banking, Insurance, and Financial Markets programmes in premier universities.',
    dataNote: 'DU CSAS normalized CUET scores derived from official allocation lists. College listings matched against AISHE directory.',
    tools: [
      { label: 'B.Com (Hons) Cutoff Finder', href: '/colleges/predictor?exam=CUET', highlight: true },
      { label: 'Top Commerce Colleges', href: '/colleges?stream=Commerce' },
    ],
  },
};

export const CollegesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // URL-synced filter values
  const qParam = searchParams.get('q') || searchParams.get('search') || '';
  const stateParam = searchParams.get('state') || '';
  const cityParam = searchParams.get('city') || '';
  const districtParam = searchParams.get('district') || '';
  const streamParam = searchParams.get('stream') || '';
  const categoryParam = searchParams.get('category') || searchParams.get('type') || '';
  const managementParam = searchParams.get('management') || '';
  const nirfRankedParam = searchParams.get('nirfRankedOnly') === 'true' || searchParams.get('nirf_ranked') === 'true';
  const aicteApprovedParam = searchParams.get('aicteApproved') === 'true' || searchParams.get('aicte_approved') === 'true';
  const naacAccreditedOnlyParam = searchParams.get('naacAccreditedOnly') === 'true' || searchParams.get('naac_accredited') === 'true';
  const nbaAccreditedOnlyParam = searchParams.get('nbaAccreditedOnly') === 'true' || searchParams.get('nba_accredited') === 'true';
  const branchParam = searchParams.get('branch') || '';
  const sortParam = (searchParams.get('sort') || 'nirf') as any;
  const pageParam = Math.max(1, parseInt(searchParams.get('page') || '1', 10));

  // Local state
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);
  const effectiveStreamParam = hasMounted ? streamParam : '';
  const effectiveQParam = hasMounted ? qParam : '';

  const [colleges, setColleges] = useState<CollegeSummaryItem[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [facets, setFacets] = useState<FilterOptionsData | null>(null);
  const [shortlistedIds, setShortlistedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState<boolean>(false);
  const [isWizardOpen, setIsWizardOpen] = useState<boolean>(false);
  const [isAiSearchActive, setIsAiSearchActive] = useState<boolean>(false);
  const [aiResults, setAiResults] = useState<CollegeSummaryItem[]>([]);
  const [aiMode, setAiMode] = useState<'llm' | 'fallback' | null>(null);

  // Load facets once on mount
  useEffect(() => {
    let isMounted = true;
    getFilterOptions()
      .then((data) => {
        if (isMounted) setFacets(data);
      })
      .catch((err) => {
        console.warn('Facets could not be loaded:', err.message);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // Load user bookmarks if logged in
  useEffect(() => {
    let isMounted = true;
    const token = localStorage.getItem('token') || localStorage.getItem('accessToken');
    if (token) {
      getUserShortlists()
        .then((items) => {
          if (isMounted) {
            setShortlistedIds(new Set(items.map((i) => i.collegeId)));
          }
        })
        .catch(() => {
          // Non-blocking
        });
    }
    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch colleges when URL params change
  const fetchCollegesData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: CollegeSearchParams = {
        q: qParam || undefined,
        state: stateParam || undefined,
        city: cityParam || undefined,
        district: districtParam || undefined,
        stream: streamParam || undefined,
        category: categoryParam || undefined,
        management: managementParam || undefined,
        nirfRankedOnly: nirfRankedParam ? true : undefined,
        aicteApproved: aicteApprovedParam ? true : undefined,
        naacAccreditedOnly: naacAccreditedOnlyParam ? true : undefined,
        nbaAccreditedOnly: nbaAccreditedOnlyParam ? true : undefined,
        branch: branchParam || undefined,
        sort: sortParam,
        page: pageParam,
        limit: PAGE_SIZE,
      };

      const result = await searchColleges(params);
      setColleges(result.items || []);
      setTotalCount(result.pagination?.total ?? 0);
      setTotalPages(result.pagination?.totalPages ?? 1);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch colleges');
      setColleges([]);
      setTotalCount(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [
    qParam,
    stateParam,
    cityParam,
    districtParam,
    streamParam,
    categoryParam,
    managementParam,
    nirfRankedParam,
    aicteApprovedParam,
    naacAccreditedOnlyParam,
    nbaAccreditedOnlyParam,
    branchParam,
    sortParam,
    pageParam,
  ]);

  useEffect(() => {
    fetchCollegesData();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [fetchCollegesData]);

  // URL updater helper
  const updateUrlParams = (updates: Record<string, string | number | boolean | undefined | null>, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (val === undefined || val === null || val === '' || val === false) {
        next.delete(key);
      } else {
        next.set(key, String(val));
      }
    });

    if (resetPage) {
      next.delete('page');
    }
    setSearchParams(next);
  };

  const handleSearchSubmit = (newQ: string) => {
    updateUrlParams({ q: newQ.trim() || undefined });
  };

  const handleFilterChange = (updated: FilterState) => {
    updateUrlParams({
      state: updated.state,
      stream: updated.stream,
      category: updated.category,
      management: updated.management,
      nirfRankedOnly: updated.nirfRankedOnly ? true : undefined,
      aicteApproved: updated.aicteApproved ? true : undefined,
      naacAccreditedOnly: updated.naacAccreditedOnly ? true : undefined,
      nbaAccreditedOnly: updated.nbaAccreditedOnly ? true : undefined,
      branch: updated.branch,
    });
  };

  const handleResetFilters = () => {
    const next = new URLSearchParams();
    if (qParam) next.set('q', qParam);
    setSearchParams(next);
  };

  const handleSortChange = (newSort: string) => {
    updateUrlParams({ sort: newSort }, false);
  };

  const handlePageChange = (newPage: number) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(newPage));
    setSearchParams(next);
  };

  const handleBookmarkToggle = (collegeId: string, isSaved: boolean) => {
    setShortlistedIds((prev) => {
      const copy = new Set(prev);
      if (isSaved) copy.add(collegeId);
      else copy.delete(collegeId);
      return copy;
    });
  };

  const currentFilters: FilterState = useMemo(
    () => ({
      state: stateParam || undefined,
      stream: streamParam || undefined,
      category: categoryParam || undefined,
      management: managementParam || undefined,
      nirfRankedOnly: nirfRankedParam,
      aicteApproved: aicteApprovedParam,
      naacAccreditedOnly: naacAccreditedOnlyParam,
      nbaAccreditedOnly: nbaAccreditedOnlyParam,
      branch: branchParam || undefined,
    }),
    [stateParam, streamParam, categoryParam, managementParam, nirfRankedParam, aicteApprovedParam, naacAccreditedOnlyParam, nbaAccreditedOnlyParam, branchParam]
  );

  const effectiveFilters: FilterState = hasMounted
    ? currentFilters
    : {
        nirfRankedOnly: false,
        aicteApproved: false,
        naacAccreditedOnly: false,
        nbaAccreditedOnly: false,
      };
  const effectiveSortParam = hasMounted ? sortParam : 'nirf';

  const activeFilterCount = Object.values(currentFilters).filter((v) => {
    if (typeof v === 'boolean') return v === true;
    return Boolean(v);
  }).length;
  const effectiveActiveFilterCount = hasMounted ? activeFilterCount : 0;
  const hasActiveQueryFilters = Boolean(
    qParam || stateParam || cityParam || districtParam || streamParam || categoryParam ||
    managementParam || nirfRankedParam || aicteApprovedParam || naacAccreditedOnlyParam ||
    nbaAccreditedOnlyParam || branchParam || pageParam > 1
  );

  useEffect(() => {
    if (!hasMounted) return;
    const robotsValue = hasActiveQueryFilters ? 'noindex, follow' : 'index, follow';
    document.querySelectorAll('meta[name="robots"], meta[name="googlebot"]').forEach((el) => {
      el.setAttribute('content', robotsValue);
    });
  }, [hasMounted, hasActiveQueryFilters]);

  // ── Dynamic SEO ──────────────────────────────────────────────────────────
  const hubTitle = (() => {
    const parts: string[] = [];
    if (hasMounted && streamParam) parts.push(`${streamParam} Colleges`);
    if (hasMounted && stateParam) parts.push(`in ${stateParam}`);
    if (parts.length === 0) return 'College Finder — 71,000+ AISHE Colleges in India | CareerPilot';
    return `${parts.join(' ')} | Rankings & Directory | CareerPilot`;
  })();

  const hubDesc = (() => {
    if (hasMounted && streamParam && stateParam) {
      return `Find ${streamParam} colleges in ${stateParam}. Browse AISHE institutional records and NIRF rankings where published on CareerPilot.`;
    }
    if (hasMounted && streamParam) {
      return `Explore ${streamParam} colleges across India from the official AISHE directory with NIRF rankings where available.`;
    }
    if (hasMounted && stateParam) {
      return `Browse AISHE-indexed colleges in ${stateParam} and review published NIRF rankings on CareerPilot.`;
    }
    return 'Explore 71,000+ AISHE-indexed colleges, universities, and standalone institutions in India with NIRF rankings and statutory recognition checks.';
  })();

  const hubCanonical = `${SITE_BASE}/colleges`;

  // ItemList for first page results (max 10 for structured data)
  const itemListJsonLd = useMemo(() => {
    if (colleges.length === 0) return null;
    const items = colleges.slice(0, 10).map((c, i) => ({
      name: c.name,
      url: `${SITE_BASE}/colleges/${c.slug}`,
      position: i + 1,
      description: `${c.management || ''} ${c.collegeType || ''} in ${c.city || c.state}`.trim(),
    }));
    return generateItemListJsonLd(items);
  }, [colleges]);

  // WebSite + SearchAction (Google Sitelinks Searchbox)
  const webSiteJsonLd = generateWebSiteJsonLd(SITE_BASE);

  // Pagination rel=prev/next
  const { prev: paginationPrev, next: paginationNext } = buildRelCanonicalPagination(
    hubCanonical,
    pageParam,
    totalPages
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 pb-20">
      <Helmet>
        <title>{hubTitle}</title>
        <meta name="description" content={hubDesc} />
        <link rel="canonical" href={hubCanonical} />
        <meta name="robots" content={hasActiveQueryFilters ? 'noindex, follow' : 'index, follow'} />
        <meta name="googlebot" content={hasActiveQueryFilters ? 'noindex, follow' : 'index, follow'} />
        {/* Gap 3: dynamic OG for filtered URLs */}
        <meta property="og:title" content={hubTitle} />
        <meta property="og:description" content={hubDesc} />
        <meta property="og:url" content={hubCanonical} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="CareerPilot" />
        {/* Gap 1: og:image + og:locale */}
        <meta property="og:image" content={OG_IMAGE} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en_IN" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={hubTitle} />
        <meta name="twitter:description" content={hubDesc} />
        <meta name="twitter:image" content={OG_IMAGE} />
        {/* Gap 4: pagination rel prev/next */}
        {paginationPrev && <link rel="prev" href={paginationPrev} />}
        {paginationNext && <link rel="next" href={paginationNext} />}
        {/* Gap 2: WebSite + SearchAction schema */}
        <script type="application/ld+json">{JSON.stringify(webSiteJsonLd)}</script>
        {/* Gap 2: ItemList for visible results */}
        {itemListJsonLd && (
          <script type="application/ld+json">{JSON.stringify(itemListJsonLd)}</script>
        )}
      </Helmet>

      {/* Hero & Search Header */}
      <section className="bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 text-white py-12 px-4 sm:px-6 relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="max-w-3xl mb-8">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 mb-3">
              <GraduationCap className="w-3.5 h-3.5" />
              AISHE Statutory Directory
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-3">
              Discover Colleges in India
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Explore 71,000+ AISHE-listed institutions across India, with available NIRF rankings
              and statutory institutional information. Fees, admission cutoffs, and placement details
              are displayed wherever audited statutory data is available.
            </p>
            <p className="text-xs text-indigo-200/80 mt-3 flex flex-wrap gap-x-3 gap-y-1">
              <Link to="/methodology" className="underline hover:text-white">Verification Methodology</Link>
              <span>&bull;</span>
              <Link to="/editorial-policy" className="underline hover:text-white">Editorial Policy</Link>
              <span>&bull;</span>
              <Link to="/corrections" className="underline hover:text-white">Corrections &amp; Error Reporting</Link>
            </p>
          </div>

          {/* AI Search Bar as primary hero search */}
          <div className="max-w-3xl space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-indigo-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                  Natural Language AI Search
                </span>
                <button
                  type="button"
                  onClick={() => setIsWizardOpen(true)}
                  className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors"
                >
                  <Sparkles className="w-3 h-3" />
                  Launch Match Wizard
                </button>
              </div>
              <AiSearchBar
                onSmartResults={(results, _interp, mode) => {
                  setIsAiSearchActive(true);
                  setAiResults(results);
                  setAiMode(mode);
                }}
                onClear={() => {
                  setIsAiSearchActive(false);
                  setAiResults([]);
                  setAiMode(null);
                }}
              />
            </div>

            {/* Standard Keyword Search & Wizard Button */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
              <div className="flex-1">
                <CollegeSearchBar
                  value={qParam}
                  onChange={(val) => {
                    if (!val) updateUrlParams({ q: undefined });
                  }}
                  onSearch={handleSearchSubmit}
                />
              </div>

              <button
                type="button"
                onClick={() => setIsWizardOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs sm:text-sm shadow-md transition-all flex-shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                <span>Profile Wizard</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Listing Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Phase 10: Stream Navigation Hub */}
        <div className="mb-8 space-y-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
              <button
              type="button"
              onClick={() => updateUrlParams({ stream: undefined })}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                !effectiveStreamParam
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60 border border-slate-200 dark:border-slate-700'
              }`}
            >
              All Streams
            </button>
            {Object.entries(STREAM_CONFIGS).map(([key, meta]) => {
              const isActive = effectiveStreamParam.toLowerCase() === key.toLowerCase() || (key === 'Science' && effectiveStreamParam.toLowerCase() === 'arts and science');
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => updateUrlParams({ stream: key })}
                  className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {key === 'Science' ? 'Arts & Science' : key}
                </button>
              );
            })}
          </div>

          {/* Stream Information & Supported Decision Tools */}
          {effectiveStreamParam && (STREAM_CONFIGS[effectiveStreamParam] || (effectiveStreamParam.toLowerCase().includes('science') ? STREAM_CONFIGS['Science'] : null)) && (() => {
            const activeMeta = STREAM_CONFIGS[effectiveStreamParam] || STREAM_CONFIGS['Science'];
            return (
              <div className="p-6 rounded-3xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                        {activeMeta.badge}
                      </span>
                    </div>
                    <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                      {activeMeta.name}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {activeMeta.description}
                    </p>
                  </div>

                  {/* Stream Action Tools */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {activeMeta.tools.map((t, idx) => (
                      <Link
                        key={idx}
                        to={t.href}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                          t.highlight
                            ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow'
                            : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <span>{t.label}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Honest Governance & Data Availability Note */}
                <div className="p-3.5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2.5">
                  <Info className="w-4 h-4 flex-shrink-0 text-indigo-600 dark:text-indigo-400 mt-0.5" />
                  <div>
                    <strong className="text-slate-800 dark:text-slate-200 font-semibold block mb-0.5">
                      Data Availability &amp; Audit Trail
                    </strong>
                    <p className="leading-relaxed">{activeMeta.dataNote}</p>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
        {/* Results Bar: Filter Trigger (Mobile), Item Counter, Sort Selector */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800 mb-6">
          <div className="flex items-center gap-3">
            {/* Mobile Filter Button */}
            <button
              type="button"
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 shadow-sm"
            >
              <Filter className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Filters</span>
              {effectiveActiveFilterCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-indigo-600 text-white font-bold">
                  {effectiveActiveFilterCount}
                </span>
              )}
            </button>

            <div>
              {isAiSearchActive ? (
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {aiResults.length} AI Matches Found
                    </p>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        aiMode === 'llm'
                          ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300'
                          : 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300'
                      }`}
                    >
                      {aiMode === 'llm' ? 'AI-powered' : 'Basic search'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAiSearchActive(false);
                      setAiResults([]);
                      setAiMode(null);
                    }}
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline mt-0.5 font-medium"
                  >
                    Clear AI results &amp; view directory
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {loading ? 'Searching colleges...' : error ? 'College Directory Temporarily Unavailable' : `${totalCount.toLocaleString()} Colleges Found`}
                  </p>
                  {effectiveQParam && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Matches for &ldquo;<span className="font-medium text-slate-800 dark:text-slate-200">{effectiveQParam}</span>&rdquo;
                    </p>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <CollegeSortSelect value={effectiveSortParam} onChange={handleSortChange} />
          </div>
        </div>

        {/* Content Area: Sidebar + Grid */}
        <div className="flex items-start gap-8">
          {/* Desktop Filter Panel */}
          <CollegeFilterPanel
            filters={effectiveFilters}
            facets={facets}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
            isMobileOpen={isMobileFilterOpen}
            onMobileClose={() => setIsMobileFilterOpen(false)}
          />

          {/* Cards Grid / Skeletons / Empty State */}
          <div className="flex-1 min-w-0">
            {/* Loading State Skeletons */}
            {loading && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 shadow-sm animate-pulse space-y-4"
                  >
                    <div className="flex justify-between items-center">
                      <div className="h-5 w-24 bg-slate-200 dark:bg-slate-700 rounded-full" />
                      <div className="h-7 w-7 bg-slate-200 dark:bg-slate-700 rounded-lg" />
                    </div>
                    <div className="h-6 w-3/4 bg-slate-200 dark:bg-slate-700 rounded" />
                    <div className="h-4 w-1/2 bg-slate-200 dark:bg-slate-700 rounded" />
                    <div className="flex gap-2 pt-2">
                      <div className="h-4 w-16 bg-slate-200 dark:bg-slate-700 rounded" />
                      <div className="h-4 w-16 bg-slate-200 dark:bg-slate-700 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Error State with Retry Button */}
            {!loading && error && (
              <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-2xl p-8 text-center max-w-lg mx-auto">
                <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Live College Feed Temporarily Unavailable</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mb-5">{error}</p>
                <button
                  type="button"
                  onClick={fetchCollegesData}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-colors"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Clean Empty State (Prompt 10 Requirement) */}
            {!loading && !error && (isAiSearchActive ? aiResults.length === 0 : colleges.length === 0) && (
              <div className="bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center max-w-lg mx-auto shadow-sm">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mx-auto mb-4">
                  <Search className="w-7 h-7" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                  {isAiSearchActive ? 'No colleges found for this description' : 'No colleges match these filters'}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                  {isAiSearchActive
                    ? 'Try broadening your criteria, removing location constraints, or using different keywords.'
                    : 'Try adjusting your search keywords, broadening your state selection, or removing some filters.'}
                </p>
                <button
                  type="button"
                  onClick={isAiSearchActive ? () => { setIsAiSearchActive(false); setAiResults([]); } : handleResetFilters}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-sm transition-colors shadow-sm"
                >
                  <RotateCcw className="w-4 h-4" />
                  {isAiSearchActive ? 'Reset to full directory' : 'Clear all filters'}
                </button>
              </div>
            )}

            {/* College Cards Grid */}
            {!loading && !error && (isAiSearchActive ? aiResults.length > 0 : colleges.length > 0) && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(isAiSearchActive ? aiResults : colleges).map((college) => (
                    <CollegeCard
                      key={college.id}
                      college={college}
                      isBookmarked={shortlistedIds.has(college.id)}
                      onBookmarkToggle={handleBookmarkToggle}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {!isAiSearchActive && (
                  <CollegePagination
                    currentPage={pageParam}
                    totalPages={totalPages}
                    totalItems={totalCount}
                    pageSize={PAGE_SIZE}
                    onPageChange={handlePageChange}
                  />
                )}
              </div>
            )}
          </div>
        </div>

        {/* Static Reference Overview: Statutory Directories & Evaluation Framework */}
        <section className="mt-10 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                How CareerPilot Structures Institutional Records in India
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Statutory public registries, accreditation checks, and state-wise admissions references
              </p>
            </div>
            <Link
              to="/colleges/transparency"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
            >
              Read Data Transparency Charter &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-1.5">
                1. Statutory Registries &amp; Approvals
              </h3>
              <p>
                Statutory registries help applicants distinguish recognized universities and colleges before applying: AISHE (Ministry of Education) assigns institutional codes (such as U-prefixed university codes and C-prefixed college codes), UGC oversees university recognition under Sections 2(f) and 12B, AICTE regulates technical programmes, NMC oversees medical colleges, BCI governs law approvals, COA oversees architecture courses, and NAAC/NBA assess accreditation cycles. Where institutional records are populated in CareerPilot&rsquo;s directory, profiles display available identifiers alongside official links; applicants should always cross-check current approvals via the <Link to="/colleges/verify" className="text-indigo-600 dark:text-indigo-400 underline">College Verification Check</Link> or the regulator portal directly.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-1.5">
                2. NIRF Benchmarks Without Paid Bias
              </h3>
              <p>
                Sponsored college directories often blur advertisements with institutional quality. CareerPilot keeps institutional references separate from paid placements; where NIRF data is available, it is shown as published, without promotional ordering. Read how rank modeling is calibrated on our <Link to="/colleges/predictor/methodology" className="text-indigo-600 dark:text-indigo-400 underline">Predictor Methodology</Link> specification.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-1.5">
                3. Central &amp; State Counselling Paths
              </h3>
              <p>
                Seat allocation across India spans JoSAA/CSAB for IITs, NITs, IIITs, and GFTIs, MCC for medical seats, and state authorities for Maharashtra, Karnataka, and Delhi NCT. Explore state-specific pages in <Link to="/colleges/state/maharashtra" className="text-indigo-600 dark:text-indigo-400 underline">Maharashtra</Link>, <Link to="/colleges/state/karnataka" className="text-indigo-600 dark:text-indigo-400 underline">Karnataka</Link>, and <Link to="/colleges/state/delhi" className="text-indigo-600 dark:text-indigo-400 underline">Delhi NCR</Link>, or open the <Link to="/colleges/counselling" className="text-indigo-600 dark:text-indigo-400 underline">Counselling Hub</Link>.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Profile Wizard Modal (lazy-loaded on open for faster mobile LCP) */}
      {isWizardOpen && (
        <Suspense fallback={null}>
          <ProfileWizardModal
            isOpen={isWizardOpen}
            onClose={() => setIsWizardOpen(false)}
            onSelectCollege={(slug) => navigate(`/colleges/${slug}`)}
          />
        </Suspense>
      )}

      {/* Floating Compare Tray & AI Button */}
      <CompareTray />
      <FloatingAiButton />
    </div>
  );
};

export default CollegesPage;
