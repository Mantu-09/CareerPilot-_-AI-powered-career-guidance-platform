import React, { useState, useMemo } from 'react';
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
  Info,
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
  website: string;
  color: string;
  description: string;
  keyFacts: string[];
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
    description: 'Joint Entrance Examination Main (Session 1) — gateway to NITs, IIITs, CFTIs, and qualifying examination for JEE Advanced.',
    keyFacts: [
      'Conducted as a Computer Based Test (CBT)',
      'Paper 1 covers B.E./B.Tech; Paper 2 covers B.Arch and B.Planning',
      'Best of two sessions score is used for final merit ranking',
      'Official syllabus and schedule are issued directly on the NTA portal',
    ],
  },
  {
    id: 'jee-main-2',
    name: 'JEE Main (Session 2)',
    shortName: 'JEE Main 2',
    category: 'engineering',
    conductingBody: 'National Testing Agency (NTA)',
    website: 'https://jeemain.nta.nic.in',
    color: 'blue',
    description: 'Joint Entrance Examination Main (Session 2) — second annual opportunity for engineering aspirants across India.',
    keyFacts: [
      'Top qualifying candidates become eligible to register for JEE Advanced',
      'Provides candidates an opportunity to improve their percentile score',
      'Conducted across examination centres nationwide and abroad',
    ],
  },
  {
    id: 'jee-advanced',
    name: 'JEE Advanced',
    shortName: 'JEE Advanced',
    category: 'engineering',
    conductingBody: 'Indian Institutes of Technology (IITs)',
    website: 'https://jeeadv.ac.in',
    color: 'blue',
    description: 'Exclusive entrance examination for admission to undergraduate programmes at Indian Institutes of Technology (IITs).',
    keyFacts: [
      'Organised rotationally by one of the zonal IITs under JAB oversight',
      'Consists of two mandatory papers: Paper 1 and Paper 2 on the same day',
      'Requires qualifying the JEE Main cutoff for registration',
    ],
  },
  {
    id: 'bitsat',
    name: 'BITSAT',
    shortName: 'BITSAT',
    category: 'engineering',
    conductingBody: 'Birla Institute of Technology and Science (BITS Pilani)',
    website: 'https://www.bitsadmission.com',
    color: 'blue',
    description: 'University-level online entrance examination for integrated first-degree programmes at BITS Pilani, Goa, and Hyderabad campuses.',
    keyFacts: [
      'Computer-based test covering Physics, Chemistry, Mathematics/Biology, English, and Logical Reasoning',
      'Scores are generated immediately upon exam submission',
      'Conducted in two sessions annually',
    ],
  },
  {
    id: 'viteee',
    name: 'VITEEE',
    shortName: 'VITEEE',
    category: 'engineering',
    conductingBody: 'Vellore Institute of Technology (VIT)',
    website: 'https://viteee.vit.ac.in',
    color: 'blue',
    description: 'Institutional computer-based test for B.Tech admissions across VIT campuses in Vellore, Chennai, AP, and Bhopal.',
    keyFacts: [
      'Includes sections in Mathematics/Biology, Physics, Chemistry, English, and Aptitude',
      'Equating methodology is applied to balance difficulty across shifts',
      'Counselling is conducted online based on VITEEE rank',
    ],
  },
  {
    id: 'gate',
    name: 'GATE',
    shortName: 'GATE',
    category: 'engineering',
    conductingBody: 'IITs & IISc (National Coordination Board)',
    website: 'https://gate.iitr.ac.in',
    color: 'blue',
    description: 'Graduate Aptitude Test in Engineering — qualifying examination for postgraduate engineering admissions and PSU recruitments.',
    keyFacts: [
      'Tests comprehensive understanding of undergraduate engineering subjects',
      'Score is utilized by Indian public sector undertakings (PSUs) for recruitment',
      'Conducted in multiple technical disciplines with standard normalization',
    ],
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
    description: 'Single national entrance examination for admission to MBBS, BDS, BAMS, BHMS, and other medical programmes in India.',
    keyFacts: [
      'Mandatory for all government, private, and deemed medical colleges in India',
      'Single paper covering Physics, Chemistry, Botany, and Zoology',
      'Administered in pen-and-paper mode across multiple languages',
    ],
  },
  {
    id: 'aiims-pg',
    name: 'INI-CET (AIIMS PG)',
    shortName: 'INI-CET',
    category: 'medical',
    conductingBody: 'All India Institute of Medical Sciences (AIIMS New Delhi)',
    website: 'https://www.aiimsexams.ac.in',
    color: 'green',
    description: 'Institute of National Importance Combined Entrance Test for postgraduate medical admissions (MD, MS, M.Ch, DM, MDS).',
    keyFacts: [
      'Covers AIIMS institutes, JIPMER Puducherry, PGIMER Chandigarh, and NIMHANS',
      'Conducted biannually across two admission sessions per academic year',
      'Computer-based test evaluating clinical and pre-clinical medical competencies',
    ],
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
    description: 'Premier national computer-based management entrance test for admissions to IIMs and leading Indian business schools.',
    keyFacts: [
      'Rotated annually among coordinating IIM institutes',
      'Three sections: VARC, DILR, and Quantitative Aptitude with strict sectional timers',
      'Percentile scores are used by hundreds of non-IIM management institutes',
    ],
  },
  {
    id: 'xat',
    name: 'XAT (Xavier Aptitude Test)',
    shortName: 'XAT',
    category: 'management',
    conductingBody: 'XLRI Jamshedpur',
    website: 'https://xatonline.in',
    color: 'orange',
    description: 'National-level management aptitude test conducted by XLRI for admission to management programmes across associate institutes.',
    keyFacts: [
      'Unique Decision Making section along with Verbal Ability, Quantitative Ability, and General Knowledge',
      'Accepted by over 160 management institutes across India',
      'Computer-based test administered nationwide',
    ],
  },
  {
    id: 'snap',
    name: 'SNAP',
    shortName: 'SNAP',
    category: 'management',
    conductingBody: 'Symbiosis International University',
    website: 'https://www.snaptest.org',
    color: 'orange',
    description: 'Symbiosis National Aptitude Test for admission to postgraduate MBA and MSc programmes at Symbiosis institutes.',
    keyFacts: [
      '60-minute objective test testing General English, Quantitative Data Interpretation, and Analytical Reasoning',
      'Candidates can take up to three attempts with best score considered',
      'Single window registration across all affiliated Symbiosis institutes',
    ],
  },
  {
    id: 'cuet-ug',
    name: 'CUET-UG',
    shortName: 'CUET-UG',
    category: 'management',
    conductingBody: 'National Testing Agency (NTA)',
    website: 'https://cuet.nta.nic.in',
    color: 'orange',
    description: 'Common University Entrance Test for undergraduate admissions across central, state, deemed, and private universities.',
    keyFacts: [
      'Provides a common platform and equal opportunities to candidates across school education boards',
      'Computer-based test offering language tests, domain-specific subjects, and a general test',
      'Replaces disparate cut-off mechanisms across central universities',
    ],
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
    description: 'Common Law Admission Test for five-year integrated LLB and one-year LLM programmes across National Law Universities.',
    keyFacts: [
      'Tests English, Current Affairs, Legal Reasoning, Logical Reasoning, and Quantitative Techniques',
      'Administered in offline pen-and-paper format',
      'Centralized counselling for all participating National Law Universities',
    ],
  },
  {
    id: 'ailet',
    name: 'AILET',
    shortName: 'AILET',
    category: 'law',
    conductingBody: 'National Law University, Delhi (NLU Delhi)',
    website: 'https://nludelhi.ac.in',
    color: 'purple',
    description: 'All India Law Entrance Test conducted exclusively for admission to BA LLB (Hons), LLM, and PhD programmes at NLU Delhi.',
    keyFacts: [
      'Independent examination not participating in the CLAT consortium',
      'Sections include English Language, Current Affairs, and Logical Reasoning',
      'Administered in offline pen-and-paper format',
    ],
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
    description: 'National examination for undergraduate and postgraduate fashion design, technology, and management programmes.',
    keyFacts: [
      'Two-stage evaluation: Creative Ability Test (CAT) and General Ability Test (GAT)',
      'Shortlisted candidates appear for a Situation Test / Studio Test',
      'Conducted across NIFT campuses located across India',
    ],
  },
  {
    id: 'nid-dat',
    name: 'NID DAT (Prelims & Mains)',
    shortName: 'NID DAT',
    category: 'design',
    conductingBody: 'National Institute of Design (NID)',
    website: 'https://admissions.nid.edu',
    color: 'pink',
    description: 'Design Aptitude Test for admission to Bachelor of Design (B.Des) and Master of Design (M.Des) programmes at NID campuses.',
    keyFacts: [
      'Stage 1: DAT Prelims testing observation, visual analysis, and creative thinking',
      'Stage 2: DAT Mains consisting of studio tests and personal interviews',
      'Administered across NID Ahmedabad, Bengaluru, Gandhinagar, and regional campuses',
    ],
  },
  {
    id: 'uceed',
    name: 'UCEED',
    shortName: 'UCEED',
    category: 'design',
    conductingBody: 'Indian Institute of Technology Bombay (IIT Bombay)',
    website: 'https://www.uceed.iitb.ac.in',
    color: 'pink',
    description: 'Undergraduate Common Entrance Examination for Design for admission to B.Des programmes at IIT Bombay, IIT Delhi, IIT Guwahati, IIT Hyderabad, and IIITDM Jabalpur.',
    keyFacts: [
      'Part-A is a computer-based test covering visualization, design aptitude, and analytical ability',
      'Part-B tests sketching and drawing ability',
      'Score is also recognized by several prestigious design partner institutes',
    ],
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
    description: 'National Defence Academy and Naval Academy examination for entry into Army, Navy, and Air Force wings.',
    keyFacts: [
      'Conducted twice annually (NDA-I and NDA-II) in pen-and-paper format',
      'Consists of Mathematics and General Ability Test (GAT)',
      'Qualifying written candidates appear for Services Selection Board (SSB) interviews',
    ],
  },
  {
    id: 'cds',
    name: 'CDS Examination',
    shortName: 'CDS',
    category: 'defence',
    conductingBody: 'Union Public Service Commission (UPSC)',
    website: 'https://www.upsc.gov.in',
    color: 'red',
    description: 'Combined Defence Services examination for graduates seeking officer entry into IMA, INA, AFA, and OTA.',
    keyFacts: [
      'Conducted twice annually (CDS-I and CDS-II)',
      'Tests English, General Knowledge, and Elementary Mathematics (IMA/INA/AFA)',
      'Written qualifiers advance to the comprehensive SSB interview process',
    ],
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
    description: 'Premier national civil service examination for recruitment to IAS, IPS, IFS, IRS, and central administrative cadres.',
    keyFacts: [
      'Stage 1: Preliminary Examination (General Studies Paper I and CSAT Paper II)',
      'Stage 2: Main Examination (9 descriptive written papers)',
      'Stage 3: Personality Test (Interview) conducted at UPSC Dholpur House',
    ],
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
    description: 'Common recruitment examination for Probationary Officer / Management Trainee vacancies across participating public sector banks.',
    keyFacts: [
      'Three phases: Preliminary Examination, Main Examination, and Common Interview',
      'Conducted as an online computer-based examination',
      'Merit allocation covers major Indian nationalized public sector banks',
    ],
  },
  {
    id: 'sbi-po',
    name: 'SBI PO (Probationary Officers)',
    shortName: 'SBI PO',
    category: 'banking',
    conductingBody: 'State Bank of India (SBI)',
    website: 'https://bank.sbi/careers',
    color: 'teal',
    description: 'Recruitment examination for probationary officers across the nationwide branch network of State Bank of India.',
    keyFacts: [
      'Includes Preliminary Examination, Main Examination, Psychometric Test, Group Exercises, and Interview',
      'Online computer-based examination format',
      'Official career portal publishes circulars and call letters directly',
    ],
  },
  {
    id: 'ssc-cgl',
    name: 'SSC CGL (Combined Graduate Level)',
    shortName: 'SSC CGL',
    category: 'banking',
    conductingBody: 'Staff Selection Commission (SSC)',
    website: 'https://ssc.gov.in',
    color: 'teal',
    description: 'Staff Selection Commission Combined Graduate Level examination for Group B and Group C officer posts in ministries and departments.',
    keyFacts: [
      'Two computer-based tiers: Tier 1 (qualifying) and Tier 2 (merit calculation)',
      'Recruits for Assistant Section Officers, Inspectors, Auditors, and Tax Assistants',
      'Administered through the unified SSC government portal',
    ],
  },
];

const CATEGORIES: { id: ExamCategory | 'all'; label: string; icon: React.ReactNode; color: string }[] = [
  { id: 'all', label: 'All Exams', icon: <Award className="w-4 h-4" />, color: 'gray' },
  { id: 'engineering', label: 'Engineering', icon: <Building className="w-4 h-4" />, color: 'blue' },
  { id: 'medical', label: 'Medical', icon: <BookOpen className="w-4 h-4" />, color: 'green' },
  { id: 'management', label: 'Management', icon: <Briefcase className="w-4 h-4" />, color: 'orange' },
  { id: 'law', label: 'Law', icon: <Scale className="w-4 h-4" />, color: 'purple' },
  { id: 'design', label: 'Design', icon: <Palette className="w-4 h-4" />, color: 'pink' },
  { id: 'defence', label: 'Defence', icon: <Shield className="w-4 h-4" />, color: 'red' },
  { id: 'civil', label: 'Civil Services', icon: <GraduationCap className="w-4 h-4" />, color: 'yellow' },
  { id: 'banking', label: 'Banking & SSC', icon: <Building className="w-4 h-4" />, color: 'teal' },
];

const COLOR_MAP: Record<string, { bg: string; border: string; text: string; light: string }> = {
  blue: { bg: 'bg-blue-500', border: 'border-blue-200 dark:border-blue-800', text: 'text-blue-700 dark:text-blue-300', light: 'bg-blue-50 dark:bg-blue-900/20' },
  green: { bg: 'bg-green-500', border: 'border-green-200 dark:border-green-800', text: 'text-green-700 dark:text-green-300', light: 'bg-green-50 dark:bg-green-900/20' },
  orange: { bg: 'bg-orange-500', border: 'border-orange-200 dark:border-orange-800', text: 'text-orange-700 dark:text-orange-300', light: 'bg-orange-50 dark:bg-orange-900/20' },
  purple: { bg: 'bg-purple-500', border: 'border-purple-200 dark:border-purple-800', text: 'text-purple-700 dark:text-purple-300', light: 'bg-purple-50 dark:bg-purple-900/20' },
  pink: { bg: 'bg-pink-500', border: 'border-pink-200 dark:border-pink-800', text: 'text-pink-700 dark:text-pink-300', light: 'bg-pink-50 dark:bg-pink-900/20' },
  red: { bg: 'bg-red-500', border: 'border-red-200 dark:border-red-800', text: 'text-red-700 dark:text-red-300', light: 'bg-red-50 dark:bg-red-900/20' },
  yellow: { bg: 'bg-yellow-500', border: 'border-yellow-200 dark:border-yellow-800', text: 'text-yellow-700 dark:text-yellow-300', light: 'bg-yellow-50 dark:bg-yellow-900/20' },
  teal: { bg: 'bg-teal-500', border: 'border-teal-200 dark:border-teal-800', text: 'text-teal-700 dark:text-teal-300', light: 'bg-teal-50 dark:bg-teal-900/20' },
  gray: { bg: 'bg-gray-500', border: 'border-gray-200 dark:border-gray-700', text: 'text-gray-700 dark:text-gray-300', light: 'bg-gray-50 dark:bg-gray-800' },
};

const ExamCalendarPage: React.FC = () => {
  useSEO(getSEOMetadata('/exam-calendar'));

  const [selectedCategory, setSelectedCategory] = useState<ExamCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredExams = useMemo(() => {
    return EXAM_DATA.filter((exam) => {
      const matchCategory = selectedCategory === 'all' || exam.category === selectedCategory;
      const matchSearch =
        !searchQuery ||
        exam.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exam.shortName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exam.conductingBody.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exam.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-primary-700 via-blue-700 to-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                <Calendar className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Entrance Exam Calendar</h1>
                <p className="text-blue-200 text-sm">
                  Official directory of major Indian national entrance examinations and conducting authorities
                </p>
              </div>
            </div>

            {/* Official Confirmation Notice */}
            <div className="mt-4 p-4 bg-white/10 backdrop-blur rounded-xl border border-white/20 text-xs sm:text-sm text-blue-100 flex items-start gap-3 max-w-3xl">
              <Info className="w-5 h-5 text-yellow-300 flex-shrink-0 mt-0.5" />
              <p>
                <strong>Important Notice:</strong> Examination dates are determined independently by conducting bodies and are subject to official notification. Check the official website for the current schedule before registering or making travel arrangements. Official links to conducting bodies are listed on each exam card below.
              </p>
            </div>

            {/* Platform Directory Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
              {[
                { label: 'Exams Listed', value: EXAM_DATA.length.toString(), icon: <Award className="w-5 h-5" /> },
                { label: 'Categories', value: '8', icon: <Briefcase className="w-5 h-5" /> },
                { label: 'Official Portals', value: '23', icon: <Building className="w-5 h-5" /> },
                { label: 'Authority Verified', value: '100%', icon: <CheckCircle2 className="w-5 h-5" /> },
              ].map((stat, i) => (
                <div key={i} className="bg-white/10 backdrop-blur rounded-xl p-4">
                  <div className="flex items-center gap-2 text-blue-200 mb-1">
                    {stat.icon}
                    <span className="text-xs">{stat.label}</span>
                  </div>
                  <p className="text-xl font-bold truncate">{stat.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Guide Section: How to Track Official Dates */}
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
                  onClick={() => setSelectedCategory(cat.id as ExamCategory | 'all')}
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

                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-medium">
                      Conducting Body: <span className="text-gray-700 dark:text-gray-300 font-semibold">{exam.conductingBody}</span>
                    </div>

                    <p className="text-xs text-gray-600 dark:text-gray-300 mb-4 leading-relaxed">
                      {exam.description}
                    </p>

                    {/* Key Facts */}
                    <ul className="text-xs text-gray-500 dark:text-gray-400 space-y-1 mb-4">
                      {exam.keyFacts.map((fact, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-primary-500 mt-0.5">•</span>
                          <span>{fact}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Schedule Box & Official Link */}
                  <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
                    <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-100 dark:border-gray-800 mb-3 text-center">
                      <p className="text-xs text-gray-600 dark:text-gray-300 font-medium">
                        Check the official website for the current schedule
                      </p>
                    </div>
                    <a
                      href={exam.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white ${colors.bg} hover:opacity-90 transition-opacity`}
                    >
                      Visit Official Website
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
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
