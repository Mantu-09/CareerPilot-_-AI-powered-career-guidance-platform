/**
 * SEO Configuration for CareerPilot
 * Contains optimized metadata for all major pages
 */

import {
  getBreadcrumbSchema,
  getCollegeSchema,
  getCourseSchema,
  getEducationalOrganizationSchema,
  getFAQSchema,
  getJobPostingSchema,
  getLocalBusinessSchema,
  getOrganizationSchema,
  getPersonSchema,
  getWebsiteSchema
} from '../schemas/schemaGenerators';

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
    title: 'CareerPilot | AI Career Guidance for Students',
    description: 'Get AI-powered career guidance for Indian students. Explore colleges, tutors, assessments, study plans, and jobs on one platform.',
    keywords: [
      'career guidance for students',
      'career counseling india',
      'career planning after 12th',
      'ai career advisor'
    ],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: BASE_URL,
    onPage: {
      h1: 'AI-Powered Career Guidance for Indian Students',
      h2: [
        'Explore Top Career Paths After Class 10 and 12',
        'Compare Colleges, Tutors, and Study Tools',
        'Build Your Personalized Career Roadmap Today'
      ],
      primaryKeyword: 'career guidance for students',
      lsiKeywords: ['career counseling india', 'career planning after 12th', 'ai career advisor']
    },
    schema: [
      getWebsiteSchema(),
      getOrganizationSchema(),
      getEducationalOrganizationSchema(),
      getFAQSchema()
    ]
  },

  // COLLEGE FINDER PAGE
  '/colleges': {
    title: 'College Finder India | Compare 10,000+ Colleges',
    description: 'Search and compare 10,000+ colleges in India by course, fees, location, placements, and admissions.',
    keywords: [
      'college finder india',
      'best colleges in india',
      'college admission guidance',
      'compare college fees'
    ],
    ogImage: `${BASE_URL}/og-image-colleges.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/colleges`,
    onPage: {
      h1: 'Find and Compare Colleges Across India',
      h2: [
        'Filter Colleges by Course, Location, and Fees',
        'Check Placements, Cutoffs, and Reviews',
        'Shortlist and Apply with Confidence'
      ],
      primaryKeyword: 'college finder india',
      lsiKeywords: ['best colleges in india', 'college admission guidance', 'compare college fees']
    },
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'College Finder', url: `${BASE_URL}/colleges` }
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
    ogImage: `${BASE_URL}/og-image-ai-chat.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/ai-chat`,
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
    schema: getFAQSchema([
      { question: 'What is the CareerPilot AI Career Guide?', answer: 'It is an advanced AI assistant designed to help Indian students find the right courses, colleges, and career paths based on their interests.' },
      { question: 'How accurate is the AI Career Guide?', answer: 'The AI uses real-time data from Indian education systems, exams like JEE/NEET, and industry trends to provide highly accurate and contextual advice.' },
      { question: 'Can the AI help me choose between Science and Commerce?', answer: 'Yes! The AI can analyze your strengths and explain the scope, subjects, and future opportunities for both streams to help you decide.' }
    ])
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
    ogImage: `${BASE_URL}/og-image-assessment.png`,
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
    ogImage: `${BASE_URL}/og-image-assessment.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/assessment/take`,
  },

  '/assessment/results': {
    title: 'Your Assessment Results | CareerPilot Career DNA',
    description: 'View your RIASEC radar chart, top career clusters, stream recommendation, aptitude scores, and learning style from your CareerPilot psychometric assessment.',
    keywords: [
      'career assessment results',
      'RIASEC radar chart',
      'career cluster results',
      'stream recommendation Class 10'
    ],
    ogImage: `${BASE_URL}/og-image-assessment.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/assessment/results`,
  },

  // TEACHER DIRECTORY
  '/teachers': {
    title: 'Teacher Directory | Find Verified Tutors Near You',
    description: 'Discover verified tutors by subject, class, and city. Compare profiles, ratings, and fees before booking.',
    keywords: [
      'teacher directory india',
      'tutors near me',
      'private tutor search',
      'verified home tutors'
    ],
    ogImage: `${BASE_URL}/og-image-teachers.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/teachers`,
    onPage: {
      h1: 'Find Verified Teachers and Tutors Near You',
      h2: [
        'Search by Subject, Class, and Location',
        'Compare Fees, Ratings, and Experience',
        'Connect with the Right Tutor Faster'
      ],
      primaryKeyword: 'teacher directory india',
      lsiKeywords: ['tutors near me', 'private tutor search', 'verified home tutors']
    }
  },

  '/coaching': {
    title: 'Best Coaching Institutes in India - Compare Exam Prep Centers',
    description: 'Search coaching institutes for JEE, NEET, UPSC, CAT, SSC, and more. Compare fees, batch sizes, reviews, and success records across India.',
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
    ogImage: `${BASE_URL}/og-image-teachers.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/coaching`
  },

  // HOME TUITION FINDER
  '/home-tutors': {
    title: 'Home Tuition Finder | Trusted Tutors in India',
    description: 'Find trusted home tutors for school and competitive exams. Browse profiles, reviews, and pricing in your city.',
    keywords: [
      'home tuition finder',
      'home tutors in india',
      'private home tuition',
      'tutor booking platform'
    ],
    ogImage: `${BASE_URL}/og-image-home-tutors.png`,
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
    title: 'Previous Year Papers | JEE, NEET, CUET, UPSC',
    description: 'Download previous year question papers for JEE, NEET, CUET, UPSC, and board exams with easy search filters.',
    keywords: [
      'previous year papers',
      'jee previous papers',
      'neet question papers',
      'cuet past papers'
    ],
    ogImage: `${BASE_URL}/og-image-papers.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/papers`,
    onPage: {
      h1: 'Previous Year Question Papers for Top Exams',
      h2: [
        'Access Papers by Exam, Year, and Subject',
        'Practice with Real Exam-Level Questions',
        'Improve Accuracy and Speed with Smart Revision'
      ],
      primaryKeyword: 'previous year papers',
      lsiKeywords: ['jee previous papers', 'neet question papers', 'cuet past papers']
    }
  },

  // FIND PG (ACCOMMODATION)
  '/accommodation': {
    title: 'FindPG | Student PG and Hostel Search in India',
    description: 'Search student PGs and hostels by city, budget, and amenities. Compare options and shortlist the best stay.',
    keywords: [
      'student pg finder',
      'hostels near college',
      'pg in india for students',
      'student accommodation search'
    ],
    ogImage: `${BASE_URL}/og-image-accommodation.png`,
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
    ogImage: `${BASE_URL}/og-image-roommates.png`,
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
    ogImage: `${BASE_URL}/og-image-study-planner.png`,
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
    title: 'Counselor Connect | Book Expert Career Counselors',
    description: 'Book expert career counselors for stream selection, college planning, and long-term career strategy.',
    keywords: [
      'career counselor online',
      'career counseling for students',
      'education counselor india',
      'career guidance session'
    ],
    ogImage: `${BASE_URL}/og-image-counselors.png`,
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
    title: 'Internships & Jobs for Students - Entry-Level Opportunities',
    description: 'Explore internships and entry-level jobs for students and freshers. Find opportunities in tech, finance, consulting, and 50+ industries.',
    keywords: [
      'internships for students',
      'student jobs',
      'fresher jobs',
      'entry level jobs',
      'part time jobs for students',
      'summer internships',
      'graduate jobs',
      'career opportunities'
    ],
    ogImage: `${BASE_URL}/og-image-jobs.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/jobs`,
    schema: getJobPostingSchema({
      title: 'Student Internship Opportunities',
      description: 'Discover internships and entry-level opportunities for students and freshers across India.',
      employmentType: 'INTERN',
      companyName: 'CareerPilot Partner Network',
      companyUrl: BASE_URL,
      jobLocation: 'India',
      postingDate: new Date().toISOString()
    })
  },

  // EXAM CALENDAR
  '/exam-calendar': {
    title: 'Exam Calendar 2025 | JEE, NEET, CAT, GATE, UPSC Dates',
    description: 'All important exam dates for JEE, NEET, CAT, GATE, CLAT, UPSC, NIFT, NDA 2025. Registration deadlines, exam schedule, and result dates in one place.',
    keywords: [
      'exam calendar 2025',
      'jee main exam dates',
      'neet 2025 schedule',
      'cat 2025 registration',
      'gate 2025 exam date',
      'entrance exam dates india',
      'competitive exam schedule 2025'
    ],
    ogImage: `${BASE_URL}/og-image-papers.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/exam-calendar`,
    onPage: {
      h1: 'Exam Calendar 2025 — All Indian Entrance Exam Dates',
      h2: [
        'Engineering Entrance Exams: JEE Main, JEE Advanced, BITSAT, GATE',
        'Medical Entrance Exams: NEET-UG, AIIMS PG',
        'Management and Law: CAT, XAT, CLAT, CUET',
        'Design, Defence, Civil Services, and Banking Exams'
      ],
      primaryKeyword: 'exam calendar 2025',
      lsiKeywords: ['jee main exam dates', 'neet 2025 schedule', 'entrance exam dates india']
    }
  },

  // PAPER REQUEST BOARD — route in App.tsx is /paper-requests (not /papers/requests)
  '/paper-requests': {
    title: 'Paper Request Board | Vote for Question Papers You Need',
    description: 'Request and vote for missing question papers. Community-driven upvoting ensures the most-needed JEE, NEET, GATE, CAT papers get uploaded first.',
    keywords: [
      'request question papers',
      'paper request board',
      'upvote question paper',
      'missing exam papers',
      'jee question paper request',
      'neet paper request'
    ],
    ogImage: `${BASE_URL}/og-image-papers.png`,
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
    }
  },

  // ABOUT PAGE
  '/about': {
    title: 'About CareerPilot - Our Mission & Vision',
    description: 'Learn about CareerPilot\'s mission to democratize career guidance in India. Meet our team and discover how we\'re transforming education.',
    keywords: ['about careerpilot', 'our mission', 'company story', 'career guidance platform'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/about`
  },

  // CONTACT PAGE
  '/contact': {
    title: 'Contact CareerPilot - Get in Touch',
    description: 'Have questions? Contact our support team. We\'re here to help with queries about careers, counseling, or any service.',
    keywords: ['contact careerpilot', 'support', 'feedback', 'reach us'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/contact`
  },

  // LOGIN PAGE
  '/login': {
    title: 'Login - CareerPilot',
    description: 'Sign in to your CareerPilot account to access personalized career guidance, assessments, and saved recommendations.',
    keywords: ['login', 'sign in', 'account'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/login`,
    robots: 'noindex,nofollow'
  },

  // REGISTER PAGE — noindex: sign-up pages have no SEO value and duplicate login
  '/register': {
    title: 'Sign Up - CareerPilot',
    description: 'Create your CareerPilot account to start your personalized career journey. Get instant access to AI guidance and career tools.',
    keywords: ['register', 'sign up', 'create account'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/register`,
    robots: 'noindex,nofollow'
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
    '/universities': '/colleges',
    '/pg': '/accommodation',
    '/hostels': '/accommodation',
    '/internships': '/jobs',
    '/careers': '/jobs',
    '/home-tuition': '/home-tutors',
    '/coaching-institutes': '/coaching'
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
    '/ai-chat',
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
      robots: 'noindex,nofollow'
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
      robots: 'noindex,nofollow'
    };
  }

  if (pathForLookup.startsWith('/teachers/') && pathForLookup.split('/').length >= 3) {
    return {
      title: 'Teacher Profile - CareerPilot',
      description: 'View tutor qualifications, experience, subjects, and reviews on CareerPilot.',
      keywords: ['teacher profile', 'tutor profile', 'home tuition'],
      ogImage: `${BASE_URL}/og-image-teachers.png`,
      ogType: 'website',
      canonicalUrl: `${BASE_URL}${cleanPath}`
    };
  }

  if (pathForLookup.startsWith('/accommodation/') && pathForLookup.split('/').length >= 3) {
    return {
      title: 'PG & Hostel Detail - CareerPilot',
      description: 'View verified PG and hostel details including rent, amenities, photos, and reviews.',
      keywords: ['pg detail', 'hostel detail', 'student accommodation'],
      ogImage: `${BASE_URL}/og-image-accommodation.png`,
      ogType: 'website',
      canonicalUrl: `${BASE_URL}${cleanPath}`
    };
  }

  if (pathForLookup.startsWith('/papers/') && pathForLookup.split('/').length >= 3) {
    return {
      title: 'Question Papers - CareerPilot',
      description: 'Browse previous year papers, solved question sets, and exam practice resources.',
      keywords: ['question papers', 'previous year papers', 'exam practice'],
      ogImage: `${BASE_URL}/og-image-papers.png`,
      ogType: 'website',
      canonicalUrl: `${BASE_URL}${cleanPath}`
    };
  }

  return SEO_CONFIG[pathForLookup] || {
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
    ogImage: `${BASE_URL}/og-image-colleges.png`,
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
    ogImage: `${BASE_URL}/og-image-accommodation.png`,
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
        phone: '+91-XXXXXXXXXX',
        address: city,
        city,
        state: 'India'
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
    ogImage: `${BASE_URL}/og-image-teachers.png`,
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
