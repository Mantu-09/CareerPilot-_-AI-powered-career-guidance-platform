import React, { useState, useEffect, useCallback } from 'react';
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

// Category View Type
type ViewMode = 'home' | 'school' | 'college' | 'competitive';

const PapersPage: React.FC = () => {
  const [categories, setCategories] = useState<PaperCategory[]>([]);
  const [boards, setBoards] = useState<Board[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [examTypes, setExamTypes] = useState<ExamType[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [papers, setPapers] = useState<Paper[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [years, setYears] = useState<number[]>([]);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalItems: 0 });
  const [viewMode, setViewMode] = useState<ViewMode>('home');
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});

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
              description: 'Access previous year papers for JEE, NEET, UPSC, SSC, and other competitive exams.'
            }
          : getSEOMetadata('/papers')
  );

  const searchPapers = useCallback(async (customFilters?: SearchParams) => {
    setSearchLoading(true);
    try {
      const searchFilters = customFilters || filters;
      const result = await papersApi.searchPapers(searchFilters);
      setPapers(result.papers);
      setPagination(result.pagination);
    } catch (error) {
      console.error('Search failed:', error);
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
    } catch (error) {
      console.error('Failed to load data:', error);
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

  const handleDownload = async (paper: Paper) => {
    try {
      const { downloadUrl } = await papersApi.downloadPaper(paper.id);
      window.open(downloadUrl, '_blank');
    } catch (error) {
      alert(`Download started for: ${paper.title}`);
    }
  };

  const goBack = () => {
    setViewMode('home');
    setFilters({ page: 1, limit: 12 });
    setPapers([]);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-orange-100 text-orange-800';
      case 'expert': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100';
    }
  };

  // Get filtered data based on category
  const getSchoolBoards = () => boards.filter(b => b.type === 'central' || b.type === 'state');
  const getCollegeBoards = () => boards.filter(b => b.type === 'university');

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-600"></div>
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
              📚 Previous Year Question Papers
            </h1>
            <p className="text-xl text-indigo-100 max-w-3xl mx-auto">
              Choose your category to find previous year papers quickly. 
              Practice with real exam papers and ace your exams!
            </p>
          </div>
        </div>

        {/* Category Cards */}
        <div className="max-w-6xl mx-auto px-4 -mt-12 relative z-10">
          <div className="grid md:grid-cols-3 gap-8">
            
            {/* School Board Exams */}
            <button
              onClick={() => handleCategorySelect('school')}
              className="group bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 p-8 text-left hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border-2 border-transparent hover:border-blue-500"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <span className="text-3xl">🎓</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-3">School Board Exams</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Previous year papers for Class 10, 11 & 12 from CBSE, ICSE, and State Boards
              </p>
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">Class 10</span>
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">Class 11</span>
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">Class 12</span>
              </div>
              <div className="flex items-center text-blue-600 font-semibold">
                <span>Browse Papers</span>
                <svg className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </div>
              {categoryCounts['school'] !== undefined && (
                <div className="mt-3 text-sm text-blue-500 font-medium">
                  {categoryCounts['school'].toLocaleString()} papers available
                </div>
              )}
            </button>

            {/* College & University */}
            <button
              onClick={() => handleCategorySelect('college')}
              className="group bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 p-8 text-left hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border-2 border-transparent hover:border-purple-500"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <span className="text-3xl">🏛️</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-3">College & University</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Semester papers from top universities for B.Tech, BCA, MBA, MCA and more
              </p>
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">B.Tech</span>
                <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">BCA</span>
                <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">MBA</span>
              </div>
              <div className="flex items-center text-purple-600 font-semibold">
                <span>Browse Papers</span>
                <svg className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </div>
              {categoryCounts['college'] !== undefined && (
                <div className="mt-3 text-sm text-purple-500 font-medium">
                  {categoryCounts['college'].toLocaleString()} papers available
                </div>
              )}
            </button>

            {/* Competitive Exams */}
            <button
              onClick={() => handleCategorySelect('competitive')}
              className="group bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 p-8 text-left hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border-2 border-transparent hover:border-orange-500"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <span className="text-3xl">🏆</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-3">Competitive Exams</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Previous year papers for JEE, NEET, UPSC, SSC, Banking and more
              </p>
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm">JEE</span>
                <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm">NEET</span>
                <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm">SSC</span>
              </div>
              <div className="flex items-center text-orange-600 font-semibold">
                <span>Browse Papers</span>
                <svg className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </div>
              {categoryCounts['competitive'] !== undefined && (
                <div className="mt-3 text-sm text-orange-500 font-medium">
                  {categoryCounts['competitive'].toLocaleString()} papers available
                </div>
              )}
            </button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="max-w-6xl mx-auto px-4 py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-4xl font-bold text-indigo-600">149+</div>
              <div className="text-gray-600 dark:text-gray-400">Question Papers</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-purple-600">31</div>
              <div className="text-gray-600 dark:text-gray-400">Boards & Universities</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-pink-600">25+</div>
              <div className="text-gray-600 dark:text-gray-400">Subjects</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-orange-600">1M+</div>
              <div className="text-gray-600 dark:text-gray-400">Downloads</div>
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div className="bg-gray-50 dark:bg-gray-800 py-16">
          <div className="max-w-6xl mx-auto px-4">
            <h2 className="text-3xl font-bold text-center text-gray-800 dark:text-white mb-12">How to Find Your Papers</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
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
                <h3 className="text-xl font-semibold mb-2 dark:text-white">Download & Practice</h3>
                <p className="text-gray-600 dark:text-gray-400">Download papers with solutions and start practicing</p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Exam Calendar + Paper Request Board ── */}
        <div className="max-w-6xl mx-auto px-4 py-16">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-3">More from CareerPilot</h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
              Stay on top of upcoming exams and help shape our paper library
            </p>
          </div>
          <div className="grid lg:grid-cols-2 gap-8 items-start">
            <ExamCalendar defaultCategory="competitive" />
            <PaperRequestBoard />
          </div>
        </div>
      </div>
    );
  }

  // CATEGORY VIEW - School Board Exams
  if (viewMode === 'school') {
    return (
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
        filters={filters}
        setFilters={setFilters}
        onDownload={handleDownload}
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
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
              filters.classLevel === '10' ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
            }`}
          >
            Class 10
          </button>
          <button
            onClick={() => setFilters({ ...filters, classLevel: '12', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.classLevel === '12' ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
            }`}
          >
            Class 12
          </button>
          <button
            onClick={() => setFilters({ ...filters, board: 'cbse', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.board === 'cbse' ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
            }`}
          >
            CBSE
          </button>
          <button
            onClick={() => setFilters({ ...filters, board: 'icse', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.board === 'icse' ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
            }`}
          >
            ICSE
          </button>
          <button
            onClick={() => setFilters({ ...filters, state: 'Uttar Pradesh', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.state === 'Uttar Pradesh' ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
            }`}
          >
            UP Board
          </button>
          <button
            onClick={() => setFilters({ ...filters, state: 'Maharashtra', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.state === 'Maharashtra' ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
            }`}
          >
            Maharashtra Board
          </button>
          <button
            onClick={() => setFilters({ ...filters, state: 'Karnataka', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.state === 'Karnataka' ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
            }`}
          >
            Karnataka Board
          </button>
          <button
            onClick={() => setFilters({ ...filters, hasSolution: true, page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.hasSolution ? 'bg-green-600 text-white' : 'bg-green-100 text-green-700 hover:bg-green-200'
            }`}
          >
            ✓ With Solutions
          </button>
        </div>
      </CategoryView>
    );
  }

  // CATEGORY VIEW - College & University
  if (viewMode === 'college') {
    return (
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
        filters={filters}
        setFilters={setFilters}
        onDownload={handleDownload}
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
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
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
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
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
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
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
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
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
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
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
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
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
              filters.examType === 'btech' ? 'bg-purple-600 text-white' : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
            }`}
          >
            B.Tech
          </button>
          <button
            onClick={() => setFilters({ ...filters, examType: 'bca', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.examType === 'bca' ? 'bg-purple-600 text-white' : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
            }`}
          >
            BCA
          </button>
          <button
            onClick={() => setFilters({ ...filters, examType: 'mba', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.examType === 'mba' ? 'bg-purple-600 text-white' : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
            }`}
          >
            MBA
          </button>
          <button
            onClick={() => setFilters({ ...filters, examType: 'mca', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.examType === 'mca' ? 'bg-purple-600 text-white' : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
            }`}
          >
            MCA
          </button>
          <button
            onClick={() => setFilters({ ...filters, board: 'aktu', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.board === 'aktu' ? 'bg-purple-600 text-white' : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
            }`}
          >
            AKTU
          </button>
          <button
            onClick={() => setFilters({ ...filters, hasSolution: true, page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.hasSolution ? 'bg-green-600 text-white' : 'bg-green-100 text-green-700 hover:bg-green-200'
            }`}
          >
            ✓ With Solutions
          </button>
        </div>
      </CategoryView>
    );
  }

  // CATEGORY VIEW - Competitive Exams
  if (viewMode === 'competitive') {
    return (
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
        filters={filters}
        setFilters={setFilters}
        onDownload={handleDownload}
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
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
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
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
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
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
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
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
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
              filters.examType === 'jee-main' ? 'bg-orange-600 text-white' : 'bg-orange-100 text-orange-700 hover:bg-orange-200'
            }`}
          >
            JEE Main
          </button>
          <button
            onClick={() => setFilters({ ...filters, examType: 'neet-ug', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.examType === 'neet-ug' ? 'bg-orange-600 text-white' : 'bg-orange-100 text-orange-700 hover:bg-orange-200'
            }`}
          >
            NEET UG
          </button>
          <button
            onClick={() => setFilters({ ...filters, examType: 'ssc-cgl', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.examType === 'ssc-cgl' ? 'bg-orange-600 text-white' : 'bg-orange-100 text-orange-700 hover:bg-orange-200'
            }`}
          >
            SSC CGL
          </button>
          <button
            onClick={() => setFilters({ ...filters, examType: 'upsc-prelims', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.examType === 'upsc-prelims' ? 'bg-orange-600 text-white' : 'bg-orange-100 text-orange-700 hover:bg-orange-200'
            }`}
          >
            UPSC
          </button>
          <button
            onClick={() => setFilters({ ...filters, examType: 'gate', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.examType === 'gate' ? 'bg-orange-600 text-white' : 'bg-orange-100 text-orange-700 hover:bg-orange-200'
            }`}
          >
            GATE
          </button>
          <button
            onClick={() => setFilters({ ...filters, examType: 'ibps-po', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.examType === 'ibps-po' ? 'bg-orange-600 text-white' : 'bg-orange-100 text-orange-700 hover:bg-orange-200'
            }`}
          >
            IBPS PO
          </button>
          <button
            onClick={() => setFilters({ ...filters, language: 'Hindi', page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.language === 'Hindi' ? 'bg-orange-600 text-white' : 'bg-orange-100 text-orange-700 hover:bg-orange-200'
            }`}
          >
            हिंदी Papers
          </button>
          <button
            onClick={() => setFilters({ ...filters, hasSolution: true, page: 1 })}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.hasSolution ? 'bg-green-600 text-white' : 'bg-green-100 text-green-700 hover:bg-green-200'
            }`}
          >
            ✓ With Solutions
          </button>
        </div>
      </CategoryView>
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
  filters: SearchParams;
  setFilters: React.Dispatch<React.SetStateAction<SearchParams>>;
  onDownload: (paper: Paper) => void;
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
  filters,
  setFilters,
  onDownload,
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
              className="text-sm text-gray-500 hover:text-gray-700"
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
            <p className="text-gray-600">
              Found <span className="font-semibold text-gray-800 dark:text-gray-100">{pagination.totalItems}</span> papers
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600">Sort:</label>
            <select
              title="Sort By"
              value={filters.sortBy || 'year'}
              onChange={(e) => setFilters({ ...filters, sortBy: e.target.value as SearchParams['sortBy'] })}
              className={`px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg text-sm ${colorClasses[accentColor].ring}`}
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
            <div className={`animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 ${colorClasses[accentColor].spinner}`}></div>
          </div>
        ) : papers.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:shadow-gray-900/30">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">No Papers Found</h3>
            <p className="text-gray-600 mb-6">Try adjusting your filters</p>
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
              className="px-4 py-2 rounded-lg bg-white dark:bg-gray-800 shadow hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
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
                      : 'bg-white dark:bg-gray-800 shadow hover:bg-gray-50'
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
              className="px-4 py-2 rounded-lg bg-white dark:bg-gray-800 shadow hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// Paper Card Component
interface PaperCardProps {
  paper: Paper;
  onDownload: (paper: Paper) => void;
  getDifficultyColor: (difficulty: string) => string;
  featured?: boolean;
}

const PaperCard: React.FC<PaperCardProps> = ({ paper, onDownload, getDifficultyColor, featured }) => {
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
              <span className="text-sm text-indigo-600 font-medium bg-indigo-50 px-2 py-0.5 rounded">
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
            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
              {paper.board.shortName}
            </span>
          )}
          {paper.subject && (
            <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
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
          {paper.hasSolution && (
            <span className="flex items-center text-green-600">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Solution
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={() => onDownload(paper)}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download
          </button>
          {paper.hasSolution && (
            <button
              onClick={() => onDownload(paper)}
              className="bg-green-100 hover:bg-green-200 text-green-700 py-2 px-4 rounded-lg font-medium transition-colors"
            >
              Solution
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PapersPage;
