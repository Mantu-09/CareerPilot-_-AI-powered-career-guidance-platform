import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { 
  GitCommit, 
  Sparkles, 
  ShieldCheck, 
  Layers, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  ArrowRight,
  Code,
  Tag,
  ExternalLink
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';

interface ReleaseItem {
  version: string;
  date: string;
  tag: 'Major' | 'Feature' | 'Improvement' | 'Security';
  title: string;
  description: string;
  highlights: string[];
}

const RELEASES: ReleaseItem[] = [
  {
    version: 'v2.4.0',
    date: 'November 2026',
    tag: 'Major',
    title: 'Entrance Exam Intelligence Hubs & Comprehensive Career Roadmaps',
    description: 'A major platform expansion introducing 16 exhaustive knowledge hubs, rebalanced site-wide link architecture, community paper requests, and full structured data compliance.',
    highlights: [
      '10 Comprehensive Exam Hubs: JEE Main, JEE Advanced, NEET UG, UPSC CSE, CAT, GATE, CUET UG, CLAT, BITSAT, and WBJEE with syllabus breakdowns, marking schemes, and official archives.',
      '6 Authoritative Career Roadmaps: Complete education-to-career blueprints for Software Engineering, Data Science, Medical MBBS, Civil Services IAS, Chartered Accountancy, and Corporate Law.',
      'Rebalanced Global Architecture: Global mega-menu and 5-column footer ensuring 100% of sitemap URLs are reachable in ≤ 2 clicks from the homepage.',
      'Community Paper Request Board: Dedicated portal for students to request previous year question papers across streams and track procurement status.',
      'Schema.org BreadcrumbList: 100% verified structured data markup across all non-root routes to guarantee rich SERP breadcrumb display.'
    ]
  },
  {
    version: 'v2.3.0',
    date: 'October 2026',
    tag: 'Feature',
    title: 'Admission Predictor Calibration & Institutional Transparency Portal',
    description: 'Released the CareerPilot Neutrality Charter and open provenance documentation for our Bayesian admission predictor model.',
    highlights: [
      'Neutrality Charter: Formal public commitment that college recommendations and rank predictors are never sold or manipulated through commercial sponsorship.',
      'Predictor Methodology: Transparent documentation of Bayesian shrinkage algorithms and monotonicity guarantees on 5 years of JoSAA and MCC data.',
      'Institutional Data Verification: Open registry cross-referencing NIRF, AISHE, and UGC government records for college authenticity.'
    ]
  },
  {
    version: 'v2.2.0',
    date: 'August 2026',
    tag: 'Improvement',
    title: 'Student Accommodation Directory & Handwritten Notes Archive',
    description: 'Expanded campus utility features to support students relocating to major university clusters across India.',
    highlights: [
      'Campus PG & Hostel Directory: Curated listings near university campuses with verified landlord contacts and student amenities.',
      'Handwritten Notes Repository: Peer-shared study materials categorized by university subject, semester, and engineering stream.'
    ]
  },
  {
    version: 'v2.1.0',
    date: 'June 2026',
    tag: 'Feature',
    title: 'AI Career Guidance Chatbot & Personalized Study Planner',
    description: 'Launched our conversational AI career counseling interface to guide students through Class 10/12 stream dilemmas.',
    highlights: [
      'AI Career Guidance: Fast, context-aware chatbot trained on Indian academic streams, eligibility criteria, and job market benchmarks.',
      'Personalized Study Planner: Interactive exam countdown timer and milestone planner for competitive entrance tests.'
    ]
  },
  {
    version: 'v2.0.0',
    date: 'May 2026',
    tag: 'Major',
    title: 'React 18 SSR Architecture & National College Directory Migration',
    description: 'Complete codebase refactor to React 18, Vite static site rendering, and Supabase PostgreSQL with 71,000+ cataloged institutions.',
    highlights: [
      'Performance Optimization: Sub-second initial page load via build-time static HTML prerendering and Vercel Edge caching.',
      'Higher Education Registry: Scalable PostgreSQL database with 71,000+ accredited Indian colleges, NIRF ranks, and verified coordinates.'
    ]
  },
  {
    version: 'v1.0.0',
    date: 'January 2025',
    tag: 'Major',
    title: 'CareerPilot Initial Prototype Launch',
    description: 'Initial prototype built by Mantu Kumar from Lovely Professional University to help peer students navigate college options.',
    highlights: [
      'Original college search and basic aptitude assessment quiz.',
      'Foundation for free, student-first educational guidance.'
    ]
  }
];

export const ChangelogPage: React.FC = () => {
  const [selectedTag, setSelectedTag] = useState<string>('All');

  const filteredReleases = selectedTag === 'All' 
    ? RELEASES 
    : RELEASES.filter(r => r.tag === selectedTag);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 pb-16">
      <Helmet>
        <title>Changelog & Product Updates | CareerPilot</title>
        <meta
          name="description"
          content="Explore the official release history, feature updates, and public product roadmap for CareerPilot — India's student-first career guidance platform."
        />
        <link rel="canonical" href="https://careerpilot.software/changelog" />
      </Helmet>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-100 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 rounded-full text-xs font-bold uppercase tracking-wider mb-4">
            <GitCommit className="w-4 h-4" />
            Product Freshness & Provenance
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-4">
            Platform Changelog & Release Notes
          </h1>
          <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed max-w-2xl mx-auto">
            A transparent, verifiable record of every major feature release, architectural upgrade, and data milestone shipped on CareerPilot.
          </p>
        </header>

        {/* Filter Bar */}
        <div className="flex items-center justify-center gap-2 mb-10 overflow-x-auto pb-2">
          {['All', 'Major', 'Feature', 'Improvement'].map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                selectedTag === tag
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-750'
              }`}
            >
              {tag} Releases
            </button>
          ))}
        </div>

        {/* Release Timeline */}
        <div className="relative border-l-2 border-primary-200 dark:border-primary-900/60 ml-4 sm:ml-8 space-y-12">
          {filteredReleases.map((release, index) => (
            <div key={release.version} className="relative pl-6 sm:pl-8">
              {/* Timeline Dot */}
              <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-primary-600 border-4 border-white dark:border-gray-900 shadow"></div>

              {/* Release Card */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 sm:p-8 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-lg font-black text-gray-900 dark:text-white">
                      {release.version}
                    </span>
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      release.tag === 'Major'
                        ? 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                        : release.tag === 'Feature'
                        ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                        : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                    }`}>
                      {release.tag}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 font-medium">
                    <Clock className="w-3.5 h-3.5" />
                    {release.date}
                  </div>
                </div>

                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  {release.title}
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                  {release.description}
                </p>

                <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-gray-700/60">
                  <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                    Key Deliverables
                  </div>
                  {release.highlights.map((highlight, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-700 dark:text-gray-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                      <span>{highlight}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Public Roadmap Banner */}
        <section className="mt-16 bg-gradient-to-br from-indigo-50 to-primary-100 dark:from-gray-800 dark:to-gray-850 rounded-2xl p-8 border border-indigo-200 dark:border-gray-700">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-700 dark:text-primary-300 uppercase tracking-wider mb-1">
                <Calendar className="w-4 h-4" />
                Next Quarter Focus
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                Upcoming in Q1 2027: JoSAA Simulation & State CET Predictors
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 max-w-xl">
                We are currently engineering round-wise JoSAA opening and closing rank calculators alongside dedicated state CET portals for KCET, MHT CET, and WBJEE.
              </p>
            </div>
            <Link
              to="/about"
              className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-semibold inline-flex items-center gap-2 flex-shrink-0 shadow-sm transition-colors"
            >
              Meet the Founder
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ChangelogPage;
