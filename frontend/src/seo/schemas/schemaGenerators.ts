import { SITE_CONFIG } from '../../config/siteConfig';

/**
 * JSON-LD Schema Generators
 * Complete, copy-paste ready structured data for CareerPilot
 */

/**
 * Organization Schema
 * Identifies CareerPilot as a company/organization
 */
export function getOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    'name': SITE_CONFIG.brandName,
    'alternateName': ['Career Pilot', 'CareerPilot AI'],
    'legalName': SITE_CONFIG.entityName,
    'url': SITE_CONFIG.baseUrl,
    'logo': `${SITE_CONFIG.baseUrl}/logo512.png`,
    'description': 'AI-powered career guidance platform for Indian students. Explore colleges, prepare for exams with solved papers, access AI guidance, and plan your career.',
    'foundingDate': '2023',
    'founder': {
      '@type': 'Person',
      'name': 'Mantu Kumar',
      'url': `${SITE_CONFIG.baseUrl}/about`,
      'sameAs': [
        'https://github.com/Mantu-09'
      ]
    },
    'areaServed': 'IN',
    'address': {
      '@type': 'PostalAddress',
      'streetAddress': SITE_CONFIG.address.line1,
      'addressLocality': SITE_CONFIG.address.city,
      'addressRegion': SITE_CONFIG.address.state,
      'postalCode': SITE_CONFIG.address.postalCode,
      'addressCountry': 'IN'
    },
    'sameAs': [
      'https://github.com/Mantu-09'
    ],
    'contactPoint': {
      '@type': 'ContactPoint',
      'telephone': SITE_CONFIG.phone,
      'contactType': 'Customer Service',
      'email': SITE_CONFIG.emails.primary,
      'areaServed': 'IN',
      'availableLanguage': 'en'
    }
  };
}

/**
 * WebSite Schema
 */
export function getWebsiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    'name': 'CareerPilot',
    'alternateName': ['Career Pilot', 'CareerPilot AI'],
    'url': 'https://careerpilot.software',
    'description': 'AI-powered career guidance platform for Indian students'
  };
}

/**
 * FAQ Schema
 * Markup for Frequently Asked Questions
 * Helps content appear in Google's People Also Ask section
 */
export function getFAQSchema(customFAQs?: { question: string; answer: string }[]) {
  // If custom FAQs are provided, use those; otherwise use default CareerPilot FAQs
  if (customFAQs && customFAQs.length > 0) {
    return {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      'mainEntity': customFAQs.map(faq => ({
        '@type': 'Question',
        'name': faq.question,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': faq.answer
        }
      }))
    };
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': 'What is CareerPilot?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'CareerPilot is an AI-powered career guidance platform designed for Indian students (Class 10 to employment). It provides personalized career recommendations, college finder with top options, exam preparation resources, and connections with counselors and tutors.'
        }
      },
      {
        '@type': 'Question',
        'name': 'How does CareerPilot AI Career Guide work?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'CareerPilot\'s AI Career Guide uses GPT-4 technology combined with Retrieval Augmented Generation (RAG) to provide personalized career guidance. Simply ask your career questions, and the AI provides recommendations based on your background, interests, and goals.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Can I find my ideal college on CareerPilot?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Yes! CareerPilot\'s College Finder database includes top colleges across India. You can filter by location, courses offered, fees, placement records, and entrance exam cutoffs. Each college profile includes contact information and links to admission portals.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Is CareerPilot assessment test accurate?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'CareerPilot\'s psychometric assessment is AI-powered and based on established career assessment methodologies. It evaluates your skills, interests, and personality to recommend suitable career paths. Results include actionable insights and preparation strategies.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Can I find home tutors and coaching institutes on CareerPilot?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Yes, CareerPilot has a comprehensive Teacher Directory and Home Tuition Finder. Browse qualified tutors and coaching institutes filtered by subject, location, qualifications, and student reviews. Connect directly for tuition sessions.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Does CareerPilot help with entrance exam preparation?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Yes! CareerPilot provides resources for JEE, NEET, CUET, GATE, CAT, and UPSC preparation. Features include previous year question papers, study planners, coaching institute finder, and personalized preparation strategies through the AI Career Guide.'
        }
      },
      {
        '@type': 'Question',
        'name': 'How can I find student accommodation on CareerPilot?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'CareerPilot\'s FindPG feature helps you find student accommodation, hostels, and paying guest options across India. Filter by price, amenities, location, and read reviews from other students before booking.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Can I find roommates on CareerPilot?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Yes! CareerPilot\'s RentMate feature uses AI-powered matching to connect compatible roommates. Create a profile with your preferences, lifestyle, and budget, and get matched with ideal living partners.'
        }
      },
      {
        '@type': 'Question',
        'name': 'How does the Study Planner help?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'CareerPilot\'s Smart Study Planner creates personalized study schedules based on your exams, subjects, and available time. Track progress, stay motivated, and optimize your preparation with AI-powered insights.'
        }
      },
      {
        '@type': 'Question',
        'name': 'How can I talk to a career counselor on CareerPilot?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'CareerPilot\'s Counselor Connect feature lets you book sessions with experienced career counselors. Get expert guidance on college selection, career choices, entrance exam strategies, and personalized roadmaps for your future.'
        }
      }
    ]
  };
}

/**
 * Breadcrumb List Schema
 * For nested pages like /colleges/Maharashtra/Mumbai/IIT-Bombay
 */
export function getBreadcrumbSchema(breadcrumbs: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': breadcrumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      'position': index + 1,
      'name': crumb.name,
      'item': crumb.url
    }))
  };
}

/**
 * EducationalOrganization Schema
 * Identifies CareerPilot as an educational platform
 */
export function getEducationalOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    'name': 'CareerPilot',
    'url': 'https://careerpilot.software',
    'logo': 'https://careerpilot.software/logo512.png',
    'description': 'AI-powered career guidance and educational resource platform for Indian students',
    'foundingDate': '2023',
    'areaServed': [
      {
        '@type': 'Country',
        'name': 'IN'
      }
    ],
    'educationalLevel': [
      'Class 10',
      'Class 12',
      'Undergraduate',
      'Graduate'
    ],
    'sameAs': [
      'https://github.com/Mantu-09'
    ]
  };
}

/**
 * JobPosting Schema
 * For the Jobs & Internships section
 */
export function getJobPostingSchema(jobData: {
  title: string;
  description: string;
  employmentType: 'FULL_TIME' | 'PART_TIME' | 'CONTRACTOR' | 'TEMPORARY' | 'INTERN' | 'SEASONAL';
  companyName: string;
  companyUrl?: string;
  companyLogo?: string;
  jobLocation: string;
  salary?: number;
  salaryCurrency?: string;
  salaryPeriod?: 'YEAR' | 'MONTH' | 'WEEK' | 'DAY' | 'HOUR';
  postingDate?: string;
  validUntilDate?: string;
  experienceRequired?: string;
  educationRequired?: string;
  skills?: string[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    'title': jobData.title,
    'description': jobData.description,
    'employmentType': jobData.employmentType,
    'hiringOrganization': {
      '@type': 'Organization',
      'name': jobData.companyName,
      ...(jobData.companyUrl && { 'url': jobData.companyUrl }),
      ...(jobData.companyLogo && { 'logo': jobData.companyLogo })
    },
    'jobLocation': {
      '@type': 'Place',
      'address': {
        '@type': 'PostalAddress',
        'addressCountry': 'IN',
        'addressLocality': jobData.jobLocation
      }
    },
    ...(jobData.salary && {
      'baseSalary': {
        '@type': 'PriceSpecification',
        'priceCurrency': jobData.salaryCurrency || 'INR',
        'price': jobData.salary,
        'priceValidUntil': jobData.validUntilDate,
        'pricePeriod': jobData.salaryPeriod || 'YEAR'
      }
    }),
    ...(jobData.postingDate && { 'datePosted': jobData.postingDate }),
    'validUntil': jobData.validUntilDate || new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
    ...(jobData.experienceRequired && { 'experienceRequirements': jobData.experienceRequired }),
    ...(jobData.educationRequired && { 'educationRequirements': jobData.educationRequired }),
    ...(jobData.skills && { 'applicantLocationRequirements': jobData.skills })
  };
}

/**
 * Course Schema
 * For the Study Planner and course-related content
 */
export function getCourseSchema(courseData: {
  name: string;
  description: string;
  provider: string;
  duration?: string;
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced';
  instructor?: string;
  learningOutcomes?: string[];
  prerequisites?: string[];
  targetAudience?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    'name': courseData.name,
    'description': courseData.description,
    'provider': {
      '@type': 'Organization',
      'name': courseData.provider,
      'url': 'https://careerpilot.software'
    },
    ...(courseData.duration && { 'duration': courseData.duration }),
    ...(courseData.difficulty && { 'educationLevel': courseData.difficulty }),
    ...(courseData.instructor && { 'instructor': courseData.instructor }),
    ...(courseData.learningOutcomes && {
      'learningResource': courseData.learningOutcomes.map(outcome => ({
        '@type': 'LearningResource',
        'name': outcome
      }))
    }),
    ...(courseData.prerequisites && {
      'prerequisites': courseData.prerequisites.join(', ')
    }),
    ...(courseData.targetAudience && {
      'audience': {
        '@type': 'Audience',
        'audienceType': courseData.targetAudience
      }
    })
  };
}

/**
 * College/EducationalOrganization Schema
 * For individual college pages
 */
export function getCollegeSchema(collegeData: {
  name: string;
  url: string;
  location: string;
  city: string;
  state: string;
  phone?: string;
  email?: string;
  logo?: string;
  established?: string;
  type?: string; // e.g., 'Engineering', 'Medical', 'Arts'
  affiliatedBody?: string;
  courses?: string[];
  avgFees?: number;
  placements?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollegeOrUniversity',
    'name': collegeData.name,
    'url': collegeData.url,
    'description': `${collegeData.name} in ${collegeData.city}, ${collegeData.state}. Admission, fees, placements, and more.`,
    'address': {
      '@type': 'PostalAddress',
      'streetAddress': collegeData.location,
      'addressLocality': collegeData.city,
      'addressRegion': collegeData.state,
      'addressCountry': 'IN'
    },
    ...(collegeData.phone && { 'telephone': collegeData.phone }),
    ...(collegeData.email && { 'email': collegeData.email }),
    ...(collegeData.logo && { 'image': collegeData.logo }),
    ...(collegeData.established && { 'founded': collegeData.established }),
    ...(collegeData.type && { 'educationalLevel': collegeData.type }),
    ...(collegeData.affiliatedBody && { 'accreditationBody': collegeData.affiliatedBody }),
    ...(collegeData.courses && {
      'program': collegeData.courses.map(course => ({
        '@type': 'Program',
        'name': course
      }))
    })
  };
}

/**
 * LocalBusiness Schema
 * For PG/accommodation and tutoring services
 */
export function getLocalBusinessSchema(businessData: {
  name: string;
  type: 'PG' | 'Tutor' | 'CoachingCentre';
  url: string;
  phone?: string;
  address?: string;
  city: string;
  state?: string;
  priceRange?: string;
  rating?: number;
  reviewCount?: number;
  image?: string;
}) {
  const validPhone = businessData.phone && !businessData.phone.includes('XXXX') ? businessData.phone : undefined;
  const validRegion = businessData.state && businessData.state !== 'India' ? businessData.state : undefined;
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    'name': businessData.name,
    'url': businessData.url,
    ...(validPhone && { 'telephone': validPhone }),
    'address': {
      '@type': 'PostalAddress',
      ...(businessData.address && { 'streetAddress': businessData.address }),
      'addressLocality': businessData.city,
      ...(validRegion && { 'addressRegion': validRegion }),
      'addressCountry': 'IN'
    },
    ...(businessData.priceRange && { 'priceRange': businessData.priceRange }),
    ...(businessData.rating && {
      'aggregateRating': {
        '@type': 'AggregateRating',
        'ratingValue': businessData.rating,
        'reviewCount': businessData.reviewCount || 0
      }
    }),
    ...(businessData.image && { 'image': businessData.image })
  };
}

/**
 * Person Schema
 * For teacher/counselor profiles
 */
export function getPersonSchema(personData: {
  name: string;
  description: string;
  url: string;
  expertise?: string[];
  qualifications?: string[];
  experience?: string;
  image?: string;
  location?: string;
  phone?: string;
  email?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    'name': personData.name,
    'description': personData.description,
    'url': personData.url,
    ...(personData.expertise && { 'expertise': personData.expertise }),
    ...(personData.qualifications && { 'knows': personData.qualifications }),
    ...(personData.experience && { 'jobTitle': personData.experience }),
    ...(personData.image && { 'image': personData.image }),
    ...(personData.location && {
      'address': {
        '@type': 'PostalAddress',
        'addressLocality': personData.location,
        'addressCountry': 'IN'
      }
    }),
    ...(personData.phone && { 'telephone': personData.phone }),
    ...(personData.email && { 'email': personData.email })
  };
}

/**
 * AggregateOffer Schema
 * For service offerings with multiple options
 */
export function getAggregateOfferSchema(offerData: {
  name: string;
  description: string;
  priceLow?: number;
  priceHigh?: number;
  priceCurrency?: string;
  availability?: 'InStock' | 'OutOfStock' | 'OnOrder' | 'PreOrder';
  url?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'AggregateOffer',
    'name': offerData.name,
    'description': offerData.description,
    ...(offerData.priceLow && {
      'priceLow': offerData.priceLow,
      'priceHigh': offerData.priceHigh,
      'priceCurrency': offerData.priceCurrency || 'INR'
    }),
    ...(offerData.availability && { 'availability': offerData.availability }),
    ...(offerData.url && { 'url': offerData.url })
  };
}

/**
 * ItemList Schema
 * For listing pages like jobs, colleges, notes, teachers
 * Helps Google show list-style rich results
 */
export function getItemListSchema(items: { name: string; url: string; position: number; description?: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    'itemListElement': items.map(item => ({
      '@type': 'ListItem',
      'position': item.position,
      'name': item.name,
      'url': item.url,
      ...(item.description && { 'description': item.description })
    }))
  };
}

/**
 * HowTo Schema
 * For step-by-step guides (e.g., 'How to find college', 'How to prepare for JEE')
 * Triggers rich how-to results in Google
 */
export function getHowToSchema(data: {
  name: string;
  description: string;
  steps: { name: string; text: string; url?: string }[];
  totalTime?: string; // ISO 8601 duration e.g. 'PT30M'
  estimatedCost?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    'name': data.name,
    'description': data.description,
    ...(data.totalTime && { 'totalTime': data.totalTime }),
    ...(data.estimatedCost && { 'estimatedCost': { '@type': 'MonetaryAmount', 'currency': 'INR', 'value': data.estimatedCost } }),
    'step': data.steps.map((step, idx) => ({
      '@type': 'HowToStep',
      'position': idx + 1,
      'name': step.name,
      'text': step.text,
      ...(step.url && { 'url': step.url })
    }))
  };
}

/**
 * SoftwareApplication Schema
 * Marks CareerPilot as a SoftwareApplication for app-like rich results
 */
export function getSoftwareApplicationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    'name': 'CareerPilot',
    'operatingSystem': 'Web, Android, iOS',
    'applicationCategory': 'EducationApplication',
    'offers': {
      '@type': 'Offer',
      'price': '0',
      'priceCurrency': 'INR'
    },
    'description': 'AI-powered career guidance platform for Indian students. Find colleges, tutors, jobs, and plan your career.',
    'url': 'https://careerpilot.software',
    'screenshot': 'https://careerpilot.software/og-image-default.png',
    'featureList': [
      'AI Career Guidance',
      'College Finder',
      'Psychometric Assessment',
      'Jobs and Internships',
      'Previous Year Papers',
      'Home Tutor Finder',
      'Career Guidance',
      'Student Accommodation Finder'
    ]
  };
}

/**
 * Event Schema — for Exam Calendar page
 * Marks each exam date as an Event for Google to surface
 */
export function getExamEventSchema(examData: {
  name: string;
  description: string;
  startDate: string; // ISO 8601
  endDate?: string;
  location?: string;
  organizer?: string;
  url?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    'name': examData.name,
    'description': examData.description,
    'startDate': examData.startDate,
    ...(examData.endDate && { 'endDate': examData.endDate }),
    'eventStatus': 'https://schema.org/EventScheduled',
    'eventAttendanceMode': 'https://schema.org/OfflineEventAttendanceMode',
    'location': {
      '@type': 'Place',
      'name': examData.location || 'Exam Centers Across India',
      'address': { '@type': 'PostalAddress', 'addressCountry': 'IN' }
    },
    ...(examData.organizer && {
      'organizer': { '@type': 'Organization', 'name': examData.organizer }
    }),
    ...(examData.url && { 'url': examData.url })
  };
}

/**
 * Article Schema
 * For informational guides, exam hubs, and comprehensive educational articles
 */
export function getArticleSchema(articleData: {
  headline: string;
  description: string;
  url: string;
  datePublished: string;
  dateModified: string;
  authorName?: string;
  authorType?: 'Person' | 'Organization';
  authorUrl?: string;
  authorSameAs?: string[];
  publisherName?: string;
  image?: string;
}) {
  const authorType = articleData.authorType || 'Organization';
  const authorObj: Record<string, any> = {
    '@type': authorType,
    'name': articleData.authorName || (authorType === 'Person' ? 'Mantu Kumar' : 'CareerPilot Editorial Team'),
    'url': articleData.authorUrl || (authorType === 'Person' ? 'https://careerpilot.software/about' : 'https://careerpilot.software')
  };
  if (Array.isArray(articleData.authorSameAs) && articleData.authorSameAs.length > 0) {
    authorObj.sameAs = articleData.authorSameAs;
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    'headline': articleData.headline,
    'description': articleData.description,
    'url': articleData.url,
    'datePublished': articleData.datePublished,
    'dateModified': articleData.dateModified,
    'mainEntityOfPage': {
      '@type': 'WebPage',
      '@id': articleData.url
    },
    'author': authorObj,
    'publisher': {
      '@type': 'Organization',
      'name': articleData.publisherName || 'CareerPilot',
      'url': 'https://careerpilot.software',
      'logo': {
        '@type': 'ImageObject',
        'url': 'https://careerpilot.software/logo512.png'
      }
    },
    'image': articleData.image || 'https://careerpilot.software/og-image-default.png'
  };
}

/**
 * WebPage Schema with explicit dateModified for legal & policy pages
 */
export function getWebPageSchema(pageData: {
  name: string;
  description: string;
  url: string;
  dateModified: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    'name': pageData.name,
    'description': pageData.description,
    'url': pageData.url,
    'dateModified': pageData.dateModified,
    'inLanguage': 'en-IN',
    'publisher': {
      '@type': 'Organization',
      'name': 'CareerPilot',
      'url': 'https://careerpilot.software'
    }
  };
}


