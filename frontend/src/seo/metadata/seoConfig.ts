/**
 * SEO Configuration for CareerPilot
 * Contains optimized metadata for all major pages
 */

import {
  getArticleSchema,
  getBreadcrumbSchema,
  getCollegeSchema,
  getCourseSchema,
  getEducationalOrganizationSchema,
  getFAQSchema,
  getJobPostingSchema,
  getLocalBusinessSchema,
  getOrganizationSchema,
  getPersonSchema,
  getSoftwareApplicationSchema,
  getWebPageSchema,
  getWebsiteSchema
} from '../schemas/schemaGenerators';
import { SITE_CONFIG } from '../../config/siteConfig';
import { publishedCollege } from '../collegePublication.mjs';
import { getExamMetaSummaryBySlug } from '../../content/exams/examHubLoader';
import { getPublicationPolicyForPath } from '../publicationPolicy.shared.mjs';
import { getCareerHubBySlug } from '../../content/careers/careerHubData';
import { getGuideBySlug } from '../../content/guides';
import { getReversibleRobotsDirective } from '../noindexOverrides';
import { resolveGuideCategory, slugifyGuideCategory } from '../guideCategorySlug.shared.mjs';

export interface SEOMetadata {
  title: string;
  description: string;
  keywords: string[];
  ogImage: string;
  ogType: string;
  canonicalUrl: string;
  robots?: string;
  schema?: any;
  onPage?: {
    h1: string;
    h2: string[];
    primaryKeyword: string;
    lsiKeywords: string[];
  };
}

const BASE_URL = process.env.REACT_APP_BASE_URL || 'https://careerpilot.software';
const DEFAULT_OG_IMAGE = `${BASE_URL}/og-image-default.png`;

export const SEO_CONFIG: Record<string, SEOMetadata> = {
  // HOME PAGE
  '/': {
    title: 'CareerPilot: Career Guidance, Exams & Colleges for Students',
    description: 'AI career guidance for Indian students: compare colleges, explore JEE, NEET, GATE & CAT guides, practice papers, and plan career paths on CareerPilot.',
    keywords: [
      'career guidance for students',
      'career planning after 12th',
      'ai career advisor',
      'best career guidance platform india',
      'career options after 12th science commerce arts',
      'what to do after 12th',
      'career guidance for class 10 students'
    ],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/`,
    onPage: {
      h1: 'AI-Powered Career Guidance for Indian Students',
      h2: [
        'Explore Top Career Paths After Class 10 and 12',
        'Compare Colleges, Tutors, and Study Tools',
        'Build Your Personalized Career Roadmap Today'
      ],
      primaryKeyword: 'career guidance for students',
      lsiKeywords: ['career guidance india', 'career planning after 12th', 'ai career advisor']
    },
    schema: [
      getWebsiteSchema(),
      getOrganizationSchema(),
      getSoftwareApplicationSchema(),
      getFAQSchema()
    ]
  },

  // COLLEGE FINDER PAGE
  '/colleges': {
    title: 'College Finder India | AISHE Institutional Directory',
    description: 'Search 71,000+ AISHE-listed Indian colleges by state, stream, management type, and official NIRF data where published. Complete source transparency.',
    keywords: [
      'college finder india',
      'AISHE colleges india',
      'college admission guidance',
      'NIRF ranked colleges india',
      'top engineering colleges india',
      'medical colleges india',
      'management colleges india',
      'indian university directory',
      'statutory college records'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/colleges`,
    onPage: {
      h1: 'Discover Colleges in India',
      h2: [
        'Explore Colleges by State, Stream, and Management',
        'Review Published NIRF Standings and Data Completeness',
        'Shortlist and Compare Institutional Profiles'
      ],
      primaryKeyword: 'college finder india',
      lsiKeywords: ['best colleges in india', 'college admission guidance', 'compare college fees']
    },
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'College Finder', url: `${BASE_URL}/colleges` }
    ])
  },

  // COLLEGE PREDICTOR
  '/colleges/predictor': {
    title: 'College Predictor 2026 | Admission Chances by Rank & Category',
    description: 'Predict admission probabilities for JEE, NEET, and State CETs with empirical cutoff analysis and category-wise seat matrix data.',
    robots: process.env.CF_PREDICTOR_DATA_READY === 'true' ? 'index, follow' : 'noindex, follow',
    keywords: [
      'college predictor 2026',
      'jee main college predictor',
      'neet college predictor',
      'admission probability',
      'cutoff rank predictor',
      'josaa college predictor'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/colleges/predictor`,
    onPage: {
      h1: 'College Admission Chance Predictor',
      h2: [
        'Calculate Admission Odds Across Safe, Target, and Reach Bands',
        'Official Historical Cutoffs from JoSAA, MCC, and State Counselling Authorities',
        'Transparent Statistical Models Calibrated on Verified Allocations'
      ],
      primaryKeyword: 'college predictor 2026',
      lsiKeywords: ['jee main college predictor', 'neet college predictor', 'cutoff rank predictor']
    },
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'College Finder', url: `${BASE_URL}/colleges` },
      { name: 'Predictor', url: `${BASE_URL}/colleges/predictor` }
    ])
  },

  // PREDICTOR METHODOLOGY
  '/colleges/predictor/methodology': {
    title: 'Predictor Methodology & Calibration | CareerPilot',
    description: 'Learn how CareerPilot calculates admission probabilities. Empirical cutoff distributions, variance inflation, and Brier score evaluation.',
    keywords: [
      'college predictor methodology',
      'cutoff prediction model',
      'brier score calibration',
      'admission chance algorithm'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'article',
    canonicalUrl: `${BASE_URL}/colleges/predictor/methodology`,
    onPage: {
      h1: 'College Predictor Mathematical & Empirical Methodology',
      h2: [
        'Historical Round Shift Modelling',
        'Variance Calibration and Confidence Intervals',
        'Zero-Hallucination Grounding on Government Gazette Cutoffs'
      ],
      primaryKeyword: 'college predictor methodology',
      lsiKeywords: ['cutoff prediction model', 'brier score calibration', 'admission probability algorithm']
    },
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'College Finder', url: `${BASE_URL}/colleges` },
      { name: 'Methodology', url: `${BASE_URL}/colleges/predictor/methodology` }
    ])
  },

  // COUNSELLING COPILOT HUB (gated on CF_COLLEGE_TOOLS_READY until API-backed hubs are populated)
  '/colleges/counselling': {
    title: 'Counselling Copilot 2026 | JoSAA, NEET & State Seat Matrix',
    description: 'Centralized counselling hub for JoSAA, MCC NEET, MHT-CET, KCET, TNEA, WBJEE, UPTAC, CLAT, and DU CSAS. Step-by-step guidance.',
    robots: process.env.CF_COLLEGE_TOOLS_READY === 'true' ? 'index, follow' : 'noindex, follow',
    keywords: [
      'counselling copilot 2026',
      'josaa counselling guide',
      'neet counselling 2026',
      'choice filling strategy',
      'seat allocation guide'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/colleges/counselling`,
    onPage: {
      h1: 'Central & State Counselling Authority Guides',
      h2: [
        'Choice List Optimization and Locking Deadlines',
        'Category, Quota, and Domicile Seat Reservation Rules',
        'Seat Matrix Reconciliation Across 9 Major Admission Systems'
      ],
      primaryKeyword: 'counselling copilot 2026',
      lsiKeywords: ['josaa counselling guide', 'neet counselling', 'choice filling strategy']
    },
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'College Finder', url: `${BASE_URL}/colleges` },
      { name: 'Counselling', url: `${BASE_URL}/colleges/counselling` }
    ])
  },

  // TRANSPARENCY & DATA SOURCES
  '/colleges/data-and-methods': {
    title: 'Data Sources & Methodology | CareerPilot College Finder',
    description: 'Open provenance documentation for CareerPilot College Finder: live AISHE & NIRF coverage, neutrality standards, and planned cutoff verification.',
    keywords: [
      'college data sources',
      'nirf data methodology',
      'josaa official cutoffs source',
      'careerpilot neutrality charter',
      'open education data'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    robots: getReversibleRobotsDirective('/colleges/data-and-methods'),
    canonicalUrl: `${BASE_URL}/colleges/data-and-methods`,
    onPage: {
      h1: 'Data Sources, Provenance & Neutrality Charter',
      h2: [
        'Official Statutory & Regulatory Authority Sources',
        'Licensing, Attribution & Non-Commercial Data Policy',
        'Neutrality Commitment: Zero Paid Placement or Promoted Listings'
      ],
      primaryKeyword: 'college data sources',
      lsiKeywords: ['college finder methodology', 'josaa data provenance', 'open education data']
    },
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'College Finder', url: `${BASE_URL}/colleges` },
      { name: 'Data & Methods', url: `${BASE_URL}/colleges/data-and-methods` }
    ])
  },

  '/colleges/transparency': {
    title: 'Data Transparency & Neutrality Statement | CareerPilot',
    description: 'CareerPilot Neutrality Charter: Unbiased college rankings, objective cutoff tracking, and independent admission guidance without commercial distortion.',
    keywords: [
      'data transparency statement',
      'neutrality charter',
      'unbiased college guide',
      'careerpilot governance'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/colleges/transparency`,
    robots: 'index, follow',
    onPage: {
      h1: 'Institutional Neutrality Charter & Governance',
      h2: [
        'Strict Wall Between Commercial Operations and Recommendation Logic',
        'Independent Verification and Open Corrections Log',
        'Student-First Principles Grounded in Government Data'
      ],
      primaryKeyword: 'data transparency statement',
      lsiKeywords: ['neutrality charter', 'unbiased college recommendations', 'open college data']
    },
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'College Finder', url: `${BASE_URL}/colleges` },
      { name: 'Transparency', url: `${BASE_URL}/colleges/transparency` }
    ])
  },

  // MANAGEMENT PROFILE FIT
  '/colleges/management/profile-fit': {
    title: 'MBA Profile Fit Evaluator | Top B-School Eligibility & Odds',
    description: 'Evaluate your academic profile (10th/12th/Graduation/Work Ex) against selection criteria for IIMs, XLRI, FMS, and top Indian B-schools.',
    robots: process.env.CF_COLLEGE_TOOLS_READY === 'true' ? 'index, follow' : 'noindex, follow',
    keywords: [
      'mba profile fit evaluator',
      'iim composite score calculator',
      'cat percentile shortlisting',
      'b-school admission chances',
      'xlri profile evaluator'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/colleges/management/profile-fit`,
    onPage: {
      h1: 'MBA & B-School Composite Score & Profile Fit Evaluator',
      h2: [
        'Official Selection Criteria for Premier Management Institutes',
        'Academic Diversity and Work Experience Weight Analysis',
        'Target Composite Scores for PI Shortlisting'
      ],
      primaryKeyword: 'mba profile fit evaluator',
      lsiKeywords: ['iim composite score calculator', 'cat percentile shortlisting', 'b-school admission chances']
    },
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'College Finder', url: `${BASE_URL}/colleges` },
      { name: 'Management Profile Fit', url: `${BASE_URL}/colleges/management/profile-fit` }
    ])
  },

  // COLLEGE COMPARISON
  '/colleges/compare': {
    title: 'Compare Colleges Side-by-Side | NIRF, Fees, Placements & Cutoffs',
    description: 'Direct side-by-side comparison of Indian colleges. Compare published NIRF metrics, median salary, fee breakdowns, and cutoff ranks.',
    robots: process.env.CF_COLLEGE_TOOLS_READY === 'true' ? 'index, follow' : 'noindex, follow',
    keywords: [
      'compare colleges india',
      'college comparison tool',
      'iit vs nit comparison',
      'compare fees and placements',
      'nirf side-by-side comparison'
    ],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/colleges/compare`,
    onPage: {
      h1: 'Multi-College Side-by-Side Comparison Engine',
      h2: [
        'Objective Data Comparison on NIRF, AICTE, and NAAC Metrics',
        'Annual Tuition vs Median Placement Package ROI Ratio',
        'Branch-wise Cutoff Comparison Across Rounds'
      ],
      primaryKeyword: 'compare colleges india',
      lsiKeywords: ['college comparison tool', 'compare fees and placements', 'side by side college comparison']
    },
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'College Finder', url: `${BASE_URL}/colleges` },
      { name: 'Compare', url: `${BASE_URL}/colleges/compare` }
    ])
  },

  // COLLEGE ADVISOR
  '/colleges/advisor': {
    title: 'AI College Fit Advisor | Personalized College Recommendations',
    description: 'Find colleges matching your rank, budget, preferred state, and branch goals. Objective algorithmic shortlisting.',
    keywords: [
      'college advisor',
      'personalized college finder',
      'college recommendation system',
      'best colleges for my rank'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/colleges/advisor`,
    robots: process.env.CF_COLLEGE_TOOLS_READY === 'true' ? 'index, follow' : 'noindex, follow',
    onPage: {
      h1: 'AI College Fit & Preference Matcher',
      h2: [
        'Multi-Parametric Recommendation Engine',
        'Balance Academic Quality, Affordability, and Career Outcomes',
        'Personalized Shortlist Export and Tracking'
      ],
      primaryKeyword: 'college advisor',
      lsiKeywords: ['personalized college finder', 'college recommendation system', 'best colleges for my rank']
    },
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'College Finder', url: `${BASE_URL}/colleges` },
      { name: 'Advisor', url: `${BASE_URL}/colleges/advisor` }
    ])
  },

  // VERIFICATION PORTAL
  '/colleges/verify': {
    title: 'College Data Verification & Institutional Claims | CareerPilot',
    description: 'Verify institutional credentials, report corrections, and submit official gazette notifications for validation by our data team.',
    keywords: [
      'college verification portal',
      'report college data correction',
      'institutional claim verification',
      'official data audit'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/colleges/verify`,
    robots: process.env.CF_COLLEGE_TOOLS_READY === 'true' ? 'index, follow' : 'noindex, follow',
    onPage: {
      h1: 'Institutional Verification & Correction Request Portal',
      h2: [
        'Submit Verified Statutory Notifications with Proof Documents',
        'Track Open Correction Requests and Audit Logs',
        'Community-Driven Data Integrity for Indian Higher Education'
      ],
      primaryKeyword: 'college verification portal',
      lsiKeywords: ['report college data correction', 'institutional claim verification', 'official data audit']
    },
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'College Finder', url: `${BASE_URL}/colleges` },
      { name: 'Verify', url: `${BASE_URL}/colleges/verify` }
    ])
  },

  '/verify': {
    title: 'Institutional Verification & Data Claims | CareerPilot',
    description: 'Official verification portal for college administrators and students to validate higher education credentials.',
    keywords: [
      'institutional verification portal',
      'verify college data',
      'higher education audit'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/colleges/verify`,
    robots: 'noindex, follow',
    onPage: {
      h1: 'CareerPilot Institutional Data Verification Portal',
      h2: [
        'Verify College Profiles Against Official Gazettes',
        'Transparency First Higher Education Registry'
      ],
      primaryKeyword: 'institutional verification portal',
      lsiKeywords: ['verify college data', 'higher education audit']
    },
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'Verify', url: `${BASE_URL}/colleges/verify` }
    ])
  },

  // AI CAREER GUIDE / CHATBOT
  '/ai-chat': {
    title: 'AI Career Guide | Personalized Answers 24x7',
    description: 'Ask career questions and get instant AI guidance on streams, courses, exams, and job paths tailored to your profile.',
    keywords: [
      'ai career guide',
      'career chatbot india',
      'ai career counseling',
      'personalized career advice'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/ai-chat`,
    robots: 'index, follow',
    onPage: {
      h1: 'Ask the AI Career Guide Anything',
      h2: [
        'Get Personalized Career Suggestions in Seconds',
        'Plan Courses, Exams, and Skill Goals',
        'Make Better Career Decisions with AI'
      ],
      primaryKeyword: 'ai career guide',
      lsiKeywords: ['career chatbot india', 'ai career counseling', 'personalized career advice']
    },
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'AI Career Guide', url: `${BASE_URL}/ai-chat` }
      ]),
      getFAQSchema([
        { question: 'What is the CareerPilot AI Career Guide?', answer: 'It is an advanced AI assistant designed to help Indian students find the right courses, colleges, and career paths based on their interests.' },
        { question: 'How accurate is the AI Career Guide?', answer: 'The AI uses real-time data from Indian education systems, exams like JEE/NEET, and industry trends to provide highly accurate and contextual advice.' },
        { question: 'Can the AI help me choose between Science and Commerce?', answer: 'Yes! The AI can analyze your strengths and explain the scope, subjects, and future opportunities for both streams to help you decide.' }
      ])
    ]
  },

  // PSYCHOMETRIC ASSESSMENT
  '/assessment': {
    title: 'Psychometric Career Test | Discover Best Careers',
    description: 'Take a psychometric assessment to identify strengths, interests, and career fit with a personalized growth report.',
    keywords: [
      'psychometric career assessment',
      'career aptitude test',
      'personality career test',
      'career fit analysis'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/assessment`,
    onPage: {
      h1: 'Psychometric Test for Career Clarity',
      h2: [
        'Measure Interests, Aptitude, and Personality Fit',
        'Get a Career Match Report You Can Act On',
        'Use Results to Build a Real Study Plan'
      ],
      primaryKeyword: 'psychometric career assessment',
      lsiKeywords: ['career aptitude test', 'personality career test', 'career fit analysis']
    },
    schema: getFAQSchema([
      { question: 'What is a psychometric test for students?', answer: 'A psychometric test evaluates a student\'s aptitude, personality, and interests to scientifically recommend the best career paths and courses.' },
      { question: 'How long does the CareerPilot psychometric test take?', answer: 'The test takes approximately 20-30 minutes and consists of multiple-choice questions designed to understand your unique profile.' },
      { question: 'Will I get a detailed career report?', answer: 'Yes, immediately after completing the test, you will receive a comprehensive 15+ page report with your top career matches and a roadmap to achieve them.' }
    ])
  },

  '/assessment/take': {
    title: 'Take Career Assessment | CareerPilot Psychometric Test',
    description: 'Complete our 4-section psychometric assessment covering RIASEC interests, aptitude, learning style, and work values to discover your ideal career path.',
    keywords: [
      'take career assessment',
      'RIASEC career test online',
      'aptitude test for students India',
      'learning style assessment'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/assessment/take`,
  },

  '/assessment/results': {
    title: 'Your Assessment Results | CareerPilot Career DNA',
    description: 'View your RIASEC radar chart, top career clusters, stream recommendation, aptitude scores, and learning style from your assessment.',
    keywords: [
      'career assessment results',
      'RIASEC radar chart',
      'career cluster results',
      'stream recommendation Class 10'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/assessment/results`,
  },

  // TEACHER DIRECTORY
  '/teachers': {
    title: 'Teacher Directory | Find Tutors Near You',
    description: 'Discover tutors by subject, class, and city. Compare profiles, ratings, and fees before booking.',
    robots: 'noindex, follow',
    keywords: [
      'teacher directory india',
      'tutors near me',
      'private tutor search',
      'home tutors india'
    ],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/teachers`,
    onPage: {
      h1: 'Find Teachers and Tutors Near You',
      h2: [
        'Search by Subject, Class, and Location',
        'Compare Fees, Ratings, and Experience',
        'Connect with the Right Tutor Faster'
      ],
      primaryKeyword: 'teacher directory india',
      lsiKeywords: ['tutors near me', 'private tutor search', 'home tutors india']
    }
  },

  '/coaching': {
    title: 'Coaching Institutes in India - Compare Exam Prep Centers',
    description: 'Search coaching institutes for JEE, NEET, UPSC, CAT, SSC, and more. Compare fees, batch sizes, reviews, and programs across India.',
    robots: 'noindex, follow',
    keywords: [
      'coaching institutes',
      'best coaching for jee',
      'neet coaching',
      'upsc coaching',
      'cat coaching',
      'ssc coaching',
      'exam preparation centers',
      'competitive exam coaching'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/coaching`
  },

  // HOME TUITION FINDER
  '/home-tutors': {
    title: 'Home Tuition Finder | Home Tutors in India',
    description: 'Find home tutors for school and competitive exams. Browse profiles, reviews, and pricing in your city.',
    robots: 'noindex, follow',
    keywords: [
      'home tuition finder',
      'home tutors in india',
      'private home tuition',
      'tutor booking platform'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/home-tutors`,
    onPage: {
      h1: 'Book Home Tutors for School and Exam Prep',
      h2: [
        'Choose Tutors by Board, Subject, and Budget',
        'Learn from Experienced Verified Teachers',
        'Improve Scores with Personalized Sessions'
      ],
      primaryKeyword: 'home tuition finder',
      lsiKeywords: ['home tutors in india', 'private home tuition', 'tutor booking platform']
    }
  },

  // PREVIOUS YEAR PAPERS
  '/papers': {
    title: 'Previous Year Papers & Exam Patterns | CareerPilot',
    description: 'Explore previous year paper listings and exam patterns for JEE Main, NEET UG, CBSE, and SSC CGL on CareerPilot. Paper PDFs are currently being added.',
    keywords: [
      'previous year papers',
      'jee previous papers',
      'neet question papers',
      'cbse board papers',
      'ssc previous papers'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/papers`,
    onPage: {
      h1: 'Previous Year Question Paper Listings & Exam Patterns',
      h2: [
        'Explore Exam Paper Listings by Subject, Year, and Pattern',
        'Understand Question Formats and Marking Schemes',
        'Structured Revision and Syllabus Mapping'
      ],
      primaryKeyword: 'previous year papers',
      lsiKeywords: ['jee previous papers', 'neet question papers', 'cbse board papers']
    },
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'Previous Year Papers', url: `${BASE_URL}/papers` }
    ])
  },

  // FIND PG (ACCOMMODATION)
  '/accommodation': {
    title: 'FindPG | Student PG and Hostel Search in India',
    description: 'Search student PGs and hostels by city, budget, and amenities. Compare options and shortlist the best stay.',
    robots: 'noindex, follow',
    keywords: [
      'student pg finder',
      'hostels near college',
      'pg in india for students',
      'student accommodation search'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/accommodation`,
    onPage: {
      h1: 'Find Student PGs and Hostels by City',
      h2: [
        'Filter by Budget, Amenities, and Distance',
        'Compare Verified Accommodation Options',
        'Move Smarter with Student-Friendly Stays'
      ],
      primaryKeyword: 'student pg finder',
      lsiKeywords: ['hostels near college', 'pg in india for students', 'student accommodation search']
    }
  },

  // ROOMMATE MATCHING
  '/roommates': {
    title: 'RentMate | Find Compatible Student Roommates',
    description: 'Match with compatible roommates using lifestyle, budget, and preference filters for safer shared living.',
    keywords: [
      'find roommates for students',
      'roommate matching india',
      'student flatmate finder',
      'shared living partner'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/roommates`,
    onPage: {
      h1: 'Find Compatible Roommates with RentMate',
      h2: [
        'Match by Budget, Lifestyle, and Location',
        'Connect with Verified Student Profiles',
        'Find Safer Shared Accommodation Faster'
      ],
      primaryKeyword: 'find roommates for students',
      lsiKeywords: ['roommate matching india', 'student flatmate finder', 'shared living partner']
    }
  },

  // STUDY PLANNER
  '/study-planner': {
    title: 'Study Planner | Smart Timetable for Exam Success',
    description: 'Create a personalized study timetable, track progress, and stay consistent for boards and competitive exams.',
    keywords: [
      'study planner for students',
      'exam timetable planner',
      'revision planner',
      'study schedule app'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/study-planner`,
    onPage: {
      h1: 'Smart Study Planner for Better Exam Results',
      h2: [
        'Build Daily and Weekly Study Timetables',
        'Track Targets, Revision, and Consistency',
        'Stay Exam-Ready with Structured Planning'
      ],
      primaryKeyword: 'study planner for students',
      lsiKeywords: ['exam timetable planner', 'revision planner', 'study schedule app']
    },
    schema: getCourseSchema({
      name: 'AI Study Planner for Competitive Exams',
      description: 'Build a personalized study schedule for JEE, NEET, CUET, UPSC, and board exams with smart daily planning.',
      provider: 'CareerPilot',
      targetAudience: 'Indian students preparing for exams'
    })
  },

  // COUNSELOR CONNECT
  '/counselors': {
    title: 'Counselor Connect | Career Counselors Online',
    description: 'Book career counselors for stream selection, college planning, and long-term career strategy.',
    robots: 'noindex, follow',
    keywords: [
      'career counselor online',
      'career counseling for students',
      'education counselor india',
      'career guidance session',
      'online career counselor india',
      'career counselor fees',
      'student career counseling free'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/counselors`,
    onPage: {
      h1: 'Talk to Expert Career Counselors Online',
      h2: [
        'Get Guidance for Stream and Course Selection',
        'Plan College Admissions and Career Goals',
        'Make Confident Decisions with Expert Support'
      ],
      primaryKeyword: 'career counselor online',
      lsiKeywords: ['career counseling for students', 'education counselor india', 'career guidance session']
    }
  },

  // JOBS & INTERNSHIPS
  '/jobs': {
    title: 'Jobs & Internships for Freshers India 2027 | Apply Now',
    description: 'Find entry-level fresher jobs, internships, and government roles in India. Explore opportunities across tech, finance, and marketing.',
    keywords: [
      'jobs for freshers india',
      'internships for students india',
      'fresher jobs 2026',
      'entry level jobs india',
      'government jobs 2026',
      'private jobs for freshers',
      'work from home jobs for students',
      'internships in india 2026',
      'campus placement india',
      'job search india',
      'part time jobs for students',
      'summer internship india',
      'graduate jobs india',
      'it jobs for freshers',
      'job vacancies india'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/jobs`,
    onPage: {
      h1: 'Jobs and Internships for Freshers in India',
      h2: [
        'Browse 1000+ Entry-Level Jobs and Internships',
        'Find Government and Private Sector Opportunities',
        'Apply for Work From Home and Part-Time Roles',
        'Campus Placements, Graduate Jobs, and Internship Programs'
      ],
      primaryKeyword: 'jobs for freshers india',
      lsiKeywords: ['internships india', 'entry level jobs india', 'government jobs', 'work from home jobs']
    },
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Jobs & Internships', url: `${BASE_URL}/jobs` }
      ])
    ]
  },

  // EXAM CALENDAR
  '/exam-calendar': {
    title: '2027 Entrance Exam Calendar & Official Portals | CareerPilot',
    description: 'Verified 2027 Indian exam calendar & official portals: JEE Main, NEET UG, GATE, CAT, CUET UG/PG, CLAT, XAT, MHT CET, CBSE Boards & UPSC CSE.',
    keywords: [
      'exam calendar',
      'jee main official portal',
      'neet schedule guide',
      'cat exam registration',
      'gate official website',
      'entrance exam directory india',
      'competitive exam portals',
      'upsc exam calendar',
      'ssc exam official website',
      'clat information portal'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/exam-calendar`,
    onPage: {
      h1: 'Indian Entrance Exams Directory — Official Portals & Schedule Guide',
      h2: [
        'Engineering Entrance Exams: JEE Main, JEE Advanced, BITSAT, GATE',
        'Medical Entrance Exams: NEET-UG, AIIMS INI-CET',
        'Management and Law: CAT, XAT, CLAT, CUET',
        'Design, Defence, Civil Services, and Banking Exams'
      ],
      primaryKeyword: 'entrance exam directory',
      lsiKeywords: ['jee main official portal', 'neet schedule guide', 'entrance exam directory india', 'upsc exam calendar']
    },
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Exam Calendar', url: `${BASE_URL}/exam-calendar` }
      ]),
      getFAQSchema([
        { question: 'Where can I find the official JEE Main exam schedule?', answer: 'The official examination schedule and registration notifications for JEE Main are published exclusively on the NTA JEE Main portal (jeemain.nta.nic.in). Always consult the official information bulletin for current dates.' },
        { question: 'Where are NEET-UG notifications published?', answer: 'NEET-UG examination dates, application deadlines, and admit card release notifications are issued directly by the National Testing Agency on neet.nta.nic.in.' },
        { question: 'How do I check official CAT exam dates?', answer: 'The Indian Institutes of Management release the official CAT registration window and exam dates on iimcat.ac.in.' },
        { question: 'Where does UPSC publish the annual examination calendar?', answer: 'The Union Public Service Commission publishes its annual examination programme and official notifications on upsc.gov.in.' }
      ])
    ]
  },

  // JEE MAIN EXAM HUB
  '/exams/jee-main': {
    title: 'JEE Main Guide: Pattern, Eligibility & Strategy | CareerPilot',
    description: 'Complete JEE Main guide: exam pattern, marking scheme, eligibility (75% rule), syllabus breakdown, and preparation roadmap from CareerPilot.',
    keywords: [
      'jee main exam pattern and syllabus',
      'jee main pattern',
      'jee main marking scheme',
      'jee main eligibility 75 percent rule',
      'jee main high weightage chapters',
      'jee main roadmap'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'article',
    canonicalUrl: `${BASE_URL}/exams/jee-main`,
    onPage: {
      h1: 'JEE Main: Comprehensive Guide to Exam Pattern, Eligibility, Syllabus & Preparation',
      h2: [
        'Examination Overview & Conducting Authority',
        'Exam Pattern, Sections & Marking Scheme (+4 / -1)',
        'Eligibility Criteria & The 75% Board Rule',
        'Subject-Wise High-Yield Chapters',
        'Structured 4-Phase Preparation Roadmap',
        'Frequently Asked Questions'
      ],
      primaryKeyword: 'jee main exam pattern and syllabus',
      lsiKeywords: ['jee main marking scheme', 'jee main eligibility criteria', 'jee main high yield topics']
    },
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Exams', url: `${BASE_URL}/exam-calendar` },
        { name: 'JEE Main', url: `${BASE_URL}/exams/jee-main` }
      ]),
      getArticleSchema({
        headline: 'JEE Main: Comprehensive Guide to Exam Pattern, Eligibility, Syllabus & Preparation',
        description: 'Complete breakdown of JEE Main pattern, 300-mark distribution, 75% eligibility rule, subject weightage, and roadmap.',
        url: `${BASE_URL}/exams/jee-main`,
        datePublished: '2026-11-20',
        dateModified: '2026-11-25'
      }),
      getFAQSchema(getExamMetaSummaryBySlug('jee-main')?.faqs || [])
    ]
  },

  // NEET UG EXAM HUB
  '/exams/neet-ug': {
    title: 'NEET UG Guide: Pattern, Syllabus & Cutoffs | CareerPilot',
    description: 'Complete NEET UG guide: 720-mark pattern, negative marking (+4/-1), eligibility criteria, NCERT syllabus breakdown, and medical preparation plan.',
    keywords: [
      'neet ug exam pattern and syllabus',
      'neet exam pattern',
      'neet marking scheme',
      'neet eligibility criteria age limit',
      'neet high yield biology topics',
      'neet preparation roadmap'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'article',
    canonicalUrl: `${BASE_URL}/exams/neet-ug`,
    onPage: {
      h1: 'NEET UG: Comprehensive Guide to Pattern, Eligibility, NCERT Syllabus & Medical Admission Plan',
      h2: [
        'Examination Mandate & Admission Scope',
        'Exam Pattern, 720-Mark Distribution & Section Rules',
        'Eligibility Norms, Age Criteria & Subject Requirements',
        'High-Yield Syllabus Breakdown: Biology, Chemistry & Physics',
        'Month-by-Month Medical Preparation Strategy',
        'Frequently Asked Questions'
      ],
      primaryKeyword: 'neet ug exam pattern and syllabus',
      lsiKeywords: ['neet exam pattern', 'neet marking scheme', 'neet eligibility criteria', 'neet biology ncert strategy']
    },
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Exams', url: `${BASE_URL}/exam-calendar` },
        { name: 'NEET UG', url: `${BASE_URL}/exams/neet-ug` }
      ]),
      getArticleSchema({
        headline: 'NEET UG: Comprehensive Guide to Pattern, Eligibility, NCERT Syllabus & Medical Admission Plan',
        description: 'Complete breakdown of NEET UG 720-mark pattern, negative marking, eligibility criteria, and NCERT-centric roadmap.',
        url: `${BASE_URL}/exams/neet-ug`,
        datePublished: '2026-11-20',
        dateModified: '2026-11-25'
      }),
      getFAQSchema(getExamMetaSummaryBySlug('neet-ug')?.faqs || [])
    ]
  },

  // GATE EXAM HUB
  '/exams/gate': {
    title: 'GATE Exam Guide: Pattern, PSUs & Strategy | CareerPilot',
    description: 'Complete GATE guide: 100-mark CBT pattern, negative marking rules, PSU recruitment cutoffs, eligibility criteria, and preparation roadmap.',
    keywords: [
      'gate exam pattern and syllabus',
      'gate pattern',
      'gate psu recruitment cutoffs',
      'gate virtual calculator',
      'gate msq marking scheme',
      'gate preparation roadmap'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'article',
    canonicalUrl: `${BASE_URL}/exams/gate`,
    onPage: {
      h1: 'GATE: Complete Exam Pattern, Eligibility, Syllabus & Strategy',
      h2: [
        'Admission Scope & National Regulatory Mandate',
        'Exam Pattern, Section Allocation & Marking Rules',
        'Eligibility Criteria & Statutory Reservation Norms',
        'High-Yield Syllabus & High-Frequency Chapters',
        'Month-by-Month Structured Preparation Roadmap',
        'Frequently Asked Questions (GATE)'
      ],
      primaryKeyword: 'gate exam pattern and syllabus',
      lsiKeywords: ['gate pattern', 'gate psu recruitment cutoffs', 'gate virtual calculator', 'gate preparation roadmap']
    },
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Exams', url: `${BASE_URL}/exam-calendar` },
        { name: 'GATE', url: `${BASE_URL}/exams/gate` }
      ]),
      getArticleSchema({
        headline: 'GATE: Comprehensive Guide to Exam Pattern, Eligibility, Syllabus & Preparation',
        description: 'Complete breakdown of GATE 100-mark CBT pattern, negative marking rules, PSU cutoffs, and 4-phase roadmap.',
        url: `${BASE_URL}/exams/gate`,
        datePublished: '2026-11-20',
        dateModified: '2026-11-25'
      }),
      getFAQSchema(getExamMetaSummaryBySlug('gate')?.faqs || [])
    ]
  },

  // CAT EXAM HUB
  '/exams/cat': {
    title: 'CAT Exam Guide: Pattern, Syllabus & Strategy | CareerPilot',
    description: 'Complete CAT guide: 2-hour CBT pattern (40-min sectional limits), +3/-1 MCQ & TITA rules, recent 204-mark format, IIM criteria & strategy.',
    keywords: [
      'cat exam pattern and syllabus',
      'cat exam pattern',
      'cat sectional time limit',
      'iim composite score criteria',
      'cat dilr preparation',
      'cat preparation roadmap'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'article',
    canonicalUrl: `${BASE_URL}/exams/cat`,
    onPage: {
      h1: 'CAT: Complete Exam Pattern, Eligibility, Syllabus & Strategy',
      h2: [
        'Admission Scope & National Regulatory Mandate',
        'Exam Pattern, Section Allocation & Marking Rules',
        'Eligibility Criteria & Statutory Reservation Norms',
        'High-Yield Syllabus & High-Frequency Chapters',
        'Month-by-Month Structured Preparation Roadmap',
        'Frequently Asked Questions (CAT)'
      ],
      primaryKeyword: 'cat exam pattern and syllabus',
      lsiKeywords: ['cat exam pattern', 'cat sectional time limit', 'iim composite score criteria', 'cat preparation roadmap']
    },
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Exams', url: `${BASE_URL}/exam-calendar` },
        { name: 'CAT', url: `${BASE_URL}/exams/cat` }
      ]),
      getArticleSchema({
        headline: 'CAT: Comprehensive Guide to Exam Pattern, Eligibility, Syllabus & Preparation',
        description: 'Complete breakdown of recent CAT 204-mark (68-question) CBT pattern, strict 40-minute sectional limits, and IIM scoring.',
        url: `${BASE_URL}/exams/cat`,
        datePublished: '2026-11-20',
        dateModified: '2026-11-25'
      }),
      getFAQSchema(getExamMetaSummaryBySlug('cat')?.faqs || [])
    ]
  },

  // UPSC CSE EXAM HUB
  '/exams/upsc-cse': {
    title: 'UPSC CSE Guide: 3 Stages, Syllabus & Plan | CareerPilot',
    description: 'Complete UPSC CSE guide: 3-stage exam pattern, Prelims CSAT rules, Mains 1750-mark syllabus, optional subjects, and civil services roadmap.',
    keywords: [
      'upsc cse exam pattern and syllabus',
      'upsc exam pattern',
      'upsc prelims csat passing marks',
      'upsc mains 1750 marks syllabus',
      'upsc optional subject weightage',
      'civil services roadmap'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'article',
    canonicalUrl: `${BASE_URL}/exams/upsc-cse`,
    onPage: {
      h1: 'UPSC CSE: Complete Exam Pattern, Eligibility, Syllabus & Strategy',
      h2: [
        'Admission Scope & National Regulatory Mandate',
        'Exam Pattern, Section Allocation & Marking Rules',
        'Eligibility Criteria & Statutory Reservation Norms',
        'High-Yield Syllabus & High-Frequency Chapters',
        'Month-by-Month Structured Preparation Roadmap',
        'Frequently Asked Questions (UPSC CSE)'
      ],
      primaryKeyword: 'upsc cse exam pattern and syllabus',
      lsiKeywords: ['upsc exam pattern', 'upsc prelims csat passing marks', 'upsc mains syllabus', 'civil services roadmap']
    },
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Exams', url: `${BASE_URL}/exam-calendar` },
        { name: 'UPSC CSE', url: `${BASE_URL}/exams/upsc-cse` }
      ]),
      getArticleSchema({
        headline: 'UPSC CSE: Comprehensive Guide to Exam Pattern, Eligibility, Syllabus & Preparation',
        description: 'Complete breakdown of UPSC CSE 3-stage pattern, Prelims CSAT rules, Mains 1750-mark syllabus, and roadmap.',
        url: `${BASE_URL}/exams/upsc-cse`,
        datePublished: '2026-11-20',
        dateModified: '2026-11-25'
      }),
      getFAQSchema(getExamMetaSummaryBySlug('upsc-cse')?.faqs || [])
    ]
  },

  // JEE ADVANCED EXAM HUB
  '/exams/jee-advanced': {
    title: 'JEE Advanced Guide: Pattern & IIT Admissions | CareerPilot',
    description: 'Complete JEE Advanced guide: two mandatory papers, multi-correct partial marking, top 2.5 lakh screening, IIT eligibility, and preparation roadmap.',
    keywords: [
      'jee advanced exam pattern and syllabus',
      'jee advanced pattern',
      'jee advanced partial marking rules',
      'iit eligibility 75 percent rule',
      'jee advanced high weightage topics',
      'jee advanced preparation roadmap'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'article',
    canonicalUrl: `${BASE_URL}/exams/jee-advanced`,
    onPage: {
      h1: 'JEE Advanced: Complete Exam Pattern, Eligibility, Syllabus & Strategy',
      h2: [
        'Admission Scope & National Regulatory Mandate',
        'Exam Pattern, Section Allocation & Marking Rules',
        'Eligibility Criteria & Statutory Reservation Norms',
        'High-Yield Syllabus & High-Frequency Chapters',
        'Month-by-Month Structured Preparation Roadmap',
        'Frequently Asked Questions (JEE Advanced)'
      ],
      primaryKeyword: 'jee advanced exam pattern and syllabus',
      lsiKeywords: ['jee advanced pattern', 'jee advanced partial marking rules', 'iit eligibility criteria', 'jee advanced roadmap']
    },
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Exams', url: `${BASE_URL}/exam-calendar` },
        { name: 'JEE Advanced', url: `${BASE_URL}/exams/jee-advanced` }
      ]),
      getArticleSchema({
        headline: 'JEE Advanced: Comprehensive Guide to Exam Pattern, Eligibility, Syllabus & Preparation',
        description: 'Complete breakdown of JEE Advanced dual-paper pattern, partial marking rules, IIT eligibility, and roadmap.',
        url: `${BASE_URL}/exams/jee-advanced`,
        datePublished: '2026-11-20',
        dateModified: '2026-11-25'
      }),
      getFAQSchema(getExamMetaSummaryBySlug('jee-advanced')?.faqs || [])
    ]
  },

  '/exams/cuet-ug': {
    title: 'CUET-UG Guide: Pattern, Domains & Cutoffs | CareerPilot',
    description: 'CUET-UG guide for DU, BHU & JNU admissions: 13 languages, 23 domain subjects, 1 General Aptitude Test, +5/-1 NTA marking & college eligibility.',
    keywords: [
      'cuet ug exam pattern',
      'cuet syllabus',
      'cuet domain subjects',
      'cuet central universities cutoffs',
      'delhi university cuet eligibility',
      'cuet general test'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'article',
    canonicalUrl: `${BASE_URL}/exams/cuet-ug`,
    onPage: {
      h1: 'CUET-UG: Complete Exam Pattern, Domain Subjects, Eligibility & Strategy',
      h2: [
        'Examination Overview & Conducting Authority',
        'Exam Pattern, Sections & Marking Scheme (+5 / -1)',
        'Eligibility Criteria & Subject-Mapping Norms',
        'Subject-Wise High-Yield Chapters',
        'Structured 4-Phase Preparation Roadmap',
        'Frequently Asked Questions'
      ],
      primaryKeyword: 'cuet ug exam pattern and syllabus',
      lsiKeywords: ['cuet domain subjects', 'cuet central university cutoffs', 'cuet marking scheme']
    },
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Exams', url: `${BASE_URL}/exam-calendar` },
        { name: 'CUET-UG', url: `${BASE_URL}/exams/cuet-ug` }
      ]),
      getArticleSchema({
        headline: 'CUET-UG: Comprehensive Guide to Exam Pattern, Domain Subjects, Eligibility & Preparation',
        description: 'Complete breakdown of CUET-UG 37-subject structure (13 languages, 23 domains, 1 General Aptitude Test), NTA marking (+5/-1), and cutoffs.',
        url: `${BASE_URL}/exams/cuet-ug`,
        datePublished: '2026-11-20',
        dateModified: '2026-11-25'
      }),
      getFAQSchema(getExamMetaSummaryBySlug('cuet-ug')?.faqs || [])
    ]
  },

  '/exams/clat': {
    title: 'CLAT Exam Guide: Pattern & NLU Cutoffs | CareerPilot',
    description: 'Complete CLAT guide: 120-question comprehension pattern, legal reasoning, Consortium of NLUs marking (+1/-0.25), cutoff trends & 4-phase strategy.',
    keywords: [
      'clat exam pattern',
      'clat syllabus',
      'clat legal reasoning',
      'nlu cutoffs',
      'nlsiu bengaluru closing rank',
      'clat negative marking'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'article',
    canonicalUrl: `${BASE_URL}/exams/clat`,
    onPage: {
      h1: 'CLAT: Complete Exam Pattern, Legal Reasoning, Eligibility & Strategy',
      h2: [
        'Examination Overview & Conducting Authority',
        'Exam Pattern, Passage-Based Sections & Marking Scheme (+1 / -0.25)',
        'Eligibility Criteria & Domicile Quota Policies',
        'Subject-Wise High-Yield Chapters',
        'Structured 4-Phase Preparation Roadmap',
        'Frequently Asked Questions'
      ],
      primaryKeyword: 'clat exam pattern and syllabus',
      lsiKeywords: ['clat legal reasoning', 'nlu cutoffs', 'clat marking scheme']
    },
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Exams', url: `${BASE_URL}/exam-calendar` },
        { name: 'CLAT', url: `${BASE_URL}/exams/clat` }
      ]),
      getArticleSchema({
        headline: 'CLAT: Comprehensive Guide to Exam Pattern, Legal Reasoning, NLU Cutoffs & Preparation',
        description: 'Complete breakdown of CLAT 120-question comprehension pattern, Consortium of NLUs marking (+1/-0.25), and 4-phase strategy.',
        url: `${BASE_URL}/exams/clat`,
        datePublished: '2026-11-20',
        dateModified: '2026-11-25'
      }),
      getFAQSchema(getExamMetaSummaryBySlug('clat')?.faqs || [])
    ]
  },

  '/exams/bitsat': {
    title: 'BITSAT Guide: Exam Pattern & Cutoffs | CareerPilot',
    description: 'Complete BITSAT guide: 130-question CBT pattern, +3/-1 marking, 12 bonus questions, BITS Pilani 75% eligibility, cutoff trends & preparation plan.',
    keywords: [
      'bitsat exam pattern',
      'bitsat syllabus',
      'bits pilani cse cutoff',
      'bitsat bonus questions',
      'bitsat eligibility 75 percent',
      'bitsat marking scheme'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'article',
    canonicalUrl: `${BASE_URL}/exams/bitsat`,
    onPage: {
      h1: 'BITSAT: Complete Exam Pattern, 12 Bonus Questions, Eligibility & Strategy',
      h2: [
        'Examination Overview & Conducting Authority',
        'Exam Pattern, 130 Questions & 12 Bonus Questions Mechanics',
        'Eligibility Criteria & The 75% Board Rule',
        'Subject-Wise High-Yield Chapters',
        'Structured 4-Phase Preparation Roadmap',
        'Frequently Asked Questions'
      ],
      primaryKeyword: 'bitsat exam pattern and syllabus',
      lsiKeywords: ['bitsat bonus questions', 'bits pilani cutoffs', 'bitsat eligibility']
    },
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Exams', url: `${BASE_URL}/exam-calendar` },
        { name: 'BITSAT', url: `${BASE_URL}/exams/bitsat` }
      ]),
      getArticleSchema({
        headline: 'BITSAT: Comprehensive Guide to Exam Pattern, 12 Bonus Questions, Eligibility & Preparation',
        description: 'Complete breakdown of BITSAT 130-question CBT pattern, +3/-1 marking, 12 bonus questions, and BITS cutoffs.',
        url: `${BASE_URL}/exams/bitsat`,
        datePublished: '2026-11-20',
        dateModified: '2026-11-25'
      }),
      getFAQSchema(getExamMetaSummaryBySlug('bitsat')?.faqs || [])
    ]
  },

  '/exams/wbjee': {
    title: 'WBJEE Guide: Pattern & Jadavpur Cutoffs | CareerPilot',
    description: 'Complete WBJEE guide: Category 1, 2, 3 marking scheme, 200 marks pattern, Jadavpur University cutoffs, domicile norms & engineering strategy.',
    keywords: [
      'wbjee exam pattern',
      'wbjee syllabus',
      'wbjee category 1 2 3 marking',
      'jadavpur university cutoff',
      'wbjee domicile rules',
      'wbjee mathematics weightage'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'article',
    canonicalUrl: `${BASE_URL}/exams/wbjee`,
    onPage: {
      h1: 'WBJEE: Complete Exam Pattern, Category 1 2 3 Marking, Eligibility & Strategy',
      h2: [
        'Examination Overview & Conducting Authority',
        'Exam Pattern, 200 Marks & 3-Category Marking Scheme',
        'Eligibility Criteria & West Bengal Domicile Norms',
        'Subject-Wise High-Yield Chapters',
        'Structured 4-Phase Preparation Roadmap',
        'Frequently Asked Questions'
      ],
      primaryKeyword: 'wbjee exam pattern and syllabus',
      lsiKeywords: ['wbjee category 1 2 3 marking', 'jadavpur university cutoff', 'wbjee domicile']
    },
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Exams', url: `${BASE_URL}/exam-calendar` },
        { name: 'WBJEE', url: `${BASE_URL}/exams/wbjee` }
      ]),
      getArticleSchema({
        headline: 'WBJEE: Comprehensive Guide to Exam Pattern, 3-Category Marking, Jadavpur Cutoffs & Strategy',
        description: 'Complete breakdown of WBJEE 200-mark pattern, Category 1, 2, 3 marking rules, Jadavpur University cutoffs, and roadmap.',
        url: `${BASE_URL}/exams/wbjee`,
        datePublished: '2026-11-20',
        dateModified: '2026-11-25'
      }),
      getFAQSchema(getExamMetaSummaryBySlug('wbjee')?.faqs || [])
    ]
  },

  // PAPER REQUEST BOARD — route in App.tsx is /paper-requests (not /papers/requests)
  '/paper-requests': {
    title: 'Paper Request Board | Vote for Question Papers You Need',
    description: 'Request and vote for missing question papers. Community-driven upvoting ensures the most-needed JEE, NEET, GATE, CAT papers get uploaded first.',
    robots: getReversibleRobotsDirective('/paper-requests'),
    keywords: [
      'request question papers',
      'paper request board',
      'upvote question paper',
      'missing exam papers',
      'jee question paper request',
      'neet paper request'
    ],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/paper-requests`,
    onPage: {
      h1: 'Paper Request Board — Vote for the Papers You Need',
      h2: [
        'Request Missing Question Papers',
        'Upvote to Prioritize Most-Needed Papers',
        'Track Request Status: Pending, In Progress, Fulfilled'
      ],
      primaryKeyword: 'request question papers',
      lsiKeywords: ['paper request board', 'upvote question paper', 'missing exam papers']
    },
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'Previous Year Papers', url: `${BASE_URL}/papers` },
      { name: 'Paper Requests', url: `${BASE_URL}/paper-requests` }
    ])
  },

  // ABOUT PAGE
  '/about': {
    title: 'About CareerPilot - Our Mission & Vision',
    description: 'Learn about CareerPilot\'s mission to democratize career guidance in India. Meet our team and discover how we\'re transforming education.',
    keywords: ['about careerpilot', 'our mission', 'company story', 'career guidance platform'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/about`,
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'About Us', url: `${BASE_URL}/about` }
    ])
  },

  // CONTACT PAGE
  '/contact': {
    title: 'Contact CareerPilot - Get in Touch',
    description: 'Have questions? Contact our support team. We\'re here to help with queries about careers, counseling, or any service.',
    keywords: ['contact careerpilot', 'support', 'feedback', 'reach us'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/contact`,
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'Contact', url: `${BASE_URL}/contact` }
    ])
  },

  // LOGIN PAGE
  '/login': {
    title: 'Login - CareerPilot',
    description: 'Sign in to your CareerPilot account to access personalized career guidance, assessments, and saved recommendations.',
    keywords: ['login', 'sign in', 'account'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/login`,
    robots: 'noindex, nofollow'
  },

  // REGISTER PAGE — noindex: sign-up pages have no SEO value and duplicate login
  '/register': {
    title: 'Sign Up - CareerPilot',
    description: 'Create your CareerPilot account to start your personalized career journey. Get instant access to AI guidance and career tools.',
    keywords: ['register', 'sign up', 'create account'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/register`,
    robots: 'noindex, nofollow'
  },

  // HANDWRITTEN NOTES PAGE
  '/notes': {
    robots: 'index, follow',
    title: 'Free Handwritten Notes | Student Study Material - CareerPilot',
    description: 'Access peer-shared handwritten study notes and academic revision material for engineering, sciences, and competitive exams on CareerPilot.',
    keywords: [
      'free handwritten notes',
      'student study material',
      'engineering notes pdf',
      'handwritten notes download'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/notes`,
    onPage: {
      h1: 'Free Handwritten Notes for Indian Students',
      h2: [
        'Curated Academic Notes by Subject and Stream',
        'Concise Revision Formulas and Summary Diagrams',
        'Peer-Contributed Study Material'
      ],
      primaryKeyword: 'free handwritten notes',
      lsiKeywords: ['handwritten notes pdf', 'student study material', 'revision notes india']
    },
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Handwritten Notes', url: `${BASE_URL}/notes` }
      ]),
      getFAQSchema([
        { question: 'Are the handwritten notes on CareerPilot free?', answer: 'Yes, most notes on CareerPilot are free to access. Some premium notes may require a login. Download PDFs for study and exam revision.' },
        { question: 'Which subjects have notes available on CareerPilot?', answer: 'CareerPilot hosts handwritten notes across computer science, engineering, sciences, and school curricula contributed by students and toppers.' },
        { question: 'Can I upload my own notes on CareerPilot?', answer: 'Yes! Students and educators can upload their handwritten notes to share with the CareerPilot community and help others prepare for exams.' }
      ])
    ]
  },

  // PRIVACY POLICY — Canonical public legal page (index, follow per GSC compliance)
  '/privacy-policy': {
    title: 'Privacy Policy | CareerPilot',
    description: 'Read CareerPilot\'s privacy policy to understand how we collect, use, and protect your personal data.',
    keywords: ['privacy policy', 'careerpilot privacy'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/privacy-policy`,
    robots: 'index, follow',
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Privacy Policy', url: `${BASE_URL}/privacy-policy` }
      ]),
      getWebPageSchema({
        name: 'Privacy Policy | CareerPilot',
        description: 'Read CareerPilot\'s privacy policy to understand how we collect, use, and protect your personal data.',
        url: `${BASE_URL}/privacy-policy`,
        dateModified: SITE_CONFIG.policyLastUpdatedIso
      })
    ]
  },
  '/privacy': {
    title: 'Privacy Policy | CareerPilot',
    description: 'Read CareerPilot\'s privacy policy to understand how we collect, use, and protect your personal data.',
    keywords: ['privacy policy', 'careerpilot privacy'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/privacy-policy`,
    robots: 'noindex, follow',
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Privacy Policy', url: `${BASE_URL}/privacy-policy` }
      ]),
      getWebPageSchema({
        name: 'Privacy Policy | CareerPilot',
        description: 'Read CareerPilot\'s privacy policy to understand how we collect, use, and protect your personal data.',
        url: `${BASE_URL}/privacy-policy`,
        dateModified: SITE_CONFIG.policyLastUpdatedIso
      })
    ]
  },

  // TERMS OF SERVICE — indexable legal trust page
  '/terms': {
    title: 'Terms of Service | CareerPilot',
    description: 'Read the terms of service for using CareerPilot\'s career guidance, college finder, and educational tools.',
    keywords: ['terms of service', 'careerpilot terms'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/terms`,
    robots: 'index, follow',
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Terms of Service', url: `${BASE_URL}/terms` }
      ]),
      getWebPageSchema({
        name: 'Terms of Service | CareerPilot',
        description: 'Read the terms of service for using CareerPilot\'s career guidance, college finder, and educational tools.',
        url: `${BASE_URL}/terms`,
        dateModified: SITE_CONFIG.policyLastUpdatedIso
      })
    ]
  },
  '/disclaimer': {
    title: 'Disclaimer - CareerPilot',
    description: 'Read CareerPilot\'s Disclaimer. All career guidance content is for informational purposes only. No admissions, placement, or salary outcomes are guaranteed.',
    keywords: ['disclaimer', 'careerpilot disclaimer'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/disclaimer`,
    robots: 'index, follow',
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Disclaimer', url: `${BASE_URL}/disclaimer` }
      ]),
      getWebPageSchema({
        name: 'Disclaimer - CareerPilot',
        description: 'Read CareerPilot\'s Disclaimer. All career guidance content is for informational purposes only. No admissions, placement, or salary outcomes are guaranteed.',
        url: `${BASE_URL}/disclaimer`,
        dateModified: SITE_CONFIG.policyLastUpdatedIso
      })
    ]
  },
  '/cookie-policy': {
    title: 'Cookie Policy - CareerPilot',
    description: 'CareerPilot Cookie Policy: learn how we use cookies and local storage, and how to manage your preferences including Google Analytics and AdSense.',
    keywords: ['cookie policy', 'careerpilot cookies'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/cookie-policy`,
    robots: 'index, follow',
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Cookie Policy', url: `${BASE_URL}/cookie-policy` }
      ]),
      getWebPageSchema({
        name: 'Cookie Policy - CareerPilot',
        description: 'CareerPilot Cookie Policy: learn how we use cookies and local storage, and how to manage your preferences including Google Analytics and AdSense.',
        url: `${BASE_URL}/cookie-policy`,
        dateModified: SITE_CONFIG.policyLastUpdatedIso
      })
    ]
  },
  '/copyright': {
    title: 'Copyright & DMCA Policy - CareerPilot',
    description: 'CareerPilot\'s copyright and DMCA takedown policy. How to report infringing content in our handwritten notes and previous year papers sections.',
    keywords: ['copyright policy', 'dmca takedown', 'careerpilot copyright'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/copyright`,
    robots: 'index, follow',
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Copyright & DMCA Policy', url: `${BASE_URL}/copyright` }
      ]),
      getWebPageSchema({
        name: 'Copyright & DMCA Policy - CareerPilot',
        description: 'CareerPilot\'s copyright and DMCA takedown policy. How to report infringing content in our handwritten notes and previous year papers sections.',
        url: `${BASE_URL}/copyright`,
        dateModified: SITE_CONFIG.policyLastUpdatedIso
      })
    ]
  },

  // FEEDBACK PAGE
  '/feedback': {
    title: 'Share Feedback | Help Improve CareerPilot',
    description: 'Share your experience and help us improve CareerPilot. Your feedback shapes the future of career guidance in India.',
    keywords: ['careerpilot feedback', 'student reviews', 'platform suggestions'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/feedback`,
    robots: getReversibleRobotsDirective('/feedback'),
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'Student Feedback', url: `${BASE_URL}/feedback` }
    ])
  },

  // CHANGELOG PAGE
  '/changelog': {
    title: 'Changelog & Product Updates | CareerPilot',
    description: 'Explore the official release history and platform updates for CareerPilot — India\'s student-first career guidance platform.',
    keywords: ['careerpilot changelog', 'product updates', 'release notes', 'careerpilot roadmap'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/changelog`,
    robots: 'index, follow',
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'Changelog', url: `${BASE_URL}/changelog` }
    ])
  },

  // PRESS & BRAND KIT PAGE
  '/press': {
    title: 'Press Kit & Brand Assets | CareerPilot',
    description: 'Official media kit, brand guidelines, downloadable logos, and founder boilerplate for CareerPilot — India\'s student-first career guidance platform.',
    keywords: ['careerpilot press kit', 'brand assets', 'media kit', 'careerpilot logo download'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/press`,
    robots: 'index, follow',
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'Press Kit', url: `${BASE_URL}/press` }
    ])
  },

  // E-E-A-T TRUST PAGES: METHODOLOGY, EDITORIAL POLICY, CORRECTIONS
  '/methodology': {
    title: 'Methodology & Verification Standards | CareerPilot',
    description: 'How CareerPilot verifies entrance exam facts, AISHE college directory records, and transparent cutoff modeling without invented figures.',
    keywords: ['careerpilot methodology', 'exam data verification', 'college predictor methods', 'aishe nirf'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/methodology`,
    robots: 'index, follow',
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'Methodology', url: `${BASE_URL}/methodology` }
    ])
  },
  '/editorial-policy': {
    title: 'Editorial Policy & Source Standards | CareerPilot',
    description: 'CareerPilot editorial standards covering official primary sources, zero unverified dates or salary claims, independence, and verification dates.',
    keywords: ['editorial policy', 'source verification', 'careerpilot editorial standards'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/editorial-policy`,
    robots: 'index, follow',
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'Editorial Policy', url: `${BASE_URL}/editorial-policy` }
    ])
  },
  '/corrections': {
    title: 'Corrections & Error Reporting Policy | CareerPilot',
    description: 'Report inaccurate exam facts, broken official links, or institutional directory errors on CareerPilot with transparent editorial review.',
    keywords: ['corrections policy', 'report error careerpilot', 'institutional verification'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/corrections`,
    robots: 'index, follow',
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'Corrections', url: `${BASE_URL}/corrections` }
    ])
  },

  // PHASE 5 STUDY RESOURCES & VERIFIED PAPERS
  '/career-roadmaps': {
    title: 'Career Roadmaps for Indian Students | CareerPilot',
    description: 'Compare career paths after Class 12 and graduation across software engineering, data science, medicine, civil services, law, and finance.',
    keywords: ['career roadmaps', 'career options after 12th', 'career guidance india', 'which stream to choose'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/career-roadmaps`,
    robots: 'index, follow',
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'Career Roadmaps', url: `${BASE_URL}/career-roadmaps` }
    ])
  },
  '/tools/rank-predictor': {
    title: 'Percentile to Rank Estimator | CareerPilot',
    description: 'Estimate your entrance exam rank from percentile scores across JEE Main, NEET, and other competitive examinations.',
    keywords: ['rank predictor', 'percentile to rank', 'jee rank predictor', 'neet rank estimate'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/tools/rank-predictor`,
    robots: 'index, follow',
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Tools', url: `${BASE_URL}/colleges/predictor` },
        { name: 'Percentile to Rank Estimator', url: `${BASE_URL}/tools/rank-predictor` }
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'Percentile to Rank Estimator',
        url: `${BASE_URL}/tools/rank-predictor`,
        applicationCategory: 'EducationalApplication'
      }
    ]
  },
  '/tools/stream-selector': {
    title: 'Class 10 Stream Selector Quiz | CareerPilot',
    description: 'Discover the right stream after Class 10 based on your interests and subject aptitudes across Science, Commerce, and Arts.',
    keywords: ['stream selector', 'which stream after 10th', 'pcm vs pcb vs commerce', 'class 10 decision'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/tools/stream-selector`,
    robots: 'index, follow',
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Tools', url: `${BASE_URL}/colleges/predictor` },
        { name: 'Class 10 Stream Selector', url: `${BASE_URL}/tools/stream-selector` }
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'Class 10 Stream Selector',
        url: `${BASE_URL}/tools/stream-selector`,
        applicationCategory: 'EducationalApplication'
      }
    ]
  },
  '/papers/jee-main-2024': {
    title: 'JEE Main 2024 Question Papers & Final Answer Keys | CareerPilot',
    description: 'Access official JEE Main 2024 Session 1 & Session 2 question papers and final answer keys released by the National Testing Agency (NTA).',
    keywords: ['jee main 2024 question paper', 'jee main 2024 answer key', 'nta final answer keys', 'jee past papers'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'article',
    canonicalUrl: `${BASE_URL}/papers/jee-main-2024`,
    robots: 'index, follow',
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Previous Year Papers', url: `${BASE_URL}/papers` },
        { name: 'JEE Main 2024', url: `${BASE_URL}/papers/jee-main-2024` }
      ]),
      getArticleSchema({
        headline: 'JEE Main 2024 Papers and Official Answer Keys',
        description: 'Find the January and April Paper 1 answer keys and match question IDs to shifts and subjects.',
        url: `${BASE_URL}/papers/jee-main-2024`,
        datePublished: '2026-11-24',
        dateModified: '2026-11-24',
        authorName: 'CareerPilot Editorial Team'
      })
    ]
  },
  '/papers/jee-advanced-2024': {
    title: 'JEE Advanced 2024 Question Papers & Official Keys | CareerPilot',
    description: 'Open official JEE Advanced 2024 Paper 1 and Paper 2 archives and preparation guidance.',
    keywords: ['jee advanced 2024 question paper', 'jee advanced 2024 answer key', 'iit madras jee advanced papers'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'article',
    canonicalUrl: `${BASE_URL}/papers/jee-advanced-2024`,
    robots: getReversibleRobotsDirective('/papers/jee-advanced-2024'),
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Previous Year Papers', url: `${BASE_URL}/papers` },
        { name: 'JEE Advanced 2024', url: `${BASE_URL}/papers/jee-advanced-2024` }
      ]),
      getArticleSchema({
        headline: 'JEE Advanced 2024 Question Papers and Official Keys',
        description: 'Open the official English Paper 1 and Paper 2 PDFs with master keys from IIT Madras.',
        url: `${BASE_URL}/papers/jee-advanced-2024`,
        datePublished: '2026-11-24',
        dateModified: '2026-11-25',
        authorName: 'CareerPilot Editorial Team'
      })
    ]
  },
  '/papers/gate-cs-2025': {
    title: 'GATE 2025 CS Question Papers & Answer Keys | CareerPilot',
    description: 'Official GATE 2025 Computer Science and Information Technology (CS) paper pattern guide and links to IIT archives.',
    keywords: ['gate 2025 cs question paper', 'gate 2025 answer key', 'iit roorkee gate papers', 'gate computer science paper'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'article',
    canonicalUrl: `${BASE_URL}/papers/gate-cs-2025`,
    robots: getReversibleRobotsDirective('/papers/gate-cs-2025'),
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Previous Year Papers', url: `${BASE_URL}/papers` },
        { name: 'GATE 2025 CS', url: `${BASE_URL}/papers/gate-cs-2025` }
      ]),
      getArticleSchema({
        headline: 'GATE 2025 Computer Science Papers and Final Answer Keys',
        description: 'Master question papers and final answer keys for CS-1 and CS-2 sessions from IIT Roorkee.',
        url: `${BASE_URL}/papers/gate-cs-2025`,
        datePublished: '2026-11-24',
        dateModified: '2026-11-25',
        authorName: 'CareerPilot Editorial Team'
      })
    ]
  },
  '/papers/upsc-prelims-2025': {
    title: 'UPSC Civil Services Prelims 2025 Question Papers | CareerPilot',
    description: 'Official UPSC CSE Preliminary Examination 2025 General Studies Paper I and Paper II (CSAT) study reference.',
    keywords: ['upsc prelims 2025 question paper', 'upsc 2025 gs paper 1', 'upsc csat paper 2025', 'civil services prelims papers'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'article',
    canonicalUrl: `${BASE_URL}/papers/upsc-prelims-2025`,
    robots: getReversibleRobotsDirective('/papers/upsc-prelims-2025'),
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Previous Year Papers', url: `${BASE_URL}/papers` },
        { name: 'UPSC Prelims 2025', url: `${BASE_URL}/papers/upsc-prelims-2025` }
      ]),
      getArticleSchema({
        headline: 'UPSC Civil Services Prelims 2025 Question Papers',
        description: 'General Studies Paper I and Paper II from the Union Public Service Commission archive.',
        url: `${BASE_URL}/papers/upsc-prelims-2025`,
        datePublished: '2026-11-24',
        dateModified: '2026-11-24',
        authorName: 'CareerPilot Editorial Team'
      })
    ]
  },
  '/papers/neet-ug-2025': {
    title: 'NEET UG 2025 Question Papers & Official Answer Keys | CareerPilot',
    description: 'Official NEET UG 2025 answer keys reference released by NTA across booklet codes with review guidelines.',
    keywords: ['neet ug 2025 question paper', 'neet 2025 answer key', 'nta neet final keys', 'neet previous year paper'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'article',
    canonicalUrl: `${BASE_URL}/papers/neet-ug-2025`,
    robots: getReversibleRobotsDirective('/papers/neet-ug-2025'),
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Previous Year Papers', url: `${BASE_URL}/papers` },
        { name: 'NEET UG 2025', url: `${BASE_URL}/papers/neet-ug-2025` }
      ]),
      getArticleSchema({
        headline: 'NEET UG 2025 Official Question Papers and Answer Keys',
        description: 'Official NTA final keys and question papers for NEET UG 2025 across all booklet codes.',
        url: `${BASE_URL}/papers/neet-ug-2025`,
        datePublished: '2026-11-24',
        dateModified: '2026-11-24',
        authorName: 'CareerPilot Editorial Team'
      })
    ]
  },
  '/guides': {
    title: 'Career, Stream & College Selection Guides | CareerPilot',
    description: 'Read 12 editorial guides for Indian students covering stream choice after Class 10, NIRF rankings, JoSAA & NEET counselling, resumes, and placements.',
    keywords: [
      'career guides india',
      'stream selection after 10th',
      'college selection guide india',
      'josaa neet counselling guide',
      'campus placement guide'
    ],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/guides`,
    robots: 'index, follow',
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Career Guides', url: `${BASE_URL}/guides` }
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'CareerPilot Career & Exam Guides',
        url: `${BASE_URL}/guides`,
        description: 'Editorial career, college selection, counselling, and job search guides for Indian students.'
      }
    ]
  }
};


/**
 * Get SEO metadata for a route
 * Falls back to default if route not found
 */
export function getSEOMetadata(pathname: string): SEOMetadata {
  const cleanPath = pathname.split('?')[0]; // Remove query params
  const aliasMap: Record<string, string> = {
    '/chatbot': '/ai-chat',
    '/exams': '/exam-calendar',
    '/reviews': '/feedback',
    '/roommate/search': '/rentmate/discover',
    '/roommate/matches': '/rentmate/matches',
    '/colleges/indian-institute-of-management-ahmedabad-u-1016': '/colleges/indian-institute-of-management-ahmedabad',
    '/colleges/national-institute-of-electronics-and-information-technology-nielit-c-8301': '/colleges/national-institute-of-electronics-and-information-technology-nielit',

    '/universities': '/colleges',
    '/pg': '/accommodation',
    '/hostels': '/accommodation',
    '/internships': '/jobs',
    '/careers': '/career-roadmaps',
    '/home-tuition': '/home-tutors',
    '/coaching-institutes': '/coaching',
    '/roadmap': '/career-roadmaps'
  };

  // Use the primary/canonical route for both metadata lookup AND canonical URL
  // This ensures alias routes always point canonical to the primary URL
  const pathForLookup = aliasMap[cleanPath] || cleanPath;
  const portalPrefixes = ['/admin', '/teacher/', '/counselor/', '/pg-owner'];
  const protectedPrefixes = [
    '/profile',
    '/settings',
    '/forgot-password',
    '/reset-password',
    '/register',
    '/home-tutors/register',
    '/home-tutors/my-profile',
    '/dashboard',
    '/study-planner',
    '/assessment/take',
    '/assessment/results',
    '/rentmate/',
    '/accommodation/my-inquiries',
    '/roommate/onboarding',
    '/roommate/search',
    '/roommate/matches',
    '/roommate/my-profile',
    '/roommate/profile',
    '/papers/group/',
    '/papers/exam/'
  ];

  if (portalPrefixes.some((prefix) => pathForLookup.startsWith(prefix))) {
    return {
      title: 'CareerPilot Portal',
      description: 'Secure portal area for CareerPilot users.',
      keywords: ['careerpilot portal'],
      ogImage: DEFAULT_OG_IMAGE,
      ogType: 'website',
      canonicalUrl: `${BASE_URL}${cleanPath}`,
      robots: 'noindex, nofollow'
    };
  }

  if (protectedPrefixes.some((prefix) => pathForLookup.startsWith(prefix))) {
    return {
      title: 'CareerPilot Account Area',
      description: 'Secure account and profile area for CareerPilot users.',
      keywords: ['careerpilot account'],
      ogImage: DEFAULT_OG_IMAGE,
      ogType: 'website',
      canonicalUrl: `${BASE_URL}${cleanPath}`,
      robots: 'noindex, nofollow'
    };
  }

  if (pathForLookup.startsWith('/teachers/') && pathForLookup.split('/').length >= 3) {
    return {
      title: 'Teacher Profile - CareerPilot',
      description: 'View tutor qualifications, experience, subjects, and reviews on CareerPilot.',
      keywords: ['teacher profile', 'tutor profile', 'home tuition'],
      ogImage: `${BASE_URL}/og-image-default.png`,
      ogType: 'website',
      canonicalUrl: `${BASE_URL}${cleanPath}`,
      robots: 'noindex, follow'
    };
  }

  if (pathForLookup.startsWith('/accommodation/') && pathForLookup.split('/').length >= 3) {
    return {
      title: 'PG & Hostel Detail - CareerPilot',
      description: 'View PG and hostel details including rent, amenities, photos, and reviews.',
      keywords: ['pg detail', 'hostel detail', 'student accommodation'],
      ogImage: DEFAULT_OG_IMAGE,
      ogType: 'website',
      canonicalUrl: `${BASE_URL}${cleanPath}`,
      robots: 'noindex, follow'
    };
  }

  if (pathForLookup === '/notes/upload') {
    return {
      title: 'Contribute Study Notes & Guidelines | CareerPilot',
      description: 'Learn how Indian students can contribute original handwritten notes and study summaries to CareerPilot with clear authorship and copyright compliance.',
      keywords: ['upload study notes', 'contribute handwritten notes', 'careerpilot notes'],
      ogImage: DEFAULT_OG_IMAGE,
      ogType: 'website',
      canonicalUrl: `${BASE_URL}/notes/upload`,
      robots: 'noindex, follow'
    };
  }

  // Notes stream/viewer pages
  if (pathForLookup.startsWith('/notes/') && pathForLookup.split('/').length >= 3) {
    return {
      title: 'Study Notes - CareerPilot',
      description: 'Access free handwritten study notes for JEE, NEET, CBSE, and competitive exams on CareerPilot.',
      keywords: ['handwritten notes', 'study notes', 'exam notes', 'free notes pdf'],
      ogImage: DEFAULT_OG_IMAGE,
      ogType: 'website',
      canonicalUrl: `${BASE_URL}${cleanPath}`,
      robots: 'noindex, follow'
    };
  }

  // Exam Hub landing pages (e.g. /exams/jee-main, /exams/neet-ug)
  if (pathForLookup.startsWith('/exams/') && pathForLookup.split('/').length >= 3) {
    const slug = pathForLookup.split('/')[2];
    const hub = getExamMetaSummaryBySlug(slug);
    if (hub) {
    const policy = getPublicationPolicyForPath(`/exams/${hub.slug}`, {
      isInDefaultSitemap: true,
      isIntentionalNoindex: false,
    });
    const examTitle = hub.metaTitle || `${hub.name} Guide: Pattern & Strategy | CareerPilot`;
    const safeExamTitle = examTitle.length > 60 ? `${examTitle.slice(0, 59)}`.trim() : examTitle;
    return {
      title: safeExamTitle,
      description: hub.metaDescription,
      keywords: [hub.primaryTargetKeyword, `${hub.slug} exam pattern`, `${hub.slug} syllabus`, `${hub.slug} eligibility`, `${hub.slug} 2027`],
      ogImage: `${BASE_URL}/og-image-default.png`,
      ogType: 'article',
      robots: policy.robots,
      canonicalUrl: `${BASE_URL}/exams/${hub.slug}`,
        schema: [
          getBreadcrumbSchema([
            { name: 'Home', url: `${BASE_URL}/` },
            { name: 'Exams', url: `${BASE_URL}/exam-calendar` },
            { name: hub.name, url: `${BASE_URL}/exams/${hub.slug}` }
          ]),
          getArticleSchema({
            headline: `${hub.name}: Comprehensive Guide to Exam Pattern, Eligibility, Syllabus & Preparation`,
            description: hub.metaDescription,
            url: `${BASE_URL}/exams/${hub.slug}`,
            datePublished: hub.datePublished,
            dateModified: hub.lastUpdated
          }),
          getFAQSchema(hub.faqs)
        ]
      };
    }
  }

  // Career Roadmap Hub pages (e.g. /careers/software-engineer) — Phase 5 Tranche 5
  if (pathForLookup.startsWith('/careers/') && pathForLookup.split('/').length >= 3) {
    const careerSlug = pathForLookup.split('/')[2];
    return getCareerHubMetadata(careerSlug);
  }

  // Guide Category hub pages (/guides/category/:categorySlug)
  if (pathForLookup.startsWith('/guides/category/') && pathForLookup.split('/').length >= 4) {
    const rawCatSlug = pathForLookup.split('/')[3];
    const resolvedCategory = resolveGuideCategory(rawCatSlug);
    const catName = resolvedCategory?.name || decodeURIComponent(rawCatSlug || 'Career Guides');
    const canonicalCatSlug = resolvedCategory?.slug || slugifyGuideCategory(catName);
    const canonicalUrl = `${BASE_URL}/guides/category/${canonicalCatSlug}`;
    const catDescription =
      resolvedCategory?.description ||
      `Explore structured student guides on ${catName} on CareerPilot.`;
    return {
      title: `${catName} Guides | CareerPilot`,
      description: catDescription,
      keywords: [catName.toLowerCase(), 'career guides india', 'careerpilot guides'],
      ogImage: DEFAULT_OG_IMAGE,
      ogType: 'website',
      canonicalUrl,
      robots: 'noindex, follow',
      schema: [
        getBreadcrumbSchema([
          { name: 'Home', url: `${BASE_URL}/` },
          { name: 'Career Guides', url: `${BASE_URL}/guides` },
          { name: catName, url: canonicalUrl }
        ])
      ]
    };
  }

  // Career Guides article pages (/guides/:slug)
  if (
    pathForLookup.startsWith('/guides/') &&
    !pathForLookup.startsWith('/guides/category/') &&
    pathForLookup.split('/').length >= 3
  ) {
    const guideSlug = pathForLookup.split('/')[2];
    const guide = getGuideBySlug(guideSlug);
    if (guide) {
      const fm = guide.frontmatter;
      const canonicalUrl = `${BASE_URL}/guides/${fm.slug}`;
      const catSlug = slugifyGuideCategory(fm.category);
      const artTitle = (fm.metaTitle ? `${fm.metaTitle} | CareerPilot` : `${fm.title} | CareerPilot`).slice(0, 65);
      const schemas: any[] = [
        getBreadcrumbSchema([
          { name: 'Home', url: `${BASE_URL}/` },
          { name: 'Guides', url: `${BASE_URL}/guides` },
          { name: fm.category, url: `${BASE_URL}/guides/category/${catSlug}` },
          { name: fm.title, url: canonicalUrl }
        ]),
        getArticleSchema({
          headline: fm.title,
          description: fm.description.slice(0, 155),
          url: canonicalUrl,
          datePublished: fm.datePublished,
          dateModified: fm.verifiedOn || fm.dateModified,
          authorName: 'Mantu Kumar',
          authorType: 'Person',
          authorUrl: `${BASE_URL}/about`,
          authorSameAs: ['https://github.com/Mantu-09']
        })
      ];
      if (fm.faqs && fm.faqs.length > 0) {
        schemas.push(getFAQSchema(fm.faqs));
      }
      return {
        title: artTitle,
        description: fm.description.slice(0, 155),
        keywords: fm.tags?.length ? fm.tags : [fm.category.toLowerCase(), 'career guide india'],
        ogImage: DEFAULT_OG_IMAGE,
        ogType: 'article',
        robots: 'index, follow',
        canonicalUrl,
        schema: schemas
      };
    }
  }

  // Runtime-gated college routes & exact SEO_CONFIG routes MUST take precedence over wildcards
  if (
    pathForLookup === '/colleges/counselling' ||
    pathForLookup.startsWith('/colleges/counselling/') ||
    pathForLookup.startsWith('/colleges/state/') ||
    pathForLookup === '/colleges/management/profile-fit' ||
    pathForLookup === '/colleges/compare' ||
    pathForLookup === '/colleges/advisor' ||
    pathForLookup === '/colleges/verify'
  ) {
    const toolRobots = process.env.CF_COLLEGE_TOOLS_READY === 'true' ? 'index, follow' : 'noindex, follow';
    const baseMeta = SEO_CONFIG[pathForLookup] || {
      title: 'College Finder & Counselling Tools | CareerPilot',
      description: 'Official Indian higher education directory, counselling guides, and admission tools powered by AISHE and NIRF datasets.',
      keywords: ['college finder india', 'counselling copilot', 'aishe college directory'],
      ogImage: DEFAULT_OG_IMAGE,
      ogType: 'website',
      canonicalUrl: `${BASE_URL}${cleanPath}`,
    };
    return {
      ...baseMeta,
      robots: toolRobots,
    };
  }

  if (pathForLookup === '/colleges/predictor') {
    return {
      ...SEO_CONFIG['/colleges/predictor'],
      robots: process.env.CF_PREDICTOR_DATA_READY === 'true' ? 'index, follow' : 'noindex, follow',
    };
  }

  if (pathForLookup === '/colleges/shortlist') {
    return {
      title: 'College Shortlist & Comparison Workspace | CareerPilot',
      description: 'Manage your shortlisted Indian colleges and compare verified institutional attributes on CareerPilot.',
      keywords: ['college shortlist', 'compare colleges india'],
      ogImage: DEFAULT_OG_IMAGE,
      ogType: 'website',
      canonicalUrl: `${BASE_URL}/colleges/shortlist`,
      robots: 'noindex, follow'
    };
  }

  if (SEO_CONFIG[pathForLookup]) {
    return SEO_CONFIG[pathForLookup];
  }

  // Papers category pages (e.g. /papers/jee-main) — NOT exact study-resource pages in SEO_CONFIG
  if (pathForLookup.startsWith('/papers/') && !pathForLookup.includes('/exam/') && !pathForLookup.includes('/group/')) {
    const category = pathForLookup.split('/')[2];
    const examName = category ? category.replace(/-/g, ' ').toUpperCase() : 'Exam';
    return {
      title: `${examName} Previous Year Papers & Patterns | CareerPilot`,
      description: `View ${examName} paper listings, exam patterns, and syllabus structures on CareerPilot. Session PDFs are currently being added.`,
      keywords: [`${examName.toLowerCase()} previous papers`, `${examName.toLowerCase()} question papers`, `${examName.toLowerCase()} exam archives`],
      ogImage: `${BASE_URL}/og-image-default.png`,
      ogType: 'website',
      canonicalUrl: `${BASE_URL}${cleanPath}`,
      robots: 'noindex, follow'
    };
  }

  // Shared roadmap pages
  if (pathForLookup.startsWith('/plan/')) {
    return {
      title: 'Career Roadmap | Shared by CareerPilot User',
      description: 'View a personalized AI-generated career roadmap shared from CareerPilot. Explore study plans, college choices, and career paths.',
      keywords: ['career roadmap', 'career plan india', 'study roadmap'],
      ogImage: DEFAULT_OG_IMAGE,
      ogType: 'website',
      canonicalUrl: `${BASE_URL}${cleanPath}`,
      robots: 'noindex, follow'
    };
  }

  // Shared study group invite pages
  if (pathForLookup.startsWith('/join/')) {
    return {
      title: 'Join Study Group | CareerPilot',
      description: 'Join a peer study group invite on CareerPilot.',
      keywords: ['study group invite', 'careerpilot study group'],
      ogImage: DEFAULT_OG_IMAGE,
      ogType: 'website',
      canonicalUrl: `${BASE_URL}${cleanPath}`,
      robots: 'noindex, nofollow'
    };
  }

  // Counselor profiles
  if (pathForLookup.startsWith('/counselors/') && pathForLookup.split('/').length >= 3) {
    return {
      title: 'Career Counselor Profile - CareerPilot',
      description: 'View career counselor qualifications, session fees, reviews, and book an online career guidance session on CareerPilot.',
      keywords: ['career counselor', 'book counselor', 'online career counseling'],
      ogImage: `${BASE_URL}/og-image-default.png`,
      ogType: 'website',
      canonicalUrl: `${BASE_URL}${cleanPath}`,
      robots: 'noindex, follow'
    };
  }

  if (!SEO_CONFIG[pathForLookup] && /^\/colleges\/[^/]+$/.test(pathForLookup)) {
    const reviewed = publishedCollege(pathForLookup.split('/')[2], process.env.CF_INDEX_COLLEGES === 'true');
    return {
      title: reviewed?.name || 'College directory record | CareerPilot',
      description: 'Find institutional facts, admissions resources and verification details in the CareerPilot college directory.',
      keywords: ['college directory'], ogImage: DEFAULT_OG_IMAGE, ogType: 'website',
      canonicalUrl: BASE_URL + pathForLookup, robots: reviewed ? 'index, follow' : 'noindex, follow'
    };
  }

  return {
    title: 'CareerPilot - AI Career Guidance Platform for Students',
    description: 'Get AI-powered career guidance, find colleges, prepare for exams, and plan your future with CareerPilot.',
    keywords: ['career guidance', 'college finder', 'career planning', 'exam preparation'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}${cleanPath}`
  };
}

/**
 * Generate dynamic metadata for college pages
 */
export function getCollegePageMetadata(collegeName: string, state: string, city: string): SEOMetadata {
  const title = `${collegeName}, ${city} - Fees, Cutoff, Placements & Admission`;
  const description = `Get detailed information about ${collegeName} in ${city}, ${state}. Check course offerings, fees, cutoff marks, placement records, and admission process.`;
  const slug = collegeName.toLowerCase().replace(/\s+/g, '-');
  const canonicalUrl = `${BASE_URL}/colleges/${state.toLowerCase()}/${city.toLowerCase()}/${slug}`;
  
  return {
    title,
    description,
    keywords: [
      collegeName,
      `${collegeName} ${city}`,
      `${collegeName} admission`,
      `${collegeName} fees`,
      `${collegeName} cutoff`,
      `${collegeName} placements`,
      `colleges in ${city}`,
      `colleges in ${state}`
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    canonicalUrl,
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'College Finder', url: `${BASE_URL}/colleges` },
        { name: `${city} Colleges`, url: `${BASE_URL}/colleges/${state.toLowerCase()}/${city.toLowerCase()}` },
        { name: collegeName, url: canonicalUrl }
      ]),
      getCollegeSchema({
        name: collegeName,
        url: canonicalUrl,
        location: city,
        city,
        state
      })
    ]
  };
}

/**
 * Generate dynamic metadata for PG pages
 */
export function getPGPageMetadata(pgName: string, city: string): SEOMetadata {
  const title = `${pgName}, ${city} - Student PG & Accommodation`;
  const description = `${pgName} in ${city}. Check amenities, price, location, photos, reviews. Book affordable student accommodation today.`;
  const slug = pgName.toLowerCase().replace(/\s+/g, '-');
  const canonicalUrl = `${BASE_URL}/accommodation/${city.toLowerCase()}/${slug}`;
  
  return {
    title,
    description,
    keywords: [
      `pg in ${city}`,
      `${pgName} ${city}`,
      `student accommodation ${city}`,
      `hostel ${city}`,
      `paying guest ${city}`,
      `student housing ${city}`,
      `affordable pg ${city}`
    ],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl,
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Find PG', url: `${BASE_URL}/accommodation` },
        { name: pgName, url: canonicalUrl }
      ]),
      getLocalBusinessSchema({
        name: pgName,
        type: 'PG',
        url: canonicalUrl,
        city
      })
    ]
  };
}

/**
 * Generate dynamic metadata for teacher profiles
 */
export function getTeacherPageMetadata(teacherName: string, subject: string, city: string): SEOMetadata {
  const title = `${teacherName} - ${subject} Tutor in ${city}`;
  const description = `Hire ${teacherName} for ${subject} tuition in ${city}. Check qualifications, experience, rates, and book online today.`;
  const subjectSlug = subject.toLowerCase().replace(/\s+/g, '-');
  const teacherSlug = teacherName.toLowerCase().replace(/\s+/g, '-');
  const canonicalUrl = `${BASE_URL}/teachers/${city.toLowerCase()}/${subjectSlug}/${teacherSlug}`;
  
  return {
    title,
    description,
    keywords: [
      `${subject} tutor in ${city}`,
      `${subject} tuition ${city}`,
      `${teacherName}`,
      `home tuition ${subject} ${city}`,
      `coaching ${subject} ${city}`,
      `private tuition ${city}`
    ],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl,
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Teachers', url: `${BASE_URL}/teachers` },
        { name: teacherName, url: canonicalUrl }
      ]),
      getPersonSchema({
        name: teacherName,
        description: `${subject} tutor in ${city}`,
        url: canonicalUrl,
        expertise: [subject],
        location: city
      })
    ]
  };
}

/**
 * Generate dynamic metadata for individual Job/Internship pages
 */
export function getJobPageMetadata(
  jobTitle: string,
  company: string,
  location: string,
  employmentType: 'Full Time' | 'Part Time' | 'Internship' | 'Remote' = 'Full Time'
): SEOMetadata {
  const title = `${jobTitle} at ${company} — ${location} | CareerPilot`;
  const description = `Apply for ${jobTitle} at ${company} in ${location}. ${employmentType} opportunity for freshers. View eligibility, salary, and apply free on CareerPilot.`;
  const slug = `${jobTitle}-${company}`.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  const canonicalUrl = `${BASE_URL}/jobs/${slug}`;
  return {
    title,
    description,
    keywords: [
      `${jobTitle} jobs`,
      `${jobTitle} at ${company}`,
      `${jobTitle} ${location}`,
      `${company} fresher jobs`,
      `jobs in ${location}`,
      `${employmentType.toLowerCase()} jobs india`,
      'fresher jobs india 2026',
      'job vacancies 2026'
    ],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl,
    schema: [
      getJobPostingSchema({
        title: jobTitle,
        description,
        employmentType: employmentType === 'Internship' ? 'INTERN'
          : employmentType === 'Part Time' ? 'PART_TIME'
          : 'FULL_TIME',
        companyName: company,
        jobLocation: location
      }),
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Jobs & Internships', url: `${BASE_URL}/jobs` },
        { name: jobTitle, url: canonicalUrl }
      ])
    ]
  };
}

/**
 * Generate dynamic metadata for individual Counselor profile pages
 */
export function getCounselorPageMetadata(
  counselorName: string,
  specialization: string,
  city: string
): SEOMetadata {
  const title = `${counselorName} — ${specialization} Career Counselor | CareerPilot`;
  const description = `Book a session with ${counselorName}, expert ${specialization} counselor${city ? ` in ${city}` : ''}. View qualifications, reviews, and fees. Book online on CareerPilot.`;
  const slug = counselorName.toLowerCase().replace(/\s+/g, '-');
  const canonicalUrl = `${BASE_URL}/counselors/${slug}`;
  return {
    title,
    description,
    keywords: [
      `${counselorName} counselor`,
      `${specialization} career counselor`,
      `career counselor ${city}`,
      'book career counselor india',
      'online career guidance session',
      'career counseling for students india'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'profile',
    canonicalUrl,
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Counselors', url: `${BASE_URL}/counselors` },
        { name: counselorName, url: canonicalUrl }
      ]),
      getPersonSchema({
        name: counselorName,
        description: `${specialization} career counselor`,
        url: canonicalUrl,
        expertise: [specialization],
        location: city
      })
    ]
  };
}

/**
 * Generate dynamic metadata for Handwritten Notes stream pages (e.g. /notes/jee)
 */
export function getNotesStreamMetadata(
  examName: string,
  subject?: string
): SEOMetadata {
  const displayName = subject ? `${subject} — ${examName}` : examName;
  const title = `Free ${displayName} Handwritten Notes | Download PDF`;
  const description = `Download free ${displayName} handwritten notes in PDF. High-quality notes by toppers and educators to help you ace your exams. 100% free on CareerPilot.`;
  const slug = `${examName}${subject ? `-${subject}` : ''}`.toLowerCase().replace(/\s+/g, '-');
  const canonicalUrl = `${BASE_URL}/notes/${slug}`;
  return {
    title,
    description,
    keywords: [
      `${examName} handwritten notes`,
      `${examName} notes pdf download`,
      `free ${examName} notes`,
      ...(subject ? [`${subject} ${examName} notes`, `${subject} notes pdf`] : []),
      'free study material india',
      'handwritten notes download'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'website',
    canonicalUrl,
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'Free Notes', url: `${BASE_URL}/notes` },
      { name: displayName, url: canonicalUrl }
    ])
  };
}


/**
 * Generate dynamic metadata for Career Roadmap Hub pages (e.g. /careers/software-engineer)
 * Phase 5 Tranche 5 — Career Roadmap Hubs
 */
export function getCareerHubMetadata(slug: string): SEOMetadata {
  const career = getCareerHubBySlug(slug);
  if (!career) {
    return {
      title: 'Career Roadmaps for Indian Students | CareerPilot',
      description: 'Explore in-depth career roadmaps for software engineering, data science, medicine, civil services, law, and chartered accountancy on CareerPilot.',
      keywords: ['career roadmap india', 'career path after 12th', 'career guidance india'],
      ogImage: `${BASE_URL}/og-image-default.png`,
      ogType: 'website',
      canonicalUrl: `${BASE_URL}/career-roadmaps`,
      robots: 'noindex, follow',
    };
  }
  const canonicalUrl = `${BASE_URL}/careers/${career.slug}`;
  return {
    title: career.metaTitle || `${career.name} Career Roadmap in India | CareerPilot`,
    description: career.metaDescription,
    keywords: [
      career.primaryTargetKeyword,
      `${career.shortName.toLowerCase()} career india`,
      `how to become ${career.shortName.toLowerCase()} india`,
      `${career.shortName.toLowerCase()} salary india`,
      `${career.shortName.toLowerCase()} education pathway`,
      'career guidance india',
      'career roadmap after 12th india'
    ],
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'article',
    canonicalUrl,
    schema: [
      getBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Career Roadmaps', url: `${BASE_URL}/career-roadmaps` },
        { name: career.name, url: canonicalUrl }
      ]),
      getArticleSchema({
        headline: `${career.name}: Complete Career Roadmap for Indian Students`,
        description: career.metaDescription,
        url: canonicalUrl,
        datePublished: career.datePublished,
        dateModified: career.lastUpdated,
        authorName: 'CareerPilot Editorial Team',
      }),
      getFAQSchema(career.faqs.map(f => ({ question: f.question, answer: f.answer })))
    ]
  };
}
