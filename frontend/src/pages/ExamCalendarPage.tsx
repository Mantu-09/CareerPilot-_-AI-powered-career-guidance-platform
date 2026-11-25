import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Calendar,
  ExternalLink,
  Search,
  BookOpen,
  GraduationCap,
  Briefcase,
  Scale,
  Palette,
  Shield,
  Building,
  Award,
  CheckCircle2,
  FileText,
  AlertCircle
} from 'lucide-react';
import { getSEOMetadata, useSEO } from '../seo';

export type ExamCategory =
  | 'engineering'
  | 'medical'
  | 'management'
  | 'law'
  | 'design'
  | 'defence'
  | 'civil'
  | 'banking';

export interface Exam {
  id: string;
  name: string;
  shortName: string;
  category: ExamCategory;
  conductingBody: string;
  website?: string;
  color: string;
  announcement?: string;
  guideSlug?: string;
}

export const EXAM_DATA: Exam[] = [
  // Engineering
  {
    id: 'jee-main-1',
    name: 'JEE Main (Session 1)',
    shortName: 'JEE Main 1',
    category: 'engineering',
    conductingBody: 'National Testing Agency (NTA)',
    website: 'https://jeemain.nta.nic.in',
    color: 'blue',
    guideSlug: 'jee-main',
  },
  {
    id: 'jee-main-2',
    name: 'JEE Main (Session 2)',
    shortName: 'JEE Main 2',
    category: 'engineering',
    conductingBody: 'National Testing Agency (NTA)',
    website: 'https://jeemain.nta.nic.in',
    color: 'blue',
    guideSlug: 'jee-main',
  },
  {
    id: 'jee-advanced',
    name: 'JEE Advanced',
    shortName: 'JEE Advanced',
    category: 'engineering',
    conductingBody: 'Indian Institutes of Technology (IITs)',
    website: 'https://jeeadv.ac.in',
    color: 'blue',
    guideSlug: 'jee-advanced',
  },
  {
    id: 'bitsat',
    name: 'BITSAT',
    shortName: 'BITSAT',
    category: 'engineering',
    conductingBody: 'Birla Institute of Technology and Science (BITS Pilani)',
    website: 'https://www.bits-pilani.ac.in/admissions/',
    color: 'blue',
    guideSlug: 'bitsat',
  },
  {
    id: 'wbjee',
    name: 'WBJEE (West Bengal Joint Entrance Examination)',
    shortName: 'WBJEE',
    category: 'engineering',
    conductingBody: 'West Bengal Joint Entrance Examinations Board (WBJEEB)',
    website: 'https://wbjeeb.nic.in',
    color: 'blue',
    guideSlug: 'wbjee',
  },
  {
    id: 'viteee',
    name: 'VITEEE',
    shortName: 'VITEEE',
    category: 'engineering',
    conductingBody: 'Vellore Institute of Technology (VIT)',
    website: 'https://viteee.vit.ac.in',
    color: 'blue',
  },
  {
    id: 'gate',
    name: 'GATE',
    shortName: 'GATE',
    category: 'engineering',
    conductingBody: 'IITs & IISc (National Coordination Board)',
    announcement: 'The organising institute and official website are announced for each cycle; check the official GATE announcements',
    color: 'blue',
    guideSlug: 'gate',
  },

  // Medical
  {
    id: 'neet-ug',
    name: 'NEET-UG',
    shortName: 'NEET-UG',
    category: 'medical',
    conductingBody: 'National Testing Agency (NTA)',
    website: 'https://neet.nta.nic.in',
    color: 'green',
    guideSlug: 'neet-ug',
  },
  {
    id: 'aiims-pg',
    name: 'INI-CET (AIIMS PG)',
    shortName: 'INI-CET',
    category: 'medical',
    conductingBody: 'All India Institute of Medical Sciences (AIIMS New Delhi)',
    website: 'https://www.aiimsexams.ac.in',
    color: 'green',
  },

  // Management
  {
    id: 'cat',
    name: 'CAT (Common Admission Test)',
    shortName: 'CAT',
    category: 'management',
    conductingBody: 'Indian Institutes of Management (IIMs)',
    website: 'https://iimcat.ac.in',
    color: 'orange',
    guideSlug: 'cat',
  },
  {
    id: 'xat',
    name: 'XAT (Xavier Aptitude Test)',
    shortName: 'XAT',
    category: 'management',
    conductingBody: 'XLRI Jamshedpur',
    website: 'https://xatonline.in',
    color: 'orange',
  },
  {
    id: 'snap',
    name: 'SNAP',
    shortName: 'SNAP',
    category: 'management',
    conductingBody: 'Symbiosis International University',
    website: 'https://www.snaptest.org',
    color: 'orange',
  },
  {
    id: 'cuet-ug',
    name: 'CUET-UG',
    shortName: 'CUET-UG',
    category: 'management',
    conductingBody: 'National Testing Agency (NTA)',
    website: 'https://cuet.nta.nic.in',
    color: 'orange',
    guideSlug: 'cuet-ug',
  },

  // Law
  {
    id: 'clat',
    name: 'CLAT',
    shortName: 'CLAT',
    category: 'law',
    conductingBody: 'Consortium of National Law Universities',
    website: 'https://consortiumofnlus.ac.in',
    color: 'purple',
    guideSlug: 'clat',
  },
  {
    id: 'ailet',
    name: 'AILET',
    shortName: 'AILET',
    category: 'law',
    conductingBody: 'National Law University, Delhi (NLU Delhi)',
    website: 'https://nludelhi.ac.in',
    color: 'purple',
  },

  // Design
  {
    id: 'nift',
    name: 'NIFT Entrance Examination',
    shortName: 'NIFT',
    category: 'design',
    conductingBody: 'National Institute of Fashion Technology (NIFT)',
    website: 'https://www.nift.ac.in',
    color: 'pink',
  },
  {
    id: 'nid-dat',
    name: 'NID DAT (Prelims & Mains)',
    shortName: 'NID DAT',
    category: 'design',
    conductingBody: 'National Institute of Design (NID)',
    website: 'https://www.nid.edu/home.html',
    color: 'pink',
  },
  {
    id: 'uceed',
    name: 'UCEED',
    shortName: 'UCEED',
    category: 'design',
    conductingBody: 'Indian Institute of Technology Bombay (IIT Bombay)',
    website: 'https://www.uceed.iitb.ac.in',
    color: 'pink',
  },

  // Defence
  {
    id: 'nda',
    name: 'NDA & NA Examination',
    shortName: 'NDA',
    category: 'defence',
    conductingBody: 'Union Public Service Commission (UPSC)',
    website: 'https://www.upsc.gov.in',
    color: 'red',
  },
  {
    id: 'cds',
    name: 'CDS Examination',
    shortName: 'CDS',
    category: 'defence',
    conductingBody: 'Union Public Service Commission (UPSC)',
    website: 'https://www.upsc.gov.in',
    color: 'red',
  },

  // Civil Services
  {
    id: 'upsc-cse',
    name: 'Civil Services Examination (CSE)',
    shortName: 'UPSC CSE',
    category: 'civil',
    conductingBody: 'Union Public Service Commission (UPSC)',
    website: 'https://www.upsc.gov.in',
    color: 'yellow',
    guideSlug: 'upsc-cse',
  },

  // Banking & SSC
  {
    id: 'ibps-po',
    name: 'IBPS PO (Probationary Officers)',
    shortName: 'IBPS PO',
    category: 'banking',
    conductingBody: 'Institute of Banking Personnel Selection (IBPS)',
    website: 'https://www.ibps.in',
    color: 'teal',
  },
  {
    id: 'sbi-po',
    name: 'SBI PO (Probationary Officers)',
    shortName: 'SBI PO',
    category: 'banking',
    conductingBody: 'State Bank of India (SBI)',
    website: 'https://sbi.bank.in/web/careers',
    color: 'teal',
  },
  {
    id: 'ssc-cgl',
    name: 'SSC CGL (Combined Graduate Level)',
    shortName: 'SSC CGL',
    category: 'banking',
    conductingBody: 'Staff Selection Commission (SSC)',
    website: 'https://ssc.gov.in',
    color: 'teal',
  },
];

const CATEGORIES: { id: ExamCategory | 'all'; label: string; icon: React.ReactNode; color: string }[] = [
  { id: 'all', label: 'All Exams (23)', icon: <BookOpen className="w-3.5 h-3.5" />, color: 'gray' },
  { id: 'engineering', label: 'Engineering (6)', icon: <GraduationCap className="w-3.5 h-3.5" />, color: 'blue' },
  { id: 'medical', label: 'Medical (2)', icon: <Award className="w-3.5 h-3.5" />, color: 'green' },
  { id: 'management', label: 'Management & UG (4)', icon: <Briefcase className="w-3.5 h-3.5" />, color: 'orange' },
  { id: 'law', label: 'Law (2)', icon: <Scale className="w-3.5 h-3.5" />, color: 'purple' },
  { id: 'design', label: 'Design (3)', icon: <Palette className="w-3.5 h-3.5" />, color: 'pink' },
  { id: 'defence', label: 'Defence (2)', icon: <Shield className="w-3.5 h-3.5" />, color: 'red' },
  { id: 'civil', label: 'Civil Services (1)', icon: <Building className="w-3.5 h-3.5" />, color: 'yellow' },
  { id: 'banking', label: 'Banking & SSC (3)', icon: <Award className="w-3.5 h-3.5" />, color: 'teal' },
];

const COLOR_MAP: Record<string, { bg: string; text: string; light: string; border: string }> = {
  blue: { bg: 'bg-blue-600', text: 'text-blue-700 dark:text-blue-300', light: 'bg-blue-50 dark:bg-blue-900/30', border: 'border-blue-200 dark:border-blue-800' },
  green: { bg: 'bg-green-600', text: 'text-green-700 dark:text-green-300', light: 'bg-green-50 dark:bg-green-900/30', border: 'border-green-200 dark:border-green-800' },
  orange: { bg: 'bg-orange-600', text: 'text-orange-700 dark:text-orange-300', light: 'bg-orange-50 dark:bg-orange-900/30', border: 'border-orange-200 dark:border-orange-800' },
  purple: { bg: 'bg-purple-600', text: 'text-purple-700 dark:text-purple-300', light: 'bg-purple-50 dark:bg-purple-900/30', border: 'border-purple-200 dark:border-purple-800' },
  pink: { bg: 'bg-pink-600', text: 'text-pink-700 dark:text-pink-300', light: 'bg-pink-50 dark:bg-pink-900/30', border: 'border-pink-200 dark:border-pink-800' },
  red: { bg: 'bg-red-600', text: 'text-red-700 dark:text-red-300', light: 'bg-red-50 dark:bg-red-900/30', border: 'border-red-200 dark:border-red-800' },
  yellow: { bg: 'bg-amber-600', text: 'text-amber-700 dark:text-amber-300', light: 'bg-amber-50 dark:bg-amber-900/30', border: 'border-amber-200 dark:border-amber-800' },
  teal: { bg: 'bg-teal-600', text: 'text-teal-700 dark:text-teal-300', light: 'bg-teal-50 dark:bg-teal-900/30', border: 'border-teal-200 dark:border-teal-800' },
  gray: { bg: 'bg-gray-600', text: 'text-gray-700 dark:text-gray-300', light: 'bg-gray-100 dark:bg-gray-800', border: 'border-gray-200 dark:border-gray-700' },
};

const ExamCalendarPage: React.FC = () => {
  const seo = getSEOMetadata('/exam-calendar');
  useSEO(seo);

  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get('category');

  const [selectedCategory, setSelectedCategory] = useState<ExamCategory | 'all'>(() => {
    if (categoryParam && CATEGORIES.some(c => c.id === categoryParam)) {
      return categoryParam as ExamCategory;
    }
    return 'all';
  });

  const [searchQuery, setSearchQuery] = useState('');

  // Sync category param from URL
  useEffect(() => {
    if (categoryParam && CATEGORIES.some(c => c.id === categoryParam)) {
      setSelectedCategory(categoryParam as ExamCategory);
    } else if (!categoryParam) {
      setSelectedCategory('all');
    }
  }, [categoryParam]);

  const handleSelectCategory = (catId: ExamCategory | 'all') => {
    setSelectedCategory(catId);
    const newParams = new URLSearchParams(searchParams);
    if (catId === 'all') {
      newParams.delete('category');
    } else {
      newParams.set('category', catId);
    }
    setSearchParams(newParams);
  };

  const filteredExams = useMemo(() => {
    return EXAM_DATA.filter((exam) => {
      const matchesCategory = selectedCategory === 'all' || exam.category === selectedCategory;
      const matchesSearch =
        exam.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exam.shortName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exam.conductingBody.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-xs font-semibold mb-3">
            <Calendar className="w-3.5 h-3.5" />
            Official Exam Portals
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Indian Entrance Exams Directory
          </h1>
          <p className="mt-3 text-base text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Direct access to official conducting authorities, information bulletins, and registration portals for 23 major competitive examinations.
          </p>
        </div>

        {/* Schedule Tracking Guide */}
        <section className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft border border-gray-100 dark:border-gray-700 p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            How to Track Official Exam Dates &amp; Schedules
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
            National entrance and recruitment examinations in India follow a multi-stage schedule announced directly by statutory conducting authorities. Aspirants should monitor the official website links listed below across three critical stages:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold text-sm mb-1">
                <AlertCircle className="w-4 h-4" />
                1. Official Notification
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                Conducting bodies publish an Information Bulletin outlining eligibility conditions, examination format, reservation guidelines, and application windows. Always download the bulletin directly from the official portal.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold text-sm mb-1">
                <CheckCircle2 className="w-4 h-4" />
                2. Registration &amp; Correction
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                Submit applications within the specified deadline on the official conducting portal. Monitor the brief application correction window to verify personal particulars, uploaded signatures, and category certificates.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold text-sm mb-1">
                <Calendar className="w-4 h-4" />
                3. Hall Ticket &amp; Shifts
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                Download the official admit card upon release to verify your reporting time, shift schedule, exam centre address, and mandatory identification requirements for entry.
              </p>
            </div>
          </div>
        </section>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft border border-gray-100 dark:border-gray-700 p-5 mb-8">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                id="exam-search"
                type="text"
                placeholder="Search exams by name or conducting authority... (JEE, NEET, CAT, UPSC, GATE)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-base focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent placeholder-gray-400"
              />
            </div>
          </div>

          {/* Category pills */}
          <div className="flex gap-2 mt-4 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}>
            {CATEGORIES.map((cat) => {
              const colors = COLOR_MAP[cat.color] || COLOR_MAP.gray;
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => handleSelectCategory(cat.id as ExamCategory | 'all')}
                  className={`flex-shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium touch-manipulation transition-all ${
                    isActive
                      ? `${colors.bg} text-white shadow-md`
                      : `${colors.light} ${colors.text} border ${colors.border} hover:shadow-sm`
                  }`}
                >
                  {cat.icon}
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results count */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Showing <strong>{filteredExams.length}</strong> examination{filteredExams.length !== 1 ? 's' : ''}
            {selectedCategory !== 'all' && ` in ${CATEGORIES.find(c => c.id === selectedCategory)?.label}`}
          </p>
        </div>

        {/* Cards View */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredExams.map((exam) => {
            const colors = COLOR_MAP[exam.color] || COLOR_MAP.gray;

            return (
              <div
                key={exam.id}
                className={`bg-white dark:bg-gray-800 rounded-2xl shadow-soft border ${colors.border} overflow-hidden flex flex-col justify-between`}
              >
                {/* Color bar */}
                <div className={`h-1.5 ${colors.bg}`} />

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${colors.light} ${colors.text} capitalize`}>
                          {exam.category}
                        </span>
                        <h3 className="text-base font-bold text-gray-900 dark:text-white mt-2">
                          {exam.name}
                        </h3>
                      </div>
                    </div>

                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-4 font-medium">
                      Conducting Body: <span className="text-gray-700 dark:text-gray-300 font-semibold">{exam.conductingBody}</span>
                    </div>
                  </div>

                  {/* Schedule Box & Links */}
                  <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
                    <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-100 dark:border-gray-800 mb-3 text-center">
                      <p className="text-xs text-gray-600 dark:text-gray-300 font-medium">
                        {exam.announcement || 'Check the official website for the current schedule'}
                      </p>
                    </div>

                    {exam.guideSlug && (
                      <Link
                        to={`/exams/${exam.guideSlug}`}
                        className={`inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white ${colors.bg} hover:opacity-90 transition-opacity mb-2 shadow-sm`}
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>View In-Depth Exam Guide</span>
                      </Link>
                    )}

                    {exam.website && (
                      <a
                        href={exam.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl text-xs font-medium transition-colors ${
                          exam.guideSlug
                            ? 'text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-750 hover:bg-gray-200 dark:hover:bg-gray-700'
                            : `text-white ${colors.bg} hover:opacity-90`
                        }`}
                      >
                        <span>Visit Official Portal</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {filteredExams.length === 0 && (
            <div className="col-span-3 text-center py-20">
              <Calendar className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-400 mb-2">No exams found</h3>
              <p className="text-sm text-gray-400 dark:text-gray-500">
                Try adjusting your search query or selecting a different category
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExamCalendarPage;
