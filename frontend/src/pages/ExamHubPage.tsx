import React, { useState, useEffect } from 'react';
import { trackExamHubViewed } from '../utils/analytics';
import { useParams, Link } from 'react-router-dom';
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
  FileCheck,
  Building2,
  HelpCircle
} from 'lucide-react';
import type { ExamHubDetail } from '../content/exams/examHubData';
import {
  getSyncExamHubBySlug,
  loadExamHubChunk,
  getExamMetaDirectory,
  getExamMetaSummaryBySlug,
} from '../content/exams/examHubLoader';
import { getExamRegistryBySlug, getEffectiveVerificationStatus } from '../content/exams/examOfficialRegistry';

const PREDICTOR_SUPPORTED_EXAMS: Record<string, string> = {
  'jee-main': 'JEE-Main',
  'jee-advanced': 'JEE-Advanced',
  'neet-ug': 'NEET-UG',
  'mht-cet': 'MHT-CET',
  'wbjee': 'WBJEE',
  'clat': 'CLAT',
  'ailet': 'AILET',
  'cuet-ug': 'CUET',
};

const ExamHubPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const cleanSlug = (slug || '').toLowerCase().trim();
  const [exam, setExam] = useState<ExamHubDetail | undefined>(() => getSyncExamHubBySlug(cleanSlug));
  const [isLoadingChunk, setIsLoadingChunk] = useState<boolean>(() => Boolean(cleanSlug && !getSyncExamHubBySlug(cleanSlug)));
  const directory = getExamMetaDirectory();
  const metaSummary = getExamMetaSummaryBySlug(cleanSlug);
  const registryRecord = exam ? getExamRegistryBySlug(exam.slug) : undefined;
  const effectiveStatus = registryRecord ? getEffectiveVerificationStatus(registryRecord) : undefined;
  const predictorParam = exam ? PREDICTOR_SUPPORTED_EXAMS[exam.slug] : undefined;

  useEffect(() => {
    const sync = getSyncExamHubBySlug(cleanSlug);
    if (sync) {
      setExam(sync);
      setIsLoadingChunk(false);
      return;
    }
    if (!cleanSlug) {
      setExam(undefined);
      setIsLoadingChunk(false);
      return;
    }
    let cancelled = false;
    setIsLoadingChunk(true);
    loadExamHubChunk(cleanSlug)
      .then((loaded) => {
        if (!cancelled) {
          setExam(loaded);
          setIsLoadingChunk(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setExam(undefined);
          setIsLoadingChunk(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [cleanSlug]);

  useEffect(() => {
    if (exam) {
      trackExamHubViewed(exam.slug, exam.category);
    }
  }, [exam?.slug]);

  // Local state for active subject tab and FAQ accordion (all open by default so full FAQs render in SSR & HTML)
  const [activeSubjectIndex, setActiveSubjectIndex] = useState(0);
  const [closedFaqIndices, setClosedFaqIndices] = useState<Set<number>>(() => new Set());

  if (isLoadingChunk && !exam && metaSummary) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-gray-900 pt-24 pb-16 px-4">
        <Helmet>
          <title>{metaSummary.metaTitle}</title>
          <meta name="description" content={metaSummary.metaDescription} />
        </Helmet>
        <div className="max-w-6xl mx-auto bg-white dark:bg-gray-800 rounded-3xl p-8 border border-gray-100 dark:border-gray-700 animate-pulse space-y-4">
          <div className="h-6 w-48 bg-gray-200 dark:bg-gray-700 rounded-lg" />
          <div className="h-10 w-3/4 bg-gray-200 dark:bg-gray-700 rounded-xl" />
          <div className="h-24 w-full bg-gray-100 dark:bg-gray-700/60 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-24 pb-16">
        <Helmet>
          <title>Exam Hub Not Found | CareerPilot</title>
          <meta name="robots" content="noindex, follow" />
        </Helmet>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center py-16">
          <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-4">
            Exam Hub Not Found
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-lg mx-auto">
            The exam page you are looking for is currently being prepared or does not exist. Browse our active national entrance exam hubs below.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {directory.map(h => (
              <Link
                key={h.slug}
                to={`/exams/${h.slug}`}
                className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-xl shadow-sm transition-colors"
              >
                {h.name} Guide
              </Link>
            ))}
            <Link
              to="/exam-calendar"
              className="px-5 py-2.5 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 font-medium rounded-xl hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors"
            >
              View Full Exam Directory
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

  return (
    <div className="min-h-screen overflow-x-clip bg-slate-50 dark:bg-gray-900 text-gray-800 dark:text-gray-100 pt-20 pb-16 selection:bg-primary-500 selection:text-white">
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
            <Link to="/exam-calendar" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
              Exams
            </Link>
          </li>
          <li>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          </li>
          <li className="font-medium text-gray-900 dark:text-gray-200 truncate" aria-current="page">
            {exam.name}
          </li>
        </ol>
      </nav>

      {/* Hero Section */}
      <header className="max-w-6xl mx-auto px-4 sm:px-6 mb-10">
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-10 shadow-sm border border-gray-100 dark:border-gray-700/60 relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-primary-50 dark:bg-primary-950/20 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="px-3.5 py-1 text-xs font-bold uppercase tracking-wider rounded-full bg-primary-50 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800">
              {exam.category} Flagship
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 text-xs font-medium rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              Conducted by {exam.conductingAuthority}
            </span>
            {registryRecord && effectiveStatus && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                <Calendar className="w-3.5 h-3.5" />
                Status: {effectiveStatus}
              </span>
            )}
            <span className="text-xs text-gray-500 dark:text-gray-400 ml-auto font-medium">
              By CareerPilot Editorial Team &bull; Last updated: {exam.lastUpdated}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 dark:text-white tracking-tight leading-tight mb-4">
            {exam.name}: Complete Exam Pattern, Eligibility, Syllabus &amp; Strategy
          </h1>

          <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed mb-6 max-w-4xl">
            {exam.overview.purpose}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-gray-100 dark:border-gray-700">
            <a
              href={exam.officialPortal}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-sm shadow-sm transition-all focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            >
              <span>Official {exam.shortName} Portal</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            {predictorParam ? (
              <Link
                to={`/colleges/predictor?exam=${encodeURIComponent(predictorParam)}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-650 font-semibold text-sm transition-all"
              >
                <Sparkles className="w-4 h-4 text-primary-500" />
                <span>Predict Cutoffs &amp; Colleges</span>
              </Link>
            ) : exam.slug === 'cbse-boards' ? (
              <Link
                to="/tools/stream-selector"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-650 font-semibold text-sm transition-all"
              >
                <Sparkles className="w-4 h-4 text-primary-500" />
                <span>Class 10 Stream Selector</span>
              </Link>
            ) : (
              <Link
                to="/ai-chat"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-650 font-semibold text-sm transition-all"
              >
                <Sparkles className="w-4 h-4 text-primary-500" />
                <span>Ask AI Exam Advisor</span>
              </Link>
            )}

            <Link
              to="/exam-calendar"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 font-medium text-sm transition-all"
            >
              <Calendar className="w-4 h-4 text-gray-500" />
              <span>Track Schedule</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Key Facts Table & Quick Metrics */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mb-12 space-y-6">
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-4">
            What Are the Key Facts for {exam.shortName}?
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-gray-100 dark:border-gray-700">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 dark:bg-gray-750 text-xs uppercase tracking-wider text-gray-600 dark:text-gray-300 border-b border-gray-100 dark:border-gray-700">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Parameter</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Official Specification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                <tr>
                  <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">Conducting Authority</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{exam.conductingAuthority}</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">Test Duration &amp; Medium</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{exam.pattern.duration} &bull; {exam.pattern.mediumOfPaper}</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">Question Structure &amp; Max Score</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Maximum score of {exam.pattern.totalMarks} ({exam.pattern.totalQuestions})</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">Marking Scheme</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{exam.pattern.markingScheme.correct}; {exam.pattern.markingScheme.incorrect}</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">Official Portal &amp; Cycle Dates</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300 break-words">
                    <a href={exam.officialPortal} target="_blank" rel="noopener noreferrer" className="text-primary-600 dark:text-primary-400 underline font-medium break-all">{exam.officialPortal}</a>
                    {' '}(
                    <a href="#important-dates" className="text-primary-600 dark:text-primary-400 underline font-medium">
                      see Important dates ({exam.importantDates.cycle}) below
                    </a>
                    )
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {exam.overview.keyStats.map((stat, idx) => (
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

        {/* Direct Answer Quick Summary (AI & Mobile Above-the-Fold Clarity) */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-lg sm:text-xl font-bold text-white">
              Quick Answers for {exam.name} ({exam.importantDates.cycle})
            </h2>
            <span className="text-xs font-medium text-emerald-300">
              Verified {exam.lastUpdated}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(exam.directAnswerFacts && exam.directAnswerFacts.length > 0
              ? exam.directAnswerFacts
              : [
                  {
                    question: `What is ${exam.shortName} exam pattern and duration?`,
                    shortAnswer: `${exam.pattern.totalMarks} Total Marks (${exam.pattern.totalQuestions}) across ${exam.pattern.duration}. ${exam.pattern.markingScheme.correct}; ${exam.pattern.markingScheme.incorrect}`,
                  },
                  {
                    question: `What is ${exam.shortName} ${exam.importantDates.cycle} official status?`,
                    shortAnswer: `${registryRecord ? `${effectiveStatus || registryRecord.verificationStatus} — ${registryRecord.verifiedScheduleSummary}` : exam.importantDates.sourceNote}`,
                  },
                  {
                    question: `Who is eligible for ${exam.shortName}?`,
                    shortAnswer: `${exam.eligibility.qualifyingExam} ${exam.eligibility.minimumMarks}`,
                  },
                ]
            ).map((fact, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-xs font-bold uppercase tracking-wide text-primary-300 mb-1.5">
                  {fact.question}
                </p>
                <p className="text-sm text-slate-100 leading-relaxed">
                  {fact.shortAnswer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        {/* Important Dates Schedule (Checked Against Official Notices Only) */}
        <section id="important-dates" className="scroll-mt-28 lg:scroll-mt-32 bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
            <div className="flex items-start gap-3 min-w-0 max-w-full">
              <div className="w-10 h-10 flex-shrink-0 rounded-xl bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
                <Calendar className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">
                  Important dates ({exam.importantDates.cycle})
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 break-words">
                  Official portal:{' '}
                  <a
                    href={exam.importantDates.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 dark:text-primary-400 underline font-medium inline-flex items-center gap-1 break-all"
                  >
                    {exam.importantDates.officialUrl}
                    <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
                  </a>
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-600">
              <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              Dates checked on {exam.importantDates.checkedDate}
            </span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-700">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-gray-50 dark:bg-gray-900/60 text-xs uppercase text-gray-600 dark:text-gray-300">
                <tr>
                  <th className="px-4 py-3 font-semibold">Event</th>
                  <th className="px-4 py-3 font-semibold">Date as published</th>
                  <th className="px-4 py-3 font-semibold">Official source</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800">
                {exam.importantDates.events.map((row, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">
                      {row.event}
                    </td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                      {row.date}
                    </td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                      <a
                        href={row.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary-600 dark:text-primary-400 underline font-medium inline-flex items-center gap-1"
                      >
                        {row.status === 'confirmed' ? 'Official notice / portal' : 'Check official portal'}
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                          row.status === 'confirmed'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                            : row.status === 'conflicting'
                            ? 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
                            : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
            <strong>Official notice note:</strong> {exam.importantDates.sourceNote}
          </p>
        </section>

        {/* Section 1: Overview & Admission Scope */}
        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                What Is the Admission Scope &amp; National Regulatory Mandate for {exam.shortName}?
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Official institutions, counselling authorities, and seat allocations
              </p>
            </div>
          </div>

          <div className="prose prose-slate dark:prose-invert max-w-none text-sm sm:text-base leading-relaxed mb-6 space-y-4">
            {exam.overview.detailedDescription.map((p, idx) => (
              <p key={idx} className="text-gray-600 dark:text-gray-300">
                {p}
              </p>
            ))}
          </div>

          <div className="bg-slate-50 dark:bg-gray-900/60 rounded-2xl p-5 border border-slate-100 dark:border-gray-700/60">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-3">
              Institutions &amp; Programs Governed
            </h3>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-700 dark:text-gray-300">
              {exam.overview.admissionScope.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Section 2: Exam Pattern & Marking Scheme */}
        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                What Are the {exam.shortName} Exam Pattern, Section Allocation &amp; Marking Rules?
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Comprehensive question paper structure, duration, and penalty evaluation
              </p>
            </div>
          </div>

          {/* Pattern Summary Pills */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40">
              <span className="block text-xs font-semibold text-indigo-700 dark:text-indigo-300 uppercase tracking-wider mb-1">
                Duration &amp; Mode
              </span>
              <p className="text-sm font-bold text-gray-900 dark:text-white">
                {exam.pattern.duration}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {exam.pattern.mode}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40">
              <span className="block text-xs font-semibold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider mb-1">
                Total Score &amp; Questions
              </span>
              <p className="text-sm font-bold text-gray-900 dark:text-white">
                {exam.pattern.totalMarks} Total Marks
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {exam.pattern.totalQuestions}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/40">
              <span className="block text-xs font-semibold text-amber-700 dark:text-amber-300 uppercase tracking-wider mb-1">
                Marking Formula
              </span>
              <p className="text-sm font-bold text-gray-900 dark:text-white">
                {exam.pattern.markingScheme.correct}
              </p>
              <p className="text-xs text-amber-600 dark:text-amber-400 mt-0.5">
                {exam.pattern.markingScheme.incorrect}
              </p>
            </div>
          </div>

          {/* Section Table */}
          <div className="overflow-x-auto mb-8 border border-gray-100 dark:border-gray-700 rounded-2xl">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 dark:bg-gray-750 text-gray-700 dark:text-gray-300 text-xs uppercase tracking-wider border-b border-gray-100 dark:border-gray-700">
                <tr>
                  <th scope="col" className="px-5 py-3.5">Subject Section</th>
                  <th scope="col" className="px-5 py-3.5">Section A</th>
                  <th scope="col" className="px-5 py-3.5">Section B (Choice)</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Max Marks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {exam.pattern.sections.map((sec, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/50 dark:hover:bg-gray-750/30 transition-colors">
                    <td className="px-5 py-4 font-semibold text-gray-900 dark:text-white">
                      {sec.subject}
                    </td>
                    <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                      {sec.sectionA}
                    </td>
                    <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                      {sec.sectionB}
                    </td>
                    <td className="px-5 py-4 text-right font-bold text-gray-900 dark:text-white">
                      {sec.totalMarks}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Highlights */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-gray-900/60 border border-slate-100 dark:border-gray-700/60">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-3">
              Essential Examination Rules to Note
            </h3>
            <ul className="space-y-2.5 text-sm text-gray-600 dark:text-gray-300">
              {exam.pattern.patternHighlights.map((hl, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-2 flex-shrink-0" />
                  <span>{hl}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Section 3: Eligibility & Reservation */}
        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                What Are the {exam.shortName} Eligibility Criteria &amp; Statutory Reservation Norms?
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Academic qualifications, minimum percentage, attempt boundaries, and seat quotas
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="p-5 rounded-2xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-700 space-y-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                  Qualifying Examination
                </h3>
                <p className="text-sm text-gray-800 dark:text-gray-200 font-medium">
                  {exam.eligibility.qualifyingExam}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                  Compulsory Academic Subjects
                </h3>
                <div className="flex flex-wrap gap-2 pt-1">
                  {exam.eligibility.compulsorySubjects.map((sub, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 text-xs font-semibold rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300"
                    >
                      {sub}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                  Minimum Marks Benchmark
                </h3>
                <p className="text-sm text-gray-800 dark:text-gray-200">
                  {exam.eligibility.minimumMarks}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                  Age &amp; Attempt Boundaries
                </h3>
                <p className="text-sm text-gray-800 dark:text-gray-200">
                  <strong>Age:</strong> {exam.eligibility.ageLimit}
                </p>
                <p className="text-sm text-gray-800 dark:text-gray-200 mt-1">
                  <strong>Attempts:</strong> {exam.eligibility.attemptLimit}
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-700">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">
                Central Constitutional Seat Reservations
              </h3>
              <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                {exam.eligibility.reservationRules.map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="w-2 h-2 rounded-full bg-purple-500 mt-1.5 flex-shrink-0" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400 bg-amber-50/50 dark:bg-amber-950/20 p-4 rounded-xl border border-amber-200/50 dark:border-amber-900/30">
            <h4 className="font-semibold text-amber-800 dark:text-amber-300 text-xs uppercase tracking-wider">
              Special Institutional Notes
            </h4>
            {exam.eligibility.detailedNotes.map((note, idx) => (
              <p key={idx}>&bull; {note}</p>
            ))}
          </div>
        </section>

        {/* Section 4: High-Yield Syllabus Breakdown */}
        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                Which High-Yield Syllabus &amp; High-Frequency Chapters Matter Most for {exam.shortName}?
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Subject-by-subject topic distributions and tactical examination focus areas
              </p>
            </div>
          </div>

          {/* Subject Tab Selector */}
          <div className="flex gap-2 overflow-x-auto pb-3 mb-6 border-b border-gray-100 dark:border-gray-700">
            {exam.highYieldTopics.map((top, idx) => (
              <button
                key={idx}
                onClick={() => setActiveSubjectIndex(idx)}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                  activeSubjectIndex === idx
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'bg-gray-100 dark:bg-gray-750 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {top.subject}
              </button>
            ))}
          </div>

          {/* Active Subject Detail */}
          {exam.highYieldTopics[activeSubjectIndex] && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-teal-50/50 dark:bg-teal-950/20 border border-teal-100 dark:border-teal-900/30">
                <span className="text-xs font-bold text-teal-800 dark:text-teal-300 uppercase tracking-wider block mb-1">
                  Weightage Profile
                </span>
                <p className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
                  {exam.highYieldTopics[activeSubjectIndex].weightage}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  {exam.highYieldTopics[activeSubjectIndex].summary}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {exam.highYieldTopics[activeSubjectIndex].chapters.map((ch, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-700"
                  >
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-1">
                      {ch.name}
                    </h3>
                    <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                      <strong className="text-gray-700 dark:text-gray-300">Core Focus:</strong> {ch.focusAreas}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Section 5: Preparation Roadmap */}
        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                What Month-by-Month Structured Preparation Roadmap Works for {exam.shortName}?
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Tested four-phase milestone plan from baseline concepts to test-day peak performance
              </p>
            </div>
          </div>

          <div className="space-y-6">
            {exam.preparationRoadmap.map((phase, idx) => (
              <div
                key={idx}
                className="relative pl-6 sm:pl-8 pb-6 border-l-2 border-primary-200 dark:border-primary-900 last:border-l-0 last:pb-0"
              >
                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-primary-600 ring-4 ring-white dark:ring-gray-800" />
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-2xl p-5 border border-gray-100 dark:border-gray-700">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <h3 className="text-base font-bold text-gray-900 dark:text-white">
                      {phase.phase}
                    </h3>
                    <span className="px-3 py-1 text-xs font-semibold rounded-full bg-primary-50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800">
                      {phase.timeline}
                    </span>
                  </div>

                  <ul className="space-y-1.5 text-sm text-gray-700 dark:text-gray-300 mb-3">
                    {phase.milestones.map((ms, mIdx) => (
                      <li key={mIdx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 mt-1 flex-shrink-0" />
                        <span>{ms}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="text-xs text-gray-600 dark:text-gray-400 bg-white dark:bg-gray-800 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                    <strong className="text-gray-800 dark:text-gray-200">Tactical Strategy:</strong> {phase.recommendedStrategy}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 6: Exam Day Guidelines */}
        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                What Exam Day Guidelines &amp; Center Security Protocol Apply to {exam.shortName}?
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Official biometric verification, mandatory documents, and prohibited materials
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-amber-50/40 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40">
            <ul className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
              {exam.examDayGuidelines.map((guide, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-amber-200 dark:bg-amber-800 text-amber-800 dark:text-amber-200 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{guide}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Section 6B: End-to-End Student Application, Document, Key & Counselling Lifecycle */}
        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                {exam.shortName} Application Fees, Documents, Answer Key &amp; Counselling Lifecycle
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Complete admission checklist from form submission to seat allotment
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-gray-900/50 border border-slate-200 dark:border-gray-700 space-y-3">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider">
                Application Fee &amp; Form Procedure
              </h3>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                {exam.lifecycleChecklist?.applicationFeeSummary || `Verify current ${exam.importantDates.cycle} category-wise registration fees directly inside the official ${exam.conductingAuthority} brochure on ${exam.officialPortal}.`}
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                {(exam.lifecycleChecklist?.applicationSteps || [
                  `Monitor ${exam.officialPortal} for official registration opening notifications.`,
                  'Complete online registration using valid photo ID and preserve confirmation page.',
                  'Download admit card within the official window ahead of test day.',
                ]).map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-gray-900/50 border border-slate-200 dark:border-gray-700 space-y-3">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider">
                Required Documents &amp; Counselling Scope
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                {(exam.lifecycleChecklist?.requiredDocuments || [
                  'Qualifying Class 10 / 12 / Degree academic certificates & valid original Photo ID',
                  'Category, EWS, PwD or domicile certificates matching central/state brochure dates',
                ]).map((doc, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-primary-500 flex-shrink-0 mt-0.5" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2 border-t border-slate-200 dark:border-gray-700 text-xs sm:text-sm text-gray-700 dark:text-gray-300 space-y-1.5">
                <p><strong>Admit Card &amp; Keys:</strong> {exam.lifecycleChecklist?.admitCardAndKeyGuidance || `Download Admit Cards and challenge provisional answer keys strictly through official candidate login on ${exam.officialPortal}.`}</p>
                <p><strong>Counselling &amp; Colleges:</strong> {exam.lifecycleChecklist?.counsellingAndColleges || exam.overview.admissionScope.slice(0, 2).join('; ')}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 7: Interactive Platform Hub Cross-Links */}
        <section className="bg-gradient-to-br from-primary-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-10 shadow-lg relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-primary-300 text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-4 h-4" />
              <span>CareerPilot Educational Engine</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black mb-3">
              Which Tools Tailored for {exam.name} Aspirants Should You Explore?
            </h2>
            <p className="text-primary-100 text-sm sm:text-base max-w-2xl mb-4 leading-relaxed">
              Leverage CareerPilot’s objective data models to track official exam notifications, compare participating colleges, and review verified question structures.
            </p>
            <p className="text-xs text-primary-200/90 max-w-3xl mb-8 leading-relaxed border-l-2 border-primary-400/60 pl-3">
              <strong>Disclosure:</strong> Rank estimates, study schedules, and AI guidance tools are informational aids calibrated on historical distributions and verified rules—never guarantees of ranks, cutoffs, marks, or admission. All official exam information remains accessible without mandatory registration.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {exam.relatedPlatformTools.map((tool, idx) => (
                <Link
                  key={idx}
                  to={tool.href}
                  className="p-5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 transition-all flex flex-col justify-between group"
                >
                  <div>
                    <h3 className="text-base font-bold text-white group-hover:text-primary-200 transition-colors mb-2">
                      {tool.title}
                    </h3>
                    <p className="text-xs text-primary-100/80 leading-relaxed mb-4">
                      {tool.description}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-300 group-hover:text-white transition-colors">
                    <span>{tool.ctaText}</span>
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Section 8: Frequently Asked Questions */}
        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center font-bold">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                Frequently Asked Questions ({exam.name}): What Do Aspirants Ask Most?
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Authoritative answers to common questions asked by students and parents
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {exam.faqs.map((faq, idx) => {
              const isOpen = !closedFaqIndices.has(idx);
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full text-left p-5 bg-gray-50/70 dark:bg-gray-750/40 hover:bg-gray-100/70 dark:hover:bg-gray-700/60 flex items-center justify-between gap-4 transition-colors focus:outline-none"
                    aria-expanded={isOpen}
                  >
                    <span className="font-bold text-sm sm:text-base text-gray-900 dark:text-white">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-gray-400 transition-transform duration-200 flex-shrink-0 ${
                        isOpen ? 'rotate-180 text-primary-600' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="p-5 bg-white dark:bg-gray-800 text-sm sm:text-base text-gray-600 dark:text-gray-300 leading-relaxed border-t border-gray-100 dark:border-gray-700">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 9: Related Entrance Exams & Alternative Benchmarks */}
        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                {exam.shortName}: Related Examinations &amp; Academic Alternatives
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Compare syllabus overlap and timelines across comparable admission pathways
              </p>
            </div>
          </div>

          {/* Related Exam Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {(exam.relatedExamSlugs || []).map((relSlug) => {
              const relExam = getExamMetaSummaryBySlug(relSlug);
              if (!relExam) return null;
              return (
                <div
                  key={relSlug}
                  className="p-5 rounded-2xl bg-gray-50 dark:bg-gray-750/50 border border-gray-100 dark:border-gray-700 flex flex-col justify-between hover:border-primary-300 dark:hover:border-primary-600 transition-colors group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 capitalize">
                        {relExam.category}
                      </span>
                      <span className="text-xs font-mono text-gray-500 dark:text-gray-400">
                        {relExam.totalMarks} Marks
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors mb-2">
                      {relExam.shortName}
                    </h3>
                  </div>
                  <Link
                    to={`/exams/${relExam.slug}`}
                    className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-primary-600 hover:bg-primary-700 transition-colors shadow-sm"
                  >
                    <span>Explore {relExam.shortName} Guide</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>

          {/* Directory Strip: All Exam Guides */}
          <div className="pt-6 border-t border-gray-100 dark:border-gray-700">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">
              Explore All {directory.length} National, State &amp; Board Entrance Exam Guides
            </h3>
            <div className="flex flex-wrap gap-2">
              {directory.map((hub) => {
                const isCurrent = hub.slug === exam.slug;
                return (
                  <Link
                    key={hub.slug}
                    to={`/exams/${hub.slug}`}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      isCurrent
                        ? 'bg-primary-600 text-white shadow-sm pointer-events-none'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    {hub.name} Guide
                  </Link>
                );
              })}
              <Link
                to="/exam-calendar"
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors"
              >
                Full Exam Calendar &rarr;
              </Link>
            </div>
          </div>
        </section>

        {/* Editorial Trust Footer Strip */}
        <div className="text-center text-xs text-gray-500 dark:text-gray-400 pt-2">
          Verified against official conducting body portals &bull;{' '}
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

export default ExamHubPage;
