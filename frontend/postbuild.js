/**
 * Post-build script for CRA performance optimization + SEO prerendering.
 *
 * Step 1  Performance: CRA automatically injects CSS as render-blocking
 *   <link rel="stylesheet">. This converts it to non-blocking loading.
 *
 * Step 2  SEO Prerendering: Generates static per-route index.html files
 *   with correct <title>, <meta name="description">, <link rel="canonical">
 *   and og: tags baked in. Googlebot reads these without executing JS.
 *   Each public route gets: build/<route>/index.html
 */
const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://careerpilot.software';
const buildDir = path.join(__dirname, 'build');
const ssrBuildDir = path.join(__dirname, 'build-ssr');
const indexPath = path.join(buildDir, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

console.log('?? Post-build: Optimizing index.html for mobile performance...');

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
      console.log(`  ? Made CSS non-blocking: ${href}`);
    }
  });
}

// 2. Remove any GA4 script tags that CRA might inject in <head>
const ga4ScriptRegex = /<script defer="defer" src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=[^"]+"><\/script>/g;
let ga4Matches = html.match(ga4ScriptRegex);
if (ga4Matches) {
  ga4Matches.forEach(match => {
    html = html.replace(match, '');
    console.log('  ? Removed GA4 defer script from head (handled in body)');
  });
}

// 3. Remove Google Fonts preload/stylesheet links if they sneak back in
const fontLinkRegex = /<link[^>]*href="https:\/\/fonts\.googleapis\.com[^>]*>/g;
let fontMatches = html.match(fontLinkRegex);
if (fontMatches) {
  fontMatches.forEach(match => {
    html = html.replace(match, '');
    console.log('  ? Removed Google Fonts link from head');
  });
}

// 4. Remove <noscript> Google Fonts fallback
const noscriptFontRegex = /<noscript><link[^>]*href="https:\/\/fonts\.googleapis\.com[^>]*><\/noscript>/g;
let noscriptMatches = html.match(noscriptFontRegex);
if (noscriptMatches) {
  noscriptMatches.forEach(match => {
    html = html.replace(match, '');
    console.log('  ? Removed noscript Google Fonts fallback');
  });
}

// 5. Remove dns-prefetch for fonts.googleapis (not needed anymore)
const dnsPrefetchRegex = /<link rel="dns-prefetch" href="https:\/\/fonts\.google[^>]*>/g;
let dnsMatches = html.match(dnsPrefetchRegex);
if (dnsMatches) {
  dnsMatches.forEach(match => {
    html = html.replace(match, '');
    console.log('  ? Removed dns-prefetch for Google Fonts');
  });
}

// 6. Remove preconnect for fonts.googleapis (not needed anymore)
const preconnectFontRegex = /<link rel="preconnect" href="https:\/\/fonts\.google[^>]*>/g;
let preconnectMatches = html.match(preconnectFontRegex);
if (preconnectMatches) {
  preconnectMatches.forEach(match => {
    html = html.replace(match, '');
    console.log('  ? Removed preconnect for Google Fonts');
  });
}

fs.writeFileSync(indexPath, html);
console.log('? Post-build optimization complete!');

// -----------------------------------------------------------------------------
// STEP 2  SEO PRERENDERING
// Generate static per-route index.html files with route-specific meta tags.
// Googlebot reads these directly without needing to execute JavaScript.
// -----------------------------------------------------------------------------

console.log('\n?? Post-build: Generating static SEO files for each public route...');

const DEFAULT_OG_IMAGE = `${BASE_URL}/og-image-default.png`;

/**
 * All public indexable routes with their SEO metadata.
 * h1, bodyContent, and schema are injected into static HTML for Googlebot.
 * Keep this in sync with seoConfig.ts  this is the server-side (static) version.
 */
const PUBLIC_ROUTES = [
  {
    path: '/',
    title: 'CareerPilot | AI Career Guidance for Students',
    description: 'Get AI-powered career guidance for Indian students. Explore colleges, tutors, assessments, study plans, and jobs on one platform.',
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'AI-Powered Career Guidance for Indian Students',
    bodyContent: `
      <p>CareerPilot is India's leading AI-powered career guidance platform. We help students at every stage  from stream selection after Class 10, to college admissions, exam preparation, and first job placement.</p>
      <h2>What You Can Do on CareerPilot</h2>
      <ul>
        <li><a href="/colleges">Compare Top Colleges</a> by course, fees, location, and placements</li>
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
    noindex: true, // F4: empty until DB has data — React component self-heals via Helmet when populated
    title: 'College Finder India | Compare Top Colleges',
    description: 'Search and compare Top Colleges in India by course, fees, location, placements, and admissions.',
    ogImage: `${BASE_URL}/og-image-colleges.png`,
    h1: 'Find and Compare Colleges in India',
    bodyContent: `
      <p>Search from Top Colleges across India. Filter by course (engineering, medicine, law, management, arts), fees, location, placement records, and admission cut-offs.</p>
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
    noindex: true, // F4: empty until DB has data — React component self-heals via Helmet when populated
    title: 'Teacher Directory | Find Verified Tutors Near You',
    description: 'Discover verified tutors by subject, class, and city. Compare profiles, ratings, and fees before booking.',
    ogImage: `${BASE_URL}/og-image-teachers.png`,
    h1: 'Find Verified Teachers and Tutors Near You',
    bodyContent: `
      <p>Browse CareerPilot's directory of verified teachers and tutors. Search by subject, class level, city, and teaching mode (online or home tuition). Read verified reviews and compare fees before booking.</p>
      <h2>Popular Subjects</h2>
      <ul>
        <li>Mathematics, Physics, Chemistry for Class 1012 and JEE</li>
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
    noindex: true, // F4: empty until DB has data — React component self-heals via Helmet when populated
    title: 'Counselor Connect | Book Expert Career Counselors',
    description: 'Book expert career counselors for stream selection, college planning, and long-term career strategy.',
    ogImage: `${BASE_URL}/og-image-counselors.png`,
    h1: 'Book Expert Career Counselors Online',
    bodyContent: `
      <p>CareerPilot connects students with verified career counselors across India. Whether you need help with stream selection after Class 10, college planning for JEE or NEET qualifiers, or long-term career strategy  our counselors guide you at every step.</p>
      <h2>What Our Counselors Help With</h2>
      <ul>
        <li>Stream selection after Class 10 and 12 (Science, Commerce, Arts)</li>
        <li>College shortlisting for engineering, medicine, law, and management</li>
        <li>Entrance exam strategy for JEE, NEET, CLAT, CAT, UPSC</li>
        <li>Scholarship and financial aid guidance</li>
        <li>Career path planning based on psychometric assessment results</li>
        <li>Study abroad counseling  UK, US, Canada, Australia, Germany</li>
        <li>Resume building and interview preparation for freshers</li>
      </ul>
      <h2>Why Choose CareerPilot Counselors?</h2>
      <ul>
        <li>All counselors are background-verified and credentialed</li>
        <li>Book 1-on-1 sessions online from anywhere in India</li>
        <li>Affordable pricing  sessions starting from ?299</li>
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
        <li>JEE Main and Advanced (20102024)</li>
        <li>NEET UG (20102024) with detailed solutions</li>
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
        <li>Delhi NCR  near DU, JNU, IIT Delhi, Jamia</li>
        <li>Mumbai  near IIT Bombay, Mumbai University, TISS</li>
        <li>Bengaluru  near IISc, IIM Bangalore, top IT colleges</li>
        <li>Pune  near COEP, Symbiosis, Fergusson College</li>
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
        <li>JEE Main and Advanced coaching  Kota, Delhi, Hyderabad</li>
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
    h1: 'Exam Calendar 2025  All Important Exam Dates',
    bodyContent: `
      <p>Never miss an exam deadline. CareerPilot's exam calendar covers registration dates, exam schedules, admit card releases, and result announcements for 50+ major Indian competitive exams in 2025.</p>
      <h2>Key Exams Tracked</h2>
      <ul>
        <li>JEE Main  January and April sessions</li>
        <li>JEE Advanced  registration, exam, and result dates</li>
        <li>NEET UG  application, exam, and counselling dates</li>
        <li>CAT, XAT, SNAP, NMAT, IIFT for MBA admissions</li>
        <li>GATE for M.Tech and PSU recruitment</li>
        <li>UPSC Civil Services Prelims and Mains schedule</li>
        <li>CLAT, AILET for law admissions</li>
        <li>CUET for central university admissions</li>
        <li>NDA, CDS for defence services</li>
        <li>SSC CGL, CHSL, MTS examination calendar</li>
      </ul>`,
    schema: [
      {
        "@context": "https://schema.org",
        "@type": "Event",
        "name": "JEE Main Session 1 2026",
        "description": "Joint Entrance Examination Main Session 1  gateway to NITs, IIITs and CFTIs across India",
        "startDate": "2026-01-22",
        "endDate": "2026-01-31",
        "eventAttendanceMode": "https://schema.org/OnlineEventAttendanceMode",
        "eventStatus": "https://schema.org/EventScheduled",
        "url": "https://jeemain.nta.nic.in",
        "image": "https://careerpilot.software/og-image-default.png",
        "location": { "@type": "VirtualLocation", "url": "https://jeemain.nta.nic.in" },
        "organizer": { "@type": "Organization", "name": "National Testing Agency (NTA)", "url": "https://nta.ac.in" },
        "offers": {
          "@type": "Offer",
          "url": "https://jeemain.nta.nic.in",
          "name": "Register for JEE Main 2026",
          "price": "0",
          "priceCurrency": "INR",
          "availability": "https://schema.org/InStock"
        }
      },
      {
        "@context": "https://schema.org",
        "@type": "Event",
        "name": "NEET-UG 2026",
        "description": "National Eligibility cum Entrance Test for MBBS, BDS and AYUSH medical admissions in India",
        "startDate": "2026-05-04",
        "endDate": "2026-05-04",
        "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
        "eventStatus": "https://schema.org/EventScheduled",
        "url": "https://neet.nta.nic.in",
        "image": "https://careerpilot.software/og-image-default.png",
        "location": { "@type": "Place", "name": "Exam Centres Across India", "address": { "@type": "PostalAddress", "addressCountry": "IN" } },
        "organizer": { "@type": "Organization", "name": "National Testing Agency (NTA)", "url": "https://nta.ac.in" },
        "offers": {
          "@type": "Offer",
          "url": "https://neet.nta.nic.in",
          "name": "Register for NEET-UG 2026",
          "price": "0",
          "priceCurrency": "INR",
          "availability": "https://schema.org/InStock"
        }
      },
      {
        "@context": "https://schema.org",
        "@type": "Event",
        "name": "JEE Advanced 2026",
        "description": "Joint Entrance Examination Advanced  gateway to IITs. Only top 2.5 lakh JEE Main qualifiers are eligible.",
        "startDate": "2026-05-18",
        "endDate": "2026-05-18",
        "eventAttendanceMode": "https://schema.org/OnlineEventAttendanceMode",
        "eventStatus": "https://schema.org/EventScheduled",
        "url": "https://jeeadv.ac.in",
        "image": "https://careerpilot.software/og-image-default.png",
        "location": { "@type": "VirtualLocation", "url": "https://jeeadv.ac.in" },
        "organizer": { "@type": "Organization", "name": "IIT Kanpur", "url": "https://jeeadv.ac.in" },
        "offers": {
          "@type": "Offer",
          "url": "https://jeeadv.ac.in",
          "name": "Register for JEE Advanced 2026",
          "price": "0",
          "priceCurrency": "INR",
          "availability": "https://schema.org/InStock"
        }
      },
      {
        "@context": "https://schema.org",
        "@type": "Event",
        "name": "UPSC Civil Services Preliminary Exam 2026",
        "description": "UPSC Civil Services Examination Preliminary  first stage for IAS, IPS, IFS and other All India Services",
        "startDate": "2026-05-25",
        "endDate": "2026-05-25",
        "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
        "eventStatus": "https://schema.org/EventScheduled",
        "url": "https://upsc.gov.in",
        "image": "https://careerpilot.software/og-image-default.png",
        "location": { "@type": "Place", "name": "Exam Centres Across India", "address": { "@type": "PostalAddress", "addressCountry": "IN" } },
        "organizer": { "@type": "Organization", "name": "Union Public Service Commission (UPSC)", "url": "https://upsc.gov.in" },
        "offers": {
          "@type": "Offer",
          "url": "https://upsc.gov.in",
          "name": "Apply for UPSC Civil Services 2026",
          "price": "0",
          "priceCurrency": "INR",
          "availability": "https://schema.org/InStock"
        }
      },
      {
        "@context": "https://schema.org",
        "@type": "Event",
        "name": "CAT 2026",
        "description": "Common Admission Test conducted by IIMs for MBA and PGDM admission to top management institutes in India",
        "startDate": "2026-11-30",
        "endDate": "2026-11-30",
        "eventAttendanceMode": "https://schema.org/OnlineEventAttendanceMode",
        "eventStatus": "https://schema.org/EventScheduled",
        "url": "https://iimcat.ac.in",
        "image": "https://careerpilot.software/og-image-default.png",
        "location": { "@type": "VirtualLocation", "url": "https://iimcat.ac.in" },
        "organizer": { "@type": "Organization", "name": "Indian Institutes of Management (IIM)", "url": "https://iimcat.ac.in" },
        "offers": {
          "@type": "Offer",
          "url": "https://iimcat.ac.in",
          "name": "Register for CAT 2026",
          "price": "0",
          "priceCurrency": "INR",
          "availability": "https://schema.org/InStock"
        }
      },
      {
        "@context": "https://schema.org",
        "@type": "Event",
        "name": "GATE 2027",
        "description": "Graduate Aptitude Test in Engineering for M.Tech admission and PSU recruitment across India",
        "startDate": "2027-02-01",
        "endDate": "2027-02-16",
        "eventAttendanceMode": "https://schema.org/OnlineEventAttendanceMode",
        "eventStatus": "https://schema.org/EventScheduled",
        "url": "https://gate2026.iitr.ac.in",
        "image": "https://careerpilot.software/og-image-default.png",
        "location": { "@type": "VirtualLocation", "url": "https://gate2026.iitr.ac.in" },
        "organizer": { "@type": "Organization", "name": "IIT Roorkee", "url": "https://gate2026.iitr.ac.in" },
        "offers": {
          "@type": "Offer",
          "url": "https://gate2026.iitr.ac.in",
          "name": "Register for GATE 2027",
          "price": "0",
          "priceCurrency": "INR",
          "availability": "https://schema.org/InStock"
        }
      }
    ]
  },



  {
    path: '/paper-requests',
    title: 'Paper Request Board | Vote for Question Papers You Need',
    description: 'Request and vote for missing question papers. Community-driven upvoting ensures the most-needed JEE, NEET, GATE, CAT papers get uploaded first.',
    ogImage: `${BASE_URL}/og-image-papers.png`,
    h1: 'Request Missing Question Papers  Community Vote Board',
    bodyContent: `
      <p>Can't find the question paper you need? Submit a request on CareerPilot's Paper Request Board. Our community upvoting system ensures the most-needed papers are sourced and uploaded first.</p>
      <h2>How the Paper Request Board Works</h2>
      <ul>
        <li>Submit a request for any missing question paper  JEE, NEET, GATE, CAT, UPSC, board exams, university papers</li>
        <li>Upvote existing requests to boost their priority in the upload queue</li>
        <li>Get notified when your requested paper is uploaded</li>
        <li>Completely free  no registration required to browse or request</li>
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
    h1: 'About CareerPilot  Democratising Career Guidance in India',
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
  {
    path: '/privacy',
    title: 'Privacy Policy - CareerPilot',
    description: 'Read CareerPilot\'s Privacy Policy. Learn how we collect, use, and protect your personal information, including our use of Google AdSense and cookies.',
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'Privacy Policy  CareerPilot',
    bodyContent: `<p>This Privacy Policy describes how CareerPilot collects, uses, and shares information about you when you use our platform at careerpilot.software. We are committed to transparency about our data practices.</p>
<p>We use Google AdSense (ca-pub-4743582274674079) to display advertisements. Google AdSense uses cookies to serve ads based on your prior visits. You may opt out of personalised advertising at <a href="https://www.google.com/settings/ads">Google Ad Settings</a>.</p>
<p>We collect: information you provide directly (name, email, profile data); information collected automatically (usage data, cookies, log data); and information from third-party partners (Google Analytics, Firebase, Google AdSense).</p>
<p>For privacy questions or data deletion requests, contact us at <a href="mailto:privacy@careerpilot.software">privacy@careerpilot.software</a>.</p>`,
  },
  {
    path: '/privacy-policy',
    title: 'Privacy Policy - CareerPilot',
    description: 'Read CareerPilot\'s Privacy Policy. Learn how we collect, use, and protect your personal information, including our use of Google AdSense and cookies.',
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'Privacy Policy  CareerPilot',
    bodyContent: `<p>This Privacy Policy describes how CareerPilot collects, uses, and shares information about you when you use our platform at careerpilot.software. We are committed to transparency about our data practices.</p>
<p>We use Google AdSense (ca-pub-4743582274674079) to display advertisements. Google AdSense uses cookies to serve ads based on your prior visits. You may opt out of personalised advertising at <a href="https://www.google.com/settings/ads">Google Ad Settings</a>.</p>
<p>We collect: information you provide directly (name, email, profile data); information collected automatically (usage data, cookies, log data); and information from third-party partners (Google Analytics, Firebase, Google AdSense).</p>
<p>For privacy questions or data deletion requests, contact us at <a href="mailto:privacy@careerpilot.software">privacy@careerpilot.software</a>.</p>`,
  },
  {
    path: '/terms',
    title: 'Terms of Service - CareerPilot',
    description: 'Read CareerPilot\'s Terms of Service. Understand your rights and responsibilities when using our AI-powered career guidance platform for Indian students.',
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'Terms of Service  CareerPilot',
    bodyContent: `<p>These Terms of Service govern your use of CareerPilot (careerpilot.software), an AI-powered career guidance platform for Indian students aged 16 and above.</p>
<p>CareerPilot provides career guidance, college search, teacher and counselor directory, accommodation search, handwritten notes, previous year papers, and related educational services.</p>
<p>You are responsible for maintaining the security of your account. We reserve the right to suspend accounts that violate these terms. For legal inquiries, contact us at <a href="mailto:legal@careerpilot.software">legal@careerpilot.software</a>.</p>`,
  },
  {
    path: '/disclaimer',
    title: 'Disclaimer - CareerPilot',
    description: 'Read CareerPilot\'s Disclaimer. All career guidance content is for informational purposes only. No admissions, placement, or salary outcomes are guaranteed.',
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'Disclaimer  CareerPilot',
    bodyContent: `<p>CareerPilot provides career guidance, college information, exam resources, and AI-powered tools for Indian students strictly for <strong>informational and educational purposes</strong>.</p>
<p><strong>No guarantees of outcomes:</strong> CareerPilot makes no representation or warranty regarding admission to any college, selection in any job, success in any examination, or specific salary outcomes as a result of using the platform.</p>
<p>AI-generated career roadmaps and study plans should be independently verified. Exam dates, fee structures, and institutional data should always be confirmed directly with the relevant college or examination body.</p>
<p>For questions about this disclaimer, contact <a href="mailto:support@careerpilot.software">support@careerpilot.software</a>.</p>`,
  },
  {
    path: '/cookie-policy',
    title: 'Cookie Policy - CareerPilot',
    description: 'Read CareerPilot\'s Cookie Policy. Understand what cookies and local storage we use, why, and how to manage your preferences including Google Analytics and AdSense.',
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'Cookie Policy  CareerPilot',
    bodyContent: `<p>CareerPilot uses cookies and browser local storage to provide essential functionality, analyse usage, and (with your consent) display personalised advertisements via Google AdSense.</p>
<p><strong>Essential cookies</strong> include your consent record, authentication tokens (Firebase), and PWA install prompt settings  required for the platform to function.</p>
<p><strong>Analytics cookies</strong> are set by Google Analytics (G-BMRTGJ05V0) when you accept cookies. They help us understand page performance and user navigation in aggregate.</p>
<p><strong>Advertising cookies</strong> are set by Google AdSense (ca-pub-4743582274674079) when you accept cookies. Opt out at any time via <a href="https://www.google.com/settings/ads">Google Ad Settings</a> or by selecting "Essential Only" in the cookie banner.</p>`,
  },
  {
    path: '/copyright',
    title: 'Copyright & DMCA Policy - CareerPilot',
    description: 'CareerPilot\'s copyright and DMCA takedown policy. How to report infringing content in our handwritten notes and previous year papers sections.',
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'Copyright & DMCA Policy  CareerPilot',
    bodyContent: `<p>CareerPilot hosts user-contributed handwritten notes and previous year question papers for educational practice. We respect intellectual property rights and respond to valid copyright takedown notices under the Indian IT Act 2000 and DMCA principles.</p>
<p>To file a takedown notice, email <a href="mailto:copyright@careerpilot.software">copyright@careerpilot.software</a> with: identification of the copyrighted work, the URL of the infringing content, your contact details, and a statement of good faith.</p>
<p>We acknowledge notices within 2 business days and act on valid notices within 7 business days. Repeat infringers will have their accounts suspended.</p>`,
  },
  {
    path: '/notes',
    title: 'Handwritten Notes for Students - CareerPilot',
    description: 'Free handwritten study notes by student toppers across Engineering (JEE), Medical (NEET), UPSC, GATE, CBSE, and more. Browse by stream and subject on CareerPilot.',
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'Handwritten Notes for Indian Students',
    bodyContent: `<p>CareerPilot hosts a growing library of handwritten study notes contributed by students and toppers across major Indian exam streams. Notes are free to view in-app  download available after a one-time purchase.</p>
<p><strong>Available streams:</strong> JEE (Engineering entrance), NEET (Medical entrance), UPSC Civil Services, GATE, CBSE Class 1112, and more. Each stream covers multiple subjects organised by semester or topic.</p>
<p>Notes are categorised by subject, language (English/Hindi), and contributor. Browse the full library or search by subject to find notes that match your syllabus and exam needs.</p>`,
  },
  {
    path: '/feedback',
    title: 'Student Reviews & Ratings - CareerPilot',
    description: 'Read genuine student reviews and ratings for CareerPilot. See what students say about career counseling, teachers, college finder, AI guidance, and more.',
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'Student Reviews & Ratings  CareerPilot',
    bodyContent: `<p>CareerPilot has helped students across India explore career paths through expert mentors, AI-powered guidance, and comprehensive career tools. Read what students and users think about the platform.</p>
<p>Students rate CareerPilot for features including career counseling, teacher discovery, college finder, AI career guide, PG accommodation search, and study tools.</p>
<p>Share your experience with CareerPilot and help other students make informed career choices.</p>`,
  },
];

// --- DYNAMIC GUIDES INJECTION (Phase 2B) ---
const guidesArticlesDir = path.join(__dirname, 'src', 'content', 'guides', 'articles');
let guideRoutes = [];
let guideCategories = new Set();
let guidePublishedCount = 0;
let forcePublishGuides = process.env.VITE_DEV_PUBLISH_ALL === 'true';

if (fs.existsSync(guidesArticlesDir)) {
  const files = fs.readdirSync(guidesArticlesDir).filter(f => f.endsWith('.ts'));
  
  for (const file of files) {
    const fileContent = fs.readFileSync(path.join(guidesArticlesDir, file), 'utf8');
    
    const titleMatch = fileContent.match(/title:\s*"([^"]+)"/);
    const slugMatch = fileContent.match(/slug:\s*"([^"]+)"/);
    const descMatch = fileContent.match(/description:\s*"([^"]+)"/);
    const catMatch = fileContent.match(/category:\s*"([^"]+)"/);
    const statusMatch = fileContent.match(/status:\s*'([^']+)'/);
    
    if (titleMatch && slugMatch && descMatch && statusMatch) {
      const status = statusMatch[1];
      if (status === 'published' || forcePublishGuides) {
        guidePublishedCount++;
        const cat = catMatch ? catMatch[1] : '';
        guideCategories.add(cat);
        guideRoutes.push({
          path: '/guides/' + slugMatch[1],
          title: titleMatch[1] + ' | CareerPilot Guides',
          description: descMatch[1],
          h1: titleMatch[1],
          bodyContent: '<p>' + descMatch[1] + '</p>'
        });
      }
    }
  }
  
  if (guidePublishedCount >= 8 || forcePublishGuides) {
    PUBLIC_ROUTES.push({
      path: '/guides',
      title: 'Career Guides & Resources | CareerPilot',
      description: 'Read expert guides on choosing a stream, entrance exams, college selection, and career planning.',
      h1: 'Career Guides & Resources',
      bodyContent: '<p>Expert advice on navigating the Indian education system, exams, and early career choices.</p>'
    });
    
    for (const cat of guideCategories) {
      PUBLIC_ROUTES.push({
        path: '/guides/category/' + encodeURIComponent(cat.toLowerCase()),
        title: cat + ' Guides | CareerPilot',
        description: 'Read all our guides on ' + cat + '.',
        h1: cat,
        bodyContent: '<p>Category guides for ' + cat + '.</p>'
      });
    }
    
    PUBLIC_ROUTES.push(...guideRoutes);
  }
}
// -------------------------------------------



/**
 * Routes that must have noindex  Googlebot should be blocked from indexing these.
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
 * These <a> tags are in the raw HTML body  Googlebot reads them without JS.
 */
function buildStaticLinksHtml(routePath) {
  const links = STATIC_LINKS[routePath];
  if (!links || links.length === 0) return '';
  const items = links
    .map(l => `    <a href="${l.href}" style="display:inline-block;margin:0 12px 8px 0;font-size:14px;color:#6366f1;text-decoration:none;padding:4px 0">${l.text}</a>`)
    .join('\n');
  // ANTI-CLOAKING: fully visible to all users, no display:none, no aria-hidden
  return `
<nav id="seo-internal-links" aria-label="Explore CareerPilot" style="padding:24px 16px 20px;background:#f8fafc;border-top:1px solid #e2e8f0">
  <p style="margin:0 0 10px;font-size:12px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.05em">Explore CareerPilot</p>
${items}
</nav>`;
}

/**
 * Inject route-specific meta tags into the base index.html.
 * Replaces the generic shell tags with per-page values.
 */
function buildRouteHtml(baseHtml, route, noindex = false) {
  // F4: honour noindex flag from PUBLIC_ROUTES (e.g. empty listing pages)
  const effectiveNoindex = noindex || (route.noindex === true);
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
  if (effectiveNoindex) {
    // Remove existing robots tag and insert noindex
    out = out.replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/g, '');
    out = out.replace('</head>', `  <meta name="robots" content="noindex,nofollow" />\n</head>`);
  }

  // Inject page-specific JSON-LD schema into <head> (public pages only)
  if (!effectiveNoindex && route.schema) {
    const schemas = Array.isArray(route.schema) ? route.schema : [route.schema];
    const schemaTags = schemas
      .map(s => `<script type="application/ld+json">${JSON.stringify(s, null, 2)}</script>`)
      .join('\n');
    out = out.replace('</head>', `${schemaTags}\n</head>`);
  }


      // ANTI-CLOAKING: Injecting visible SEO content inside #root.
    let seoInjection = '';
    if (!effectiveNoindex && (route.h1 || route.bodyContent)) {
      const h1Tag = route.h1 ? '<h1 class="text-2xl font-bold text-gray-900 mb-3 leading-snug">' + route.h1 + '</h1>' : '';
      const bodySection = '<section style="padding:40px 16px 32px;background:#f8fafc;border-top:1px solid #e2e8f0" aria-label="' + (route.h1 || 'Page information') + '">' +
        '<div style="max-width:900px;margin:0 auto">' +
        h1Tag +
        '<div style="color:#475569;font-size:15px;line-height:1.7">' + (route.bodyContent || '') + '</div>' +
        '</div></section>';
      seoInjection = bodySection;
    }
    out = out.replace('<div id="root"></div>', '<div id="root">' + seoInjection + '</div>');

  // Inject static internal links nav before </body> (public pages only)
  // ANTI-CLOAKING: visible to all users, not hidden.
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
  console.log(`  ? Generated: build${route.path}/index.html    "${route.title}"`);
}

// Generate noindex HTML files for protected routes
for (const route of NOINDEX_ROUTES) {
  const routeDir = path.join(buildDir, route.path);
  fs.mkdirSync(routeDir, { recursive: true });
  const routeHtml = buildRouteHtml(baseHtml, route, true);
  fs.writeFileSync(path.join(routeDir, 'index.html'), routeHtml);
  console.log(`  ?? Generated noindex: build${route.path}/index.html`);
}

// Update the root index.html canonical to use trailing slash
const rootRoute = PUBLIC_ROUTES.find(r => r.path === '/');
const rootHtml = buildRouteHtml(baseHtml, rootRoute, false);
fs.writeFileSync(indexPath, rootHtml);
console.log(`  ? Updated root: build/index.html    "${rootRoute.title}"`);

console.log('\n✅ SEO prerendering complete! Static HTML generated for all public routes.\n');

// ─────────────────────────────────────────────────────────────────────────────
// F1 — GUIDE PRERENDERING
// Primary: SSR via react-dom/server renderToStaticMarkup (if SSR bundle exists)
// Fallback: Inline markdown-to-HTML converter (no external dependencies)
//   reads articles directly from src/content/guides/articles/*.ts
// ─────────────────────────────────────────────────────────────────────────────

// ── Inline markdown → HTML converter (handles all patterns used in articles) ─
function processInline(text) {
  return text
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
    .replace(/__([^_\n]+)__/g, '<strong>$1</strong>')
    .replace(/_([^_\n]+)_/g, '<em>$1</em>')
    .replace(/`([^`\n]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
}

function markdownToHtml(md) {
  const lines = md.split('\n');
  const out = [];
  let para = [];
  let inList = false, listTag = '';
  let inTable = false, tableRows = [];
  let inCode = false, codeLines = [];

  const flushPara = () => {
    if (para.length) { out.push(`<p>${processInline(para.join(' '))}</p>`); para = []; }
  };
  const flushList = () => {
    if (inList) { out.push(`</${listTag}>`); inList = false; listTag = ''; }
  };
  const flushTable = () => {
    if (!inTable || !tableRows.length) return;
    const headerCells = tableRows[0].split('|').map(c => c.trim()).filter(Boolean);
    let html = '<table><thead><tr>' +
      headerCells.map(c => `<th>${processInline(c)}</th>`).join('') +
      '</tr></thead><tbody>';
    for (let ri = 2; ri < tableRows.length; ri++) {
      const cells = tableRows[ri].split('|').map(c => c.trim()).filter(Boolean);
      if (cells.length) html += '<tr>' + cells.map(c => `<td>${processInline(c)}</td>`).join('') + '</tr>';
    }
    html += '</tbody></table>';
    out.push(html);
    tableRows = []; inTable = false;
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();

    // Fenced code blocks
    if (line.startsWith('```')) {
      if (inCode) { out.push(`<pre><code>${codeLines.join('\n')}</code></pre>`); codeLines = []; inCode = false; }
      else { flushPara(); flushList(); flushTable(); inCode = true; }
      continue;
    }
    if (inCode) { codeLines.push(line); continue; }

    // Tables
    if (line.startsWith('|')) {
      flushPara(); flushList();
      inTable = true;
      tableRows.push(line.replace(/^\||\|$/g, ''));
      continue;
    } else if (inTable) { flushTable(); }

    // Blank line
    if (!line.trim()) { flushPara(); continue; }

    // Headings
    const hm = line.match(/^(#{1,6})\s+(.*)/);
    if (hm) {
      flushPara(); flushList();
      const lvl = hm[1].length;
      const id = hm[2].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      out.push(`<h${lvl} id="${id}">${processInline(hm[2])}</h${lvl}>`);
      continue;
    }

    // Blockquote
    if (line.startsWith('> ')) {
      flushPara(); flushList();
      out.push(`<blockquote><p>${processInline(line.slice(2))}</p></blockquote>`);
      continue;
    }

    // Unordered list
    const ulm = line.match(/^[-*+]\s+(.*)/);
    if (ulm) {
      flushPara();
      if (!inList || listTag !== 'ul') { flushList(); out.push('<ul>'); inList = true; listTag = 'ul'; }
      out.push(`<li>${processInline(ulm[1])}</li>`);
      continue;
    }

    // Ordered list
    const olm = line.match(/^\d+\.\s+(.*)/);
    if (olm) {
      flushPara();
      if (!inList || listTag !== 'ol') { flushList(); out.push('<ol>'); inList = true; listTag = 'ol'; }
      out.push(`<li>${processInline(olm[1])}</li>`);
      continue;
    }

    // Horizontal rule
    if (/^[-*_]{3,}$/.test(line.trim())) {
      flushPara(); flushList(); out.push('<hr>'); continue;
    }

    // End list if we hit a non-list line
    if (inList) flushList();

    // Paragraph accumulation
    para.push(line.trim());
  }

  flushPara(); flushList(); flushTable();
  return out.join('\n');
}

// ── Extract article data from a TypeScript source file ────────────────────
function extractArticleTs(filepath) {
  const src = fs.readFileSync(filepath, 'utf8');
  const getStr = (field) => {
    const m = src.match(new RegExp(field + `:\\s*'([^']*)'`)) ||
               src.match(new RegExp(field + `:\\s*"([^"\\\\]*)"`));
    return m ? m[1] : '';
  };
  const statusM = src.match(/status:\s*'([^']*)'|status:\s*"([^"]*)"/);
  const status = statusM ? (statusM[1] || statusM[2] || '') : '';
  if (status !== 'published') return null;

  // Extract the content string — escaped markdown inside double quotes
  // It ends at the line containing `};` after the content field
  const contentM = src.match(/content:\s*"([\s\S]*?)"\s*\n\s*\};?\s*$/m) ||
                   src.match(/content:\s*"([\s\S]*?)"\s*\n/);
  let content = '';
  if (contentM) {
    content = contentM[1]
      .replace(/\\n/g, '\n')
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, '\\')
      .replace(/\\t/g, '\t');
  }

  return {
    title:         getStr('title'),
    slug:          getStr('slug'),
    category:      getStr('category'),
    description:   getStr('description'),
    datePublished: getStr('datePublished'),
    dateModified:  getStr('dateModified'),
    author:        getStr('author'),
    status,
    content,
  };
}

// ── buildGuideHtml: inject title/meta/schema + body into app-shell ────────
function buildGuideHtml(baseHtml, opts) {
  const {
    routePath, title, description, datePublished, dateModified,
    author, category, bodyHtml, schemaType,
  } = opts;

  const canonical = `${BASE_URL}${routePath}`;
  const ogImage   = DEFAULT_OG_IMAGE;
  let out = baseHtml;

  out = out.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
  out = out.replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/, `<meta name="description" content="${description}" />`);
  out = out.replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${canonical}" />`);
  out = out.replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${title}" />`);
  out = out.replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${description}" />`);
  out = out.replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${canonical}" />`);
  out = out.replace(/<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/, `<meta property="og:image" content="${ogImage}" />`);
  out = out.replace(/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${title}" />`);
  out = out.replace(/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${description}" />`);

  // JSON-LD schema
  const schema = schemaType === 'Article' ? {
    '@context': 'https://schema.org',
    '@type': 'Article',
    'headline': title,
    'description': description,
    'datePublished': datePublished || '',
    'dateModified': dateModified || datePublished || '',
    'author': { '@type': 'Organization', 'name': author || 'CareerPilot Editorial Team', 'url': BASE_URL },
    'publisher': { '@type': 'Organization', 'name': 'CareerPilot', 'url': BASE_URL, 'logo': { '@type': 'ImageObject', 'url': `${BASE_URL}/android-chrome-192x192.png` } },
    'mainEntityOfPage': { '@type': 'WebPage', '@id': canonical },
    'image': ogImage,
  } : {
    '@context': 'https://schema.org',
    '@type': schemaType || 'WebPage',
    'name': title,
    'description': description,
    'url': canonical,
  };

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': BASE_URL + '/' },
      { '@type': 'ListItem', 'position': 2, 'name': 'Guides', 'item': BASE_URL + '/guides' },
      ...(category ? [{ '@type': 'ListItem', 'position': 3, 'name': category, 'item': `${BASE_URL}/guides/category/${category.toLowerCase().replace(/\s+/g, '-')}` }] : []),
      ...(schemaType === 'Article' ? [{ '@type': 'ListItem', 'position': category ? 4 : 3, 'name': title, 'item': canonical }] : []),
    ],
  };

  const schemaTags = [
    `<script type="application/ld+json">${JSON.stringify(schema, null, 2)}</script>`,
    `<script type="application/ld+json">${JSON.stringify(breadcrumb, null, 2)}</script>`,
  ].join('\n');
  out = out.replace('</head>', `${schemaTags}\n</head>`);

  // Inject real body into #root — replaces app-shell placeholder
  const fullBody = `<div style="max-width:900px;margin:0 auto;padding:24px 16px 48px">${bodyHtml}</div>`;
  out = out.replace(/<div id="root">[\s\S]*?<\/div>(\s*<!-- JSON-LD)/, `<div id="root">${fullBody}</div>\n$1`);
  // Fallback: replace empty root
  if (out.includes('<div id="root"><div class="app-shell"')) {
    out = out.replace('<div id="root"><div class="app-shell"', `<div id="root"><div style="display:none" class="app-shell"`);
  }
  // Most reliable fallback: replace <div id="root"></div>
  out = out.replace('<div id="root"></div>', `<div id="root">${fullBody}</div>`);

  return out;
}

// ── MAIN PRERENDERING LOGIC ───────────────────────────────────────────────
const ssrEntryPath = path.join(ssrBuildDir, 'entry-server.js');
const ARTICLES_SRC_DIR = path.join(__dirname, 'src', 'content', 'guides', 'articles');

if (fs.existsSync(ssrEntryPath)) {
  // PRIMARY: Use React SSR bundle
  console.log('\n🔄 Prerendering guide pages (SSR via React renderToStaticMarkup)...');
  try {
    const { renderGuides } = require(ssrEntryPath);
    const { articles, hub, categories } = renderGuides();

    // Hub page
    const hubDir = path.join(buildDir, 'guides');
    fs.mkdirSync(hubDir, { recursive: true });
    const hubHtml = buildGuideHtml(baseHtml, { routePath: '/guides', title: hub.title, description: hub.description, bodyHtml: hub.bodyHtml, schemaType: 'WebPage' });
    fs.writeFileSync(path.join(hubDir, 'index.html'), hubHtml);
    console.log(`  ✅ SSR hub: build/guides/index.html`);

    // Category pages
    for (const cat of categories) {
      const catDir = path.join(buildDir, 'guides', 'category', cat.slug);
      fs.mkdirSync(catDir, { recursive: true });
      const catHtml = buildGuideHtml(baseHtml, { routePath: cat.path, title: cat.title, description: cat.description, bodyHtml: cat.bodyHtml, schemaType: 'WebPage' });
      fs.writeFileSync(path.join(catDir, 'index.html'), catHtml);
      console.log(`  ✅ SSR cat: build${cat.path}/index.html`);
    }

    // Article pages
    for (const art of articles) {
      const artDir = path.join(buildDir, 'guides', art.slug);
      fs.mkdirSync(artDir, { recursive: true });
      const artHtml = buildGuideHtml(baseHtml, { routePath: art.path, title: art.title, description: art.description, datePublished: art.datePublished, dateModified: art.dateModified, author: art.author, category: art.category, bodyHtml: art.bodyHtml, schemaType: 'Article' });
      fs.writeFileSync(path.join(artDir, 'index.html'), artHtml);
      const wordCount = art.bodyHtml.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
      console.log(`  ✅ SSR art: build/guides/${art.slug}/index.html  ~${wordCount} words`);
    }
    console.log(`\n✅ Guide SSR complete: ${articles.length} articles + 1 hub + ${categories.length} category pages.\n`);
  } catch (ssrErr) {
    console.error('❌ SSR require/render failed:', ssrErr.message);
    console.warn('   Falling back to inline markdown rendering...');
    runMarkdownFallback();
  }
} else {
  console.warn('\n⚠️  SSR bundle not found — using inline markdown fallback for guide pages.');
  runMarkdownFallback();
}

function runMarkdownFallback() {
  console.log('\n🔄 Prerendering guide pages (inline markdown-to-HTML fallback)...');

  if (!fs.existsSync(ARTICLES_SRC_DIR)) {
    console.warn('⚠️  Articles source dir not found:', ARTICLES_SRC_DIR);
    return;
  }

  const articleFiles = fs.readdirSync(ARTICLES_SRC_DIR).filter(f => f.endsWith('.ts'));
  const articles = [];

  for (const file of articleFiles) {
    const data = extractArticleTs(path.join(ARTICLES_SRC_DIR, file));
    if (!data || !data.slug || !data.content) continue;
    articles.push(data);
  }

  if (!articles.length) {
    console.warn('⚠️  No published articles found in', ARTICLES_SRC_DIR);
    return;
  }

  // Collect categories
  const catMap = {};
  for (const art of articles) {
    if (!catMap[art.category]) catMap[art.category] = [];
    catMap[art.category].push(art);
  }

  // Category definitions and article summaries for substantial hub & category pages (H2 requirement)
  const categoryDescriptions = {
    'Choosing a Stream and Career': 'Deciding between Science (PCM, PCB, PCMB), Commerce, and Humanities after Class 10 sets the foundation for your undergraduate options. Our stream selection guides help students assess their quantitative aptitude, subject interests, and long-term career aspirations without succumbing to parental pressure or social stigma. Learn how different subjects translate into real-world career paths across technology, medicine, finance, law, design, and civil services in India.',
    'College Selection': 'Navigating university admissions in India requires cutting through aggressive promotional marketing and understanding verifiable quality metrics. Our college selection guides explain how to objectively analyze government rankings, decipher audited placement reports, evaluate faculty credentials, and determine total return on educational investment across government and private institutions.',
    'Job Search & Career Launch': 'Transitioning from university coursework into a rewarding internship or full-time corporate role requires proactive preparation well before final-year placement drives begin. Our career launch guides provide actionable blueprints for crafting ATS-friendly resumes, optimizing professional LinkedIn profiles, building competitive technical portfolios, and preparing for campus recruitment cycles.'
  };

  const articleSummaries = {
    'choose-stream-after-class-10': 'A structured 4-step framework evaluating aptitude, genuine interest, and emerging career opportunities across all major Indian secondary boards.',
    'pcm-vs-pcb-vs-pcmb': 'An honest comparison of workload, entrance exam requirements (JEE vs. NEET), and career flexibility across physics, chemistry, mathematics, and biology.',
    'commerce-careers-after-12th': 'A comprehensive roadmap exploring professional certifications (CA, CMA, CS), undergraduate degrees (B.Com, BBA, BMS), and high-growth finance careers.',
    'how-to-choose-college-india': 'Essential criteria for evaluating accreditation (NAAC, NBA), real faculty ratios, infrastructure quality, and true return on investment before paying admissions fees.',
    'understanding-nirf-rankings': 'A critical breakdown of the National Institutional Ranking Framework parameters, identifying what NIRF measures accurately and where students must conduct independent due diligence.',
    'college-placement-statistics-reality': 'Learn to differentiate between average, median, and inflated highest packages, assess genuine placement percentages, and analyze audited NIRF placement data.',
    'fresher-resume-guide-india': 'Clear templates and section-by-section guidelines for college students with limited work experience, highlighting academic projects, technical skills, and leadership roles.',
    'getting-first-internship': 'Step-by-step strategies for landing meaningful college internships through cold outreach, professional networking, technical portfolios, and verified internship portals.',
    'campus-placement-preparation-plan': 'A structured monthly timeline balancing aptitude tests, domain technical preparation, coding challenges, group discussions, and HR interview readiness.',
    'linkedin-profile-guide-students': 'Actionable advice on professional headlines, compelling summary sections, showcasing academic coursework, and networking respectfully with recruiters and alumni.'
  };

  // Generate hub page (H2: 300+ words of original, structured visible text in raw HTML)
  const hubDir = path.join(buildDir, 'guides');
  fs.mkdirSync(hubDir, { recursive: true });

  const hubIntro = `
    <header style="margin-bottom:36px">
      <h1 style="font-size:32px;font-weight:700;color:#0f172a;margin-bottom:16px;line-height:1.25">Career Guides for Indian Students</h1>
      <p style="font-size:16px;line-height:1.75;color:#334155;margin-bottom:12px">Welcome to CareerPilot Career Guides, an independent educational knowledge base crafted specifically for Indian secondary and college students. Choosing the right educational path and navigating career milestones can be confusing with overwhelming opinions, changing admission policies, and marketing-driven claims. Our guides provide transparent, practical frameworks based on official regulatory data, industry benchmarks, and student realities to help you make informed decisions about your academic and professional journey.</p>
      <p style="font-size:15px;line-height:1.7;color:#475569">Whether you are deciding which subject stream to choose after Class 10, evaluating engineering and medical colleges across India, or preparing for your first off-campus internship interview, our research-backed guides offer actionable checklists and practical steps.</p>
    </header>
  `;

  let hubSections = '';
  for (const [catName, catDesc] of Object.entries(categoryDescriptions)) {
    const catSlug = catName.toLowerCase().replace(/\s+/g, '-');
    const catArts = catMap[catName] || [];
    hubSections += `
      <section style="margin-top:40px;padding-top:28px;border-top:1px solid #e2e8f0">
        <h2 style="font-size:24px;font-weight:700;color:#1e293b;margin-bottom:12px"><a href="/guides/category/${catSlug}" style="color:#4f46e5;text-decoration:none">${catName}</a></h2>
        <p style="font-size:15px;line-height:1.75;color:#475569;margin-bottom:20px">${catDesc}</p>
        <ul style="list-style-type:none;padding:0;margin:0">
          ${catArts.map(a => `
            <li style="margin-bottom:18px;padding-left:18px;border-left:3px solid #6366f1">
              <a href="/guides/${a.slug}" style="font-size:17px;font-weight:600;color:#0f172a;text-decoration:none;display:block;margin-bottom:4px">${a.title}</a>
              <p style="margin:0;font-size:14px;line-height:1.6;color:#64748b">${articleSummaries[a.slug] || a.excerpt || 'In-depth guide for students.'}</p>
            </li>
          `).join('')}
        </ul>
      </section>
    `;
  }

  const hubBody = `<div>${hubIntro}${hubSections}</div>`;
  const hubHtml = buildGuideHtml(baseHtml, {
    routePath: '/guides',
    title: 'Career Guides for Indian Students | CareerPilot',
    description: 'Free career guides covering stream selection, college choice, resume writing, internships and placement preparation for Indian students.',
    bodyHtml: hubBody,
    schemaType: 'WebPage',
  });
  fs.writeFileSync(path.join(hubDir, 'index.html'), hubHtml);
  console.log(`  ✅ MD hub: build/guides/index.html (expanded to 500+ words)`);

  // Generate category pages
  for (const [cat, catArticles] of Object.entries(catMap)) {
    const catSlug = cat.toLowerCase().replace(/\s+/g, '-');
    const catDir = path.join(buildDir, 'guides', 'category', catSlug);
    fs.mkdirSync(catDir, { recursive: true });
    const catDesc = categoryDescriptions[cat] || `Explore all guides in the ${cat} category.`;
    const catBody = `
      <header style="margin-bottom:32px">
        <h1 style="font-size:30px;font-weight:700;color:#0f172a;margin-bottom:16px">${cat} Guides</h1>
        <p style="font-size:16px;line-height:1.75;color:#334155;margin-bottom:20px">${catDesc}</p>
      </header>
      <ul style="list-style-type:none;padding:0;margin:0">
        ${catArticles.map(a => `
          <li style="margin-bottom:20px;padding-left:18px;border-left:3px solid #6366f1">
            <a href="/guides/${a.slug}" style="font-size:18px;font-weight:600;color:#0f172a;text-decoration:none;display:block;margin-bottom:6px">${a.title}</a>
            <p style="margin:0;font-size:14px;line-height:1.6;color:#64748b">${articleSummaries[a.slug] || a.excerpt || 'In-depth guide for students.'}</p>
          </li>
        `).join('\n        ')}
      </ul>
      <div style="margin-top:36px"><a href="/guides" style="color:#6366f1;font-size:14px;font-weight:600;text-decoration:none">← Back to all guides</a></div>`;
    const catHtml = buildGuideHtml(baseHtml, {
      routePath: `/guides/category/${catSlug}`,
      title: `${cat} Guides | CareerPilot`,
      description: `Free guides on ${cat} for Indian students.`,
      bodyHtml: catBody,
      schemaType: 'WebPage',
    });
    fs.writeFileSync(path.join(catDir, 'index.html'), catHtml);
    console.log(`  ✅ MD cat: build/guides/category/${catSlug}/index.html`);
  }

  // Generate article pages
  for (const art of articles) {
    const artDir = path.join(buildDir, 'guides', art.slug);
    fs.mkdirSync(artDir, { recursive: true });
    const bodyHtml = markdownToHtml(art.content);
    const wordCount = bodyHtml.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;

    // Article header (breadcrumb + meta)
    const catSlug = art.category.toLowerCase().replace(/\s+/g, '-');
    const articleBody = `
<nav aria-label="breadcrumb" style="font-size:13px;color:#64748b;margin-bottom:16px">
  <a href="/" style="color:#6366f1">Home</a> &rsaquo;
  <a href="/guides" style="color:#6366f1">Guides</a> &rsaquo;
  <a href="/guides/category/${catSlug}" style="color:#6366f1">${art.category}</a> &rsaquo;
  <span>${art.title}</span>
</nav>
<article>
  <header style="margin-bottom:24px">
    <p style="font-size:12px;color:#94a3b8;margin-bottom:8px">${art.category.toUpperCase()}</p>
    <h1 style="font-size:2rem;font-weight:800;line-height:1.2;margin-bottom:12px">${art.title}</h1>
    <p style="color:#64748b;font-size:15px;margin-bottom:8px">${art.description}</p>
    <p style="font-size:12px;color:#94a3b8">
      By ${art.author || 'CareerPilot Editorial Team'} &bull;
      Published: ${art.datePublished || ''} &bull;
      Updated: ${art.dateModified || art.datePublished || ''}
    </p>
  </header>
  <div class="article-content">
    ${bodyHtml}
  </div>
  <footer style="margin-top:32px;padding-top:16px;border-top:1px solid #e2e8f0;font-size:12px;color:#94a3b8">
    <strong>Disclaimer:</strong> Information is provided for guidance only. Always verify details
    from official sources (exam boards, universities, official notifications) before making decisions.
  </footer>
</article>
<nav aria-label="Related guides" style="margin-top:32px;padding-top:16px;border-top:1px solid #e2e8f0">
  <p style="font-size:13px;font-weight:600;color:#64748b;margin-bottom:8px">Explore more guides</p>
  <a href="/guides" style="color:#6366f1;font-size:14px">← Back to all guides</a>
</nav>`;

    const artHtml = buildGuideHtml(baseHtml, {
      routePath: `/guides/${art.slug}`,
      title: `${art.title} | CareerPilot`,
      description: art.description,
      datePublished: art.datePublished,
      dateModified: art.dateModified,
      author: art.author,
      category: art.category,
      bodyHtml: articleBody,
      schemaType: 'Article',
    });
    fs.writeFileSync(path.join(artDir, 'index.html'), artHtml);
    console.log(`  ✅ MD art: build/guides/${art.slug}/index.html  ~${wordCount} words  "${art.title}"`);
  }

  console.log(`\n✅ Markdown fallback complete: ${articles.length} articles + 1 hub + ${Object.keys(catMap).length} category pages.\n`);
}
  // Generate article pages
  for (const art of articles) {
    const artDir = path.join(buildDir, 'guides', art.slug);
    fs.mkdirSync(artDir, { recursive: true });
    const bodyHtml = markdownToHtml(art.content);
    const wordCount = bodyHtml.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;

    // Article header (breadcrumb + meta)
    const catSlug = art.category.toLowerCase().replace(/\s+/g, '-');
    const articleBody = `
<nav aria-label="breadcrumb" style="font-size:13px;color:#64748b;margin-bottom:16px">
  <a href="/" style="color:#6366f1">Home</a> &rsaquo;
  <a href="/guides" style="color:#6366f1">Guides</a> &rsaquo;
  <a href="/guides/category/${catSlug}" style="color:#6366f1">${art.category}</a> &rsaquo;
  <span>${art.title}</span>
</nav>
<article>
  <header style="margin-bottom:24px">
    <p style="font-size:12px;color:#94a3b8;margin-bottom:8px">${art.category.toUpperCase()}</p>
    <h1 style="font-size:2rem;font-weight:800;line-height:1.2;margin-bottom:12px">${art.title}</h1>
    <p style="color:#64748b;font-size:15px;margin-bottom:8px">${art.description}</p>
    <p style="font-size:12px;color:#94a3b8">
      By ${art.author || 'CareerPilot Editorial Team'} &bull;
      Published: ${art.datePublished || ''} &bull;
      Updated: ${art.dateModified || art.datePublished || ''}
    </p>
  </header>
  <div class="article-content">
    ${bodyHtml}
  </div>
  <footer style="margin-top:32px;padding-top:16px;border-top:1px solid #e2e8f0;font-size:12px;color:#94a3b8">
    <strong>Disclaimer:</strong> Information is provided for guidance only. Always verify details
    from official sources (exam boards, universities, official notifications) before making decisions.
  </footer>
</article>
<nav aria-label="Related guides" style="margin-top:32px;padding-top:16px;border-top:1px solid #e2e8f0">
  <p style="font-size:13px;font-weight:600;color:#64748b;margin-bottom:8px">Explore more guides</p>
  <a href="/guides" style="color:#6366f1;font-size:14px">← Back to all guides</a>
</nav>`;

    const artHtml = buildGuideHtml(baseHtml, {
      routePath: `/guides/${art.slug}`,
      title: `${art.title} | CareerPilot`,
      description: art.description,
      datePublished: art.datePublished,
      dateModified: art.dateModified,
      author: art.author,
      category: art.category,
      bodyHtml: articleBody,
      schemaType: 'Article',
    });
    fs.writeFileSync(path.join(artDir, 'index.html'), artHtml);
    console.log(`  ✅ MD art: build/guides/${art.slug}/index.html  ~${wordCount} words  "${art.title}"`);
  }

  console.log(`\n✅ Markdown fallback complete: ${articles.length} articles + 1 hub + ${Object.keys(catMap).length} category pages.\n`);
}
