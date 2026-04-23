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
}

const BASE_URL = process.env.REACT_APP_BASE_URL || 'https://careerpilot.software';
const DEFAULT_OG_IMAGE = `${BASE_URL}/og-image-default.png`;

export const SEO_CONFIG: Record<string, SEOMetadata> = {
  // HOME PAGE
  '/': {
    title: 'CareerPilot - AI Career Guidance for Indian Students',
    description: 'Get personalized career guidance powered by AI. Discover colleges, prepare for exams (JEE, NEET, CUET), find tutors, and plan your future with CareerPilot.',
    keywords: [
      'career guidance for students',
      'career counseling india',
      'college finder india',
      'jee neet preparation',
      'career planning',
      'ai career advisor',
      'career assessment test',
      'study planner app'
    ],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: BASE_URL,
    schema: [
      getWebsiteSchema(),
      getOrganizationSchema(),
      getEducationalOrganizationSchema(),
      getFAQSchema()
    ]
  },

  // COLLEGE FINDER PAGE
  '/colleges': {
    title: 'Find Best Colleges in India - 10,000+ Options',
    description: 'Search and compare 10,000+ colleges across India. Filter by location, course, fees, and placement records. Get admission requirements, cutoffs, and contact details.',
    keywords: [
      'colleges in india',
      'best engineering colleges',
      'medical colleges india',
      'college comparison',
      'college admission',
      'college cutoff marks',
      'college fees',
      'college placement'
    ],
    ogImage: `${BASE_URL}/og-image-colleges.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/colleges`,
    schema: getBreadcrumbSchema([
      { name: 'Home', url: `${BASE_URL}/` },
      { name: 'College Finder', url: `${BASE_URL}/colleges` }
    ])
  },

  // AI CAREER GUIDE / CHATBOT
  '/ai-chat': {
    title: 'AI Career Guide - Ask Anything About Your Career Path',
    description: 'Chat with CareerPilot\'s AI-powered career advisor. Get personalized recommendations for careers, colleges, and preparation strategies. Available 24/7.',
    keywords: [
      'ai career advisor',
      'career guidance chatbot',
      'career counseling online',
      'career recommendations',
      'career planning tool',
      'career decision help',
      'personalized career guidance'
    ],
    ogImage: `${BASE_URL}/og-image-ai-chat.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/ai-chat`
  },

  // PSYCHOMETRIC ASSESSMENT
  '/assessment': {
    title: 'Career Assessment Test - Discover Your Best Career Path',
    description: 'Take our AI-powered psychometric assessment to discover your career strengths, interests, and best-fit professions. Get a personalized career roadmap.',
    keywords: [
      'career assessment test',
      'career aptitude test',
      'personality assessment',
      'career discovery',
      'career aptitude quiz',
      'career strengths test',
      'interest assessment',
      'career skills evaluation'
    ],
    ogImage: `${BASE_URL}/og-image-assessment.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/assessment`
  },

  // TEACHER DIRECTORY
  '/teachers': {
    title: 'Find Best Teachers & Coaching Institutes Near You',
    description: 'Search qualified teachers and coaching institutes in your area. Filter by subject, qualification, experience, and reviews. Connect directly for tuition.',
    keywords: [
      'teachers near me',
      'private tuition',
      'coaching institutes',
      'online tuition',
      'find teacher',
      'home tuition',
      'tutor search',
      'best coaching institutes'
    ],
    ogImage: `${BASE_URL}/og-image-teachers.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/teachers`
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
    title: 'Home Tuition Finder - Certified Tutors Near You',
    description: 'Find experienced home tutors for all subjects and classes. Browse profiles, compare rates, read reviews, and book online. Available for Class 1-12 and entrance prep.',
    keywords: [
      'home tuition',
      'home tutors',
      'private tuition at home',
      'tutors near me',
      'online home tuition',
      'tuition classes at home',
      'home teachers',
      'affordable tuition'
    ],
    ogImage: `${BASE_URL}/og-image-home-tutors.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/home-tutors`
  },

  // PREVIOUS YEAR PAPERS
  '/papers': {
    title: 'Previous Year Question Papers - Free Download',
    description: 'Download previous year question papers for JEE, NEET, CUET, GATE, UPSC, CBSE, ICSE and other competitive exams. Prepare effectively with solved solutions.',
    keywords: [
      'previous year papers',
      'question papers',
      'jee papers',
      'neet papers',
      'board exam papers',
      'solved papers',
      'practice papers',
      'exam preparation papers'
    ],
    ogImage: `${BASE_URL}/og-image-papers.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/papers`
  },

  // FIND PG (ACCOMMODATION)
  '/accommodation': {
    title: 'Find PG, Hostels & Student Accommodation',
    description: 'Search verified PG, hostels, and student accommodation. Filter by price, amenities, location, and reviews. Find safe, affordable housing for students.',
    keywords: [
      'pg near me',
      'student accommodation',
      'hostels for students',
      'pg for rent',
      'student housing',
      'pg in india',
      'paying guest accommodation',
      'hostel finder'
    ],
    ogImage: `${BASE_URL}/og-image-accommodation.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/accommodation`
  },

  // ROOMMATE MATCHING
  '/roommates': {
    title: 'Find Roommates - Smart Roommate Matching Platform',
    description: 'Find compatible roommates based on lifestyle, budget, interests, and preferences. Safe, verified profiles. Get matched with ideal living partners.',
    keywords: [
      'find roommate',
      'roommate search',
      'roommate matching',
      'flatmate finder',
      'co-living platform',
      'shared accommodation',
      'roommate community',
      'find people to live with'
    ],
    ogImage: `${BASE_URL}/og-image-roommates.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/roommates`
  },

  // STUDY PLANNER
  '/study-planner': {
    title: 'Smart Study Planner - Create Personalized Study Schedule',
    description: 'Plan your studies with AI-powered scheduling. Create custom timetables, track progress, and stay motivated. Perfect for board exams and competitive prep.',
    keywords: [
      'study planner',
      'study schedule',
      'time table maker',
      'study tracker',
      'exam preparation planner',
      'student study app',
      'homework planner',
      'revision schedule'
    ],
    ogImage: `${BASE_URL}/og-image-study-planner.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/study-planner`,
    schema: getCourseSchema({
      name: 'AI Study Planner for Competitive Exams',
      description: 'Build a personalized study schedule for JEE, NEET, CUET, UPSC, and board exams with smart daily planning.',
      provider: 'CareerPilot',
      targetAudience: 'Indian students preparing for exams'
    })
  },

  // COUNSELOR CONNECT
  '/counselors': {
    title: 'Connect with Career Counselors - Expert Guidance Online',
    description: 'Book sessions with certified career counselors. Get expert guidance on college selection, career choices, and entrance exam preparation strategies.',
    keywords: [
      'career counselor',
      'career counseling',
      'career guidance counselor',
      'online counseling',
      'college counselor',
      'career advisor',
      'professional counseling',
      'guidance counselor'
    ],
    ogImage: `${BASE_URL}/og-image-counselors.png`,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/counselors`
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
    robots: 'noindex,nofollow',
    schema: { robots: 'noindex,nofollow' }
  },

  // REGISTER PAGE
  '/register': {
    title: 'Sign Up - CareerPilot',
    description: 'Create your CareerPilot account to start your personalized career journey. Get instant access to AI guidance and career tools.',
    keywords: ['register', 'sign up', 'create account'],
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    canonicalUrl: `${BASE_URL}/register`
  }
};

/**
 * Get SEO metadata for a route
 * Falls back to default if route not found
 */
export function getSEOMetadata(pathname: string): SEOMetadata {
  const cleanPath = pathname.split('?')[0]; // Remove query params
  const aliasMap: Record<string, string> = {
    '/universities': '/colleges',
    '/pg': '/accommodation',
    '/hostels': '/accommodation',
    '/internships': '/jobs',
    '/careers': '/jobs',
    '/home-tuition': '/home-tutors',
    '/coaching-institutes': '/coaching'
  };

  const pathForLookup = aliasMap[cleanPath] || cleanPath;
  const portalPrefixes = ['/admin', '/teacher', '/counselor', '/pg-owner'];
  const protectedPrefixes = [
    '/profile',
    '/settings',
    '/forgot-password',
    '/reset-password',
    '/register',
    '/home-tutors/register',
    '/roommate/onboarding',
    '/roommate/search',
    '/roommate/matches',
    '/roommate/my-profile',
    '/roommate/profile'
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
