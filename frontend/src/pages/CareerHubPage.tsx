import React, { useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  ExternalLink,
  GraduationCap,
  Layers,
  Sparkles,
  Award,
  AlertTriangle,
  Briefcase,
  TrendingUp,
  Users,
  DollarSign,
  Target,
  HelpCircle,
  ArrowRight,
  Building2
} from 'lucide-react';
import { getCareerHubBySlug, getAllCareerHubs } from '../content/careers/careerHubData';
import { getSEOMetadata, useSEO } from '../seo';

const CareerHubPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const career = getCareerHubBySlug(slug || '');

  // SEO Hook
  const seoPath = career ? `/careers/${career.slug}` : '/careers';
  const seo = getSEOMetadata(seoPath);
  useSEO(seo);

  // Local state for FAQ and roadmap accordions (expanded by default for full SSR visibility)
  const [closedFaqIndices, setClosedFaqIndices] = useState<Set<number>>(() => new Set());
  const [openRoadmapIndex, setOpenRoadmapIndex] = useState<number | null>(0);

  if (!career) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-24 pb-16">
        <Helmet>
          <title>Career Hub Not Found | CareerPilot</title>
          <meta name="description" content="Explore career roadmaps for software engineering, data science, medicine, civil services, law, and chartered accountancy on CareerPilot." />
          <link rel="canonical" href="https://careerpilot.software/careers" />
        </Helmet>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center py-16">
          <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-4">
            Career Roadmap Not Found
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-lg mx-auto">
            The career roadmap you are looking for is currently being prepared or does not exist. Browse our active career hubs below.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {getAllCareerHubs().map(h => (
              <Link
                key={h.slug}
                to={`/careers/${h.slug}`}
                className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-xl shadow-sm transition-colors"
              >
                {h.name} Roadmap
              </Link>
            ))}
            <Link
              to="/"
              className="px-5 py-2.5 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const toggleFaq = (index: number) => {
    setClosedFaqIndices(prev => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const toggleRoadmap = (index: number) => {
    setOpenRoadmapIndex(prev => (prev === index ? null : index));
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-900 text-gray-800 dark:text-gray-100 pt-20 pb-16 selection:bg-primary-500 selection:text-white">
      <Helmet>
        <title>{seo.title}</title>
        <meta name="description" content={seo.description} />
        <link rel="canonical" href={seo.canonicalUrl} />
        {seo.schema && Array.isArray(seo.schema) && seo.schema.map((s, idx) => (
          <script key={idx} type="application/ld+json">
            {JSON.stringify(s)}
          </script>
        ))}
      </Helmet>

      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-4">
        <ol className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
          <li>
            <Link to="/" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
              Home
            </Link>
          </li>
          <li>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          </li>
          <li>
            <Link to="/career-roadmaps" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
              Careers
            </Link>
          </li>
          <li>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          </li>
          <li className="font-medium text-gray-900 dark:text-gray-200 truncate" aria-current="page">
            {career.name}
          </li>
        </ol>
      </nav>

      {/* Hero Section */}
      <header className="max-w-6xl mx-auto px-4 sm:px-6 mb-10">
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-10 shadow-sm border border-gray-100 dark:border-gray-700/60 relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-primary-50 dark:bg-primary-950/20 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="px-3.5 py-1 text-xs font-bold uppercase tracking-wider rounded-full bg-primary-50 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800">
              {career.sector}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 text-xs font-medium rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              Verified Career Data
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400 ml-auto font-medium">
              By CareerPilot Editorial Team &bull; Last verified: {career.lastUpdated}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 dark:text-white tracking-tight leading-tight mb-4">
            {career.name}: Complete Career Roadmap for Indian Students
          </h1>

          <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed mb-6 max-w-4xl">
            {career.overview.description[0]}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-gray-100 dark:border-gray-700">
            <Link
              to="/colleges/predictor"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-sm shadow-sm transition-all focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Predict College Admission</span>
            </Link>

            <Link
              to="/exam-calendar"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-650 font-semibold text-sm transition-all"
            >
              <Calendar className="w-4 h-4 text-primary-500" />
              <span>Track Exam Dates</span>
            </Link>

            <Link
              to="/guides"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 font-medium text-sm transition-all"
            >
              <BookOpen className="w-4 h-4 text-gray-500" />
              <span>Career Guides</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Key Facts Table & Stats Strip */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mb-12 space-y-6">
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-4">
            What Are the Key Verified Facts for a {career.shortName} Career?
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-gray-100 dark:border-gray-700">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 dark:bg-gray-750 text-xs uppercase tracking-wider text-gray-600 dark:text-gray-300 border-b border-gray-100 dark:border-gray-700">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Dimension</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Verified Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                <tr>
                  <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">Sector &amp; Focus</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{career.sector}</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">Key Entrance Exams</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{career.entranceExams.map(e => e.examName).join(', ')}</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">Primary Degree Pathways</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{career.topPrograms.map(p => `${p.degree} (${p.duration})`).join(' · ')}</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">Benchmark Data Citations</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{Array.from(new Set(career.salaryBenchmarks.map(b => b.source))).slice(0, 3).join('; ')}</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">Cycle Dates &amp; Intakes</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Verify upcoming exam dates on official conducting body portals (unverified exact future dates omitted)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {career.overview.keyStats.map((stat, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-center shadow-xs"
            >
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                {stat.label}
              </span>
              <span className="text-sm sm:text-base font-extrabold text-gray-900 dark:text-white leading-tight">
                {stat.value}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Main Content Layout */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">

        {/* Section 1: Overview */}
        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                What Is the {career.shortName} Career Overview &amp; Industry Landscape?
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">What the profession looks like and where India stands</p>
            </div>
          </div>
          <div className="space-y-4">
            {career.overview.description.map((para, idx) => (
              <p key={idx} className="text-gray-700 dark:text-gray-300 leading-relaxed">
                {para}
              </p>
            ))}
          </div>
          <div className="mt-6 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40">
            <div className="flex items-start gap-3">
              <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300 mb-1">Job Outlook</p>
                <p className="text-sm text-emerald-700 dark:text-emerald-400">{career.overview.jobOutlook}</p>
              </div>
            </div>
          </div>
          <div className="mt-6">
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Top Hiring Organizations</p>
            <div className="flex flex-wrap gap-2">
              {career.overview.topRecruiters.map((org, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-medium"
                >
                  {org}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Section 2: Educational Pathway */}
        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                What Is the Educational Pathway for {career.shortName}s in India?
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">Step-by-step from Class 10 to professional entry</p>
            </div>
          </div>
          <div className="space-y-6">
            {career.educationalPathway.map((step, idx) => (
              <div key={idx} className="relative pl-8 pb-6 border-l-2 border-gray-200 dark:border-gray-700 last:border-transparent last:pb-0">
                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-primary-500 border-2 border-white dark:border-gray-800 shadow-sm" />
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-gray-900 dark:text-white">{step.stage}</h3>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs">
                    <Clock className="w-3 h-3" /> {step.duration}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {step.streams.map((stream, si) => (
                    <span key={si} className="px-2.5 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs font-medium border border-blue-100 dark:border-blue-800">
                      {stream}
                    </span>
                  ))}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{step.details}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 3: Entrance Exams */}
        {career.entranceExams.length > 0 && (
          <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                  Which Key Entrance Exams Gate the {career.shortName} Path?
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">Competitive tests that gate this career pathway</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {career.entranceExams.map((exam, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-gray-50 dark:bg-gray-700/50 border border-gray-100 dark:border-gray-700 hover:border-primary-200 dark:hover:border-primary-700 transition-colors group"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="text-base font-bold text-gray-900 dark:text-white">{exam.examName}</h3>
                    {exam.examSlug && !exam.examSlug.includes('reference') && (
                      <Link
                        to={`/exams/${exam.examSlug}`}
                        className="shrink-0 text-xs text-primary-600 dark:text-primary-400 font-medium flex items-center gap-1 hover:gap-2 transition-all"
                      >
                        Guide <ArrowRight className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{exam.relevance}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Section 4: Top Programs */}
        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                Which Top Degree Programs &amp; Colleges Offer This Path?
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">India's leading institutions for this career path</p>
            </div>
          </div>
          <div className="space-y-5">
            {career.topPrograms.map((program, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-gray-50 dark:bg-gray-700/40 border border-gray-100 dark:border-gray-700">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <h3 className="text-base font-bold text-gray-900 dark:text-white">{program.degree}</h3>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-xs font-medium">
                    <Clock className="w-3 h-3" /> {program.duration}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {program.topColleges.map((college, ci) => (
                    <span
                      key={ci}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs border border-gray-200 dark:border-gray-600"
                    >
                      {college}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5">
            <Link
              to="/colleges"
              className="inline-flex items-center gap-2 text-sm text-primary-600 dark:text-primary-400 font-semibold hover:gap-3 transition-all"
            >
              Explore all colleges in CareerPilot Finder <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* Section 5: Career Roles & Progression */}
        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                How Do Career Progression &amp; Roles Advance Over Time?
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">From entry-level to senior leadership — real role benchmarks</p>
            </div>
          </div>
          <div className="space-y-4">
            {career.careerRoles.map((role, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/40"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                  <div>
                    <h3 className="text-base font-bold text-gray-900 dark:text-white">{role.title}</h3>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                        <Briefcase className="w-3 h-3" /> {role.yearsExperience}
                      </span>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 text-sm font-semibold">
                    {role.salaryRange}
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{role.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 6: Salary Benchmarks */}
        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                What Are the Indicative Salary Benchmarks Across Stages in India?
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">Official pay commissions where statutory; private-sector bands are indicative and vary by firm, city, and role</p>
            </div>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-gray-100 dark:border-gray-700">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700/60 border-b border-gray-100 dark:border-gray-700">
                  <th className="text-left px-4 py-3 font-semibold text-gray-700 dark:text-gray-300">Level</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-700 dark:text-gray-300">Salary Range</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-700 dark:text-gray-300">Source</th>
                </tr>
              </thead>
              <tbody>
                {career.salaryBenchmarks.map((bench, idx) => (
                  <tr
                    key={idx}
                    className={`border-b border-gray-100 dark:border-gray-700 last:border-0 ${idx % 2 === 0 ? 'bg-white dark:bg-gray-800' : 'bg-gray-50/50 dark:bg-gray-700/20'}`}
                  >
                    <td className="px-4 py-3 text-gray-800 dark:text-gray-200 font-medium">{bench.level}</td>
                    <td className="px-4 py-3 text-green-700 dark:text-green-400 font-semibold">{bench.range}</td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400 text-xs">{bench.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-3">
            * Salary figures indicate pre-tax annual CTC (Cost to Company) or basic statutory pay scales where cited. Actual private-sector compensation varies widely by employer, location, and hiring cycle and is never guaranteed.
          </p>
        </section>

        {/* Section 7: Skills & Certifications */}
        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-cyan-50 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                Which Core Skills &amp; Certifications Matter Most?
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">What employers and clients look for</p>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-3">Core Skills</h3>
              <ul className="space-y-2">
                {career.skillsRequired.map((skill, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <CheckCircle2 className="w-4 h-4 text-primary-500 mt-0.5 shrink-0" />
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-3">Valued Credentials</h3>
              <ul className="space-y-2">
                {career.certifications.map((cert, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <Award className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                    {cert}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Section 8: Preparation Roadmap */}
        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                What Preparation Roadmap Should Aspirants Follow Step by Step?
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">Phase-wise action plan from student to professional</p>
            </div>
          </div>
          <div className="space-y-3">
            {career.preparationRoadmap.map((phase, idx) => (
              <div key={idx} className="rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                <button
                  className="w-full flex items-center justify-between p-5 text-left bg-gray-50 dark:bg-gray-700/40 hover:bg-gray-100 dark:hover:bg-gray-700/60 transition-colors"
                  onClick={() => toggleRoadmap(idx)}
                  aria-expanded={openRoadmapIndex === idx}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 text-sm font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div>
                      <span className="font-semibold text-gray-900 dark:text-white">{phase.phase}</span>
                      <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">({phase.timeline})</span>
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-gray-500 transition-transform duration-200 ${openRoadmapIndex === idx ? 'rotate-180' : ''}`}
                  />
                </button>
                {openRoadmapIndex === idx && (
                  <div className="p-5 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700">
                    <ul className="space-y-2">
                      {phase.actions.map((action, ai) => (
                        <li key={ai} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                          <CheckCircle2 className="w-4 h-4 text-primary-500 mt-0.5 shrink-0" />
                          {action}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Section 9: FAQ */}
        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                What Are the Frequently Asked Questions About {career.shortName}s?
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">Common questions from Indian students about this career</p>
            </div>
          </div>
          <div className="space-y-3" itemScope itemType="https://schema.org/FAQPage">
            {career.faqs.map((faq, idx) => {
              const isFaqOpen = !closedFaqIndices.has(idx);
              return (
              <div
                key={idx}
                className="rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden"
                itemScope
                itemProp="mainEntity"
                itemType="https://schema.org/Question"
              >
                <button
                  className="w-full flex items-start justify-between p-5 text-left bg-gray-50 dark:bg-gray-700/40 hover:bg-gray-100 dark:hover:bg-gray-700/60 transition-colors gap-3"
                  onClick={() => toggleFaq(idx)}
                  aria-expanded={isFaqOpen}
                >
                  <span className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base leading-snug" itemProp="name">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-gray-500 shrink-0 mt-0.5 transition-transform duration-200 ${isFaqOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isFaqOpen && (
                  <div
                    className="p-5 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700"
                    itemScope
                    itemProp="acceptedAnswer"
                    itemType="https://schema.org/Answer"
                  >
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed" itemProp="text">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
              );
            })}
          </div>
        </section>

        {/* Section 10: Related Platform Tools */}
        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                Which CareerPilot Tools for This Path Should Aspirants Explore?
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">Directly relevant tools to accelerate your preparation</p>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {career.relatedPlatformTools.map((tool, idx) => (
              <Link
                key={idx}
                to={tool.href}
                className="group p-5 rounded-2xl bg-gray-50 dark:bg-gray-700/40 border border-gray-100 dark:border-gray-700 hover:border-primary-200 dark:hover:border-primary-700 hover:bg-primary-50 dark:hover:bg-primary-950/30 transition-all"
              >
                <h3 className="font-bold text-gray-900 dark:text-white mb-1 group-hover:text-primary-700 dark:group-hover:text-primary-300 transition-colors">
                  {tool.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{tool.description}</p>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-600 dark:text-primary-400 group-hover:gap-2.5 transition-all">
                  {tool.ctaText} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Section 11: Related Careers */}
        {career.relatedCareers.length > 0 && (
          <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                  Which Related Career Paths Should Aspirants Compare?
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">Other roadmaps worth exploring alongside {career.shortName}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              {career.relatedCareers.map((relSlug, idx) => {
                const relCareer = getAllCareerHubs().find(c => c.slug === relSlug);
                if (!relCareer) return null;
                return (
                  <Link
                    key={idx}
                    to={`/careers/${relSlug}`}
                    className="group px-5 py-3 rounded-xl bg-gray-50 dark:bg-gray-700/40 border border-gray-100 dark:border-gray-700 hover:border-primary-200 dark:hover:border-primary-700 hover:bg-primary-50 dark:hover:bg-primary-950/30 transition-all flex items-center gap-2"
                  >
                    <span className="font-semibold text-gray-900 dark:text-white group-hover:text-primary-700 dark:group-hover:text-primary-300 transition-colors text-sm">
                      {relCareer.name}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">({relCareer.sector})</span>
                    <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-primary-500 group-hover:translate-x-0.5 transition-all" />
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Editorial Trust Footer Strip */}
        <div className="text-center text-xs text-gray-500 dark:text-gray-400 pt-2">
          Reviewed against official benchmarks &bull;{' '}
          <Link to="/methodology" className="text-primary-600 dark:text-primary-400 hover:underline">Methodology</Link>
          {' · '}
          <Link to="/editorial-policy" className="text-primary-600 dark:text-primary-400 hover:underline">Editorial Policy</Link>
          {' · '}
          <Link to="/corrections" className="text-primary-600 dark:text-primary-400 hover:underline">Report a Correction</Link>
        </div>

      </main>
    </div>
  );
};

export default CareerHubPage;
