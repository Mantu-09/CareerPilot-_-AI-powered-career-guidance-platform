/**
 * Post-build script for CRA performance optimization + SEO prerendering.
 *
 * Step 1 — Performance: CRA automatically injects CSS as render-blocking
 *   <link rel="stylesheet">. This converts it to non-blocking loading.
 *
 * Step 2 — SEO Prerendering: Generates static per-route index.html files
 *   with correct <title>, <meta name="description">, <link rel="canonical">
 *   and og: tags baked in. Googlebot reads these without executing JS.
 *   Each public route gets: build/<route>/index.html
 */
const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://careerpilot.software';
const buildDir = path.join(__dirname, 'build');
const indexPath = path.join(buildDir, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

console.log('🔧 Post-build: Optimizing index.html for mobile performance...');

// 1. Convert blocking CSS to async loading pattern
const cssLinkRegex = /<link href="(\/static\/css\/[^"]+)" rel="stylesheet">/g;
let cssMatches = html.match(cssLinkRegex);
if (cssMatches) {
  cssMatches.forEach(match => {
    const hrefMatch = match.match(/href="([^"]+)"/);
    if (hrefMatch) {
      const href = hrefMatch[1];
      const asyncCss = `<link rel="preload" href="${href}" as="style" onload="this.onload=null;this.rel='stylesheet'"><noscript><link rel="stylesheet" href="${href}"></noscript>`;
      html = html.replace(match, asyncCss);
      console.log(`  ✅ Made CSS non-blocking: ${href}`);
    }
  });
}

// 2. Remove any GA4 script tags that CRA might inject in <head>
const ga4ScriptRegex = /<script defer="defer" src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=[^"]+"><\/script>/g;
let ga4Matches = html.match(ga4ScriptRegex);
if (ga4Matches) {
  ga4Matches.forEach(match => {
    html = html.replace(match, '');
    console.log('  ✅ Removed GA4 defer script from head (handled in body)');
  });
}

// 3. Remove Google Fonts preload/stylesheet links if they sneak back in
const fontLinkRegex = /<link[^>]*href="https:\/\/fonts\.googleapis\.com[^>]*>/g;
let fontMatches = html.match(fontLinkRegex);
if (fontMatches) {
  fontMatches.forEach(match => {
    html = html.replace(match, '');
    console.log('  ✅ Removed Google Fonts link from head');
  });
}

// 4. Remove <noscript> Google Fonts fallback
const noscriptFontRegex = /<noscript><link[^>]*href="https:\/\/fonts\.googleapis\.com[^>]*><\/noscript>/g;
let noscriptMatches = html.match(noscriptFontRegex);
if (noscriptMatches) {
  noscriptMatches.forEach(match => {
    html = html.replace(match, '');
    console.log('  ✅ Removed noscript Google Fonts fallback');
  });
}

// 5. Remove dns-prefetch for fonts.googleapis (not needed anymore)
const dnsPrefetchRegex = /<link rel="dns-prefetch" href="https:\/\/fonts\.google[^>]*>/g;
let dnsMatches = html.match(dnsPrefetchRegex);
if (dnsMatches) {
  dnsMatches.forEach(match => {
    html = html.replace(match, '');
    console.log('  ✅ Removed dns-prefetch for Google Fonts');
  });
}

// 6. Remove preconnect for fonts.googleapis (not needed anymore)
const preconnectFontRegex = /<link rel="preconnect" href="https:\/\/fonts\.google[^>]*>/g;
let preconnectMatches = html.match(preconnectFontRegex);
if (preconnectMatches) {
  preconnectMatches.forEach(match => {
    html = html.replace(match, '');
    console.log('  ✅ Removed preconnect for Google Fonts');
  });
}

fs.writeFileSync(indexPath, html);
console.log('✅ Post-build optimization complete!');

// ─────────────────────────────────────────────────────────────────────────────
// STEP 2 — SEO PRERENDERING
// Generate static per-route index.html files with route-specific meta tags.
// Googlebot reads these directly without needing to execute JavaScript.
// ─────────────────────────────────────────────────────────────────────────────

console.log('\n🔍 Post-build: Generating static SEO files for each public route...');

const DEFAULT_OG_IMAGE = `${BASE_URL}/og-image-default.png`;

/**
 * All public indexable routes with their SEO metadata.
 * h1, bodyContent, and schema are injected into static HTML for Googlebot.
 * Keep this in sync with seoConfig.ts — this is the server-side (static) version.
 */
const PUBLIC_ROUTES = [
  {
    path: '/',
    title: 'CareerPilot | AI Career Guidance for Students',
    description: 'Get AI-powered career guidance for Indian students. Explore colleges, tutors, assessments, study plans, and jobs on one platform.',
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'AI-Powered Career Guidance for Indian Students',
    bodyContent: `
      <p>CareerPilot is India's leading AI-powered career guidance platform. We help students at every stage — from stream selection after Class 10, to college admissions, exam preparation, and first job placement.</p>
      <h2>What You Can Do on CareerPilot</h2>
      <ul>
        <li><a href="/colleges">Compare 10,000+ colleges</a> by course, fees, location, and placements</li>
        <li><a href="/counselors">Book expert career counselors</a> for personalised guidance</li>
        <li><a href="/exam-calendar">Track exam dates</a> for JEE, NEET, CAT, GATE, UPSC, and 50+ exams</li>
        <li><a href="/papers">Download previous year question papers</a> for all major Indian exams</li>
        <li><a href="/teachers">Find verified tutors</a> by subject, city, and class</li>
        <li><a href="/accommodation">Search student PGs and hostels</a> near your college</li>
        <li><a href="/jobs">Explore internships and entry-level jobs</a> for freshers</li>
        <li><a href="/coaching">Compare coaching institutes</a> for JEE, NEET, UPSC, CAT, SSC</li>
      </ul>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "EducationalOrganization",
      "name": "CareerPilot",
      "url": BASE_URL,
      "description": "AI-powered career guidance platform for Indian students",
      "areaServed": "IN",
      "sameAs": ["https://twitter.com/careerpilot_in", "https://www.linkedin.com/in/mantu-kumar2004/"]
    }
  },
  {
    path: '/colleges',
    title: 'College Finder India | Compare 10,000+ Colleges',
    description: 'Search and compare 10,000+ colleges in India by course, fees, location, placements, and admissions.',
    ogImage: `${BASE_URL}/og-image-colleges.png`,
    h1: 'Find and Compare Colleges in India',
    bodyContent: `
      <p>Search from 10,000+ colleges across India. Filter by course (engineering, medicine, law, management, arts), fees, location, placement records, and admission cut-offs.</p>
      <h2>Popular College Categories</h2>
      <ul>
        <li>IITs, NITs, and IIITs for engineering</li>
        <li>AIIMS, JIPMER, and medical colleges for NEET qualifiers</li>
        <li>IIMs, XLRI, and top MBA colleges for CAT/XAT scores</li>
        <li>NLUs and law colleges for CLAT qualifiers</li>
        <li>Central and state universities for arts and science</li>
      </ul>`,
  },
  {
    path: '/teachers',
    title: 'Teacher Directory | Find Verified Tutors Near You',
    description: 'Discover verified tutors by subject, class, and city. Compare profiles, ratings, and fees before booking.',
    ogImage: `${BASE_URL}/og-image-teachers.png`,
    h1: 'Find Verified Teachers and Tutors Near You',
    bodyContent: `
      <p>Browse CareerPilot's directory of verified teachers and tutors. Search by subject, class level, city, and teaching mode (online or home tuition). Read verified reviews and compare fees before booking.</p>
      <h2>Popular Subjects</h2>
      <ul>
        <li>Mathematics, Physics, Chemistry for Class 10–12 and JEE</li>
        <li>Biology for NEET preparation</li>
        <li>English, Hindi, and regional language tutors</li>
        <li>Computer Science and coding tutors</li>
        <li>Economics and Commerce for CA foundation</li>
      </ul>`,
  },
  {
    path: '/home-tutors',
    title: 'Home Tuition Finder | Trusted Tutors in India',
    description: 'Find trusted home tutors for school and competitive exams. Browse profiles, reviews, and pricing in your city.',
    ogImage: `${BASE_URL}/og-image-home-tutors.png`,
    h1: 'Find Trusted Home Tutors in Your City',
    bodyContent: `
      <p>Connect with trusted home tutors who come to your doorstep. Find tutors for school subjects, board exam preparation, JEE, NEET, and more. All tutors are verified and reviewed.</p>
      <h2>Why Choose Home Tuition?</h2>
      <ul>
        <li>Personalised attention in the comfort of your home</li>
        <li>Flexible scheduling around your routine</li>
        <li>Affordable rates compared to coaching centres</li>
        <li>Subject-specific expertise for focused improvement</li>
      </ul>`,
  },
  {
    path: '/counselors',
    title: 'Counselor Connect | Book Expert Career Counselors',
    description: 'Book expert career counselors for stream selection, college planning, and long-term career strategy.',
    ogImage: `${BASE_URL}/og-image-counselors.png`,
    h1: 'Book Expert Career Counselors Online',
    bodyContent: `
      <p>CareerPilot connects students with verified career counselors across India. Whether you need help with stream selection after Class 10, college planning for JEE or NEET qualifiers, or long-term career strategy — our counselors guide you at every step.</p>
      <h2>What Our Counselors Help With</h2>
      <ul>
        <li>Stream selection after Class 10 and 12 (Science, Commerce, Arts)</li>
        <li>College shortlisting for engineering, medicine, law, and management</li>
        <li>Entrance exam strategy for JEE, NEET, CLAT, CAT, UPSC</li>
        <li>Scholarship and financial aid guidance</li>
        <li>Career path planning based on psychometric assessment results</li>
        <li>Study abroad counseling — UK, US, Canada, Australia, Germany</li>
        <li>Resume building and interview preparation for freshers</li>
      </ul>
      <h2>Why Choose CareerPilot Counselors?</h2>
      <ul>
        <li>All counselors are background-verified and credentialed</li>
        <li>Book 1-on-1 sessions online from anywhere in India</li>
        <li>Affordable pricing — sessions starting from ₹299</li>
        <li>Specialised counselors for every stream and entrance exam</li>
        <li>Post-session follow-up and action plan provided</li>
      </ul>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "Service",
      "name": "Career Counseling",
      "description": "Expert career counselors for stream selection, college planning, JEE/NEET guidance, and long-term career strategy for Indian students.",
      "provider": { "@type": "Organization", "name": "CareerPilot", "url": BASE_URL },
      "areaServed": "IN",
      "serviceType": "Career Counseling",
      "url": `${BASE_URL}/counselors`,
      "offers": { "@type": "Offer", "priceCurrency": "INR", "price": "299", "availability": "https://schema.org/InStock" }
    }
  },
  {
    path: '/papers',
    title: 'Previous Year Papers | JEE, NEET, CUET, UPSC',
    description: 'Download previous year question papers for JEE, NEET, CUET, UPSC, and board exams with easy search filters.',
    ogImage: `${BASE_URL}/og-image-papers.png`,
    h1: 'Download Previous Year Question Papers',
    bodyContent: `
      <p>Access a comprehensive library of previous year question papers for all major Indian entrance exams and board exams. Download free PDFs with solutions and answer keys.</p>
      <h2>Available Papers</h2>
      <ul>
        <li>JEE Main and Advanced (2010–2024)</li>
        <li>NEET UG (2010–2024) with detailed solutions</li>
        <li>CUET UG and PG entrance papers</li>
        <li>GATE papers for all 29 branches</li>
        <li>CAT, XAT, SNAP, NMAT management entrance papers</li>
        <li>UPSC Civil Services Prelims and Mains papers</li>
        <li>CBSE, ICSE, and state board Class 10 and 12 papers</li>
      </ul>`,
  },
  {
    path: '/accommodation',
    title: 'FindPG | Student PG and Hostel Search in India',
    description: 'Search student PGs and hostels by city, budget, and amenities. Compare options and shortlist the best stay.',
    ogImage: `${BASE_URL}/og-image-accommodation.png`,
    h1: 'Find Student PGs and Hostels Near Your College',
    bodyContent: `
      <p>Search verified PGs, hostels, and student apartments near top colleges and universities across India. Filter by city, budget, gender preference, and amenities like Wi-Fi, food, and AC.</p>
      <h2>Top Cities for Student Accommodation</h2>
      <ul>
        <li>Delhi NCR — near DU, JNU, IIT Delhi, Jamia</li>
        <li>Mumbai — near IIT Bombay, Mumbai University, TISS</li>
        <li>Bengaluru — near IISc, IIM Bangalore, top IT colleges</li>
        <li>Pune — near COEP, Symbiosis, Fergusson College</li>
        <li>Chennai, Hyderabad, Kolkata, Jaipur, and more</li>
      </ul>`,
  },
  {
    path: '/jobs',
    title: 'Internships & Jobs for Students - Entry-Level Opportunities',
    description: 'Explore internships and entry-level jobs for students and freshers. Find opportunities in tech, finance, consulting, and 50+ industries.',
    ogImage: `${BASE_URL}/og-image-jobs.png`,
    h1: 'Internships and Entry-Level Jobs for Students',
    bodyContent: `
      <p>Find internships and entry-level job opportunities across India. Filter by domain, stipend, duration, location, and work mode (remote, hybrid, or on-site).</p>
      <h2>Popular Internship Categories</h2>
      <ul>
        <li>Software development and web development internships</li>
        <li>Data science and machine learning internships</li>
        <li>Marketing, content, and social media internships</li>
        <li>Finance, accounting, and investment banking internships</li>
        <li>Research and academic internships</li>
        <li>Government and PSU internship programmes</li>
      </ul>`,
  },
  {
    path: '/coaching',
    title: 'Best Coaching Institutes in India - Compare Exam Prep Centers',
    description: 'Search coaching institutes for JEE, NEET, UPSC, CAT, SSC, and more. Compare fees, batch sizes, reviews, and success records across India.',
    ogImage: `${BASE_URL}/og-image-teachers.png`,
    h1: 'Compare Coaching Institutes for JEE, NEET, UPSC, CAT',
    bodyContent: `
      <p>Find and compare the best coaching institutes near you. Read genuine student reviews, compare batch sizes, fee structures, faculty profiles, and selection records before enrolling.</p>
      <h2>Top Coaching Categories</h2>
      <ul>
        <li>JEE Main and Advanced coaching — Kota, Delhi, Hyderabad</li>
        <li>NEET UG coaching institutes across India</li>
        <li>UPSC IAS coaching in Delhi and online</li>
        <li>CAT, XAT, GMAT coaching for MBA aspirants</li>
        <li>SSC CGL, CHSL, and Banking exam coaching</li>
        <li>GATE coaching for engineering graduates</li>
      </ul>`,
  },
  {
    path: '/exam-calendar',
    title: 'Exam Calendar 2025 | JEE, NEET, CAT, GATE, UPSC Dates',
    description: 'All important exam dates for JEE, NEET, CAT, GATE, CLAT, UPSC, NIFT, NDA 2025. Registration deadlines, exam schedule, and result dates in one place.',
    ogImage: `${BASE_URL}/og-image-papers.png`,
    h1: 'Exam Calendar 2025 — All Important Exam Dates',
    bodyContent: `
      <p>Never miss an exam deadline. CareerPilot's exam calendar covers registration dates, exam schedules, admit card releases, and result announcements for 50+ major Indian competitive exams in 2025.</p>
      <h2>Key Exams Tracked</h2>
      <ul>
        <li>JEE Main — January and April sessions</li>
        <li>JEE Advanced — registration, exam, and result dates</li>
        <li>NEET UG — application, exam, and counselling dates</li>
        <li>CAT, XAT, SNAP, NMAT, IIFT for MBA admissions</li>
        <li>GATE for M.Tech and PSU recruitment</li>
        <li>UPSC Civil Services Prelims and Mains schedule</li>
        <li>CLAT, AILET for law admissions</li>
        <li>CUET for central university admissions</li>
        <li>NDA, CDS for defence services</li>
        <li>SSC CGL, CHSL, MTS examination calendar</li>
      </ul>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "Indian Competitive Exam Calendar 2025",
      "description": "Complete exam schedule for JEE, NEET, CAT, GATE, CLAT, UPSC and 50+ major Indian exams in 2025",
      "url": `${BASE_URL}/exam-calendar`,
      "numberOfItems": 12,
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "item": {
            "@context": "https://schema.org",
            "@type": "Event",
            "name": "JEE Main Session 1 2025",
            "description": "Joint Entrance Examination Main Session 1 — gateway to NITs, IIITs and CFTIs",
            "startDate": `${new Date().getFullYear()}-01-22`,
            "endDate": `${new Date().getFullYear()}-01-31`,
            "url": "https://jeemain.nta.nic.in",
            "image": `${BASE_URL}/og-image-default.png`,
            "eventAttendanceMode": "https://schema.org/OnlineEventAttendanceMode",
            "eventStatus": "https://schema.org/EventScheduled",
            "location": {
              "@type": "VirtualLocation",
              "url": "https://jeemain.nta.nic.in"
            },
            "organizer": {
              "@type": "Organization",
              "name": "National Testing Agency (NTA)",
              "url": "https://nta.ac.in"
            },
            "about": {
              "@type": "EducationalOccupationalCredential",
              "name": "B.Tech / B.E. Admission to NITs, IIITs, CFTIs"
            }
          }
        },
        {
          "@type": "ListItem",
          "position": 2,
          "item": {
            "@context": "https://schema.org",
            "@type": "Event",
            "name": "JEE Advanced 2025",
            "description": "Joint Entrance Examination Advanced — gateway to IITs. Only top 2.5 lakh JEE Main qualifiers eligible.",
            "startDate": `${new Date().getFullYear()}-05-18`,
            "url": "https://jeeadv.ac.in",
            "image": `${BASE_URL}/og-image-default.png`,
            "eventAttendanceMode": "https://schema.org/OnlineEventAttendanceMode",
            "eventStatus": "https://schema.org/EventScheduled",
            "location": {
              "@type": "VirtualLocation",
              "url": "https://jeeadv.ac.in"
            },
            "organizer": {
              "@type": "Organization",
              "name": "IIT Kanpur (JEE Advanced 2025)",
              "url": "https://jeeadv.ac.in"
            },
            "about": {
              "@type": "EducationalOccupationalCredential",
              "name": "B.Tech / B.S. Admission to IITs"
            }
          }
        },
        {
          "@type": "ListItem",
          "position": 3,
          "item": {
            "@context": "https://schema.org",
            "@type": "Event",
            "name": "NEET-UG 2025",
            "description": "National Eligibility cum Entrance Test for MBBS, BDS, AYUSH and other medical admissions in India",
            "startDate": `${new Date().getFullYear()}-05-04`,
            "url": "https://neet.nta.nic.in",
            "image": `${BASE_URL}/og-image-default.png`,
            "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
            "eventStatus": "https://schema.org/EventScheduled",
            "location": {
              "@type": "Place",
              "name": "Exam Centres Across India",
              "address": {
                "@type": "PostalAddress",
                "addressCountry": "IN"
              }
            },
            "organizer": {
              "@type": "Organization",
              "name": "National Testing Agency (NTA)",
              "url": "https://nta.ac.in"
            },
            "about": {
              "@type": "EducationalOccupationalCredential",
              "name": "MBBS / BDS / AYUSH Admission"
            }
          }
        },
        {
          "@type": "ListItem",
          "position": 4,
          "item": {
            "@context": "https://schema.org",
            "@type": "Event",
            "name": "CUET-UG 2025",
            "description": "Common University Entrance Test for admission to central universities including DU, BHU, JNU",
            "startDate": `${new Date().getFullYear()}-05-15`,
            "endDate": `${new Date().getFullYear()}-05-31`,
            "url": "https://cuet.samarth.ac.in",
            "image": `${BASE_URL}/og-image-default.png`,
            "eventAttendanceMode": "https://schema.org/OnlineEventAttendanceMode",
            "eventStatus": "https://schema.org/EventScheduled",
            "location": {
              "@type": "VirtualLocation",
              "url": "https://cuet.samarth.ac.in"
            },
            "organizer": {
              "@type": "Organization",
              "name": "National Testing Agency (NTA)",
              "url": "https://nta.ac.in"
            },
            "about": {
              "@type": "EducationalOccupationalCredential",
              "name": "Central University Undergraduate Admission"
            }
          }
        },
        {
          "@type": "ListItem",
          "position": 5,
          "item": {
            "@context": "https://schema.org",
            "@type": "Event",
            "name": "UPSC Civil Services Preliminary Exam 2025",
            "description": "First stage of UPSC Civil Services Examination for IAS, IPS, IFS and other central services",
            "startDate": `${new Date().getFullYear()}-05-25`,
            "url": "https://upsc.gov.in",
            "image": `${BASE_URL}/og-image-default.png`,
            "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
            "eventStatus": "https://schema.org/EventScheduled",
            "location": {
              "@type": "Place",
              "name": "Exam Centres Across India",
              "address": {
                "@type": "PostalAddress",
                "addressCountry": "IN"
              }
            },
            "organizer": {
              "@type": "Organization",
              "name": "Union Public Service Commission (UPSC)",
              "url": "https://upsc.gov.in"
            },
            "about": {
              "@type": "EducationalOccupationalCredential",
              "name": "IAS / IPS / IFS Civil Services"
            }
          }
        },
        {
          "@type": "ListItem",
          "position": 6,
          "item": {
            "@context": "https://schema.org",
            "@type": "Event",
            "name": "CAT 2025",
            "description": "Common Admission Test conducted by IIMs for MBA admission to top management institutes in India",
            "startDate": `${new Date().getFullYear()}-11-30`,
            "url": "https://iimcat.ac.in",
            "image": `${BASE_URL}/og-image-default.png`,
            "eventAttendanceMode": "https://schema.org/OnlineEventAttendanceMode",
            "eventStatus": "https://schema.org/EventScheduled",
            "location": {
              "@type": "VirtualLocation",
              "url": "https://iimcat.ac.in"
            },
            "organizer": {
              "@type": "Organization",
              "name": "Indian Institutes of Management (IIM)",
              "url": "https://iimcat.ac.in"
            },
            "about": {
              "@type": "EducationalOccupationalCredential",
              "name": "MBA / PGDM Admission to IIMs"
            }
          }
        },
        {
          "@type": "ListItem",
          "position": 7,
          "item": {
            "@context": "https://schema.org",
            "@type": "Event",
            "name": "GATE 2026",
            "description": "Graduate Aptitude Test in Engineering for M.Tech admission and PSU recruitment",
            "startDate": `${new Date().getFullYear() + 1}-02-01`,
            "endDate": `${new Date().getFullYear() + 1}-02-16`,
            "url": "https://gate2026.iitr.ac.in",
            "image": `${BASE_URL}/og-image-default.png`,
            "eventAttendanceMode": "https://schema.org/OnlineEventAttendanceMode",
            "eventStatus": "https://schema.org/EventScheduled",
            "location": {
              "@type": "VirtualLocation",
              "url": "https://gate2026.iitr.ac.in"
            },
            "organizer": {
              "@type": "Organization",
              "name": "IIT Roorkee (GATE 2026)",
              "url": "https://gate2026.iitr.ac.in"
            },
            "about": {
              "@type": "EducationalOccupationalCredential",
              "name": "M.Tech / PSU Recruitment"
            }
          }
        },
        {
          "@type": "ListItem",
          "position": 8,
          "item": {
            "@context": "https://schema.org",
            "@type": "Event",
            "name": "SSC CGL Tier I 2025",
            "description": "Staff Selection Commission Combined Graduate Level Tier I Examination for Group B and C posts",
            "startDate": `${new Date().getFullYear()}-09-09`,
            "endDate": `${new Date().getFullYear()}-09-27`,
            "url": "https://ssc.nic.in",
            "image": `${BASE_URL}/og-image-default.png`,
            "eventAttendanceMode": "https://schema.org/OnlineEventAttendanceMode",
            "eventStatus": "https://schema.org/EventScheduled",
            "location": {
              "@type": "VirtualLocation",
              "url": "https://ssc.nic.in"
            },
            "organizer": {
              "@type": "Organization",
              "name": "Staff Selection Commission (SSC)",
              "url": "https://ssc.nic.in"
            },
            "about": {
              "@type": "EducationalOccupationalCredential",
              "name": "Government Group B / C Positions"
            }
          }
        },
        {
          "@type": "ListItem",
          "position": 9,
          "item": {
            "@context": "https://schema.org",
            "@type": "Event",
            "name": "CBSE Class 12 Board Examinations 2025",
            "description": "Central Board of Secondary Education Class 12 board examinations across all streams",
            "startDate": `${new Date().getFullYear()}-02-15`,
            "endDate": `${new Date().getFullYear()}-04-02`,
            "url": "https://cbse.gov.in",
            "image": `${BASE_URL}/og-image-default.png`,
            "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
            "eventStatus": "https://schema.org/EventScheduled",
            "location": {
              "@type": "Place",
              "name": "CBSE Affiliated Schools Across India",
              "address": {
                "@type": "PostalAddress",
                "addressCountry": "IN"
              }
            },
            "organizer": {
              "@type": "Organization",
              "name": "Central Board of Secondary Education (CBSE)",
              "url": "https://cbse.gov.in"
            },
            "about": {
              "@type": "EducationalOccupationalCredential",
              "name": "Class 12 / Higher Secondary Certificate"
            }
          }
        },
        {
          "@type": "ListItem",
          "position": 10,
          "item": {
            "@context": "https://schema.org",
            "@type": "Event",
            "name": "CLAT 2026",
            "description": "Common Law Admission Test for admission to National Law Universities across India",
            "startDate": `${new Date().getFullYear()}-12-01`,
            "url": "https://consortiumofnlus.ac.in",
            "image": `${BASE_URL}/og-image-default.png`,
            "eventAttendanceMode": "https://schema.org/OnlineEventAttendanceMode",
            "eventStatus": "https://schema.org/EventScheduled",
            "location": {
              "@type": "VirtualLocation",
              "url": "https://consortiumofnlus.ac.in"
            },
            "organizer": {
              "@type": "Organization",
              "name": "Consortium of National Law Universities",
              "url": "https://consortiumofnlus.ac.in"
            },
            "about": {
              "@type": "EducationalOccupationalCredential",
              "name": "LLB / Law Admission at National Law Universities"
            }
          }
        }
      ]
    }
  },
  {
    path: '/paper-requests',
    title: 'Paper Request Board | Vote for Question Papers You Need',
    description: 'Request and vote for missing question papers. Community-driven upvoting ensures the most-needed JEE, NEET, GATE, CAT papers get uploaded first.',
    ogImage: `${BASE_URL}/og-image-papers.png`,
    h1: 'Request Missing Question Papers — Community Vote Board',
    bodyContent: `
      <p>Can't find the question paper you need? Submit a request on CareerPilot's Paper Request Board. Our community upvoting system ensures the most-needed papers are sourced and uploaded first.</p>
      <h2>How the Paper Request Board Works</h2>
      <ul>
        <li>Submit a request for any missing question paper — JEE, NEET, GATE, CAT, UPSC, board exams, university papers</li>
        <li>Upvote existing requests to boost their priority in the upload queue</li>
        <li>Get notified when your requested paper is uploaded</li>
        <li>Completely free — no registration required to browse or request</li>
      </ul>
      <h2>Most Frequently Requested Papers</h2>
      <ul>
        <li>JEE Main and JEE Advanced previous year papers with solutions</li>
        <li>NEET UG papers with detailed answer keys</li>
        <li>GATE papers for all 29 engineering and science branches</li>
        <li>CAT, XAT, SNAP management entrance exam papers</li>
        <li>UPSC Civil Services IAS Prelims and Mains papers</li>
        <li>State board Class 10 and Class 12 papers (CBSE, ICSE, Maharashtra, Tamil Nadu, UP Board, Rajasthan Board)</li>
        <li>University semester exam papers (DU, Mumbai University, Pune University, Anna University)</li>
      </ul>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Paper Request Board | Vote for Question Papers",
      "description": "Request and vote for missing question papers. Community-driven platform to source JEE, NEET, GATE, CAT, UPSC previous year papers.",
      "url": `${BASE_URL}/paper-requests`,
      "provider": { "@type": "Organization", "name": "CareerPilot", "url": BASE_URL },
      "breadcrumb": {
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": BASE_URL },
          { "@type": "ListItem", "position": 2, "name": "Papers", "item": `${BASE_URL}/papers` },
          { "@type": "ListItem", "position": 3, "name": "Paper Requests", "item": `${BASE_URL}/paper-requests` }
        ]
      }
    }
  },
  {
    path: '/about',
    title: 'About CareerPilot - Our Mission & Vision',
    description: "Learn about CareerPilot's mission to democratize career guidance in India. Meet our team and discover how we're transforming education.",
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'About CareerPilot — Democratising Career Guidance in India',
    bodyContent: `
      <p>CareerPilot was founded with a single mission: to make quality career guidance accessible to every student in India, regardless of their city, background, or financial situation.</p>
      <h2>Our Mission</h2>
      <p>We believe every student deserves expert guidance when making life-defining career decisions. CareerPilot brings together AI-powered tools, expert counselors, and a vast knowledge base to level the playing field.</p>`,
  },
  {
    path: '/contact',
    title: 'Contact CareerPilot - Get in Touch',
    description: "Have questions? Contact our support team. We're here to help with queries about careers, counseling, or any service.",
    ogImage: DEFAULT_OG_IMAGE,
  },
];

/**
 * Routes that must have noindex — Googlebot should be blocked from indexing these.
 */
const NOINDEX_ROUTES = [
  { path: '/login',                      title: 'Login - CareerPilot' },
  { path: '/register',                   title: 'Sign Up - CareerPilot' },
  { path: '/forgot-password',            title: 'Forgot Password - CareerPilot' },
  { path: '/reset-password',             title: 'Reset Password - CareerPilot' },
  { path: '/dashboard',                  title: 'Dashboard - CareerPilot' },
  { path: '/profile',                    title: 'Profile - CareerPilot' },
  { path: '/profile/complete',           title: 'Complete Profile - CareerPilot' },
  { path: '/settings',                   title: 'Settings - CareerPilot' },
  { path: '/study-planner',              title: 'Study Planner - CareerPilot' },
  { path: '/ai-chat',                    title: 'AI Career Guide - CareerPilot' },
  { path: '/assessment',                 title: 'Assessment - CareerPilot' },
  { path: '/assessment/take',            title: 'Take Assessment - CareerPilot' },
  { path: '/assessment/results',         title: 'Assessment Results - CareerPilot' },
  { path: '/rentmate/discover',          title: 'RentMate - CareerPilot' },
  { path: '/home-tutors/register',       title: 'Register as Tutor - CareerPilot' },
  { path: '/home-tutors/my-profile',     title: 'Tutor Profile - CareerPilot' },
  { path: '/admin/dashboard',            title: 'Admin - CareerPilot' },
  { path: '/teacher/dashboard',          title: 'Teacher Portal - CareerPilot' },
  { path: '/counselor/dashboard',        title: 'Counselor Portal - CareerPilot' },
  { path: '/pg-owner/dashboard',         title: 'PG Owner Portal - CareerPilot' },
  { path: '/accommodation/my-inquiries', title: 'My Accommodation Inquiries - CareerPilot' },
];

/**
 * Static internal links injected into each page's prerendered HTML.
 * Googlebot reads <a href> tags from static HTML without JavaScript.
 * This ensures crawl equity flows to pages that are otherwise hard to discover.
 */
const STATIC_LINKS = {
  '/': [
    { href: '/colleges',       text: 'Find and compare colleges in India' },
    { href: '/counselors',     text: 'Book expert career counselors online' },
    { href: '/exam-calendar',  text: 'View JEE, NEET, UPSC exam dates 2025' },
    { href: '/teachers',       text: 'Browse verified teachers and tutors' },
    { href: '/papers',         text: 'Download previous year question papers' },
    { href: '/paper-requests', text: 'Request missing question papers' },
    { href: '/accommodation',  text: 'Find student PG and hostel options' },
    { href: '/home-tutors',    text: 'Find trusted home tutors near you' },
    { href: '/jobs',           text: 'Explore internships and entry-level jobs' },
    { href: '/coaching',       text: 'Compare coaching institutes in India' },
    { href: '/about',          text: 'About CareerPilot' },
    { href: '/contact',        text: 'Contact us' },
  ],
  '/colleges': [
    { href: '/counselors',     text: 'Talk to a career counselor online' },
    { href: '/exam-calendar',  text: 'Check upcoming entrance exam dates' },
    { href: '/papers',         text: 'Practice with previous year papers' },
    { href: '/accommodation',  text: 'Find PG near your shortlisted college' },
    { href: '/jobs',           text: 'Explore internships for college students' },
  ],
  '/papers': [
    { href: '/exam-calendar',  text: 'Check upcoming exam dates and schedules' },
    { href: '/paper-requests', text: 'Request papers missing from our library' },
    { href: '/teachers',       text: 'Find tutors for weak topics' },
    { href: '/counselors',     text: 'Get personalised exam strategy from counselors' },
  ],
  '/teachers': [
    { href: '/home-tutors',    text: 'Find home tuition in your city' },
    { href: '/exam-calendar',  text: 'Never miss an exam registration deadline' },
    { href: '/counselors',     text: 'Combine tutoring with career counseling' },
    { href: '/paper-requests', text: 'Request missing question papers' },
  ],
  '/home-tutors': [
    { href: '/teachers',       text: 'Explore the full teacher directory' },
    { href: '/exam-calendar',  text: 'Check JEE, NEET, board exam schedules' },
    { href: '/counselors',     text: 'Book a career counseling session' },
    { href: '/paper-requests', text: 'Request papers for your target exam' },
  ],
  '/accommodation': [
    { href: '/colleges',       text: 'Explore colleges near your stay' },
    { href: '/counselors',     text: 'Get career guidance from experts' },
    { href: '/exam-calendar',  text: 'Check exam dates while planning your move' },
  ],
  '/jobs': [
    { href: '/counselors',     text: 'Get career guidance from expert counselors' },
    { href: '/exam-calendar',  text: 'Check exam and placement test dates' },
    { href: '/colleges',       text: 'Explore colleges for skill upgrades' },
  ],
  '/coaching': [
    { href: '/exam-calendar',  text: 'Check exam dates for your target exam' },
    { href: '/papers',         text: 'Download papers for exam practice' },
    { href: '/counselors',     text: 'Get personalised career guidance' },
    { href: '/paper-requests', text: 'Request papers for your coaching exam' },
  ],
  '/about': [
    { href: '/counselors',     text: 'Book a career counseling session' },
    { href: '/colleges',       text: 'Find and compare colleges' },
    { href: '/contact',        text: 'Contact CareerPilot' },
  ],
  '/contact': [
    { href: '/about',          text: 'About CareerPilot' },
    { href: '/counselors',     text: 'Book a career counseling session' },
    { href: '/colleges',       text: 'Find and compare colleges' },
  ],
  '/exam-calendar': [
    { href: '/papers',         text: 'Download previous year question papers' },
    { href: '/paper-requests', text: 'Request papers not yet in our library' },
    { href: '/teachers',       text: 'Find subject experts and tutors' },
    { href: '/counselors',     text: 'Get expert career and exam guidance' },
    { href: '/colleges',       text: 'Compare colleges accepting your exam score' },
  ],
  '/paper-requests': [
    { href: '/papers',         text: 'Browse available question papers' },
    { href: '/exam-calendar',  text: 'View all upcoming exam dates' },
    { href: '/teachers',       text: 'Find tutors for your target exam' },
    { href: '/counselors',     text: 'Get personalized exam prep guidance' },
  ],
  '/counselors': [
    { href: '/exam-calendar',  text: 'Plan around upcoming exam dates' },
    { href: '/colleges',       text: 'Explore college admission pathways' },
    { href: '/paper-requests', text: 'Request question papers for exam prep' },
    { href: '/jobs',           text: 'Track job and internship opportunities' },
  ],
};

/**
 * Build a static HTML nav block for a given route.
 * These <a> tags are in the raw HTML body — Googlebot reads them without JS.
 */
function buildStaticLinksHtml(routePath) {
  const links = STATIC_LINKS[routePath];
  if (!links || links.length === 0) return '';
  const items = links
    .map(l => `    <a href="${l.href}" style="display:inline-block;margin:0 12px 8px 0;font-size:14px;color:#6366f1;text-decoration:none">${l.text}</a>`)
    .join('\n');
  return `
<nav id="seo-internal-links" aria-label="Related pages" style="padding:20px 16px;background:#f8fafc;border-top:1px solid #e2e8f0">
  <p style="margin:0 0 10px;font-size:12px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.05em">Explore CareerPilot</p>
${items}
</nav>`;
}

/**
 * Inject route-specific meta tags into the base index.html.
 * Replaces the generic shell tags with per-page values.
 */
function buildRouteHtml(baseHtml, route, noindex = false) {
  const canonical = route.path === '/' ? BASE_URL + '/' : BASE_URL + route.path;
  const ogImage = route.ogImage || DEFAULT_OG_IMAGE;

  let out = baseHtml;

  // Replace <title>
  out = out.replace(
    /<title>[^<]*<\/title>/,
    `<title>${route.title}</title>`
  );

  // Replace meta description
  out = out.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${route.description}" />`
  );

  // Replace canonical
  out = out.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${canonical}" />`
  );

  // Replace og:title
  out = out.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${route.title}" />`
  );

  // Replace og:description
  out = out.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${route.description}" />`
  );

  // Replace og:url
  out = out.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:url" content="${canonical}" />`
  );

  // Replace og:image
  out = out.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:image" content="${ogImage}" />`
  );

  // Replace twitter:title
  out = out.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:title" content="${route.title}" />`
  );

  // Replace twitter:description
  out = out.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:description" content="${route.description}" />`
  );

  // Replace twitter:image
  out = out.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:image" content="${ogImage}" />`
  );

  // Add/replace robots meta
  if (noindex) {
    // Remove existing robots tag and insert noindex
    out = out.replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/g, '');
    out = out.replace('</head>', `  <meta name="robots" content="noindex,nofollow" />\n</head>`);
  }

  // Inject page-specific JSON-LD schema into <head> (public pages only)
  if (!noindex && route.schema) {
    const schemaTag = `<script type="application/ld+json">${JSON.stringify(route.schema, null, 2)}</script>`;
    out = out.replace('</head>', `${schemaTag}\n</head>`);
  }

  // Inject page-specific h1 + body content into static HTML (public pages only)
  // This gives Googlebot unique, keyword-rich content per route without needing JS.
  if (!noindex && (route.h1 || route.bodyContent)) {
    const h1Tag = route.h1
      ? `<h1 style="font-size:28px;font-weight:800;color:#111827;margin:0 0 12px;line-height:1.3">${route.h1}</h1>`
      : '';
    const bodySection = `
<section id="seo-page-content" aria-label="Page overview" style="padding:32px 16px 24px;max-width:860px;margin:0 auto;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#374151;line-height:1.7">
  ${h1Tag}
  <div style="font-size:15px">${route.bodyContent || ''}</div>
</section>`;
    out = out.replace('</body>', `${bodySection}\n</body>`);
  }

  // Inject static internal links nav before </body> (public pages only)
  if (!noindex) {
    const staticNav = buildStaticLinksHtml(route.path);
    if (staticNav) {
      out = out.replace('</body>', `${staticNav}\n</body>`);
    }
  }

  return out;
}

// Write the updated base index.html first
const baseHtml = fs.readFileSync(indexPath, 'utf8');

// Generate public route HTML files
for (const route of PUBLIC_ROUTES) {
  if (route.path === '/') continue; // root index.html already exists
  const routeDir = path.join(buildDir, route.path);
  fs.mkdirSync(routeDir, { recursive: true });
  const routeHtml = buildRouteHtml(baseHtml, route, false);
  fs.writeFileSync(path.join(routeDir, 'index.html'), routeHtml);
  console.log(`  ✅ Generated: build${route.path}/index.html  —  "${route.title}"`);
}

// Generate noindex HTML files for protected routes
for (const route of NOINDEX_ROUTES) {
  const routeDir = path.join(buildDir, route.path);
  fs.mkdirSync(routeDir, { recursive: true });
  const routeHtml = buildRouteHtml(baseHtml, route, true);
  fs.writeFileSync(path.join(routeDir, 'index.html'), routeHtml);
  console.log(`  🔒 Generated noindex: build${route.path}/index.html`);
}

// Update the root index.html canonical to use trailing slash
const rootRoute = PUBLIC_ROUTES.find(r => r.path === '/');
const rootHtml = buildRouteHtml(baseHtml, rootRoute, false);
fs.writeFileSync(indexPath, rootHtml);
console.log(`  ✅ Updated root: build/index.html  —  "${rootRoute.title}"`);

console.log('\n✅ SEO prerendering complete! Static HTML generated for all public routes.\n');

