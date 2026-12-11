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
let ADSENSE_CLIENT = '';
let isAdAllowedPath = () => false;
let isAdsenseBuildEnabled = () => false;
let isAdsEnabledFromEnv = () => false;
let buildStaticAdsenseScriptTag = () => '';
let isReversibleNoindex = () => false;
let getReversibleRobotsDirective = () => 'index, follow';
function slugifyGuideCategory(category) {
  return String(category || '')
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const ADSENSE_SCRIPT_TAG_RE =
  /<script\b[^>]*\bsrc\s*=\s*["'][^"']*pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js[^"']*["'][^>]*>(?:(?!<\/script>)[\s\S])*?<\/script>\s*/gi;

function stripAdsenseScripts(html) {
  return html.replace(ADSENSE_SCRIPT_TAG_RE, '');
}

function applyAdsenseHeadPolicy(html, routePath, isNoindex) {
  let out = stripAdsenseScripts(html);
  const allowAdRoute = !isNoindex && isAdsenseBuildEnabled() && isAdAllowedPath(routePath);
  if (!allowAdRoute) {
    out = out.replace(/<meta\s+name="google-adsense-account"[^>]*>\s*/g, '');
  }
  return out;
}

function loadSiteConfig() {
  const configPath = path.join(__dirname, 'src', 'config', 'siteConfig.ts');
  const src = fs.readFileSync(configPath, 'utf8');
  const match = src.match(/export const SITE_CONFIG = (\{[\s\S]*?\}) as const;/);
  if (!match) throw new Error('Could not parse SITE_CONFIG from ' + configPath);
  return eval('(' + match[1] + ')');
}
const SITE_CONFIG = loadSiteConfig();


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
// Pre-launch default is FALSE. Set to 'true' in Vercel production environment only at Phase 14B Stage 5.
const CF_INDEX_COLLEGES = process.env.CF_INDEX_COLLEGES === 'true';
// Separate gate for /colleges/predictor so cutoff indexing stays off until verified cutoff data is loaded.
const CF_PREDICTOR_DATA_READY = process.env.CF_PREDICTOR_DATA_READY === 'true';
// Gate API-dependent College Finder tool/listing/counselling routes out of sitemap until backend data is live.
const CF_COLLEGE_TOOLS_READY = process.env.CF_COLLEGE_TOOLS_READY === 'true';

const ALLOW_SITEMAP_EXPANSION = process.env.ALLOW_SITEMAP_EXPANSION === 'true';

function syncRouteWithDynamicMeta(route, dynamicMeta) {
  if (!dynamicMeta || dynamicMeta.canonicalUrl !== BASE_URL + route.path) {
    return route;
  }
  const nextTitle =
    dynamicMeta.title && dynamicMeta.title.length <= 65
      ? dynamicMeta.title
      : route.title;
  const nextDescription =
    dynamicMeta.description && dynamicMeta.description.length <= 155
      ? dynamicMeta.description
      : route.description;
  return {
    ...route,
    title: nextTitle,
    description: nextDescription,
    ogType: dynamicMeta.ogType || route.ogType,
    schema: dynamicMeta.schema || route.schema,
  };
}

/**
 * All public indexable routes with their SEO metadata.
 * h1, bodyContent, and schema are injected into static HTML for Googlebot.
 * Keep this in sync with seoConfig.ts  this is the server-side (static) version.
 */
const PUBLIC_ROUTES = [
  {
    path: '/',
    title: 'CareerPilot: Career Guidance, Exams & Colleges for Students',
    description: 'AI career guidance for Indian students: compare colleges, explore JEE, NEET, GATE & CAT guides, practice papers, and plan career paths on CareerPilot.',
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'AI-Powered Career Guidance for Indian Students',
    bodyContent: `
      <section style="margin-bottom:28px">
        <h2>AI-Powered Career Guidance for Indian Students</h2>
        <p>CareerPilot is an AI-powered career guidance platform designed for Indian students. We help students at every stage — from stream selection after Class 10, to college admissions, exam preparation, and first job placement. Explore tailored guidance, practice resources, and structured educational tools.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Comprehensive Platform Capabilities</h2>
        <ul>
          <li><strong>Psychometric Career Assessment:</strong> Discover your natural aptitudes, interests, and matching career streams with self-paced diagnostic evaluations.</li>
          <li><strong>AI Career Guide:</strong> On-demand intelligent career companion answering questions regarding academic streams, higher education options, and entrance examinations.</li>
          <li><strong>Structured Career Guides:</strong> In-depth, practical articles covering stream selection, college evaluation, resume writing, and placement preparation.</li>
          <li><strong>Previous Year Examination Papers:</strong> Practice previous year papers for JEE Main, NEET UG, CBSE board exams, and SSC CGL.</li>
          <li><strong>Smart Study Planner:</strong> Generate customized study timetables, track syllabus milestones, and optimize daily revision habits.</li>
          <li><strong>Student Accommodation (FindPG):</strong> Search student hostels and paying guest accommodations near major universities with direct inquiries.</li>
          <li><strong>Internship &amp; Job Board:</strong> Curated entry-level jobs, summer internships, and fresher opportunities across engineering, commerce, and creative industries.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>How CareerPilot Supports Your Academic Journey</h2>
        <p>CareerChoices define a student's future. By uniting objective evaluation tools, official regulatory data, and actionable preparation checklists, CareerPilot equips students and parents with clarity to make confident educational decisions.</p>
      </section>`,

    schema: [
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": `${BASE_URL}/#website`,
        "name": "CareerPilot",
        "alternateName": ["Career Pilot", "CareerPilot AI"],
        "url": BASE_URL,
        "description": "AI-powered career guidance and admissions platform for Indian students"
      },
      {
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": `${BASE_URL}/#organization`,
        "name": "CareerPilot",
        "alternateName": ["Career Pilot", "CareerPilot AI"],
        "url": BASE_URL,
        "logo": `${BASE_URL}/logo512.png`,
        "description": "AI-powered career guidance platform for Indian students. Explore colleges, prepare for exams with solved papers, access AI guidance, and plan your career.",
        "founder": {
          "@type": "Person",
          "name": "Mantu Kumar",
          "url": `${BASE_URL}/about`,
          "sameAs": [
            "https://github.com/Mantu-09"
          ]
        },
        "areaServed": "IN",
        "sameAs": [
          "https://github.com/Mantu-09"
        ],
        "contactPoint": {
          "@type": "ContactPoint",
          "contactType": "Customer Service",
          "email": SITE_CONFIG.emails.primary,
          "areaServed": "IN",
          "availableLanguage": "en"
        }
      }
    ]
  },
  {
    path: '/colleges',
    robots: 'index, follow',
    title: 'College Finder India | Compare Top Colleges',
    description: 'Search and compare Top Colleges in India by course, fees, location, placements, and admissions.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'Find and Compare Colleges in India',
    bodyContent: `
      <p>Search from 71,000+ Colleges across India. Filter by stream (engineering, medicine, law, management, arts), fees, location, placement records, and admission cut-offs.</p>
      <h2>Popular College Categories</h2>
      <ul>
        <li>IITs, NITs, and IIITs for engineering</li>
        <li>AIIMS, JIPMER, and medical colleges for NEET qualifiers</li>
        <li>IIMs, XLRI, and top MBA colleges for CAT/XAT scores</li>
        <li>NLUs and law colleges for CLAT qualifiers</li>
        <li>Central and state universities for arts and science</li>
      </ul>`,
    schema: [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "name": "College Finder India",
        "url": `${BASE_URL}/colleges`,
        "description": "Search and compare 71,000+ AISHE-cataloged colleges and institutions in India."
      }
    ]
  },
  {
    path: '/colleges/predictor',
    robots: CF_PREDICTOR_DATA_READY ? 'index, follow' : 'noindex, follow',
    renderPublicBody: true,
    title: 'College Predictor 2026 | Admission Chances by Rank & Category',
    description: 'Predict admission probabilities for JEE, NEET, and State CETs with empirical cutoff analysis and category-wise seat matrix data.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'College Admission Chance Predictor',
    bodyContent: CF_PREDICTOR_DATA_READY
      ? `<p>Calculate admission probabilities using empirical cutoff distributions across Safe, Target, and Reach bands grounded on archived government cutoffs and allotment records.</p>`
      : `<div data-testid="predictor-no-cutoff-data-banner"><p>Official round-wise cutoff records are currently unavailable while counselling datasets are being compiled from official releases. No speculative admission probabilities or predictive ranks are shown.</p></div>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "College Admission Predictor",
      "url": `${BASE_URL}/colleges/predictor`,
      "applicationCategory": "EducationalApplication"
    }
  },
  {
    path: '/colleges/predictor/methodology',
    robots: 'index, follow',
    renderPublicBody: true,
    title: 'Predictor Methodology & Calibration | CareerPilot',
    description: 'Learn how CareerPilot calculates admission probabilities. Empirical cutoff distributions, variance inflation, and Brier score evaluation.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'How Our Admission Predictor Works',
    bodyContent: `
      <p>Every year, families are misled by rule-of-thumb college predictors that assume uniform &plusmn;15% cutoff windows. IIT Bombay CSE barely fluctuates year-to-year, whereas newer GFTIs can shift significantly. CareerPilot Predictor v2 models program-specific volatility (&sigma;) and trend (&beta;) using log-normal distributions across five consecutive counselling cycles (2022–2026).</p>
      <h2>Understanding the Five Calibrated Probability Bands</h2>
      <ul>
        <li><strong>Safe (&ge; 85%):</strong> About 9 in 10 similar past cases were admitted (92.9% observed overall admit rate; 90.3% on clean 2026 out-of-sample holdout).</li>
        <li><strong>Likely (60%–84%):</strong> About 7–8 in 10 similar past cases were admitted (74.7% observed; 76.2% clean 2026 OOS).</li>
        <li><strong>Target / Borderline (35%–59%):</strong> About 5 in 10 similar past cases were admitted (49.4% observed). Admission hinges on later rounds and withdrawal movements.</li>
        <li><strong>Reach — Unlikely (15%–34%):</strong> About 1 in 4 similar past cases were admitted (26.1% observed); include behind Safe and Likely options.</li>
        <li><strong>Reach — Long Shot (&lt; 15%):</strong> Fewer than 1 in 10 similar past cases were admitted (8.1% observed).</li>
      </ul>
      <h2>Insufficient Data Protection &amp; Honest Out-of-Sample Accuracy</h2>
      <p>If a program or exam has fewer than two consecutive years of official counselling records, CareerPilot refuses automated probabilities and labels it Insufficient Data rather than guessing. Under Leave-One-Year-Out validation across 313,379 probes on 312,986 archived JoSAA rows (2022–2026), out-of-sample Brier improves by +5.88% (0.1664 vs 0.1768), with 2026 clean holdout improving +12.47% (0.1574 vs 0.1798; 81.3% coverage) while trailing the baseline in 2024 (-3.19%). MCC NEET UG contains 1,270 Round 1 allotment-derived rows marked unverified until multi-year history exists.</p>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": "College Predictor Mathematical & Empirical Methodology",
      "url": `${BASE_URL}/colleges/predictor/methodology`
    }
  },
  {
    path: '/colleges/counselling',
    robots: CF_COLLEGE_TOOLS_READY ? 'index, follow' : 'noindex, follow',
    renderPublicBody: true,
    title: 'Counselling Copilot 2026 | JoSAA, NEET & State Seat Matrix',
    description: 'Centralized counselling hub for JoSAA, MCC NEET, MHT-CET, KCET, TNEA, WBJEE, UPTAC, CLAT, and DU CSAS. Step-by-step guidance.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'Central & State Counselling Authority Guides',
    bodyContent: `
      <p>Step-by-step counselling guides, seat matrix analysis, and choice list strategy across 9 major national and state admission systems.</p>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": "Counselling Copilot Hub",
      "url": `${BASE_URL}/colleges/counselling`
    }
  },
  {
    path: '/colleges/counselling/dasa-ciwg',
    robots: CF_COLLEGE_TOOLS_READY ? 'index, follow' : 'noindex, follow',
    renderPublicBody: true,
    title: 'DASA & CIWG 2026 Scheme | NRI NIT Admissions',
    description: 'Guide for DASA and CIWG admission scheme: eligibility, documents, fee structure, and JEE Main cutoffs for NRIs and foreign students.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'DASA & CIWG Admission Guide: Supernumerary Seats for NRI & International Students',
    bodyContent: `
      <p>Direct Admission of Students Abroad (DASA) and Children of Indian Workers in Gulf (CIWG) centralized admission portal for NITs, IIITs, SPAs, and CFTIs. 15% supernumerary quota details, JEE Main CRL cutoffs, Indian Embassy certification requirements, and tuition fee breakdown.</p>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": "DASA and CIWG Scheme 2026: NIT & IIIT Admission Guide for NRIs",
      "url": `${BASE_URL}/colleges/counselling/dasa-ciwg`
    }
  },
  {
    path: '/colleges/counselling/josaa',
    robots: CF_COLLEGE_TOOLS_READY ? 'index, follow' : 'noindex, follow',
    renderPublicBody: true,
    title: 'JoSAA Counselling 2026 | Seat Matrix & Cutoffs',
    description: 'JoSAA 2026 official guidance: business rules, opening and closing ranks across all rounds, document checklists, and seat rules.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'JoSAA Counselling Authority Guide & Business Rules',
    bodyContent: `
      <p>Centralised seat allocation for premier Indian institutions (IITs, NITs, IIITs, GFTIs). Multi-year closing ranks, category reservation rules, and freeze/float/slide choice management.</p>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": "JoSAA 2026 Counselling Guide: IITs, NITs, IIITs Seat Matrix and Cutoffs",
      "url": `${BASE_URL}/colleges/counselling/josaa`
    }
  },
  {
    path: '/colleges/counselling/neet',
    robots: CF_COLLEGE_TOOLS_READY ? 'index, follow' : 'noindex, follow',
    renderPublicBody: true,
    title: 'MCC NEET UG Counselling 2026 | AIQ Admissions',
    description: 'MCC NEET UG 2026 complete overview: 15% All India Quota, 85% state quota rules, AIIMS seat matrix, and fee structures.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'MCC NEET UG Counselling: MBBS & BDS Admission Architecture',
    bodyContent: `
      <p>Centralised allocation for 15% AIQ MBBS/BDS seats, 100% Deemed/Central Universities, AIIMS, and JIPMER. Statutory document requirements and closing cutoff trends.</p>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": "NEET UG Counselling Guide: MBBS and BDS Seat Matrix",
      "url": `${BASE_URL}/colleges/counselling/neet`
    }
  },
  {
    path: '/colleges/state/maharashtra',
    robots: CF_COLLEGE_TOOLS_READY ? 'index, follow' : 'noindex, follow',
    renderPublicBody: true,
    title: 'Top Colleges in Maharashtra 2026 | Rankings, Fees & Cutoffs',
    description: 'Explore indexed colleges and universities in Maharashtra. Review official NIRF rankings and AISHE directory records.',
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'Colleges and Universities in Maharashtra',
    bodyContent: `
      <p>Explore engineering, medical, management, and arts institutions across Maharashtra including Mumbai, Pune, Nagpur, and Aurangabad indexed from AISHE and NIRF public directories.</p>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": "Colleges in Maharashtra",
      "url": `${BASE_URL}/colleges/state/maharashtra`
    }
  },
  {
    path: '/colleges/state/karnataka',
    robots: CF_COLLEGE_TOOLS_READY ? 'index, follow' : 'noindex, follow',
    renderPublicBody: true,
    title: 'Top Colleges in Karnataka 2026 | Rankings, Fees & Cutoffs',
    description: 'Explore indexed colleges in Karnataka alongside published NIRF rankings and AISHE institutional directories.',
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'Colleges and Universities in Karnataka',
    bodyContent: `
      <p>Explore engineering, medical, and management institutions in Bangalore, Mangalore, Mysore, and Belgaum indexed from statutory AISHE and NIRF records.</p>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": "Colleges in Karnataka",
      "url": `${BASE_URL}/colleges/state/karnataka`
    }
  },
  {
    path: '/colleges/state/delhi',
    robots: CF_COLLEGE_TOOLS_READY ? 'index, follow' : 'noindex, follow',
    renderPublicBody: true,
    title: 'Top Colleges in Delhi NCR 2026 | Rankings, Fees & Cutoffs',
    description: 'Explore colleges and central universities in Delhi NCR with AISHE institutional identifiers and NIRF standings.',
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'Colleges and Universities in Delhi NCR',
    bodyContent: `
      <p>Explore IIT Delhi, DTU, NSUT, Delhi University colleges, IIIT Delhi, and institutions across the National Capital Region mapped to public AISHE and NIRF datasets.</p>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": "Colleges in Delhi NCR",
      "url": `${BASE_URL}/colleges/state/delhi`
    }
  },
  {
    path: '/colleges/data-and-methods',
    noindex: isReversibleNoindex('/colleges/data-and-methods'),
    robots: getReversibleRobotsDirective('/colleges/data-and-methods'),
    canonicalUrl: `${BASE_URL}/colleges/data-and-methods`,
    renderPublicBody: true,
    title: 'Data Sources & Methodology | CareerPilot College Finder',
    description: 'Open provenance documentation for CareerPilot College Finder: live AISHE & NIRF coverage, neutrality standards, and planned cutoff verification.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'Data Sources, Provenance & Neutrality Charter',
    bodyContent: `
      <p>CareerPilot College Finder indexes 71,023 active Indian higher education institutions (71,024 AISHE-cataloged records) alongside 543 NIRF 2025 ranking entries across 326 institutions. Fee structures, placement disclosures, program seat matrices, and entrance cutoffs currently hold zero promoted production rows and are never fabricated in static HTML snapshots.</p>
      <h2>Live Statutory Datasets in Production</h2>
      <ul>
        <li><strong>AISHE (Ministry of Education, <a href="https://aishe.gov.in/">aishe.gov.in</a>):</strong> Official institution names, statutory AISHE codes (<code>U-</code> prefixed university codes and <code>C-</code> prefixed college codes), districts, states, institution categories, and years of establishment across 63,588 cataloged records.</li>
        <li><strong>NIRF (<a href="https://www.nirfindia.org/">nirfindia.org</a>):</strong> National Institutional Ranking Framework 2025 rank entries (543 rows covering 326 institutions).</li>
      </ul>
      <h2>Planned Cutoff Pipeline &amp; Modeling Charter</h2>
      <p>The college admission predictor stays disabled and excluded from indexing until audited cutoff datasets are loaded into production. When audited <a href="https://josaa.nic.in/">JoSAA</a> and <a href="https://mcc.nic.in/">MCC</a> cutoff data is loaded, the ingestion pipeline will tag records with source URLs, counselling round metadata, and SHA-256 snapshot checksums, quarantine unmapped raw institution aliases to prevent cross-campus contamination, and model entrance rank movements using log-normal residuals (<code>ln(R) ~ N(&mu;, &sigma;&sup2;)</code>) with hierarchical Bayesian variance shrinkage and strict monotonicity guarantees.</p>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      "headline": "College Finder Data Sources & Provenance Documentation",
      "url": `${BASE_URL}/colleges/data-and-methods`
    }
  },
  {
    path: '/colleges/transparency',
    noindex: false,
    robots: 'index, follow',
    renderPublicBody: true,
    title: 'Data Transparency & Neutrality Statement | CareerPilot',
    description: 'CareerPilot Neutrality Charter: Unbiased college rankings, objective cutoff tracking, and independent admission guidance without commercial distortion.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'Institutional Neutrality Charter & Governance',
    bodyContent: `
      <p>CareerPilot College Finder operates on an uncompromising charter of algorithmic neutrality, institutional independence, and student-first data ethics. Recommendations exist solely to help students and families evaluate authentic options honestly.</p>
      <h2>Four Enforcement Pillars</h2>
      <ul>
        <li><strong>Zero Paid Rankings:</strong> No college or university can pay to be listed, boost its search position, or alter its calculated admission probability. Rankings reflect only statutory sources such as NIRF and NAAC.</li>
        <li><strong>Zero Student Lead Selling:</strong> Student phone numbers, email addresses, exam ranks, and advisor chats are never sold or transferred to commercial lead aggregators or private college admissions desks.</li>
        <li><strong>Zero Sponsored Placement:</strong> Counselling choice lists follow deterministic expected-utility mathematics grounded in candidate preferences and historical cutoffs.</li>
        <li><strong>Audited Primary Sources:</strong> Every published statutory fact links back to its source authority, academic cycle year, and SHA-256 snapshot digest.</li>
      </ul>
      <h2>DPDP Act 2023 Rights &amp; Grievance Redressal</h2>
      <p>Under India&rsquo;s Digital Personal Data Protection (DPDP) Act 2023, CareerPilot processes student inputs strictly for counselling evaluation with ephemeral scorecard handling, minimum k &ge; 5 anonymity suppression on student reviews, and atomic profile deletion via settings. Data disputes or institutional corrections can be submitted via <code>${SITE_CONFIG.emails.grievance}</code> or via our <a href="/privacy-policy#grievance-officer">Grievance Officer</a> listing. We aim to acknowledge general support requests within 3 business days.</p>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": "Data Transparency & Neutrality Statement",
      "url": `${BASE_URL}/colleges/transparency`
    }
  },
  {
    path: '/colleges/management/profile-fit',
    robots: CF_COLLEGE_TOOLS_READY ? 'index, follow' : 'noindex, follow',
    renderPublicBody: true,
    title: 'MBA Profile Fit Evaluator | Top B-School Eligibility & Odds',
    description: 'Evaluate your academic profile (10th/12th/Graduation/Work Ex) against selection criteria for IIMs, XLRI, FMS, and top Indian B-schools.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'MBA & B-School Composite Score & Profile Fit Evaluator',
    bodyContent: `
      <p>Evaluate composite scoring metrics for premier Indian management institutes based on published selection criteria.</p>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "MBA Profile Fit Evaluator",
      "url": `${BASE_URL}/colleges/management/profile-fit`
    }
  },
  {
    path: '/colleges/compare',
    robots: CF_COLLEGE_TOOLS_READY ? 'index, follow' : 'noindex, follow',
    renderPublicBody: true,
    title: 'Compare Colleges Side-by-Side | NIRF, Fees, Placements & Cutoffs',
    description: 'Direct side-by-side comparison of Indian colleges. Compare official NIRF metrics, median salary, fee breakdowns, and cutoff ranks.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'Multi-College Side-by-Side Comparison Engine',
    bodyContent: `
      <p>Compare colleges side-by-side with statutory-sourced data on NIRF ranking, placement CTC packages, annual tuition fees, and admission cutoff ranks.</p>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "College Comparison Engine",
      "url": `${BASE_URL}/colleges/compare`
    }
  },
  {
    path: '/colleges/advisor',
    noindex: false,
    robots: CF_COLLEGE_TOOLS_READY ? 'index, follow' : 'noindex, follow',
    renderPublicBody: true,
    title: 'AI College Fit Advisor | Personalized College Recommendations',
    description: 'Find colleges matching your rank, budget, preferred state, and branch goals. Objective algorithmic shortlisting.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'AI College Fit & Preference Matcher',
    bodyContent: `
      <p>Personalized college shortlisting based on historical cutoff trends, budget preferences, and location criteria.</p>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "AI College Advisor",
      "url": `${BASE_URL}/colleges/advisor`
    }
  },
  {
    path: '/colleges/verify',
    noindex: false,
    robots: CF_COLLEGE_TOOLS_READY ? 'index, follow' : 'noindex, follow',
    renderPublicBody: true,
    title: 'College Data Verification & Institutional Claims | CareerPilot',
    description: 'Verify institutional credentials, report corrections, and submit official gazette notifications for validation by our data team.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'Institutional Verification & Correction Request Portal',
    bodyContent: `
      <p>Institutional claim submission and public data correction tracking for higher education data accuracy.</p>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Institutional Verification Portal",
      "url": `${BASE_URL}/colleges/verify`
    }
  },
  {
    path: '/teachers',
    noindex: true, // F4: empty until DB has data — React component self-heals via Helmet when populated
    title: 'Teacher Directory | Find Qualified Tutors Near You',
    description: 'Discover qualified tutors by subject, class, and city. Compare profiles, ratings, and fees before booking.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'Find Qualified Teachers and Tutors Near You',
    bodyContent: `
      <p>Browse CareerPilot's directory of qualified teachers and tutors. Search by subject, class level, city, and teaching mode (online or home tuition). Read student reviews and compare fees before booking.</p>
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
    noindex: true,
    robots: 'noindex, follow',
    title: 'Home Tuition Finder | Home Tutors in India',
    description: 'Find dedicated home tutors for school and competitive exams. Browse profiles, reviews, and pricing in your city.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'Find Home Tutors in Your City',
    bodyContent: `
      <p>Connect with home tutors who come to your doorstep. Find tutors for school subjects, board exam preparation, JEE, NEET, and more. Explore profiles and student reviews before booking.</p>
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
    title: 'Counselor Connect | Book Career Counselors Online',
    description: 'Book career counselors for stream selection, college planning, and long-term career strategy.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'Book Career Counselors Online',
    bodyContent: `
      <p>CareerPilot connects students with career counselors across India. Whether you need help with stream selection after Class 10, college planning for JEE or NEET qualifiers, or long-term career strategy  our counselors guide you at every step.</p>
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
        <li>Professional counselors for academic and entrance exam guidance</li>
        <li>Book 1-on-1 sessions online from anywhere in India</li>
        <li>Affordable pricing  sessions starting from ?299</li>
        <li>Specialised counselors for every stream and entrance exam</li>
        <li>Post-session follow-up and action plan provided</li>
      </ul>`
  },
  {
    path: '/papers',
    title: 'Previous Year Papers & Exam Patterns | CareerPilot',
    description: 'Explore previous year paper listings and exam patterns for JEE Main, NEET UG, CBSE, and SSC CGL on CareerPilot alongside official exam archive links.',
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'Previous Year Question Paper Listings & Exam Patterns',
bodyContent: `
      <section style="margin-bottom:28px">
        <h2>Previous Year Examination Papers &amp; Patterns</h2>
        <p>Explore question paper listings, exam structures, and official board portals for JEE Main, NEET UG, CBSE board exams, and SSC CGL. Analyze past paper format, question distribution, and official marking rules.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Featured Examination Papers</h2>
        <ul>
          <li><strong>JEE Main (Physics, Chemistry, Mathematics):</strong> Previous year paper listings for engineering entrance preparation.</li>
          <li><strong>NEET UG (Physics, Chemistry, Biology):</strong> Medical entrance paper listings for pattern review.</li>
          <li><strong>Central Board (CBSE) Class 10 &amp; Class 12:</strong> Board examination listings for Mathematics, Science, Physics, Chemistry, and English.</li>
          <li><strong>SSC CGL (Tier-1):</strong> Central government recruitment examination practice listings.</li>
          <li><strong>AKTU B.Tech Semester Papers:</strong> University semester examination question paper listings for engineering disciplines.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Effective Preparation Strategies</h2>
        <p>Practicing under timed conditions using past exam patterns is the most reliable predictor of competitive examination success. Analyze question distribution, review high-weightage topics, and simulate real testing environments.</p>
      </section>`,
  },
  {
    path: '/accommodation',
    noindex: true,
    robots: 'noindex, follow',
    title: 'FindPG | Student PG and Hostel Search in India',
    description: 'Search student PGs and hostels by city, budget, and amenities. Compare options and shortlist the best stay.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'Find Student PGs and Hostels Near Your College',
    bodyContent: `
      <p>Search student PGs, hostels, and apartments near top colleges and universities. Filter by city, budget, gender preference, and amenities like Wi-Fi, food, and AC.</p>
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
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'Internships and Entry-Level Jobs for Students',
    bodyContent: `
      <p>Find internships and entry-level job opportunities for college students and fresh graduates. Filter by domain, stipend, duration, location, and work mode (remote, hybrid, or on-site).</p>
      <h2>Popular Internship &amp; Career Categories</h2>
      <ul>
        <li>Software engineering, frontend, backend, full stack, and mobile application development internships</li>
        <li>Data science, business analytics, data engineering, and machine learning research roles</li>
        <li>Digital marketing, content writing, search engine optimization, and social media management internships</li>
        <li>Finance, chartered accountancy articleship, equity research, and investment banking analyst internships</li>
        <li>Product management, UI/UX design, user research, and technical design trainee positions</li>
        <li>Research assistantships, think tank fellowships, and university laboratory internships</li>
        <li>Government ministry schemes and PSU summer internship programmes across Indian states</li>
      </ul>
      <h2>Guidelines for Freshers and College Job Seekers</h2>
      <p>Landing your first internship or graduate position requires strategic preparation. Focus on highlighting concrete academic coursework projects, published GitHub repositories, live demo links, and quantifiable outcomes rather than generic resume summaries.</p>
      <p>Ensure that your technical profiles and professional summaries accurately reflect the tools and languages you have practiced. CareerPilot never charges candidates any fees for job applications, interview scheduling, or placement assistance. Always verify that employer communications come from official corporate email addresses, and report any suspicious requests immediately.</p>
      <h2>About These Listings</h2>
      <p>Listings are collected from publicly available employer career pages. We link to each employer's own application page. Details can change or close without notice, so always confirm on the employer's official site before applying. CareerPilot never charges candidates any fee.</p>
      <h2>Evaluating Job Posts and Employer Authenticity</h2>
      <p>When reviewing job postings, carefully examine the job responsibilities, required technical skills, and compensation structure. Legitimate employers never charge upfront fees for interviews, training material, background checks, or laptop deposits. Always verify that communications originate from an official company email address rather than generic public mailboxes. Cross-reference company profiles on official websites and corporate registries before sharing sensitive documents. If a listing guarantees unrealistic compensation without relevant evaluation or requests immediate payment for application processing, treat it as a red flag and report it immediately.</p>`,
  },
  {
    path: '/coaching',
    noindex: true,
    robots: 'noindex, follow',
    title: 'Coaching Institutes in India - Compare Exam Prep Centers',
    description: 'Search coaching institutes for JEE, NEET, UPSC, CAT, SSC, and more. Compare fees, batch sizes, reviews, and programs across India.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'Compare Coaching Institutes for JEE, NEET, UPSC, CAT',
    bodyContent: `
      <p>Find and compare coaching institutes near you. Read student reviews, compare batch sizes, fee structures, faculty profiles, and selection records before enrolling.</p>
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
    title: 'Entrance Exam Directory | Official Portals & Schedule Guide',
    description: 'Directory of major Indian entrance exams: JEE, NEET, CAT, GATE, CLAT, UPSC, NDA. Official portal links and schedule tracking guidance.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'Indian Entrance Exams Directory — Official Portals & Schedule Guide',
    bodyContent: `
      <p>Never rely on unverified third-party exam dates. CareerPilot's Entrance Exam Directory provides direct links to the official examination portals and conducting authorities for over 20 major Indian competitive, technical, medical, and civil services examinations.</p>
      <h2>How to Track Official Examination Schedules</h2>
      <p>Official examination dates, application windows, and admit card releases are subject to notifications issued by the respective conducting bodies. To ensure candidate accuracy:</p>
      <ul>
        <li>Always verify application start and closing dates through the official conducting authority portal.</li>
        <li>Download the official information bulletin for syllabus, eligibility criteria, and examination pattern details.</li>
        <li>Monitor public notices released by national testing agencies such as NTA, UPSC, SSC, and IIT/IIM convenors.</li>
      </ul>
      <h2>Key National Examinations Tracked</h2>
      <ul>
        <li><strong>Engineering Entrance:</strong> JEE Main, JEE Advanced, BITSAT, VITEEE, and GATE.</li>
        <li><strong>Medical Entrance:</strong> NEET-UG and AIIMS INI-CET for medical programmes.</li>
        <li><strong>Management &amp; Law:</strong> CAT, XAT, SNAP, and CLAT for premier business and law colleges.</li>
        <li><strong>Public Services &amp; Defence:</strong> UPSC Civil Services, NDA, CDS, and SSC CGL.</li>
        <li><strong>Design &amp; Architecture:</strong> NIFT, NID DAT, UCEED, and NATA.</li>
        <li><strong>Central University Admissions:</strong> CUET-UG for central and participating universities.</li>
      </ul>`,
  },
  {
    path: '/exams/jee-main',
    title: 'JEE Main Guide: Pattern, Eligibility & Strategy | CareerPilot',
    description: 'Complete JEE Main guide: exam pattern, marking scheme, eligibility (75% rule), syllabus breakdown, and preparation roadmap from CareerPilot.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'JEE Main: Complete Exam Pattern, Eligibility, Syllabus & Strategy',
    bodyContent: `
      <section style="margin-bottom:28px">
        <h2>Joint Entrance Examination (Main) — Comprehensive Overview</h2>
        <p>The Joint Entrance Examination (Main), popularly known as JEE Main, is India's premier national computer-based entrance examination conducted by the National Testing Agency (NTA). It governs undergraduate engineering (B.Tech / B.E.) and architecture admissions across 31 National Institutes of Technology (NITs), 26 Indian Institutes of Information Technology (IIITs), and 38 Centrally Funded Technical Institutes (CFTIs). Furthermore, achieving an All India Rank (AIR) within the top 2,50,000 candidates qualifies aspirants to register for JEE Advanced for admission into the 23 prestigious Indian Institutes of Technology (IITs).</p>
        <p>Administered in two independent cycles annually (Session 1 in January and Session 2 in April), JEE Main allows students to sit for either one or both exam sessions. For candidates appearing in both sessions, the NTA calculates a normalized NTA Score (percentile), and the highest score among both sessions is retained for the final All India Rank computation. This multi-session format minimizes the impact of adverse test-day circumstances and provides an equitable opportunity for score improvement.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Exam Pattern, Section Allocation &amp; Marking Scheme (+4 / -1)</h2>
        <p>Paper 1 for B.E. / B.Tech aspirants comprises 75 compulsory questions across three subjects: Mathematics, Physics, and Chemistry (25 per subject) for a maximum score of 300 marks over a duration of 3 hours (180 minutes). PwD candidates receive an extra compensatory duration of 60 minutes.</p>
        <ul>
          <li><strong>Section A (Multiple Choice Questions):</strong> 20 mandatory MCQs per subject. Each question features four options with exactly one correct answer.</li>
          <li><strong>Section B (Numerical Value Questions):</strong> 5 mandatory numerical questions per subject (NTA discontinued COVID-era optional choices from JEE Main 2025 onwards).</li>
          <li><strong>Marking Formula:</strong> +4 marks are awarded for each correct response, while -1 mark is deducted for each incorrect answer across both Section A and Section B. Unattempted questions carry zero penalty.</li>
          <li><strong>Testing Mode &amp; Medium:</strong> Administered as a nationwide Computer Based Test (CBT) across 13 languages: English, Hindi, Assamese, Bengali, Gujarati, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, Telugu, and Urdu.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Eligibility Criteria &amp; The 75% Board Rule</h2>
        <p>Candidates must fulfill statutory educational qualifications to appear for the examination and secure admission through Joint Seat Allocation Authority (JoSAA) counseling:</p>
        <ul>
          <li><strong>Age Benchmark:</strong> There is no age limit for candidates appearing in JEE Main.</li>
          <li><strong>Qualifying Examination:</strong> Passed Class 12 or equivalent examination in the current year or the preceding two consecutive academic years (maximum 3 consecutive years).</li>
          <li><strong>Mandatory Subjects:</strong> Physics and Mathematics as compulsory subjects, alongside Chemistry, Biotechnology, Biology, or a Technical Vocational subject.</li>
          <li><strong>Admission Benchmark for NITs, IIITs &amp; GFTIs:</strong> Securing a seat in an NIT, IIIT, or CFTI requires at least 75% aggregate marks in the Class 12 board examination (65% for SC/ST candidates), or ranking within the top 20 percentile cutoff of the candidate's respective education board.</li>
          <li><strong>Central Reservation Quotas:</strong> General-EWS (10%), OBC-NCL (27%), Scheduled Castes (15%), Scheduled Tribes (7.5%), and Persons with Disabilities (5% horizontal).</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>High-Yield Subject Syllabus &amp; Key Focus Areas</h2>
        <ul>
          <li><strong>Physics (High Weightage):</strong> Modern Physics (Photoelectric Effect, Dual Nature, Semiconductors), Current Electricity, Magnetic Effects of Current, Alternating Current, Work-Energy-Power, Rotational Dynamics, Thermodynamics, and Ray Optics.</li>
          <li><strong>Chemistry (High Scoring):</strong> Coordination Compounds, Chemical Bonding, General Organic Chemistry (GOC) reaction mechanisms, Thermodynamics, Chemical Kinetics, Solutions, and Carbonyl Compounds. Strict NCERT textbook mastery is required for Inorganic and Organic sections.</li>
          <li><strong>Mathematics (Analytical Depth):</strong> Vectors and 3D Geometry, Matrices and Determinants, Definite Integration, Differential Equations, Sequence and Series, Binomial Theorem, and Coordinate Geometry (Conic Sections).</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Structured 4-Stage Preparation Roadmap</h2>
        <ol>
          <li><strong>Stage 1: Foundational Syllabus Mastery (Months 1–4):</strong> Complete Class 11 and 12 NCERT theory across all subjects. Solve in-text and exemplar questions and maintain a formula summary notebook.</li>
          <li><strong>Stage 2: Chapter-Wise PYQ Solving (Months 5–7):</strong> Solve 5 to 10 years of authentic previous year question papers sorted by chapter. Analyze repeating question formats in Section B numerical problems.</li>
          <li><strong>Stage 3: Timed Computer-Based Mocks (Months 8–9):</strong> Attempt two 3-hour full-length mock tests per week during official shift hours (9:00 AM–12:00 PM or 3:00 PM–6:00 PM). Maintain an error log and restrict negative marks to fewer than 15 total marks.</li>
          <li><strong>Stage 4: Final Revision Sprint (Final 30 Days):</strong> Daily formula review, organic reaction charts revision, and re-solving weak spots documented in your error log. Avoid learning new topics in the final month.</li>
        </ol>
      </section>

      <section style="margin-bottom:28px">
        <h2>Frequently Asked Questions</h2>
        <div style="margin-bottom:16px">
          <h3>Is the 75% board aggregate marks rule mandatory simply to appear in JEE Main?</h3>
          <p>No. Any candidate who has passed Class 12 can appear in JEE Main to obtain an NTA percentile score. The 75% aggregate requirement (or top 20 percentile) is strictly an admission requirement enforced during JoSAA and CSAB counseling for NITs, IIITs, and CFTIs.</p>
        </div>
        <div style="margin-bottom:16px">
          <h3>Does Section B have negative marking in JEE Main?</h3>
          <p>Yes. As per current NTA guidelines, negative marking of -1 is applicable to both Section A (MCQs) and Section B (Numerical Value Questions). +4 marks are awarded for a correct answer, -1 for an incorrect answer, and 0 for unattempted questions.</p>
        </div>
        <div style="margin-bottom:16px">
          <h3>How many times can a candidate sit for JEE Main?</h3>
          <p>Candidates can appear in JEE Main for a maximum of 3 consecutive academic years starting from the year they pass Class 12. In each year, they may appear in either Session 1, Session 2, or both.</p>
        </div>
      </section>`,
    schema: [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": "JEE Main: Comprehensive Guide to Exam Pattern, Eligibility, Syllabus & Preparation",
        "description": "Complete breakdown of JEE Main pattern, 300-mark distribution, 75% eligibility rule, subject weightage, and roadmap.",
        "url": `${BASE_URL}/exams/jee-main`,
        "datePublished": "2026-11-20",
        "dateModified": "2026-11-25",
        "author": { "@type": "Organization", "name": "CareerPilot Editorial Team", "url": BASE_URL },
        "publisher": { "@type": "Organization", "name": "CareerPilot", "url": BASE_URL, "logo": { "@type": "ImageObject", "url": `${BASE_URL}/logo512.png` } }
      },
      {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
                  {
                        "@type": "Question",
                        "name": "Is the 75% board marks criterion mandatory to appear in JEE Main?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "No. There is no minimum percentage requirement in Class 12 simply to sit for JEE Main and obtain an NTA percentile score. However, to secure admission into NITs, IIITs, and CFTIs through JoSAA or CSAB counseling, candidates must score at least 75% aggregate marks in their Class 12 board examination (65% for SC/ST/PwD candidates), or rank within the top 20 percentile cutoff of their respective board."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "Does Section B (Numerical Value Questions) have negative marking?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "Yes. As per current NTA examination guidelines, negative marking of -1 is strictly applicable to both Section A (MCQs) and Section B (Numerical Value Questions). For every correct numerical answer, +4 marks are awarded, while -1 mark is deducted for incorrect numerical entries. Unattempted questions carry zero marks."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "How many times can a student appear for JEE Main?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "Candidates can appear for JEE Main for a maximum of 3 consecutive academic years starting from the year they appear for their Class 12 board examinations. Within each academic year, candidates may choose to appear in either one or both conducted sessions (Session 1 and Session 2)."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "How is the final All India Rank (AIR) calculated if I appear in both sessions?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "If you appear in both Session 1 and Session 2, the NTA considers the higher (best) of the two NTA percentile scores for the compilation of the final All India Rank list. Ranks are determined based on normalized percentiles across all test sessions, and tie-breaking criteria prioritize higher percentiles in Mathematics, followed by Physics and Chemistry."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "What is the ideal order of attempting subjects during the 3-hour exam?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "While individual preferences vary, the most widely recommended and time-tested order is Chemistry first (taking 35 to 45 minutes), followed by Physics (taking 50 to 60 minutes), and finally Mathematics (taking 70 to 80 minutes). Finishing Chemistry rapidly builds confidence and leaves an adequate time cushion for the lengthier calculations typically found in the Mathematics section."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "What documents are mandatory to enter the JEE Main exam center?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "Candidates must carry: 1) Printed NTA Admit Card with the self-declaration (undertaking) signed in advance where indicated, 2) One original valid government-issued photo identification proof (e.g., Aadhaar Card with photo, Passport, Voter ID, Driving License, or School ID with photograph), and 3) One additional passport-size photograph identical to the one uploaded during online registration to be affixed on the attendance sheet."
                        }
                  }
            ]
      }
    ]
  },
  {
    path: '/exams/neet-ug',
    title: 'NEET UG Guide: Pattern, Syllabus & Cutoffs | CareerPilot',
    description: 'Complete NEET UG guide: 720-mark pattern, negative marking (+4/-1), eligibility criteria, NCERT syllabus breakdown, and medical preparation plan.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'NEET UG: Complete Exam Pattern, Eligibility, Syllabus & Strategy',
    bodyContent: `
      <section style="margin-bottom:28px">
        <h2>National Eligibility cum Entrance Test (Undergraduate) — Executive Mandate</h2>
        <p>The National Eligibility cum Entrance Test (Undergraduate), known nationwide as NEET UG, is India's sole and mandatory entrance examination for admission into undergraduate medical (MBBS), dental (BDS), Ayush (BAMS, BHMS, BUMS, BSMS), and veterinary/nursing programs across all recognized institutions in India. Administered by the National Testing Agency (NTA) under the statutory authority of the National Medical Commission (NMC), NEET UG standardizes medical admissions into over 1,15,000 MBBS seats across 700+ government, municipal, deemed, and private medical colleges, including all AIIMS institutions and JIPMER (per NMC / PIB 2024–25 data).</p>
        <p>Conducted once annually as an offline pen-and-paper examination utilizing optical mark recognition (OMR) sheets, NEET UG serves as the universal score engine for both the 15% All India Quota (AIQ) counseling administered by the Medical Counselling Committee (MCC) and the 85% State Quota counseling administered by respective state health departments. Starting from NEET UG 2025, NTA removed optional Section B questions and restored the 180-question, 180-minute compulsory test format.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Exam Pattern, 720-Mark Distribution &amp; Compulsory Pattern</h2>
        <p>The NEET UG examination presents 180 compulsory multiple-choice questions across Physics, Chemistry, and Biology (Botany &amp; Zoology) for a total of 720 marks within 3 hours (180 minutes), typically from 2:00 PM to 5:00 PM IST.</p>
        <ul>
          <li><strong>Subject Score Allocation:</strong> Physics (180 marks, 45 compulsory questions), Chemistry (180 marks, 45 compulsory questions), Botany (180 marks, 45 compulsory questions), and Zoology (180 marks, 45 compulsory questions). Biology accounts for exactly 50% of the total score (360 marks).</li>
          <li><strong>Compulsory Pattern (2025 Onwards):</strong> Optional choices in Section B and the extra 20 minutes introduced during the pandemic were discontinued, making all 180 questions mandatory to attempt within 180 minutes.</li>
          <li><strong>Marking Formula:</strong> +4 marks are awarded for each correct response; -1 mark is deducted for each incorrect answer bubbled on the OMR sheet. Darkening multiple bubbles for a single question results in a -1 mark penalty. Unattempted questions carry zero penalty.</li>
          <li><strong>Examination Mode &amp; Medium:</strong> Administered in pen-and-paper OMR format across 13 languages: English, Hindi, Assamese, Bengali, Gujarati, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, Telugu, and Urdu.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Eligibility Criteria &amp; Statutory Regulations</h2>
        <ul>
          <li><strong>Age Benchmark:</strong> Candidates must be at least 17 years old on or before December 31 of the year of admission. In accordance with National Medical Commission directives, there is NO upper age limit for appearing in NEET UG.</li>
          <li><strong>Qualifying Academic Background:</strong> Passed Class 12 or equivalent qualifying examination with Physics, Chemistry, Biology/Biotechnology, and English. Candidates with Biology as an additional subject are also fully eligible.</li>
          <li><strong>Minimum Marks Benchmark:</strong> A minimum aggregate of 50% marks in Physics, Chemistry, and Biology (PCB) in Class 12 for General category candidates (45% for General-PwD, and 40% for SC, ST, and OBC-NCL candidates).</li>
          <li><strong>Attempt Boundaries:</strong> There is no cap on the number of attempts permitted. Aspirants may sit for the examination as many times as desired provided age eligibility is met.</li>
          <li><strong>National Quotas &amp; Reservations:</strong> General-EWS (10%), OBC-NCL (27%), Scheduled Castes (15%), Scheduled Tribes (7.5%), and Persons with Benchmark Disabilities (5% horizontal reservation).</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>High-Yield Subject Breakdown &amp; NCERT Prioritization</h2>
        <ul>
          <li><strong>Biology (360 Marks — The Score Engine):</strong> The majority of NEET Biology questions align closely with Class 11 and 12 NCERT textbooks. Key high-yield units include Human Physiology (Endocrine, Neural, Circulatory), Genetics and Evolution (Mendelian Genetics, Molecular Basis of Inheritance), Ecology and Environment, Cell Biology and Division, and Plant Physiology.</li>
          <li><strong>Chemistry (180 Marks — Conceptual Balance):</strong> Coordination Compounds, Chemical Bonding, General Organic Chemistry (reaction mechanisms and name reactions), Carbonyl Compounds, Chemical Equilibrium, Solutions, and Thermodynamics.</li>
          <li><strong>Physics (180 Marks — The Rank Decider):</strong> Modern Physics and Nuclear Physics, Current Electricity, Semiconductor Devices, Ray and Wave Optics, Thermodynamics, and Laws of Motion. Formulaic precision and unit consistency are critical.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Month-by-Month Medical Preparation Strategy</h2>
        <ol>
          <li><strong>Stage 1: Line-by-Line NCERT Assimilation (Months 1–4):</strong> Read NCERT Biology thoroughly at least twice. Master all diagram labels, footnote tables, and unit summaries. Build formula reference sheets for Physics and Chemistry.</li>
          <li><strong>Stage 2: High-Volume Question Practice (Months 5–7):</strong> Solve 15 years of authentic NEET previous year questions. Target answering 90 Biology questions in 40 to 45 minutes with high accuracy. Maintain a dedicated error log.</li>
          <li><strong>Stage 3: Full-Length OMR Simulations (Months 8–9):</strong> Take two full-length 180-question mock tests per week strictly using physical printed OMR sheets between 2:00 PM and 5:00 PM to align your biological clock with test day.</li>
          <li><strong>Stage 4: High-Yield Revision Sprint (Final 30 Days):</strong> Rapid sweeps of NCERT Biology, daily revision of Physics formula charts and organic chemical reactions, and reviewing documented errors from mock tests.</li>
        </ol>
      </section>

      <section style="margin-bottom:28px">
        <h2>Frequently Asked Questions</h2>
        <div style="margin-bottom:16px">
          <h3>Is there an upper age limit to appear for NEET UG?</h3>
          <p>No. Under current National Medical Commission directives and Supreme Court rulings, the upper age limit for NEET UG has been removed. Any candidate who is at least 17 years old by December 31 of the admission year is eligible to appear.</p>
        </div>
        <div style="margin-bottom:16px">
          <h3>Are students with Biology as an additional subject eligible for NEET UG?</h3>
          <p>Yes. As per the latest NMC guidelines and judicial rulings, students who passed Biology or Biotechnology as an additional (optional) subject in Class 12 are fully eligible to take NEET UG and qualify for medical admissions.</p>
        </div>
        <div style="margin-bottom:16px">
          <h3>Are all 180 questions compulsory in NEET UG 2025 onwards?</h3>
          <p>Yes. Starting with NEET UG 2025, NTA removed optional Section B questions and extra 20 minutes, restoring 180 compulsory questions (45 Physics, 45 Chemistry, 90 Biology) to be completed in 180 minutes.</p>
        </div>
      </section>`,
    schema: [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": "NEET UG: Comprehensive Guide to Pattern, Eligibility, NCERT Syllabus & Medical Admission Plan",
        "description": "Complete breakdown of NEET UG 720-mark pattern, negative marking, eligibility criteria, and NCERT-centric roadmap.",
        "url": `${BASE_URL}/exams/neet-ug`,
        "datePublished": "2026-11-20",
        "dateModified": "2026-11-25",
        "author": { "@type": "Organization", "name": "CareerPilot Editorial Team", "url": BASE_URL },
        "publisher": { "@type": "Organization", "name": "CareerPilot", "url": BASE_URL, "logo": { "@type": "ImageObject", "url": `${BASE_URL}/logo512.png` } }
      },
      {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
                  {
                        "@type": "Question",
                        "name": "Is there an upper age limit to appear for NEET UG?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "No. As per National Medical Commission (NMC) directives and Supreme Court orders, the upper age ceiling for NEET UG has been completely abolished. Candidates who are at least 17 years of age by December 31 of the examination year are eligible to apply, regardless of how old they are."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "Are students with Biology as an additional subject eligible for NEET UG?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "Yes. In accordance with the latest NMC guidelines and judicial rulings, candidates who have cleared Biology or Biotechnology as an additional (optional) subject in Class 12 after passing their core examinations are fully eligible to appear for NEET UG and participate in medical counseling."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "How is negative marking calculated in NEET UG?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "For every correct response, +4 marks are awarded. For every incorrect response marked on the OMR sheet, -1 mark is deducted from the total score. Unattempted questions carry zero penalty. If more than one bubble is darkened for a single question, it is treated as an incorrect response with a -1 mark penalty."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "Are all 180 questions compulsory in NEET UG 2025 onwards?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "Yes. Starting with NEET UG 2025, NTA removed the optional Section B questions and extra 20 minutes, restoring 180 compulsory questions (45 Physics, 45 Chemistry, 90 Biology) to be completed in 180 minutes."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "What is the safe score in NEET UG to secure a government MBBS seat?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "Cutoffs fluctuate significantly every year based on paper difficulty, candidate volume, and seat additions (as seen in score shifts between NEET UG 2024 and 2025). Rather than relying on a fixed mark target, verify recent All India Quota (15%) closing ranks on MCC (mcc.nic.in) and your State DME counselling portal."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "Is NCERT sufficient to score 340+ marks in NEET Biology?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "Yes. Recent NEET UG papers show that the overwhelming share of Biology questions map closely to NCERT Class 11 and 12 textbooks. Reading NCERT line-by-line, mastering all diagram labels, summary paragraphs, and tables, and pairing it with extensive PYQ practice is the most effective path to high Biology scores."
                        }
                  }
            ]
      }
    ]
  },
  {
    path: '/exams/gate',
    title: 'GATE Exam Guide: What Is GATE, Pattern & PSUs | CareerPilot',
    description: 'What is GATE exam? Complete details for engineers: 3-hour (180-min) 65-question CBT pattern, 100 marks, M.Tech IIT/NIT admissions, and PSU job scope.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'GATE: Complete Exam Pattern, Eligibility, Syllabus & Strategy',
    bodyContent: `
      <section style="margin-bottom:28px">
        <h2>Graduate Aptitude Test in Engineering (GATE) — Executive Overview</h2>
        <p>The Graduate Aptitude Test in Engineering (GATE) is India’s premier national examination testing comprehensive understanding of undergraduate subjects in Engineering, Technology, Architecture, Science, Commerce, and Humanities. Administered by the Indian Institute of Science (IISc) and seven zonal Indian Institutes of Technology (IIT Bombay, IIT Delhi, IIT Guwahati, IIT Kanpur, IIT Kharagpur, IIT Madras, and IIT Roorkee) on behalf of the National Coordination Board (NCB)-GATE, it serves as the benchmark evaluation for post-graduate admissions and prestigious public sector recruitment.</p>
        <p>GATE scores govern admission to Master of Technology (M.Tech), Master of Engineering (M.E.), and direct Ph.D. programs across all 23 IITs, IISc Bangalore, and 31 NITs (via COAP and CCMT counseling). Additionally, scores are utilized directly by premier Maharatna and Navratna Public Sector Undertakings (PSUs)—including ONGC, IOCL, NTPC, BHEL, BARC, HPCL, PGCIL, and GAIL—for recruitment to Executive Trainee and Group A engineering positions. GATE scores remain valid for higher education admissions for three consecutive academic years.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Exam Pattern, Question Types &amp; Virtual Calculator Rules</h2>
        <p>The GATE examination is a single-paper Computer Based Test (CBT) lasting 3 hours (180 minutes) with 65 questions totaling 100 marks (30 test disciplines in recent cycles; verify active papers on the official GATE portal). The paper features three distinct question types:</p>
        <ul>
          <li><strong>General Aptitude (GA):</strong> 10 mandatory questions (5 questions of 1-mark and 5 questions of 2-marks) totaling 15 marks, testing verbal ability and numerical reasoning.</li>
          <li><strong>Core Discipline &amp; Engineering Mathematics:</strong> 55 questions (25 questions of 1-mark and 30 questions of 2-marks) totaling 85 marks.</li>
          <li><strong>Multiple Choice Questions (MCQs):</strong> 4 options with exactly one correct answer. Negative marking applies: -1/3 mark for 1-mark questions, and -2/3 mark for 2-mark questions.</li>
          <li><strong>Multiple Select Questions (MSQs):</strong> 4 options where one or more choices may be correct. Full marks awarded only if all correct options are selected without any incorrect choice. There is NO partial marking and NO negative marking for MSQs.</li>
          <li><strong>Numerical Answer Type (NAT):</strong> Value entered via on-screen virtual numeric keypad rounded to specified decimal precision. There is NO negative marking for NAT questions.</li>
          <li><strong>Virtual Calculator:</strong> Physical calculators are strictly banned. An official virtual scientific calculator is provided directly on the testing interface for all calculations.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Eligibility Norms &amp; Pre-Final Year Criteria</h2>
        <p>GATE features progressive eligibility standards designed to enable early academic and career planning:</p>
        <ul>
          <li><strong>Pre-Final Year Students:</strong> Candidates currently in the 3rd year or higher of any undergraduate degree program in Engineering, Technology, Architecture, Science, Commerce, or Arts are fully eligible to appear.</li>
          <li><strong>Graduates:</strong> Any candidate who has already completed a recognized undergraduate degree program is eligible.</li>
          <li><strong>Age Limit:</strong> There is NO upper age limit for appearing in GATE.</li>
          <li><strong>Paper Combinations:</strong> Candidates may appear in either one paper or up to two approved paper combinations (such as CS + DA, or EC + EE) upon payment of requisite application fees.</li>
          <li><strong>Central Reservations:</strong> General-EWS (10%), OBC-NCL (27%), Scheduled Castes (15%), Scheduled Tribes (7.5%), and Persons with Disabilities (5% horizontal reservation).</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>High-Yield Syllabus &amp; High-Frequency Topics</h2>
        <ul>
          <li><strong>Engineering Mathematics &amp; General Aptitude (28–30 Marks):</strong> Linear Algebra (eigenvalues, systems of equations), Calculus (maxima/minima, multiple integrals), Probability and Statistics (Bayes theorem, normal distributions), and critical verbal/numerical aptitude.</li>
          <li><strong>Computer Science (CS Core):</strong> Data Structures &amp; Algorithms (trees, graphs, dynamic programming), Theory of Computation (DFA/NFA, Turing machines), Operating Systems (process sync, paging), DBMS (SQL, BCNF, transactions), and Computer Networks (TCP/IP, sliding window, routing).</li>
          <li><strong>Mechanical / Civil Engineering Core:</strong> Thermodynamics and fluid power cycles, Strength of Materials (Mohr circle, beam deflection), Manufacturing metal cutting, Soil Mechanics, and Structural indeterminate analysis.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Structured 4-Stage Preparation Roadmap</h2>
        <ol>
          <li><strong>Stage 1: Conceptual Foundations &amp; Mathematics (Months 1–4):</strong> Complete Engineering Mathematics and General Aptitude thoroughly. Build concise short notes for core subjects focusing on derivations and boundary assumptions.</li>
          <li><strong>Stage 2: Chapter-Wise PYQ Solving (Months 5–7):</strong> Solve 15 to 20 years of authentic GATE previous year question papers. Practice calculations strictly with the virtual calculator interface to build speed.</li>
          <li><strong>Stage 3: National-Level Test Series &amp; Slot Simulations (Months 8–9):</strong> Attempt 15 to 20 full-length 3-hour mocks during official slot hours (9:30 AM–12:30 PM or 2:30 PM–5:30 PM). Refine your strategy for tackling 1-mark questions first before attempting 2-mark problems.</li>
          <li><strong>Stage 4: High-Yield Revision Sprint (Final 30 Days):</strong> Daily formula sweeps, re-solving Error Log questions, and reviewing MSQ trap patterns. Avoid studying new topics in the final month.</li>
        </ol>
      </section>

      <section style="margin-bottom:28px">
        <h2>Frequently Asked Questions</h2>
        <div style="margin-bottom:16px">
          <h3>Are 3rd-year engineering students eligible to appear for GATE?</h3>
          <p>Yes. Candidates currently studying in their 3rd year or higher of any undergraduate degree program in Engineering, Technology, Architecture, Science, Commerce, or Arts are fully eligible to appear. The obtained score remains valid for 3 years for higher education admissions.</p>
        </div>
        <div style="margin-bottom:16px">
          <h3>Is there any negative marking for MSQs or NAT questions in GATE?</h3>
          <p>No. Negative marking applies strictly to Multiple Choice Questions (MCQs). For Multiple Select Questions (MSQs) and Numerical Answer Type (NAT) questions, there is zero negative marking and zero penalty for incorrect entries.</p>
        </div>
        <div style="margin-bottom:16px">
          <h3>How long is the GATE score valid for admission and PSU recruitment?</h3>
          <p>The GATE score is valid for 3 academic years for admission to M.Tech, M.E., MS, and Ph.D. programs across IITs, IISc, and NITs. However, for PSU recruitment, most organizations accept only the current-year GATE score as per their individual employment notifications.</p>
        </div>
      </section>`,
    schema: [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": "GATE: Comprehensive Guide to Exam Pattern, Eligibility, Syllabus & Preparation",
        "description": "Complete breakdown of GATE 100-mark CBT pattern, negative marking rules, PSU cutoffs, and 4-stage roadmap.",
        "url": `${BASE_URL}/exams/gate`,
        "datePublished": "2026-11-20",
        "dateModified": "2026-11-25",
        "author": { "@type": "Organization", "name": "CareerPilot Editorial Team", "url": BASE_URL },
        "publisher": { "@type": "Organization", "name": "CareerPilot", "url": BASE_URL, "logo": { "@type": "ImageObject", "url": `${BASE_URL}/logo512.png` } }
      },
      {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
                  {
                        "@type": "Question",
                        "name": "Are pre-final year (3rd year) undergraduate students eligible for GATE?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "Yes. Candidates currently studying in the 3rd or higher year of any undergraduate degree program in Engineering, Technology, Architecture, Science, Commerce, or Arts are fully eligible to appear for GATE. The obtained score remains valid for 3 years from the date of result declaration."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "Is there any negative marking for MSQs or NAT questions in GATE?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "No. Negative marking applies strictly to Multiple Choice Questions (MCQs), where 1/3 mark is deducted for 1-mark questions and 2/3 mark is deducted for 2-mark questions. For Multiple Select Questions (MSQs) and Numerical Answer Type (NAT) questions, there is zero negative marking and zero penalty for incorrect entries."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "How long is the GATE score valid for admission and PSU recruitment?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "The GATE score is valid for 3 academic years from the date of announcement of results for admission to M.Tech, M.E., MS, and direct Ph.D. programs across IITs, IISc, and NITs. However, for recruitment in Public Sector Undertakings (PSUs), most organizations accept only the current-year GATE score as per their individual employment notifications."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "Can a candidate appear for two papers in the same GATE examination?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "Yes. Candidates are permitted to appear in either one paper or up to two approved paper combinations from the official two-paper combination list (such as Computer Science and Data Science/AI, or Mechanical Engineering and Production). Additional application fees apply for the second paper, and the examination schedule is organized to avoid slot clashes."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "What is the difference between GATE Marks and GATE Score?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "GATE Marks are the actual raw marks (out of 100) obtained by a candidate in their examination paper. The GATE Score is a normalized score calculated on a scale of 1000 using a statutory formula that accounts for paper difficulty, mean marks, and standard deviation across sessions. Ranks and IIT shortlists are evaluated primarily using the GATE Score."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "Can candidates bring their own physical scientific calculator into the GATE hall?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "No. Physical calculators of any kind are strictly prohibited inside the examination center. Candidates must perform all mathematical operations using the official virtual scientific calculator provided directly on the computer screen during the test."
                        }
                  }
            ]
      }
    ]
  },
  {
    path: '/exams/cat',
    title: 'IIM CAT Exam: Total Marks, Pattern & Cutoff | CareerPilot',
    description: 'IIM CAT exam guide for MBA admissions: 2-hour CBT (40-min sections), +3/-1 MCQ & TITA rules, recent 204-mark (68-Q) format & IIM criteria.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'CAT: Complete Exam Pattern, Eligibility, Syllabus & Strategy',
    bodyContent: `
      <section style="margin-bottom:28px">
        <h2>Common Admission Test (CAT) — Executive Overview</h2>
        <p>The Common Admission Test (CAT) is India’s premier computer-based management entrance examination conducted annually by the Indian Institutes of Management (IIMs) on a rotational convenor basis. It serves as the primary screening examination for admission into postgraduate business administration programs (MBA / PGDM) across all 21 IIMs and over 100 top-tier management institutions across India, including FMS Delhi, SPJIMR Mumbai, MDI Gurgaon, and IIT management departments.</p>
        <p>Conducted across three testing sessions (morning, afternoon, and evening shifts) on a single test day in late November, CAT evaluates candidates across three distinct analytical domains: Verbal Ability and Reading Comprehension (VARC), Data Interpretation and Logical Reasoning (DILR), and Quantitative Ability (QA). The test is distinguished by its strict sectional time limit: candidates receive exactly 40 minutes per section and cannot navigate between sections or bank unused time.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Exam Pattern, Strict Sectional Limits &amp; TITA Format</h2>
        <p>In recent cycles, the CAT examination comprises 68 questions for 204 total marks over 2 hours (120 minutes; 66 questions / 198 marks in earlier cycles — verify annual updates on iimcat.ac.in):</p>
        <ul>
          <li><strong>Sectional Time Allocation:</strong> Exactly 40 minutes per section in an unalterable sequence: VARC (minutes 0 to 40), DILR (minutes 40 to 80), and QA (minutes 80 to 120). Unused time cannot be carried over, and section switching is disabled.</li>
          <li><strong>Verbal Ability &amp; Reading Comprehension (VARC):</strong> ~24 questions totaling 72 marks.</li>
          <li><strong>Data Interpretation &amp; Logical Reasoning (DILR):</strong> ~22 questions (caselet sets) totaling 66 marks.</li>
          <li><strong>Quantitative Ability (QA):</strong> ~22 questions totaling 66 marks, heavily weighted toward Arithmetic and Algebra.</li>
          <li><strong>Marking Scheme:</strong> +3 marks for each correct response, -1 mark for each incorrect MCQ. Non-MCQ (TITA - Type In The Answer) questions carry ZERO negative marking penalty.</li>
          <li><strong>Virtual Calculator:</strong> An on-screen basic virtual calculator is provided on the desktop terminal for basic arithmetic calculations.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Eligibility Criteria &amp; IIM Composite Scoring</h2>
        <ul>
          <li><strong>Academic Qualification:</strong> Bachelor’s Degree in any discipline with at least 50% aggregate marks (45% for SC, ST, and PwD candidates) or equivalent CGPA from a recognized university.</li>
          <li><strong>Final Year Students:</strong> Candidates appearing for their final year bachelor’s degree examination are fully eligible to apply.</li>
          <li><strong>Age Benchmark:</strong> There is NO upper age limit for appearing in CAT.</li>
          <li><strong>Work Experience:</strong> Work experience is NOT mandatory; fresh graduates compete alongside experienced corporate professionals.</li>
          <li><strong>IIM Composite Shortlisting:</strong> Shortlisting for WAT-PI rounds balances CAT percentile (sectional and overall), Class 10 and 12 marks, graduation CGPA, work experience, and academic/gender diversity points.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>High-Yield Focus Areas by Section</h2>
        <ul>
          <li><strong>VARC (72 Marks):</strong> Reading comprehension passages from philosophy, sociology, economics, and art history; central idea extraction, inference questions, para-summary, and para-jumbles.</li>
          <li><strong>DILR (66 Marks):</strong> Unstructured multi-variable caselets, arrangements, games and tournaments, set theory Venn diagrams, and missing cell tables.</li>
          <li><strong>QA (66 Marks):</strong> Arithmetic (percentages, profit/loss, TSD, time-work, mixtures) and Algebra (quadratic equations, inequalities, logarithms, functions) have historically accounted for the largest share of questions in the section.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Structured 4-Stage Preparation Roadmap</h2>
        <ol>
          <li><strong>Stage 1: Arithmetic Mastery &amp; Long-Form Reading (Months 1–3):</strong> Read 2 high-level editorial essays daily (Aeon, The Economist). Master Arithmetic and Algebra foundational concepts and eliminate reliance on physical calculators.</li>
          <li><strong>Stage 2: DILR Caselet Drills &amp; Sectional Tests (Months 4–6):</strong> Solve 250+ diverse DILR puzzle sets from past CAT papers. Practice 40-minute timed sectional tests to calibrate pacing and set-selection discernment.</li>
          <li><strong>Stage 3: Full-Length 120-Minute Mocks (Months 7–8):</strong> Attempt 20 to 25 full-length computer-based mocks under realistic test conditions matching your assigned slot timings. Conduct detailed 3-hour post-mock audits.</li>
          <li><strong>Stage 4: Percentile Preservation Sprint (Final 30 Days):</strong> Review formula sheets and error logs. Maintain strict accuracy discipline: avoid blind guessing in MCQs while leveraging non-negative TITA questions.</li>
        </ol>
      </section>

      <section style="margin-bottom:28px">
        <h2>Frequently Asked Questions</h2>
        <div style="margin-bottom:16px">
          <h3>What is the sectional time limit rule in CAT?</h3>
          <p>CAT enforces a strict, non-negotiable 40-minute time limit per section: VARC (minutes 0 to 40), DILR (minutes 40 to 80), and QA (minutes 80 to 120). When 40 minutes lapse, the section auto-submits and you cannot return to it.</p>
        </div>
        <div style="margin-bottom:16px">
          <h3>Do TITA (Type In The Answer) questions have negative marking?</h3>
          <p>No. TITA (Non-MCQ) questions carry zero negative marking. Candidates enter numerical answers using an on-screen virtual keyboard. Correct answers earn +3 marks, while incorrect or unattempted entries incur zero penalty.</p>
        </div>
        <div style="margin-bottom:16px">
          <h3>Is work experience mandatory to get admission into top IIMs?</h3>
          <p>No. Work experience is not mandatory to appear for CAT or secure admission into top IIMs. Many fresh graduates receive admission offers every year by achieving high percentiles and demonstrating strong academic records.</p>
        </div>
      </section>`,
    schema: [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": "CAT: Comprehensive Guide to Exam Pattern, Eligibility, Syllabus & Preparation",
        "description": "Complete breakdown of CAT 198-mark CBT pattern, strict 40-minute sectional limits, IIM composite scoring, and roadmap.",
        "url": `${BASE_URL}/exams/cat`,
        "datePublished": "2026-11-20",
        "dateModified": "2026-11-25",
        "author": { "@type": "Organization", "name": "CareerPilot Editorial Team", "url": BASE_URL },
        "publisher": { "@type": "Organization", "name": "CareerPilot", "url": BASE_URL, "logo": { "@type": "ImageObject", "url": `${BASE_URL}/logo512.png` } }
      },
      {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
                  {
                        "@type": "Question",
                        "name": "What is the sectional time limit rule in CAT?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "CAT has a strict, non-negotiable 40-minute time limit for each of the three sections: VARC (minutes 0 to 40), DILR (minutes 40 to 80), and QA (minutes 80 to 120). When 40 minutes lapse, the system automatically submits the section and moves to the next. You cannot revisit a section or carry forward unused minutes."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "Do TITA (Type In The Answer) questions have negative marking?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "No. TITA (Non-MCQ) questions carry zero negative marking. Candidates enter numerical or short text values using an on-screen keypad. Correct answers earn +3 marks, while incorrect or unattempted TITA entries incur 0 penalties."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "Is work experience mandatory to get a call from IIM Ahmedabad or IIM Bangalore?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "No. Work experience is not mandatory to appear for CAT or receive an interview shortlist. Thousands of fresh undergraduate graduates secure admission to IIM A, B, and C every year by achieving top percentiles and presenting strong Class 10/12/degree academic records."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "How is the IIM Composite Score calculated for interview shortlisting?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "Each IIM publishes its own independent admission criteria. The Composite Score is typically derived by weighting: CAT performance (40–60%), Class 10 board percentage (10–15%), Class 12 board percentage (10–15%), Graduation score (10–20%), Work experience duration (typically 5–10%), and Gender/Academic Diversity points (2–5%)."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "Can candidates use a physical calculator during CAT?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "No. Physical scientific or basic calculators are strictly prohibited. A basic on-screen virtual calculator (capable of addition, subtraction, multiplication, division, and square roots) is embedded directly into the testing terminal interface."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "What is academic diversity in IIM admissions?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "To ensure a balanced classroom profile, most IIMs award additional composite score points (ranging from 2 to 5 percentage points) to candidates holding non-engineering undergraduate degrees, such as Commerce, Economics, Arts, Humanities, Medicine, and Law."
                        }
                  }
            ]
      }
    ]
  },
  {
    path: '/exams/upsc-cse',
    title: 'UPSC CSE Guide: 3 Stages, Syllabus & Plan | CareerPilot',
    description: 'Complete UPSC CSE guide: 3-stage exam pattern, Prelims CSAT rules, Mains 1750-mark syllabus, optional subjects, and civil services roadmap.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'UPSC CSE: Complete Exam Pattern, Eligibility, Syllabus & Strategy',
    bodyContent: `
      <section style="margin-bottom:28px">
        <h2>Civil Services Examination (CSE) — Executive Overview</h2>
        <p>The Civil Services Examination (CSE), conducted annually by the Union Public Service Commission (UPSC), is India’s premier central recruitment examination for appointment to the higher civil services of the Government of India. It selects executive leaders for the All India Services—including the Indian Administrative Service (IAS) and Indian Police Service (IPS)—and prestigious Group A and Group B Central Services including the Indian Foreign Service (IFS) and Indian Revenue Service (IRS).</p>
        <p>The Civil Services Examination is an intense, year-long three-stage evaluation cycle. Stage 1 (Civil Services Preliminary Examination) serves as an objective screening filter consisting of General Studies Paper I (which determines the Prelims cutoff) and General Studies Paper II / CSAT (which is qualifying with a 33% passing requirement). Only approximately 12,000 to 14,000 candidates qualify Prelims to reach the descriptive stage.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Three-Stage Exam Pattern &amp; 2025-Mark Evaluation</h2>
        <p>The examination spans three rigorous evaluation stages totaling 2025 merit marks:</p>
        <ul>
          <li><strong>Stage 1 (Preliminary Examination — Screening Only):</strong> Two objective papers of 200 marks each on a single day. GS Paper I (100 MCQs, decides cutoff, -0.66 penalty); GS Paper II / CSAT (80 MCQs, strictly qualifying with 33% / 66 marks required, -0.83 penalty). Marks do NOT count in final rank.</li>
          <li><strong>Stage 2 (Main Written Examination — 1750 Merit Marks):</strong> 9 descriptive papers over 5 days. Two qualifying language papers (Paper A Indian Language and Paper B English of 300 marks each, 25% passing needed). Seven merit papers of 250 marks each: Essay, GS-I, GS-II, GS-III, GS-IV Ethics, and two Optional Subject papers.</li>
          <li><strong>Stage 3 (Personality Test / Interview — 275 Marks):</strong> Oral evaluation conducted at UPSC Dholpur House in New Delhi assessing moral integrity, leadership temperament, and analytical judgment.</li>
          <li><strong>Final Merit List:</strong> Calculated out of 2025 marks (1750 Mains written marks + 275 Personality Test marks).</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Eligibility Benchmark &amp; Attempt Boundaries</h2>
        <ul>
          <li><strong>Age Limit:</strong> Minimum 21 years and maximum 32 years as of August 1 of the examination year. Category relaxations: 3 years for OBC-NCL (up to 35 years), 5 years for SC/ST (up to 37 years), and 10 years for PwD candidates (up to 42 years).</li>
          <li><strong>Academic Qualification:</strong> Bachelor’s Degree in any discipline from a recognized university. Final year students awaiting degree results may appear for the Preliminary examination.</li>
          <li><strong>Attempt Limits:</strong> General / EWS: 6 attempts. OBC-NCL: 9 attempts. SC / ST: Unlimited attempts up to upper age limit. PwD: 9 attempts (General/OBC) or unlimited (SC/ST).</li>
          <li><strong>Attempt Counting Rule:</strong> An attempt is counted if a candidate appears in ANY one paper of the Preliminary examination. Merely applying online does not consume an attempt.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>High-Yield Preparation Focus &amp; Optional Subject Role</h2>
        <ul>
          <li><strong>Optional Subject (500 Marks):</strong> Decisive component representing nearly 29% of Mains merit marks. Achieving 280+ to 300+ marks in your chosen optional subject is the most reliable predictor of a top 100 rank.</li>
          <li><strong>General Studies (GS I to IV):</strong> History, Culture, Geography, Polity, Governance, Economy, Security, Environment, and Applied Ethics case studies.</li>
          <li><strong>CSAT Passing Discipline:</strong> Regular quantitative aptitude and comprehension practice to comfortably exceed the mandatory 66-mark qualifying threshold.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Structured 4-Stage Preparation Roadmap</h2>
        <ol>
          <li><strong>Stage 1: NCERT Foundation &amp; Daily Newspaper Analysis (Months 1–4):</strong> Read foundational NCERT textbooks (Class 6 to 12) across History, Geography, Polity, and Economics. Establish a daily habit of reading The Hindu or The Indian Express.</li>
          <li><strong>Stage 2: Standard Reference Texts &amp; Optional Completion (Months 5–8):</strong> Cover Laxmikanth (Polity), Spectrum (Modern History), and complete 100% of your Optional Subject syllabus with consolidated notes. Begin daily answer writing.</li>
          <li><strong>Stage 3: Prelims Test Series &amp; CSAT Simulation (Months 9–11):</strong> Solve 40 to 50 full-length mock tests across GS-I and CSAT. Master elimination techniques and simulate exact test hours (GS-I at 9:30 AM, CSAT at 2:30 PM).</li>
          <li><strong>Stage 4: Mains Answer Writing &amp; Full Simulation (Post-Prelims to Mains):</strong> Write full-length 3-hour descriptive tests under strict time limits (7 mins for 10-markers, 11 mins for 15-markers), incorporating diagrams, articles, and case laws.</li>
        </ol>
      </section>

      <section style="margin-bottom:28px">
        <h2>Frequently Asked Questions</h2>
        <div style="margin-bottom:16px">
          <h3>Does appearing in only one paper of Prelims count as a UPSC attempt?</h3>
          <p>Yes. An attempt is counted if a candidate appears in ANY one paper of the Civil Services Preliminary Examination (e.g., GS Paper I). Merely submitting the application form without appearing in the exam does not count as an attempt.</p>
        </div>
        <div style="margin-bottom:16px">
          <h3>What is the qualifying passing mark in the CSAT paper?</h3>
          <p>Candidates must score at least 33% marks (66 marks out of 200) in General Studies Paper II (CSAT). Marks in CSAT do not count toward the Prelims cutoff, but qualifying is mandatory to have GS Paper I evaluated.</p>
        </div>
        <div style="margin-bottom:16px">
          <h3>Is graduation percentage considered during the UPSC selection process?</h3>
          <p>No. UPSC requires only that a candidate has passed a recognized bachelor’s degree in any discipline. Whether you graduated with 50% or 95% marks has zero bearing on eligibility or final rank allocation.</p>
        </div>
      </section>`,
    schema: [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": "UPSC CSE: Comprehensive Guide to Exam Pattern, Eligibility, Syllabus & Preparation",
        "description": "Complete breakdown of UPSC CSE 3-stage pattern, Prelims CSAT rules, Mains 1750-mark syllabus, and roadmap.",
        "url": `${BASE_URL}/exams/upsc-cse`,
        "datePublished": "2026-11-20",
        "dateModified": "2026-11-25",
        "author": { "@type": "Organization", "name": "CareerPilot Editorial Team", "url": BASE_URL },
        "publisher": { "@type": "Organization", "name": "CareerPilot", "url": BASE_URL, "logo": { "@type": "ImageObject", "url": `${BASE_URL}/logo512.png` } }
      },
      {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
                  {
                        "@type": "Question",
                        "name": "Does appearing in only one paper of Prelims count as a UPSC attempt?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "Yes. An attempt is deemed to be taken if a candidate appears in ANY one paper of the Civil Services Preliminary Examination (e.g., General Studies Paper I). Merely applying or downloading the admit card without stepping into the exam room does not count as an attempt."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "What is the qualifying passing mark in the CSAT paper?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "Candidates must score at least 33% marks (66 marks out of 200) in General Studies Paper II (CSAT). Marks in CSAT do not count toward the Prelims cutoff, but qualifying is mandatory: if a candidate scores below 66 in CSAT, their GS Paper I is not evaluated and they cannot qualify for Mains."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "Is graduation percentage considered during the UPSC selection process?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "No. UPSC requires only that a candidate has passed a recognized bachelor’s degree in any discipline. Whether you graduated with 50% or 95% marks has zero bearing on eligibility or the compilation of the final merit list."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "How many marks does the Optional Subject carry in UPSC Mains?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "The Optional Subject accounts for 500 marks out of the 1750 total merit marks in the written Main examination (Paper VI and Paper VII of 250 marks each). Performing well in the optional subject (targeting 280+ to 300+ marks) is historically the most reliable path to securing an All India Rank in the top 100."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "Can candidates write the UPSC Main examination in regional Indian languages?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "Yes. Candidates have the option to answer their Mains descriptive papers (including General Studies, Essay, and Optional Subject) in English, Hindi, or any of the 22 languages included in the Eighth Schedule of the Constitution of India, regardless of the medium of their graduation degree."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "What is the format of the UPSC Personality Test / Interview?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "The Personality Test is a 275-mark oral assessment conducted by a panel of senior civil servants, diplomats, and educators at UPSC Dholpur House in New Delhi. Lasting 25 to 40 minutes, it assesses analytical judgment, moral integrity, balanced perspective under pressure, and mental alertness based on the candidate's Detailed Application Form (DAF)."
                        }
                  }
            ]
      }
    ]
  },
  {
    path: '/exams/jee-advanced',
    title: 'JEE Advanced Guide: Pattern & IIT Admissions | CareerPilot',
    description: 'Complete JEE Advanced guide: two mandatory papers, multi-correct partial marking, top 2.5 lakh screening, IIT eligibility, and preparation roadmap.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'JEE Advanced: Complete Exam Pattern, Eligibility, Syllabus & Strategy',
    bodyContent: `
      <section style="margin-bottom:28px">
        <h2>Joint Entrance Examination (Advanced) — Executive Overview</h2>
        <p>The Joint Entrance Examination (Advanced), widely regarded as one of the world’s most intellectually demanding undergraduate entrance examinations, is the exclusive admission test for undergraduate engineering, technology, and science programs across all 23 Indian Institutes of Technology (IITs). Conducted annually by one of the seven zonal IITs under the oversight of the Joint Admission Board (JAB), it screens the nation’s top engineering talent.</p>
        <p>Only the top 2,50,000 rank holders across all categories in JEE Main are eligible to register for JEE Advanced. The examination consists strictly of two compulsory computer-based papers conducted on the same day: Paper 1 in the morning (9:00 AM to 12:00 PM) and Paper 2 in the afternoon (2:30 PM to 5:30 PM). Candidates must appear in BOTH papers; missing either paper results in immediate disqualification.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Exam Pattern, Mandatory Dual Papers &amp; Partial Marking</h2>
        <p>The examination features an unfixed structure designed to evaluate deep analytical intellect across Physics, Chemistry, and Mathematics:</p>
        <ul>
          <li><strong>Dual Compulsory Papers:</strong> Appearance in both Paper 1 (morning) and Paper 2 (afternoon) is strictly mandatory on exam day. Missing either paper disqualifies the candidate.</li>
          <li><strong>Variable Total Marks:</strong> Total marks typically range from 360 to 396 marks, and question formats change annually without prior notice.</li>
          <li><strong>Partial Marking Mechanism:</strong> In Multiple Correct questions, selecting only a subset of correct options without choosing any incorrect option earns partial points (+1, +2, or +3). Selecting even a single incorrect option results in negative penalties (-1 or -2).</li>
          <li><strong>Numerical Precision:</strong> Numerical Answer Type questions require entering exact decimal values rounded to the specified place as directed in the question instructions.</li>
          <li><strong>Subject &amp; Aggregate Cutoffs:</strong> Candidates must satisfy both minimum subject-wise qualifying marks (Physics, Chemistry, Math) and minimum aggregate qualifying marks to receive a Common Rank List (CRL) rank.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Eligibility Criteria &amp; IIT Admission Norms</h2>
        <ul>
          <li><strong>Screening Threshold:</strong> Ranked within the top 2,50,000 candidates in JEE Main B.E./B.Tech Paper across categories.</li>
          <li><strong>Attempt Limits:</strong> A candidate can attempt JEE Advanced a maximum of TWO times in consecutive years.</li>
          <li><strong>Class 12 Eligibility (75% Rule):</strong> Must secure at least 75% aggregate marks in Class 12 board examination (65% for SC/ST/PwD), OR rank within the top 20 percentile cutoff of the respective state/national education board.</li>
          <li><strong>Prior IIT Admission Rule:</strong> Candidates who previously accepted admission at an IIT or whose admission was cancelled after reporting are NOT eligible to appear again.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>High-Yield Multi-Concept Topics</h2>
        <ul>
          <li><strong>Physics:</strong> Rotational mechanics and rigid body dynamics, non-uniform magnetic fields and electromagnetic induction, wave optics interference, and polytropic thermodynamics.</li>
          <li><strong>Chemistry:</strong> Stereochemistry and advanced carbocation rearrangement mechanisms, crystal field splitting in coordination compounds, concentration cells, and multi-stage kinetics.</li>
          <li><strong>Mathematics:</strong> Calculus using Leibniz rule and reduction formulas, vector triple product identities, complex numbers geometric loci, and Bayes theorem with multi-stage probability models.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Structured 4-Stage Preparation Roadmap</h2>
        <ol>
          <li><strong>Stage 1: First-Principles Derivation &amp; Advanced Problems (Months 1–3):</strong> Solve advanced problem collections (Irodov, MS Chouhan, Black Book). Practice deriving all formulas from first principles.</li>
          <li><strong>Stage 2: 15 Years of JEE Advanced Paper Pairs (Months 4–5):</strong> Solve past papers strictly in Paper 1 and Paper 2 pairs. Develop partial marking exploitation strategies: bank safe partial marks rather than gambling for full marks.</li>
          <li><strong>Stage 3: Consecutive 6-Hour Stamina Simulations (Month 6):</strong> Take full-day 6-hour test simulations once every 5 days: Paper 1 from 9:00 AM to 12:00 PM, 2.5-hour break, then Paper 2 from 2:30 PM to 5:30 PM to eliminate afternoon mental fatigue.</li>
          <li><strong>Stage 4: Final Consolidation &amp; Error Review (Final 15 Days):</strong> Review your Error Log, short notes, and reaction charts daily. Cease full mocks 5 days prior to the test to ensure complete nervous system recovery.</li>
        </ol>
      </section>

      <section style="margin-bottom:28px">
        <h2>Frequently Asked Questions</h2>
        <div style="margin-bottom:16px">
          <h3>Is it compulsory to appear in both Paper 1 and Paper 2 of JEE Advanced?</h3>
          <p>Yes. Appearance in BOTH Paper 1 (morning) and Paper 2 (afternoon) on the exam day is strictly mandatory. If a candidate appears for Paper 1 but fails to sit for Paper 2, their candidature is cancelled and no rank is awarded.</p>
        </div>
        <div style="margin-bottom:16px">
          <h3>How does partial marking work in Multiple Correct Questions?</h3>
          <p>In Multiple Correct questions with partial marking, choosing only correct options without any incorrect choice awards partial marks (+1, +2, or +3). However, selecting even a single incorrect option results in negative penalties (-1 or -2).</p>
        </div>
        <div style="margin-bottom:16px">
          <h3>How many attempts are permitted for JEE Advanced?</h3>
          <p>A candidate can attempt JEE Advanced a maximum of TWO times in consecutive years. The attempts must be in the year of appearing for the Class 12 board examination for the first time and the immediately following academic year.</p>
        </div>
      </section>`,
    schema: [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": "JEE Advanced: Comprehensive Guide to Exam Pattern, Eligibility, Syllabus & Preparation",
        "description": "Complete breakdown of JEE Advanced dual-paper pattern, partial marking rules, IIT eligibility, and roadmap.",
        "url": `${BASE_URL}/exams/jee-advanced`,
        "datePublished": "2026-11-20",
        "dateModified": "2026-11-25",
        "author": { "@type": "Organization", "name": "CareerPilot Editorial Team", "url": BASE_URL },
        "publisher": { "@type": "Organization", "name": "CareerPilot", "url": BASE_URL, "logo": { "@type": "ImageObject", "url": `${BASE_URL}/logo512.png` } }
      },
      {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
                  {
                        "@type": "Question",
                        "name": "Is it compulsory to appear in both Paper 1 and Paper 2 of JEE Advanced?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "Yes. Appearance in BOTH Paper 1 (morning) and Paper 2 (afternoon) on the exam day is strictly mandatory. If a candidate appears for Paper 1 but fails to sit for Paper 2, their candidature is cancelled, their papers are not evaluated, and no rank or result is awarded."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "How does partial marking work in Multiple Correct Questions?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "In Multiple Correct Questions with partial marking: Selecting all correct options and no incorrect option awards full marks (+4). If all correct options are not chosen, partial marks (+1, +2, or +3) are awarded for each correct option chosen, provided NO incorrect option is selected. Choosing even a single incorrect option results in negative marks (-1 or -2)."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "How many attempts are permitted for JEE Advanced?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "A candidate can attempt JEE Advanced a maximum of TWO times in consecutive years. The attempts must be in the year of appearing for the Class 12 board examination for the first time and the immediately following academic year."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "Are there minimum qualifying marks for each subject in JEE Advanced?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "Yes. To qualify in JEE Advanced and secure a rank on the Common Rank List (CRL), a candidate must achieve both the minimum percentage of marks in each individual subject (Physics, Chemistry, Mathematics) AND the minimum aggregate percentage across all three subjects combined. The exact cutoffs are announced with the results."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "What is the Class 12 board marks eligibility criterion for IIT admission?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "To secure admission to the IITs, candidates must score at least 75% aggregate marks in their Class 12 (or equivalent) board examination (65% for SC, ST, and PwD candidates), OR rank within the top 20 percentile cutoff of their respective state or national education board."
                        }
                  },
                  {
                        "@type": "Question",
                        "name": "If a student was previously admitted to an IIT, can they appear for JEE Advanced again?",
                        "acceptedAnswer": {
                              "@type": "Answer",
                              "text": "No. Candidates who have previously been admitted to an IIT by accepting a seat and reporting at an institute, or whose admission was cancelled after joining, are NOT eligible to appear for JEE Advanced again."
                        }
                  }
            ]
      }
    ]
  },
  {
    "path": "/exams/cuet-ug",
    "title": "CUET-UG Exam: Subjects, Pattern & DU Cutoffs | CareerPilot",
    "description": "CUET-UG guide for DU, BHU & JNU admissions: 13 languages, 23 domain subjects, 1 General Aptitude Test, +5/-1 NTA marking & college eligibility.",
    "ogImage": `${BASE_URL}/og-image-default.png`,
    "h1": "CUET-UG: Complete Exam Pattern, Domain Subjects, Eligibility & Strategy",
    "bodyContent": "\n      <section style=\"margin-bottom:28px\">\n        <h2>Common University Entrance Test (Undergraduate) — Statutory Mandate</h2>\n        <p>The Common University Entrance Test (Undergraduate), known nationally as CUET-UG, is India’s standardized national screening assessment for undergraduate admissions into all 45+ Central Universities, over 35 participating state universities, and dozens of premier private and deemed higher education institutions. Administered by the National Testing Agency (NTA) under the statutory mandate of the Ministry of Education and the University Grants Commission (UGC), CUET-UG eliminates unequal board exam scaling disparities by providing a single, standardized benchmark for higher education admissions across arts, humanities, commerce, sciences, and vocational streams.</p>\n        <p>CUET-UG represents a paradigm shift in Indian undergraduate admissions. Prior to its statutory implementation, cutoffs at premier central colleges such as Delhi University’s SRCC, Hindu College, and St. Stephen’s frequently exceeded 99% to 100% in Class 12 board marks, disadvantaging students from rigorous state examination boards. Under CUET-UG, admissions are determined strictly by objective standardized test scores across chosen language, domain, and general aptitude papers.</p>\n      </section>\n\n      <section style=\"margin-bottom:28px\">\n        <h2>Exam Pattern, Marking Rules &amp; CBT Standardization</h2>\n        <p>Per the official CUET-UG 2026 syllabus (<a href=\"https://cuet.nta.nic.in/cuetug-2026-syllabus/\">cuet.nta.nic.in</a>), CUET-UG covers <strong>37 subjects</strong> (<strong>13 Languages</strong>, <strong>23 Domain-Specific Subjects</strong>, and <strong>1 General Aptitude Test</strong>) administered in Computer-Based Test (CBT) mode (60 minutes and 50 compulsory questions per test paper in recent NTA cycles; verify annual updates in the active bulletin):</p>\n        <ul>\n          <li><strong>Section I (13 Languages):</strong> 50 compulsory questions within 60 minutes (maximum 250 marks) in recent cycles. Tests factual, narrative, and literary reading comprehension, vocabulary, and literary aptitude.</li>\n          <li><strong>Section II (23 Domain-Specific Subjects):</strong> 50 compulsory questions within 60 minutes (maximum 250 marks) in recent cycles. Strictly covers Class 12 NCERT curriculum across the 23 notified domain subjects.</li>\n          <li><strong>Section III (1 General Aptitude Test):</strong> 50 compulsory questions within 60 minutes (maximum 250 marks) in recent cycles. Evaluates General Knowledge, Current Affairs, Mental Ability, Quantitative Reasoning, and Logical Reasoning.</li>\n          <li><strong>Marking Scheme:</strong> +5 marks are awarded for every correct answer; -1 mark is deducted for every incorrect response; 0 marks for unattempted questions. Raw marks are normalized via the equipercentile method when examinations span multiple shifts.</li>\n        </ul>\n      </section>\n\n      <section style=\"margin-bottom:28px\">\n        <h2>Statutory Eligibility &amp; University Subject-Mapping Norms</h2>\n        <p>To register and appear for CUET-UG, candidates must have passed the Class 12 or equivalent qualifying board examination from any recognized central or state board of secondary education (CBSE, CISCE, State Boards, NIOS). There is no statutory upper age limit. However, individual participating universities establish program-specific eligibility criteria:</p>\n        <ul>\n          <li><strong>Delhi University Subject-Mapping Rule:</strong> The University of Delhi strictly mandates that candidates MUST appear in CUET only in those subjects that they have passed in their Class 12 board examination. Appearing in a subject not studied in Class 12 will lead to disqualification during DU CSAS counseling.</li>\n          <li><strong>B.Com (Hons) Combination at DU:</strong> Any 1 Language + Mathematics/Accountancy + Any 2 Domain Subjects (evaluated per normalized DU CSAS rules; verify the current CSAS bulletin).</li>\n          <li><strong>B.A. (Hons) Economics Combination:</strong> Any 1 Language + Mathematics + Any 2 Domain Subjects. Mathematics is strictly compulsory in Class 12 and in CUET.</li>\n          <li><strong>B.Sc. (Hons) Science Programs:</strong> Physics + Chemistry + Mathematics/Biology with a minimum 30% qualifying score in any 1 Language.</li>\n          <li><strong>Statutory Reservations:</strong> Central reservations apply strictly: 15% SC, 7.5% ST, 27% OBC-NCL, 10% EWS, and 5% horizontal PwD reservation.</li>\n        </ul>\n      </section>\n\n      <section style=\"margin-bottom:28px\">\n        <h2>High-Yield Domain Syllabi &amp; Preparation Strategy</h2>\n        <p>The CUET-UG syllabus is strictly restricted to Class 12 NCERT textbooks (unlike JEE or NEET which span both Class 11 and 12). Preparation requires systematic mastery across four structured stages:</p>\n        <ul>\n          <li><strong>Phase 1 (Board Integration &amp; Syllabus Mapping):</strong> Align Class 12 board preparations directly with NTA subject-wise syllabus guidelines. Master in-text illustrations, summary points, and NCERT exercises.</li>\n          <li><strong>Phase 2 (Speed Building &amp; MCQ Conversion):</strong> Solve 50-question domain sets under strict 60-minute timers. Build rapid quantitative calculation shortcuts for Section III (General Aptitude Test).</li>\n          <li><strong>Phase 3 (Full-Length Multi-Subject Simulation):</strong> Take full mock test days simulating actual test windows (Language + Domains + General Aptitude Test) to build endurance.</li>\n          <li><strong>Phase 4 (CSAS Counseling Preparation &amp; Revision):</strong> Analyze historical opening-closing percentiles across Delhi University North Campus, South Campus, and Off-Campus colleges to formulate optimal CSAS preference lists.</li>\n        </ul>\n      </section>",
    "schema": [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": `${BASE_URL}/`
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "Exams",
            "item": `${BASE_URL}/exam-calendar`
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": "CUET-UG",
            "item": `${BASE_URL}/exams/cuet-ug`
          }
        ]
      },
      {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": "CUET-UG: Comprehensive Guide to Exam Pattern, Domain Subjects, Eligibility & Preparation",
        "description": "Complete breakdown of CUET-UG multi-section pattern, NTA marking (+5/-1), Central University cutoffs, and strategy.",
        "image": `${BASE_URL}/og-image-default.png`,
        "datePublished": "2026-11-20",
        "dateModified": "2026-11-25",
        "author": {
          "@type": "Organization",
          "name": "CareerPilot Editorial Team",
          "url": `${BASE_URL}/about`
        },
        "publisher": {
          "@type": "Organization",
          "name": "CareerPilot",
          "url": `${BASE_URL}/`,
          "logo": {
            "@type": "ImageObject",
            "url": `${BASE_URL}/logo512.png`
          }
        },
        "mainEntityOfPage": {
          "@type": "WebPage",
          "@id": `${BASE_URL}/exams/cuet-ug`
        }
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "Can candidates choose any domain subject regardless of their Class 12 stream?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "While NTA allows candidates to choose from 23 domain subjects (alongside 13 languages and 1 General Aptitude Test in the 37-subject CUET-UG structure), individual universities enforce strict domain eligibility criteria. For example, the University of Delhi (DU) strictly mandates that a candidate must appear in CUET only in those subjects that they have passed in their Class 12 board examination. Appearing in a subject not studied in Class 12 will lead to disqualification during DU CSAS counseling."
            }
          },
          {
            "@type": "Question",
            "name": "What is the marking scheme and time limit for CUET-UG domain papers?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "In CUET-UG, every correct response earns +5 marks, while an incorrect response incurs a negative marking penalty of -1 mark. Unattempted questions receive 0 marks. In recent NTA CBT cycles, every paper has 50 compulsory questions with a uniform duration of 60 minutes (maximum 250 marks per test paper; verify annual bulletin updates on cuet.nta.nic.in)."
            }
          },
          {
            "@type": "Question",
            "name": "Is the General Aptitude Test (Section III) compulsory for all undergraduate courses?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "No. The General Aptitude Test is not universally compulsory. It is required only for specific courses such as Bachelor of Management Studies (BMS), Bachelor of Business Administration (Financial Investment Analysis - BBA-FIA), Bachelor of Business Economics (BBE), B.Voc programs, and general B.A. program combinations at specific universities. Traditional honors courses like B.Com (Hons), B.A. (Hons) English, or B.Sc. (Hons) Physics typically require only the language and domain combinations."
            }
          },
          {
            "@type": "Question",
            "name": "How does the University of Delhi (DU) calculate merit scores from CUET percentiles/normalized marks?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Delhi University calculates aggregate merit scores by summing the normalized marks obtained in the relevant subject combination specified for each program. For instance, for B.Com (Hons), DU sums the normalized scores of 1 Language + Mathematics/Accountancy + 2 other domain subjects (e.g., 1000 marks total under 250-mark papers, or check the current DU CSAS bulletin). Percentile ranks are not used directly; raw marks are normalized using the equipercentile method when examinations are held across multiple shifts."
            }
          },
          {
            "@type": "Question",
            "name": "How many subjects can a candidate select in CUET-UG?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Candidates can choose up to 5 test papers across the 13 Languages, 23 Domain Subjects, and 1 General Aptitude Test under recent NTA rules. Always verify exact subject limits on cuet.nta.nic.in."
            }
          },
          {
            "@type": "Question",
            "name": "Is NCERT sufficient for scoring 100 percentile in CUET domain subjects?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes. The CUET-UG domain subject syllabus is strictly aligned with the Class 12 NCERT curriculum. Thorough, conceptual mastery of every chapter, in-text box, illustration, and summary in the Class 12 NCERT textbook is the foundation for top percentiles. Practicing high-speed MCQ questions and previous year question papers is essential to master the 60-minute pace across 50 questions."
            }
          }
        ]
      }
    ]
  },
  {
    "path": "/exams/clat",
    "title": "CLAT Exam Guide: Pattern & NLU Cutoffs | CareerPilot",
    "description": "Complete CLAT guide: 120-question comprehension pattern, legal reasoning, Consortium of NLUs marking (+1/-0.25), cutoff trends & 4-stage strategy.",
    "ogImage": `${BASE_URL}/og-image-default.png`,
    "h1": "CLAT: Complete Exam Pattern, Legal Reasoning, Eligibility & Strategy",
    "bodyContent": "\n      <section style=\"margin-bottom:28px\">\n        <h2>Common Law Admission Test (Undergraduate) — Executive Overview</h2>\n        <p>The Common Law Admission Test (Undergraduate), universally recognized as CLAT UG, is India’s premier centralized national entrance examination for admission into five-year integrated undergraduate law degree programs. Conducted annually by the Consortium of National Law Universities (consisting of 26 National Law Universities), CLAT assesses an applicant’s aptitude for legal scholarship through comprehension, critical reasoning, and analytical evaluation rather than rote legal knowledge.</p>\n        <p>CLAT UG is the exclusive gateway to 26 participating National Law Universities across India, including top-tier institutions: NLSIU Bengaluru, NALSAR Hyderabad, WBNUJS Kolkata, NLU Jodhpur, and GNLU Gandhinagar. It governs entry into integrated double-degree programs: B.A. LL.B. (Hons), B.B.A. LL.B. (Hons), B.Com. LL.B. (Hons), B.Sc. LL.B. (Hons), and B.S.W. LL.B. (Hons), granting admission into over 3,200 prestigious undergraduate seats.</p>\n      </section>\n\n      <section style=\"margin-bottom:28px\">\n        <h2>Exam Pattern, Passage-Based Format &amp; Marking Rules</h2>\n        <p>CLAT UG features an offline pen-and-paper format utilizing Optical Mark Recognition (OMR) sheets. The exam has a duration of 2 hours (120 minutes) typically from 2:00 PM to 4:00 PM IST across 120 passage-based objective multiple-choice questions:</p>\n        <ul>\n          <li><strong>English Language (24 Questions, ~20%):</strong> Passages of approximately 450 words testing reading comprehension, contextual vocabulary, grammatical inferences, and central arguments.</li>\n          <li><strong>Current Affairs &amp; General Knowledge (28 Questions, ~25%):</strong> Passages of up to 450 words covering national and international events, constitutional developments, judicial verdicts, and historical perspectives.</li>\n          <li><strong>Legal Reasoning (32 Questions, ~25%):</strong> Passages stating legal principles and fact scenarios. Candidates must strictly apply stated principles without importing external legal presumptions across torts, contracts, criminal law, and constitutional law.</li>\n          <li><strong>Logical Reasoning (24 Questions, ~20%):</strong> Critical reasoning passages testing premise identification, conclusions, unstated assumptions, argument strengthening/weakening, and logical fallacies.</li>\n          <li><strong>Quantitative Techniques (12 Questions, ~10%):</strong> Caselets and data sets followed by Class 10 mathematics: percentages, ratios, data interpretation, and commercial arithmetic.</li>\n          <li><strong>Marking Scheme:</strong> +1 mark for each correct answer; -0.25 mark deduction for each incorrect answer (25% Negative Marking); 0 marks for unattempted questions.</li>\n        </ul>\n      </section>\n\n      <section style=\"margin-bottom:28px\">\n        <h2>Eligibility Criteria &amp; Domicile Quotas</h2>\n        <p>Candidates must have passed 10+2 or equivalent examination with at least 45% aggregate marks for General/OBC/NRI categories (40% for SC/ST candidates). Candidates appearing for their 10+2 examinations in the exam year are fully eligible on a provisional basis. There is NO upper age restriction to appear for CLAT UG.</p>\n        <p>In addition to statutory all-India reservations (15% SC, 7.5% ST, 27% OBC-NCL, 10% EWS, and 5% horizontal PwD), participating NLUs enforce significant state domicile quotas (ranging from 25% to 50% at institutions like NALSAR Hyderabad, WBNUJS Kolkata, and NLIU Bhopal) for permanent residents of their respective host states.</p>\n      </section>\n\n      <section style=\"margin-bottom:28px\">\n        <h2>Preparation Roadmap &amp; Reading Strategy</h2>\n        <p>Succeeding in CLAT requires developing high reading stamina to process nearly 15,000 words within 120 minutes:</p>\n        <ul>\n          <li><strong>Phase 1 (Reading Stamina &amp; Legal Frameworks):</strong> Read national editorials and legal columns (LiveLaw/Bar &amp; Bench) daily. Learn basic principles of torts, contracts, and constitutional law.</li>\n          <li><strong>Phase 2 (Sectional Mastery &amp; Zero Assumptions):</strong> Practice 5 legal reasoning sets daily. Solve timed 25-minute English and Logical Reasoning drills to achieve 300+ words per minute.</li>\n          <li><strong>Phase 3 (Full-Length OMR Mock Simulations):</strong> Take full mocks strictly from 2:00 PM to 4:00 PM with authentic OMR bubble filling. Track errors and enforce negative marking discipline.</li>\n          <li><strong>Phase 4 (Final Revision &amp; Accuracy Lockdown):</strong> Review the last 12 months of legal developments, Chief Justice tenures, and landmark constitutional judgments.</li>\n        </ul>\n      </section>",
    "schema": [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": `${BASE_URL}/`
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "Exams",
            "item": `${BASE_URL}/exam-calendar`
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": "CLAT",
            "item": `${BASE_URL}/exams/clat`
          }
        ]
      },
      {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": "CLAT: Comprehensive Guide to Exam Pattern, Legal Reasoning, NLU Cutoffs & Preparation",
        "description": "Complete breakdown of CLAT 120-question comprehension pattern, Consortium of NLUs marking (+1/-0.25), and 4-stage strategy.",
        "image": `${BASE_URL}/og-image-default.png`,
        "datePublished": "2026-11-20",
        "dateModified": "2026-11-25",
        "author": {
          "@type": "Organization",
          "name": "CareerPilot Editorial Team",
          "url": `${BASE_URL}/about`
        },
        "publisher": {
          "@type": "Organization",
          "name": "CareerPilot",
          "url": `${BASE_URL}/`,
          "logo": {
            "@type": "ImageObject",
            "url": `${BASE_URL}/logo512.png`
          }
        },
        "mainEntityOfPage": {
          "@type": "WebPage",
          "@id": `${BASE_URL}/exams/clat`
        }
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "Does CLAT require prior legal knowledge or rote memorization of Indian law sections?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "No. Since the comprehensive pattern reform in 2020, CLAT UG does not test prior legal knowledge or memorization of Indian Penal Code / Bharatiya Nyaya Sanhita section numbers or case citations. The Legal Reasoning section provides self-contained passages outlining specific legal principles and factual scenarios. Candidates are required to apply strictly the stated principle to the given facts, acting as an analytical judge rather than an encyclopedic lawyer."
            }
          },
          {
            "@type": "Question",
            "name": "What is the updated question count and duration for CLAT UG?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "The Consortium of National Law Universities reduced the question count from 150 to 120 questions, while keeping the total duration unchanged at 2 hours (120 minutes). This change provides students with approximately 1 minute per passage-based question, emphasizing deep reading comprehension, critical analysis, and reduced physical fatigue during the exam."
            }
          },
          {
            "@type": "Question",
            "name": "How does negative marking work in CLAT, and what is the optimal attempt strategy?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "In CLAT UG, every correct answer awards +1.00 mark, while an incorrect response deducts -0.25 marks. Unattempted questions carry zero penalty. Because the negative marking penalty is exactly 25% of the positive mark, statistical probability dictates that if you can confidently eliminate two out of four options, attempting the question yields a positive expected value over a 120-question paper. Blind guessing without elimination must be strictly avoided."
            }
          },
          {
            "@type": "Question",
            "name": "Is there an upper age limit to appear for CLAT?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "No. Following directives from the Supreme Court of India, the Consortium of NLUs removed all upper age barriers for CLAT UG. Any candidate who has completed or is appearing for their Class 12 board examination with the required minimum marks is eligible to sit for the exam, regardless of age."
            }
          },
          {
            "@type": "Question",
            "name": "What is the difference between NLSIU Bengaluru, NALSAR, and other NLUs in cutoff closing ranks?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "National Law School of India University (NLSIU) Bengaluru is India’s tier-1 flagship law institution, with General Category opening and closing ranks typically falling within the top 80 to 110 All India Ranks. NALSAR Hyderabad and WBNUJS Kolkata generally close between ranks 150 and 260. Other top-tier institutions (NLU Jodhpur, GNLU Gandhinagar, and NLIU Bhopal) typically close within the top 400 to 500 ranks."
            }
          },
          {
            "@type": "Question",
            "name": "Does NLU Delhi accept CLAT scores for BA LLB admission?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "No. National Law University Delhi (NLU Delhi) is not a member of the Consortium of NLUs and does not accept CLAT scores. NLU Delhi conducts its own independent national entrance examination called the All India Law Entrance Test (AILET) for admission to its five-year B.A. LL.B. (Hons) and LL.M. programs."
            }
          }
        ]
      }
    ]
  },
  {
    "path": "/exams/bitsat",
    "title": "BITSAT Exam: Pattern, 130 Qs & BITS Cutoffs | CareerPilot",
    "description": "BITSAT entrance guide for BITS Pilani, Goa & Hyderabad B.E.: 130-question CBT, 3 hours, +3/-1 marking, 12 bonus questions, eligibility & cutoffs.",
    "ogImage": `${BASE_URL}/og-image-default.png`,
    "h1": "BITSAT: Complete Exam Pattern, 12 Bonus Questions, Eligibility & Strategy",
    "bodyContent": "\n      <section style=\"margin-bottom:28px\">\n        <h2>BITS Admission Test (BITSAT) — Institutional Overview</h2>\n        <p>The BITS Admission Test (BITSAT) is an elite computer-based national entrance examination conducted by the Birla Institute of Technology and Science (BITS Pilani) for admission to its integrated first-degree engineering, science, and pharmacy programs across its three Indian campuses in Pilani (Rajasthan), Goa, and Hyderabad (Telangana). Recognized as an Institution of Eminence (IoE) by the Government of India, BITS Pilani operates a strictly merit-based admission policy with zero reservations, evaluating candidates through a high-speed, high-accuracy testing format.</p>\n        <p>BITSAT is the exclusive admission gateway for Bachelor of Engineering (B.E. Hons) programs across all three Indian campuses of BITS in Computer Science (CSE), Electrical &amp; Electronics (EEE), Electronics &amp; Communication (ECE), Mechanical, and Chemical Engineering, as well as flexible M.Sc. dual-degree programs and B.Pharm.</p>\n      </section>\n\n      <section style=\"margin-bottom:28px\">\n        <h2>Exam Pattern, 130 Questions &amp; 12 Bonus Questions Mechanics</h2>\n        <p>Per recent BITSAT bulletins (verify annual updates on bitsadmission.com), BITSAT is conducted as a 3-hour (180 minutes) Computer Based Test without sectional time limits across 130 objective MCQs (390 base marks):</p>\n        <ul>\n          <li><strong>Part I (Physics):</strong> 30 questions (90 marks) testing Class 11 and 12 mechanics, electrodynamics, optics, and modern physics.</li>\n          <li><strong>Part II (Chemistry):</strong> 30 questions (90 marks) covering physical stoichiometry, organic mechanisms, and inorganic trends based on NCERT.</li>\n          <li><strong>Part III (English Proficiency &amp; Logical Reasoning):</strong> 30 questions (90 marks) divided into English Proficiency (10 questions) and Logical Reasoning (20 questions).</li>\n          <li><strong>Part IV (Mathematics / Biology for B.Pharm):</strong> 40 questions (120 marks) covering calculus, coordinate geometry, algebra, vectors, and 3D geometry.</li>\n          <li><strong>Marking Scheme:</strong> +3 marks for every correct answer; -1 mark deduction for every incorrect answer; 0 marks for unattempted questions.</li>\n          <li><strong>The 12 Bonus Questions Feature:</strong> If a candidate answers all 130 regular questions before the 3-hour timer expires, they can unlock 12 additional bonus questions (3 Physics, 3 Chemistry, 3 Math/Bio, 3 Logic) for up to 36 extra marks. However, once unlocked, the candidate CANNOT return to edit any of the previous 130 questions.</li>\n        </ul>\n      </section>\n\n      <section style=\"margin-bottom:28px\">\n        <h2>Eligibility Criteria &amp; The Mandatory 75% Board Rule</h2>\n        <p>Candidates must have passed Class 12 with Physics, Chemistry, and Mathematics (or Biology for B.Pharm) with adequate English proficiency. BITS enforces two non-negotiable board percentage requirements:</p>\n        <ul>\n          <li><strong>75% PCM Aggregate:</strong> Minimum 75% aggregate marks in Physics, Chemistry, and Mathematics (or PCB for B.Pharm) in the Class 12 board examination.</li>\n          <li><strong>60% Per-Subject Minimum:</strong> Minimum 60% marks in each individual subject (Physics, Chemistry, and Mathematics/Biology separately).</li>\n          <li><strong>Passing Year Limit:</strong> Only candidates appearing in Class 12 in the current admission year or who passed in the immediately preceding year are eligible (maximum 2 consecutive years).</li>\n          <li><strong>Zero Reservation Policy:</strong> BITS Pilani enforces zero reservation quotas for SC, ST, OBC, or EWS categories. All-India Board Toppers scheme applicants are considered for direct admission under the official BITS Pilani Board Toppers rules.</li>\n        </ul>\n      </section>\n\n      <section style=\"margin-bottom:28px\">\n        <h2>Preparation Roadmap &amp; Speed-Accuracy Strategy</h2>\n        <p>Securing Computer Science at BITS Pilani typically requires a score of 325+ out of 390 marks (averaging under 83 seconds per question):</p>\n        <ul>\n          <li><strong>Phase 1 (Syllabus Synchronization &amp; Speed Arithmetic):</strong> Master formula memorization so standard results are recalled instantly without derivation. Practice mental calculations and shortcut tables.</li>\n          <li><strong>Phase 2 (Question Volume &amp; Accuracy Refinement):</strong> Solve 100+ MCQs daily under countdown timers. Practice English and Logical Reasoning tests to aim for 25+ correct out of 30.</li>\n          <li><strong>Phase 3 (CBT Platform Mocks &amp; Bonus Decisions):</strong> Take 15–20 full-length CBT mocks. Establish a strict bonus question decision rule (only unlock if all 130 are attempted with 20+ minutes left).</li>\n          <li><strong>Phase 4 (Revision Tapering &amp; Test-Day Peak):</strong> Consolidate formula handbooks, review error logs, and ensure psychological readiness for rapid problem solving.</li>\n        </ul>\n      </section>",
    "schema": [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": `${BASE_URL}/`
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "Exams",
            "item": `${BASE_URL}/exam-calendar`
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": "BITSAT",
            "item": `${BASE_URL}/exams/bitsat`
          }
        ]
      },
      {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": "BITSAT: Comprehensive Guide to Exam Pattern, 12 Bonus Questions, Eligibility & Preparation",
        "description": "Complete breakdown of BITSAT 130-question CBT pattern, +3/-1 marking, 12 bonus questions, and BITS cutoffs.",
        "image": `${BASE_URL}/og-image-default.png`,
        "datePublished": "2026-11-20",
        "dateModified": "2026-11-25",
        "author": {
          "@type": "Organization",
          "name": "CareerPilot Editorial Team",
          "url": `${BASE_URL}/about`
        },
        "publisher": {
          "@type": "Organization",
          "name": "CareerPilot",
          "url": `${BASE_URL}/`,
          "logo": {
            "@type": "ImageObject",
            "url": `${BASE_URL}/logo512.png`
          }
        },
        "mainEntityOfPage": {
          "@type": "WebPage",
          "@id": `${BASE_URL}/exams/bitsat`
        }
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "What is the 75% board marks eligibility criterion for BITSAT?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "To be eligible for admission to BITS Pilani, Goa, or Hyderabad campuses, candidates must secure at least 75% aggregate marks in Physics, Chemistry, and Mathematics (PCM) or Physics, Chemistry, and Biology (PCB for B.Pharm) in their Class 12 board examination. In addition, candidates must score a minimum of 60% marks in each individual subject (Physics, Chemistry, and Mathematics/Biology separately). Even if a candidate secures a 350+ score in BITSAT, failing to meet this board criterion results in immediate disqualification."
            }
          },
          {
            "@type": "Question",
            "name": "How do the 12 bonus questions work in BITSAT, and what is the risk involved?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "In BITSAT, if a candidate completes and submits answers to all 130 regular questions within the 3-hour duration, they unlock an exclusive set of 12 additional bonus questions (3 Physics, 3 Chemistry, 3 Mathematics/Biology, and 3 Logical Reasoning). Each bonus question carries +3 marks with a -1 penalty. However, once the candidate opts to unlock the bonus questions, they CANNOT return to or edit any of the previous 130 questions. Therefore, candidates should only unlock bonus questions if they are confident in their earlier answers and have at least 15 to 20 minutes remaining."
            }
          },
          {
            "@type": "Question",
            "name": "Are there sectional time limits or negative markings in BITSAT?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "No, BITSAT has NO sectional time limits. Candidates are free to distribute their 180 minutes across Physics, Chemistry, English/Logic, and Mathematics in any order and can switch between sections at will. However, negative marking is strictly enforced: every correct answer awards +3 marks, while each incorrect answer deducts -1 mark. Unattempted questions carry zero penalty."
            }
          },
          {
            "@type": "Question",
            "name": "Does BITS Pilani offer reservations for SC, ST, or OBC categories?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "No. BITS Pilani enforces a strictly merit-based admission policy with ZERO reservation quotas for SC, ST, OBC, or EWS categories across all its programs. The only special category is the Board Toppers scheme, wherein candidates who achieve All-India Rank 1 in their respective Central or State Board examinations in the science stream receive direct admission into the program of their choice, irrespective of their BITSAT score."
            }
          },
          {
            "@type": "Question",
            "name": "Can a candidate appear in both Session 1 and Session 2 of BITSAT?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes. BITS Pilani conducts BITSAT in two separate iterations (Session 1 usually in May and Session 2 in June). Candidates may choose to appear in Session 1, Session 2, or both sessions. If a candidate appears in both sessions, their higher (best) score of the two sessions will be considered for the compilation of the final merit list and admission counseling."
            }
          },
          {
            "@type": "Question",
            "name": "What is the historical BITS Pilani Computer Science cutoff score?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Historically, out of a total maximum score of 390 marks, securing Computer Science and Engineering (CSE) at the flagship Pilani campus typically requires a score between 325 and 335 marks. CSE at BITS Goa Campus generally closes around 295 to 305 marks, while CSE at BITS Hyderabad Campus typically closes around 285 to 295 marks. Core engineering branches (Electrical, Mechanical) across the campuses generally range from 240 to 280 marks."
            }
          }
        ]
      }
    ]
  },
  {
    "path": "/exams/wbjee",
    "title": "WBJEE Guide: Pattern & Jadavpur Cutoffs | CareerPilot",
    "description": "Complete WBJEE guide: Category 1, 2, 3 marking scheme, 200 marks pattern, Jadavpur University cutoffs, domicile norms & engineering strategy.",
    "ogImage": `${BASE_URL}/og-image-default.png`,
    "h1": "WBJEE: Complete Exam Pattern, Category 1 2 3 Marking, Eligibility & Strategy",
    "bodyContent": "\n      <section style=\"margin-bottom:28px\">\n        <h2>West Bengal Joint Entrance Examination (WBJEE) — Overview</h2>\n        <p>The West Bengal Joint Entrance Examination (WBJEE) is India’s premier state-level engineering and technology entrance examination, conducted annually by the West Bengal Joint Entrance Examinations Board (WBJEEB). Established as a statutory state body, WBJEE governs undergraduate admissions to government engineering colleges, state universities, and private technical institutions across West Bengal. Most notably, it serves as the exclusive gateway to Jadavpur University’s Faculty of Engineering and Technology (FET)—celebrated nationally for world-class technical education, NIRF top-10 engineering standing, nominal 4-year tuition fees (~₹10,000), and premier campus placements.</p>\n        <p>WBJEE directs admissions to premier state government institutions including Calcutta University, Kalyani Government Engineering College (KGEC), Jalpaiguri Government Engineering College (JGEC), MAKAUT, and top private engineering colleges like IEM Kolkata and Heritage Institute of Technology.</p>\n      </section>\n\n      <section style=\"margin-bottom:28px\">\n        <h2>Exam Pattern, 200 Marks &amp; 3-Category Marking Architecture</h2>\n        <p>WBJEE is conducted as an offline pen-and-paper test on OMR sheets across two distinct 2-hour sessions on a single day: Paper 1 (Mathematics) from 11:00 AM to 1:00 PM and Paper 2 (Physics &amp; Chemistry) from 2:00 PM to 4:00 PM:</p>\n        <ul>\n          <li><strong>Paper 1: Mathematics (75 Questions, 100 Marks):</strong> Mathematics constitutes exactly 50% of the entire examination score. Structured into Category 1 (50 questions of 1 mark, -0.25 negative), Category 2 (15 questions of 2 marks, -0.50 negative), and Category 3 (10 questions of 2 marks, multi-correct, NO negative).</li>\n          <li><strong>Paper 2: Physics &amp; Chemistry (80 Questions, 100 Marks):</strong> Physics (40 questions, 50 marks) and Chemistry (40 questions, 50 marks). Both subjects feature Category 1 (30 questions of 1 mark, -0.25 negative), Category 2 (5 questions of 2 marks, -0.50 negative), and Category 3 (5 questions of 2 marks, multi-correct, NO negative).</li>\n          <li><strong>Category 3 Partial Marking Formula:</strong> In Category 3 questions, multiple options may be correct. There is ZERO negative marking. If all correct options are marked, the candidate receives full 2 marks. If some correct options are selected without any wrong choice, marks are awarded proportionately: Marks = 2 × (correct marked) / (total correct). However, marking even ONE incorrect option results in ZERO marks.</li>\n        </ul>\n      </section>\n\n      <section style=\"margin-bottom:28px\">\n        <h2>Eligibility Criteria &amp; West Bengal Domicile Norms</h2>\n        <p>Candidates must have passed 10+2 with Physics and Mathematics alongside any one of Chemistry, Biotechnology, Biology, or Computer Science with minimum 45% aggregate marks (40% for reserved categories) and pass marks in English (minimum 30%). For Jadavpur University, minimum 60% in PCM and 60% in Mathematics separately is required.</p>\n        <p>West Bengal domicile is mandatory for 90% of general seats and 100% of reserved category seats (SC 22%, ST 6%, OBC-A 10%, OBC-B 7%, EWS 10%) in Jadavpur University and Government Engineering Colleges. Non-domicile candidates from any state in India are eligible to compete for the 10% All-India Open Quota seats in state government universities and 100% of seats in private engineering colleges across West Bengal.</p>\n      </section>\n\n      <section style=\"margin-bottom:28px\">\n        <h2>Preparation Roadmap &amp; Jadavpur Cutoff Alignment</h2>\n        <p>Securing Computer Science or IT at Jadavpur University requires a General Merit Rank (GMR) within the top 100–150:</p>\n        <ul>\n          <li><strong>Phase 1 (Mathematics Foundation &amp; Calculus Mastery):</strong> Dedicate 50% of daily study hours to Mathematics. Master calculus, coordinate geometry, and complex numbers with deep analytical rigor.</li>\n          <li><strong>Phase 2 (Physics Problem-Solving &amp; Chemistry Precision):</strong> Solve multi-step numericals without calculators. Complete inorganic and organic chemistry NCERT revision to finish Chemistry in under 45 minutes on test day.</li>\n          <li><strong>Phase 3 (Category 3 Multi-Correct Precision &amp; Full-Day Mocks):</strong> Simulate the exact two-session day (11 AM–1 PM and 2 PM–4 PM). Practice Category 3 partial marking strategy: never guess doubtful options.</li>\n          <li><strong>Phase 4 (Final Revision &amp; Jadavpur Target Score):</strong> Review short formula notebooks and target safe score thresholds (125+ marks for CSE/IT, 105+ for Electrical, and 90+ for core engineering).</li>\n        </ul>\n      </section>",
    "schema": [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": `${BASE_URL}/`
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "Exams",
            "item": `${BASE_URL}/exam-calendar`
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": "WBJEE",
            "item": `${BASE_URL}/exams/wbjee`
          }
        ]
      },
      {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": "WBJEE: Comprehensive Guide to Exam Pattern, 3-Category Marking, Jadavpur Cutoffs & Strategy",
        "description": "Complete breakdown of WBJEE 200-mark pattern, Category 1, 2, 3 marking rules, Jadavpur University cutoffs, and roadmap.",
        "image": `${BASE_URL}/og-image-default.png`,
        "datePublished": "2026-11-20",
        "dateModified": "2026-11-25",
        "author": {
          "@type": "Organization",
          "name": "CareerPilot Editorial Team",
          "url": `${BASE_URL}/about`
        },
        "publisher": {
          "@type": "Organization",
          "name": "CareerPilot",
          "url": `${BASE_URL}/`,
          "logo": {
            "@type": "ImageObject",
            "url": `${BASE_URL}/logo512.png`
          }
        },
        "mainEntityOfPage": {
          "@type": "WebPage",
          "@id": `${BASE_URL}/exams/wbjee`
        }
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "How does the Category 3 marking scheme work in WBJEE?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Category 3 questions carry 2 marks each and feature one or more than one correct option. There is NO negative marking in Category 3. If a candidate marks all correct options and no incorrect option, they receive the full 2 marks. If some correct options are marked without selecting any incorrect option, marks are awarded proportionately using the official formula: Marks = 2 × (number of correct options marked) ÷ (total number of actual correct options). However, if even ONE incorrect option is selected, ZERO marks are awarded for that question."
            }
          },
          {
            "@type": "Question",
            "name": "Is West Bengal domicile mandatory for all colleges through WBJEE?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "No. West Bengal domicile is NOT mandatory for private engineering colleges in West Bengal or for the 10% All-India general quota seats in state government universities and colleges. Non-domicile candidates from any state in India can compete for these seats. However, 90% of general seats and 100% of reserved category seats in Jadavpur University and Government Engineering Colleges are strictly reserved for permanent residents of West Bengal."
            }
          },
          {
            "@type": "Question",
            "name": "What is the tuition fee structure of Jadavpur University through WBJEE?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Jadavpur University’s Faculty of Engineering and Technology (FET) offers one of the most affordable premier engineering educations in the world. The total tuition fee for most 4-year B.E. programs (such as Computer Science, Mechanical, Civil, Electrical) is approximately ₹10,000 for the entire four-year degree (roughly ₹2,400 per year). Information Technology has a self-financed fee structure of approximately ₹30,000 per year."
            }
          },
          {
            "@type": "Question",
            "name": "Can non-domicile candidates get admission into Jadavpur University?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes, but competition is exceptionally intense. Non-domicile candidates from other Indian states can compete for the 10% All-India general seats at Jadavpur University. Securing Computer Science & Engineering (CSE) or Information Technology (IT) in the All-India open quota typically requires a WBJEE General Merit Rank within the top 50 to 120."
            }
          },
          {
            "@type": "Question",
            "name": "What is the syllabus difference between JEE Main and WBJEE?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "While both examinations are broadly based on Class 11 and 12 Physics, Chemistry, and Mathematics, WBJEE places significantly greater weightage on Mathematics (50% of the total score) and features a distinct structural format with 3 question categories. In Mathematics, WBJEE tests deep coordinate geometry, calculus properties, and classical algebra with higher computational rigor than typical JEE Main shifts."
            }
          },
          {
            "@type": "Question",
            "name": "Are calculators allowed in the WBJEE examination hall?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "No. Physical calculators, logarithmic tables, mobile phones, smartwatches, or any electronic calculation aids are strictly prohibited in the WBJEE examination hall. Candidates must perform all mathematical calculations manually on the rough work pages provided inside the test question booklet."
            }
          }
        ]
      }
    ]
  },
  {
    path: '/exams/cuet-pg',
    sitemapCandidateOnly: true,
    lastModified: '2026-12-09',
    title: 'CUET PG 2027: March Exam Dates & Pattern | CareerPilot',
    description: 'Official CUET PG 2027 guide: NTA March 2–31, 2027 CBT schedule, 75-question (300 marks, +4/-1) pattern, eligibility, DU/JNU/BHU scope & study roadmap.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'article',
    h1: 'CUET-PG: Complete Exam Pattern, Eligibility, Syllabus & Strategy',
    bodyContent: `<section><h2>CUET-PG 2027 Overview &amp; NTA Schedule</h2><p>Official NTA examination calendar schedules CUET-PG 2027 in March 2027 across 75 compulsory domain-specific MCQs carrying 300 marks in 90 minutes (+4/-1).</p></section>`
  },
  {
    path: '/exams/mht-cet',
    sitemapCandidateOnly: true,
    lastModified: '2026-12-09',
    title: 'MHT CET 2027: Two-Attempt Dates, Pattern & CAP | CareerPilot',
    description: 'MHT CET 2027 official schedule (Apr–May two attempts): 200 marks, zero negative marking, 20% Class 11 + 80% Class 12 syllabus, COEP/VJTI cutoffs & CAP.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'article',
    h1: 'MHT-CET: Complete Exam Pattern, Eligibility, Syllabus & Strategy',
    bodyContent: `<section><h2>MHT-CET 2027 Two-Attempt Schedule &amp; Marking</h2><p>Maharashtra State CET Cell conducts MHT-CET 2027 in April and May 2027 (PCM &amp; PCB two attempts) across 200 marks with zero negative marking.</p></section>`
  },
  {
    path: '/exams/viteee',
    sitemapCandidateOnly: true,
    lastModified: '2026-12-09',
    title: 'VITEEE 2027: Application Open, Dates & Pattern | CareerPilot',
    description: 'VITEEE 2027 guide: active applications on viteee.vit.ac.in, Apr 27–May 2 CBT window, 125-Q CBT format, zero negative marking (verify brochure) & VIT fees.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'article',
    h1: 'VITEEE: Complete Exam Pattern, Eligibility, Syllabus & Strategy',
    bodyContent: `<section><h2>VITEEE 2027 Applications &amp; 125-MCQ Blueprint</h2><p>VITEEE 2027–28 B.Tech applications are live on viteee.vit.ac.in covering Vellore, Chennai, AP and Bhopal admissions.</p></section>`
  },
  {
    path: '/exams/xat',
    sitemapCandidateOnly: true,
    lastModified: '2026-12-09',
    title: 'XAT 2027: Jan 3 Date, DM & XLRI Cutoffs | CareerPilot',
    description: 'XAT 2027 guide for XLRI MBA: Jan 3, 2027 CBT schedule, Decision Making strategy, +1/-0.25 negative marking, unattempted rules & 160+ B-school cutoffs.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'article',
    h1: 'XAT: Complete Exam Pattern, Eligibility, Syllabus & Strategy',
    bodyContent: `<section><h2>XAT 2027 Schedule &amp; Decision Making Pattern</h2><p>Scheduled January 3, 2027 via xatonline.in for XLRI Jamshedpur, XIMB, IMT and 160+ associate B-schools.</p></section>`
  },
  {
    path: '/exams/cbse-boards',
    sitemapCandidateOnly: true,
    lastModified: '2026-12-09',
    title: 'CBSE Board Exam 2027: Class 10 & 12 Date Sheet | CareerPilot',
    description: 'Official CBSE Class 10 & 12 2027 Board Exam guide: exams begin Feb 16, 2027 at 10:30 AM (Mar 9 / Apr 9 close), 75% entrance link & stream roadmap.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'article',
    h1: 'CBSE Boards: Complete Exam Pattern, Eligibility, Syllabus & Strategy',
    bodyContent: `<section><h2>CBSE Class 10 &amp; 12 2027 Official Date Sheet</h2><p>CBSE Class 10 and Class 12 2027 board exams start February 16, 2027 at 10:30 AM IST and finish March 9 / April 9, 2027.</p></section>`
  },
  {
    path: '/exams/comedk',
    sitemapCandidateOnly: true,
    lastModified: '2026-12-09',
    title: 'COMEDK UGET 2027: Pattern, RVCE Cutoffs & Guide | CareerPilot',
    description: 'COMEDK UGET 2027 guide: 180-MCQ CBT (zero negative marking), PCM syllabus, RVCE/BMSCE/MSRIT CSE cutoffs & centralized counselling guide.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'article',
    h1: 'COMEDK UGET: Complete Exam Pattern, Eligibility, Syllabus & Strategy',
    bodyContent: `<section><h2>COMEDK UGET 2027 Engineering Overview</h2><p>COMEDK UGET provides All-India non-domicile admission to 150+ Bengaluru and Karnataka private engineering colleges via 180 zero-negative MCQs.</p></section>`
  },
  {
    path: '/exams/iit-jam',
    sitemapCandidateOnly: true,
    lastModified: '2026-12-09',
    title: 'IIT JAM 2027: Feb 14 Date, 7 Papers & JOAPS | CareerPilot',
    description: 'IIT JAM 2027 official guide (IIT Kharagpur): Feb 14, 2027 CBT, Mar 18 result, 60-Q (100 marks) MCQ/MSQ/NAT format & IIT/IISc M.Sc. cutoffs.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'article',
    h1: 'IIT JAM: Complete Exam Pattern, Eligibility, Syllabus & Strategy',
    bodyContent: `<section><h2>IIT JAM 2027 Confirmed Schedule</h2><p>IIT Kharagpur conducts IIT JAM 2027 on February 14, 2027 across 7 science and economics test papers for IIT/IISc M.Sc. admissions.</p></section>`
  },
  {
    path: '/exams/cmat',
    sitemapCandidateOnly: true,
    lastModified: '2026-12-09',
    title: 'CMAT 2027: Reg Open Till Dec 20, Feb 11 Exam | CareerPilot',
    description: 'Official CMAT 2027 NTA guide: Apply till Dec 20, 2026 (Exam Feb 11, 2027). Full 400-mark 5-section pattern, JBIMS/SIMSREE/KJ Somaiya cutoffs & guide.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'article',
    h1: 'CMAT: Complete Exam Pattern, Eligibility, Syllabus & Strategy',
    bodyContent: `<section><h2>CMAT 2027 Active Registration &amp; Pattern</h2><p>NTA CMAT 2027 online registration stays open till Dec 20, 2026 ahead of the Feb 11, 2027 CBT covering 100 MCQs across 5 sections.</p></section>`
  },
  {
    path: '/exams/ailet',
    sitemapCandidateOnly: true,
    lastModified: '2026-12-09',
    title: 'AILET 2027 (NLU Delhi): Dec 13 Date & Pattern | CareerPilot',
    description: 'AILET 2027 guide for NLU Delhi BA LLB: Dec 13, 2026 (2–4 PM) test, 150 MCQs (English 50, GK 30, Logical 70), -0.25 penalty & seat matrix.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    ogType: 'article',
    h1: 'AILET: Complete Exam Pattern, Eligibility, Syllabus & Strategy',
    bodyContent: `<section><h2>AILET 2027 NLU Delhi Entrance Guide</h2><p>NLU Delhi conducts AILET 2027 on Dec 13, 2026 (2–4 PM IST) across 150 MCQs with +1/-0.25 marking.</p></section>`
  },
  {
    path: '/ai-chat',
    title: 'AI Career Guide for Indian Students | CareerPilot',
    description: 'Ask CareerPilot AI career advisor your questions on stream selection, entrance exams, college cutoffs, syllabus planning, and career roadmaps.',
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'AI Career Guide for Indian Students',
    bodyContent: `
      <section style="margin-bottom:28px">
        <h2>AI-Powered Educational &amp; Career Advisor</h2>
        <p>CareerPilot's AI Career Guide provides instant, structured answers to academic, entrance exam, and higher education questions for Indian students. Navigating decisions after Class 10, choosing between engineering branches, evaluating medical college cutoffs, or planning campus placement preparation requires reliable, unbiased facts.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>What Students Can Explore</h2>
        <ul>
          <li><strong>Stream &amp; Course Selection:</strong> Objective comparisons between PCM, PCB, Commerce, and Humanities based on aptitude and emerging career opportunities.</li>
          <li><strong>Entrance Exam Strategies:</strong> Key preparation timelines, official syllabus breakdowns, and revision methodologies for JEE Main, NEET-UG, CUET, GATE, CAT, and UPSC.</li>
          <li><strong>College Cutoffs &amp; Seat Allocation:</strong> Insights into historical closing ranks across JoSAA, CSAB, MCC, and state counselling rounds.</li>
          <li><strong>Career Roadmaps &amp; Placements:</strong> Skill roadmaps for technology, healthcare, finance, design, and public services with resume and internship guidance.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Unbiased Guidance Grounded in Official Regulatory Data</h2>
        <p>Our advisor is trained on official statutory documentation from regulatory authorities including the National Testing Agency (NTA), NIRF rankings, AICTE seat matrices, and University Grants Commission (UGC) disclosures. All guidance is structured to empower students and parents with clarity.</p>
      </section>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "CareerPilot AI Career Guide",
      "applicationCategory": "EducationalApplication",
      "operatingSystem": "Web, Android, iOS",
      "url": `${BASE_URL}/ai-chat`,
      "description": "AI-powered educational and career advisor for Indian students.",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "INR"
      }
    }
  },



  {
    path: '/paper-requests',
    noindex: isReversibleNoindex('/paper-requests'),
    robots: getReversibleRobotsDirective('/paper-requests'),
    title: 'Paper Request Board | Vote for Question Papers You Need',
    description: 'Request and vote for missing question papers. Community-driven upvoting ensures the most-needed JEE, NEET, GATE, CAT papers get uploaded first.',
    ogImage: DEFAULT_OG_IMAGE,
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
        <li>JEE Main and JEE Advanced previous year question papers</li>
        <li>NEET UG previous year question papers</li>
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
    h1: 'About CareerPilot — Democratizing Career Guidance in India',
    bodyContent: `
      <section style="margin-bottom:32px">
        <h2>Our Mission</h2>
        <p>CareerPilot was founded with a singular, transformative mission: to make high-quality, transparent, and comprehensive career guidance accessible to every student in India, regardless of their hometown, socio-economic background, or school type. We believe that choosing an academic stream, selecting an undergraduate degree, or entering the professional workforce should not be an isolating process dictated by commercial marketing or peer anxiety.</p>
        <p>By uniting data-driven evaluation frameworks, curated examination archives, and educator networks, CareerPilot equips students and parents with the objective clarity necessary to navigate life-defining career milestones.</p>
      </section>

      <section style="margin-bottom:32px">
        <h2>Why Career Guidance Matters in India</h2>
        <p>India educates over 35 million undergraduate students across more than 50,000 higher education institutions. However, an overwhelming majority of secondary students make stream decisions (Science, Commerce, or Arts) without a structured assessment of their cognitive aptitudes or career prospects. Furthermore, aggressive promotional campaigns often obscure genuine college placement statistics, true institutional accreditation standards, and actual return on educational investment.</p>
        <p>CareerPilot provides an independent alternative: factual guides, transparent NIRF ranking breakdowns, realistic salary insights, and practical checklists designed to protect student futures.</p>
      </section>

      <section style="margin-bottom:32px">
        <h2>Our Core Pillars &amp; Values</h2>
        <ul style="list-style-type:none;padding:0">
          <li style="margin-bottom:16px;padding-left:16px;border-left:3px solid #6366f1">
            <strong>Student-First Integrity:</strong> Our educational guides and decision frameworks prioritize student wellbeing, genuine aptitude, and career longevity above all commercial interests.
          </li>
          <li style="margin-bottom:16px;padding-left:16px;border-left:3px solid #6366f1">
            <strong>Verifiable &amp; Objective Data:</strong> We rely exclusively on official regulatory data, government ranking parameters, accredited institutional filings, and audited placement reports.
          </li>
          <li style="margin-bottom:16px;padding-left:16px;border-left:3px solid #6366f1">
            <strong>Equal Geographic Access:</strong> Comprehensive career navigation tools should not be restricted to tier-1 metro cities. Our digital resources empower students across tier-2, tier-3, and rural districts nationwide.
          </li>
          <li style="margin-bottom:16px;padding-left:16px;border-left:3px solid #6366f1">
            <strong>Transparent Educational Pathways:</strong> Whether exploring chartered accountancy, engineering specializations, medical careers, design disciplines, or civil services, we provide step-by-step visibility into timelines and qualification requirements.
          </li>
        </ul>
      </section>

      <section style="margin-bottom:32px">
        <h2>What the CareerPilot Platform Provides</h2>
        <p>Our comprehensive ecosystem addresses every major stage of the student educational journey:</p>
        <ul>
          <li><strong>In-Depth Career Guides:</strong> Curated guides covering stream selection after Class 10, Class 12 career roadmaps, college selection frameworks, and resume preparation.</li>
          <li><strong>University &amp; College Insights:</strong> Objective criteria for evaluating NIRF scores, NAAC accreditation grades, faculty-student ratios, and authentic median placement packages.</li>
          <li><strong>Previous Year Question Papers:</strong> Free repository of solved board, undergraduate, and competitive examination papers organized by category and year.</li>
          <li><strong>Handwritten Study Notes:</strong> High-yield study notes contributed by academic toppers across engineering, medical, and school curricula.</li>
          <li><strong>Student Accommodation &amp; PG Search:</strong> Listings for student hostels, PG rooms, and roommate discovery near major higher education hubs.</li>
        </ul>
      </section>`,
  },
  {
    path: '/contact',
    title: 'Contact CareerPilot - Get in Touch',
    description: "Have questions? Contact our support team. We're here to help with queries about careers, counseling, or any service.",
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'Contact CareerPilot',
    bodyContent: `
      <section style="margin-bottom:32px">
        <h2>Get in Touch with Our Team</h2>
        <p>We are here to assist students, parents, educators, and educational institutions with any questions regarding our career guides, platform features, examination archives, or technical services. Whether you need clarification on choosing an academic stream, evaluating university accreditation, or reporting a technical platform issue, our dedicated support team is available to assist you. We review all incoming communications carefully. We aim to acknowledge general support requests within 3 business days.</p>
      </section>

      <section style="margin-bottom:32px">
        <h2>Head Office &amp; Primary Contact Channels</h2>
        <div style="background:#f8fafc;padding:24px;border-radius:12px;border:1px solid #e2e8f0;margin-bottom:20px">
          <p style="margin:0 0 10px"><strong>Operating Entity:</strong> ${SITE_CONFIG.fullEntityString}</p>
          <p style="margin:0 0 10px"><strong>Registered Address:</strong> Near Lovely Professional University, Phagwara, Punjab 144411, India</p>
          <p style="margin:0 0 10px"><strong>Primary Support Email:</strong> <a href="mailto:${SITE_CONFIG.emails.primary}" style="color:#4f46e5;font-weight:600">${SITE_CONFIG.emails.primary}</a></p>
          <p style="margin:0 0 10px"><strong>Telephone Helpline:</strong> <a href="tel:${SITE_CONFIG.phoneRaw}" style="color:#4f46e5;font-weight:600">${SITE_CONFIG.phone}</a></p>
          <p style="margin:0"><strong>Operating Hours:</strong> Monday through Saturday, 9:00 AM to 6:00 PM Indian Standard Time (IST), excluding national public holidays.</p>
        </div>
      </section>

      <section style="margin-bottom:32px">
        <h2>Specialized Departmental Inquiries</h2>
        <p>To ensure your communication is reviewed without delay, please direct your message to the appropriate departmental mailbox:</p>
        <ul style="list-style-type:none;padding:0">
          <li style="margin-bottom:16px;padding-left:16px;border-left:3px solid #6366f1">
            <strong>Grievance Redressal Officer:</strong> <a href="mailto:${SITE_CONFIG.emails.grievance}" style="color:#4f46e5">${SITE_CONFIG.emails.grievance}</a><br>
            <span style="font-size:14px;color:#64748b">Officer: ${SITE_CONFIG.grievanceOfficer.name} (${SITE_CONFIG.grievanceOfficer.role}). Dedicated channel for user grievances, statutory complaints, and regulatory inquiries under the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021. View full details and statutory timelines in our <a href="/privacy-policy#grievance-officer" style="color:#4f46e5;text-decoration:underline">Grievance Officer</a> section.</span>
          </li>
          <li style="margin-bottom:16px;padding-left:16px;border-left:3px solid #6366f1">
            <strong>Designated Copyright Agent:</strong> <a href="mailto:${SITE_CONFIG.emails.copyright}" style="color:#4f46e5">${SITE_CONFIG.emails.copyright}</a><br>
            <span style="font-size:14px;color:#64748b">Agent: Mantu Kumar. Designated contact for intellectual property inquiries and formal takedown notices under the Indian Copyright Act, 1957 and international DMCA standards.</span>
          </li>
          <li style="margin-bottom:16px;padding-left:16px;border-left:3px solid #6366f1">
            <strong>Privacy &amp; Data Protection Desk:</strong> <a href="mailto:${SITE_CONFIG.emails.privacy}" style="color:#4f46e5">${SITE_CONFIG.emails.privacy}</a><br>
            <span style="font-size:14px;color:#64748b">Dedicated channel for personal data requests, account deletion petitions, and cookie consent adjustments.</span>
          </li>
          <li style="margin-bottom:16px;padding-left:16px;border-left:3px solid #6366f1">
            <strong>Technical &amp; Account Support:</strong> <a href="mailto:${SITE_CONFIG.emails.support}" style="color:#4f46e5">${SITE_CONFIG.emails.support}</a><br>
            <span style="font-size:14px;color:#64748b">For assistance with student login credentials, website errors, study planner issues, or digital note download inquiries.</span>
          </li>
        </ul>
      </section>

      <section style="margin-bottom:32px">
        <h2>Frequently Asked Questions About Contacting Us</h2>
        <div style="margin-bottom:16px">
          <h3 style="font-size:17px;font-weight:600;color:#1e293b;margin-bottom:4px">How quickly can I expect a response?</h3>
          <p style="font-size:14px;color:#475569;margin:0">We aim to acknowledge general support requests within 3 business days.</p>
        </div>
        <div style="margin-bottom:16px">
          <h3 style="font-size:17px;font-weight:600;color:#1e293b;margin-bottom:4px">Can educators and counselors partner with CareerPilot?</h3>
          <p style="font-size:14px;color:#475569;margin:0">Yes. Tutors, coaching centers, and career counselors can request credential-reviewed profile listings by submitting their qualifications to our general support email.</p>
        </div>
        <div>
          <h3 style="font-size:17px;font-weight:600;color:#1e293b;margin-bottom:4px">Is telephone support available on weekends?</h3>
          <p style="font-size:14px;color:#475569;margin:0">Our telephone helpline operates Monday through Saturday until 6:00 PM IST. For urgent inquiries over the weekend, please submit your request via email, and our on-call support team will review it.</p>
        </div>
      </section>`,
  },
  {
    path: '/privacy',
    title: 'Privacy Policy - CareerPilot',
    description: "Read CareerPilot's Privacy Policy. Learn how we collect, use, and protect your personal information, including our use of Google AdSense and cookies.",
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'Privacy Policy',
    bodyContent: `
      <section style="margin-bottom:28px">
        <p style="font-size:14px;color:#64748b;margin-bottom:16px"><strong>Effective Date:</strong> ${SITE_CONFIG.effectiveDate} | <strong>Last Updated:</strong> ${SITE_CONFIG.policyLastUpdated}</p>
        <p>${SITE_CONFIG.entityName} ("we", "us", or "our") operates the educational website located at <strong>careerpilot.software</strong>. We are committed to maintaining the privacy, confidentiality, and security of personal data collected from students, parents, tutors, and visitors. This Privacy Policy outlines the categories of data we collect, the purposes for which it is processed, our cookie and advertising practices, and your legal rights under applicable Indian data protection frameworks.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>1. Categories of Information We Collect</h2>
        <p>We collect information across three primary channels to provide and personalize our educational guidance services:</p>
        <ul>
          <li><strong>Directly Provided Information:</strong> Full name, email address, telephone contact, age, current academic level (Class 10, Class 12, Undergraduate), target entrance exams, chosen academic stream, study interests, and direct messages sent to our counselors or support team.</li>
          <li><strong>Automatically Collected Device &amp; Usage Data:</strong> IP addresses, browser specifications, operating system details, referring websites, visit timestamps, pages accessed, search queries, and duration of study guide engagement.</li>
          <li><strong>Third-Party Authentication Data:</strong> When you register using third-party single sign-on (such as Google Sign-In or Firebase Authentication), we receive verified basic profile data including your name and email address as permitted by your third-party account authorizations.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>2. How We Use Collected Data</h2>
        <p>Your personal information is processed strictly for legitimate educational, operational, and regulatory purposes, including:</p>
        <ul>
          <li>Delivering customized career roadmaps, aptitude evaluations, and curriculum recommendations.</li>
          <li>Facilitating connections with qualified local educators, coaching centers, and PG accommodations.</li>
          <li>Maintaining platform integrity, preventing fraudulent account creation, and protecting community safety.</li>
          <li>Aggregating anonymized usage statistics to improve article clarity, navigation pathways, and server performance.</li>
          <li>Communicating critical service updates, account notifications, and legal policy amendments.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>3. Cookies, Tracking &amp; Google AdSense Disclosures</h2>
        <p>CareerPilot utilizes browser cookies, web beacons, and local storage tokens to ensure secure functionality and analyze platform traffic:</p>
        <ul>
          <li><strong>Essential Cookies:</strong> Necessary for secure session authentication, CSRF security verification, and remembering cookie consent selections. These cannot be disabled without impairing core site functionality.</li>
          <li><strong>Analytics Cookies (Google Analytics G-BMRTGJ05V0):</strong> Measure anonymous aggregated traffic patterns, popular guide topics, and user retention metrics to guide content development.</li>
          <li><strong>Advertising Cookies (Google AdSense ca-pub-4743582274674079):</strong> Google and its advertising partners use cookies to serve advertisements based on your prior visits to CareerPilot and other websites across the internet. Google's use of advertising cookies enables it and its partners to serve ads based on your visit to our site and/or other sites on the Internet.</li>
        </ul>
        <p>You may opt out of personalized advertising by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" style="color:#4f46e5">Google Ad Settings</a> or via universal consumer opt-out portals.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>4. Third-Party Service Providers</h2>
        <p>We work with trusted third-party cloud infrastructure and technology vendors who process data under strict confidentiality obligations:</p>
        <ul>
          <li><strong>Google LLC:</strong> Firebase Authentication for secure user logins; Google Analytics for site performance metrics; Google AdSense for display advertising.</li>
          <li><strong>Razorpay Software:</strong> Licensed payment gateway processing transactions for premium study notes downloads. CareerPilot does not store payment card numbers, UPI PINs, or net banking passwords.</li>
          <li><strong>Cloudinary:</strong> Secure image delivery network for user profile pictures and accommodation photographs.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>5. Data Retention, Storage &amp; Security</h2>
        <p>CareerPilot maintains rigorous technical and organizational safeguards to protect your personal data against unauthorized access, loss, alteration, or disclosure. All data transmissions are encrypted using Transport Layer Security (TLS 1.3), and sensitive stored records are protected using AES-256 encryption. We retain personal records only for as long as necessary to fulfill service commitments or comply with statutory requirements.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>6. Your Rights &amp; Choices</h2>
        <p>Subject to applicable law, you possess enforceable rights regarding your personal information:</p>
        <ul>
          <li><strong>Access &amp; Rectification:</strong> You may request a summary of personal data held about you or submit corrections to outdated details.</li>
          <li><strong>Data Deletion:</strong> You may request permanent deletion of your student account and associated assessment history.</li>
          <li><strong>Consent Withdrawal:</strong> You may withdraw consent for optional analytics tracking and marketing communications at any time.</li>
        </ul>
        <p>To exercise any of these rights, email your request to <a href="mailto:${SITE_CONFIG.emails.privacy}" style="color:#4f46e5">${SITE_CONFIG.emails.privacy}</a>.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>7. Children's Privacy</h2>
        <p>CareerPilot is designed for students and career seekers aged ${SITE_CONFIG.minAge} and above. Public pages and guides can be read without an account. The email sign-up form includes a minimum-age confirmation checkbox; CareerPilot does not currently verify dates of birth or operate a parental-consent workflow. By using the platform, you agree to our <a href="/terms">Terms of Service</a>, which set the minimum age at ${SITE_CONFIG.minAge}. Users under 18 should use the platform with a parent or guardian's knowledge. If you are a parent or guardian and believe a child under ${SITE_CONFIG.minAge} has registered, please contact us via <a href="/contact">/contact</a>, at <a href="mailto:${SITE_CONFIG.emails.privacy}">${SITE_CONFIG.emails.privacy}</a>, or through our <a href="/privacy-policy#grievance-officer">Grievance Officer</a> so we can promptly delete the account and associated data.</p>
      </section>

      <section id="grievance-officer" style="scroll-margin-top:128px;margin-bottom:28px">
        <h2>Grievance Officer</h2>
        <p>In accordance with the Information Technology Act, 2000, the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021 (Rule 3(2)), and the Digital Personal Data Protection Act, 2023, you may submit statutory complaints or grievances to our designated Grievance Officer:</p>
        <div style="background:#f8fafc;padding:16px;border-radius:10px;border:1px solid #e2e8f0;margin-bottom:20px">
          <p style="margin:0 0 6px"><strong>Name:</strong> ${SITE_CONFIG.grievanceOfficer.name}</p>
          <p style="margin:0 0 6px"><strong>Role:</strong> ${SITE_CONFIG.grievanceOfficer.role}</p>
          <p style="margin:0 0 6px"><strong>Entity:</strong> ${SITE_CONFIG.entityName}</p>
          <p style="margin:0 0 6px"><strong>Email:</strong> <a href="mailto:${SITE_CONFIG.grievanceOfficer.email}" style="color:#4f46e5">${SITE_CONFIG.grievanceOfficer.email}</a></p>
          <p style="margin:0 0 8px"><strong>Address:</strong> ${SITE_CONFIG.grievanceOfficer.address}</p>
          <p style="margin:0">Complaints are acknowledged within 24 hours and resolved within 15 days of receipt.</p>
        </div>
        <p style="margin:0;font-size:14px;color:#475569">For general privacy questions: We aim to acknowledge general support requests within 3 business days.</p>
      </section>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Privacy Policy - CareerPilot",
      "description": "Read CareerPilot's Privacy Policy. Learn how we collect, use, and protect your personal information, including our use of Google AdSense and cookies.",
      "url": `${BASE_URL}/privacy-policy`,
      "dateModified": SITE_CONFIG.policyLastUpdatedIso,
      "inLanguage": "en-IN",
      "publisher": { "@type": "Organization", "name": "CareerPilot", "url": BASE_URL }
    },
  },
  {
    path: '/privacy-policy',
    title: 'Privacy Policy - CareerPilot',
    description: "Read CareerPilot's Privacy Policy. Learn how we collect, use, and protect your personal information, including our use of Google AdSense and cookies.",
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'Privacy Policy',
    bodyContent: `
      <section style="margin-bottom:28px">
        <p style="font-size:14px;color:#64748b;margin-bottom:16px"><strong>Effective Date:</strong> ${SITE_CONFIG.effectiveDate} | <strong>Last Updated:</strong> ${SITE_CONFIG.policyLastUpdated}</p>
        <p>${SITE_CONFIG.entityName} ("we", "us", or "our") operates the educational website located at <strong>careerpilot.software</strong>. We are committed to maintaining the privacy, confidentiality, and security of personal data collected from students, parents, tutors, and visitors. This Privacy Policy outlines the categories of data we collect, the purposes for which it is processed, our cookie and advertising practices, and your legal rights under applicable Indian data protection frameworks.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>1. Categories of Information We Collect</h2>
        <p>We collect information across three primary channels to provide and personalize our educational guidance services:</p>
        <ul>
          <li><strong>Directly Provided Information:</strong> Full name, email address, telephone contact, age, current academic level (Class 10, Class 12, Undergraduate), target entrance exams, chosen academic stream, study interests, and direct messages sent to our counselors or support team.</li>
          <li><strong>Automatically Collected Device &amp; Usage Data:</strong> IP addresses, browser specifications, operating system details, referring websites, visit timestamps, pages accessed, search queries, and duration of study guide engagement.</li>
          <li><strong>Third-Party Authentication Data:</strong> When you register using third-party single sign-on (such as Google Sign-In or Firebase Authentication), we receive verified basic profile data including your name and email address as permitted by your third-party account authorizations.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>2. How We Use Collected Data</h2>
        <p>Your personal information is processed strictly for legitimate educational, operational, and regulatory purposes, including:</p>
        <ul>
          <li>Delivering customized career roadmaps, aptitude evaluations, and curriculum recommendations.</li>
          <li>Facilitating connections with qualified local educators, coaching centers, and PG accommodations.</li>
          <li>Maintaining platform integrity, preventing fraudulent account creation, and protecting community safety.</li>
          <li>Aggregating anonymized usage statistics to improve article clarity, navigation pathways, and server performance.</li>
          <li>Communicating critical service updates, account notifications, and legal policy amendments.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>3. Cookies, Tracking &amp; Google AdSense Disclosures</h2>
        <p>CareerPilot utilizes browser cookies, web beacons, and local storage tokens to ensure secure functionality and analyze platform traffic:</p>
        <ul>
          <li><strong>Essential Cookies:</strong> Necessary for secure session authentication, CSRF security verification, and remembering cookie consent selections. These cannot be disabled without impairing core site functionality.</li>
          <li><strong>Analytics Cookies (Google Analytics G-BMRTGJ05V0):</strong> Measure anonymous aggregated traffic patterns, popular guide topics, and user retention metrics to guide content development.</li>
          <li><strong>Advertising Cookies (Google AdSense ca-pub-4743582274674079):</strong> Google and its advertising partners use cookies to serve advertisements based on your prior visits to CareerPilot and other websites across the internet. Google's use of advertising cookies enables it and its partners to serve ads based on your visit to our site and/or other sites on the Internet.</li>
        </ul>
        <p>You may opt out of personalized advertising by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" style="color:#4f46e5">Google Ad Settings</a> or via universal consumer opt-out portals.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>4. Third-Party Service Providers</h2>
        <p>We work with trusted third-party cloud infrastructure and technology vendors who process data under strict confidentiality obligations:</p>
        <ul>
          <li><strong>Google LLC:</strong> Firebase Authentication for secure user logins; Google Analytics for site performance metrics; Google AdSense for display advertising.</li>
          <li><strong>Razorpay Software:</strong> Licensed payment gateway processing transactions for premium study notes downloads. CareerPilot does not store payment card numbers, UPI PINs, or net banking passwords.</li>
          <li><strong>Cloudinary:</strong> Secure image delivery network for user profile pictures and accommodation photographs.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>5. Data Retention, Storage &amp; Security</h2>
        <p>CareerPilot maintains rigorous technical and organizational safeguards to protect your personal data against unauthorized access, loss, alteration, or disclosure. All data transmissions are encrypted using Transport Layer Security (TLS 1.3), and sensitive stored records are protected using AES-256 encryption. We retain personal records only for as long as necessary to fulfill service commitments or comply with statutory requirements.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>6. Your Rights &amp; Choices</h2>
        <p>Subject to applicable law, you possess enforceable rights regarding your personal information:</p>
        <ul>
          <li><strong>Access &amp; Rectification:</strong> You may request a summary of personal data held about you or submit corrections to outdated details.</li>
          <li><strong>Data Deletion:</strong> You may request permanent deletion of your student account and associated assessment history.</li>
          <li><strong>Consent Withdrawal:</strong> You may withdraw consent for optional analytics tracking and marketing communications at any time.</li>
        </ul>
        <p>To exercise any of these rights, email your request to <a href="mailto:${SITE_CONFIG.emails.privacy}" style="color:#4f46e5">${SITE_CONFIG.emails.privacy}</a>.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>7. Children's Privacy</h2>
        <p>CareerPilot is designed for students and career seekers aged ${SITE_CONFIG.minAge} and above. Public pages and guides can be read without an account. The email sign-up form includes a minimum-age confirmation checkbox; CareerPilot does not currently verify dates of birth or operate a parental-consent workflow. By using the platform, you agree to our <a href="/terms">Terms of Service</a>, which set the minimum age at ${SITE_CONFIG.minAge}. Users under 18 should use the platform with a parent or guardian's knowledge. If you are a parent or guardian and believe a child under ${SITE_CONFIG.minAge} has registered, please contact us via <a href="/contact">/contact</a>, at <a href="mailto:${SITE_CONFIG.emails.privacy}">${SITE_CONFIG.emails.privacy}</a>, or through our <a href="/privacy-policy#grievance-officer">Grievance Officer</a> so we can promptly delete the account and associated data.</p>
      </section>

      <section id="grievance-officer" style="scroll-margin-top:128px;margin-bottom:28px">
        <h2>Grievance Officer</h2>
        <p>In accordance with the Information Technology Act, 2000, the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021 (Rule 3(2)), and the Digital Personal Data Protection Act, 2023, you may submit statutory complaints or grievances to our designated Grievance Officer:</p>
        <div style="background:#f8fafc;padding:16px;border-radius:10px;border:1px solid #e2e8f0;margin-bottom:20px">
          <p style="margin:0 0 6px"><strong>Name:</strong> ${SITE_CONFIG.grievanceOfficer.name}</p>
          <p style="margin:0 0 6px"><strong>Role:</strong> ${SITE_CONFIG.grievanceOfficer.role}</p>
          <p style="margin:0 0 6px"><strong>Entity:</strong> ${SITE_CONFIG.entityName}</p>
          <p style="margin:0 0 6px"><strong>Email:</strong> <a href="mailto:${SITE_CONFIG.grievanceOfficer.email}" style="color:#4f46e5">${SITE_CONFIG.grievanceOfficer.email}</a></p>
          <p style="margin:0 0 8px"><strong>Address:</strong> ${SITE_CONFIG.grievanceOfficer.address}</p>
          <p style="margin:0">Complaints are acknowledged within 24 hours and resolved within 15 days of receipt.</p>
        </div>
        <p style="margin:0;font-size:14px;color:#475569">For general privacy questions: We aim to acknowledge general support requests within 3 business days.</p>
      </section>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Privacy Policy - CareerPilot",
      "description": "Read CareerPilot's Privacy Policy. Learn how we collect, use, and protect your personal information, including our use of Google AdSense and cookies.",
      "url": `${BASE_URL}/privacy-policy`,
      "dateModified": SITE_CONFIG.policyLastUpdatedIso,
      "inLanguage": "en-IN",
      "publisher": { "@type": "Organization", "name": "CareerPilot", "url": BASE_URL }
    },
  },
  {
    path: '/terms',
    title: 'Terms of Service - CareerPilot',
    description: "Read CareerPilot's Terms of Service. Understand your rights and responsibilities when using our AI-powered career guidance platform for Indian students.",
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'Terms of Service',
    bodyContent: `
      <section style="margin-bottom:28px">
        <p style="font-size:14px;color:#64748b;margin-bottom:16px"><strong>Effective Date:</strong> ${SITE_CONFIG.effectiveDate} | <strong>Last Updated:</strong> ${SITE_CONFIG.policyLastUpdated}</p>
        <p>These Terms of Service ("Terms") constitute a legally binding agreement between you and ${SITE_CONFIG.entityName} ("we", "us", or "our") governing your access to and use of <strong>careerpilot.software</strong> and all associated educational services, features, and applications. By accessing or using the platform, you acknowledge that you have read, understood, and agreed to be bound by these Terms.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>1. Acceptance of Terms &amp; Eligibility</h2>
        <p>Public pages can be read without an account. By using the platform, you agree to these Terms, which set the minimum age at ${SITE_CONFIG.minAge}. The email sign-up form includes a minimum-age confirmation checkbox; CareerPilot does not currently verify dates of birth or operate a parental-consent workflow. Users under 18 should use the platform with a parent or guardian's knowledge. Teachers, counselors, and PG owners must be 18+. If you do not agree to these Terms in their entirety, you must immediately cease accessing the platform.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>2. Scope of Educational Services</h2>
        <p>CareerPilot provides online career guidance, educational resources, and student utilities including:</p>
        <ul>
          <li>AI-assisted career planning frameworks and stream evaluation tools.</li>
          <li>Psychometric aptitude self-assessment questionnaires.</li>
          <li>Curated archives of previous year examination papers and study notes.</li>
          <li>Directories of independent tutors, coaching centers, and educational counselors.</li>
          <li>Student PG accommodation directories and roommate discovery tools.</li>
        </ul>
        <p>CareerPilot serves as an educational information aggregator and software platform; we do not grant academic degrees, guarantee college admissions, or operate as an employment placement agency.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>3. User Accounts &amp; Security</h2>
        <p>Certain interactive tools require creating an account via email or third-party authentication. You agree to provide accurate, current, and complete registration information and to maintain the confidentiality of your credentials. You are solely responsible for all activities occurring under your account and must notify <a href="mailto:${SITE_CONFIG.emails.support}" style="color:#4f46e5">${SITE_CONFIG.emails.support}</a> immediately of any unauthorized breach.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>4. Acceptable Use Policy</h2>
        <p>Users agree to utilize CareerPilot strictly for lawful educational purposes. You agree not to:</p>
        <ul>
          <li>Deploy automated scrapers, crawlers, or data extraction bots without express written authorization.</li>
          <li>Upload or transmit harmful code, viruses, or disruptive scripts.</li>
          <li>Harass, threaten, or impersonate other students, tutors, or platform representatives.</li>
          <li>Upload infringing, plagiarized, defamatory, or unlawful study materials.</li>
          <li>Attempt to reverse-engineer, decompile, or access source code of proprietary guidance algorithms.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>5. Intellectual Property &amp; User Content</h2>
        <p>All platform software, user interface designs, proprietary guides, branding, and logos remain the exclusive intellectual property of CareerPilot. Users who contribute original study notes retain ownership of their content while granting CareerPilot a non-exclusive, worldwide, royalty-free license to host, display, and distribute the materials for educational purposes.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>6. Payments, Downloads &amp; Refund Terms</h2>
        <p>Access to general career guides and examination archives is free of charge. Where premium downloadable notes involve a one-time processing fee, payments are processed securely through licensed payment gateways. If a purchased digital download is corrupted, incomplete, or technically inaccessible, users may request a full refund within 7 days of purchase by contacting <a href="mailto:${SITE_CONFIG.emails.support}" style="color:#4f46e5">${SITE_CONFIG.emails.support}</a>.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>7. Advertising &amp; Third-Party Services</h2>
        <p>CareerPilot displays third-party contextual advertisements through Google AdSense. We do not control, endorse, or assume responsibility for any products, services, or claims advertised by third parties. Interactions with third-party advertisers are governed exclusively by their respective terms and privacy policies.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>8. Disclaimers &amp; Limitation of Liability</h2>
        <p>The Service is provided on an "AS IS" and "AS AVAILABLE" basis without warranties of any kind, whether express or implied. CareerPilot disclaims all liability for any direct, indirect, incidental, or consequential damages resulting from academic admission results, examination scores, or career decisions made in reliance on platform content.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>9. Governing Law &amp; Jurisdiction</h2>
        <p>These Terms of Service are governed by and construed in accordance with the substantive laws of India. Any legal action or dispute arising under these Terms shall be subject to the exclusive jurisdiction of the competent courts situated in Phagwara, Punjab, India.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>10. Contact Information</h2>
        <p>For legal inquiries, terms interpretation, or formal notices, contact <a href="mailto:${SITE_CONFIG.emails.legal}" style="color:#4f46e5">${SITE_CONFIG.emails.legal}</a> or <a href="mailto:${SITE_CONFIG.emails.support}" style="color:#4f46e5">${SITE_CONFIG.emails.support}</a>.</p>
      </section>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Terms of Service - CareerPilot",
      "description": "Read CareerPilot's Terms of Service. Understand your rights and responsibilities when using our AI-powered career guidance platform for Indian students.",
      "url": `${BASE_URL}/terms`,
      "dateModified": SITE_CONFIG.policyLastUpdatedIso,
      "inLanguage": "en-IN",
      "publisher": { "@type": "Organization", "name": "CareerPilot", "url": BASE_URL }
    },
  },
  {
    path: '/disclaimer',
    title: 'Disclaimer - CareerPilot',
    description: "Read CareerPilot's Disclaimer. All career guidance content is for informational purposes only. No admissions, placement, or salary outcomes are guaranteed.",
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'Platform Disclaimer',
    bodyContent: `
      <p style="font-size:14px;color:#64748b;margin-bottom:16px"><strong>Last Updated:</strong> ${SITE_CONFIG.policyLastUpdated}</p>
      <section style="margin-bottom:28px">
        <h2>1. For Informational &amp; Educational Guidance Only</h2>
        <p>All career guides, institutional profiles, examination calendars, syllabus summaries, and algorithmic recommendations published across <strong>careerpilot.software</strong> are provided strictly for general informational and educational guidance. Career guidance is inherently contextual; individual student outcomes depend upon verified personal aptitude, academic dedication, entrance examination performance, and changing institutional admission criteria.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>2. No Guarantee of Admissions, Placement, or Salary Outcomes</h2>
        <p>CareerPilot explicitly disclaims any representation, warranty, or guarantee regarding:</p>
        <ul>
          <li>Admission or selection into any specific school, college, undergraduate program, or coaching institute.</li>
          <li>Securing specific cutoff marks, percentiles, or ranks in state or national competitive examinations (such as JEE Main, JEE Advanced, NEET, UPSC CSE, CAT, or GATE).</li>
          <li>Specific employment offers, campus placement opportunities, or starting salary compensation packages upon completing degree programs.</li>
        </ul>
        <p>All salary figures, cutoffs, and fee schedules referenced across our guides represent estimated ranges based on historical regulatory disclosures and must be independently verified with the relevant institutions.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>3. Limitations of AI-Generated Content</h2>
        <p>Our automated study planning tools and career explorer roadmaps utilize algorithmic models to suggest potential career directions. These suggestions should serve as exploratory starting points rather than definitive psychological or professional counseling. Students are encouraged to validate automated roadmaps with qualified human educators, academic counselors, and industry mentors.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>4. Accuracy of Institutional &amp; Regulatory Data</h2>
        <p>While our editorial team conducts rigorous reviews of official NIRF rankings, NAAC accreditation statuses, university fee structures, and application deadlines, institutions frequently modify regulations, eligibility thresholds, and fee schedules without advance notice. Users bear sole responsibility for verifying all time-sensitive criteria directly with official university registrars and exam conducting bodies.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>5. Examination Papers &amp; Study Notes</h2>
        <p>Previous year question papers, marking schemes, and handwritten revision notes hosted on CareerPilot are made available solely for student practice and revision. Official question papers remain the intellectual property of their respective examining boards and statutory authorities.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>6. Third-Party Links &amp; Advertisements</h2>
        <p>Our platform contains hyperlinks to external websites, educational portals, and third-party advertisements served via Google AdSense. CareerPilot does not investigate, monitor, or endorse the accuracy or privacy practices of external web destinations.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>7. Inquiries &amp; Clarifications</h2>
        <p>If you have questions regarding this disclaimer, please contact our team at <a href="mailto:${SITE_CONFIG.emails.support}" style="color:#4f46e5">${SITE_CONFIG.emails.support}</a> or call our helpline at <a href="tel:${SITE_CONFIG.phoneRaw}" style="color:#4f46e5">${SITE_CONFIG.phone}</a>.</p>
      </section>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Disclaimer - CareerPilot",
      "description": "Read CareerPilot's Disclaimer. All career guidance content is for informational purposes only. No admissions, placement, or salary outcomes are guaranteed.",
      "url": `${BASE_URL}/disclaimer`,
      "dateModified": SITE_CONFIG.policyLastUpdatedIso,
      "inLanguage": "en-IN",
      "publisher": { "@type": "Organization", "name": "CareerPilot", "url": BASE_URL }
    },
  },
  {
    path: '/cookie-policy',
    title: 'Cookie Policy - CareerPilot',
    description: "CareerPilot Cookie Policy: learn how we use cookies and local storage, and how to manage your preferences including Google Analytics and AdSense.",
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'Cookie Policy',
    bodyContent: `
      <p style="font-size:14px;color:#64748b;margin-bottom:16px"><strong>Last Updated:</strong> ${SITE_CONFIG.policyLastUpdated}</p>
      <section style="margin-bottom:28px">
        <h2>1. What Are Cookies &amp; Local Storage?</h2>
        <p>Cookies are small text files placed on your browser or device by websites you visit. They allow websites to remember your device, preserve login sessions, store interface preferences, and analyze navigational traffic. Browser local storage functions similarly, allowing persistent data to be stored locally on your device.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>2. Categories of Cookies Used on CareerPilot</h2>
        <p>We deploy four specific categories of cookies and browser storage technologies:</p>
        <ul>
          <li><strong>Strictly Necessary Cookies:</strong> Essential for fundamental security and navigation. These maintain authenticated student sessions, verify cross-site request forgery (CSRF) tokens, and remember your cookie consent selections. Without these, secure portal access cannot function.</li>
          <li><strong>Performance &amp; Analytics Cookies (Google Analytics 4):</strong> Google Analytics (Property ID: G-BMRTGJ05V0) collects anonymized, aggregated information about how visitors navigate CareerPilot, including popular guide topics, average session durations, and page load errors. This data helps us optimize platform speed and content relevance.</li>
          <li><strong>Advertising Cookies (Google AdSense):</strong> Google and accredited advertising partners utilize advertising cookies (Publisher ID: ca-pub-4743582274674079) to serve relevant advertisements based on your prior visits to CareerPilot and other websites across the web. These cookies enable Google and its network to deliver tailored commercial messages.</li>
          <li><strong>Preference Storage:</strong> Local storage keys such as <code>carrierpilot-theme</code> preserve user preferences including dark mode or light mode themes across multiple sessions.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>3. How to Control &amp; Manage Your Cookie Preferences</h2>
        <p>You have full autonomy over how cookies are utilized on your device:</p>
        <ul>
          <li><strong>On CareerPilot:</strong> When you first access the site, you can choose "Accept All" or "Essential Only" through our cookie consent banner.</li>
          <li><strong>Browser Controls:</strong> All modern desktop and mobile browsers (Google Chrome, Mozilla Firefox, Apple Safari, Microsoft Edge) provide settings allowing you to inspect, block, or delete cookies. Blocking all cookies may disrupt account login and theme preservation.</li>
          <li><strong>Google Ad Personalization Opt-Out:</strong> To manage or disable personalized advertising served by Google across the web, visit the official <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" style="color:#4f46e5">Google Ad Settings</a> page.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>4. Policy Updates &amp; Contact</h2>
        <p>We may periodically update this Cookie Policy to reflect technical or statutory changes. For questions about our cookie practices, please contact <a href="mailto:${SITE_CONFIG.emails.privacy}" style="color:#4f46e5">${SITE_CONFIG.emails.privacy}</a>.</p>
      </section>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Cookie Policy - CareerPilot",
      "description": "CareerPilot Cookie Policy: learn how we use cookies and local storage, and how to manage your preferences including Google Analytics and AdSense.",
      "url": `${BASE_URL}/cookie-policy`,
      "dateModified": SITE_CONFIG.policyLastUpdatedIso,
      "inLanguage": "en-IN",
      "publisher": { "@type": "Organization", "name": "CareerPilot", "url": BASE_URL }
    },
  },
  {
    path: '/copyright',
    title: 'Copyright & DMCA Policy - CareerPilot',
    description: "CareerPilot's copyright and DMCA takedown policy. How to report infringing content in our handwritten notes and previous year papers sections.",
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'Copyright & DMCA Takedown Policy',
    bodyContent: `
      <p style="font-size:14px;color:#64748b;margin-bottom:16px"><strong>Last Updated:</strong> ${SITE_CONFIG.policyLastUpdated}</p>
      <section style="margin-bottom:28px">
        <h2>1. Commitment to Intellectual Property Rights</h2>
        <p>CareerPilot operates as an educational platform and respects the intellectual property rights of authors, educators, academic publishers, and examining bodies. In compliance with the Indian Copyright Act, 1957, the Information Technology Act, 2000, and standard Digital Millennium Copyright Act (DMCA) principles, we maintain a clear procedure for receiving, evaluating, and responding to copyright infringement claims.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>2. How to Submit a Copyright Infringement Notice</h2>
        <p>If you are a copyright holder or authorized agent and believe that content hosted in our handwritten notes repository or examination archive infringes your copyright, please provide a written notice containing:</p>
        <ol>
          <li>A physical or verified electronic signature of the copyright holder or person authorized to act on their behalf.</li>
          <li>Specific identification of the copyrighted work claimed to have been infringed (including title, edition, or registration number where applicable).</li>
          <li>Identification of the material claimed to be infringing, including the specific URL link on <strong>careerpilot.software</strong> where the material is accessible.</li>
          <li>Your full contact information: legal name, mailing address, contact telephone number, and official email address.</li>
          <li>A statement affirming a good-faith belief that the disputed use of the material is not authorized by the copyright holder, its agent, or applicable law.</li>
          <li>A declaration made under penalty of perjury that the information in the notification is accurate and that you are authorized to act on behalf of the copyright holder.</li>
        </ol>
      </section>

      <section style="margin-bottom:28px">
        <h2>3. Designated Copyright Agent</h2>
        <p>Please deliver all formal copyright infringement notifications to our Designated Copyright Agent:</p>
        <div style="background:#f8fafc;padding:16px;border-radius:10px;border:1px solid #e2e8f0;margin-bottom:20px">
          <p style="margin:0 0 6px"><strong>Designated Agent:</strong> Mantu Kumar</p>
          <p style="margin:0 0 6px"><strong>Entity:</strong> ${SITE_CONFIG.entityName}</p>
          <p style="margin:0 0 6px"><strong>Official Email:</strong> <a href="mailto:${SITE_CONFIG.emails.copyright}" style="color:#4f46e5">${SITE_CONFIG.emails.copyright}</a></p>
          <p style="margin:0 0 6px"><strong>Mailing Address:</strong> ${SITE_CONFIG.address.full}</p>
          <p style="margin:0"><strong>Grievance Officer:</strong> <a href="/privacy-policy#grievance-officer" style="color:#4f46e5">View Grievance Officer details on our Privacy Policy page</a>.</p>
        </div>
      </section>

      <section style="margin-bottom:28px">
        <h2>4. Review &amp; Takedown Protocol</h2>
        <p>Upon receipt of a complete and legally valid copyright notification, CareerPilot adheres to a strict statutory workflow:</p>
        <ul>
          <li>We aim to acknowledge general support requests within 3 business days.</li>
          <li>If the notice meets legal criteria, we disable access to or remove the disputed content upon verification.</li>
          <li>We notify the registered uploader of the takedown action and the legal basis cited.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>5. Counter-Notification Procedure</h2>
        <p>If an uploader believes their material was removed or disabled due to mistake or misidentification, they may submit a formal counter-notification to <a href="mailto:${SITE_CONFIG.emails.copyright}" style="color:#4f46e5">${SITE_CONFIG.emails.copyright}</a> containing their contact details, identification of the removed file, a good-faith statement under penalty of perjury, and consent to local court jurisdiction.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>6. Repeat Infringer Policy</h2>
        <p>CareerPilot enforces a strict repeat infringer policy. Accounts found to have uploaded copyright-infringing content on multiple occasions will have their upload privileges permanently revoked and accounts terminated.</p>
      </section>`,
    schema: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Copyright & DMCA Policy - CareerPilot",
      "description": "CareerPilot's copyright and DMCA takedown policy. How to report infringing content in our handwritten notes and previous year papers sections.",
      "url": `${BASE_URL}/copyright`,
      "dateModified": SITE_CONFIG.policyLastUpdatedIso,
      "inLanguage": "en-IN",
      "publisher": { "@type": "Organization", "name": "CareerPilot", "url": BASE_URL }
    },
  },
  {
    path: '/notes',
    noindex: false,
    robots: 'index, follow',
    title: 'Free Handwritten Notes | Student Study Material - CareerPilot',
    description: 'Access peer-shared handwritten study notes and academic revision material for engineering, sciences, and competitive exams on CareerPilot.',
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'Handwritten Study Notes for Indian Students',
    bodyContent: `
      <section style="margin-bottom:32px">
        <h2>Curated Revision Notes Contributed by Academic Toppers</h2>
        <p>CareerPilot hosts an extensive, student-curated repository of high-yield handwritten study notes covering India's most competitive secondary, entrance, and university examinations. Handwritten notes provide visual clarity, concise formulas, and practical summary diagrams that help students consolidate complex theoretical concepts during rapid pre-exam revision cycles. All notes are free to preview and study in-app, with optional PDF download capabilities available for offline review.</p>
      </section>

      <section style="margin-bottom:32px">
        <h2>Major Exam Streams Covered</h2>
        <p>Our study notes archive is organized systematically across key academic and entrance exam disciplines:</p>
        <ul style="list-style-type:none;padding:0">
          <li style="margin-bottom:14px;padding-left:14px;border-left:3px solid #0d9488">
            <strong>Engineering Entrance (JEE Main &amp; JEE Advanced):</strong> Comprehensive topic summaries covering Physics mechanics, electromagnetism, Physical and Organic Chemistry reaction mechanisms, Calculus, and Coordinate Geometry.
          </li>
          <li style="margin-bottom:14px;padding-left:14px;border-left:3px solid #0d9488">
            <strong>Medical Entrance (NEET UG):</strong> High-yield NCERT Biology flowcharts, human physiology summaries, plant anatomy tables, and organic chemistry conversion pathways.
          </li>
          <li style="margin-bottom:14px;padding-left:14px;border-left:3px solid #0d9488">
            <strong>Higher Secondary (CBSE &amp; State Boards Class 11 &amp; 12):</strong> Chapter-wise revision notes aligned with current board syllabi, highlighting derivations, important definitions, and recurrent question trends.
          </li>
          <li style="margin-bottom:14px;padding-left:14px;border-left:3px solid #0d9488">
            <strong>Undergraduate Degree Subjects (B.Tech, BCA, B.Sc):</strong> Core semester subject notes including Data Structures, Algorithms, Database Management Systems, Computer Networks, and Engineering Mathematics.
          </li>
          <li style="margin-bottom:14px;padding-left:14px;border-left:3px solid #0d9488">
            <strong>Competitive &amp; Civil Services (UPSC CSE, State PSCs, GATE):</strong> Concise general studies notes covering Indian Polity, Modern History, Geography, and engineering branch fundamentals.
          </li>
        </ul>
      </section>

      <section style="margin-bottom:32px">
        <h2>Quality Standards &amp; Ethical Verification</h2>
        <p>Every set of handwritten notes uploaded to CareerPilot undergoes multi-step editorial screening to ensure legibility, syllabus relevance, and absence of copyrighted textbook reproductions. We respect intellectual property rights strictly; notes must represent original student summaries, lecture notes, or personal revision sheets created by the contributing student.</p>
        <p>If you encounter any material that you believe infringes upon your copyright, please notify our Designated Copyright Agent at <a href="mailto:${SITE_CONFIG.emails.copyright}" style="color:#0d9488">${SITE_CONFIG.emails.copyright}</a> in accordance with our Copyright Policy.</p>
      </section>`,
  },
  {
    path: '/feedback',
    noindex: isReversibleNoindex('/feedback'),
    robots: getReversibleRobotsDirective('/feedback'),
    title: 'Student Reviews & Ratings - CareerPilot',
    description: 'Read genuine student reviews and ratings for CareerPilot. See what students say about career counseling, teachers, college finder, AI guidance, and more.',
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'Student Reviews & Ratings  CareerPilot',
    bodyContent: `<p>CareerPilot has helped students across India explore career paths through expert mentors, AI-powered guidance, and comprehensive career tools. Read what students and users think about the platform.</p>
<p>Students rate CareerPilot for features including career counseling, teacher discovery, college finder, AI career guide, PG accommodation search, and study tools.</p>
<p>Share your experience with CareerPilot and help other students make informed career choices.</p>`,
  },
  {
    path: '/changelog',
    noindex: false,
    robots: 'index, follow',
    title: 'Changelog & Product Updates | CareerPilot',
    description: "Explore the official release history, feature updates, and public product roadmap for CareerPilot — India's student-first career guidance platform.",
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'CareerPilot Platform Changelog & Release Notes',
    bodyContent: `
      <section style="margin-bottom:32px">
        <h2>Continuous Platform Evolution &amp; Provenance</h2>
        <p>CareerPilot maintains an open, documented changelog recording feature releases, methodology documentation updates, architectural enhancements, and corrections across our educational platform.</p>
      </section>

      <section style="margin-bottom:32px">
        <h2>v2.4.0 — November 2026: Entrance Exam Intelligence Hubs &amp; Comprehensive Career Roadmaps</h2>
        <p>Major platform milestone introducing 16 knowledge hubs, site-wide navigation updates, community paper requests, and structured data markup.</p>
        <ul>
          <li><strong>10 National Exam Hubs:</strong> Guides for JEE Main, JEE Advanced, NEET UG, UPSC CSE, CAT, GATE, CUET UG, CLAT, BITSAT, and WBJEE.</li>
          <li><strong>6 Career Roadmaps:</strong> Education-to-career blueprints for Software Engineering, Data Science, Medical MBBS, Civil Services IAS, CA, and Corporate Law.</li>
          <li><strong>Navigation Architecture:</strong> Updated global navigation menus and 5-column footer across public routes.</li>
          <li><strong>Community Paper Requests:</strong> Portal for students to request past papers and track upload status.</li>
        </ul>
      </section>

      <section style="margin-bottom:32px">
        <h2>v2.3.0 — October 2026: Predictor Methodology &amp; Neutrality Charter</h2>
        <p>Published our predictor methodology notes, offline backtest evaluation, and Higher Education Neutrality Charter documenting non-sponsored college listings.</p>
      </section>

      <section style="margin-bottom:32px">
        <h2>v2.2.0 — August 2026: Student Accommodation Directory &amp; Notes Repository</h2>
        <p>Deployed campus PG accommodation listings and student-shared handwritten notes repository for semester revisions.</p>
      </section>

      <section style="margin-bottom:32px">
        <h2>v2.1.0 — June 2026: Conversational AI Career Guidance &amp; Study Planner</h2>
        <p>Launched free conversational career guidance assistant and personalized exam milestone planner.</p>
      </section>

      <section style="margin-bottom:32px">
        <h2>v2.0.0 — May 2026: React 18 SSR Architecture &amp; National College Directory</h2>
        <p>Overhauled frontend to React 18 and Vite SSR with 71,000+ accredited Indian higher education institutions cataloged in Supabase PostgreSQL.</p>
      </section>`,
  },
  {
    path: '/press',
    noindex: false,
    robots: 'index, follow',
    title: 'Press Kit & Brand Assets | CareerPilot',
    description: "Official media kit, brand guidelines, downloadable logos, and founder boilerplate for CareerPilot — India's student-first career guidance platform.",
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'CareerPilot Press Kit & Official Brand Assets',
    bodyContent: `
      <section style="margin-bottom:32px">
        <h2>Official Media Kit &amp; Brand Guidelines</h2>
        <p>Welcome to the CareerPilot Press &amp; Media Kit. This resource provides journalists, education editors, and content creators with official brand assets, founder biography, platform summary, and contact information.</p>
      </section>

      <section style="margin-bottom:32px">
        <h2>Platform Boilerplate</h2>
        <p>CareerPilot (<strong>careerpilot.software</strong>) is an independent, student-first higher education and career guidance platform for Indian students from Class 10 to early career. Founded in 2025 by Mantu Kumar at Lovely Professional University in Punjab, CareerPilot offers open access to 10 national entrance exam hubs, 6 career roadmaps, 12 practical student guides, an AISHE-backed directory of over 71,000 Indian higher education institutions, and community question paper archives without paywalls or sponsored ranking distortion. The college admission predictor stays disabled until audited JoSAA/MCC cutoff data is loaded.</p>
      </section>

      <section style="margin-bottom:32px">
        <h2>Quick Facts</h2>
        <ul>
          <li><strong>Operating Entity:</strong> ${SITE_CONFIG.fullEntityString}</li>
          <li><strong>Founder:</strong> Mantu Kumar (B.Tech CSE, Lovely Professional University)</li>
          <li><strong>Target Audience:</strong> Indian secondary, higher secondary, and undergraduate students (Class 10 to early career)</li>
          <li><strong>Model:</strong> 100% Free Open Access with Zero Sponsored Rankings</li>
          <li><strong>Media Contact:</strong> <a href="mailto:${SITE_CONFIG.emails.primary}" style="color:#4f46e5">${SITE_CONFIG.emails.primary}</a></li>
        </ul>
      </section>`,
  },
  {
    path: '/methodology',
    noindex: false,
    robots: 'index, follow',
    title: 'Methodology & Verification Standards | CareerPilot',
    description: 'How CareerPilot verifies entrance exam facts, AISHE college directory records, and transparent cutoff modeling without invented figures.',
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'Methodology: How CareerPilot Sources and Verifies Educational Data',
    bodyContent: `<p>CareerPilot verifies entrance exam rules, counselling workflows, and college records strictly against statutory portals such as NTA, IIT JAB, NMC, UPSC, JoSAA, MCC, AISHE, and NIRF.</p>`,
  },
  {
    path: '/editorial-policy',
    noindex: false,
    robots: 'index, follow',
    title: 'Editorial Policy & Source Standards | CareerPilot',
    description: 'CareerPilot editorial standards covering official primary sources, zero unverified dates or salary claims, independence, and verification dates.',
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'Editorial Policy & Fact-Verification Standards',
    bodyContent: `<p>CareerPilot publishes exam guides and career roadmaps sourced directly from Indian statutory bulletins with visible revision dates and zero sponsored rankings. We aim to acknowledge general support requests within 3 business days.</p>`,
  },
  {
    path: '/corrections',
    noindex: false,
    robots: 'index, follow',
    title: 'Corrections & Error Reporting Policy | CareerPilot',
    description: 'Report inaccurate exam facts, broken official links, or institutional directory errors on CareerPilot with transparent editorial review.',
    ogImage: DEFAULT_OG_IMAGE,
    h1: 'Corrections Policy & How to Report Errors',
    bodyContent: `<p>Students, educators, and institutions can report factual discrepancies or broken links via mantu@careerpilot.software or the Contact page for verification against official bulletins. We aim to acknowledge general support requests within 3 business days. For formal statutory complaints under IT Rules 2021, see our <a href="/privacy-policy#grievance-officer">Grievance Officer</a> section on the Privacy Policy page.</p>`,
  },
];

// --- DYNAMIC STUDY RESOURCES & VERIFIED PAPERS INJECTION (Phase 5) ---
const studyResourcesFile = path.join(__dirname, 'src', 'content', 'studyResources.json');
if (fs.existsSync(studyResourcesFile)) {
  const studyResources = JSON.parse(fs.readFileSync(studyResourcesFile, 'utf8'));
  for (const item of studyResources) {
    const isTool = item.path.startsWith('/tools/');
    const isPaper = item.path.startsWith('/papers/');
    const isResourceNoindex = isReversibleNoindex(item.path);
    const schema = isTool
      ? {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          'name': item.title,
          'url': `${BASE_URL}${item.path}`,
          'applicationCategory': 'EducationalApplication'
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'Article',
          'headline': item.title,
          'description': item.description,
          'url': `${BASE_URL}${item.path}`
        };

    const sectionsHtml = (item.sections || []).map(s => `
      <section style="margin-bottom:24px">
        <h2>${s.heading}</h2>
        <p>${s.text}</p>
      </section>
    `).join('');

    const sourcesHtml = (item.sources || []).length > 0 ? `
      <section style="margin-bottom:24px">
        <h2>Official Sources</h2>
        <ul>
          ${item.sources.map(([label, url]) => `<li><a href="${url}" style="color:#4f46e5">${label}</a></li>`).join('')}
        </ul>
      </section>
    ` : '';

    const crossLinksHtml = `
      <section style="margin-bottom:24px">
        <h2>Related Guidance &amp; Tools</h2>
        <ul>
          ${(item.exams || []).map(slug => `<li><a href="/exams/${slug}">${slug.replace(/-/g, ' ').toUpperCase()} Comprehensive Guide</a></li>`).join('')}
          <li><a href="/tools/rank-predictor">Rank &amp; Percentile Estimator</a></li>
          <li><a href="/guides/choose-stream-after-class-10">Stream Selection Guide</a></li>
          ${isPaper ? '<li><a href="/paper-requests">Request Additional Shifts or Years</a></li>' : ''}
        </ul>
      </section>
    `;

    PUBLIC_ROUTES.push({
      path: item.path,
      noindex: isResourceNoindex,
      robots: isResourceNoindex ? 'noindex, follow' : 'index, follow',
      title: item.title + ' | CareerPilot',
      description: item.description,
      ogImage: DEFAULT_OG_IMAGE,
      h1: item.title,
      bodyContent: `
        <p style="font-size:18px;margin-bottom:20px">${item.description}</p>
        <p style="color:#64748b;margin-bottom:24px">Last updated: ${item.updated}</p>
        ${sectionsHtml}
        ${sourcesHtml}
        ${crossLinksHtml}
      `,
      schema
    });
  }
}

// --- DYNAMIC GUIDES INJECTION (Phase 2B) ---
const guidesArticlesDir = path.join(__dirname, 'src', 'content', 'guides', 'articles');
let guideRoutes = [];
let guideCategories = new Set();
let guidePublishedCount = 0;
let forcePublishGuides = process.env.VITE_DEV_PUBLISH_ALL === 'true';

if (fs.existsSync(guidesArticlesDir)) {
  const files = fs.readdirSync(guidesArticlesDir).filter(f => f.endsWith('.ts')).sort();
  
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
          lastModified: fileContent.match(/dateModified:\s*["']([\d-]+)["']/)?.[1],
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
        path: '/guides/category/' + slugifyGuideCategory(cat),
        noindex: true,
        robots: 'noindex, follow',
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

// ── Phase 5 Tranche 5: Career Roadmap Hub Routes ─────────────────────────────
const CAREER_HUBS_ROUTES = [
  {
    path: '/careers/software-engineer',
    title: 'Software Engineer Career: Skills, Path & Scope | CareerPilot',
    description: "Software Engineer roadmap for students: what software engineers do, required CS & coding skills, B.Tech/GATE entry paths, roles & top recruiters.",
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'Software Engineer: Complete Career Roadmap for Indian Students',
    bodyContent: `<section style="margin-bottom:28px">
        <h2>Software Engineer — Career Overview &amp; Industry Landscape</h2>
        <p>Software engineering is the highest-volume tech employment domain in India, with the IT-BPM sector employing over 5.4 million professionals as of 2024 (NASSCOM Strategic Review 2024). It spans roles across product development, embedded systems, cloud platforms, mobile applications, and enterprise software—spanning service firms, startups, and product companies.</p>
        <p>Indian software engineers form one of the largest developer talent pools globally, placing third among country respondents in the Stack Overflow Developer Survey 2024. Domestic opportunities span India-first product companies (Zerodha, Zoho, Razorpay, Freshworks), global capability centres (GCCs), and venture-backed engineering teams.</p>
        <p>The career path typically begins with a B.Tech or B.E. in Computer Science, IT, or Electronics, through JEE-based admission to NITs, IITs, and private engineering colleges. Lateral entry through campus placements at IITs/NITs, AMCAT, or competitive bootcamps is an increasingly viable route. Postgraduate programs like M.Tech (via GATE) or MS abroad further accelerate trajectories into research, ML engineering, or technical leadership.</p>
        <p><strong>Job Market Outlook:</strong> Strongly positive. AI/ML, cloud engineering, full-stack development, and embedded systems sub-domains are growing at double-digit rates. Generative AI tooling is shifting junior roles toward higher-order design and debugging tasks; engineers who adapt to AI-assisted workflows remain highly employable.</p>
        <p><strong>Key Recruiters &amp; Employers:</strong> TCS, Infosys, Wipro, HCL Technologies, Google India, Microsoft, Amazon, Flipkart, Razorpay, Zerodha, Zoho, Freshworks, PhonePe, Swiggy, Juspay.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Step-by-Step Educational Pathway: Class 10 to Professional Entry</h2>
        <ol>
          <li><strong>Class 10 (Foundation) (1 year):</strong> Eligible Streams: Science (Math). Choose the Science stream with Mathematics as a compulsory subject. Develop fundamentals in Algebra, Trigonometry, and Physics. Begin exploring programming (Scratch, Python) through CBSE CS/IP electives if available.</li>
          <li><strong>Class 11–12 (JEE/Board Prep) (2 years):</strong> Eligible Streams: PCM (Physics, Chemistry, Mathematics). PCM is the mandatory stream for JEE Main and Advanced eligibility. Aim for ≥75% aggregate in boards for NIT/IIT seat eligibility. Concurrently prepare for JEE Main (NTA) and JEE Advanced. BITSAT, MHT-CET, or KCET offer parallel engineering tracks. Explore coding competitions (USACO, Codeforces, Codechef).</li>
          <li><strong>Undergraduate B.Tech/B.E. (Core Degree) (4 years):</strong> Eligible Streams: Computer Science Engineering, Information Technology, Electronics &amp; Communication Engineering. B.Tech CSE from an NIT, IIT, BITS, or top private college (VIT, IIIT Hyderabad, Manipal) is the primary entry credential. Curriculum covers Data Structures &amp; Algorithms, OS, DBMS, Computer Networks, Software Engineering, and electives in ML/AI and Cloud. Lateral placements begin in Year 3; campus offers typically issued in Year 4.</li>
          <li><strong>Postgraduate M.Tech / MS (Optional Accelerator) (2 years):</strong> Eligible Streams: M.Tech (via GATE), MS Abroad (GRE), MTech Research at IITs. GATE scores open M.Tech seats at IITs, NITs, and PSU recruitments (BARC, ONGC, BHEL). MS abroad at US/European universities opens research and FAANG pipelines. Many engineers skip PG for direct employment and upskill through AWS/GCP certifications, Coursera specializations, and open-source contributions.</li>
        </ol>
      </section>

      <section style="margin-bottom:28px">
        <h2>Key National &amp; State Entrance Examinations</h2>
        <ul>
          <li><strong><a href="/exams/jee-main">JEE Main</a>:</strong> Primary gateway to NITs, IIITs, GFTIs. Top 2.5L rankers qualify for JEE Advanced.</li>
          <li><strong><a href="/exams/jee-advanced">JEE Advanced</a>:</strong> IIT admission. Top 23 IITs offer B.Tech CSE with the highest campus placements in India.</li>
          <li><strong><a href="/exams/bitsat">BITSAT</a>:</strong> BITS Pilani, Goa, Hyderabad — top-tier CSE placements independent of JEE.</li>
          <li><strong><a href="/exams/gate">GATE</a>:</strong> M.Tech admission to IITs/NITs and PSU recruitment with engineering-grade pay scales.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Top Degree Programs &amp; Premier Indian Institutions</h2>
        <ul>
          <li><strong>B.Tech Computer Science Engineering (4 years):</strong> Leading institutions include IIT Bombay, IIT Delhi, IIT Madras, IIT Kanpur, NIT Trichy, BITS Pilani, IIIT Hyderabad.</li>
          <li><strong>B.Tech Information Technology (4 years):</strong> Leading institutions include NIT Warangal, NITK Surathkal, VIT Vellore, SRM Institute, Manipal Institute of Technology.</li>
          <li><strong>M.Tech Computer Science / AI-ML (2 years):</strong> Leading institutions include IIT Delhi, IIT Bombay, IISc Bangalore, IIT Madras, NIT Trichy.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Career Progression &amp; Professional Roles</h2>
        <ul>
          <li><strong>Software Development Engineer (Fresher / SDE-1) (0–2 years — ₹4–18 LPA):</strong> Entry-level role focused on feature development, bug fixing, and unit testing. Typical stack assignments include backend APIs, frontend components, or QA automation.</li>
          <li><strong>SDE-2 / Mid-level Engineer (2–5 years — ₹14–32 LPA):</strong> Takes ownership of module-level design. Mentors juniors, participates in design reviews, and drives cross-team feature delivery. Expected to contribute to system architecture discussions.</li>
          <li><strong>Senior Software Engineer / SDE-3 (5–9 years — ₹28–65 LPA):</strong> Leads technical strategy for a product area. Owns architecture decisions, reviews engineering proposals, and collaborates with Product Managers on roadmap feasibility.</li>
          <li><strong>Staff Engineer / Principal Engineer (9–14 years — ₹60–1.2 Cr LPA):</strong> Organization-wide technical impact. Defines engineering standards, evaluates build-vs-buy decisions, and represents engineering in leadership discussions.</li>
          <li><strong>Engineering Manager / Director (8+ years — ₹50–1.5 Cr LPA):</strong> Manages 6–15 engineers across teams. Responsible for hiring, performance management, project delivery, and OKR alignment. Requires strong communication and cross-functional collaboration.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Salary Benchmarks &amp; Compensation Realities (Indicative)</h2>
        <p>Statutory pay commissions are cited where applicable; private-sector ranges below are indicative industry bands that vary widely by firm, role, and location:</p>
        <table style="width:100%;border-collapse:collapse;margin-top:12px">
          <thead>
            <tr style="background:#f1f5f9;border-bottom:1px solid #cbd5e1">
              <th style="padding:8px 12px;text-align:left">Experience / Hierarchy Level</th>
              <th style="padding:8px 12px;text-align:left">Salary Range (CTC)</th>
              <th style="padding:8px 12px;text-align:left">Official / Industry Source</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">Fresher (IT Services Entry)</td><td style="padding:8px 12px;font-weight:600">Indicative ₹3.5–8 LPA</td><td style="padding:8px 12px;font-size:12px;color:#64748b">Indicative early-career industry range (varies by employer &amp; city)</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">Fresher (NIT/IIIT/Product Tier)</td><td style="padding:8px 12px;font-weight:600">Indicative ₹10–20 LPA</td><td style="padding:8px 12px;font-size:12px;color:#64748b">Indicative range; cross-check official NIRF DCS &amp; campus reports</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">Fresher (Premier / IIT CSE Track)</td><td style="padding:8px 12px;font-weight:600">Indicative ₹18–40+ LPA (domestic)</td><td style="padding:8px 12px;font-size:12px;color:#64748b">Indicative range; verify audited institute placement disclosures</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">Mid-Level Engineer (3–5 years)</td><td style="padding:8px 12px;font-weight:600">Indicative ₹15–35 LPA</td><td style="padding:8px 12px;font-size:12px;color:#64748b">Indicative industry range (product vs services spread)</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">Senior Engineer (7–10 years)</td><td style="padding:8px 12px;font-weight:600">Indicative ₹35–75 LPA</td><td style="padding:8px 12px;font-size:12px;color:#64748b">Indicative industry range including equity/bonus</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">Principal / Staff (10+ years)</td><td style="padding:8px 12px;font-weight:600">Varies by company scale &amp; equity</td><td style="padding:8px 12px;font-size:12px;color:#64748b">Varies significantly across MNCs, GCCs, and Indian product firms</td></tr>
          </tbody>
        </table>
        <p style="font-size:12px;color:#64748b;margin-top:8px">* Salary figures indicate pre-tax annual CTC. In-hand take-home pay is typically 70–80% of CTC after provident fund, insurance, and tax deductions.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Essential Skills &amp; Recognized Professional Credentials</h2>
        <p><strong>Core Technical &amp; Practical Skills:</strong> Data Structures &amp; Algorithms (DSA); System Design (HLD and LLD); At least one language: Python, Java, C++, Go, or JavaScript/TypeScript; Version control (Git), CI/CD pipelines; Operating Systems and Computer Networks fundamentals; Databases: SQL (Postgres/MySQL) and NoSQL (MongoDB/Redis); Cloud basics: AWS, GCP, or Azure (at least one); Problem-solving on Codeforces, LeetCode, or HackerRank.</p>
        <p><strong>Valued Professional Certifications:</strong> AWS Certified Solutions Architect (Associate / Professional); Google Cloud Professional Cloud Architect; Meta Front-End Developer Certificate (Coursera); Full Stack Open (University of Helsinki — free); Stanford Machine Learning Specialization (Coursera); Oracle Java SE Certified Developer; Kubernetes &amp; Docker certifications (CKA, CKAD).</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Stage-by-Stage Preparation &amp; Execution Roadmap</h2>
        <ol>
          <li><strong>Class 11–12 (2 years):</strong> Master PCM for JEE Main (NTA syllabus) Start competitive programming: Codeforces Div 3, Codechef Long Challenges Complete CBSE Computer Science / Informatics Practices Target ≥75% board aggregate for NIT seat eligibility Register for JEE Main (January session) in Class 12</li>
          <li><strong>Year 1–2 of B.Tech (2 years):</strong> Solidify C/C++/Java programming fundamentals Start DSA: Arrays, Linked Lists, Trees, Graphs (CLRS + Striver's DSA sheet) Join college coding club / competitive programming society Build at least one side project (web app, CLI tool, or mobile app) on GitHub Attempt ICPC regional rounds and Google Kick Start (now Google Code Jam)</li>
          <li><strong>Year 3 (Internship Season) (1 year):</strong> Secure a Software Development Internship (FAANG, unicorns, or core startups) Practice LeetCode Medium/Hard for SDE interviews (target 150–200 solved) Learn system design basics: CAP theorem, load balancing, microservices Build your LinkedIn profile with projects, internship experience, and certifications Apply via campus portal for PPO (Pre-Placement Offers)</li>
          <li><strong>Year 4 (Placement Season) (1 year):</strong> Prepare for 3–4 rounds: online assessment, DSA interview, system design, HR/behavioral Target on-campus placements in Jul–Dec (before AMCAT/off-campus). If targeting GATE for M.Tech: begin 6-month GATE preparation in parallel Finalize your GitHub portfolio with 3–5 quality projects Network through LinkedIn, alumni connections, and open-source contributions</li>
        </ol>
      </section>

      <section style="margin-bottom:28px">
        <h2>Frequently Asked Questions</h2>
        <div style="margin-bottom:16px"><h3>Is a B.Tech from IIT or NIT mandatory to become a software engineer?</h3><p>No. While IITs and NITs offer the strongest placement outcomes, thousands of software engineers graduate from private deemed universities (VIT, Manipal, SRM), state engineering colleges, and even lateral entry paths. What matters most for product companies is demonstrable DSA skills and project portfolio. Many professionals from non-IIT colleges are hired at Google, Microsoft, and startups after clearing their technical interview rounds.</p></div>
        <div style="margin-bottom:16px"><h3>What is the typical fresher salary for a software engineer in India?</h3><p>Compensation varies sharply by hiring tier rather than following a single national average: mass-hiring IT services roles often start around ₹3.5–8 LPA, whereas product firms, global capability centres, and premier-campus placements offer substantially wider domestic packages. Always check official NIRF Data Capturing System (DCS) median salary disclosures per college rather than headline maximum packages, and remember in-hand take-home pay is typically lower than gross CTC after PF, insurance, and tax deductions.</p></div>
        <div style="margin-bottom:16px"><h3>Is GATE necessary for a software engineering career?</h3><p>GATE is NOT required for most industry software engineering roles. It is specifically useful for three scenarios: (1) M.Tech admission at IITs/NITs, (2) PSU recruitment (BARC, BHEL, ONGC), and (3) government jobs with engineering-grade pay. Most product and service company recruitments go through campus placements, AMCAT, Instahyre, or direct applications without any GATE requirement.</p></div>
        <div style="margin-bottom:16px"><h3>How important is competitive programming (CP) for software engineering placements?</h3><p>CP directly prepares you for the DSA round in SDE interviews, which is the primary filter at all product companies (Google, Amazon, Microsoft, Flipkart, etc.). LeetCode problem-solving ability is the single highest-ROI preparation activity for interview clearance. Service companies (TCS, Infosys mass hiring) use aptitude and logical reasoning tests (TCS NQT, InfyTQ) which are easier but have lower salaries.</p></div>
        <div style="margin-bottom:16px"><h3>Can I get a software job without a CS degree through non-traditional routes?</h3><p>Yes, increasingly so. Recognized routes include: (1) coding bootcamps (Masai School, Newton School, AltCampus) with income-share agreements, (2) switching after a non-CS B.Tech (ECE, Mechanical) via DSA preparation and project portfolio, (3) online certifications (Full Stack Open, CS50, freeCodeCamp) backed by GitHub projects. However, visa-sponsored international placements at top-tier companies typically still require a formal CS degree.</p></div>
      </section>`,
    schema: [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": `${BASE_URL}/` },
          { "@type": "ListItem", "position": 2, "name": "Career Roadmaps", "item": `${BASE_URL}/career-roadmaps` },
          { "@type": "ListItem", "position": 3, "name": "Software Engineer", "item": `${BASE_URL}/careers/software-engineer` }
        ]
      },
      {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": "Software Engineer: Complete Career Roadmap for Indian Students",
        "description": "Software engineering career roadmap for Indian students: B.Tech pathways, salary benchmarks, and progression from fresher to lead.",
        "url": `${BASE_URL}/careers/software-engineer`,
        "datePublished": "2026-11-24",
        "dateModified": "2026-11-25",
        "author": { "@type": "Organization", "name": "CareerPilot Editorial Team", "url": BASE_URL },
        "publisher": { "@type": "Organization", "name": "CareerPilot", "url": BASE_URL, "logo": { "@type": "ImageObject", "url": `${BASE_URL}/logo512.png` } }
      },
      {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
            {
                  "@type": "Question",
                  "name": "Is a B.Tech from IIT or NIT mandatory to become a software engineer?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "No. While IITs and NITs offer the strongest placement outcomes, thousands of software engineers graduate from private deemed universities (VIT, Manipal, SRM), state engineering colleges, and even lateral entry paths. What matters most for product companies is demonstrable DSA skills and project portfolio. Many professionals from non-IIT colleges are hired at Google, Microsoft, and startups after clearing their technical interview rounds."
                  }
            },
            {
                  "@type": "Question",
                  "name": "What is the typical fresher salary for a software engineer in India?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Compensation varies sharply by hiring tier rather than following a single national average: mass-hiring IT services roles often start around ₹3.5–8 LPA, whereas product firms, global capability centres, and premier-campus placements offer substantially wider domestic packages. Always check official NIRF Data Capturing System (DCS) median salary disclosures per college rather than headline maximum packages, and remember in-hand take-home pay is typically lower than gross CTC after PF, insurance, and tax deductions."
                  }
            },
            {
                  "@type": "Question",
                  "name": "Is GATE necessary for a software engineering career?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "GATE is NOT required for most industry software engineering roles. It is specifically useful for three scenarios: (1) M.Tech admission at IITs/NITs, (2) PSU recruitment (BARC, BHEL, ONGC), and (3) government jobs with engineering-grade pay. Most product and service company recruitments go through campus placements, AMCAT, Instahyre, or direct applications without any GATE requirement."
                  }
            },
            {
                  "@type": "Question",
                  "name": "How important is competitive programming (CP) for software engineering placements?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "CP directly prepares you for the DSA round in SDE interviews, which is the primary filter at all product companies (Google, Amazon, Microsoft, Flipkart, etc.). LeetCode problem-solving ability is the single highest-ROI preparation activity for interview clearance. Service companies (TCS, Infosys mass hiring) use aptitude and logical reasoning tests (TCS NQT, InfyTQ) which are easier but have lower salaries."
                  }
            },
            {
                  "@type": "Question",
                  "name": "Can I get a software job without a CS degree through non-traditional routes?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Yes, increasingly so. Recognized routes include: (1) coding bootcamps (Masai School, Newton School, AltCampus) with income-share agreements, (2) switching after a non-CS B.Tech (ECE, Mechanical) via DSA preparation and project portfolio, (3) online certifications (Full Stack Open, CS50, freeCodeCamp) backed by GitHub projects. However, visa-sponsored international placements at top-tier companies typically still require a formal CS degree."
                  }
            }
      ]
}
    ]
  },
  {
    path: '/careers/data-scientist',
    title: 'Data Scientist Career: Skills, Degree & Scope | CareerPilot',
    description: "Data Scientist career roadmap for students: statistics, Python & ML skills, B.Tech/M.Tech/GATE DA entry paths, AI roles, and top recruiters.",
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'Data Scientist: Complete Career Roadmap for Indian Students',
    bodyContent: `<section style="margin-bottom:28px">
        <h2>Data Scientist — Career Overview &amp; Industry Landscape</h2>
        <p>Data science has become one of the fastest-growing career domains in India, driven by rapid enterprise adoption of AI, cloud data platforms, and analytics across fintech, healthcare, e-commerce, and manufacturing (NASSCOM Strategic Review &amp; GenAI reports), creating sustained demand for professionals who can build predictive models and translate data into decisions.</p>
        <p>The role of a data scientist blends statistical modelling, machine learning engineering, and domain knowledge. In India, the field spans roles from data analysts at large BFSI firms (HDFC, ICICI, SBI) to ML engineers at deep-tech startups (SigTuple, NeuralGarage) and global MNCs running GCCs (Google AI India, Walmart Global Tech, Samsung Research). Specializations include NLP, Computer Vision, Reinforcement Learning, and time-series forecasting.</p>
        <p>Entry paths include B.Tech CSE/Math/Statistics → direct placement, B.Sc Statistics → postgraduate M.Sc/M.Tech (Data Science/AI) via GATE or institution entrance, and MBA (Analytics) at ISB, IIM, and XLRI. Many professionals also transition from software engineering roles after 2–3 years by acquiring ML skills through Coursera, fast.ai, and Kaggle competitions.</p>
        <p><strong>Job Market Outlook:</strong> Very high demand. Generative AI has created new specializations: LLM fine-tuning, RAG system design, and prompt engineering. Traditional ML roles (recommendation systems, fraud detection, demand forecasting) remain stable. Data scientists who also code production-grade pipelines (MLOps, Spark, Airflow) command higher salaries than pure modellers.</p>
        <p><strong>Key Recruiters &amp; Employers:</strong> Google India, Microsoft AI, Amazon Science, Flipkart, Walmart Global Tech, HDFC Bank, Paytm, PhonePe, SigTuple, Fractal Analytics, Mu Sigma, LatentView Analytics, Tiger Analytics, Nvidia India.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Step-by-Step Educational Pathway: Class 10 to Professional Entry</h2>
        <ol>
          <li><strong>Class 10 (1 year):</strong> Eligible Streams: Science (Math). Foundation in Mathematics is non-negotiable. Strong performance in Algebra, Probability, and Statistics at Class 10 level directly enables the upstream B.Tech (CSE/Math) or B.Sc (Statistics/Math) route.</li>
          <li><strong>Class 11–12 (2 years):</strong> Eligible Streams: PCM (for engineering route), PCB+Math or Commerce+Math (for statistics route). Engineering route: PCM + JEE preparation → B.Tech CSE/ECE. Statistics/Math route: B.Sc Statistics or B.Sc Mathematics (available without PCM via CUET or university entrance). Both routes converge at postgraduate level.</li>
          <li><strong>Undergraduate (Core Degree) (3–4 years):</strong> Eligible Streams: B.Tech CSE / AI-ML (4 years), B.Sc Statistics / Mathematics (3 years), B.Sc Data Science (3–4 years, newer programs). B.Tech CSE from NITs/IITs provides the strongest placement outcomes and ML breadth. B.Sc Statistics from CMI, ISI, or top state universities provides deep probability/statistical theory. IISc, IIT Madras, and IISER now offer B.S. programs specifically in Data Science.</li>
          <li><strong>Postgraduate (Recommended) (2 years):</strong> Eligible Streams: M.Tech AI/Data Science (via GATE), M.Sc Statistics / CS (via JAM or CUET-PG), MBA Analytics (via CAT/GMAT). M.Tech in AI/ML/Data Science from IITs (IIT Hyderabad, IIT Bombay, IIT Delhi) via GATE CS or DA paper is the highest-ROI postgraduate route for research and product ML roles. ISB's Data Science programs and IIM analytics specializations offer a management+data hybrid pathway.</li>
        </ol>
      </section>

      <section style="margin-bottom:28px">
        <h2>Key National &amp; State Entrance Examinations</h2>
        <ul>
          <li><strong><a href="/exams/jee-main">JEE Main</a>:</strong> B.Tech CSE/AI-ML at NITs and IIITs — primary undergraduate entry for the engineering route.</li>
          <li><strong><a href="/exams/jee-advanced">JEE Advanced</a>:</strong> B.Tech CSE at IITs with ML/AI specialization electives and top research labs.</li>
          <li><strong><a href="/exams/gate">GATE</a>:</strong> M.Tech AI/ML/Data Science at IITs and NITs. GATE DA (Data Science &amp; AI) paper introduced 2023.</li>
          <li><strong><a href="/exams/cat">CAT</a>:</strong> MBA Analytics at IIMs, ISB, XLRI — management + data science hybrid track.</li>
          <li><strong><a href="/exams/cuet-ug">CUET-UG</a>:</strong> B.Sc Statistics/CS/Data Science at central universities (DU, BHU, Hyderabad University).</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Top Degree Programs &amp; Premier Indian Institutions</h2>
        <ul>
          <li><strong>B.Tech CSE / AI-ML (4 years):</strong> Leading institutions include IIT Hyderabad, IIT Madras, IIT Bombay, IIIT Hyderabad, NIT Trichy, IISc (B.S. Research).</li>
          <li><strong>M.Tech Data Science / AI (2 years):</strong> Leading institutions include IIT Delhi, IIT Bombay, IIT Hyderabad, IIT Roorkee, IISc Bangalore, NIT Warangal.</li>
          <li><strong>B.Sc / M.Sc Statistics / Mathematics (3 + 2 years):</strong> Leading institutions include CMI Chennai, ISI Kolkata, ISI Delhi, IIT Kanpur (Math dept), University of Delhi, IIT Bombay (Math).</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Career Progression &amp; Professional Roles</h2>
        <ul>
          <li><strong>Data Analyst (0–2 years — ₹4–10 LPA):</strong> Cleans, queries, and visualises data using SQL, Python/Pandas, and BI tools (Tableau, Power BI). Reports metrics to business stakeholders. Entry-level role at analytics firms and large corporates.</li>
          <li><strong>Data Scientist (Junior / L3) (1–3 years — ₹8–18 LPA):</strong> Builds predictive models using scikit-learn, XGBoost, or TensorFlow. Works on structured ML pipelines, A/B test design, and feature engineering. Reports to senior data scientist or ML lead.</li>
          <li><strong>Machine Learning Engineer (2–5 years — ₹14–35 LPA):</strong> Bridges data science modelling and production engineering. Deploys models as APIs (FastAPI, Flask), builds MLOps pipelines (MLflow, Airflow, Kubeflow), and monitors model drift and accuracy in production.</li>
          <li><strong>Senior Data Scientist / ML Lead (5–8 years — ₹28–60 LPA):</strong> Owns the ML strategy for a product area. Designs novel model architectures, mentors junior scientists, and aligns ML roadmap with business KPIs.</li>
          <li><strong>Principal Scientist / Head of AI (8+ years — ₹55 LPA–1.2 Cr):</strong> Organization-wide AI strategy. Publishes research, represents firm at AI conferences (NeurIPS, ICLR, ACL), and sets the technical vision for ML platforms.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Salary Benchmarks &amp; Compensation Realities (Indicative)</h2>
        <p>Private-sector ranges below are indicative industry bands that vary widely by firm, city, and specialization:</p>
        <table style="width:100%;border-collapse:collapse;margin-top:12px">
          <thead>
            <tr style="background:#f1f5f9;border-bottom:1px solid #cbd5e1">
              <th style="padding:8px 12px;text-align:left">Experience / Hierarchy Level</th>
              <th style="padding:8px 12px;text-align:left">Salary Range (CTC)</th>
              <th style="padding:8px 12px;text-align:left">Official / Industry Source</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">Data Analyst (Fresher)</td><td style="padding:8px 12px;font-weight:600">Indicative ₹4–8 LPA</td><td style="padding:8px 12px;font-size:12px;color:#64748b">Indicative entry-level band (varies by firm Tier &amp; location)</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">Data Scientist (1–3 years)</td><td style="padding:8px 12px;font-weight:600">Indicative ₹8–18 LPA</td><td style="padding:8px 12px;font-size:12px;color:#64748b">Indicative industry band (analytics vs product companies)</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">ML Engineer (3–6 years)</td><td style="padding:8px 12px;font-weight:600">Indicative ₹16–38 LPA</td><td style="padding:8px 12px;font-size:12px;color:#64748b">Indicative industry band (production ML &amp; MLOps roles)</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">Senior Data Scientist (5–8 years)</td><td style="padding:8px 12px;font-weight:600">Indicative ₹28–60 LPA</td><td style="padding:8px 12px;font-size:12px;color:#64748b">Indicative industry band including variable pay/equity</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">Principal / Head of AI (8+ years)</td><td style="padding:8px 12px;font-weight:600">Varies by firm scale &amp; equity</td><td style="padding:8px 12px;font-size:12px;color:#64748b">Highly variable across GCCs, product firms, and research labs</td></tr>
          </tbody>
        </table>
        <p style="font-size:12px;color:#64748b;margin-top:8px">* Salary figures indicate pre-tax annual CTC. In-hand take-home pay is typically 70–80% of CTC after provident fund, insurance, and tax deductions.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Essential Skills &amp; Recognized Professional Credentials</h2>
        <p><strong>Core Technical &amp; Practical Skills:</strong> Python (NumPy, Pandas, scikit-learn, PyTorch / TensorFlow); SQL (window functions, joins, aggregations); Probability &amp; Statistics (distributions, hypothesis testing, Bayesian inference); Machine Learning: supervised, unsupervised, ensemble methods; Deep Learning: CNNs, RNNs, Transformers (for specialization tracks); Data visualization: Matplotlib, Seaborn, Plotly, Tableau; Big Data tools: Spark, Hive, Hadoop (for large-scale roles); MLOps: MLflow, Airflow, Docker, Kubernetes basics; Cloud ML platforms: AWS SageMaker, GCP Vertex AI, Azure ML.</p>
        <p><strong>Valued Professional Certifications:</strong> Google Data Analytics Certificate (Coursera — entry level); IBM Data Science Professional Certificate (Coursera); Stanford/DeepLearning.AI ML Specialization (Coursera — Andrew Ng); AWS Certified Machine Learning Specialty; Google Professional Machine Learning Engineer; Kaggle Expert / Master rank (portfolio credential); fast.ai Practical Deep Learning for Coders (free — highly regarded).</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Stage-by-Stage Preparation &amp; Execution Roadmap</h2>
        <ol>
          <li><strong>Foundation (Class 11–12) (2 years):</strong> Master Calculus, Probability, Statistics in class curriculum Learn Python basics (think-python.com or CS50P — free) Begin data manipulation with Pandas tutorials Explore Kaggle's introductory competitions (Titanic, Housing Prices)</li>
          <li><strong>Undergraduate Years 1–2 (2 years):</strong> Complete Math foundation: Linear Algebra (3Blue1Brown), Probability Theory Learn ML fundamentals via Andrew Ng's ML Specialization (Coursera) Practice SQL on HackerRank, Mode Analytics, or LeetCode Database problems Build first project: EDA + predictive model on a Kaggle dataset</li>
          <li><strong>Undergraduate Years 3–4 / Internship (2 years):</strong> Secure a data science or analytics internship (Fractal, Mu Sigma, fintech firms) Deep-dive into one specialization: NLP, CV, Time-Series, or Tabular ML Complete end-to-end ML projects: data collection → feature engineering → model → API deployment Publish notebook walkthroughs on Kaggle or Medium to build public portfolio If targeting M.Tech: begin GATE DA (Data Science &amp; AI) preparation</li>
          <li><strong>Early Career (0–3 years) (Ongoing):</strong> Contribute to open-source ML projects (Hugging Face, scikit-learn, PyTorch) Learn MLOps: deploy models on AWS SageMaker or GCP Vertex AI Attend NeurIPS/ICLR workshops and read papers on Papers With Code Target senior data scientist roles by owning model performance metrics end-to-end</li>
        </ol>
      </section>

      <section style="margin-bottom:28px">
        <h2>Frequently Asked Questions</h2>
        <div style="margin-bottom:16px"><h3>Is a B.Tech in CSE necessary to become a data scientist in India?</h3><p>No. While B.Tech CSE is the most common entry path, B.Sc Statistics (from ISI, CMI, or DU) provides equally strong foundations for ML modelling roles. What recruiters assess is: Python/SQL proficiency, ML project portfolio, and statistical reasoning — all of which can be built through any quantitative degree supplemented with Coursera, Kaggle, and open-source projects.</p></div>
        <div style="margin-bottom:16px"><h3>What is the GATE DA paper and should I consider it?</h3><p>GATE DA (Data Science &amp; Artificial Intelligence) was introduced by IITs in 2023. It tests Statistics, Mathematics, Machine Learning, Programming, and AI. A good GATE DA score qualifies you for M.Tech in AI/Data Science at IITs, NITs, and IISc — the highest-ROI postgraduate path for research and product ML roles in India. Recommended if you are targeting IIT-based research or high-salary product DS roles.</p></div>
        <div style="margin-bottom:16px"><h3>How important is Kaggle for getting a data science job?</h3><p>Kaggle is a strong supplementary signal, particularly for entry-level roles at analytics firms. Reaching Kaggle Expert rank demonstrates hands-on ML project experience. However, top-tier product companies (Google, Amazon, Flipkart) weigh machine learning fundamentals and system design more heavily than competition rankings. Kaggle works best when paired with deployed projects, GitHub contributions, and published notebooks.</p></div>
        <div style="margin-bottom:16px"><h3>What is the difference between a Data Analyst and a Data Scientist in India?</h3><p>Data Analysts primarily work with structured data for business reporting: SQL queries, Excel/BI dashboards, and descriptive statistics. Data Scientists build predictive and prescriptive models using ML algorithms, Python, and feature engineering. In many Indian companies, the distinction is blurred — data analyst roles at product companies often involve ML, while &quot;data scientist&quot; titles at service companies may be closer to analyst work. Evaluate the actual job description rather than the title.</p></div>
        <div style="margin-bottom:16px"><h3>Is MBA in Analytics a viable alternative to M.Tech Data Science?</h3><p>Yes, for a different career track. MBA Analytics (ISB, IIM Calcutta, IIM Bangalore, XLRI) is best suited for professionals who want to combine data insights with business strategy and management. It leads to roles like Analytics Manager, Strategy Analyst, or Head of Business Intelligence with higher initial pay but less hands-on modelling. M.Tech Data Science leads to deeper technical ML engineering and research roles. Choose based on your long-term orientation: technical depth vs. business leadership.</p></div>
      </section>`,
    schema: [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": `${BASE_URL}/` },
          { "@type": "ListItem", "position": 2, "name": "Career Roadmaps", "item": `${BASE_URL}/career-roadmaps` },
          { "@type": "ListItem", "position": 3, "name": "Data Scientist", "item": `${BASE_URL}/careers/data-scientist` }
        ]
      },
      {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": "Data Scientist: Complete Career Roadmap for Indian Students",
        "description": "Data science career roadmap for Indian students: education paths, salary benchmarks, ML skills, and progression from analyst to AI lead.",
        "url": `${BASE_URL}/careers/data-scientist`,
        "datePublished": "2026-11-24",
        "dateModified": "2026-11-25",
        "author": { "@type": "Organization", "name": "CareerPilot Editorial Team", "url": BASE_URL },
        "publisher": { "@type": "Organization", "name": "CareerPilot", "url": BASE_URL, "logo": { "@type": "ImageObject", "url": `${BASE_URL}/logo512.png` } }
      },
      {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
            {
                  "@type": "Question",
                  "name": "Is a B.Tech in CSE necessary to become a data scientist in India?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "No. While B.Tech CSE is the most common entry path, B.Sc Statistics (from ISI, CMI, or DU) provides equally strong foundations for ML modelling roles. What recruiters assess is: Python/SQL proficiency, ML project portfolio, and statistical reasoning — all of which can be built through any quantitative degree supplemented with Coursera, Kaggle, and open-source projects."
                  }
            },
            {
                  "@type": "Question",
                  "name": "What is the GATE DA paper and should I consider it?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "GATE DA (Data Science & Artificial Intelligence) was introduced by IITs in 2023. It tests Statistics, Mathematics, Machine Learning, Programming, and AI. A good GATE DA score qualifies you for M.Tech in AI/Data Science at IITs, NITs, and IISc — the highest-ROI postgraduate path for research and product ML roles in India. Recommended if you are targeting IIT-based research or high-salary product DS roles."
                  }
            },
            {
                  "@type": "Question",
                  "name": "How important is Kaggle for getting a data science job?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Kaggle is a strong supplementary signal, particularly for entry-level roles at analytics firms. Reaching Kaggle Expert rank demonstrates hands-on ML project experience. However, top-tier product companies (Google, Amazon, Flipkart) weigh machine learning fundamentals and system design more heavily than competition rankings. Kaggle works best when paired with deployed projects, GitHub contributions, and published notebooks."
                  }
            },
            {
                  "@type": "Question",
                  "name": "What is the difference between a Data Analyst and a Data Scientist in India?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Data Analysts primarily work with structured data for business reporting: SQL queries, Excel/BI dashboards, and descriptive statistics. Data Scientists build predictive and prescriptive models using ML algorithms, Python, and feature engineering. In many Indian companies, the distinction is blurred — data analyst roles at product companies often involve ML, while \"data scientist\" titles at service companies may be closer to analyst work. Evaluate the actual job description rather than the title."
                  }
            },
            {
                  "@type": "Question",
                  "name": "Is MBA in Analytics a viable alternative to M.Tech Data Science?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Yes, for a different career track. MBA Analytics (ISB, IIM Calcutta, IIM Bangalore, XLRI) is best suited for professionals who want to combine data insights with business strategy and management. It leads to roles like Analytics Manager, Strategy Analyst, or Head of Business Intelligence with higher initial pay but less hands-on modelling. M.Tech Data Science leads to deeper technical ML engineering and research roles. Choose based on your long-term orientation: technical depth vs. business leadership."
                  }
            }
      ]
}
    ]
  },
  {
    path: '/careers/doctor',
    title: 'Doctor (MBBS) Career Roadmap in India | CareerPilot',
    description: "MBBS doctor career roadmap for Indian students: NEET UG eligibility, medical colleges, residency, specialization, and salary benchmarks.",
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'Doctor (MBBS): Complete Career Roadmap for Indian Students',
    bodyContent: `<section style="margin-bottom:28px">
        <h2>Doctor (MBBS) — Career Overview &amp; Industry Landscape</h2>
        <p>Medicine is India's most sought-after and socially prestigious professional career, with over 2.4 million NEET-UG registrations in 2024 competing for over 1,15,000 MBBS seats nationwide across government and private medical colleges (per NMC / PIB 2024–25 data; 1,08,940 seats in 2023–24). The National Medical Commission (NMC) governs undergraduate (MBBS) and postgraduate (MD/MS) medical education in India.</p>
        <p>The MBBS degree spans 5.5 years (4.5 years of academic training + 1 year compulsory rotating internship). After MBBS, doctors must register with the National Medical Register (NMR) operated by the NMC. Postgraduate medical education (MD/MS specializations) requires clearing the National Exit Test (NExT), which will replace both the MBBS licensure exam and the postgraduate entrance exam from 2025 onward.</p>
        <p>Clinical career pathways in India span government service (Central Health Services, state civil surgeon posts), private hospital practice (Apollo, Fortis, Manipal Hospitals), and academic medicine (faculty at medical colleges). Super-specialization (DM/MCh) adds another 2–3 years after MD/MS. Indian-trained doctors also qualify for USMLE (US), PLAB (UK), or AMC (Australia) for international practice.</p>
        <p><strong>Job Market Outlook:</strong> Strongly positive, particularly in Tier 2/3 cities and rural India where doctor-to-population ratios remain below WHO benchmarks. India targets 1 doctor per 1,000 population by 2030 (NHP 2017). Super-specialists in oncology, neurosurgery, cardiology, and reproductive medicine command the highest private practice incomes.</p>
        <p><strong>Key Recruiters &amp; Employers:</strong> AIIMS New Delhi, Apollo Hospitals, Fortis Healthcare, Manipal Hospitals, Medanta, Narayana Health, Max Healthcare, Government Civil Hospitals, ESI Hospitals, CGHS.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Step-by-Step Educational Pathway: Class 10 to Professional Entry</h2>
        <ol>
          <li><strong>Class 10 (1 year):</strong> Eligible Streams: Science (Biology preferred). Build strong foundations in Biology and Chemistry. NEET-UG syllabus is heavily derived from NCERT Biology (Class 11–12). Math is NOT required for NEET but helps with Physics numericals.</li>
          <li><strong>Class 11–12 (NEET Preparation) (2 years):</strong> Eligible Streams: PCB (Physics, Chemistry, Biology). PCB (Physics, Chemistry, Biology) with or without Mathematics is the mandatory stream for NEET-UG eligibility. NCERT is the bible — all 97 NEET chapters map directly to NCERT content. Coaching at Kota, Delhi, or online platforms (Allen, Aakash, Unacademy) is common. Target ≥50% in PCB for general category NEET eligibility (40% for OBC/SC/ST).</li>
          <li><strong>MBBS (Undergraduate Medical Degree) (5.5 years):</strong> Eligible Streams: MBBS. 4.5 years of academic training across Pre-clinical (Anatomy, Physiology, Biochemistry), Para-clinical (Pathology, Pharmacology, Microbiology, Forensic Medicine), and Clinical (Medicine, Surgery, Obstetrics, Paediatrics, ENT, Ophthalmology) phases. Followed by 1 year of compulsory rotating internship across departments. Admission exclusively through NEET-UG merit.</li>
          <li><strong>NExT Exam + NMR Registration (1 year):</strong> Eligible Streams: NExT (National Exit Test — from 2025). The NExT exam (replacing MBBS Part 1 and Part 2 final exams) will serve dual purpose: (1) MBBS licensure to practice as a registered doctor in India, and (2) postgraduate admissions screening (replacing NEET-PG). All MBBS students from the 2019 batch onward are under the NExT framework (NMC notification 2023).</li>
          <li><strong>MD / MS Postgraduate Specialization (Optional) (3 years):</strong> Eligible Streams: MD (Medicine specializations), MS (Surgery specializations), Diploma programs (2 years). Admission through NExT scores (or NEET-PG until transition). MD specializations include General Medicine, Paediatrics, Radiology, Anaesthesia, Psychiatry, Dermatology. MS in General Surgery, Orthopaedics, Ophthalmology, ENT, Obstetrics &amp; Gynaecology. Degree from an NMC-approved institution.</li>
          <li><strong>Super-Specialization DM / MCh (Optional) (2–3 years):</strong> Eligible Streams: DM (Doctor of Medicine super-specialties), MCh (Master of Chirurgiae — surgical super-specialties). DM in Cardiology, Neurology, Nephrology, Endocrinology, Oncology. MCh in Cardiac Surgery, Neurosurgery, Plastic Surgery, Paediatric Surgery. Admission via NEET-SS (National Eligibility cum Entrance Test for Super Speciality).</li>
        </ol>
      </section>

      <section style="margin-bottom:28px">
        <h2>Key National &amp; State Entrance Examinations</h2>
        <ul>
          <li><strong><a href="/exams/neet-ug">NEET UG</a>:</strong> THE only exam for MBBS admission in India. Mandatory for all government and private medical colleges.</li>
          <li><strong><a href="/exams/jee-advanced">JEE Advanced (reference)</a>:</strong> Not relevant for MBBS; only relevant for B.S. Research programs at IITs (some dual-degree students pursue medical research thereafter).</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Top Degree Programs &amp; Premier Indian Institutions</h2>
        <ul>
          <li><strong>MBBS (5.5 years):</strong> Leading institutions include AIIMS New Delhi, JIPMER Puducherry, CMC Vellore, AIIMS Bhopal, MAMC Delhi, Grant Medical College Mumbai, AFMC Pune.</li>
          <li><strong>MD / MS Postgraduate (3 years):</strong> Leading institutions include AIIMS New Delhi, PGI Chandigarh, JIPMER, CMC Vellore, KEM Hospital Mumbai, NIMHANS Bengaluru.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Career Progression &amp; Professional Roles</h2>
        <ul>
          <li><strong>MBBS Graduate / Intern (0 (during 1-year internship) — ₹17,000–25,000/month stipend):</strong> Rotating clinical internship across all departments. Not an independent practice license holder yet. Must complete internship before NMR registration.</li>
          <li><strong>Medical Officer (Govt / Private) (0–2 years post-MBBS — ₹50,000–1.2 L/month):</strong> Registered MBBS doctor in government hospital (CHS, state health department) or private clinic/hospital. Government doctors receive 7th Pay Commission pay scales: ₹56,100–75,000 basic with allowances totalling ₹1–1.5 L/month.</li>
          <li><strong>Resident Doctor (MD/MS) (1–4 years post-MBBS — ₹60,000–1.2 L/month stipend):</strong> MD/MS resident at a government medical college/hospital. Intensive clinical training under supervision. Central government pay revised post-7th Pay Commission; private residencies pay less.</li>
          <li><strong>Specialist Consultant (8–12 years post-MBBS — ₹2–8 L/month):</strong> Post-MD/MS consultant in private hospitals (Apollo, Fortis, Manipal). Compensation via fixed salary, consulting fees, or revenue-share models. Cardiologists, oncologists, and neurosurgeons command the highest fees.</li>
          <li><strong>Super-Specialist (DM/MCh) (12+ years post-MBBS — Practice &amp; hospital-tier dependent):</strong> Highest-earning clinical specialist tier. DM Cardiologists, Neurologists, and Nephrology consultants at tier-1 private hospitals negotiate revenue-share or consulting compensation based on patient caseload and city tier.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Salary Benchmarks &amp; Compensation Realities (Indicative)</h2>
        <p>Official 7th Pay Commission schedules apply to public medical officers; private hospital pay has no uniform national statutory schedule:</p>
        <table style="width:100%;border-collapse:collapse;margin-top:12px">
          <thead>
            <tr style="background:#f1f5f9;border-bottom:1px solid #cbd5e1">
              <th style="padding:8px 12px;text-align:left">Experience / Hierarchy Level</th>
              <th style="padding:8px 12px;text-align:left">Salary Range (CTC)</th>
              <th style="padding:8px 12px;text-align:left">Official / Industry Source</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">Government MBBS Doctor (Medical Officer)</td><td style="padding:8px 12px;font-weight:600">₹56,100 basic (Level 10) + allowances</td><td style="padding:8px 12px;font-size:12px;color:#64748b">7th Pay Commission Pay Matrix Level 10 + NPA/NHM schedules</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">Private Hospital MBBS Doctor</td><td style="padding:8px 12px;font-weight:600">Varies widely by city &amp; hospital tier</td><td style="padding:8px 12px;font-size:12px;color:#64748b">Unstandardized private sector; junior/state remuneration varies significantly</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">MD/MS Specialist (Private)</td><td style="padding:8px 12px;font-weight:600">Indicative fixed + fee-for-service range</td><td style="padding:8px 12px;font-size:12px;color:#64748b">Highly variable by specialty, city tier, and hospital contract</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">Super-Specialist (DM/MCh)</td><td style="padding:8px 12px;font-weight:600">Practice- &amp; consultation-dependent</td><td style="padding:8px 12px;font-size:12px;color:#64748b">Depends heavily on clinical volume, hospital tier, and specialty</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">Government Specialist (CHS Grade)</td><td style="padding:8px 12px;font-weight:600">Level 11–12+ statutory pay</td><td style="padding:8px 12px;font-size:12px;color:#64748b">7th Pay Commission Pay Matrix Level 11–12 + NPA &amp; allowances</td></tr>
          </tbody>
        </table>
        <p style="font-size:12px;color:#64748b;margin-top:8px">* Salary figures indicate pre-tax annual CTC. In-hand take-home pay is typically 70–80% of CTC after provident fund, insurance, and tax deductions.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Essential Skills &amp; Recognized Professional Credentials</h2>
        <p><strong>Core Technical &amp; Practical Skills:</strong> Clinical diagnosis and differential diagnosis; Procedural skills (specialty-specific); Medical literature review and evidence-based medicine; Patient communication and counselling; Medical record documentation (ICD-10/11 coding); Emergency management (ACLS, BLS certification); Telemedicine platforms (Apollo 24|7, Practo, MFine); Medical research methodology and biostatistics (for academic medicine).</p>
        <p><strong>Valued Professional Certifications:</strong> BLS (Basic Life Support) — American Heart Association; ACLS (Advanced Cardiac Life Support); DNB (Diplomate of National Board) — alternative to MD/MS; MRCP (UK) or MRCS — for UK practice route via PLAB; USMLE Step 1, 2, 3 — for US clinical practice; AMC MCQ + Clinical — for Australian medical registration; Fellowship programs (FIAMS, FRCP, FICS) — advanced clinical credentials.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Stage-by-Stage Preparation &amp; Execution Roadmap</h2>
        <ol>
          <li><strong>Class 11–12 (NEET Prep) (2 years):</strong> Complete NCERT Biology Class 11 and 12 — the primary NEET source Solve 3,000+ NEET Biology MCQs (NTA Abhyas app + coaching material) Master Physics numericals and Chemistry organic/inorganic reaction mechanisms Appear in NEET Mock Tests monthly from ALLEN, Aakash, or NTA Abhyas Target NEET score above 600+ for government college seats; 650+ for AIIMS-tier</li>
          <li><strong>MBBS (Years 1–3: Pre-clinical + Para-clinical) (3 years):</strong> Master Anatomy, Physiology, Biochemistry with Gray's Anatomy and Harper's Biochemistry Build clinical reasoning from second year with Harrison's Principles of Internal Medicine Participate in anatomy dissection and para-clinical practical sessions without shortcuts Begin NEET-PG / NExT preparation awareness from Year 2 (review as you go) Develop research interest: hospital audit studies, case reports with faculty supervision</li>
          <li><strong>MBBS (Years 4–5 + Internship) (2.5 years):</strong> Rotate through Medicine, Surgery, Obstetrics, Paediatrics, Orthopaedics, ENT, Ophthalmology Begin structured NExT preparation: revision, clinical case-based reasoning Complete mandatory 1-year internship diligently — practical clinical exposure is irreplaceable Decide MD vs MS vs alternative track (DNB, fellowship abroad) Apply for postgraduate seats via NExT merit; backup with DNB (hospital-based training)</li>
          <li><strong>MD / MS Residency and Beyond (3+ years):</strong> Choose specialty based on aptitude, lifestyle, and earning potential Attend specialty conferences (Cardiology: CSI; Surgery: ASI; Neurology: IAN) Publish case reports and research papers in indexed journals Consider fellowship abroad (US, UK, Australia) for super-specialization and exposure Register with NMC National Medical Register; maintain CME credits annually</li>
        </ol>
      </section>

      <section style="margin-bottom:28px">
        <h2>Frequently Asked Questions</h2>
        <div style="margin-bottom:16px"><h3>What NEET score is needed for a government MBBS seat?</h3><p>Qualifying and admission cutoff scores shift sharply each year depending on exam difficulty and seat expansion (as seen between the 2024 and 2025 cycles). Rather than targeting a fixed mark in isolation, check official closing All India Ranks published by MCC for 15% All India Quota seats and by your state DME for 85% state quota seats.</p></div>
        <div style="margin-bottom:16px"><h3>What is the NExT exam and how does it affect MBBS students?</h3><p>NExT (National Exit Test) is a unified licensure and postgraduate admissions exam introduced by the NMC under the National Medical Commission Act 2019. It is designed to replace final-year MBBS university exams and NEET-PG for licensure and PG screening, subject to formal NMC implementation timelines and gazette schedules.</p></div>
        <div style="margin-bottom:16px"><h3>What is the difference between MBBS and BAMS/BHMS/BDS?</h3><p>MBBS (Bachelor of Medicine, Bachelor of Surgery) is an allopathic medical degree regulated by the NMC. BAMS (Ayurvedic), BHMS (Homeopathic), and BUMS (Unani) are AYUSH degrees regulated by respective AYUSH councils. BDS (Bachelor of Dental Surgery) is for dentistry (Dental Council of India). All are admitted via NEET-UG, but scope of practice differs significantly. MBBS allows the full range of allopathic practice; AYUSH practitioners have legally restricted treatment scope in allopathic medicine.</p></div>
        <div style="margin-bottom:16px"><h3>How much do doctors earn in India — private vs government?</h3><p>In government service, Medical Officers start under 7th Pay Commission Pay Matrix Level 10 (₹56,100 basic pay plus Non-Practising Allowance, DA, and HRA), progressing to Level 11–12+ for specialists. In the private sector, pay has no uniform national statutory schedule: junior MBBS doctors in smaller private hospitals or clinics may earn modest monthly retainers (state medical surveys frequently report entry monthly pay well below corporate specialist brackets), while established MD/MS consultants and DM/MCh super-specialists depend heavily on specialty, city tier, and patient caseload.</p></div>
        <div style="margin-bottom:16px"><h3>Can I do MBBS abroad (Russia, China, Bangladesh) and practice in India?</h3><p>Yes, but foreign medical graduates must meet NMC Foreign Medical Graduate Licentiate Regulations (54 months coursework + 12 months internship + local license eligibility) and clear the screening test conducted by NBEMS (FMGE, where recent 2023–2024 session pass rates ranged roughly between 10% and 29% across June and December cycles), or NExT upon implementation.</p></div>
      </section>`,
    schema: [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": `${BASE_URL}/` },
          { "@type": "ListItem", "position": 2, "name": "Career Roadmaps", "item": `${BASE_URL}/career-roadmaps` },
          { "@type": "ListItem", "position": 3, "name": "Doctor (MBBS)", "item": `${BASE_URL}/careers/doctor` }
        ]
      },
      {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": "Doctor (MBBS): Complete Career Roadmap for Indian Students",
        "description": "MBBS doctor career roadmap for Indian students: NEET UG eligibility, medical colleges, residency, specialization, and salary benchmarks.",
        "url": `${BASE_URL}/careers/doctor`,
        "datePublished": "2026-11-24",
        "dateModified": "2026-11-25",
        "author": { "@type": "Organization", "name": "CareerPilot Editorial Team", "url": BASE_URL },
        "publisher": { "@type": "Organization", "name": "CareerPilot", "url": BASE_URL, "logo": { "@type": "ImageObject", "url": `${BASE_URL}/logo512.png` } }
      },
      {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
            {
                  "@type": "Question",
                  "name": "What NEET score is needed for a government MBBS seat?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Qualifying and admission cutoff scores shift sharply each year depending on exam difficulty and seat expansion (as seen between the 2024 and 2025 cycles). Rather than targeting a fixed mark in isolation, check official closing All India Ranks published by MCC for 15% All India Quota seats and by your state DME for 85% state quota seats."
                  }
            },
            {
                  "@type": "Question",
                  "name": "What is the NExT exam and how does it affect MBBS students?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "NExT (National Exit Test) is a unified licensure and postgraduate admissions exam introduced by the NMC under the National Medical Commission Act 2019. It is designed to replace final-year MBBS university exams and NEET-PG for licensure and PG screening, subject to formal NMC implementation timelines and gazette schedules."
                  }
            },
            {
                  "@type": "Question",
                  "name": "What is the difference between MBBS and BAMS/BHMS/BDS?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "MBBS (Bachelor of Medicine, Bachelor of Surgery) is an allopathic medical degree regulated by the NMC. BAMS (Ayurvedic), BHMS (Homeopathic), and BUMS (Unani) are AYUSH degrees regulated by respective AYUSH councils. BDS (Bachelor of Dental Surgery) is for dentistry (Dental Council of India). All are admitted via NEET-UG, but scope of practice differs significantly. MBBS allows the full range of allopathic practice; AYUSH practitioners have legally restricted treatment scope in allopathic medicine."
                  }
            },
            {
                  "@type": "Question",
                  "name": "How much do doctors earn in India — private vs government?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "In government service, Medical Officers start under 7th Pay Commission Pay Matrix Level 10 (₹56,100 basic pay plus Non-Practising Allowance, DA, and HRA), progressing to Level 11–12+ for specialists. In the private sector, pay has no uniform national statutory schedule: junior MBBS doctors in smaller private hospitals or clinics may earn modest monthly retainers (state medical surveys frequently report entry monthly pay well below corporate specialist brackets), while established MD/MS consultants and DM/MCh super-specialists depend heavily on specialty, city tier, and patient caseload."
                  }
            },
            {
                  "@type": "Question",
                  "name": "Can I do MBBS abroad (Russia, China, Bangladesh) and practice in India?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Yes, but foreign medical graduates must meet NMC Foreign Medical Graduate Licentiate Regulations (54 months coursework + 12 months internship + local license eligibility) and clear the screening test conducted by NBEMS (FMGE, where recent 2023–2024 session pass rates ranged roughly between 10% and 29% across June and December cycles), or NExT upon implementation."
                  }
            }
      ]
}
    ]
  },
  {
    path: '/careers/civil-services',
    title: 'Civil Services (IAS/IPS) Roadmap in India | CareerPilot',
    description: "UPSC Civil Services roadmap for Indian students: eligibility, 3-stage exam structure, IAS/IPS pathways, and 7th Pay Commission salary.",
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'Civil Services (IAS/IPS/IFS): Complete Career Roadmap for Indian Students',
    bodyContent: `<section style="margin-bottom:28px">
        <h2>Civil Services (IAS/IPS/IFS) — Career Overview &amp; Industry Landscape</h2>
        <p>The Indian Administrative Service (IAS), Indian Police Service (IPS), and Indian Foreign Service (IFS) — collectively the All India Services — are the pinnacle of government employment in India. These and 21 other Central Services (IRS, IDAS, IRTS, IRPS, etc.) are filled annually through the Civil Services Examination (CSE) conducted by the Union Public Service Commission (UPSC).</p>
        <p>UPSC CSE is widely regarded as India's most demanding competitive examination. Over 10 lakh candidates apply across typical annual CSE cycles (though roughly half appear on Prelims day). In the CSE 2023 cycle (final main list released by UPSC on 16 April 2024), 14,624 candidates qualified Prelims and 1,016 candidates were recommended for appointment against 1,143 vacancies (excluding the later reserve list); for CSE 2024, UPSC notified approximately 1,056 vacancies. Overall selection remains well under 0.2% of Prelims appearances.</p>
        <p>The civil services career offers unparalleled job security, constitutional authority, and social responsibility. IAS officers serve as District Collectors, Divisional Commissioners, Principal Secretaries to State Governments, and Joint Secretaries to the Government of India. IPS officers lead the police administration from SHO to Director General of Police. IFS officers serve as ambassadors, high commissioners, and in MEA headquarters.</p>
        <p><strong>Job Market Outlook:</strong> Stable. UPSC vacancies fluctuate 900–1,100 annually based on government cadre requirements. The career offers lifelong job security under Article 311 of the Constitution, 7th Pay Commission pay scales, government accommodation (Type VI–VII bungalows for senior officers), and a Defined Benefit Pension under NPS or old pension scheme (OPS) depending on year of joining.</p>
        <p><strong>Key Recruiters &amp; Employers:</strong> Government of India (Ministry of Home Affairs), Ministry of External Affairs, Ministry of Finance, State Governments (cadre allocation), UPSC Commission offices.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Step-by-Step Educational Pathway: Class 10 to Professional Entry</h2>
        <ol>
          <li><strong>Class 10–12 (2–3 years):</strong> Eligible Streams: Any stream — no mandatory subject requirement. Unlike engineering or medicine, the Civil Services Examination has NO mandatory stream requirement in Class 10–12. Arts, Science, or Commerce all qualify. However, strong foundations in History, Polity, Geography, and Economics (NCERT Class 6–12) form the backbone of the GS (General Studies) papers in UPSC Prelims and Mains.</li>
          <li><strong>Undergraduate Degree (Mandatory) (3–4 years):</strong> Eligible Streams: Any discipline from a recognized university. A Bachelor's degree in ANY discipline from a UGC-recognized university is the only educational eligibility criterion for UPSC CSE. Candidates can appear for UPSC even while in their final year of graduation (provisional). Popular graduation choices for aspirants: History, Political Science, Public Administration, Geography (Arts); or Engineering (B.Tech), Law (LLB) for technical service specialists.</li>
          <li><strong>Optional Subject Selection (Parallel with graduation):</strong> Eligible Streams: One optional subject from UPSC-listed 48 subjects. The UPSC Mains has two optional papers (Paper 6 and Paper 7) worth 500 marks total. Popular optionals: History (safe, broad content), Geography (high scoring), Political Science &amp; International Relations (IR-rich current affairs overlap), Sociology, Public Administration, PSIR. Engineering candidates often choose their graduation subject. The optional selection is a high-stakes decision; toppers recommend choosing based on interest and reliable study material availability.</li>
          <li><strong>LBSNAA Training (Post-Selection) (1 year):</strong> Eligible Streams: Foundation Course + IAS/IPS/IFS specialized training. All UPSC-recommended officers undergo a Foundation Course at Lal Bahadur Shastri National Academy of Administration (LBSNAA), Mussoorie. IPS officers additionally train at Sardar Vallabhbhai Patel National Police Academy (SVPNPA), Hyderabad. IFS officers train at the Foreign Service Institute (FSI), New Delhi.</li>
        </ol>
      </section>

      <section style="margin-bottom:28px">
        <h2>Key National &amp; State Entrance Examinations</h2>
        <ul>
          <li><strong><a href="/exams/upsc-cse">UPSC CSE</a>:</strong> THE exam — 3 stages (Prelims → Mains → Personality Test). No alternative path to IAS/IPS/IFS.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Top Degree Programs &amp; Premier Indian Institutions</h2>
        <ul>
          <li><strong>Any Bachelor's Degree (minimum eligibility) (3–4 years):</strong> Leading institutions include Any UGC-recognized college or university qualifies. Aspirants from DU, JNU, Aligarh, IITB, IIM, and state universities have all topped UPSC CSE..</li>
          <li><strong>Optional: M.A. / M.Sc / LLB for stronger optional subject preparation (2–3 years):</strong> Leading institutions include Jawaharlal Nehru University (JNU) — History, Political Science, IR, University of Delhi — Public Administration, Sociology, Hyderabad University — Telugu/regional optional.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Career Progression &amp; Professional Roles</h2>
        <ul>
          <li><strong>IAS Probationer / Sub-Divisional Magistrate (SDM) (0–2 years — ₹56,100–65,000 basic/month):</strong> Entry-level after LBSNAA training. Posted as SDM or Assistant Secretary. Handles revenue, land records, and sub-district administration.</li>
          <li><strong>District Collector / District Magistrate (8–15 years — ₹78,800–1,18,500 basic/month):</strong> Full executive authority over a district. Oversees law and order, disaster management, development schemes, and revenue administration. The most powerful field-level administrative post in India.</li>
          <li><strong>Principal Secretary / Additional Chief Secretary (20–28 years — ₹1,44,200–1,82,200 basic/month):</strong> State government secretariat role. Advises Chief Minister and Cabinet on policy. Oversees major state departments (Finance, Home, Health, Agriculture).</li>
          <li><strong>Joint Secretary / Additional Secretary (GoI) (25–30 years — ₹1,44,200–2,05,400 basic/month):</strong> Central government policy-making at Ministry level. Represents India in international negotiations, multilateral forums, and G20/BRICS working groups.</li>
          <li><strong>Chief Secretary / Cabinet Secretary (30–37 years — ₹2,25,000–2,50,000/month (Apex Scale)):</strong> Highest administrative post at state (Chief Secretary) or central (Cabinet Secretary) level. Apex Scale of ₹2,50,000/month is the highest non-constitutional pay grade in India.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Salary Benchmarks &amp; Compensation Realities (7th CPC Pay Matrix)</h2>
        <p>Official 7th Central Pay Commission statutory basic pay levels (plus applicable semi-annually revised DA, HRA, and allowances):</p>
        <table style="width:100%;border-collapse:collapse;margin-top:12px">
          <thead>
            <tr style="background:#f1f5f9;border-bottom:1px solid #cbd5e1">
              <th style="padding:8px 12px;text-align:left">Experience / Hierarchy Level</th>
              <th style="padding:8px 12px;text-align:left">Salary Range (CTC)</th>
              <th style="padding:8px 12px;text-align:left">Official / Industry Source</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">IAS / IPS Probationer (Junior Time Scale)</td><td style="padding:8px 12px;font-weight:600">₹56,100 basic + DA + HRA + TA = ~₹1–1.2 L/month</td><td style="padding:8px 12px;font-size:12px;color:#64748b">7th Pay Commission Pay Matrix Level 10</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">District Collector Level (Selection Grade)</td><td style="padding:8px 12px;font-weight:600">₹78,800 basic = ~₹1.5–1.8 L/month all-inclusive</td><td style="padding:8px 12px;font-size:12px;color:#64748b">7th Pay Commission Pay Matrix Level 12</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">Principal Secretary (Super Time Scale)</td><td style="padding:8px 12px;font-weight:600">₹1,44,200 basic = ~₹2.5–3 L/month all-inclusive</td><td style="padding:8px 12px;font-size:12px;color:#64748b">7th Pay Commission Pay Matrix Level 14</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">Secretary to GoI (HAG+)</td><td style="padding:8px 12px;font-weight:600">₹1,82,200–2,05,400 basic = ~₹3.5–4 L/month</td><td style="padding:8px 12px;font-size:12px;color:#64748b">7th Pay Commission Pay Matrix Level 15–16</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">Cabinet Secretary (Apex Scale)</td><td style="padding:8px 12px;font-weight:600">₹2,50,000/month fixed</td><td style="padding:8px 12px;font-size:12px;color:#64748b">7th Pay Commission Apex Scale</td></tr>
          </tbody>
        </table>
        <p style="font-size:12px;color:#64748b;margin-top:8px">* Salary figures indicate pre-tax annual CTC. In-hand take-home pay is typically 70–80% of CTC after provident fund, insurance, and tax deductions.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Essential Skills &amp; Recognized Professional Credentials</h2>
        <p><strong>Core Technical &amp; Practical Skills:</strong> Deep knowledge of Indian Polity, Constitution, and governance; Current affairs (national and international) — daily newspaper reading is mandatory; General Studies: History, Geography, Economy, Science &amp; Technology, Environment; Essay writing and analytical reasoning; Answer writing in UPSC format (structured, balanced, source-cited); Optional subject mastery (500 marks directly determine merit); Ethical decision-making (GS Paper 4 — Ethics, Integrity, Aptitude); Communication and interview skills (Personality Test = 275 marks).</p>
        <p><strong>Valued Professional Certifications:</strong> No formal certifications required; UPSC CSE itself is the qualification; Recommended preparation resources: Vision IAS, Vajiram &amp; Ravi, ForumIAS, Insights on India, Drishti IAS; NCERTs Class 6–12 (History, Polity, Geography, Science, Economics — mandatory foundation); Standard books: Laxmikant (Polity), NCERT + Majid Husain (Geography), Spectrum (Modern History), Ramesh Singh (Economy).</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Stage-by-Stage Preparation &amp; Execution Roadmap</h2>
        <ol>
          <li><strong>Foundation Stage (1–1.5 years before first attempt) (12–18 months):</strong> Complete all NCERT Class 6–12 books (History, Polity, Geography, Science, Economy) Read standard reference books: Laxmikant, Spectrum, Ramesh Singh, Shankar IAS Environment Subscribe to The Hindu or Indian Express — read daily, make current affairs notes Begin optional subject: pick one from UPSC list based on graduation subject or interest Join a reputed test series for Prelims (Vision IAS, ForumIAS, InsightsIAS) for MCQ practice</li>
          <li><strong>Prelims Preparation (3–4 months intensive) (3–4 months):</strong> Solve previous 10 years' UPSC Prelims papers (GS Paper 1 and CSAT Paper 2) Target 60+ correct in CSAT (Paper 2 is qualifying — 33% minimum) Revise static GS content 3–4 times; use mnemonics for polity/constitution Current affairs: compile monthly capsules from Vision IAS or Insights IAS Appear in full-length Prelims mock tests weekly in June–July (exam typically June)</li>
          <li><strong>Mains Preparation (Oct–Dec, post-Prelims) (3–4 months):</strong> Write 10+ full-length answers daily for GS Papers 1–4 (250 and 150-word formats) Complete optional subject syllabus thoroughly with standard books Practice essay writing: 1,000–1,200 word essays on social, ethical, and national issues Compile an Integrated Answer Writing Practice notebook Join a Mains test series (Vajiram, Vision IAS, or ForumIAS) for evaluation and feedback</li>
          <li><strong>Personality Test (Interview) Preparation (1–2 months):</strong> Prepare your DAF (Detailed Application Form): every entry may be questioned Mock interviews with coaching institutes (Vajiram, ALS, Chanakya IAS Academy) Stay updated on current affairs in your home state and graduation discipline Develop balanced, reasoned views on controversial national/international issues Practice Hindi/English communication — the interview is in your preferred medium</li>
        </ol>
      </section>

      <section style="margin-bottom:28px">
        <h2>Frequently Asked Questions</h2>
        <div style="margin-bottom:16px"><h3>What is the age limit and number of attempts for UPSC CSE?</h3><p>The minimum age is 21 years; maximum age is 32 years for General category, 35 years for OBC (non-creamy layer), and 37 years for SC/ST candidates. PwD candidates get additional age relaxation. General category candidates are allowed 6 attempts; OBC candidates get 9 attempts; SC/ST have unlimited attempts until the age limit. Appearing in the Prelims exam counts as one attempt even if you are absent.</p></div>
        <div style="margin-bottom:16px"><h3>What is the UPSC CSE 3-stage structure?</h3><p>UPSC CSE has 3 stages: (1) Prelims (Objective): 2 papers — GS Paper 1 (100 MCQs, 200 marks) + CSAT Paper 2 (80 MCQs, 200 marks — qualifying only, need 33%). Prelims qualify ~14,000 candidates. (2) Mains (Descriptive): 9 papers including Essay, GS 1–4, 2 Optional papers, and 2 language papers (qualifying). Mains qualify ~2,800 candidates. (3) Personality Test (Interview): 275 marks. Final merit = Mains marks + Interview marks (total out of 2,025).</p></div>
        <div style="margin-bottom:16px"><h3>Which optional subject is best for UPSC CSE?</h3><p>There is no universally &quot;best&quot; optional — the right choice depends on your graduation background, interest, and scoring reliability. High-scoring optionals in recent years include Geography (clear maps, objective content), Anthropology (small but comprehensive syllabus), Law (for legal graduates), PSIR (Political Science &amp; International Relations — overlap with GS Paper 2 &amp; Essay). History and Sociology are popular but require extensive content mastery. UPSC does not publish subject-wise score statistics, so rely on toppers' answer copy analysis and coaching institute data.</p></div>
        <div style="margin-bottom:16px"><h3>Is coaching mandatory for UPSC CSE?</h3><p>No. Many toppers have cleared UPSC CSE through self-study using NCERT books, standard references, and online resources (Insights on India, Vision IAS free material, UPSC Topper answer scripts). However, coaching institutes offer structured schedules, test series with evaluations, and peer motivation — which are valuable for first-timers. Test series (₹5,000–15,000) are widely considered worth the investment even for self-study candidates. Online platforms have made quality coaching accessible outside Delhi.</p></div>
        <div style="margin-bottom:16px"><h3>What is the UPSC CSE salary and perks beyond pay?</h3><p>Starting pay (Junior Time Scale, Level 10 under the 7th CPC): ₹56,100 basic pay plus applicable Dearness Allowance (DA, revised semi-annually), HRA (city category dependent), and Travel Allowance. Beyond pay, officers receive government accommodation as available, official transport, security personnel where applicable, and statutory retirement benefits under NPS or Unified Pension norms. Actual gross monthly take-home adjusts whenever DA revises.</p></div>
      </section>`,
    schema: [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": `${BASE_URL}/` },
          { "@type": "ListItem", "position": 2, "name": "Career Roadmaps", "item": `${BASE_URL}/career-roadmaps` },
          { "@type": "ListItem", "position": 3, "name": "Civil Services (IAS/IPS/IFS)", "item": `${BASE_URL}/careers/civil-services` }
        ]
      },
      {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": "Civil Services (IAS/IPS/IFS): Complete Career Roadmap for Indian Students",
        "description": "UPSC Civil Services roadmap for Indian students: eligibility, 3-stage exam structure, IAS/IPS pathways, and 7th Pay Commission salary.",
        "url": `${BASE_URL}/careers/civil-services`,
        "datePublished": "2026-11-24",
        "dateModified": "2026-11-25",
        "author": { "@type": "Organization", "name": "CareerPilot Editorial Team", "url": BASE_URL },
        "publisher": { "@type": "Organization", "name": "CareerPilot", "url": BASE_URL, "logo": { "@type": "ImageObject", "url": `${BASE_URL}/logo512.png` } }
      },
      {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
            {
                  "@type": "Question",
                  "name": "What is the age limit and number of attempts for UPSC CSE?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "The minimum age is 21 years; maximum age is 32 years for General category, 35 years for OBC (non-creamy layer), and 37 years for SC/ST candidates. PwD candidates get additional age relaxation. General category candidates are allowed 6 attempts; OBC candidates get 9 attempts; SC/ST have unlimited attempts until the age limit. Appearing in the Prelims exam counts as one attempt even if you are absent."
                  }
            },
            {
                  "@type": "Question",
                  "name": "What is the UPSC CSE 3-stage structure?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "UPSC CSE has 3 stages: (1) Prelims (Objective): 2 papers — GS Paper 1 (100 MCQs, 200 marks) + CSAT Paper 2 (80 MCQs, 200 marks — qualifying only, need 33%). Prelims qualify ~14,000 candidates. (2) Mains (Descriptive): 9 papers including Essay, GS 1–4, 2 Optional papers, and 2 language papers (qualifying). Mains qualify ~2,800 candidates. (3) Personality Test (Interview): 275 marks. Final merit = Mains marks + Interview marks (total out of 2,025)."
                  }
            },
            {
                  "@type": "Question",
                  "name": "Which optional subject is best for UPSC CSE?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "There is no universally \"best\" optional — the right choice depends on your graduation background, interest, and scoring reliability. High-scoring optionals in recent years include Geography (clear maps, objective content), Anthropology (small but comprehensive syllabus), Law (for legal graduates), PSIR (Political Science & International Relations — overlap with GS Paper 2 & Essay). History and Sociology are popular but require extensive content mastery. UPSC does not publish subject-wise score statistics, so rely on toppers' answer copy analysis and coaching institute data."
                  }
            },
            {
                  "@type": "Question",
                  "name": "Is coaching mandatory for UPSC CSE?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "No. Many toppers have cleared UPSC CSE through self-study using NCERT books, standard references, and online resources (Insights on India, Vision IAS free material, UPSC Topper answer scripts). However, coaching institutes offer structured schedules, test series with evaluations, and peer motivation — which are valuable for first-timers. Test series (₹5,000–15,000) are widely considered worth the investment even for self-study candidates. Online platforms have made quality coaching accessible outside Delhi."
                  }
            },
            {
                  "@type": "Question",
                  "name": "What is the UPSC CSE salary and perks beyond pay?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Starting pay (Junior Time Scale, Level 10 under the 7th CPC): ₹56,100 basic pay plus applicable Dearness Allowance (DA, revised semi-annually), HRA (city category dependent), and Travel Allowance. Beyond pay, officers receive government accommodation as available, official transport, security personnel where applicable, and statutory retirement benefits under NPS or Unified Pension norms. Actual gross monthly take-home adjusts whenever DA revises."
                  }
            }
      ]
}
    ]
  },
  {
    path: '/careers/chartered-accountant',
    title: 'Chartered Accountant (CA): ICAI Path & Scope | CareerPilot',
    description: "Chartered Accountant (CA) career roadmap in India: ICAI Foundation, Intermediate & Final stages, 2-year articleship rules, Big 4 & corporate finance roles.",
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'Chartered Accountant (CA): Complete Career Roadmap for Indian Students',
    bodyContent: `<section style="margin-bottom:28px">
        <h2>Chartered Accountant (CA) — Career Overview &amp; Industry Landscape</h2>
        <p>Chartered Accountancy (CA) is India's most prestigious finance credential, regulated exclusively by the Institute of Chartered Accountants of India (ICAI). With over 4.23 lakh members (~1.55 lakh in full-time practice per ICAI's 76th Annual Report 2024–25) alongside ~9–10 lakh enrolled students, the profession underpins corporate taxation, statutory audits, financial reporting, and advisory services across all sectors of the Indian economy.</p>
        <p>Under the ICAI New Scheme of Education and Training (effective July 2023), the CA qualification follows a 3-stage examination pathway (Foundation → Intermediate → Final) combined with a mandatory 2-year articleship (practical training; reduced from 3 years under the legacy scheme). Unlike engineering or medicine, CA does not require a specific Class 12 stream — Science, Commerce, and Humanities students can all pursue it.</p>
        <p>CAs are legally mandated as statutory auditors for companies under the Companies Act 2013, making the credential structurally indispensable to India's corporate sector. Career paths span Big 4 audit firms (Deloitte, EY, KPMG, PwC India), finance functions in top corporates (CFO track), government (IRS, C&amp;AG), and independent practice.</p>
        <p><strong>Job Market Outlook:</strong> Stable and growing. India's expanding corporate tax base, mandatory statutory audit regime, GST compliance complexity, and cross-border transaction advisory have sustained consistent demand for CAs. IndAS (Indian Accounting Standards) adoption and SEBI-mandated disclosures have expanded scope. ICAI membership globally is recognised for quality; Indian CAs are sought by GCC finance teams (EY, Deloitte, KPMG GCC India centres) and Middle East/UK finance roles.</p>
        <p><strong>Key Recruiters &amp; Employers:</strong> Deloitte India, PricewaterhouseCoopers (PwC), Ernst &amp; Young (EY), KPMG India, BDO India, Grant Thornton India, Reliance Industries, Tata Group, Infosys (Finance), HDFC Bank, ICICI Bank, Kotak Mahindra, JSW Steel, Mahindra Group.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Step-by-Step Educational Pathway: Class 10 to Professional Entry</h2>
        <ol>
          <li><strong>Class 12 (Entry Gateway) (1 year):</strong> Eligible Streams: Commerce (preferred) or Science or Arts — all eligible. Commerce with Accountancy and Mathematics at Class 12 provides direct content alignment with CA Foundation. However, any stream qualifies. After Class 12, register for CA Foundation with ICAI. Alternatively, B.Com graduates can directly join CA Intermediate (Intermediate Direct Entry) skipping Foundation.</li>
          <li><strong>CA Foundation (Entry-level exam) (4 months minimum study period):</strong> Eligible Streams: All Class 12 passed students (all streams). 4 papers: (1) Principles &amp; Practice of Accounting, (2) Business Laws, (3) Quantitative Aptitude, (4) Business Economics. 400 marks total. Pass: ≥40% in each paper + ≥50% aggregate. Exam held twice a year (May and November). Approx pass rate: 25–35% (ICAI data).</li>
          <li><strong>CA Intermediate (Second level) (8–9 months (2 groups)):</strong> Eligible Streams: CA Foundation passed + 8 months study period. 8 papers in 2 groups. Group 1: Accounting, Corporate &amp; Other Laws, Cost &amp; Management Accounting, Taxation. Group 2: Advanced Accounting, Auditing &amp; Code of Ethics, Financial Management &amp; Economics for Finance, Information Systems. After clearing Group 1 OR both groups, candidates can register for Articleship. Approx group pass rates: 12–20% (ICAI).</li>
          <li><strong>2-Year Articleship (Practical Training) (2 years):</strong> Eligible Streams: Mandatory after passing both CA Intermediate groups &amp; ICITSS. Practical training of 24 months under a practising Chartered Accountant under ICAI's New Scheme (with an optional 9–12 months of Industrial Training). Covers audit, taxation, accounts, management consulting, and advisory work. After completing articleship, Self-Paced Modules, and a 6-month study gap, candidates appear for CA Final.</li>
          <li><strong>CA Final (Highest level) (6 months post-articleship):</strong> Eligible Streams: After completing 2-year articleship &amp; Self-Paced Modules. 6 core papers in 2 groups: Financial Reporting, Advanced Financial Management, Advanced Auditing, Direct Tax Laws, Indirect Tax Laws, and Integrated Business Solutions. Historical pass rates across groups typically fall around 11–18% per attempt.</li>
        </ol>
      </section>

      <section style="margin-bottom:28px">
        <h2>Key National &amp; State Entrance Examinations</h2>
        <ul>
          <li><strong><a href="/exams/cat">CAT (reference)</a>:</strong> CA + MBA (IIM) is a powerful dual qualification for CFO-track corporate roles. Some CA professionals pursue CAT for IIM executive programs.</li>
          <li><strong><a href="/exams/cuet-ug">CUET-UG (reference)</a>:</strong> B.Com from DU/central universities (before CA Intermediate Direct Entry) for stronger accounting fundamentals.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Top Degree Programs &amp; Premier Indian Institutions</h2>
        <ul>
          <li><strong>CA Foundation → Intermediate → Final (ICAI) (4–5 years total (exam + articleship)):</strong> Leading institutions include ICAI regulates all CA training. Articleship at Big 4 (Deloitte, EY, KPMG, PwC) or top mid-tier firms (Grant Thornton, BDO, RSM) is considered the strongest training..</li>
          <li><strong>B.Com (Optional — strengthens Foundation knowledge) (3 years):</strong> Leading institutions include Shri Ram College of Commerce (SRCC), Delhi, Hindu College, Delhi, Loyola College, Chennai, Symbiosis College of Arts &amp; Commerce, Pune.</li>
          <li><strong>CPA / ACCA (International alternative or dual qualification) (1–2 years (after CA)):</strong> Leading institutions include ACCA (UK) is the most common international complement to Indian CA for GCC or UK finance roles..</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Career Progression &amp; Professional Roles</h2>
        <ul>
          <li><strong>Article Assistant (during Articleship) (0–2 years — Indicative ₹4,000–20,000/month stipend):</strong> Mandatory 2-year practical training period under a practising CA (ICAI New Scheme). Big 4 metro offices generally pay higher stipends while smaller firms follow minimum statutory ICAI slabs. Learning exposure is the primary value.</li>
          <li><strong>CA Fresher (Qualified) (0 (newly qualified) — ₹7–15 LPA):</strong> Entry level after CA Final clearance. Big 4 Indian offices offer ₹7–12 LPA. Industry roles (Tata, Reliance, Infosys finance teams) offer ₹10–15 LPA for CA freshers.</li>
          <li><strong>Senior Associate / Assistant Manager (Audit/Tax/Advisory) (2–5 years — ₹15–28 LPA):</strong> Leads audit engagements, manages client relationships, and reviews work of juniors. Manages end-to-end tax compliance for large corporates or oversees financial due diligence for M&amp;A transactions.</li>
          <li><strong>Finance Controller / Deputy CFO (8–15 years — ₹35–80 LPA):</strong> Head of finance function at a mid-to-large company. Responsible for P&amp;L, financial reporting (IndAS / IFRS), treasury, taxation strategy, and investor relations. Directly reports to the CFO or Board.</li>
          <li><strong>CFO / Partner at CA Firm (15–25 years — Variable executive / equity compensation):</strong> CFO at a listed or mid-to-large company, or Partner at an audit/advisory firm. Total compensation varies substantially with company scale, fixed pay, performance bonus, ESOPs, or firm equity.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Salary Benchmarks &amp; Compensation Realities (Indicative)</h2>
        <p>ICAI CMI&amp;B campus averages reflect official 2024 placement drives; mid-career and executive private-sector ranges vary by firm tier, city, and sector:</p>
        <table style="width:100%;border-collapse:collapse;margin-top:12px">
          <thead>
            <tr style="background:#f1f5f9;border-bottom:1px solid #cbd5e1">
              <th style="padding:8px 12px;text-align:left">Experience / Hierarchy Level</th>
              <th style="padding:8px 12px;text-align:left">Salary Range (CTC)</th>
              <th style="padding:8px 12px;text-align:left">Official / Industry Source</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">CA Fresher (Big 4)</td><td style="padding:8px 12px;font-weight:600">Indicative ₹8–13 LPA</td><td style="padding:8px 12px;font-size:12px;color:#64748b">ICAI CMI&amp;B Campus Placement avg ₹12.49–13.12 LPA (2024); firm tier varies</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">CA Fresher (Industry)</td><td style="padding:8px 12px;font-weight:600">Indicative ₹9–15 LPA</td><td style="padding:8px 12px;font-size:12px;color:#64748b">ICAI CMI&amp;B 59th &amp; 60th Campus Placement drives (2024 average ₹12.49–13.12 LPA)</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">Senior Associate / Manager (3–5 years)</td><td style="padding:8px 12px;font-weight:600">Indicative ₹16–30 LPA</td><td style="padding:8px 12px;font-size:12px;color:#64748b">Indicative industry range (varies by audit, tax, or advisory practice)</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">Finance Manager / Controller (8–12 years)</td><td style="padding:8px 12px;font-weight:600">Indicative ₹30–65 LPA</td><td style="padding:8px 12px;font-size:12px;color:#64748b">Indicative corporate range (company size &amp; city dependent)</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">CFO (Listed Indian Company)</td><td style="padding:8px 12px;font-weight:600">Disclosed individually by company</td><td style="padding:8px 12px;font-size:12px;color:#64748b">Annual remuneration disclosures on BSE/NSE vary widely by market cap</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">CA Firm / Audit Partner</td><td style="padding:8px 12px;font-weight:600">Profit-share &amp; client-fee dependent</td><td style="padding:8px 12px;font-size:12px;color:#64748b">Partner compensation depends on practice size, equity stake &amp; fee income</td></tr>
          </tbody>
        </table>
        <p style="font-size:12px;color:#64748b;margin-top:8px">* Salary figures indicate pre-tax annual CTC. In-hand take-home pay is typically 70–80% of CTC after provident fund, insurance, and tax deductions.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Essential Skills &amp; Recognized Professional Credentials</h2>
        <p><strong>Core Technical &amp; Practical Skills:</strong> Financial Reporting (IndAS / IFRS / US GAAP for international roles); Direct Taxation (Income Tax Act, Transfer Pricing); Indirect Taxation (GST, Customs, FEMA); Statutory Audit (Companies Act 2013, Standards on Auditing); Financial modelling and valuation (DCF, comparable analysis); ERP proficiency: SAP (FICO/FI-CO), Oracle Financials, Tally; Excel and Power BI for financial analysis and reporting; Communication and client management.</p>
        <p><strong>Valued Professional Certifications:</strong> CA (ICAI) — primary qualification; ACCA (Association of Chartered Certified Accountants) — UK-based, valued for GCC/UK roles; CPA (Certified Public Accountant) — US qualification for US-facing finance roles; CFA (Chartered Financial Analyst, CFA Institute) — for investment banking / asset management track; DISA (Diploma in Information Systems Audit) — from ICAI, for IT audit roles; Insolvency Professional (IP) — valued post-IBC (Insolvency &amp; Bankruptcy Code) adoption; Forensic Accounting Certificate (from ICAI or ACFE — CFE).</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Stage-by-Stage Preparation &amp; Execution Roadmap</h2>
        <ol>
          <li><strong>Class 12 (CA Registration) (1 year):</strong> Complete Class 12 Commerce with Accountancy (or any stream) Register for CA Foundation with ICAI after Class 12 results Begin self-study for CA Foundation papers (ICAI study material is official) Attend CA Foundation coaching (ICAI-approved coaching or reputed institutes like Neeraj Arora, Nitin Goel)</li>
          <li><strong>CA Foundation &amp; Intermediate (2–3 years) (2–3 years):</strong> Clear CA Foundation (May or November attempt) — target first attempt success Register for CA Intermediate immediately after Foundation clearance Target clearing both groups of CA Intermediate in one or two sittings Secure articleship at a reputed firm — Big 4 preference list opens after Intermediate Group 1 clearance If pursuing B.Com simultaneously (Intermediate Direct Entry route), maintain 55%+ marks</li>
          <li><strong>Articleship (2 years) (2 years):</strong> Complete both groups of CA Intermediate and ICITSS before starting 2-year Practical Training; master statutory audit workflows and tax compliance; complete Self-Paced Online Modules concurrently; prepare for CA Final during Year 2 and complete the 6-month post-articleship study window.</li>
          <li><strong>CA Final and Placement (12–24 months):</strong> Appear in CA Final Group 1 and Group 2 (can be attempted together or separately) Target ICAI Campus Placement (conducted twice a year for newly qualified CAs) If ICAI campus placement does not meet expectations, apply directly to Big 4, Big 6, and industry CFO offices via ICAI member portal and LinkedIn Consider additional credentials: CFA Level 1, ACCA, or SAP FICO certification for specialized tracks</li>
        </ol>
      </section>

      <section style="margin-bottom:28px">
        <h2>Frequently Asked Questions</h2>
        <div style="margin-bottom:16px"><h3>How long does it take to become a CA in India?</h3><p>Under the ICAI New Scheme of Education and Training, the minimum path from Class 12 is approximately 4 to 4.5 years: CA Foundation (4+ months), CA Intermediate (8+ months), 2-year practical training (articleship) after clearing both Inter groups, and a 6-month study window before appearing in CA Final. Most candidates take 4.5–5.5 years depending on exam attempts.</p></div>
        <div style="margin-bottom:16px"><h3>What is the pass rate for CA exams and how difficult are they?</h3><p>ICAI does not normalize results. CA Foundation pass rates: 25–35%. CA Intermediate group pass rates: 12–20%. CA Final group pass rates: 11–17% — among the lowest for any professional qualification exam in India. The difficulty is intentional; the credential is designed to be a strict quality filter for statutory audit and financial reporting, roles that require legal accountability under the Companies Act 2013.</p></div>
        <div style="margin-bottom:16px"><h3>Is Big 4 articleship necessary to get a good CA placement?</h3><p>Big 4 articleship (Deloitte, EY, KPMG, PwC India) provides strong brand exposure and metro audit/tax experience, which can help early-career shortlisting. However, it is NOT mandatory. Newly qualified CAs from mid-tier firms (Grant Thornton, BDO, RSM, Mazars) regularly enter corporate finance and industry roles (overall ICAI 2024 campus placement averages stood around ₹12.49–13.12 LPA), while independent practice depends on client relationships and domain depth.</p></div>
        <div style="margin-bottom:16px"><h3>Can I do CA while pursuing a B.Com degree simultaneously?</h3><p>Yes. ICAI allows concurrent B.Com enrollment under the ICAI Intermediate Direct Entry scheme. B.Com graduates with ≥55% can directly register for CA Intermediate (skipping Foundation). Many candidates simultaneously pursue B.Com from IGNOU (distance mode) or through regular colleges, though managing articleship, CA exam preparation, and college simultaneously is demanding. Coordinate your exam schedules carefully; B.Com and CA Intermediate exam dates sometimes overlap.</p></div>
        <div style="margin-bottom:16px"><h3>What is the difference between CA and CPA / ACCA?</h3><p>CA (ICAI) is the Indian statutory qualification — only Indian CAs can sign statutory audit reports under the Companies Act 2013. CPA (AICPA, US) is the equivalent for US GAAP audits and is valued for GCC (Global Capability Centres) of US multinationals and direct US accounting roles. ACCA (UK) covers IFRS and is widely recognized in GCC countries, UK, Singapore, and by Big 4 offices globally. Many Indian CAs add ACCA (partly exempted based on CA qualification) for international mobility. The qualifications are complementary, not substitutes.</p></div>
      </section>`,
    schema: [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": `${BASE_URL}/` },
          { "@type": "ListItem", "position": 2, "name": "Career Roadmaps", "item": `${BASE_URL}/career-roadmaps` },
          { "@type": "ListItem", "position": 3, "name": "Chartered Accountant (CA)", "item": `${BASE_URL}/careers/chartered-accountant` }
        ]
      },
      {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": "Chartered Accountant (CA): Complete Career Roadmap for Indian Students",
        "description": "Chartered Accountant roadmap for Indian students: ICAI Foundation to Final, articleship, salary benchmarks, and Big 4 finance careers.",
        "url": `${BASE_URL}/careers/chartered-accountant`,
        "datePublished": "2026-11-24",
        "dateModified": "2026-11-25",
        "author": { "@type": "Organization", "name": "CareerPilot Editorial Team", "url": BASE_URL },
        "publisher": { "@type": "Organization", "name": "CareerPilot", "url": BASE_URL, "logo": { "@type": "ImageObject", "url": `${BASE_URL}/logo512.png` } }
      },
      {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
            {
                  "@type": "Question",
                  "name": "How long does it take to become a CA in India?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "The minimum time is approximately 4.5–5 years from Class 12: CA Foundation (4 months study + exam), CA Intermediate (8 months study + exam), 2-year practical training (articleship) under the ICAI New Scheme (July 2023), and CA Final. Most candidates take 5–6 years due to multiple attempts at CA Intermediate and CA Final, which have historical group pass rates around 11–20%."
                  }
            },
            {
                  "@type": "Question",
                  "name": "What is the pass rate for CA exams and how difficult are they?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "ICAI does not normalize results. CA Foundation pass rates: 25–35%. CA Intermediate group pass rates: 12–20%. CA Final group pass rates: 11–17% — among the lowest for any professional qualification exam in India. The difficulty is intentional; the credential is designed to be a strict quality filter for statutory audit and financial reporting, roles that require legal accountability under the Companies Act 2013."
                  }
            },
            {
                  "@type": "Question",
                  "name": "Is Big 4 articleship necessary to get a good CA placement?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Big 4 articleship (Deloitte, EY, KPMG, PwC India) provides strong brand exposure and metro audit/tax experience, which can help early-career shortlisting. However, it is NOT mandatory. Newly qualified CAs from mid-tier firms (Grant Thornton, BDO, RSM, Mazars) regularly enter corporate finance and industry roles (overall ICAI 2024 campus placement averages stood around ₹12.49–13.12 LPA), while independent practice depends on client relationships and domain depth."
                  }
            },
            {
                  "@type": "Question",
                  "name": "Can I do CA while pursuing a B.Com degree simultaneously?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Yes. ICAI allows concurrent B.Com enrollment under the ICAI Intermediate Direct Entry scheme. B.Com graduates with ≥55% can directly register for CA Intermediate (skipping Foundation). Many candidates simultaneously pursue B.Com from IGNOU (distance mode) or through regular colleges, though managing articleship, CA exam preparation, and college simultaneously is demanding. Coordinate your exam schedules carefully; B.Com and CA Intermediate exam dates sometimes overlap."
                  }
            },
            {
                  "@type": "Question",
                  "name": "What is the difference between CA and CPA / ACCA?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "CA (ICAI) is the Indian statutory qualification — only Indian CAs can sign statutory audit reports under the Companies Act 2013. CPA (AICPA, US) is the equivalent for US GAAP audits and is valued for GCC (Global Capability Centres) of US multinationals and direct US accounting roles. ACCA (UK) covers IFRS and is widely recognized in GCC countries, UK, Singapore, and by Big 4 offices globally. Many Indian CAs add ACCA (partly exempted based on CA qualification) for international mobility. The qualifications are complementary, not substitutes."
                  }
            }
      ]
}
    ]
  },
  {
    path: '/careers/commercial-lawyer',
    title: 'Commercial Lawyer Career Roadmap in India | CareerPilot',
    description: "Commercial lawyer career roadmap for Indian students: CLAT, 5-year law programs, NLU rankings, Bar enrolment, and law firm careers.",
    ogImage: `${BASE_URL}/og-image-default.png`,
    h1: 'Commercial Lawyer: Complete Career Roadmap for Indian Students',
    bodyContent: `<section style="margin-bottom:28px">
        <h2>Commercial Lawyer — Career Overview &amp; Industry Landscape</h2>
        <p>Commercial law is one of the most intellectually demanding and financially rewarding professional careers in India. Commercial lawyers advise on mergers and acquisitions (M&amp;A), capital markets (IPOs, QIPs), private equity, banking and finance, project finance, arbitration, and cross-border transactions, with demand expanding alongside India's corporate and insolvency sectors.</p>
        <p>The legal profession in India is regulated by the Bar Council of India (BCI) under the Advocates Act 1961. Only enrolled advocates who clear the All India Bar Examination (AIBE) hold a Certificate of Practice before Indian courts. The two entry pathways are: (1) 5-year integrated B.A. LL.B. / B.B.A. LL.B. / B.Com LL.B. (after Class 12 via CLAT or AILET), and (2) 3-year LL.B. (after graduation via CUET-PG Law, MH-CET Law, NLSAT, or university entrances; CLAT PG is for LL.M.).</p>
        <p>Indian commercial lawyers practice across two primary tracks: (1) law firm practice (major domestic corporate firms and international India desks) handling large commercial transactions, and (2) in-house counsel at corporates (Reliance, Infosys, HDFC, Flipkart). Both tracks offer strong career trajectories with different work-life profiles.</p>
        <p><strong>Job Market Outlook:</strong> Strong, particularly in M&amp;A, insolvency (IBC), regulatory law, and technology/privacy law (DPDP Act 2023). The Insolvency and Bankruptcy Code (IBC) has created an entirely new practice area. Cross-border arbitration (SIAC, ICC, London arbitration) involving Indian parties has grown. India-specific international arbitration is developing with India International Arbitration Centre (IIAC). Data privacy law under the DPDP Act 2023 is creating demand for technology and privacy lawyers.</p>
        <p><strong>Key Recruiters &amp; Employers:</strong> AZB &amp; Partners, Cyril Amarchand Mangaldas, Khaitan &amp; Co., Shardul Amarchand Mangaldas &amp; Co., JSA (Jyoti Sagar Associates), Trilegal, IndusLaw, Luthra and Luthra, Lakshmikumaran &amp; Sridharan, Economic Laws Practice (ELP), Reliance Industries Legal, Infosys Legal, HDFC Legal, Flipkart Legal.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Step-by-Step Educational Pathway: Class 10 to Professional Entry</h2>
        <ol>
          <li><strong>Class 12 (Entry Gateway) (1 year):</strong> Eligible Streams: Any stream — no mandatory subject requirement. Unlike engineering/medicine, there is NO mandatory stream requirement for law. Arts (History, Political Science, Economics, English), Commerce (Accountancy, Economics, Math), and even Science students can pursue law. English proficiency and reading comprehension are critical for CLAT. Minimum 45% aggregate in Class 12 for general category CLAT eligibility (40% for SC/ST).</li>
          <li><strong>5-Year Integrated LL.B. Program (Primary Route) (5 years):</strong> Eligible Streams: B.A. LL.B., B.Com LL.B., B.B.A. LL.B. (depending on NLU). Admission through CLAT (Common Law Admission Test) for 25 NLUs and AILET for NLU Delhi. Top NLUs: NLSIU Bangalore (ranked 1st by NIRF), NALSAR Hyderabad, WBNUJS Kolkata, NLU Delhi (through AILET), Rajiv Gandhi NLU Patiala, NLU Jodhpur. The 5-year program integrates law with Political Science, Economics, or Commerce depending on the specialization chosen.</li>
          <li><strong>3-Year LL.B. Program (Alternative Route) (3 years):</strong> Eligible Streams: LL.B. — after any graduation degree. Graduates from any discipline (B.Com, B.A., B.Tech, B.Sc) can pursue a 3-year LL.B. via CUET-PG Law (DU Faculty of Law, BHU), NLSAT (NLSIU), MH-CET Law (GLC Mumbai, ILS Pune), or institutional tests. Post-graduation law is common for engineers transitioning into tech or IP law.</li>
          <li><strong>Bar Council of India (BCI) Enrolment (Post-LL.B.):</strong> Eligible Streams: State Bar Council enrolment. After completing LL.B., enrol with the respective State Bar Council. BCI enrollment allows practice as an Advocate before all Indian courts and regulatory forums. The All India Bar Examination (AIBE) — a qualifying exam (approx. 48.36% pass rate in AIBE XVIII per BCI RTI data) — must be cleared, with repeat attempts permitted.</li>
          <li><strong>LL.M. / International LLM (Optional Specialization) (1–2 years):</strong> Eligible Streams: LL.M. from Indian law schools, LL.M. from Oxford, Harvard, Yale, LSE, NUS for international track. LL.M. from Oxford BCL, Harvard LL.M., or Yale JSP significantly accelerates global commercial law careers and opens Magic Circle firms (Linklaters, Freshfields, Clifford Chance, Allen &amp; Overy, Herbert Smith Freehills) in London and Singapore. For India-focused commercial law, top-tier law firm associate experience often outweighs LL.M. credentials.</li>
        </ol>
      </section>

      <section style="margin-bottom:28px">
        <h2>Key National &amp; State Entrance Examinations</h2>
        <ul>
          <li><strong><a href="/exams/clat">CLAT</a>:</strong> Primary exam for all 25 NLUs. High CLAT score → NLSIU/NALSAR/WBNUJS → top law firm placement.</li>
          <li><strong><a href="/exams/cuet-ug">CUET-UG (reference)</a>:</strong> Some central universities offer LL.B. programs through CUET for the 3-year post-graduation route.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Top Degree Programs &amp; Premier Indian Institutions</h2>
        <ul>
          <li><strong>5-Year B.A. LL.B. / B.B.A. LL.B. (5 years):</strong> Leading institutions include NLSIU Bangalore, NALSAR Hyderabad, NLU Delhi (via AILET), WBNUJS Kolkata, NLU Jodhpur, Hidayatullah NLU, Rajiv Gandhi NLU Patiala.</li>
          <li><strong>3-Year LL.B. (3 years):</strong> Leading institutions include Faculty of Law, Delhi University (Campus Law Centre), Government Law College, Mumbai, ILS Law College, Pune, Symbiosis Law School, Pune.</li>
          <li><strong>LL.M. (International or Indian) (1–2 years):</strong> Leading institutions include Harvard Law School, Oxford University (BCL), LSE, NUS Singapore, NLSIU Bangalore LL.M., NLU Delhi LL.M..</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Career Progression &amp; Professional Roles</h2>
        <ul>
          <li><strong>Associate (Junior) (0–2 years (post-LL.B.) — Indicative ₹12–23 LPA at major firms):</strong> Entry-level lawyer at a law firm. Conducts due diligence, prepares agreements, prepares legal memos, and assists senior lawyers on transactions. Major corporate firms report starting Day-Zero associate packages broadly around ₹15.7–23 LPA in recent 2024–25 recruitment cycles, while boutique firms pay lower retainers.</li>
          <li><strong>Senior Associate (3–6 years — Indicative ₹25–60 LPA):</strong> Takes ownership of discrete parts of transactions. Leads due diligence, writes and negotiates contracts independently, manages client communication for sub-matters, and supervises juniors.</li>
          <li><strong>Principal Associate / Of Counsel (6–10 years — Indicative senior-associate/counsel band):</strong> Manages entire practice area matters independently. Leads deal teams on major M&amp;A, PE, or arbitration mandates. Responsible for client relationship management and business development.</li>
          <li><strong>Partner (Law Firm) (10–15 years — Equity / salaried profit-share dependent):</strong> Full equity or salaried partner at a top-tier Indian law firm. Responsible for originating and managing major mandates, firm governance, and practice area leadership. Compensation depends heavily on firm profitability and origination.</li>
          <li><strong>General Counsel / Chief Legal Officer (12–20 years — Fixed + bonus + ESOPs (company-dependent)):</strong> Head of in-house legal at a major corporate. Reports to Board/CEO. Oversees all legal, compliance, regulatory, and government affairs functions. Compensation varies with company size, sector, and equity grants.</li>
        </ul>
      </section>

      <section style="margin-bottom:28px">
        <h2>Salary Benchmarks &amp; Compensation Realities (Indicative)</h2>
        <p>Fresher law-firm data reflects Bar &amp; Bench RecTracker 2024–25 recruitment disclosures; senior corporate and equity partner ranges vary by firm tier, city, and billings:</p>
        <table style="width:100%;border-collapse:collapse;margin-top:12px">
          <thead>
            <tr style="background:#f1f5f9;border-bottom:1px solid #cbd5e1">
              <th style="padding:8px 12px;text-align:left">Experience / Hierarchy Level</th>
              <th style="padding:8px 12px;text-align:left">Salary Range (CTC)</th>
              <th style="padding:8px 12px;text-align:left">Official / Industry Source</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">Junior Associate (NLU fresher, major corporate firm)</td><td style="padding:8px 12px;font-weight:600">Indicative ₹15–23 LPA</td><td style="padding:8px 12px;font-size:12px;color:#64748b">Bar &amp; Bench RecTracker 2024–25 (varies across JSA, AZB, CAM, Trilegal, Khaitan)</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">Mid-to-Senior Associate (4–6 years)</td><td style="padding:8px 12px;font-weight:600">Indicative ₹28–65 LPA</td><td style="padding:8px 12px;font-size:12px;color:#64748b">Indicative corporate law firm progression (retainer + lockstep bonus)</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">Principal Associate / Counsel (7–10 years)</td><td style="padding:8px 12px;font-weight:600">Varies by firm tier &amp; billings</td><td style="padding:8px 12px;font-size:12px;color:#64748b">Indicative range; depends on practice area, city &amp; firm structure</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">Partner Equity (12–20 years)</td><td style="padding:8px 12px;font-weight:600">Equity &amp; origination dependent</td><td style="padding:8px 12px;font-size:12px;color:#64748b">Lockstep or eat-what-you-kill equity sharing (private firm partnerships)</td></tr>
            <tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px 12px">In-House General Counsel</td><td style="padding:8px 12px;font-weight:600">Varies by company scale &amp; ESOPs</td><td style="padding:8px 12px;font-size:12px;color:#64748b">Corporate legal pay depends on company revenue, sector &amp; listed equity</td></tr>
          </tbody>
        </table>
        <p style="font-size:12px;color:#64748b;margin-top:8px">* Salary figures indicate pre-tax annual CTC. In-hand take-home pay is typically 70–80% of CTC after provident fund, insurance, and tax deductions.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Essential Skills &amp; Recognized Professional Credentials</h2>
        <p><strong>Core Technical &amp; Practical Skills:</strong> Legal drafting (agreements, pleadings, opinions); Due diligence (commercial, legal, regulatory); Contract negotiation and term sheet structuring; Companies Act 2013, SEBI regulations, FEMA/RBI circulars; Arbitration procedure (domestic and international); Insolvency and Bankruptcy Code (IBC) framework; Research using SCC Online, Manupatra, Westlaw India; Communication: written (English fluency) and oral (courtroom / negotiation); Client management and stakeholder communication.</p>
        <p><strong>Valued Professional Certifications:</strong> All India Bar Examination (AIBE) — mandatory for BCI enrolment; LL.M. from NLU or international institution (for specialization); Chartered Institute of Arbitrators (CIArb) membership — for arbitration track; INSOL International membership — for insolvency / restructuring track; IICA Certified Independent Director — for board advisory roles; Data Protection &amp; Privacy Law certificate (CIPP/E, IAPP) — for tech/privacy track under DPDP Act 2023.</p>
      </section>

      <section style="margin-bottom:28px">
        <h2>Stage-by-Stage Preparation &amp; Execution Roadmap</h2>
        <ol>
          <li><strong>Class 11–12 (CLAT Preparation) (2 years):</strong> Build English comprehension skills: read The Hindu editorial daily Study Current Affairs, Polity, and Legal Reasoning for CLAT Enrol in CLAT coaching (Career Launcher, T.I.M.E., or CL dedicated batch) Solve CLAT previous year papers and Official NTA Abhyas mock tests Target CLAT rank in top 500 for NLSIU/NALSAR; top 1,500 for all Tier-1 NLUs</li>
          <li><strong>LL.B. Years 1–3 (3 years):</strong> Develop foundational legal reasoning: Contracts, Torts, Constitutional Law, Property Law Join the college moot court society — moot court experience is the top law firm placement differentiator Win or participate in national / international moot court competitions (NLSIU, NALSAR, Jessup, Vis Moot) Begin internships in Year 2 (at law firms, courts, or in-house legal departments) Publish case comments or legal articles in SSRN or college law reviews</li>
          <li><strong>LL.B. Years 4–5 (Specialization &amp; Placement) (2 years):</strong> Choose a commercial law specialization: M&amp;A / Corporate, Capital Markets, Banking &amp; Finance, IP, Arbitration Complete competitive internships at top law firms (AZB, CAM, Khaitan) — mandatory for placement consideration Attend law firm recruitment events and Career Fairs at NLUs Build professional network with senior associates and partners via LinkedIn and bar association events Consider applying for LL.M. (US/UK/Singapore) if targeting international arbitration or cross-border practice</li>
          <li><strong>Early Career (0–5 years) (5 years):</strong> Clear AIBE immediately after LL.B. graduation Join a top-tier law firm as a Junior Associate — the first 2 years form your transactional foundation Build expertise in one practice area; aim for client contact and deal exposure from Year 2 Network at IFLR, ALB, and Chambers-India-recognized events Target Senior Associate promotion at 4–5 years based on deal performance and client relationships</li>
        </ol>
      </section>

      <section style="margin-bottom:28px">
        <h2>Frequently Asked Questions</h2>
        <div style="margin-bottom:16px"><h3>Is CLAT rank the most important factor for a law career?</h3><p>CLAT rank determines which NLU you attend, and NLU tier significantly affects early law firm recruitment access. NLSIU, NALSAR, NLU Delhi, WBNUJS, and NLU Jodhpur are major recruitment campuses tracked across Bar &amp; Bench RecTracker cycles, where Tier-1 corporate firm packages generally range between ~₹15.7 and ₹23 LPA indicative CTC. Beyond NLU tier, moot court performance, internships, and domain skill matter decisively.</p></div>
        <div style="margin-bottom:16px"><h3>What is the difference between litigation and corporate law in India?</h3><p>Litigation lawyers appear before courts (District Courts, High Courts, Supreme Court) on behalf of clients; counsel earnings span modest early-career chamber stipends to highly variable senior counsel fees based on reputation and appearances. Corporate / commercial lawyers primarily handle transactional work (M&amp;A, PE/VC, capital markets, project finance) outside court, offering more structured early-career firm salaries.</p></div>
        <div style="margin-bottom:16px"><h3>What are the top law firms in India for commercial law?</h3><p>Major Indian full-service corporate law firms by deal activity and campus hiring include AZB &amp; Partners, Cyril Amarchand Mangaldas, Khaitan &amp; Co., Shardul Amarchand Mangaldas &amp; Co., JSA (Jyoti Sagar Associates), Trilegal, IndusLaw, Economic Laws Practice, Lakshmikumaran &amp; Sridharan, and Luthra and Luthra. International firms with India desks in London/Singapore also hire Indian-qualified or dual-qualified lawyers.</p></div>
        <div style="margin-bottom:16px"><h3>How does in-house legal counsel compare to law firm practice?</h3><p>In-house counsel at a major corporate offers more regular working hours (10–12 hours vs. 14–16 hours at top law firms during deal closings), direct business impact, and equity compensation (ESOPs) at tech companies. Law firm practice offers higher early-career salaries, broader transactional exposure across multiple clients and sectors, and faster prestige/credential building. Many commercial lawyers start at law firms for 4–6 years and then move in-house for better work-life balance and corporate equity participation.</p></div>
        <div style="margin-bottom:16px"><h3>Is foreign-qualified law (LL.M. from UK/US) valued in Indian commercial practice?</h3><p>An LL.M. from Oxford, Harvard, Yale, LSE, or NUS is highly valued for: (1) international arbitration mandates where foreign law knowledge is required, (2) cross-border M&amp;A and finance transactions, and (3) in-house roles at MNCs. It is not a strict requirement for domestic Indian commercial practice — many equity partners at AZB, CAM, and Khaitan do not hold foreign LL.Ms. Weigh the substantial international tuition and living expenses against whether your target practice involves cross-border work.</p></div>
      </section>`,
    schema: [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": `${BASE_URL}/` },
          { "@type": "ListItem", "position": 2, "name": "Career Roadmaps", "item": `${BASE_URL}/career-roadmaps` },
          { "@type": "ListItem", "position": 3, "name": "Commercial Lawyer", "item": `${BASE_URL}/careers/commercial-lawyer` }
        ]
      },
      {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": "Commercial Lawyer: Complete Career Roadmap for Indian Students",
        "description": "Commercial lawyer career roadmap for Indian students: CLAT, 5-year law programs, NLU rankings, Bar enrolment, and law firm careers.",
        "url": `${BASE_URL}/careers/commercial-lawyer`,
        "datePublished": "2026-11-24",
        "dateModified": "2026-11-25",
        "author": { "@type": "Organization", "name": "CareerPilot Editorial Team", "url": BASE_URL },
        "publisher": { "@type": "Organization", "name": "CareerPilot", "url": BASE_URL, "logo": { "@type": "ImageObject", "url": `${BASE_URL}/logo512.png` } }
      },
      {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
            {
                  "@type": "Question",
                  "name": "Is CLAT rank the most important factor for a law career?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "CLAT rank determines which NLU you attend, and NLU tier significantly affects early law firm recruitment access. NLSIU, NALSAR, NLU Delhi, WBNUJS, and NLU Jodhpur are major recruitment campuses tracked across Bar & Bench RecTracker cycles, where Tier-1 corporate firm packages generally range between ~₹15.7 and ₹23 LPA indicative CTC. Beyond NLU tier, moot court performance, internships, and domain skill matter decisively."
                  }
            },
            {
                  "@type": "Question",
                  "name": "What is the difference between litigation and corporate law in India?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Litigation lawyers appear before courts (District Courts, High Courts, Supreme Court) on behalf of clients; counsel earnings span modest early-career chamber stipends to highly variable senior counsel fees based on reputation and appearances. Corporate / commercial lawyers primarily handle transactional work (M&A, PE/VC, capital markets, project finance) outside court, offering more structured early-career firm salaries."
                  }
            },
            {
                  "@type": "Question",
                  "name": "What are the top law firms in India for commercial law?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Major Indian full-service corporate law firms by deal activity and campus hiring include AZB & Partners, Cyril Amarchand Mangaldas, Khaitan & Co., Shardul Amarchand Mangaldas & Co., JSA (Jyoti Sagar Associates), Trilegal, IndusLaw, Economic Laws Practice, Lakshmikumaran & Sridharan, and Luthra and Luthra. International firms with India desks in London/Singapore also hire Indian-qualified or dual-qualified lawyers."
                  }
            },
            {
                  "@type": "Question",
                  "name": "How does in-house legal counsel compare to law firm practice?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "In-house counsel at a major corporate offers more regular working hours (10–12 hours vs. 14–16 hours at top law firms during deal closings), direct business impact, and equity compensation (ESOPs) at tech companies. Law firm practice offers higher early-career salaries, broader transactional exposure across multiple clients and sectors, and faster prestige/credential building. Many commercial lawyers start at law firms for 4–6 years and then move in-house for better work-life balance and corporate equity participation."
                  }
            },
            {
                  "@type": "Question",
                  "name": "Is foreign-qualified law (LL.M. from UK/US) valued in Indian commercial practice?",
                  "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "An LL.M. from Oxford, Harvard, Yale, LSE, or NUS is highly valued for: (1) international arbitration mandates where foreign law knowledge is required, (2) cross-border M&A and finance transactions, and (3) in-house roles at MNCs. It is not a strict requirement for domestic Indian commercial practice — many equity partners at AZB, CAM, and Khaitan do not hold foreign LL.Ms. The return on investment depends on whether your practice area has significant cross-border exposure. The LL.M. cost (₹60–1.5 Cr total including living expenses) must be weighed against career value-add."
                  }
            }
      ]
}
    ]
  },
];
PUBLIC_ROUTES.push(...CAREER_HUBS_ROUTES);
// ── End Career Hub Routes ─────────────────────────────────────────────────────




/**
 * Routes that must have noindex  Googlebot should be blocked from indexing these.
 */
const NOINDEX_ROUTES = [
  { path: '/login',                      title: 'Login - CareerPilot', robots: 'noindex, nofollow' },
  { path: '/register',                   title: 'Sign Up - CareerPilot', robots: 'noindex, nofollow' },
  { path: '/forgot-password',            title: 'Forgot Password - CareerPilot' },
  { path: '/reset-password',             title: 'Reset Password - CareerPilot' },
  { path: '/dashboard',                  title: 'Dashboard - CareerPilot' },
  { path: '/profile',                    title: 'Profile - CareerPilot' },
  { path: '/profile/complete',           title: 'Complete Profile - CareerPilot' },
  { path: '/settings',                   title: 'Settings - CareerPilot' },
  { path: '/study-planner',              title: 'Study Planner - CareerPilot' },
  { path: '/assessment',                 title: 'Assessment - CareerPilot' },
  { path: '/assessment/take',            title: 'Take Assessment - CareerPilot' },
  { path: '/assessment/results',         title: 'Assessment Results - CareerPilot' },
  { path: '/rentmate/discover',          title: 'RentMate - CareerPilot' },
  { path: '/home-tutors/register',       title: 'Register as Tutor - CareerPilot' },
  { path: '/home-tutors/my-profile',     title: 'Tutor Profile - CareerPilot' },
  { path: '/admin/dashboard',            title: 'Admin - CareerPilot' },
  { path: '/teacher/dashboard',          title: 'Teacher Portal - CareerPilot' },
  { path: '/counselor/dashboard',        title: 'Counselor Portal - CareerPilot' },
  { path: '/pg-owner/dashboard',         title: 'PG Host Portal - CareerPilot' },
  { path: '/accommodation/my-inquiries', title: 'My Accommodation Inquiries - CareerPilot' },
  { path: '/notes/upload',               title: 'Contribute Study Notes & Guidelines - CareerPilot' },
];

const SHOW_EMPTY_NAV = process.env.VITE_SHOW_EMPTY_NAV === 'true';

/**
 * Static internal links injected into each page's prerendered HTML.
 * Googlebot reads <a href> tags from static HTML without JavaScript.
 * This ensures crawl equity flows to pages that are otherwise hard to discover.
 */
const STATIC_LINKS = {
  '/': [
    { href: '/exam-calendar',  text: 'Track 2027 entrance exam directory and official portals' },
    { href: '/exams/jee-main', text: 'JEE Main 2027 engineering entrance guide' },
    { href: '/exams/neet-ug',  text: 'NEET UG 2027 medical admissions blueprint' },
    { href: '/exams/gate',     text: 'GATE 2027 postgraduate engineering & PSU guide' },
    { href: '/exams/cat',      text: 'CAT MBA management aptitude guide' },
    { href: '/exams/upsc-cse', text: 'UPSC CSE 2027 Civil Services examination roadmap' },
    { href: '/careers/software-engineer', text: 'Software engineer career roadmap India' },
    { href: '/careers/data-scientist', text: 'Data scientist career roadmap India' },
    { href: '/careers/doctor', text: 'Doctor MBBS career roadmap India' },
    { href: '/careers/civil-services', text: 'Civil services IAS career roadmap India' },
    { href: '/careers/chartered-accountant', text: 'Chartered accountant CA career roadmap India' },
    { href: '/careers/commercial-lawyer', text: 'Commercial lawyer career roadmap India' },
    { href: '/career-roadmaps', text: 'Browse all career roadmaps' },
    { href: '/papers',         text: 'Explore previous year question papers' },
    { href: '/papers/jee-main-2024', text: 'JEE Main 2024 official question papers and keys' },
    { href: '/tools/rank-predictor', text: 'JEE Main rank & percentile estimator' },
    { href: '/tools/stream-selector', text: 'Class 10 stream selector tool' },
    { href: '/paper-requests', text: 'Community paper request board' },
    { href: '/guides',         text: 'Career planning and college guides' },
    { href: '/guides/understanding-nirf-rankings', text: 'Understanding NIRF rankings for college selection' },
    { href: '/guides/college-placement-statistics-reality', text: 'How to read college placement statistics' },
    { href: '/guides/josaa-round-wise-cutoff-trends', text: 'JoSAA round-wise cutoff trends guide' },
    { href: '/guides/neet-ug-counselling-state-vs-all-india-quota', text: 'NEET UG state vs all-India quota counselling guide' },
    { href: '/guides/fresher-resume-guide-india', text: 'Fresher resume guide for Indian students' },
    { href: '/guides/linkedin-profile-guide-students', text: 'LinkedIn profile guide for college students' },
    { href: '/guides/getting-first-internship', text: 'How to get your first college internship' },
    { href: '/jobs',           text: 'Explore internships and entry-level jobs' },
    { href: '/about',          text: 'About CareerPilot' },
    { href: '/contact',        text: 'Contact CareerPilot support' },
    { href: '/privacy-policy#grievance-officer', text: 'Grievance Officer details and statutory complaint redressal' },
    { href: '/colleges/advisor', text: 'AI College Admissions Advisor' },
    { href: '/colleges/transparency', text: 'Institutional Neutrality Charter' },
    { href: '/colleges/verify', text: 'Institutional Verification Portal' },
    { href: '/feedback',       text: 'Student Reviews and Feedback' },
    { href: '/changelog',      text: 'Platform Changelog and Release Notes' },
    { href: '/press',          text: 'Press Kit and Official Brand Assets' },
    { href: '/methodology',    text: 'Verification Methodology & Data Standards' },
    { href: '/editorial-policy', text: 'Editorial Policy & Source Verification' },
    { href: '/corrections',    text: 'Corrections Policy & Error Reporting' },
    ...(SHOW_EMPTY_NAV ? [
      { href: '/colleges',       text: 'Find and compare colleges in India' },
      { href: '/counselors',     text: 'Book career counselors online' },
      { href: '/teachers',       text: 'Browse qualified teachers and tutors' },
      { href: '/accommodation',  text: 'Find student PG and hostel options' },
      { href: '/home-tutors',    text: 'Find home tutors near you' },
      { href: '/coaching',       text: 'Compare coaching institutes in India' },
    ] : []),
  ],
  '/colleges': [
    { href: '/colleges/predictor/methodology', text: 'College Predictor Mathematical & Empirical Methodology' },
    { href: '/colleges/advisor', text: 'AI College Admissions Advisor' },
    { href: '/exam-calendar',  text: 'Check upcoming entrance exam dates' },
    { href: '/papers',         text: 'Practice with previous year papers' },
    { href: '/jobs',           text: 'Explore internships for college students' },
    { href: '/guides/understanding-nirf-rankings', text: 'Understanding NIRF college rankings' },
    { href: '/guides/college-placement-statistics-reality', text: 'Interpreting campus placement statistics' },
    { href: '/guides/josaa-round-wise-cutoff-trends', text: 'JoSAA round-wise cutoff trends' },
    { href: '/guides/neet-ug-counselling-state-vs-all-india-quota', text: 'NEET UG state vs AIQ counselling' },
    ...(SHOW_EMPTY_NAV ? [
      { href: '/counselors',     text: 'Talk to a career counselor online' },
      { href: '/accommodation',  text: 'Find PG near your shortlisted college' },
    ] : []),
  ],
  '/papers': [
    { href: '/papers/jee-main-2024',     text: 'JEE Main 2024 Question Papers & Keys' },
    { href: '/papers/jee-advanced-2024', text: 'JEE Advanced 2024 Official Papers' },
    { href: '/papers/gate-cs-2025',      text: 'GATE 2025 Computer Science Papers' },
    { href: '/papers/upsc-prelims-2025', text: 'UPSC Prelims 2025 GS & CSAT Papers' },
    { href: '/papers/neet-ug-2025',      text: 'NEET UG 2025 Official Papers & Keys' },
    { href: '/exams/jee-main',     text: 'JEE Main exam pattern and syllabus guide' },
    { href: '/exams/jee-advanced', text: 'JEE Advanced IIT entrance blueprint' },
    { href: '/exams/neet-ug',      text: 'NEET UG 720-mark pattern and marking scheme' },
    { href: '/exams/gate',         text: 'GATE engineering pattern and scoring' },
    { href: '/exams/cat',          text: 'CAT MBA pattern and IIM shortlisting' },
    { href: '/exams/upsc-cse',     text: 'UPSC Civil Services prelims syllabus' },
    { href: '/exams/cuet-ug',      text: 'CUET-UG domain subjects and university cutoffs' },
    { href: '/exams/clat',         text: 'CLAT law entrance and NLU cutoffs' },
    { href: '/exams/bitsat',       text: 'BITSAT engineering CBT pattern' },
    { href: '/exams/wbjee',        text: 'WBJEE engineering pattern and marking' },
    { href: '/exam-calendar',      text: 'Check upcoming exam dates and schedules' },
    { href: '/jobs',           text: 'Explore internships and entry-level jobs' },
    { href: '/about',          text: 'About CareerPilot' },
    ...(SHOW_EMPTY_NAV ? [
      { href: '/paper-requests', text: 'Request papers missing from our library' },
      { href: '/teachers',       text: 'Find tutors for weak topics' },
      { href: '/counselors',     text: 'Get personalised exam strategy from counselors' },
    ] : []),
  ],
  '/teachers': [
    { href: '/papers',         text: 'Practice exam papers with guidance' },
    { href: '/exam-calendar',  text: 'Never miss an exam registration deadline' },
    ...(SHOW_EMPTY_NAV ? [
      { href: '/home-tutors',    text: 'Find home tuition in your city' },
      { href: '/counselors',     text: 'Combine tutoring with career counseling' },
      { href: '/paper-requests', text: 'Request missing question papers' },
    ] : []),
  ],
  '/home-tutors': [
    { href: '/papers',         text: 'Explore previous year papers' },
    { href: '/exam-calendar',  text: 'Check JEE, NEET, board exam schedules' },
    ...(SHOW_EMPTY_NAV ? [
      { href: '/teachers',       text: 'Explore the full teacher directory' },
      { href: '/counselors',     text: 'Book a career counseling session' },
      { href: '/paper-requests', text: 'Request papers for your target exam' },
    ] : []),
  ],
  '/accommodation': [
    { href: '/jobs',           text: 'Explore internships and entry-level jobs' },
    ...(SHOW_EMPTY_NAV ? [
      { href: '/colleges',       text: 'Explore colleges near your stay' },
      { href: '/counselors',     text: 'Get career guidance and roadmaps' },
      { href: '/exam-calendar',  text: 'Check exam dates while planning your move' },
    ] : []),
  ],
  '/jobs': [
    { href: '/papers',         text: 'Explore previous year question papers' },
    { href: '/exam-calendar',  text: 'Check exam and placement test dates' },
    { href: '/guides/fresher-resume-guide-india', text: 'Fresher resume guide for Indian graduates' },
    { href: '/guides/linkedin-profile-guide-students', text: 'Student LinkedIn profile optimization guide' },
    { href: '/guides/getting-first-internship', text: 'Step-by-step internship preparation guide' },
    { href: '/guides/campus-placement-preparation-plan', text: 'Campus placement preparation plan' },
    { href: '/about',          text: 'About CareerPilot' },
    ...(SHOW_EMPTY_NAV ? [
      { href: '/counselors',     text: 'Get career guidance from experienced counselors' },
      { href: '/colleges',       text: 'Explore colleges for skill upgrades' },
    ] : []),
  ],
  '/coaching': [
    { href: '/exam-calendar',  text: 'Check exam dates for your target exam' },
    { href: '/papers',         text: 'Practice with previous year papers' },
    ...(SHOW_EMPTY_NAV ? [
      { href: '/counselors',     text: 'Get personalised career guidance' },
      { href: '/paper-requests', text: 'Request papers for your coaching exam' },
    ] : []),
  ],
  '/about': [
    { href: '/contact',        text: 'Contact CareerPilot' },
    { href: '/jobs',           text: 'Explore internships and entry-level jobs' },
    { href: '/papers',         text: 'Explore previous year question papers' },
    { href: '/exam-calendar',  text: 'Check upcoming entrance exam dates' },
    ...(SHOW_EMPTY_NAV ? [
      { href: '/counselors',     text: 'Book a career counseling session' },
      { href: '/colleges',       text: 'Find and compare colleges' },
    ] : []),
  ],
  '/contact': [
    { href: '/privacy-policy#grievance-officer', text: 'Grievance Officer details on Privacy Policy' },
    { href: '/about',          text: 'About CareerPilot' },
    { href: '/jobs',           text: 'Explore internships and entry-level jobs' },
    { href: '/papers',         text: 'Explore previous year question papers' },
    { href: '/exam-calendar',  text: 'Check upcoming entrance exam dates' },
    ...(SHOW_EMPTY_NAV ? [
      { href: '/counselors',     text: 'Book a career counseling session' },
      { href: '/colleges',       text: 'Find and compare colleges' },
    ] : []),
  ],
  '/exam-calendar': [
    { href: '/exams/jee-main',     text: 'JEE Main 2027 exam dates, pattern and syllabus guide' },
    { href: '/exams/jee-advanced', text: 'JEE Advanced 2027 IIT entrance pattern and eligibility' },
    { href: '/exams/neet-ug',      text: 'NEET UG 2027 exam pattern and syllabus guide' },
    { href: '/exams/gate',         text: 'GATE 2027 exam dates, scoring and PSU eligibility' },
    { href: '/exams/cat',          text: 'CAT exam pattern, IIM selection and percentile roadmap' },
    { href: '/exams/xat',          text: 'XAT 2027 XLRI date, Decision Making and MBA guide' },
    { href: '/exams/upsc-cse',     text: 'UPSC CSE 2027 Civil Services pattern and prelims syllabus' },
    { href: '/exams/cuet-ug',      text: 'CUET-UG 2027 pattern, domain subjects and central university cutoffs' },
    { href: '/exams/cuet-pg',      text: 'CUET-PG 2027 March schedule and postgraduate central university guide' },
    { href: '/exams/mht-cet',      text: 'MHT-CET 2027 two-attempt engineering & pharmacy guide' },
    { href: '/exams/viteee',       text: 'VITEEE 2027 applications, pattern and VIT campus guide' },
    { href: '/exams/cbse-boards',  text: 'CBSE Class 10 & 12 2027 official board exam date sheet guide' },
    { href: '/exams/clat',         text: 'CLAT 2027 law entrance pattern, legal reasoning and NLU closing ranks' },
    { href: '/exams/bitsat',       text: 'BITSAT 2027 engineering CBT pattern, 12 bonus questions and cutoffs' },
    { href: '/exams/wbjee',        text: 'WBJEE 2027 engineering pattern, Category 1 2 3 marking and Jadavpur cutoffs' },
    { href: '/papers',             text: 'Explore previous year question papers' },
    { href: '/jobs',               text: 'Explore internships and entry-level jobs' },
    { href: '/about',              text: 'About CareerPilot' },
    ...(SHOW_EMPTY_NAV ? [
      { href: '/paper-requests', text: 'Request papers not yet in our library' },
      { href: '/teachers',       text: 'Find qualified tutors and teachers' },
      { href: '/counselors',     text: 'Get career and exam guidance' },
      { href: '/colleges',       text: 'Compare colleges accepting your exam score' },
    ] : []),
  ],
  '/exams/jee-main': [
    { href: '/exams/jee-advanced', text: 'JEE Advanced IIT entrance blueprint' },
    { href: '/exams/bitsat',       text: 'BITSAT engineering CBT pattern guide' },
    { href: '/exams/wbjee',        text: 'WBJEE state engineering entrance guide' },
    { href: '/exams/gate',         text: 'GATE postgraduate engineering blueprint' },
    { href: '/tools/rank-predictor',              text: 'Estimate your JEE Main rank from percentile' },
    { href: '/exam-calendar?category=engineering', text: 'Track official NTA JEE Main schedule' },
    { href: '/papers/jee',         text: 'Practice JEE question paper patterns' },
    { href: '/guides/campus-placement-preparation-plan', text: 'Read campus placement preparation guide' },
  ],
  '/exams/jee-advanced': [
    { href: '/exams/jee-main',     text: 'JEE Main qualifying pattern guide' },
    { href: '/exams/bitsat',       text: 'BITSAT engineering entrance guide' },
    { href: '/exams/wbjee',        text: 'WBJEE state engineering entrance guide' },
    { href: '/exam-calendar?category=engineering', text: 'Track official JEE Advanced portal and schedule' },
    { href: '/papers/jee',         text: 'Practice IIT JEE Advanced question paper patterns' },
    { href: '/guides/how-to-choose-college-india', text: 'How to choose the right engineering college' },
    { href: '/careers/software-engineer', text: 'Software engineer career roadmap — IIT to tech lead' },
    { href: '/careers/data-scientist',    text: 'Data scientist career roadmap — IIT CSE to AI engineer' },
  ],
  '/exams/neet-ug': [
    { href: '/exams/jee-main',     text: 'JEE Main entrance blueprint (PCMB candidates)' },
    { href: '/exams/cuet-ug',      text: 'CUET-UG central university science guide' },
    { href: '/exams/cbse-boards',  text: 'CBSE 2027 board exam schedule & NCERT alignment' },
    { href: '/exam-calendar?category=medical', text: 'Track official NTA NEET UG schedule' },
    { href: '/papers/neet',        text: 'Practice NEET question paper patterns' },
    { href: '/guides/pcm-vs-pcb-vs-pcmb', text: 'PCM vs PCB vs PCMB stream selection guide' },
    { href: '/careers/doctor', text: 'Doctor MBBS career roadmap — NEET to clinical practice' },
  ],
  '/exams/gate': [
    { href: '/exams/jee-main',     text: 'JEE Main undergraduate engineering guide' },
    { href: '/exams/cuet-pg',      text: 'CUET-PG 2027 postgraduate central university guide' },
    { href: '/exams/cat',          text: 'CAT MBA management aptitude guide' },
    { href: '/exam-calendar?category=engineering', text: 'Track official GATE 2027 exam schedule and dates' },
    { href: '/papers/gate',        text: 'Practice GATE engineering question paper patterns' },
    { href: '/guides/campus-placement-preparation-plan', text: 'Read campus placement and fresher resume guides' },
    { href: '/careers/software-engineer', text: 'Software engineer career roadmap — B.Tech to FAANG' },
    { href: '/careers/data-scientist',    text: 'Data scientist career roadmap — B.Tech CSE to ML engineer' },
  ],
  '/exams/cat': [
    { href: '/exams/xat',          text: 'XAT 2027 XLRI & associate MBA guide' },
    { href: '/exams/gate',         text: 'GATE postgraduate aptitude guide' },
    { href: '/exams/cuet-pg',      text: 'CUET-PG 2027 management & general PG guide' },
    { href: '/exam-calendar?category=management', text: 'Track official IIM CAT registration and exam schedule' },
    { href: '/papers/cat',         text: 'Practice CAT management aptitude question paper patterns' },
    { href: '/guides/commerce-careers-after-12th', text: 'Read commerce and management career roadmaps' },
    { href: '/careers/chartered-accountant', text: 'Chartered accountant CA career roadmap India' },
  ],
  '/exams/upsc-cse': [
    { href: '/exams/gate',         text: 'GATE postgraduate entrance guide' },
    { href: '/exams/clat',         text: 'CLAT law and constitutional reasoning guide' },
    { href: '/exam-calendar?category=civil', text: 'Track official UPSC Civil Services exam calendar' },
    { href: '/papers/upsc',        text: 'Practice civil services GS and CSAT question papers' },
    { href: '/guides/commerce-careers-after-12th', text: 'Read public service and administration career guides' },
    { href: '/about',              text: 'About CareerPilot educational mission' },
    { href: '/careers/civil-services', text: 'Civil services IAS/IPS career roadmap India' },
  ],
  '/exams/cuet-ug': [
    { href: '/exams/cuet-pg',      text: 'CUET-PG 2027 postgraduate continuation guide' },
    { href: '/exams/cbse-boards',  text: 'CBSE 2027 Board Exam schedule & NCERT bridge' },
    { href: '/exams/clat',         text: 'CLAT law entrance blueprint' },
    { href: '/exams/jee-main',     text: 'JEE Main engineering entrance guide' },
    { href: '/exams/neet-ug',      text: 'NEET UG medical entrance guide' },
    { href: '/exam-calendar?category=management', text: 'Track official NTA CUET-UG exam dates' },
    { href: '/papers/cuet',        text: 'Practice CUET domain question papers' },
    { href: '/guides/choose-stream-after-class-10', text: 'Choose stream after class 10 guide' },
  ],
  '/exams/clat': [
    { href: '/exams/cuet-ug',      text: 'CUET-UG central university guide' },
    { href: '/exams/upsc-cse',     text: 'UPSC Civil Services examination guide' },
    { href: '/exam-calendar?category=law', text: 'Track official Consortium of NLUs calendar' },
    { href: '/papers/clat',        text: 'Practice CLAT legal reasoning and comprehension papers' },
    { href: '/guides/how-to-choose-college-india', text: 'How to choose the right law school' },
    { href: '/careers/commercial-lawyer', text: 'Commercial lawyer career roadmap India' },
  ],
  '/exams/bitsat': [
    { href: '/exams/jee-main',     text: 'JEE Main engineering entrance guide' },
    { href: '/exams/viteee',       text: 'VITEEE 2027 private B.Tech entrance guide' },
    { href: '/exams/mht-cet',      text: 'MHT-CET 2027 two-attempt engineering guide' },
    { href: '/exams/jee-advanced', text: 'JEE Advanced IIT entrance blueprint' },
    { href: '/exams/wbjee',        text: 'WBJEE state engineering guide' },
    { href: '/exam-calendar?category=engineering', text: 'Track official BITSAT portal and schedule' },
    { href: '/papers/jee',         text: 'Practice BITSAT CBT engineering question paper patterns' },
    { href: '/guides/how-to-choose-college-india', text: 'Read engineering degree comparison guides' },
  ],
  '/exams/wbjee': [
    { href: '/exams/jee-main',     text: 'JEE Main engineering entrance guide' },
    { href: '/exams/mht-cet',      text: 'MHT-CET 2027 state engineering comparison' },
    { href: '/exams/jee-advanced', text: 'JEE Advanced IIT entrance blueprint' },
    { href: '/exams/bitsat',       text: 'BITSAT engineering CBT pattern guide' },
    { href: '/exam-calendar?category=engineering', text: 'Track official WBJEEB exam schedule' },
    { href: '/papers/jee',         text: 'Practice WBJEE Mathematics and Science papers' },
    { href: '/guides/how-to-choose-college-india', text: 'Read state engineering college admission guides' },
  ],
  '/exams/cuet-pg': [
    { href: '/exams/cuet-ug',      text: 'CUET-UG undergraduate blueprint' },
    { href: '/exams/gate',         text: 'GATE postgraduate technical guide' },
    { href: '/exams/cat',          text: 'CAT MBA admissions blueprint' },
    { href: '/papers/cuet',        text: 'Review CUET question formats' },
    { href: '/exam-calendar',      text: 'View 2027 official exam calendar' },
  ],
  '/exams/mht-cet': [
    { href: '/exams/jee-main',     text: 'JEE Main 2027 engineering guide' },
    { href: '/exams/bitsat',       text: 'BITSAT CBT speed pattern guide' },
    { href: '/exams/wbjee',        text: 'WBJEE state engineering comparison' },
    { href: '/colleges',           text: 'Explore Maharashtra engineering colleges' },
    { href: '/exam-calendar?category=engineering', text: 'Track 2027 MHT-CET official dates' },
  ],
  '/exams/viteee': [
    { href: '/exams/bitsat',       text: 'Compare BITSAT pattern and bonus rules' },
    { href: '/exams/jee-main',     text: 'JEE Main 2027 engineering guide' },
    { href: '/exams/mht-cet',      text: 'MHT-CET 2027 engineering guide' },
    { href: '/papers/jee',         text: 'Practice engineering CBT patterns' },
    { href: '/exam-calendar?category=engineering', text: 'Track 2027 engineering calendar' },
  ],
  '/exams/xat': [
    { href: '/exams/cat',          text: 'CAT MBA entrance pattern guide' },
    { href: '/exams/cuet-pg',      text: 'CUET-PG COQP12 MBA & general test' },
    { href: '/papers/cat',         text: 'Review MBA question paper patterns' },
    { href: '/careers/chartered-accountant', text: 'Finance & CA + MBA career roadmap' },
    { href: '/exam-calendar?category=management', text: 'Track MBA exam calendar' },
  ],
  '/exams/cbse-boards': [
    { href: '/tools/stream-selector', text: 'Class 10 stream selector tool' },
    { href: '/guides/pcm-vs-pcb-vs-pcmb', text: 'PCM vs PCB vs PCMB stream guide' },
    { href: '/exams/cuet-ug',      text: 'CUET-UG 2027 Class 12 NCERT continuation' },
    { href: '/exams/jee-main',     text: 'JEE Main 2027 75% Class 12 criteria' },
    { href: '/papers/school',      text: 'Review school board exam patterns' },
  ],
  '/exams/comedk': [
    { href: '/exams/jee-main',     text: 'JEE Main 2027 All-India engineering guide' },
    { href: '/exams/viteee',       text: 'VITEEE 2027 B.Tech applications & slots' },
    { href: '/exams/mht-cet',      text: 'MHT-CET 2027 zero-negative CBT guide' },
    { href: '/colleges/state/karnataka', text: 'Browse Karnataka engineering colleges' },
    { href: '/exam-calendar?category=engineering', text: 'Track 2027 engineering calendar' },
  ],
  '/exams/iit-jam': [
    { href: '/exams/cuet-pg',      text: 'CUET-PG 2027 central university PG guide' },
    { href: '/exams/gate',         text: 'GATE 2027 IIT M.Tech & Ph.D. blueprint' },
    { href: '/careers/data-scientist', text: 'Data science & quantitative M.Sc. roadmap' },
    { href: '/exam-calendar',      text: 'View 2027 official exam calendar' },
  ],
  '/exams/cmat': [
    { href: '/exams/cat',          text: 'Compare CAT 204-mark MBA entrance guide' },
    { href: '/exams/xat',          text: 'XAT 2027 XLRI & partner B-schools guide' },
    { href: '/exams/cuet-pg',      text: 'CUET-PG MBA COQP12 schedule & guide' },
    { href: '/papers/cat',         text: 'Practice MBA reasoning & quant sets' },
    { href: '/exam-calendar?category=management', text: 'Track CMAT Feb 11 & MBA deadlines' },
  ],
  '/exams/ailet': [
    { href: '/exams/clat',         text: 'Compare CLAT 26-NLU Consortium guide' },
    { href: '/careers/commercial-lawyer', text: 'Commercial law & NLU career roadmap' },
    { href: '/papers/clat',        text: 'Explore law reading comprehension papers' },
    { href: '/exam-calendar?category=law', text: 'Track AILET Dec 13 & law deadlines' },
  ],
  '/paper-requests': [
    { href: '/papers',         text: 'Browse available question papers' },
    { href: '/exam-calendar',  text: 'View all upcoming exam dates' },
    ...(SHOW_EMPTY_NAV ? [
      { href: '/teachers',       text: 'Find tutors for your target exam' },
      { href: '/counselors',     text: 'Get personalized exam prep guidance' },
    ] : []),
  ],
  '/counselors': [
    { href: '/exam-calendar',  text: 'Plan around upcoming exam dates' },
    { href: '/jobs',           text: 'Track job and internship opportunities' },
    ...(SHOW_EMPTY_NAV ? [
      { href: '/colleges',       text: 'Explore college admission pathways' },
      { href: '/paper-requests', text: 'Request question papers for exam prep' },
    ] : []),
  ],

  '/careers/software-engineer': [
    { href: '/exams/jee-main',     text: 'JEE Main exam guide for B.Tech CSE admission' },
    { href: '/exams/jee-advanced', text: 'JEE Advanced IIT entrance guide' },
    { href: '/exams/gate',         text: 'GATE exam guide for M.Tech and PSU recruitment' },
    { href: '/tools/rank-predictor',              text: 'Estimate your engineering college admission rank band' },
    { href: '/guides/campus-placement-preparation-plan', text: 'Read campus placement preparation guide' },
    { href: '/careers/data-scientist', text: 'Data scientist career roadmap India' },
  ],
  '/careers/data-scientist': [
    { href: '/exams/gate',         text: 'GATE DA (Data Science & AI) exam guide' },
    { href: '/exams/jee-main',     text: 'JEE Main B.Tech CSE admission guide' },
    { href: '/exams/cat',          text: 'CAT MBA Analytics pathway guide' },
    { href: '/tools/rank-predictor',              text: 'Estimate your NIT/IIT CSE rank percentile band' },
    { href: '/careers/software-engineer', text: 'Software engineer career roadmap India' },
  ],
  '/careers/doctor': [
    { href: '/exams/neet-ug',      text: 'NEET UG complete exam guide for MBBS admission' },
    { href: '/papers/neet',                        text: 'Practice NEET question paper patterns and answer keys' },
    { href: '/exam-calendar?category=medical', text: 'Track NEET UG, NEET PG, and INI-CET dates' },
    { href: '/guides/pcm-vs-pcb-vs-pcmb', text: 'PCM vs PCB vs PCMB stream selection guide' },
    { href: '/careers/civil-services', text: 'Civil services IAS/IPS career roadmap India' },
  ],
  '/careers/civil-services': [
    { href: '/exams/upsc-cse',     text: 'UPSC CSE complete 3-stage exam guide' },
    { href: '/exam-calendar?category=civil', text: 'Track UPSC Prelims, Mains, and interview dates' },
    { href: '/guides/commerce-careers-after-12th', text: 'Commerce and public administration career guides' },
    { href: '/careers/commercial-lawyer', text: 'Commercial lawyer career roadmap India' },
    { href: '/careers/doctor', text: 'Doctor MBBS career roadmap India' },
  ],
  '/careers/chartered-accountant': [
    { href: '/exams/cat',          text: 'CAT MBA guide — CA + MBA dual qualification' },
    { href: '/exams/cuet-ug',      text: 'CUET-UG B.Com at central universities' },
    { href: '/guides/commerce-careers-after-12th', text: 'Commerce careers guide — CA, CS, CMA pathways' },
    { href: '/careers/commercial-lawyer', text: 'Commercial lawyer career roadmap India' },
  ],
  '/careers/commercial-lawyer': [
    { href: '/exams/clat',         text: 'CLAT complete exam guide for NLU admission' },
    { href: '/exams/cat',          text: 'CAT guide — MBA + law dual qualification' },
    { href: '/papers/clat',                        text: 'Practice CLAT legal reasoning and comprehension papers' },
    { href: '/guides/how-to-choose-college-india', text: 'How to choose the right law school in India' },
    { href: '/careers/civil-services', text: 'Civil services IAS career roadmap India' },
    { href: '/careers/chartered-accountant', text: 'Chartered accountant CA career roadmap India' },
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
function buildRouteHtml(baseHtml, route, noindex = false, ssrBodyHtml = null) {
  // F4: honour noindex flag from PUBLIC_ROUTES (e.g. empty listing pages)
  const effectiveNoindex = noindex || (route.noindex === true) || Boolean(route.robots && route.robots.includes('noindex'));
  const canonical = route.canonicalUrl || (route.path === '/' ? BASE_URL + '/' : BASE_URL + route.path);
  const candidateOgRel = route.ogImage ? route.ogImage.replace(BASE_URL, '') : '';
  const ogImage = (route.ogImage && candidateOgRel && fs.existsSync(path.join(__dirname, 'public', candidateOgRel.replace(/^\/+/, ''))))
    ? route.ogImage
    : DEFAULT_OG_IMAGE;

  let out = baseHtml;

  // Strip any leftover AdSense tags and apply strict allow-list + host-gated + noindex policy
  out = applyAdsenseHeadPolicy(out, route.path, effectiveNoindex);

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
  const robotsDirective = route.robots || (effectiveNoindex ? 'noindex,follow' : null);
  if (robotsDirective) {
    out = out.replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/g, '');
    out = out.replace('</head>', `  <meta name="robots" content="${robotsDirective}" />\n</head>`);
  }

  // Inject page-specific JSON-LD schema into <head> (public pages only)
  out = out.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, '');
  if (!effectiveNoindex || (route.renderPublicBody && route.schema)) {
    let schemas = [];
    if (route.schema) {
      schemas = Array.isArray(route.schema) ? [...route.schema] : [route.schema];
    }
    // Condition: Non-home public pages must have BreadcrumbList schema
    if (route.path !== '/' && route.path !== '') {
      const hasBreadcrumb = schemas.some(s => s && s['@type'] === 'BreadcrumbList');
      if (!hasBreadcrumb) {
        const segments = route.path.split('/').filter(Boolean);
        const itemListElement = [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": `${BASE_URL}/`
          }
        ];
        let currentPath = '';
        for (let i = 0; i < segments.length; i++) {
          currentPath += '/' + segments[i];
          const isLast = (i === segments.length - 1);
          let segName = segments[i].replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
          if (isLast && route.title) {
            const cleanTitle = route.title.split('|')[0].split('-')[0].trim();
            if (cleanTitle) segName = cleanTitle;
          }
          itemListElement.push({
            "@type": "ListItem",
            "position": i + 2,
            "name": segName,
            "item": `${BASE_URL}${currentPath}`
          });
        }
        schemas.push({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          "itemListElement": itemListElement
        });
      }
    }
    // Truthful Structured Data policy:
    // Omit CollegeOrUniversity or EducationalOrganization markup when unverified/noindex or unpromoted
    if (effectiveNoindex || (!CF_INDEX_COLLEGES && !route.renderPublicBody)) {
      schemas = schemas.filter(s => {
        if (!s) return false;
        const type = s['@type'];
        if (Array.isArray(type)) {
          return !type.includes('CollegeOrUniversity') && !type.includes('EducationalOrganization');
        }
        return type !== 'CollegeOrUniversity' && type !== 'EducationalOrganization';
      });
    }
    // Strictly omit Event and JobPosting markup across the site
    schemas = schemas.filter(s => s && s['@type'] !== 'Event' && s['@type'] !== 'JobPosting');

    if (schemas.length > 0) {
      const schemaTags = schemas
        .map(s => `<script type="application/ld+json">${JSON.stringify(s, null, 2)}</script>`)
        .join('\n');
      out = out.replace('</head>', `${schemaTags}\n</head>`);
    }
  }


      // Injecting visible React SSR content inside #root
    let seoInjection = '';
    if (ssrBodyHtml) {
      seoInjection = ssrBodyHtml;
    } else if ((!effectiveNoindex || route.renderPublicBody) && (route.h1 || route.bodyContent)) {
      const h1Tag = route.h1 ? '<h1 style="font-size:32px;font-weight:700;color:#0f172a;margin-bottom:20px;line-height:1.25">' + route.h1 + '</h1>' : '';
      seoInjection = '<div data-cp-static-fallback="true" style="max-width:900px;margin:0 auto;padding:40px 16px 64px">' +
        h1Tag +
        '<div style="color:#334155;font-size:16px;line-height:1.75">' + (route.bodyContent || '') + '</div>' +
        '</div>';
    }
    if (seoInjection) {
        const rootOpen = out.indexOf('<div id="root">');
        if (rootOpen !== -1) {
          const scriptAfterRoot = out.indexOf('<script', rootOpen);
          const commentAfterRoot = out.indexOf('<!--', rootOpen);
          const navAfterRoot = out.indexOf('<nav id="seo-internal-links"', rootOpen);
          const candidates = [scriptAfterRoot, commentAfterRoot, navAfterRoot].filter(x => x > rootOpen);
          const endSearch = candidates.length > 0 ? Math.min(...candidates) : out.length;
          const rootClose = out.lastIndexOf('</div>', endSearch);
          if (rootClose > rootOpen) {
            out = out.substring(0, rootOpen) + `<div id="root">${seoInjection}</div>` + out.substring(rootClose + 6);
          } else {
            out = out.replace('<div id="root"></div>', `<div id="root">${seoInjection}</div>`);
          }
        }
      }

  // Inject static internal links nav before </body> (public pages only)
  // ANTI-CLOAKING: visible to all users, not hidden.
  if (!effectiveNoindex) {
    const staticNav = buildStaticLinksHtml(route.path);
    if (staticNav) {
      out = out.replace('</body>', `${staticNav}\n</body>`);
    }
  }

  return out;
}

// Load SSR pages if bundle exists
async function prerenderAll() {
  const [allowMod, noindexMod, slugMod] = await Promise.all([
    import('./src/seo/adAllowList.shared.mjs'),
    import('./src/seo/noindexOverrides.shared.mjs'),
    import('./src/seo/collegeSlug.shared.mjs'),
  ]);
  const normalizeCollegeSlug = slugMod.normalizeCollegeSlug;
  ADSENSE_CLIENT = allowMod.ADSENSE_CLIENT;
  isAdAllowedPath = allowMod.isAdAllowedPath;
  isAdsenseBuildEnabled = allowMod.isAdsenseBuildEnabled;
  isAdsEnabledFromEnv = allowMod.isAdsEnabledFromEnv;
  buildStaticAdsenseScriptTag = allowMod.buildStaticAdsenseScriptTag;
  console.log(`📢 AdSense build-time gate: ${isAdsenseBuildEnabled() ? 'ENABLED (Vercel / explicit flag)' : 'DISABLED (Firebase mirror / non-Vercel build)'}`);
  isReversibleNoindex = noindexMod.isReversibleNoindex;
  getReversibleRobotsDirective = noindexMod.getReversibleRobotsDirective;
  for (const route of PUBLIC_ROUTES) {
    if (Object.prototype.hasOwnProperty.call(noindexMod.REVERSIBLE_NOINDEX_FLAGS, route.path)) {
      route.noindex = isReversibleNoindex(route.path);
      route.robots = getReversibleRobotsDirective(route.path);
    }
  }
  let baseHtml = fs.readFileSync(indexPath, 'utf8');
  // Ensure baseHtml has a clean <div id="root"></div> in case postbuild is executed multiple times
  const rootIdx = baseHtml.indexOf('<div id="root">');
  if (rootIdx !== -1) {
    const scriptIdx = baseHtml.indexOf('<script', rootIdx);
    if (scriptIdx !== -1) {
      const lastDiv = baseHtml.lastIndexOf('</div>', scriptIdx);
      if (lastDiv > rootIdx) {
        baseHtml = baseHtml.slice(0, rootIdx) + '<div id="root"></div>' + baseHtml.slice(lastDiv + 6);
      }
    }
  }
  const ssrEntryMjs = path.join(ssrBuildDir, 'entry-server.mjs');
  let ssrPagesMap = new Map();
  let getSEOMetadata;
  let getExamHubJsonForPath;
  const { getPublicationPolicyForPath } = await import(
    require('url').pathToFileURL(path.join(__dirname, 'src/seo/publicationPolicy.shared.mjs')).href
  );

  if (fs.existsSync(ssrEntryMjs)) {
    try {
      const { pathToFileURL } = require('url');
      const ssrMod = await import(pathToFileURL(ssrEntryMjs).href);
      getSEOMetadata = ssrMod.getSEOMetadata;
      getExamHubJsonForPath = ssrMod.getExamHubJsonForPath;
      if (typeof ssrMod.renderAllPages === 'function') {
        const rendered = await ssrMod.renderAllPages();
        for (const p of rendered) {
          ssrPagesMap.set(p.path, p.bodyHtml);
        }
        console.log(`\n✅ Loaded ${ssrPagesMap.size} SSR pages from ${ssrEntryMjs}`);
      }
    } catch (err) {
      console.warn('⚠️  Could not import SSR bundle:', err.message);
    }
  } else {
    console.warn('\n⚠️  SSR bundle not found at', ssrEntryMjs);
  }

  // Skip routes owned by permanent 301 redirects (e.g. /privacy -> /privacy-policy)
  const redirects = new Set(require('./vercel.json').redirects.filter(r => !r.has).map(r => r.source));
  const stalePrivacyDir = path.join(buildDir, 'privacy');
  if (fs.existsSync(stalePrivacyDir)) {
    fs.rmSync(stalePrivacyDir, { recursive: true, force: true });
  }

  // Generate public route HTML files
  for (const route of PUBLIC_ROUTES) {
    if (route.path === '/' || redirects.has(route.path)) continue; // root & 301-redirected paths handled separately

    // Sync title, description, ogType, and schema with seoConfig.ts where canonical matches
    const ssrBody = ssrPagesMap.get(route.path);
    const dynamicMeta = getSEOMetadata ? getSEOMetadata(route.path) : null;
    const effectiveRoute = syncRouteWithDynamicMeta(route, dynamicMeta);

    if (route.path === '/colleges') {
      // Serve /colleges via _prerendered/colleges.html (+ _prerendered/colleges-noindex.html for query filters)
      // so Vercel query-parameter rewrites are never bypassed by build/colleges/index.html on disk.
      const prerenderedDir = path.join(buildDir, '_prerendered');
      fs.mkdirSync(prerenderedDir, { recursive: true });
      const collegesIndexableHtml = buildRouteHtml(baseHtml, effectiveRoute, false, ssrBody);
      const collegesNoindexHtml = buildRouteHtml(
        baseHtml,
        { ...effectiveRoute, robots: 'noindex, follow', noindex: true },
        true,
        ssrBody
      );
      fs.writeFileSync(path.join(prerenderedDir, 'colleges.html'), collegesIndexableHtml);
      fs.writeFileSync(path.join(prerenderedDir, 'colleges-noindex.html'), collegesNoindexHtml);
      const legacyCollegesIndex = path.join(buildDir, 'colleges', 'index.html');
      if (fs.existsSync(legacyCollegesIndex)) {
        fs.unlinkSync(legacyCollegesIndex);
      }
      const wordCount = (ssrBody || route.bodyContent || '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
      console.log(`  ✅ Generated: build/_prerendered/colleges.html + colleges-noindex.html (${wordCount} words)`);
      continue;
    }

    const routeDir = path.join(buildDir, route.path);
    fs.mkdirSync(routeDir, { recursive: true });
    let routeHtml = buildRouteHtml(baseHtml, effectiveRoute, false, ssrBody);
    if (route.path.startsWith('/exams/') && typeof getExamHubJsonForPath === 'function') {
      const rawExamJson = await getExamHubJsonForPath(route.path);
      if (rawExamJson) {
        const safeExamJson = rawExamJson.replace(/<\/script/gi, '<\\/script');
        routeHtml = routeHtml.replace(
          '</head>',
          `  <script id="__cp-exam-hub-json" type="application/json">${safeExamJson}</script>\n</head>`
        );
      }
    }
    fs.writeFileSync(path.join(routeDir, 'index.html'), routeHtml);
    const wordCount = (ssrBody || route.bodyContent || '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
    console.log(`  ✅ Generated: build${route.path}/index.html (${wordCount} words)   "${route.title}"`);
  }

  // Generate additional SSR pages (paper categories and note streams)
  const publicRoutePaths = new Set(PUBLIC_ROUTES.map(r => r.path));
  for (const [rPath, bodyHtml] of ssrPagesMap.entries()) {
    if (!publicRoutePaths.has(rPath) && (rPath.startsWith('/papers/') || rPath.startsWith('/notes/'))) {
      const routeDir = path.join(buildDir, rPath);
      fs.mkdirSync(routeDir, { recursive: true });
      const slugUpper = rPath.split('/').pop().toUpperCase();
      const isUpload = rPath === '/notes/upload';
      const routeTitle = isUpload
        ? 'Contribute Study Notes & Guidelines | CareerPilot'
        : rPath.startsWith('/papers/')
          ? `${slugUpper} Previous Year Papers | CareerPilot`
          : `${slugUpper} Handwritten Notes | CareerPilot`;
      const routeDesc = isUpload
        ? 'Learn how students can contribute original handwritten notes and study summaries with attribution and copyright compliance.'
        : `Explore structured ${slugUpper} exam patterns, reference paper listings, and study resources on CareerPilot.`;
      const routeHtml = buildRouteHtml(baseHtml, { path: rPath, title: routeTitle, description: routeDesc, robots: 'noindex,follow' }, true, bodyHtml);
      fs.writeFileSync(path.join(routeDir, 'index.html'), routeHtml);
      const wordCount = bodyHtml.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
      console.log(`  ✅ Generated: build${rPath}/index.html (${wordCount} words)`);
    }
  }

  // Generate noindex HTML files for protected routes (with SSR body when available to avoid hydration mismatch)
  for (const route of NOINDEX_ROUTES) {
    const routeDir = path.join(buildDir, route.path);
    fs.mkdirSync(routeDir, { recursive: true });
    const ssrNoindexBody = ssrPagesMap.get(route.path) || null;
    const routeHtml = buildRouteHtml(baseHtml, route, true, ssrNoindexBody);
    fs.writeFileSync(path.join(routeDir, 'index.html'), routeHtml);
    console.log(`  🔒 Generated noindex: build${route.path}/index.html`);
  }

  // Update root index.html
  const rawRootRoute = PUBLIC_ROUTES.find(r => r.path === '/');
  const rootMeta = getSEOMetadata ? getSEOMetadata('/') : null;
  const rootRoute = syncRouteWithDynamicMeta(rawRootRoute, rootMeta);
  const rootSsrBody = ssrPagesMap.get('/');
  const rootHtml = buildRouteHtml(baseHtml, rootRoute, false, rootSsrBody);
  fs.writeFileSync(indexPath, rootHtml);
  const rootWords = (rootSsrBody || rootRoute.bodyContent || '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  console.log(`  ✅ Updated root: build/index.html (${rootWords} words)   "${rootRoute.title}"`);

  // Condition 1: Generate build/spa-noindex.html for non-prerendered rewrites (never emit hardcoded homepage canonical)
  const spaNoindexPath = path.join(buildDir, 'spa-noindex.html');
  let spaNoindexHtml = baseHtml;
  spaNoindexHtml = stripAdsenseScripts(spaNoindexHtml);
  spaNoindexHtml = spaNoindexHtml.replace(/<meta\s+name="google-adsense-account"[^>]*>\s*/g, '');
  spaNoindexHtml = spaNoindexHtml.replace(/<link\s+rel=["']canonical["'][^>]*>\s*/gi, '');
  spaNoindexHtml = spaNoindexHtml.replace(/<meta\s+name=["']description["'][^>]*>\s*/gi, '');
  spaNoindexHtml = spaNoindexHtml.replace(/<meta\s+property=["']og:(?:title|description|url)["'][^>]*>\s*/gi, '');
  spaNoindexHtml = spaNoindexHtml.replace(/<meta\s+name=["']twitter:(?:title|description)["'][^>]*>\s*/gi, '');
  spaNoindexHtml = spaNoindexHtml.replace(/<script\s+type=["']application\/ld\+json["']>[\s\S]*?<\/script>\s*/gi, '');
  spaNoindexHtml = spaNoindexHtml.replace(/<title>[^<]*<\/title>/, '<title>CareerPilot Resource Directory</title>');
  spaNoindexHtml = spaNoindexHtml.replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/g, '');
  spaNoindexHtml = spaNoindexHtml.replace('</head>', '  <meta name="robots" content="noindex, follow" />\n</head>');
  fs.writeFileSync(spaNoindexPath, spaNoindexHtml, 'utf8');
  console.log('  🔒 Generated fallback: build/spa-noindex.html (noindex,follow, no homepage canonical)');

  // Pre-render all 36 Indian States/UTs + 6 popular streams (252 noindex, follow files)
  const INDIAN_STATES_UTS_LIST = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar',
    'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana',
    'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala',
    'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
    'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
    'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
    'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
    'Andaman and Nicobar Islands', 'Chandigarh',
    'Dadra and Nagar Haveli and Daman and Diu',
    'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
  ];
  const POPULAR_STREAMS_LIST = [
    { label: 'Engineering', slug: 'engineering' },
    { label: 'Medical', slug: 'medical' },
    { label: 'Management', slug: 'management' },
    { label: 'Arts & Science', slug: 'arts-and-science' },
    { label: 'Sciences', slug: 'sciences' },
    { label: 'Commerce', slug: 'commerce' },
  ];
  const existingPublicPaths = new Set(PUBLIC_ROUTES.map(r => r.path));
  let stateStreamFilesGenerated = 0;
  for (const stateLabel of INDIAN_STATES_UTS_LIST) {
    const stateSlug = stateLabel.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    const statePath = `/colleges/state/${stateSlug}`;
    if (!existingPublicPaths.has(statePath)) {
      const stateDir = path.join(buildDir, 'colleges', 'state', stateSlug);
      fs.mkdirSync(stateDir, { recursive: true });
      const stateRoute = {
        path: statePath,
        title: `Colleges in ${stateLabel} | CareerPilot`,
        description: `Browse AISHE-listed colleges and universities in ${stateLabel} with available NIRF rankings on CareerPilot.`,
        h1: `Colleges & Universities in ${stateLabel}`,
        robots: 'noindex, follow',
        noindex: true,
        renderPublicBody: true,
        bodyContent: `<p>Explore AISHE-listed higher education institutions across ${stateLabel}. Audited fee, cutoff, and placement details appear wherever published by statutory portals.</p><p><a href="/colleges">Back to All-India College Finder</a></p>`
      };
      fs.writeFileSync(path.join(stateDir, 'index.html'), buildRouteHtml(baseHtml, stateRoute, true));
      stateStreamFilesGenerated++;
    }
    for (const streamItem of POPULAR_STREAMS_LIST) {
      const streamPath = `/colleges/state/${stateSlug}/${streamItem.slug}`;
      const streamDir = path.join(buildDir, 'colleges', 'state', stateSlug, streamItem.slug);
      fs.mkdirSync(streamDir, { recursive: true });
      const streamRoute = {
        path: streamPath,
        title: `${streamItem.label} Colleges in ${stateLabel} | CareerPilot`,
        description: `Browse AISHE-listed ${streamItem.label} colleges in ${stateLabel} with available NIRF rankings on CareerPilot.`,
        h1: `${streamItem.label} Colleges in ${stateLabel}`,
        robots: 'noindex, follow',
        noindex: true,
        renderPublicBody: true,
        bodyContent: `<p>Explore AISHE-listed ${streamItem.label} colleges in ${stateLabel}. Fee, cutoff, and placement records are displayed wherever published by statutory portals.</p><p><a href="${statePath}">All colleges in ${stateLabel}</a> &bull; <a href="/colleges">All-India College Finder</a></p>`
      };
      fs.writeFileSync(path.join(streamDir, 'index.html'), buildRouteHtml(baseHtml, streamRoute, true));
      stateStreamFilesGenerated++;
    }
  }
  console.log(`  🏫 Generated ${stateStreamFilesGenerated} state/stream directory shells (36 states x 6 streams, noindex, follow)`);

  // Ensure /notes/engineeringcse also has a static noindex, follow HTML shell
  const cseNotesDir = path.join(buildDir, 'notes', 'engineeringcse');
  fs.mkdirSync(cseNotesDir, { recursive: true });
  fs.writeFileSync(
    path.join(cseNotesDir, 'index.html'),
    buildRouteHtml(baseHtml, {
      path: '/notes/engineeringcse',
      title: 'Engineering & CSE Handwritten Notes | CareerPilot',
      description: 'Browse Engineering and Computer Science (CSE) handwritten notes shared by students on CareerPilot.',
      robots: 'noindex, follow',
      noindex: true
    }, true)
  );

  const { publishedCollege } = await import('./src/seo/collegePublication.mjs');
  const colleges = require('./src/data/indexable-colleges.json');
  const ready = [];
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);
  for (const college of colleges) {
    const { slug: rawSlug, directory } = college;
    const slug = normalizeCollegeSlug(rawSlug);
    if (!/^[a-z0-9-]+$/.test(slug)) throw new Error('Invalid college route in snapshot: ' + rawSlug);
    const profile = publishedCollege(slug, CF_INDEX_COLLEGES);
    if (profile && (!directory || profile.directoryId !== directory.aishe_code || profile.name !== college.name)) {
      throw new Error('Published college does not match directory identity: ' + slug);
    }
    const routePath = '/colleges/' + slug;
    const name = directory ? college.name : 'College directory record';
    const reference = directory?.aishe_code || slug;
    const formattedState = directory?.state
      ? directory.state.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())
      : '';
    const location = directory && [directory.district, formattedState].filter(Boolean).join(', ');
    const facts = directory ? [
      ['AISHE code', reference], ['Institution category', directory.institution_category],
      ['District and state', location], ['Year established', directory.year_established],
      ['NIRF rank and year', directory.latest_nirf_rank && directory.latest_nirf_year
        ? directory.latest_nirf_rank + ' (' + directory.latest_nirf_year + ')' : null]
    ] : [];
    const body = '<nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/colleges">Colleges</a> / ' + escape(name) + '</nav>'
      + '<dl>' + facts.filter(([,value]) => value).map(([label,value]) =>
        '<dt>' + label + '</dt><dd>' + escape(value) + '</dd>').join('') + '</dl>'
      + (profile ? '<p>' + escape(profile.admissionFact) + ' <a href="' + escape(profile.sourceUrl)
        + '">Official admissions source</a>. Source checked ' + escape(profile.verifiedOn) + '.</p>'
        : '<p>' + (directory ? 'Course, fee and round-specific cutoff records are awaiting verification.'
          : 'This profile is awaiting a match to an active directory record.') + '</p>')
      + '<p><a href="/colleges/data-and-methods">How CareerPilot checks college data</a> · <a href="/colleges/verify">Verify an institution</a></p>';
    let collegeTitle = `${name} · ${reference} | CareerPilot`;
    if (collegeTitle.length > 65) {
      collegeTitle = `${name} | CareerPilot`;
      if (collegeTitle.length > 65) {
        const maxLen = 65 - '… | CareerPilot'.length;
        collegeTitle = `${name.slice(0, maxLen).trim()}… | CareerPilot`;
      }
    }
    let collegeDesc = directory
      ? `${name} in ${location}. Reference ${reference}. Institutional facts and data sources.`
      : `Check college directory record ${slug} and search by registered name.`;
    if (collegeDesc.length > 155) {
      const maxDesc = 155 - '…'.length;
      collegeDesc = collegeDesc.slice(0, maxDesc).trim() + '…';
    }
    const route = {
      path: routePath, title: escape(collegeTitle),
      description: escape(collegeDesc),
      h1: escape(name), renderPublicBody: true, bodyContent: body,
      robots: profile ? 'index, follow' : 'noindex, follow',
      schema: directory ? { '@context': 'https://schema.org', '@type': 'CollegeOrUniversity', name,
        identifier: reference, url: BASE_URL + routePath,
        address: { '@type': 'PostalAddress', addressRegion: directory.state, addressCountry: 'IN' } } : undefined
    };
    const dir = path.join(buildDir, 'colleges', slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), buildRouteHtml(baseHtml, route));
    if (profile) ready.push({ path: routePath, date: profile.verifiedOn });
  }

  // Legacy sitemap endpoints remain valid EMPTY <urlset> XML files when between publication tranches.
  const { writeUrlset } = require('./scripts/sitemap-hygiene.cjs');
  const namespace = 'http://www.sitemaps.org/schemas/sitemap/0.9';
  const child = 'sitemaps/colleges-1.xml';
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  fs.mkdirSync(path.join(buildDir, 'sitemaps'), { recursive: true });
  writeUrlset(path.join(buildDir, child), ready.map(row => ({ pathname: row.path, lastmod: row.date })));
  if (ready.length) {
    fs.writeFileSync(path.join(buildDir, 'sitemap-colleges.xml'), xml + '<sitemapindex xmlns="' + namespace + '">\n  <sitemap><loc>' + BASE_URL + '/' + child + '</loc></sitemap>\n</sitemapindex>\n');
  } else {
    writeUrlset(path.join(buildDir, 'sitemap-colleges.xml'), []);
  }
  const robots = fs.readFileSync(path.join(__dirname, 'public/robots.txt'), 'utf8').trimEnd();
  fs.writeFileSync(path.join(buildDir, 'robots.txt'), robots + (ready.length ? '\nSitemap: ' + BASE_URL + '/sitemap-colleges.xml' : '') + '\n');
  console.log('College profiles rendered:', colleges.length, 'approved for discovery:', ready.length);

  console.log('\n✅ SEO prerendering complete! Static HTML generated for all public routes.\n');

  // Prerender guides using SSR if available or markdown fallback
  prerenderGuides(baseHtml, ssrPagesMap, getSEOMetadata);
  if (!getSEOMetadata) throw new Error('SEO metadata unavailable in SSR build');

  const {
    computeRootHashFromHtml,
    resolveSitemapLastmod,
    parseSitemapLastmodMap,
    validateSitemapDates,
    stableStringify,
  } = require('./scripts/content-hash.cjs');
  const datesPath = path.join(__dirname, 'src/seo/content-dates.json');
  const hashesPath = path.join(__dirname, 'src/seo/content-hashes.json');
  const committedSitemapPath = path.join(__dirname, 'public/sitemap.xml');
  const dates = fs.existsSync(datesPath) ? JSON.parse(fs.readFileSync(datesPath, 'utf8')) : {};
  const prevHashes = fs.existsSync(hashesPath) ? JSON.parse(fs.readFileSync(hashesPath, 'utf8')) : {};
  const committedSitemapDates = fs.existsSync(committedSitemapPath)
    ? parseSitemapLastmodMap(fs.readFileSync(committedSitemapPath, 'utf8'))
    : {};
  const nextHashes = { ...prevHashes };
  const nextDates = { ...dates };
  const updateManifest = process.env.UPDATE_CONTENT_HASHES === '1';
  const explicitChangeDate = process.env.CONTENT_CHANGE_DATE || null;

  function computeRootHash(routePath) {
    const htmlFile = routePath === '/'
      ? path.join(buildDir, 'index.html')
      : routePath === '/colleges'
        ? path.join(buildDir, '_prerendered', 'colleges.html')
        : path.join(buildDir, routePath.slice(1), 'index.html');
    if (!fs.existsSync(htmlFile)) return null;
    return computeRootHashFromHtml(fs.readFileSync(htmlFile, 'utf8'));
  }

  const entries = [];
  let hashChangedCount = 0;
  for (const route of PUBLIC_ROUTES) {
    const meta = getSEOMetadata(route.path);
    const isNoindex = Boolean(route.noindex || /noindex/.test(route.robots || '') || /noindex/.test(meta.robots || ''));
    const policy = getPublicationPolicyForPath(route.path, {
      isInDefaultSitemap: !route.sitemapCandidateOnly && !isNoindex,
      isIntentionalNoindex: isNoindex,
      allowSitemapExpansion: ALLOW_SITEMAP_EXPANSION,
    });
    if (
      redirects.has(route.path) ||
      isNoindex ||
      !policy.allowSitemapInclusion
    ) continue;
    if (meta.canonicalUrl !== BASE_URL + route.path) continue;
    const currentHash = computeRootHash(route.path);
    const lastmod = resolveSitemapLastmod({
      currentHash,
      prevHash: prevHashes[route.path],
      recordedDate: dates[route.path],
      committedLastmod: committedSitemapDates[route.path],
      routeLastModified: route.lastModified,
      updateManifest,
      explicitChangeDate,
    });
    if (currentHash && prevHashes[route.path] !== currentHash) {
      hashChangedCount++;
    }
    if (currentHash) nextHashes[route.path] = currentHash;
    if (lastmod) nextDates[route.path] = lastmod;
    entries.push({ pathname: route.path, lastmod });
  }
  validateSitemapDates(entries);
  if (updateManifest) {
    fs.writeFileSync(hashesPath, stableStringify(nextHashes), 'utf8');
    fs.writeFileSync(datesPath, stableStringify(nextDates), 'utf8');
    console.log(`Updated content-hashes.json & content-dates.json (${hashChangedCount} changed/new routes).`);
  }
  writeUrlset(path.join(buildDir, 'sitemap.xml'), entries);
  for (const section of ['jobs', 'teachers', 'accommodation']) {
    writeUrlset(path.join(buildDir, 'sitemap-' + section + '.xml'), []);
  }

}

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
    metaTitle:     getStr('metaTitle'),
    slug:          getStr('slug'),
    category:      getStr('category'),
    description:   getStr('description'),
    datePublished: getStr('datePublished'),
    dateModified:  getStr('dateModified'),
    verifiedOn:    getStr('verifiedOn'),
    author:        getStr('author'),
    status,
    content,
  };
}

// ── buildGuideHtml: inject title/meta/schema + body into app-shell ────────
function buildGuideHtml(baseHtml, opts) {
  const {
    routePath, title, description, datePublished, dateModified,
    author, category, bodyHtml, schemaType, robots, customSchemas,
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

  // Robots directive for guide / category pages
  const robotsDirective = robots || (routePath.startsWith('/guides/category/') ? 'noindex, follow' : null);
  const effectiveGuideNoindex = Boolean((robotsDirective && robotsDirective.includes('noindex')) || routePath.startsWith('/guides/category/'));
  out = applyAdsenseHeadPolicy(out, routePath, effectiveGuideNoindex);
  if (robotsDirective) {
    out = out.replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/g, '');
    out = out.replace('</head>', `  <meta name="robots" content="${robotsDirective}" />\n</head>`);
  }

  if (Array.isArray(customSchemas) && customSchemas.length > 0) {
    out = out.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, '');
    const schemaTags = customSchemas
      .map(s => `<script type="application/ld+json">${JSON.stringify(s, null, 2)}</script>`)
      .join('\n');
    out = out.replace('</head>', `${schemaTags}\n</head>`);
    const fullBody = (bodyHtml && bodyHtml.includes('min-h-screen'))
      ? bodyHtml
      : `<div style="max-width:900px;margin:0 auto;padding:24px 16px 48px">${bodyHtml}</div>`;
    const rootOpen = out.indexOf('<div id="root">');
    if (rootOpen !== -1) {
      const scriptAfterRoot = out.indexOf('<script', rootOpen);
      const commentAfterRoot = out.indexOf('<!--', rootOpen);
      const navAfterRoot = out.indexOf('<nav id="seo-internal-links"', rootOpen);
      const candidates = [scriptAfterRoot, commentAfterRoot, navAfterRoot].filter(x => x > rootOpen);
      const endSearch = candidates.length > 0 ? Math.min(...candidates) : out.length;
      const rootClose = out.lastIndexOf('</div>', endSearch);
      if (rootClose > rootOpen) {
        out = out.substring(0, rootOpen) + `<div id="root">${fullBody}</div>` + out.substring(rootClose + 6);
      } else {
        out = out.replace('<div id="root"></div>', `<div id="root">${fullBody}</div>`);
      }
    }
    return out;
  }

  // JSON-LD schema
  const schema = schemaType === 'Article' ? {
    '@context': 'https://schema.org',
    '@type': 'Article',
    'headline': title,
    'description': description,
    'datePublished': datePublished || '',
    'dateModified': dateModified || datePublished || '',
    'author': { '@type': 'Organization', 'name': author || 'CareerPilot Editorial Team', 'url': BASE_URL },
    'publisher': { '@type': 'Organization', 'name': 'CareerPilot', 'url': BASE_URL, 'logo': { '@type': 'ImageObject', 'url': `${BASE_URL}/logo192.png` } },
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
      ...(category ? [{ '@type': 'ListItem', 'position': 3, 'name': category, 'item': `${BASE_URL}/guides/category/${slugifyGuideCategory(category)}` }] : []),
      ...(schemaType === 'Article' ? [{ '@type': 'ListItem', 'position': category ? 4 : 3, 'name': title, 'item': canonical }] : []),
    ],
  };

  const schemaTags = [
    `<script type="application/ld+json">${JSON.stringify(schema, null, 2)}</script>`,
    `<script type="application/ld+json">${JSON.stringify(breadcrumb, null, 2)}</script>`,
  ].join('\n');
  out = out.replace('</head>', `${schemaTags}\n</head>`);

  // Inject real body into #root — replaces app-shell placeholder
  const fullBody = (bodyHtml && bodyHtml.includes('min-h-screen'))
    ? bodyHtml
    : `<div style="max-width:900px;margin:0 auto;padding:24px 16px 48px">${bodyHtml}</div>`;
  const rootOpen = out.indexOf('<div id="root">');
  if (rootOpen !== -1) {
    const scriptAfterRoot = out.indexOf('<script', rootOpen);
    const commentAfterRoot = out.indexOf('<!--', rootOpen);
    const navAfterRoot = out.indexOf('<nav id="seo-internal-links"', rootOpen);
    const candidates = [scriptAfterRoot, commentAfterRoot, navAfterRoot].filter(x => x > rootOpen);
    const endSearch = candidates.length > 0 ? Math.min(...candidates) : out.length;
    const rootClose = out.lastIndexOf('</div>', endSearch);
    if (rootClose > rootOpen) {
      out = out.substring(0, rootOpen) + `<div id="root">${fullBody}</div>` + out.substring(rootClose + 6);
    } else {
      out = out.replace('<div id="root"></div>', `<div id="root">${fullBody}</div>`);
    }
  }

  return out;
}

// ── MAIN PRERENDERING LOGIC FOR GUIDES ─────────────────────────────────────
const ARTICLES_SRC_DIR = path.join(__dirname, 'src', 'content', 'guides', 'articles');

function prerenderGuides(baseHtml, ssrPagesMap, getSEOMetadata) {
  if (ssrPagesMap && ssrPagesMap.size > 0 && ssrPagesMap.has('/guides')) {
    console.log('\n🔄 Prerendering guide pages (SSR via React renderToStaticMarkup)...');
    try {
      // Hub page
      const hubDir = path.join(buildDir, 'guides');
      fs.mkdirSync(hubDir, { recursive: true });
      const guidesMeta = getSEOMetadata ? getSEOMetadata('/guides') : null;
      const hubHtml = buildGuideHtml(baseHtml, {
        routePath: '/guides',
        title: (guidesMeta?.title && guidesMeta.title.length <= 65) ? guidesMeta.title : 'Career Guides for Indian Students | CareerPilot',
        description: (guidesMeta?.description && guidesMeta.description.length <= 155) ? guidesMeta.description : 'Comprehensive career guides covering stream selection, college admissions, exams, and career planning for Indian students.',
        bodyHtml: ssrPagesMap.get('/guides'),
        schemaType: 'WebPage',
        customSchemas: guidesMeta?.schema
      });
      fs.writeFileSync(path.join(hubDir, 'index.html'), hubHtml);
      console.log(`  ✅ SSR hub: build/guides/index.html`);

      // Published articles & category pages
      const articleFiles = fs.readdirSync(ARTICLES_SRC_DIR).filter(f => f.endsWith('.ts')).sort();
      const ssrCategories = new Set();
      let artCount = 0;
      for (const file of articleFiles) {
        const data = extractArticleTs(path.join(ARTICLES_SRC_DIR, file));
        if (!data || !data.slug) continue;
        if (data.category) ssrCategories.add(data.category);
        const artPath = `/guides/${data.slug}`;
        const ssrArtBody = ssrPagesMap.get(artPath) || markdownToHtml(data.content);
        const artDir = path.join(buildDir, 'guides', data.slug);
        fs.mkdirSync(artDir, { recursive: true });
        let artTitle = data.metaTitle ? `${data.metaTitle} | CareerPilot` : `${data.title} | CareerPilot`;
        if (artTitle.length > 65) {
          const maxBase = 65 - ' | CareerPilot'.length;
          artTitle = `${(data.metaTitle || data.title).slice(0, maxBase - 1).trim()}… | CareerPilot`;
        }
        let artDesc = data.description || '';
        if (artDesc.length > 155) {
          artDesc = artDesc.slice(0, 154).trim() + '…';
        }
        const seoMeta = getSEOMetadata ? getSEOMetadata(artPath) : null;
        const artHtml = buildGuideHtml(baseHtml, {
          routePath: artPath,
          title: artTitle,
          description: artDesc,
          datePublished: data.datePublished,
          dateModified: data.verifiedOn || data.dateModified,
          author: data.author,
          category: data.category,
          bodyHtml: ssrArtBody,
          schemaType: 'Article',
          customSchemas: seoMeta?.schema,
        });
        fs.writeFileSync(path.join(artDir, 'index.html'), artHtml);
        const wc = ssrArtBody.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
        console.log(`  ✅ SSR art: build${artPath}/index.html (~${wc} words)`);
        artCount++;
      }

      for (const catName of ssrCategories) {
        const catSlug = slugifyGuideCategory(catName);
        const catPath = `/guides/category/${catSlug}`;
        const catDir = path.join(buildDir, 'guides', 'category', catSlug);
        fs.mkdirSync(catDir, { recursive: true });
        const catSeo = getSEOMetadata ? getSEOMetadata(catPath) : null;
        const catHtml = buildGuideHtml(baseHtml, {
          routePath: catPath,
          title: catSeo?.title || `${catName} Guides | CareerPilot`,
          description: catSeo?.description || `Read our student guides on ${catName}.`,
          bodyHtml: ssrPagesMap.get(catPath) || `<p>Explore ${catName} guides on CareerPilot.</p>`,
          schemaType: 'WebPage',
          robots: 'noindex, follow',
          customSchemas: catSeo?.schema,
        });
        fs.writeFileSync(path.join(catDir, 'index.html'), catHtml);
        console.log(`  ✅ SSR cat: build${catPath}/index.html (noindex, follow)`);
      }

      console.log(`\n✅ Guide SSR complete: ${artCount} articles + ${ssrCategories.size} categories + 1 hub.\n`);
      return;
    } catch (ssrErr) {
      console.error('❌ SSR guide writing failed:', ssrErr.message);
      console.warn('   Falling back to inline markdown rendering...');
    }
  }

  console.warn('\n⚠️  Using inline markdown fallback for guide pages.');
  runMarkdownFallback(baseHtml);
}

function runMarkdownFallback(baseHtml) {
  console.log('\n🔄 Prerendering guide pages (inline markdown-to-HTML fallback)...');

  if (!fs.existsSync(ARTICLES_SRC_DIR)) {
    console.warn('⚠️  Articles source dir not found:', ARTICLES_SRC_DIR);
    return;
  }

  const articleFiles = fs.readdirSync(ARTICLES_SRC_DIR).filter(f => f.endsWith('.ts')).sort();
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
    'getting-first-internship': 'Step-by-step strategies for landing meaningful college internships through cold outreach, professional networking, technical portfolios, and established internship portals.',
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
      <p style="font-size:15px;line-height:1.7;color:#475569">Whether you are deciding which subject stream to choose after Class 10, evaluating engineering and medical colleges across India, or preparing for your first off-campus internship interview, our structured guides offer actionable checklists and practical steps.</p>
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
    const catSlug = slugifyGuideCategory(cat);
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
      robots: 'noindex, follow',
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
    const catSlug = slugifyGuideCategory(art.category);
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
      ${art.verifiedOn ? `Last reviewed: ${art.verifiedOn}` : `Last updated: ${art.dateModified || art.datePublished || ''}`}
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

    let artTitle = art.metaTitle ? `${art.metaTitle} | CareerPilot` : `${art.title} | CareerPilot`;
    if (artTitle.length > 65) {
      const maxBase = 65 - ' | CareerPilot'.length;
      artTitle = `${(art.metaTitle || art.title).slice(0, maxBase - 1).trim()}… | CareerPilot`;
    }
    let artDesc = art.description || '';
    if (artDesc.length > 155) {
      artDesc = artDesc.slice(0, 154).trim() + '…';
    }
    const artHtml = buildGuideHtml(baseHtml, {
      routePath: `/guides/${art.slug}`,
      title: artTitle,
      description: artDesc,
      datePublished: art.datePublished,
      dateModified: art.verifiedOn || art.dateModified,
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


// Start prerendering

function generateBuildInfo(outDir) {
  let commitSha = process.env.VERCEL_GIT_COMMIT_SHA;
  let commitRef = process.env.VERCEL_GIT_COMMIT_REF;

  if (!commitSha) {
    try {
      const { execSync } = require('child_process');
      commitSha = execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim();
    } catch (e) {
      commitSha = 'unknown';
    }
  }

  if (!commitRef) {
    try {
      const { execSync } = require('child_process');
      commitRef = execSync('git rev-parse --abbrev-ref HEAD', { encoding: 'utf8' }).trim();
    } catch (e) {
      commitRef = 'unknown';
    }
  }

  const info = {
    commitSha,
    commitRef,
    buildTime: new Date().toISOString(),
    nodeVersion: process.version,
    platform: process.platform
  };

  const infoPath = path.join(outDir, 'build-info.json');
  fs.writeFileSync(infoPath, JSON.stringify(info, null, 2), 'utf8');
  console.log(`  ✅ Generated: build/build-info.json (SHA: ${commitSha}, Ref: ${commitRef})`);
}

prerenderAll()
  .then(() => require('./scripts/sitemap-hygiene.cjs').verifySitemaps(buildDir))
  .then(() => generateBuildInfo(buildDir))
  .catch(err => { console.error('Postbuild fatal error:', err); process.exit(1); });
