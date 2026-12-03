import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import papersApi, { 
  PaperCategory, 
  Board, 
  ExamType, 
  Subject, 
  Paper, 
  SearchParams 
} from '../services/papersApi';
import { getSEOMetadata, useSEO } from '../seo';
import ExamCalendar from '../components/ExamCalendar';
import PaperRequestBoard from '../components/PaperRequestBoard';
import notesApi from '../services/notesApi';
import {
  getOfficialPaperSource,
  getVerifiedPaperPdfUrl,
  hasVerifiedHindiPdf,
  hasVerifiedPaperPdf,
  hasVerifiedSolution,
} from '../utils/paperSourceUrl';

// Category View Type
type ViewMode = 'home' | 'school' | 'college' | 'competitive';

const PapersPage: React.FC = () => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [categories, setCategories] = useState<PaperCategory[]>([]);
  const [boards, setBoards] = useState<Board[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [examTypes, setExamTypes] = useState<ExamType[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [papers, setPapers] = useState<Paper[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [years, setYears] = useState<number[]>([]);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalItems: 0 });
  const [viewMode, setViewMode] = useState<ViewMode>('home');
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [notesCount, setNotesCount] = useState<number | null>(null);

  // Filters
  const [filters, setFilters] = useState<SearchParams>({
    page: 1,
    limit: 12,
  });

  useSEO(
    viewMode === 'school'
      ? {
          ...getSEOMetadata('/papers'),
          title: 'School Board Question Papers - CareerPilot',
          description: 'Find Class 10, 11, and 12 previous year question papers for CBSE, ICSE, and state boards.'
        }
      : viewMode === 'college'
        ? {
            ...getSEOMetadata('/papers'),
            title: 'College Question Papers - CareerPilot',
            description: 'Browse semester and university question papers for B.Tech, BCA, MBA, MCA, and more.'
          }
        : viewMode === 'competitive'
          ? {
              ...getSEOMetadata('/papers'),
              title: 'Competitive Exam Papers - CareerPilot',
              description: 'Access previous year papers for JEE Main, NEET UG, SSC, and other competitive exams.'
            }
          : getSEOMetadata('/papers')
  );

  const searchPapers = useCallback(async (customFilters?: SearchParams) => {
    setSearchLoading(true);
    setSearchError(null);
    try {
      const searchFilters = customFilters || filters;
      const result = await papersApi.searchPapers(searchFilters);
      setPapers(result.papers);
      setPagination(result.pagination);
    } catch (_error) {
      setPapers([]);
      setSearchError('Live paper catalog is temporarily unavailable. Please try again shortly.');
    }
    setSearchLoading(false);
  }, [filters]);

  const loadInitialData = useCallback(async () => {
    try {
      const [cats, brds, exTypes, subjs, yrs, counts] = await Promise.all([
        papersApi.getCategories(),
        papersApi.getBoards(),
        papersApi.getExamTypes(),
        papersApi.getSubjects(),
        papersApi.getAvailableYears(),
        papersApi.countsByCategory().catch(() => ({} as Record<string, number>)),
      ]);
      setCategories(cats);
      setBoards(brds);
      setExamTypes(exTypes);
      setSubjects(subjs);
      setYears(yrs);
      setCategoryCounts(counts);
      setLoading(false);

      // Load notes count in parallel (non-blocking — failure is silent)
      notesApi.getStreams().then((streams) => {
        const total = streams.reduce((acc, s) => acc + s.notesCount, 0);
        setNotesCount(total);
      }).catch(() => {});
    } catch (_error) {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    if (!loading && viewMode !== 'home') {
      searchPapers();
    }
  }, [filters, loading, viewMode, searchPapers]);

  const handleCategorySelect = (category: ViewMode) => {
    setViewMode(category);
    const newFilters: SearchParams = { page: 1, limit: 12 };
    if (category !== 'home') {
      newFilters.category = category;
    }
    setFilters(newFilters);
    if (category !== 'home') {
      searchPapers(newFilters);
    }
  };

  const handleFilterChange = (key: keyof SearchParams, value: string | number | boolean | undefined) => {
    const newFilters = { ...filters, [key]: value || undefined, page: 1 };
    setFilters(newFilters);
  };

  const handleDownload = async (paper: Paper, lang: 'en' | 'hi' = 'en') => {
    const rawUrl = getVerifiedPaperPdfUrl(paper, lang);

    if (!rawUrl) { alert('A direct file download is not hosted for this paper. Please open the Official source link.'); return; }

    papersApi.downloadPaper(paper.id, lang).catch(() => {});

    const filename = `${paper.title.replace(/[^a-z0-9]/gi, '_')}_${paper.year}_${lang === 'en' ? 'English' : 'Hindi'}.pdf`;

    const isCrossOrigin = (() => {
      try { return new URL(rawUrl).origin !== window.location.origin; }
      catch { return true; }
    })();
    const isCloudinary = rawUrl.includes('cloudinary.com') && rawUrl.includes('/upload/');

    const getDownloadUrl = (url: string) => {
      if (isCloudinary) {
        const clean = filename.replace(/[^a-zA-Z0-9]/g, '_');
        return url.replace('/upload/', `/upload/fl_attachment:${clean}/`);
      }
      return url;
    };
    const downloadUrl = getDownloadUrl(rawUrl);

    // Non-Cloudinary cross-origin → open in tab (CORS would block fetch)
    if (isCrossOrigin && !isCloudinary) {
      window.open(downloadUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    try {
      const response = await fetch(downloadUrl, { mode: 'cors' });
      if (!response.ok) throw new Error('fetch failed');
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000);
    } catch {
      window.open(downloadUrl, '_blank', 'noopener,noreferrer');
    }
  };


  const [viewPaper, setViewPaper] = useState<Paper | null>(null);
  const [practiceModalPaper, setPracticeModalPaper] = useState<Paper | null>(null);
  const [practiceStarting, setPracticeStarting] = useState(false);
  const [downloadOpenId, setDownloadOpenId] = useState<string | null>(null);

  // Close download dropdown on outside click
  useEffect(() => {
    if (!downloadOpenId) return;
    const h = () => setDownloadOpenId(null);
    document.addEventListener('click', h);
    return () => document.removeEventListener('click', h);
  }, [downloadOpenId]);

  const handleView = (paper: Paper) => {
    if (window.innerWidth < 768) {
      const url = getVerifiedPaperPdfUrl(paper, 'en');
      if (url) {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        setViewPaper(paper);
      }
    } else {
      setViewPaper(paper);
    }
  };

  const handlePractice = (paper: Paper) => setPracticeModalPaper(paper);

  const goBack = () => {
    setViewMode('home');
    setFilters({ page: 1, limit: 12 });
    setPapers([]);
  };

  const handleStartExam = async (lang: 'en' | 'hi') => {
    if (!practiceModalPaper) return;
    setPracticeStarting(true);
    try {
      const { default: examApi } = await import('../services/examApi');
      const attempt = await examApi.startExam(practiceModalPaper.id, lang);
      const attemptId = attempt.id || attempt.attemptId;
      if (!attemptId) throw new Error('No attempt ID returned from server');
      setPracticeModalPaper(null);
      window.location.href = `/papers/exam/${attemptId}`;
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to start exam. Please try again.';
      alert(msg);
    }
    setPracticeStarting(false);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300';
      case 'medium': return 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-300';
      case 'hard': return 'bg-orange-100 dark:bg-orange-900/40 text-orange-800 dark:text-orange-300';
      case 'expert': return 'bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-300';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100';
    }
  };

  // Get filtered data based on category
  const getSchoolBoards = () => boards.filter(b => b.type === 'central' || b.type === 'state');
  const getCollegeBoards = () => boards.filter(b => b.type === 'university');

  // Modals rendered on top of all category views
  const Modals = (
    <>
      {viewPaper && <ViewPaperModalPP paper={viewPaper} onClose={() => setViewPaper(null)} />}
      {practiceModalPaper && (
        <PracticeModalPP
          paper={practiceModalPaper}
          onClose={() => setPracticeModalPaper(null)}
          onStart={handleStartExam}
          starting={practiceStarting}
        />
      )}
    </>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t dark:border-gray-700-4 border-b dark:border-gray-700-4 border-indigo-600"></div>
      </div>
    );
  }

  // HOME VIEW - Category Selection
  if (viewMode === 'home') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-white py-20 px-4">
          <div className="max-w-6xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              📚 Previous Year Papers &amp; Exam Patterns
            </h1>
            <p className="text-xl text-indigo-100 max-w-3xl mx-auto">
              Explore previous year paper listings and exam patterns across competitive, board, and university exams. 
              Digitized session PDFs are currently being added to the directory.
            </p>
            <p className="text-xs text-indigo-200 mt-3 max-w-2xl mx-auto">
              Papers sourced from official exam boards and public repositories.
              If you believe any content infringes your copyright, please{' '}
              <a href="/copyright" className="underline text-indigo-100 hover:text-white">submit a takedown notice</a>.
            </p>
          </div>
        </div>

        {/* Informational Intro Block (150-250 words) */}
        <div className="max-w-6xl mx-auto px-4 mt-8">
          <div className="bg-white dark:bg-gray-800/90 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 md:p-8 shadow-sm text-left">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">About CareerPilot Examination Directory</h2>
            <div className="space-y-3 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              <p>
                CareerPilot provides an organized directory of previous year paper listings and exam patterns spanning School Boards (CBSE, ICSE, State Boards), Higher Education Semesters, and Competitive Entrance Examinations across India. Genuine paper PDFs are actively being digitized and added to the directory.
              </p>
              <p>
                <strong>Free Access vs Account Features:</strong> Browsing and reviewing examination paper listings online is completely free and requires no account. Students who create a free account can bookmark papers for quick revision, track practiced attempts, submit requests for missing year papers, and collaborate with peer study groups.
              </p>
              <p>
                <strong>How to Use:</strong> Select your category above or filter papers by board, academic year, and subject. You can review exam paper listings in-browser to analyze exam trends, subject weightage, and question formats. Downloadable PDFs will become available as digitization completes.
              </p>
              <p>
                <strong>Copyright &amp; Fair Use:</strong> Past examination question papers are published for non-commercial educational reference and fair use under the Indian Copyright Act, 1957. All exam trademarks and question formats remain the property of their respective examining bodies. If you represent an examining authority and have inquiries, please review our <a href="/copyright" className="text-indigo-600 dark:text-indigo-400 underline">Copyright Policy</a>.
              </p>
            </div>
          </div>
        </div>

        {/* Category Cards (Live Data Dynamic Region) */}
        <div className="max-w-6xl mx-auto px-4 -mt-12 relative z-10">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* School Board Exams */}
            <button
              onClick={() => handleCategorySelect('school')}
              className="group bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 p-5 text-left hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 border-2 border-transparent hover:border-blue-500 flex flex-col"
            >
              <div>
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <span className="text-2xl">🎓</span>
                </div>
                <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-1">School Board Exams</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-3 leading-snug">
                  CBSE, ICSE & State Board papers for Class 10, 11 & 12
                </p>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full text-xs">Class 10</span>
                  <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full text-xs">Class 11</span>
                  <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full text-xs">Class 12</span>
                </div>
              </div>
              <div className="mt-auto">
                <div className="flex items-center text-blue-600 dark:text-blue-400 font-semibold text-sm">
                  <span>Browse Papers</span>
                  <svg className="w-4 h-4 ml-1.5 group-hover:translate-x-1.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </div>
                <div data-dynamic-region="true" className="mt-1 text-xs text-blue-500 font-medium">
                  {categoryCounts['school'] !== undefined ? `${categoryCounts['school'].toLocaleString()} papers available` : <span className="inline-block w-16 h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" aria-hidden="true" />}
                </div>
              </div>
            </button>

            {/* College & University */}
            <button
              onClick={() => handleCategorySelect('college')}
              className="group bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 p-5 text-left hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 border-2 border-transparent hover:border-purple-500 flex flex-col"
            >
              <div>
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <span className="text-2xl">🏛️</span>
                </div>
                <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-1">College & University</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-3 leading-snug">
                  Semester papers for B.Tech, BCA, MBA, MCA and more
                </p>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  <span className="px-2 py-0.5 bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 rounded-full text-xs">B.Tech</span>
                  <span className="px-2 py-0.5 bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 rounded-full text-xs">BCA</span>
                  <span className="px-2 py-0.5 bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 rounded-full text-xs">MBA</span>
                </div>
              </div>
              <div className="mt-auto">
                <div className="flex items-center text-purple-600 dark:text-purple-400 font-semibold text-sm">
                  <span>Browse Papers</span>
                  <svg className="w-4 h-4 ml-1.5 group-hover:translate-x-1.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </div>
                <div data-dynamic-region="true" className="mt-1 text-xs text-purple-500 font-medium">
                  {categoryCounts['college'] !== undefined ? `${categoryCounts['college'].toLocaleString()} papers available` : <span className="inline-block w-16 h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" aria-hidden="true" />}
                </div>
              </div>
            </button>

            {/* Competitive Exams */}
            <button
              onClick={() => handleCategorySelect('competitive')}
              className="group bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 p-5 text-left hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 border-2 border-transparent hover:border-orange-500 flex flex-col"
            >
              <div>
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <span className="text-2xl">🏆</span>
                </div>
                <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-1">Competitive Exams</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-3 leading-snug">
                  JEE, NEET, UPSC, SSC, Banking & more
                </p>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  <span className="px-2 py-0.5 bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 rounded-full text-xs">JEE</span>
                  <span className="px-2 py-0.5 bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 rounded-full text-xs">NEET</span>
                  <span className="px-2 py-0.5 bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 rounded-full text-xs">SSC</span>
                </div>
              </div>
              <div className="mt-auto">
                <div className="flex items-center text-orange-600 dark:text-orange-400 font-semibold text-sm">
                  <span>Browse Papers</span>
                  <svg className="w-4 h-4 ml-1.5 group-hover:translate-x-1.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </div>
                <div data-dynamic-region="true" className="mt-1 text-xs text-orange-500 font-medium">
                  {categoryCounts['competitive'] !== undefined ? `${categoryCounts['competitive'].toLocaleString()} papers available` : <span className="inline-block w-16 h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" aria-hidden="true" />}
                </div>
              </div>
            </button>

            {/* ── Handwritten Notes (4th card — navigates to /notes) ── */}
            <Link
              to="/notes"
              className="group bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 p-5 text-left hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 border-2 border-transparent hover:border-teal-500 flex flex-col"
            >
              <div>
                <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <span className="text-2xl">📒</span>
                </div>
                <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-1">Handwritten Notes</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-3 leading-snug">
                  Topper-quality notes for Engineering, Medical, Agriculture & more
                </p>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  <span className="px-2 py-0.5 bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 rounded-full text-xs">Engineering</span>
                  <span className="px-2 py-0.5 bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 rounded-full text-xs">Medical</span>
                  <span className="px-2 py-0.5 bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 rounded-full text-xs">Agriculture</span>
                </div>
              </div>
              <div className="mt-auto">
                <div className="flex items-center text-teal-600 dark:text-teal-400 font-semibold text-sm">
                  <span>Browse Notes</span>
                  <svg className="w-4 h-4 ml-1.5 group-hover:translate-x-1.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </div>
                <div data-dynamic-region="true" className="mt-1 text-xs text-teal-500 font-medium">
                  {notesCount === null ? <span className="inline-block w-16 h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" aria-hidden="true" /> : `${notesCount.toLocaleString()} notes available`}
                </div>
              </div>
            </Link>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="max-w-6xl mx-auto px-4 py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-4xl font-bold text-indigo-600 dark:text-indigo-400">All Major</div>
              <div className="text-gray-600 dark:text-gray-400">Question Papers</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-purple-600 dark:text-purple-400">National & State</div>
              <div className="text-gray-600 dark:text-gray-400">Boards & Universities</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-pink-600 dark:text-pink-400">Multiple</div>
              <div className="text-gray-600 dark:text-gray-400">Subjects</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-orange-600 dark:text-orange-400">Free</div>
              <div className="text-gray-600 dark:text-gray-400">Exam Pattern Directory</div>
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div className="bg-gray-50 dark:bg-gray-800 py-16">
          <div className="max-w-6xl mx-auto px-4">
            <h2 className="text-3xl font-bold text-center text-gray-800 dark:text-white mb-12">How to Find Your Papers</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/40 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">1️⃣</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Choose Category</h3>
                <p className="text-gray-600 dark:text-gray-400">Select School, College, or Competitive Exam category above</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">2️⃣</span>
                </div>
                <h3 className="text-xl font-semibold mb-2 dark:text-white">Apply Filters</h3>
                <p className="text-gray-600 dark:text-gray-400">Use filters to narrow down by year, board, subject, etc.</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-pink-100 dark:bg-pink-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">3️⃣</span>
                </div>
                <h3 className="text-xl font-semibold mb-2 dark:text-white">Explore & Practice</h3>
                <p className="text-gray-600 dark:text-gray-400">Review past exam formats and start practicing</p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Entrance Exam Preparation Blueprints ── */}
        <div className="max-w-6xl mx-auto px-4 pt-10 pb-4">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white mb-2">
              National &amp; State Entrance Exam Blueprints
            </h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto text-sm">
              In-depth analysis of official exam patterns, negative marking, high-yield chapters, and cutoff ranks
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              { name: 'JEE Main', slug: 'jee-main', tag: 'Engineering', marks: '300 M' },
              { name: 'NEET UG', slug: 'neet-ug', tag: 'Medical', marks: '720 M' },
              { name: 'GATE', slug: 'gate', tag: 'M.Tech / PSU', marks: '100 M' },
              { name: 'CAT', slug: 'cat', tag: 'Management', marks: '198 M' },
              { name: 'UPSC CSE', slug: 'upsc-cse', tag: 'Civil Services', marks: 'Prelims' },
              { name: 'JEE Advanced', slug: 'jee-advanced', tag: 'IIT Entrance', marks: '360 M' },
              { name: 'CUET UG', slug: 'cuet-ug', tag: 'Central Univ', marks: 'Domain' },
              { name: 'CLAT', slug: 'clat', tag: 'Law NLUs', marks: '120 M' },
              { name: 'BITSAT', slug: 'bitsat', tag: 'BITS Pilani', marks: '390 M' },
              { name: 'WBJEE', slug: 'wbjee', tag: 'State Engg', marks: '200 M' },
            ].map((e) => (
              <Link
                key={e.slug}
                to={`/exams/${e.slug}`}
                className="p-3.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 hover:border-primary-400 dark:hover:border-primary-500 shadow-sm transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] text-gray-400 mb-1">
                    <span>{e.tag}</span>
                    <span className="font-mono font-medium">{e.marks}</span>
                  </div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                    {e.name} Guide
                  </h3>
                </div>
                <span className="mt-2 text-xs font-semibold text-primary-600 dark:text-primary-400 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  <span>View Guide</span>
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* ── Verified Official Question Papers & Answer Keys ── */}
        <div className="max-w-6xl mx-auto px-4 pt-6 pb-4">
          <div className="text-center mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white mb-2">
              Official Question Papers &amp; Final Answer Keys
            </h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto text-sm">
              Sourced directly from statutory examination authority archives (NTA, IIT Roorkee, IIT Madras, UPSC)
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {[
              { name: 'JEE Main 2024', path: '/papers/jee-main-2024', desc: 'Session 1 & 2 NTA final answer keys and shift question IDs' },
              { name: 'JEE Advanced 2024', path: '/papers/jee-advanced-2024', desc: 'Paper 1 & Paper 2 master English PDFs and IIT Madras keys' },
              { name: 'GATE 2025 CS', path: '/papers/gate-cs-2025', desc: 'IIT Roorkee CS-1 & CS-2 master question papers and final keys' },
              { name: 'UPSC Prelims 2025', path: '/papers/upsc-prelims-2025', desc: 'Civil Services Prelims GS Paper I & Paper II (CSAT) archive' },
              { name: 'NEET UG 2025', path: '/papers/neet-ug-2025', desc: 'NTA verified final answer keys across all booklet codes' },
            ].map((p) => (
              <Link
                key={p.path}
                to={p.path}
                className="p-3.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 hover:border-indigo-400 dark:hover:border-indigo-500 shadow-sm transition-all group flex flex-col justify-between"
              >
                <div>
                  <span className="text-[11px] font-mono font-medium text-indigo-600 dark:text-indigo-400">Official Archive</span>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors mt-1">
                    {p.name}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{p.desc}</p>
                </div>
                <span className="mt-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  <span>View Paper Keys</span>
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* ── Exam Calendar + Paper Request Board ── */}
        <div className="max-w-6xl mx-auto px-4 py-16">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-3">More from CareerPilot</h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
              Stay on top of upcoming exams and collaborate on the community paper archive
            </p>
          </div>
          <div className="grid lg:grid-cols-2 gap-8 items-start">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Upcoming Exam Dates</h3>
                <Link to="/exam-calendar" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                  Full 2026 Calendar →
                </Link>
              </div>
              <ExamCalendar defaultCategory="competitive" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Community Request Board</h3>
                <Link to="/paper-requests" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                  View Full Board →
                </Link>
              </div>
              <PaperRequestBoard />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // CATEGORY VIEW - School Board Exams
  if (viewMode === 'school') {
    return (
      <>
      <CategoryView
        title="🎓 School Board Exams"
        subtitle="Previous year papers for Class 10, 11 & 12 from all major boards"
        gradientFrom="from-blue-600"
        gradientTo="to-indigo-600"
        accentColor="blue"
        onBack={goBack}
        papers={papers}
        pagination={pagination}
        searchLoading={searchLoading}
        searchError={searchError}
        onRetry={() => searchPapers()}
        filters={filters}
        setFilters={setFilters}
        onDownload={handleDownload}
        onView={handleView}
        onPractice={handlePractice}
        downloadOpenId={downloadOpenId}
        setDownloadOpenId={setDownloadOpenId}
        getDifficultyColor={getDifficultyColor}
      >
        {/* School-specific Filters */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {/* Class Level */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Class</label>
            <select
              title="Select Class"
              value={filters.classLevel || ''}
              onChange={(e) => handleFilterChange('classLevel', e.target.value)}
              className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Classes</option>
              <option value="10">Class 10</option>
              <option value="11">Class 11</option>
              <option value="12">Class 12</option>
            </select>
          </div>

          {/* Board */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Board</label>
            <select
              title="Select Board"
              value={filters.board || ''}
              onChange={(e) => handleFilterChange('board', e.target.value)}
              className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Boards</option>
              {getSchoolBoards().map((board) => (
                <option key={board.id} value={board.slug}>{board.shortName}</option>
              ))}
            </select>
          </div>

          {/* State - NEW */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">State</label>
            <select
              title="Select State"
              value={filters.state || ''}
              onChange={(e) => handleFilterChange('state', e.target.value)}
              className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All States</option>
              <option value="Andhra Pradesh">Andhra Pradesh</option>
              <option value="Arunachal Pradesh">Arunachal Pradesh</option>
              <option value="Assam">Assam</option>
              <option value="Bihar">Bihar</option>
              <option value="Chhattisgarh">Chhattisgarh</option>
              <option value="Goa">Goa</option>
              <option value="Gujarat">Gujarat</option>
              <option value="Haryana">Haryana</option>
              <option value="Himachal Pradesh">Himachal Pradesh</option>
              <option value="Jharkhand">Jharkhand</option>
              <option value="Karnataka">Karnataka</option>
              <option value="Kerala">Kerala</option>
              <option value="Madhya Pradesh">Madhya Pradesh</option>
              <option value="Maharashtra">Maharashtra</option>
              <option value="Manipur">Manipur</option>
              <option value="Meghalaya">Meghalaya</option>
              <option value="Mizoram">Mizoram</option>
              <option value="Nagaland">Nagaland</option>
              <option value="Odisha">Odisha</option>
              <option value="Punjab">Punjab</option>
              <option value="Rajasthan">Rajasthan</option>
              <option value="Sikkim">Sikkim</option>
              <option value="Tamil Nadu">Tamil Nadu</option>
              <option value="Telangana">Telangana</option>
              <option value="Tripura">Tripura</option>
              <option value="Uttar Pradesh">Uttar Pradesh</option>
              <option value="Uttarakhand">Uttarakhand</option>
              <option value="West Bengal">West Bengal</option>
              <optgroup label="Union Territories">
                <option value="Andaman and Nicobar Islands">Andaman and Nicobar Islands</option>
                <option value="Chandigarh">Chandigarh</option>
                <option value="Dadra and Nagar Haveli and Daman and Diu">Dadra and Nagar Haveli and Daman and Diu</option>
                <option value="Delhi">Delhi</option>
                <option value="Jammu and Kashmir">Jammu and Kashmir</option>
                <option value="Ladakh">Ladakh</option>
                <option value="Lakshadweep">Lakshadweep</option>
                <option value="Puducherry">Puducherry</option>
              </optgroup>
            </select>
          </div>

          {/* Subject */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subject</label>
            <select
              title="Select Subject"
              value={filters.subject || ''}
              onChange={(e) => handleFilterChange('subject', e.target.value)}
              className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Subjects</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.slug}>{subject.name}</option>
              ))}
            </select>
          </div>

          {/* Year */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Year</label>
            <select
              title="Select Year"
              value={filters.year || ''}
              onChange={(e) => handleFilterChange('year', e.target.value ? parseInt(e.target.value) : undefined)}
              className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Years</option>
              {years.map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          {/* Stream */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Stream</label>
            <select
              title="Select Stream"
              value={filters.stream || ''}
              onChange={(e) => handleFilterChange('stream', e.target.value)}
              className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Streams</option>
              <option value="science">Science</option>
              <option value="commerce">Commerce</option>
              <option value="arts">Arts/Humanities</option>
            </select>
          </div>
        </div>

        {/* Additional Filter Row - With Solutions */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Solutions</label>
            <select
              title="Select Solution Availability"
              value={filters.hasSolution ? 'yes' : ''}
              onChange={(e) => handleFilterChange('hasSolution', e.target.value === 'yes' ? true : undefined)}
              className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Papers</option>
              <option value="yes">With Solutions Only</option>
            </select>
          </div>
        </div>

        {/* Quick Filters */}
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="text-sm text-gray-500 dark:text-gray-400 mr-2">Quick:</span>
          <button
            onClick={() => setFilters({ ...filters, classLevel: '10', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.classLevel === '10' ? 'bg-blue-600 text-white' : 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800 dark:bg-blue-900/50'
            }`}
          >
            Class 10
          </button>
          <button
            onClick={() => setFilters({ ...filters, classLevel: '12', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.classLevel === '12' ? 'bg-blue-600 text-white' : 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800 dark:bg-blue-900/50'
            }`}
          >
            Class 12
          </button>
          <button
            onClick={() => setFilters({ ...filters, board: 'cbse', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.board === 'cbse' ? 'bg-blue-600 text-white' : 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800 dark:bg-blue-900/50'
            }`}
          >
            CBSE
          </button>
          <button
            onClick={() => setFilters({ ...filters, board: 'icse', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.board === 'icse' ? 'bg-blue-600 text-white' : 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800 dark:bg-blue-900/50'
            }`}
          >
            ICSE
          </button>
          <button
            onClick={() => setFilters({ ...filters, state: 'Uttar Pradesh', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.state === 'Uttar Pradesh' ? 'bg-blue-600 text-white' : 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800 dark:bg-blue-900/50'
            }`}
          >
            UP Board
          </button>
          <button
            onClick={() => setFilters({ ...filters, state: 'Maharashtra', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.state === 'Maharashtra' ? 'bg-blue-600 text-white' : 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800 dark:bg-blue-900/50'
            }`}
          >
            Maharashtra Board
          </button>
          <button
            onClick={() => setFilters({ ...filters, state: 'Karnataka', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.state === 'Karnataka' ? 'bg-blue-600 text-white' : 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800 dark:bg-blue-900/50'
            }`}
          >
            Karnataka Board
          </button>
          <button
            onClick={() => setFilters({ ...filters, hasSolution: true, page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.hasSolution ? 'bg-green-600 text-white' : 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-800 dark:bg-green-900/50'
            }`}
          >
            ✓ With Solutions
          </button>
        </div>
      </CategoryView>
      {Modals}
      </>
    );
  }

  // CATEGORY VIEW - College & University
  if (viewMode === 'college') {
    return (
      <>
      <CategoryView
        title="🏛️ College & University"
        subtitle="Semester papers from top universities across India"
        gradientFrom="from-purple-600"
        gradientTo="to-pink-600"
        accentColor="purple"
        onBack={goBack}
        papers={papers}
        pagination={pagination}
        searchLoading={searchLoading}
        searchError={searchError}
        onRetry={() => searchPapers()}
        filters={filters}
        setFilters={setFilters}
        onDownload={handleDownload}
        onView={handleView}
        onPractice={handlePractice}
        downloadOpenId={downloadOpenId}
        setDownloadOpenId={setDownloadOpenId}
        getDifficultyColor={getDifficultyColor}
      >
        {/* College-specific Filters */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {/* Course/Program */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Course</label>
            <select
              title="Select Course"
              value={filters.examType || ''}
              onChange={(e) => handleFilterChange('examType', e.target.value)}
              className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="">All Courses</option>
              <option value="btech">B.Tech</option>
              <option value="bca">BCA</option>
              <option value="bsc">B.Sc</option>
              <option value="bcom">B.Com</option>
              <option value="ba">B.A</option>
              <option value="mba">MBA</option>
              <option value="mca">MCA</option>
              <option value="mtech">M.Tech</option>
            </select>
          </div>

          {/* University */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">University</label>
            <select
              title="Select University"
              value={filters.board || ''}
              onChange={(e) => handleFilterChange('board', e.target.value)}
              className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="">All Universities</option>
              {getCollegeBoards().map((board) => (
                <option key={board.id} value={board.slug}>{board.shortName}</option>
              ))}
            </select>
          </div>

          {/* Semester */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Semester</label>
            <select
              title="Select Semester"
              value={filters.semester || ''}
              onChange={(e) => handleFilterChange('semester', e.target.value ? parseInt(e.target.value) : undefined)}
              className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="">All Semesters</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                <option key={sem} value={sem}>Semester {sem}</option>
              ))}
            </select>
          </div>

          {/* Subject */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subject</label>
            <select
              title="Select Subject"
              value={filters.subject || ''}
              onChange={(e) => handleFilterChange('subject', e.target.value)}
              className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="">All Subjects</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.slug}>{subject.name}</option>
              ))}
            </select>
          </div>

          {/* Year */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Year</label>
            <select
              title="Select Year"
              value={filters.year || ''}
              onChange={(e) => handleFilterChange('year', e.target.value ? parseInt(e.target.value) : undefined)}
              className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="">All Years</option>
              {years.map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Additional Filter Row - With Solutions */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Solutions</label>
            <select
              title="Select Solution Availability"
              value={filters.hasSolution ? 'yes' : ''}
              onChange={(e) => handleFilterChange('hasSolution', e.target.value === 'yes' ? true : undefined)}
              className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="">All Papers</option>
              <option value="yes">With Solutions Only</option>
            </select>
          </div>
        </div>

        {/* Quick Filters */}
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="text-sm text-gray-500 dark:text-gray-400 mr-2">Popular:</span>
          <button
            onClick={() => setFilters({ ...filters, examType: 'btech', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.examType === 'btech' ? 'bg-purple-600 text-white' : 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 hover:bg-purple-200 dark:hover:bg-purple-800 dark:bg-purple-900/50'
            }`}
          >
            B.Tech
          </button>
          <button
            onClick={() => setFilters({ ...filters, examType: 'bca', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.examType === 'bca' ? 'bg-purple-600 text-white' : 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 hover:bg-purple-200 dark:hover:bg-purple-800 dark:bg-purple-900/50'
            }`}
          >
            BCA
          </button>
          <button
            onClick={() => setFilters({ ...filters, examType: 'mba', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.examType === 'mba' ? 'bg-purple-600 text-white' : 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 hover:bg-purple-200 dark:hover:bg-purple-800 dark:bg-purple-900/50'
            }`}
          >
            MBA
          </button>
          <button
            onClick={() => setFilters({ ...filters, examType: 'mca', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.examType === 'mca' ? 'bg-purple-600 text-white' : 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 hover:bg-purple-200 dark:hover:bg-purple-800 dark:bg-purple-900/50'
            }`}
          >
            MCA
          </button>
          <button
            onClick={() => setFilters({ ...filters, board: 'aktu', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.board === 'aktu' ? 'bg-purple-600 text-white' : 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 hover:bg-purple-200 dark:hover:bg-purple-800 dark:bg-purple-900/50'
            }`}
          >
            AKTU
          </button>
          <button
            onClick={() => setFilters({ ...filters, hasSolution: true, page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.hasSolution ? 'bg-green-600 text-white' : 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-800 dark:bg-green-900/50'
            }`}
          >
            ✓ With Solutions
          </button>
        </div>
      </CategoryView>
      {Modals}
      </>
    );
  }

  // CATEGORY VIEW - Competitive Exams
  if (viewMode === 'competitive') {
    return (
      <>
      <CategoryView
        title="🏆 Competitive Exams"
        subtitle="Previous year papers for all major entrance and government exams"
        gradientFrom="from-orange-500"
        gradientTo="to-red-600"
        accentColor="orange"
        onBack={goBack}
        papers={papers}
        pagination={pagination}
        searchLoading={searchLoading}
        searchError={searchError}
        onRetry={() => searchPapers()}
        filters={filters}
        setFilters={setFilters}
        onDownload={handleDownload}
        onView={handleView}
        onPractice={handlePractice}
        downloadOpenId={downloadOpenId}
        setDownloadOpenId={setDownloadOpenId}
        getDifficultyColor={getDifficultyColor}
      >
        {/* Competitive-specific Filters */}
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Exam Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Exam</label>
            <select
              title="Select Exam"
              value={filters.examType || ''}
              onChange={(e) => handleFilterChange('examType', e.target.value)}
              className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="">All Exams</option>
              <optgroup label="Engineering">
                <option value="jee-main">JEE Main</option>
                <option value="jee-advanced">JEE Advanced</option>
                <option value="gate">GATE</option>
              </optgroup>
              <optgroup label="Medical">
                <option value="neet-ug">NEET UG</option>
                <option value="neet-pg">NEET PG</option>
              </optgroup>
              <optgroup label="Government Jobs">
                <option value="ssc-cgl">SSC CGL</option>
                <option value="ssc-chsl">SSC CHSL</option>
                <option value="ssc-mts">SSC MTS</option>
                <option value="upsc-prelims">UPSC Prelims</option>
                <option value="upsc-mains">UPSC Mains</option>
              </optgroup>
              <optgroup label="Banking">
                <option value="ibps-po">IBPS PO</option>
                <option value="ibps-clerk">IBPS Clerk</option>
                <option value="sbi-po">SBI PO</option>
                <option value="sbi-clerk">SBI Clerk</option>
              </optgroup>
              <optgroup label="Railways">
                <option value="rrb-ntpc">RRB NTPC</option>
                <option value="rrb-group-d">RRB Group D</option>
                <option value="rrb-je">RRB JE</option>
              </optgroup>
              <optgroup label="Defence">
                <option value="nda">NDA</option>
                <option value="cds">CDS</option>
              </optgroup>
              <optgroup label="Management">
                <option value="cat">CAT</option>
              </optgroup>
              <optgroup label="University Entrance">
                <option value="cuet">CUET</option>
              </optgroup>
            </select>
          </div>

          {/* Year */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Year</label>
            <select
              title="Select Year"
              value={filters.year || ''}
              onChange={(e) => handleFilterChange('year', e.target.value ? parseInt(e.target.value) : undefined)}
              className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="">All Years</option>
              {years.map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          {/* Language */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Language</label>
            <select
              title="Select Language"
              value={filters.language || ''}
              onChange={(e) => handleFilterChange('language', e.target.value)}
              className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="">All Languages</option>
              <option value="English">English</option>
              <option value="Hindi">Hindi</option>
              <option value="Both">Bilingual</option>
            </select>
          </div>

          {/* With Solutions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Solutions</label>
            <select
              title="Select Solution Type"
              value={filters.hasSolution ? 'yes' : ''}
              onChange={(e) => handleFilterChange('hasSolution', e.target.value === 'yes' ? true : undefined)}
              className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="">All Papers</option>
              <option value="yes">With Solutions Only</option>
            </select>
          </div>
        </div>

        {/* Quick Filters */}
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="text-sm text-gray-500 dark:text-gray-400 mr-2">Popular:</span>
          <button
            onClick={() => setFilters({ ...filters, examType: 'jee-main', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.examType === 'jee-main' ? 'bg-orange-600 text-white' : 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 hover:bg-orange-200 dark:hover:bg-orange-800 dark:bg-orange-900/50'
            }`}
          >
            JEE Main
          </button>
          <button
            onClick={() => setFilters({ ...filters, examType: 'neet-ug', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.examType === 'neet-ug' ? 'bg-orange-600 text-white' : 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 hover:bg-orange-200 dark:hover:bg-orange-800 dark:bg-orange-900/50'
            }`}
          >
            NEET UG
          </button>
          <button
            onClick={() => setFilters({ ...filters, examType: 'ssc-cgl', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.examType === 'ssc-cgl' ? 'bg-orange-600 text-white' : 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 hover:bg-orange-200 dark:hover:bg-orange-800 dark:bg-orange-900/50'
            }`}
          >
            SSC CGL
          </button>
          <button
            onClick={() => setFilters({ ...filters, examType: 'upsc-prelims', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.examType === 'upsc-prelims' ? 'bg-orange-600 text-white' : 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 hover:bg-orange-200 dark:hover:bg-orange-800 dark:bg-orange-900/50'
            }`}
          >
            UPSC
          </button>
          <button
            onClick={() => setFilters({ ...filters, examType: 'gate', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.examType === 'gate' ? 'bg-orange-600 text-white' : 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 hover:bg-orange-200 dark:hover:bg-orange-800 dark:bg-orange-900/50'
            }`}
          >
            GATE
          </button>
          <button
            onClick={() => setFilters({ ...filters, examType: 'ibps-po', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.examType === 'ibps-po' ? 'bg-orange-600 text-white' : 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 hover:bg-orange-200 dark:hover:bg-orange-800 dark:bg-orange-900/50'
            }`}
          >
            IBPS PO
          </button>
          <button
            onClick={() => setFilters({ ...filters, language: 'Hindi', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.language === 'Hindi' ? 'bg-orange-600 text-white' : 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 hover:bg-orange-200 dark:hover:bg-orange-800 dark:bg-orange-900/50'
            }`}
          >
            हिंदी Papers
          </button>
          <button
            onClick={() => setFilters({ ...filters, hasSolution: true, page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.hasSolution ? 'bg-green-600 text-white' : 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-800 dark:bg-green-900/50'
            }`}
          >
            ✓ With Solutions
          </button>
        </div>
      </CategoryView>
      {Modals}
      </>
    );
  }

  return null;
};

// Category View Component
interface CategoryViewProps {
  title: string;
  subtitle: string;
  gradientFrom: string;
  gradientTo: string;
  accentColor: 'blue' | 'purple' | 'orange';
  onBack: () => void;
  papers: Paper[];
  pagination: { currentPage: number; totalPages: number; totalItems: number };
  searchLoading: boolean;
  searchError?: string | null;
  onRetry?: () => void;
  filters: SearchParams;
  setFilters: React.Dispatch<React.SetStateAction<SearchParams>>;
  onDownload: (paper: Paper, lang: 'en' | 'hi') => void;
  onView: (paper: Paper) => void;
  onPractice: (paper: Paper) => void;
  downloadOpenId: string | null;
  setDownloadOpenId: (id: string | null) => void;
  getDifficultyColor: (difficulty: string) => string;
  children: React.ReactNode;
}

const CategoryView: React.FC<CategoryViewProps> = ({
  title,
  subtitle,
  gradientFrom,
  gradientTo,
  accentColor,
  onBack,
  papers,
  pagination,
  searchLoading,
  searchError,
  onRetry,
  filters,
  setFilters,
  onDownload,
  onView,
  onPractice,
  downloadOpenId,
  setDownloadOpenId,
  getDifficultyColor,
  children,
}) => {
  const clearFilters = () => {
    const category = filters.category;
    setFilters({ page: 1, limit: 12, category });
  };

  const colorClasses = {
    blue: { ring: 'focus:ring-blue-500', button: 'bg-blue-600 hover:bg-blue-700', spinner: 'border-blue-600' },
    purple: { ring: 'focus:ring-purple-500', button: 'bg-purple-600 hover:bg-purple-700', spinner: 'border-purple-600' },
    orange: { ring: 'focus:ring-orange-500', button: 'bg-orange-600 hover:bg-orange-700', spinner: 'border-orange-600' },
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className={`bg-gradient-to-r ${gradientFrom} ${gradientTo} text-white py-8 px-4`}>
        <div className="max-w-6xl mx-auto">
          <button
            onClick={onBack}
            className="flex items-center text-white/80 hover:text-white mb-4 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Categories
          </button>
          <h1 className="text-3xl font-bold mb-2">{title}</h1>
          <p className="text-white/80">{subtitle}</p>
        </div>
      </div>

      {/* Filters Section */}
      <div className="max-w-6xl mx-auto px-4 -mt-4 relative z-10">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:shadow-gray-900/30 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">🔍 Filter Papers</h3>
            <button
              onClick={clearFilters}
              className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300"
            >
              Clear All
            </button>
          </div>
          {children}
        </div>
      </div>

      {/* Results */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Results Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-gray-600 dark:text-gray-400">
              Found <span className="font-semibold text-gray-800 dark:text-gray-100">{pagination.totalItems}</span> papers
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600 dark:text-gray-400">Sort:</label>
            <select
              title="Sort By"
              value={filters.sortBy || 'year'}
              onChange={(e) => setFilters({ ...filters, sortBy: e.target.value as SearchParams['sortBy'] })}
              className={`px-3 py-1 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm ${colorClasses[accentColor].ring}`}
            >
              <option value="year">Newest First</option>
              <option value="downloads">Most Downloaded</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* Papers Grid */}
        {searchLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className={`animate-spin rounded-full h-12 w-12 border-t dark:border-gray-700-4 border-b dark:border-gray-700-4 ${colorClasses[accentColor].spinner}`}></div>
          </div>
        ) : searchError ? (
          <div className="text-center py-16 px-6 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl shadow-sm space-y-4">
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">Paper Catalog Temporarily Unavailable</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 max-w-md mx-auto">{searchError}</p>
            <div className="flex flex-wrap justify-center gap-3">
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className={`${colorClasses[accentColor].button} text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors`}
                >
                  Try Again
                </button>
              )}
              <Link
                to="/papers/jee-main-2024"
                className="px-5 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 rounded-lg text-sm font-medium"
              >
                Explore Sample Exam Guides
              </Link>
            </div>
          </div>
        ) : papers.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:shadow-gray-900/30">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">No Papers Found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">Try adjusting your filters</p>
            <button
              onClick={clearFilters}
              className={`${colorClasses[accentColor].button} text-white px-6 py-2 rounded-lg transition-colors`}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {papers.map((paper) => (
              <PaperCard
                key={paper.id}
                paper={paper}
                onDownload={onDownload}
                onView={onView}
                onPractice={onPractice}
                downloadOpenId={downloadOpenId}
                setDownloadOpenId={setDownloadOpenId}
                getDifficultyColor={getDifficultyColor}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center space-x-2">
            <button
              onClick={() => setFilters({ ...filters, page: Math.max(1, (filters.page || 1) - 1) })}
              disabled={(filters.page || 1) <= 1}
              className="px-4 py-2 rounded-lg bg-white dark:bg-gray-800 shadow hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            
            {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
              const page = i + 1;
              return (
                <button
                  key={page}
                  onClick={() => setFilters({ ...filters, page })}
                  className={`px-4 py-2 rounded-lg ${
                    filters.page === page
                      ? `${colorClasses[accentColor].button} text-white`
                      : 'bg-white dark:bg-gray-800 shadow hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700'
                  }`}
                >
                  {page}
                </button>
              );
            })}
            
            {pagination.totalPages > 5 && <span className="px-2">...</span>}
            
            <button
              onClick={() => setFilters({ ...filters, page: Math.min(pagination.totalPages, (filters.page || 1) + 1) })}
              disabled={(filters.page || 1) >= pagination.totalPages}
              className="px-4 py-2 rounded-lg bg-white dark:bg-gray-800 shadow hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Paper Card (PapersPage) ─────────────────────────────────────────────────
interface PaperCardProps {
  paper: Paper;
  onDownload: (paper: Paper, lang: 'en' | 'hi') => void;
  onView: (paper: Paper) => void;
  onPractice: (paper: Paper) => void;
  downloadOpenId: string | null;
  setDownloadOpenId: (id: string | null) => void;
  getDifficultyColor: (difficulty: string) => string;
  featured?: boolean;
}

const PaperCard: React.FC<PaperCardProps> = ({
  paper, onDownload, onView, onPractice,
  downloadOpenId, setDownloadOpenId, getDifficultyColor, featured
}) => {
  const hasFile = hasVerifiedPaperPdf(paper);
  const hasHindi = hasVerifiedHindiPdf(paper);
  const officialSrc = getOfficialPaperSource(paper);
  const isDropOpen = downloadOpenId === paper.id;
  return (
    <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:shadow-gray-900/30 overflow-hidden hover:shadow-xl transition-shadow ${featured ? 'ring-2 ring-yellow-400' : ''}`}>
      {featured && (
        <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white text-center text-xs py-1 font-semibold">
          ⭐ FEATURED
        </div>
      )}
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="font-bold text-gray-800 dark:text-gray-100 text-lg leading-tight line-clamp-2">
              {paper.title}
            </h3>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className="text-sm text-indigo-600 dark:text-indigo-400 font-medium bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 rounded">
                {paper.year}
              </span>
              {paper.classLevel && (
                <span className="text-sm text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">
                  Class {paper.classLevel}
                </span>
              )}
              {paper.semester && (
                <span className="text-sm text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">
                  Sem {paper.semester}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Meta Info */}
        <div className="flex flex-wrap gap-2 mb-4">
          {paper.board && (
            <span className="text-xs bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-full">
              {paper.board.shortName}
            </span>
          )}
          {paper.subject && (
            <span className="text-xs bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 px-2 py-1 rounded-full">
              {paper.subject.name}
            </span>
          )}
          {paper.examType && (
            <span className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-2 py-1 rounded-full">
              {paper.examType.name}
            </span>
          )}
        </div>

        {/* Stats Row */}
        <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-4">
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-1 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            {paper.rating?.toFixed(1) || 'N/A'}
          </div>
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            {paper.downloadCount?.toLocaleString() || 0}
          </div>
          {hasVerifiedSolution(paper) && (
            <span className="flex items-center text-green-600 dark:text-green-400">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Solution
            </span>
          )}
        </div>

        {/* Exam / Pattern Summary */}
        {(paper.totalMarks || (paper as any).durationMinutes) && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
            {[
              paper.totalMarks ? `${paper.totalMarks} marks` : null,
              (paper as any).durationMinutes ? `${(paper as any).durationMinutes} min` : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        )}

        {/* Actions */}
        <div className="flex gap-2 relative" onClick={(e) => e.stopPropagation()}>
          {hasFile ? (
            <>
              <button id={`view-${paper.id}`}
                onClick={() => onView(paper)}
                className="flex-1 flex items-center justify-center gap-1 py-2 px-3 rounded-lg border-2 border-indigo-500 text-indigo-600 dark:text-indigo-400 text-xs font-semibold hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-all">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                View
              </button>
              <div className="flex-1 relative">
                <button id={`download-${paper.id}`}
                  onClick={(e) => { e.stopPropagation(); setDownloadOpenId(isDropOpen ? null : paper.id); }}
                  className="w-full flex items-center justify-center gap-1 py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-all">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                  DL {hasHindi && <svg className="w-3 h-3 ml-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>}
                </button>
                {isDropOpen && (
                  <div className="absolute bottom-full mb-2 left-0 right-0 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border dark:border-gray-700 border-gray-100 overflow-hidden z-50">
                    <button onClick={() => { onDownload(paper, 'en'); setDownloadOpenId(null); }}
                      className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-blue-900/30 text-left transition-colors">
                      📄 English PDF
                    </button>
                    {hasHindi && (
                      <button onClick={() => { onDownload(paper, 'hi'); setDownloadOpenId(null); }}
                        className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-orange-50 dark:hover:bg-orange-900/30 text-left border-t dark:border-gray-700 border-gray-100 transition-colors">
                        📄 Hindi PDF
                      </button>
                    )}
                  </div>
                )}
              </div>
            </>
          ) : officialSrc.isInternal ? (
            <Link
              to={officialSrc.url}
              className="flex-[2] flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-indigo-300 dark:border-indigo-700 bg-indigo-50/70 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 text-xs font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-all"
              title={officialSrc.authority}
            >
              Official source
            </Link>
          ) : (
            <a
              href={officialSrc.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-[2] flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-indigo-300 dark:border-indigo-700 bg-indigo-50/70 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 text-xs font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-all"
              title={`Visit ${officialSrc.authority}`}
            >
              Official source ↗
            </a>
          )}
          {/* PRACTICE */}
          {(paper as any).hasDigitalExam ? (
            <button id={`practice-${paper.id}`}
              onClick={() => onPractice(paper)}
              className="flex-1 flex items-center justify-center gap-1 py-2 px-3 rounded-lg bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white text-xs font-semibold transition-all">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              Practice
            </button>
          ) : (
            <button disabled
              className="flex-1 flex items-center justify-center gap-1 py-2 px-3 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 dark:text-gray-400 text-xs font-semibold opacity-60 cursor-not-allowed">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              Practice
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── View Paper Modal (PapersPage) ────────────────────────────────────────────
const ViewPaperModalPP: React.FC<{ paper: Paper | null; onClose: () => void }> = ({ paper, onClose }) => {
  const [lang, setLang] = useState<'en' | 'hi'>('en');
  if (!paper) return null;
  const hasHindi = hasVerifiedHindiPdf(paper);
  const rawUrl = getVerifiedPaperPdfUrl(paper, lang);
  const isReal = Boolean(rawUrl);
  const officialSrc = getOfficialPaperSource(paper);
  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-black/90">
      <div className="flex items-center justify-between px-4 py-3 bg-gray-900 flex-shrink-0">
        <div className="flex-1 min-w-0 mr-3">
          <p className="text-white font-semibold text-sm truncate">{paper.title}</p>
          <p className="text-gray-400 text-xs">{paper.year}</p>
        </div>
        {hasHindi && (
          <div className="flex gap-1 mr-3">
            {(['en', 'hi'] as const).map(l => (
              <button key={l} onClick={() => setLang(l)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  lang === l ? 'bg-indigo-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}>
                {l === 'en' ? '🇬🇧 EN' : '🇮🇳 HI'}
              </button>
            ))}
          </div>
        )}
        <button onClick={onClose}
          className="w-9 h-9 bg-gray-700 hover:bg-red-600 text-white rounded-lg flex items-center justify-center transition-all">
          ✕
        </button>
      </div>
      <div className="flex-1 overflow-hidden">
        {isReal && rawUrl ? (
          <iframe src={rawUrl + '#toolbar=1&navpanes=0'} className="w-full h-full border-0" title={paper.title} />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-white gap-4 p-6 text-center">
            <p className="text-base font-semibold text-gray-100">Official Exam Archive Reference</p>
            <p className="text-xs text-gray-300 max-w-md">
              {[
                paper.examType?.name || paper.board?.name,
                paper.year ? `Year ${paper.year}` : null,
                paper.totalMarks ? `${paper.totalMarks} marks` : null,
                (paper as any).durationMinutes ? `${(paper as any).durationMinutes} min` : null,
              ]
                .filter(Boolean)
                .join(' · ')}{' '}
              — CareerPilot does not host a downloadable file for this record. View official past papers directly from {officialSrc.authority}.
            </p>
            {officialSrc.isInternal ? (
              <Link
                to={officialSrc.url}
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors"
              >
                {officialSrc.label}
              </Link>
            ) : (
              <a
                href={officialSrc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors"
              >
                {officialSrc.label} ({officialSrc.authority}) ↗
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Practice Modal (PapersPage) ──────────────────────────────────────────────
const PracticeModalPP: React.FC<{
  paper: Paper | null;
  onClose: () => void;
  onStart: (lang: 'en' | 'hi') => void;
  starting: boolean;
}> = ({ paper, onClose, onStart, starting }) => {
  const [lang, setLang] = useState<'en' | 'hi'>('en');
  if (!paper) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
      <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl max-w-md w-full p-7" onClick={e => e.stopPropagation()}>
        <div className="text-center mb-5">
          <div className="w-14 h-14 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /></svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">🎯 Start Practice Exam</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1 line-clamp-2">{paper.title}</p>
        </div>
        <div className="grid grid-cols-2 gap-3 mb-5">
          {[
            { icon: '📊', label: 'Marks', value: paper.totalMarks || '—' },
            { icon: '⏱️', label: 'Duration', value: (paper as any).durationMinutes ? `${(paper as any).durationMinutes}m` : '—' },
            { icon: '📈', label: 'Level', value: paper.difficulty || '—' },
            { icon: '📅', label: 'Year', value: paper.year },
          ].map(({ icon, label, value }) => (
            <div key={label} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-center">
              <div className="text-base mb-0.5">{icon}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">{label}</div>
              <div className="font-bold text-gray-800 dark:text-white text-sm">{String(value)}</div>
            </div>
          ))}
        </div>
        <div className="mb-4">
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Language</p>
          <div className="flex gap-2">
            {(['en', 'hi'] as const).map(l => (
              <button key={l} onClick={() => setLang(l)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all ${
                  lang === l ? 'border-violet-600 bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'
                }`}>
                {l === 'en' ? '🇬🇧 English' : '🇮🇳 Hindi'}
              </button>
            ))}
          </div>
        </div>
        <div className="bg-amber-50 dark:bg-amber-900/30 border dark:border-gray-700 border-amber-200 dark:border-amber-800 rounded-xl p-3 mb-5 flex items-start gap-2">
          <span className="text-amber-600 dark:text-amber-400 text-sm flex-shrink-0 mt-0.5">⚠️</span>
          <p className="text-amber-700 dark:text-amber-300 text-xs">Once started, the timer cannot be paused.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-all">Cancel</button>
          <button onClick={() => onStart(lang)} disabled={starting}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-60 transition-all">
            {starting ? '...' : '▶ Start Exam'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PapersPage;
