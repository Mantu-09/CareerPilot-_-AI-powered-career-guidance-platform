import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Filter, X, Download, BookOpen, Bookmark, BookmarkCheck,
  ChevronLeft, ChevronRight, ChevronDown, Search, SlidersHorizontal,
  Star, Clock, FileText, Award, TrendingDown, CheckCircle,
  PlayCircle, AlertCircle, Loader2, ArrowLeft, Eye
} from 'lucide-react';
import papersApi, { Paper, Board, Subject } from '../services/papersApi';
import examApi from '../services/examApi';
import { SEOHead } from '../seo';
import {
  getOfficialPaperSource,
  getVerifiedPaperPdfUrl,
  getVerifiedSolutionUrl,
  hasVerifiedHindiPdf,
  hasVerifiedPaperPdf,
  hasVerifiedSolution,
} from '../utils/paperSourceUrl';

// ─── Category Config ──────────────────────────────────────────────────────────
const CATEGORY_CONFIG: Record<string, {
  title: string; emoji: string; slug: string;
  gradient: string; accent: string; description: string; color: string;
}> = {
  school: {
    title: 'School Board Exams', emoji: '🎓', slug: 'school',
    gradient: 'from-blue-600 via-indigo-600 to-violet-700',
    accent: 'blue', color: '#4f46e5',
    description: 'Previous year paper listings and exam patterns for Class 10, 11 & 12 from CBSE, ICSE & State Boards',
  },
  college: {
    title: 'College & University', emoji: '🏛️', slug: 'college',
    gradient: 'from-purple-600 via-fuchsia-500 to-pink-600',
    accent: 'purple', color: '#9333ea',
    description: 'Semester paper listings and exam patterns for B.Tech, BCA, MBA, MCA and more from top universities',
  },
  competitive: {
    title: 'Competitive Exams', emoji: '🏆', slug: 'competitive',
    gradient: 'from-orange-500 via-red-500 to-rose-600',
    accent: 'orange', color: '#f97316',
    description: 'JEE, NEET, UPSC, SSC, Banking exam listings — review patterns and syllabus structure',
  },
  jee: {
    title: 'JEE Main & Advanced Papers', emoji: '📐', slug: 'jee',
    gradient: 'from-blue-600 via-indigo-600 to-violet-700',
    accent: 'blue', color: '#4f46e5',
    description: 'Previous year question paper listings and syllabus patterns for JEE Main and JEE Advanced',
  },
  neet: {
    title: 'NEET UG Question Papers', emoji: '🩺', slug: 'neet',
    gradient: 'from-teal-600 via-emerald-600 to-green-600',
    accent: 'green', color: '#059669',
    description: 'Previous year question paper listings and exam patterns for NEET UG',
  },
  upsc: {
    title: 'UPSC Civil Services Papers', emoji: '🏛️', slug: 'upsc',
    gradient: 'from-amber-600 via-orange-600 to-red-600',
    accent: 'orange', color: '#d97706',
    description: 'Previous year question paper listings and exam patterns for UPSC Civil Services Prelims and Mains',
  },
  gate: {
    title: 'GATE Question Papers', emoji: '⚙️', slug: 'gate',
    gradient: 'from-indigo-600 via-blue-600 to-cyan-600',
    accent: 'blue', color: '#4f46e5',
    description: 'Previous year question paper listings and patterns for GATE Engineering disciplines',
  },
  cat: {
    title: 'CAT Examination Papers', emoji: '📊', slug: 'cat',
    gradient: 'from-purple-600 via-pink-600 to-rose-600',
    accent: 'purple', color: '#9333ea',
    description: 'Previous year question paper listings and exam patterns for CAT MBA entrance',
  },
  cuet: {
    title: 'CUET UG Question Papers', emoji: '📚', slug: 'cuet',
    gradient: 'from-violet-600 via-indigo-600 to-blue-600',
    accent: 'blue', color: '#6366f1',
    description: 'Previous year question paper listings and patterns for Common University Entrance Test (CUET UG)',
  },
  ssc: {
    title: 'SSC CGL & CHSL Papers', emoji: '📝', slug: 'ssc',
    gradient: 'from-emerald-600 via-teal-600 to-cyan-600',
    accent: 'green', color: '#0f766e',
    description: 'Previous year question paper listings and syllabus patterns for SSC CGL, CHSL, and MTS exams',
  },
  clat: {
    title: 'CLAT Law Entrance Papers', emoji: '⚖️', slug: 'clat',
    gradient: 'from-rose-600 via-red-600 to-amber-600',
    accent: 'red', color: '#e11d48',
    description: 'Previous year question papers with answer keys for Common Law Admission Test',
  },
};

// ─── Exam Guide Interlinking Promos ──────────────────────────────────────────
const EXAM_GUIDE_PROMOS: Record<string, {
  title: string;
  description: string;
  links: Array<{ label: string; href: string }>;
}> = {
  jee: {
    title: 'Official JEE Main & Advanced Exam Blueprints',
    description: 'Review official exam patterns, negative marking rules, chapter weightage, and cutoff trends.',
    links: [
      { label: 'JEE Main Guide', href: '/exams/jee-main' },
      { label: 'JEE Advanced Guide', href: '/exams/jee-advanced' },
    ],
  },
  neet: {
    title: 'NEET UG 720-Mark Pattern & High-Yield Biology Chapters',
    description: 'Review official NTA marking scheme, NCERT chapter distributions, and MCC cutoff percentiles.',
    links: [{ label: 'NEET UG Guide', href: '/exams/neet-ug' }],
  },
  gate: {
    title: 'GATE Engineering Pattern & PSU Recruitment Cutoffs',
    description: 'Master NAT/MSQ marking schemes, core branch weightage, and IISc/IIT admissions.',
    links: [{ label: 'GATE Guide', href: '/exams/gate' }],
  },
  cat: {
    title: 'CAT MBA 3-Section Blueprint & IIM Composite Score Strategy',
    description: 'Analyze VARC, DILR, and QA sectional percentiles and IIM shortlisting criteria.',
    links: [{ label: 'CAT Guide', href: '/exams/cat' }],
  },
  upsc: {
    title: 'UPSC CSE 3-Stage Blueprint (Prelims, Mains, Interview)',
    description: 'Detailed breakdown of GS Papers, CSAT qualifying marks, optional subjects, and syllabus structure.',
    links: [{ label: 'UPSC CSE Guide', href: '/exams/upsc-cse' }],
  },
  cuet: {
    title: 'CUET UG Domain Subject Combinations & Central University Cutoffs',
    description: 'Explore section-wise testing formats and Delhi University CSAS admission roadmaps.',
    links: [{ label: 'CUET UG Guide', href: '/exams/cuet-ug' }],
  },
  clat: {
    title: 'CLAT Law Blueprint & 24 National Law University Cutoffs',
    description: 'Reading comprehension, legal reasoning methodology, and Consortium of NLUs rank allocations.',
    links: [{ label: 'CLAT Guide', href: '/exams/clat' }],
  },
  competitive: {
    title: 'National & State Entrance Exam Preparation Guides',
    description: 'Authoritative breakdowns of official patterns, syllabus weightage, and cutoffs across India.',
    links: [
      { label: 'JEE Main', href: '/exams/jee-main' },
      { label: 'NEET UG', href: '/exams/neet-ug' },
      { label: 'GATE', href: '/exams/gate' },
      { label: 'CAT', href: '/exams/cat' },
    ],
  },
};

// ─── Difficulty badge ─────────────────────────────────────────────────────────
const DifficultyBadge: React.FC<{ difficulty?: string }> = ({ difficulty }) => {
  if (!difficulty) return null;
  const map: Record<string, string> = {
    easy: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-300',
    medium: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 dark:bg-amber-900/40 dark:text-amber-300',
    hard: 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 dark:bg-red-900/40 dark:text-red-300',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${map[difficulty] || 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>
      {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
    </span>
  );
};

// ─── Skeleton Card ────────────────────────────────────────────────────────────
const SkeletonCard = () => (
  <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border dark:border-gray-700 border-gray-100 dark:border-gray-700 animate-pulse">
    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-3" />
    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-4" />
    <div className="flex gap-2 mb-4">
      <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-16" />
      <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-20" />
    </div>
    <div className="flex gap-2">
      <div className="h-9 bg-gray-200 dark:bg-gray-700 rounded-lg flex-1" />
      <div className="h-9 bg-gray-200 dark:bg-gray-700 rounded-lg flex-1" />
    </div>
  </div>
);

// ─── View Paper Modal ─────────────────────────────────────────────────────────
const ViewPaperModal: React.FC<{ paper: Paper | null; onClose: () => void }> = ({ paper, onClose }) => {
  const [lang, setLang] = useState<'en' | 'hi'>('en');
  if (!paper) return null;
  const hasHindi = hasVerifiedHindiPdf(paper);
  const rawUrl = getVerifiedPaperPdfUrl(paper, lang);
  const isReal = Boolean(rawUrl);
  const officialSrc = getOfficialPaperSource(paper);
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex flex-col bg-black/90 backdrop-blur-sm"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-900 flex-shrink-0">
        <div className="flex-1 min-w-0 mr-3">
          <p className="text-white font-semibold text-sm truncate">{paper.title}</p>
          <p className="text-gray-400 text-xs">{paper.year}</p>
        </div>
        {hasHindi && (
          <div className="flex gap-1 mr-3">
            {(['en', 'hi'] as const).map((l) => (
              <button key={l} onClick={() => setLang(l)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  lang === l ? 'bg-indigo-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}>
                {l === 'en' ? '🇬🇧 EN' : '🇮🇳 HI'}
              </button>
            ))}
          </div>
        )}
        <button onClick={onClose}
          className="w-9 h-9 bg-gray-700 hover:bg-red-600 text-white rounded-lg flex items-center justify-center transition-all flex-shrink-0">
          <X size={16} />
        </button>
      </div>
      {/* PDF Viewer */}
      <div className="flex-1 overflow-hidden">
        {isReal && rawUrl ? (
          <iframe src={rawUrl + '#toolbar=1&navpanes=0'} className="w-full h-full border-0" title={paper.title} />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-white gap-4 p-6 text-center">
            <FileText size={48} className="opacity-40" />
            <p className="text-lg font-semibold text-gray-100">Official Exam Archive Reference</p>
            <p className="text-sm text-gray-300 max-w-md">
              {[
                paper.examType?.name || paper.board?.name,
                paper.year ? `Year ${paper.year}` : null,
                paper.totalMarks ? `${paper.totalMarks} marks` : null,
                (paper as any).durationMinutes ? `${(paper as any).durationMinutes} min` : null,
              ]
                .filter(Boolean)
                .join(' · ')}{' '}
              — CareerPilot does not host a downloadable PDF for this paper. Visit {officialSrc.authority} for official archives.
            </p>
            {officialSrc.isInternal ? (
              <Link
                to={officialSrc.url}
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
              >
                {officialSrc.label}
              </Link>
            ) : (
              <a
                href={officialSrc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
              >
                {officialSrc.label} ({officialSrc.authority}) ↗
              </a>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

// ─── Practice Start Modal ─────────────────────────────────────────────────────
const PracticeStartModal: React.FC<{
  paper: Paper | null;
  onClose: () => void;
  onStart: (lang: 'en' | 'hi') => void;
  starting: boolean;
}> = ({ paper, onClose, onStart, starting }) => {
  const [lang, setLang] = useState<'en' | 'hi'>('en');
  if (!paper) return null;
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl max-w-md w-full p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-center mb-5">
          <div className="w-14 h-14 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
            <PlayCircle size={28} className="text-white" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">🎯 Start Practice Exam</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1 line-clamp-2">{paper.title}</p>
        </div>
        <div className="grid grid-cols-2 gap-3 mb-5">
          {[
            { icon: '📊', label: 'Total Marks', value: paper.totalMarks || '—' },
            { icon: '⏱️', label: 'Duration', value: (paper as any).durationMinutes ? `${(paper as any).durationMinutes} min` : '—' },
            { icon: '📈', label: 'Difficulty', value: paper.difficulty || '—' },
            { icon: '📅', label: 'Year', value: paper.year },
          ].map(({ icon, label, value }) => (
            <div key={label} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-center">
              <div className="text-base mb-0.5">{icon}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">{label}</div>
              <div className="font-bold text-gray-800 dark:text-gray-100 text-sm">{String(value)}</div>
            </div>
          ))}
        </div>
        <div className="mb-4">
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Language</p>
          <div className="flex gap-2">
            {(['en', 'hi'] as const).map((l) => (
              <button key={l} onClick={() => setLang(l)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all ${
                  lang === l ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/30 text-violet-700 dark:text-violet-300'
                  : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:border-gray-600'
                }`}>
                {l === 'en' ? '🇬🇧 English' : '🇮🇳 Hindi'}
              </button>
            ))}
          </div>
        </div>
        <div className="bg-amber-50 dark:bg-amber-950/30 border dark:border-gray-700 border-amber-200 dark:border-amber-800 rounded-xl p-3 mb-5 flex items-start gap-2">
          <AlertCircle size={15} className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
          <p className="text-amber-700 dark:text-amber-300 text-xs">⚠️ Once started, the timer cannot be paused. Ensure you have a stable connection.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800 transition-all">
            Cancel
          </button>
          <button onClick={() => onStart(lang)} disabled={starting}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-60">
            {starting ? <Loader2 size={16} className="animate-spin" /> : <PlayCircle size={16} />}
            {starting ? 'Starting...' : 'Start Exam →'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

// ─── Paper Card ───────────────────────────────────────────────────────────────
interface PaperCardProps {
  paper: Paper;
  category: string;
  bookmarked: boolean;
  onBookmark: (id: string) => void;
  onView: (paper: Paper) => void;
  onDownload: (paper: Paper, lang: 'en' | 'hi') => void;
  onPractice: (paper: Paper) => void;
  onViewDetail: (paper: Paper) => void;
  downloadOpenId: string | null;
  setDownloadOpenId: (id: string | null) => void;
}

const PaperCard: React.FC<PaperCardProps> = ({
  paper, category, bookmarked, onBookmark,
  onView, onDownload, onPractice, onViewDetail,
  downloadOpenId, setDownloadOpenId,
}) => {
  const hasFile = hasVerifiedPaperPdf(paper);
  const hasHindi = hasVerifiedHindiPdf(paper);
  const officialSrc = getOfficialPaperSource(paper);
  const accentMap: Record<string, string> = {
    school: 'border-blue-200 dark:border-blue-800 hover:border-blue-400 dark:hover:border-blue-500',
    college: 'border-purple-200 dark:border-purple-800 hover:border-purple-400 dark:hover:border-purple-500',
    competitive: 'border-orange-200 dark:border-orange-800 hover:border-orange-400 dark:hover:border-orange-500',
  };
  const accentBtn: Record<string, string> = {
    school: 'bg-blue-600 hover:bg-blue-700',
    college: 'bg-purple-600 hover:bg-purple-700',
    competitive: 'bg-orange-600 hover:bg-orange-700',
  };
  const accentOutline: Record<string, string> = {
    school: 'border-blue-500 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 dark:bg-blue-900/30 dark:hover:bg-blue-950',
    college: 'border-purple-500 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/30 dark:bg-purple-900/30 dark:hover:bg-purple-950',
    competitive: 'border-orange-500 text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/30 dark:bg-orange-900/30 dark:hover:bg-orange-950',
  };

  return (
    <motion.div
      layout
      className={`bg-white dark:bg-gray-800 rounded-2xl border-2 ${accentMap[category] || 'border-gray-200 dark:border-gray-700'} transition-all duration-300 hover:shadow-xl dark:hover:shadow-gray-900/50 hover:-translate-y-1 flex flex-col overflow-hidden group`}
    >
      {/* Card Header */}
      <div className="p-5 flex-1 cursor-pointer" onClick={() => onViewDetail(paper)}>
        <div className="flex items-start justify-between gap-2 mb-3">
          <h3 className="font-bold text-gray-900 dark:text-white text-sm leading-snug line-clamp-2 flex-1">
            {paper.title}
          </h3>
          <button
            id={`bookmark-${paper.id}`}
            onClick={(e) => { e.stopPropagation(); onBookmark(paper.id); }}
            className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all ${bookmarked ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 dark:bg-indigo-900/50 dark:text-indigo-400' : 'text-gray-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/30'}`}
            title={bookmarked ? 'Remove bookmark' : 'Bookmark paper'}
          >
            {bookmarked ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
          </button>
        </div>

        {/* Badges row 1 */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 rounded-full text-xs font-semibold">
            {paper.year}
          </span>
          {paper.subject?.name && (
            <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-xs">
              {paper.subject.name}
            </span>
          )}
          {paper.board?.shortName && (
            <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-full text-xs">
              {paper.board.shortName}
            </span>
          )}
          {paper.classLevel && (
            <span className="px-2 py-0.5 bg-sky-100 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300 rounded-full text-xs">
              Class {paper.classLevel}
            </span>
          )}
        </div>

        {/* Badges row 2 */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          <DifficultyBadge difficulty={paper.difficulty} />
          {hasVerifiedSolution(paper) && (
            <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 rounded-full text-xs font-medium flex items-center gap-1">
              <CheckCircle size={10} /> Solutions
            </span>
          )}
          {(paper as any).hasDigitalExam && (
            <span className="px-2 py-0.5 bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300 rounded-full text-xs font-medium flex items-center gap-1">
              <PlayCircle size={10} /> Practice
            </span>
          )}
          {/* Language badges */}
          <span className="px-2 py-0.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-xs">🇬🇧 EN</span>
          {hasHindi && (
            <span className="px-2 py-0.5 bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-full text-xs">🇮🇳 HI</span>
          )}
        </div>

        {/* Download count */}
        <div className="flex items-center gap-1 text-gray-400 dark:text-gray-500 dark:text-gray-400 text-xs">
          <Download size={11} />
          <span>{paper.downloadCount.toLocaleString()} downloads</span>
          {paper.totalMarks && (
            <>
              <span className="mx-1">·</span>
              <Award size={11} />
              <span>{paper.totalMarks} marks</span>
            </>
          )}
          {(paper as any).durationMinutes && (
            <>
              <span className="mx-1">·</span>
              <Clock size={11} />
              <span>{(paper as any).durationMinutes}m</span>
            </>
          )}
        </div>
      </div>

      {/* Card Actions */}
      <div className="px-3 pb-3 flex gap-2 relative" onClick={(e) => e.stopPropagation()}>
        {hasFile ? (
          <>
            <button id={`view-${paper.id}`} onClick={() => onView(paper)}
              className={`flex-1 flex items-center justify-center gap-1 py-2 rounded-xl border-2 text-xs font-semibold transition-all ${accentOutline[category] || 'border-indigo-500 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30'}`}
              title="View PDF">
              <Eye size={13} /> View
            </button>
            <div className="flex-1 relative">
              <button id={`download-${paper.id}`}
                onClick={(e) => { e.stopPropagation(); setDownloadOpenId(downloadOpenId === paper.id ? null : paper.id); }}
                className={`w-full flex items-center justify-center gap-1 py-2 rounded-xl text-white text-xs font-semibold transition-all ${accentBtn[category] || 'bg-indigo-600 hover:bg-indigo-700'}`}
                title="Download PDF">
                <Download size={13} /> DL {hasHindi && <ChevronDown size={11} className="ml-0.5" />}
              </button>
              {downloadOpenId === paper.id && (
                <div className="absolute bottom-full mb-2 left-0 right-0 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border dark:border-gray-700 border-gray-100 overflow-hidden z-50">
                  <button onClick={() => { onDownload(paper, 'en'); setDownloadOpenId(null); }}
                    className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-blue-900/30 text-left transition-colors">
                    📄 English PDF
                  </button>
                  {hasHindi && (
                    <button onClick={() => { onDownload(paper, 'hi'); setDownloadOpenId(null); }}
                      className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-orange-50 dark:hover:bg-orange-900/30 text-left border-t dark:border-gray-700 border-gray-100 transition-colors">
                      📄 Hindi PDF
                    </button>
                  )}
                </div>
              )}
            </div>
          </>
        ) : officialSrc.isInternal ? (
          <Link
            to={officialSrc.url}
            className="flex-[2] flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-indigo-300 dark:border-indigo-700 bg-indigo-50/70 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 text-xs font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-all"
            title={officialSrc.authority}
          >
            Official source
          </Link>
        ) : (
          <a
            href={officialSrc.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-[2] flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-indigo-300 dark:border-indigo-700 bg-indigo-50/70 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 text-xs font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-all"
            title={`Visit ${officialSrc.authority}`}
          >
            Official source ↗
          </a>
        )}
        {/* PRACTICE */}
        {(paper as any).hasDigitalExam ? (
          <button id={`practice-${paper.id}`} onClick={() => onPractice(paper)}
            className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl text-white text-xs font-semibold bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 transition-all"
            title="Start Practice Exam">
            <PlayCircle size={13} /> Practice
          </button>
        ) : (
          <button disabled
            className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl text-gray-400 dark:text-gray-500 dark:text-gray-400 text-xs font-semibold bg-gray-100 dark:bg-gray-700 opacity-60 cursor-not-allowed"
            title="No digital exam available">
            <PlayCircle size={13} /> Practice
          </button>
        )}
      </div>
    </motion.div>
  );
};

// ─── Paper Detail Modal ───────────────────────────────────────────────────────
interface DetailModalProps {
  paper: Paper | null;
  category: string;
  onClose: () => void;
  onDownload: (paper: Paper, lang: 'en' | 'hi') => void;
  onPractice: (paper: Paper) => void;
}

const PaperDetailModal: React.FC<DetailModalProps> = ({ paper, category, onClose, onDownload, onPractice }) => {
  const [lang, setLang] = useState<'en' | 'hi'>('en');
  if (!paper) return null;

  const accentBtn: Record<string, string> = {
    school: 'bg-blue-600 hover:bg-blue-700',
    college: 'bg-purple-600 hover:bg-purple-700',
    competitive: 'bg-orange-600 hover:bg-orange-700',
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0, y: 20 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal header */}
        <div className={`bg-gradient-to-r ${CATEGORY_CONFIG[category]?.gradient || 'from-indigo-600 to-purple-600'} p-6 rounded-t-3xl relative`}>
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 bg-white dark:bg-gray-800/20 hover:bg-white dark:bg-gray-800/30 rounded-full flex items-center justify-center text-white transition-colors">
            <X size={16} />
          </button>
          <div className="text-white">
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="px-3 py-1 bg-white dark:bg-gray-800/20 rounded-full text-sm">{paper.year}</span>
              {paper.subject?.name && <span className="px-3 py-1 bg-white dark:bg-gray-800/20 rounded-full text-sm">{paper.subject.name}</span>}
            </div>
            <h2 className="text-xl font-bold leading-tight">{paper.title}</h2>
            {paper.description && <p className="text-white/80 text-sm mt-2">{paper.description}</p>}
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Metadata grid */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Year', value: paper.year },
              { label: 'Subject', value: paper.subject?.name || '—' },
              { label: 'Board / Exam', value: paper.board?.name || paper.examType?.name || '—' },
              { label: 'Class', value: paper.classLevel ? `Class ${paper.classLevel}` : '—' },
              { label: 'Total Marks', value: paper.totalMarks || '—' },
              { label: 'Duration', value: (paper as any).durationMinutes ? `${(paper as any).durationMinutes} min` : '—' },
              { label: 'Difficulty', value: paper.difficulty || '—' },
              { label: 'Downloads', value: paper.downloadCount.toLocaleString() },
            ].map(({ label, value }) => (
              <div key={label} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">{label}</div>
                <div className="text-sm font-semibold text-gray-800 dark:text-gray-100">{String(value)}</div>
              </div>
            ))}
          </div>

          {/* Paper Document Section */}
          <div>
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
              <FileText size={14} /> Paper Document
            </h3>
            {hasVerifiedPaperPdf(paper) ? (
              <div className="flex flex-wrap gap-2">
                <button onClick={() => onDownload(paper, 'en')} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-medium transition-all ${accentBtn[category] || 'bg-indigo-600 hover:bg-indigo-700'}`}>
                  🇬🇧 Download English
                </button>
                {hasVerifiedHindiPdf(paper) && (
                  <button onClick={() => onDownload(paper, 'hi')} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium transition-all">
                    🇮🇳 Download Hindi
                  </button>
                )}
                {hasVerifiedSolution(paper) && (
                  <button
                    onClick={() => {
                      const solUrl = getVerifiedSolutionUrl(paper);
                      if (solUrl) window.open(solUrl, '_blank', 'noopener,noreferrer');
                    }}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition-all"
                  >
                    <CheckCircle size={14} /> Solutions (EN)
                  </button>
                )}
              </div>
            ) : (() => {
              const officialSrc = getOfficialPaperSource(paper);
              return (
                <div className="p-4 bg-slate-50 dark:bg-gray-800/80 border border-slate-200 dark:border-gray-700 rounded-xl text-xs text-slate-700 dark:text-gray-300 space-y-2.5">
                  <p>
                    CareerPilot does not host a file for this record ({[paper.examType?.name || paper.board?.shortName, paper.year, paper.totalMarks ? `${paper.totalMarks} marks` : null, (paper as any).durationMinutes ? `${(paper as any).durationMinutes} min` : null].filter(Boolean).join(' · ')}). Refer to the conducting authority for official past papers.
                  </p>
                  {officialSrc.isInternal ? (
                    <Link
                      to={officialSrc.url}
                      onClick={onClose}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-colors"
                    >
                      {officialSrc.label}
                    </Link>
                  ) : (
                    <a
                      href={officialSrc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-colors"
                    >
                      {officialSrc.label}: {officialSrc.authority} ↗
                    </a>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Practice Section */}
          {(paper as any).hasDigitalExam && (
            <div className="bg-violet-50 dark:bg-violet-950/30 border dark:border-gray-700 border-violet-200 dark:border-violet-800 rounded-2xl p-5">
              <h3 className="text-sm font-bold text-violet-800 dark:text-violet-300 mb-3 flex items-center gap-2">
                <PlayCircle size={14} /> Practice Exam
              </h3>
              <div className="grid grid-cols-3 gap-3 mb-4 text-center">
                <div>
                  <div className="text-lg font-bold text-violet-700 dark:text-violet-300">—</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Questions</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-violet-700 dark:text-violet-300">{paper.totalMarks || '—'}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Total Marks</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-violet-700 dark:text-violet-300">{(paper as any).durationMinutes ? `${(paper as any).durationMinutes}m` : '—'}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Duration</div>
                </div>
              </div>
              <div className="flex gap-3 mb-3">
                <span className="text-sm text-gray-600 dark:text-gray-400 self-center">Language:</span>
                <div className="flex gap-2">
                  {(['en', 'hi'] as const).map((l) => (
                    <button key={l} onClick={() => setLang(l)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${lang === l ? 'bg-violet-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border dark:border-gray-700 border-gray-200 dark:border-gray-600'}`}>
                      {l === 'en' ? '🇬🇧 English' : '🇮🇳 Hindi'}
                    </button>
                  ))}
                </div>
              </div>
              <button onClick={() => onPractice(paper)} className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-semibold transition-all flex items-center justify-center gap-2">
                <PlayCircle size={16} /> Start Practice Exam
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const PapersCategoryPage: React.FC = () => {
  const { category = 'school' } = useParams<{ category: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // Guard: unknown category → render a proper not-found page with noindex
  if (!CATEGORY_CONFIG[category]) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center p-8 bg-gray-50 dark:bg-gray-900">
        <SEOHead
          title="Page Not Found — CareerPilot"
          description="The papers category you requested does not exist."
          noindex
        />
        <FileText size={64} className="text-gray-300 dark:text-gray-600 mb-6" />
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-3">Category Not Found</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-6">
          The papers category <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded text-sm">{category}</code> does not exist.
          <br />
          Please choose one of: School, College, or Competitive.
        </p>
        <a
          href="/papers"
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold transition-colors"
        >
          Browse All Papers
        </a>
      </div>
    );
  }

  const config = CATEGORY_CONFIG[category];

  const [papers, setPapers] = useState<Paper[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasFetched, setHasFetched] = useState(false);
  const DEFAULT_SUBJECTS: Subject[] = [
    { id: '67b936d9-f538-444a-939e-2f22b74070a2', name: 'Biology', slug: 'biology', code: 'BIO', icon: '', color: '' },
    { id: '7878d2b9-623c-42cb-b700-4b2a95fffa7d', name: 'Chemistry', slug: 'chemistry', code: 'CHEM', icon: '', color: '' },
    { id: '50c8e31a-e70a-47d0-a078-43d9a04a0808', name: 'Computer Science', slug: 'computer-science', code: 'CS', icon: '', color: '' },
    { id: 'ef8b43f9-7ea2-4a0b-a36a-2ee58db8a230', name: 'English', slug: 'english', code: 'ENG', icon: '', color: '' },
    { id: 'c16ba208-b80c-4c4f-94a5-926d5fe06be6', name: 'Mathematics', slug: 'mathematics', code: 'MATH', icon: '', color: '' },
    { id: '400492cb-5e76-4be9-813d-a511394f4c4a', name: 'Physics', slug: 'physics', code: 'PHY', icon: '', color: '' },
    { id: '6fdf0f4e-2895-46aa-b2b9-4d6d338db7c4', name: 'Reasoning', slug: 'reasoning', code: 'REAS', icon: '', color: '' },
  ];

  const [boards, setBoards] = useState<Board[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>(DEFAULT_SUBJECTS);
  const [years, setYears] = useState<number[]>([2024]);
  const [totalPapers, setTotalPapers] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedPaper, setSelectedPaper] = useState<Paper | null>(null);
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'year');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [examStarting, setExamStarting] = useState<string | null>(null);
  const [viewPaper, setViewPaper] = useState<Paper | null>(null);
  const [practiceModalPaper, setPracticeModalPaper] = useState<Paper | null>(null);
  const [practiceStarting, setPracticeStarting] = useState(false);
  const [downloadOpenId, setDownloadOpenId] = useState<string | null>(null);

  // Close download dropdown when clicking outside
  useEffect(() => {
    if (!downloadOpenId) return;
    const handler = () => setDownloadOpenId(null);
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, [downloadOpenId]);

  const LIMIT = 12;

  // Read filters from URL
  const getFilter = (key: string) => searchParams.get(key) || '';
  const setFilter = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) newParams.set(key, value);
    else newParams.delete(key);
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const activeFilterCount = Array.from(searchParams.entries())
    .filter(([k]) => !['page', 'sort'].includes(k)).length;

  const clearFilters = () => {
    const newParams = new URLSearchParams();
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  // Fetch meta data
  useEffect(() => {
    Promise.all([
      papersApi.getBoards(),
      papersApi.getSubjects(),
      papersApi.getAvailableYears(),
    ]).then(([b, s, y]) => {
      setBoards(b);
      setSubjects(s);
      setYears(y);
    });

    // Load bookmarks
    const saved = localStorage.getItem('paper_bookmarks');
    if (saved) setBookmarks(new Set(JSON.parse(saved)));
  }, []);

  // Fetch papers
  const fetchPapers = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {
        category,
        page: Number(searchParams.get('page') || 1),
        limit: LIMIT,
        sortBy: searchParams.get('sort') || 'year',
      };
      const filterKeys = ['classLevel', 'board', 'subject', 'stream', 'year', 'state', 'semester', 'examType', 'hasSolution'];
      filterKeys.forEach(k => {
        const v = searchParams.get(k);
        if (v) params[k] = k === 'year' || k === 'semester' ? Number(v) : v;
      });
      if (searchParams.get('hasDigitalExam')) params.hasDigitalExam = true;

      const result = await papersApi.searchPapers(params);
      setPapers(result.papers);
      setTotalPapers(result.pagination.total);
      setTotalPages(result.pagination.totalPages);
      setCurrentPage(result.pagination.page);
    } catch (_err) {
      setPapers([]);
    } finally {
      setLoading(false);
      setHasFetched(true);
    }
  }, [category, searchParams]);

  useEffect(() => { fetchPapers(); }, [fetchPapers]);

  const handleBookmark = (paperId: string) => {
    setBookmarks(prev => {
      const next = new Set(prev);
      if (next.has(paperId)) next.delete(paperId);
      else next.add(paperId);
      localStorage.setItem('paper_bookmarks', JSON.stringify(Array.from(next)));
      return next;
    });
    papersApi.toggleBookmark?.(paperId).catch(() => {});
  };

  const handleDownload = async (paper: Paper, lang: 'en' | 'hi' = 'en') => {
    const rawUrl = getVerifiedPaperPdfUrl(paper, lang);

    if (!rawUrl) { alert('A direct file download is not hosted for this paper. Please visit the Official source link.'); return; }

    // Track download (fire-and-forget)
    papersApi.downloadPaper(paper.id, lang).catch(() => {});

    const filename = `${paper.title.replace(/[^a-z0-9]/gi, '_')}_${paper.year}_${lang === 'en' ? 'English' : 'Hindi'}.pdf`;

    // Detect if URL is cross-origin
    const isCrossOrigin = (() => {
      try { return new URL(rawUrl).origin !== window.location.origin; }
      catch { return true; }
    })();

    const isCloudinary = rawUrl.includes('cloudinary.com') && rawUrl.includes('/upload/');

    // Cloudinary: insert fl_attachment flag so their server sends Content-Disposition: attachment
    const getDownloadUrl = (url: string) => {
      if (isCloudinary) {
        const clean = filename.replace(/[^a-zA-Z0-9]/g, '_');
        return url.replace('/upload/', `/upload/fl_attachment:${clean}/`);
      }
      return url;
    };
    const downloadUrl = getDownloadUrl(rawUrl);

    // For non-Cloudinary cross-origin URLs, skip fetch (would CORS-fail) and open directly
    if (isCrossOrigin && !isCloudinary) {
      window.open(downloadUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    // For same-origin or Cloudinary: fetch → blob → <a download> (actually saves to disk)
    try {
      const response = await fetch(downloadUrl, { mode: 'cors' });
      if (!response.ok) throw new Error('fetch failed');
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000);
    } catch {
      // Final fallback: open in new tab
      window.open(downloadUrl, '_blank', 'noopener,noreferrer');
    }
  };


  const handleView = (paper: Paper) => {
    const isMobile = window.innerWidth < 768;
    if (isMobile) {
      const url = getVerifiedPaperPdfUrl(paper, 'en');
      if (url) {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        setViewPaper(paper);
      }
    } else {
      setViewPaper(paper);
    }
  };

  const handlePractice = (paper: Paper) => {
    setPracticeModalPaper(paper);
  };

  const handleStartExam = async (lang: 'en' | 'hi') => {
    if (!practiceModalPaper) return;
    setPracticeStarting(true);
    try {
      const attempt = await examApi.startExam(practiceModalPaper.id, lang);
      const attemptId = attempt.id || attempt.attemptId;
      if (!attemptId) throw new Error('No attempt ID returned from server');
      setPracticeModalPaper(null);
      navigate(`/papers/exam/${attemptId}`);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to start exam. Please try again.';
      alert(msg);
    }
    setPracticeStarting(false);
  };

  const handlePageChange = (page: number) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', String(page));
    setSearchParams(newParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const yearOptions = years.length > 0 ? years : [2024];

  // ─── Filter Sidebar Content ──────────────────────────────────────────────
  const FilterSidebar = () => (
    <div className="space-y-6">
      {/* Active filter count + clear */}
      <div className="flex items-center justify-between">
        <span className="font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
          <Filter size={16} /> Filters
          {activeFilterCount > 0 && (
            <span className="w-5 h-5 bg-indigo-600 text-white rounded-full text-xs flex items-center justify-center">{activeFilterCount}</span>
          )}
        </span>
        {activeFilterCount > 0 && (
          <button onClick={clearFilters} className="text-xs text-red-500 hover:text-red-600 dark:hover:text-red-300 dark:text-red-400 font-medium">Clear all</button>
        )}
      </div>

      {/* School-specific filters */}
      {category === 'school' && (
        <>
          {/* Class pills */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Class</label>
            <div className="flex gap-2 flex-wrap">
              {['10', '11', '12'].map(cls => (
                <button key={cls} id={`filter-class-${cls}`}
                  onClick={() => setFilter('classLevel', getFilter('classLevel') === cls ? '' : cls)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all border dark:border-gray-700 ${getFilter('classLevel') === cls ? 'bg-blue-600 border-blue-600 text-white' : 'border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-blue-400'}`}
                >Class {cls}</button>
              ))}
            </div>
          </div>

          {/* Stream pills */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Stream</label>
            <div className="flex gap-2 flex-wrap">
              {[['science', 'Science'], ['commerce', 'Commerce'], ['arts', 'Arts']].map(([val, label]) => (
                <button key={val} id={`filter-stream-${val}`}
                  onClick={() => setFilter('stream', getFilter('stream') === val ? '' : val)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all border dark:border-gray-700 ${getFilter('stream') === val ? 'bg-blue-600 border-blue-600 text-white' : 'border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-blue-400'}`}
                >{label}</button>
              ))}
            </div>
          </div>

          {/* Board dropdown */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Board</label>
            <select id="filter-board" value={getFilter('board')} onChange={e => setFilter('board', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent">
              <option value="">All Boards</option>
              {boards.filter(b => b.type === 'central' || b.type === 'state').map(b => (
                <option key={b.id} value={b.slug}>{b.shortName}</option>
              ))}
            </select>
          </div>
        </>
      )}

      {/* College-specific filters */}
      {category === 'college' && (
        <>
          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Course</label>
            <select id="filter-course" value={getFilter('examType')} onChange={e => setFilter('examType', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent">
              <option value="">All Courses</option>
              {['btech', 'bca', 'mba', 'mca', 'bsc', 'bcom', 'ba'].map(c => (
                <option key={c} value={c}>{c.toUpperCase()}</option>
              ))}
            </select>
          </div>
          {/* Semester pills */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Semester</label>
            <div className="flex gap-1.5 flex-wrap">
              {[1,2,3,4,5,6,7,8].map(sem => (
                <button key={sem} id={`filter-sem-${sem}`}
                  onClick={() => setFilter('semester', getFilter('semester') === String(sem) ? '' : String(sem))}
                  className={`w-9 h-9 rounded-lg text-sm font-medium transition-all border dark:border-gray-700 ${getFilter('semester') === String(sem) ? 'bg-purple-600 border-purple-600 text-white' : 'border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-purple-400'}`}
                >{sem}</button>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Competitive-specific filters */}
      {category === 'competitive' && (
        <div>
          <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Exam</label>
          <select id="filter-exam" value={getFilter('examType')} onChange={e => setFilter('examType', e.target.value)}
            className="w-full px-3 py-2 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-orange-500 focus:border-transparent">
            <option value="">All Exams</option>
            <optgroup label="Engineering">
              <option value="jee-main">JEE Main</option>
              <option value="jee-advanced">JEE Advanced</option>
              <option value="gate">GATE</option>
            </optgroup>
            <optgroup label="Medical">
              <option value="neet-ug">NEET UG</option>
            </optgroup>
            <optgroup label="Government">
              <option value="ssc-cgl">SSC CGL</option>
              <option value="upsc-prelims">UPSC Prelims</option>
              <option value="ibps-po">IBPS PO</option>
              <option value="rrb-ntpc">RRB NTPC</option>
            </optgroup>
            <optgroup label="Management">
              <option value="cat">CAT</option>
            </optgroup>
          </select>
        </div>
      )}

      {/* Common filters */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Subject</label>
        <select id="filter-subject" value={getFilter('subject')} onChange={e => setFilter('subject', e.target.value)}
          className="w-full px-3 py-2 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
          <option value="">All Subjects</option>
          {subjects.map(s => <option key={s.id} value={s.slug}>{s.name}</option>)}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Year</label>
        <select id="filter-year" value={getFilter('year')} onChange={e => setFilter('year', e.target.value)}
          className="w-full px-3 py-2 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
          <option value="">All Years</option>
          {yearOptions.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {/* Toggle filters */}
      <div className="space-y-3">
        {[
          { key: 'hasSolution', label: 'With Solutions', icon: CheckCircle },
          ...(category !== 'college' ? [{ key: 'hasDigitalExam', label: 'Practice Available', icon: PlayCircle }] : []),
        ].map(({ key, label, icon: Icon }) => (
          <label key={key} className="flex items-center justify-between cursor-pointer group">
            <span className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <Icon size={14} className="text-gray-400" /> {label}
            </span>
            <div
              onClick={() => setFilter(key, getFilter(key) ? '' : 'true')}
              className={`w-10 h-5 rounded-full transition-all relative cursor-pointer ${getFilter(key) ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-600'}`}
            >
              <div className={`absolute top-0.5 w-4 h-4 bg-white dark:bg-gray-800 rounded-full shadow transition-all ${getFilter(key) ? 'left-5' : 'left-0.5'}`} />
            </div>
          </label>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <SEOHead
        title={`${config.title} — CareerPilot`}
        description={config.description}
        canonicalUrl={`https://careerpilot.software/papers/${category}`}
        robots="noindex,follow"
      />
      {/* Hero Banner */}
      <div className={`bg-gradient-to-r ${config.gradient} relative overflow-hidden`}>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-20 -right-20 w-96 h-96 bg-white dark:bg-gray-800 rounded-full" />
          <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-white dark:bg-gray-800 rounded-full" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <button onClick={() => navigate('/papers')} className="flex items-center gap-1.5 text-white/80 hover:text-white mb-4 text-sm transition-colors">
            <ArrowLeft size={16} /> Back to Papers
          </button>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-4xl">{config.emoji}</span>
            <h1 className="text-3xl md:text-4xl font-extrabold text-white">{config.title}</h1>
          </div>
          <p className="text-white/80 text-lg max-w-2xl">{config.description}</p>
          <div className="mt-4 flex items-center gap-4">
            <div data-dynamic-region="true" className="bg-white dark:bg-gray-800/20 rounded-xl px-4 py-2 text-white font-semibold">
              {hasFetched ? `${totalPapers.toLocaleString()} papers found` : <span className="inline-block w-24 h-5 bg-white/20 rounded animate-pulse" aria-hidden="true" />}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex gap-8">
          {/* Sidebar — desktop */}
          <aside className="hidden lg:block w-72 flex-shrink-0">
            <div className="sticky top-24 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
              <FilterSidebar />
            </div>
          </aside>

          {/* Main content */}
          <div className="flex-1 min-w-0">
            {/* Exam Guide Interlinking Banner */}
            {EXAM_GUIDE_PROMOS[category] && (
              <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-primary-50 via-indigo-50/60 to-purple-50/40 dark:from-primary-950/40 dark:via-indigo-950/30 dark:to-purple-950/20 border border-primary-100 dark:border-primary-900/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/60 text-primary-600 dark:text-primary-400 flex items-center justify-center font-bold flex-shrink-0">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                      {EXAM_GUIDE_PROMOS[category].title}
                    </h3>
                    <p className="text-xs text-gray-600 dark:text-gray-300">
                      {EXAM_GUIDE_PROMOS[category].description}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap flex-shrink-0">
                  {EXAM_GUIDE_PROMOS[category].links.map((link, idx) => (
                    <Link
                      key={idx}
                      to={link.href}
                      className="px-3.5 py-1.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold inline-flex items-center gap-1 shadow-sm transition-colors whitespace-nowrap"
                    >
                      <span>{link.label}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Sort + filter toggle */}
            <div className="flex items-center justify-between mb-6 gap-4">
              <div data-dynamic-region="true" className="text-sm text-gray-600 dark:text-gray-400">
                {hasFetched ? (loading ? 'Loading...' : `Showing ${papers.length} of ${totalPapers} papers`) : <span className="inline-block w-32 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" aria-hidden="true" />}
              </div>
              <div className="flex items-center gap-3">
                <select
                  value={sortBy}
                  onChange={e => { setSortBy(e.target.value); setFilter('sort', e.target.value); }}
                  className="px-3 py-2 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="year">Newest First</option>
                  <option value="downloads">Most Downloaded</option>
                  <option value="recent">Recently Added</option>
                </select>
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden flex items-center gap-2 px-3 py-2 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-700 dark:text-gray-300"
                >
                  <SlidersHorizontal size={16} />
                  Filters {activeFilterCount > 0 && <span className="bg-indigo-600 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center">{activeFilterCount}</span>}
                </button>
              </div>
            </div>

            {/* Papers Grid (Live Data Dynamic Region) */}
            <div data-dynamic-region="true">
            {!hasFetched || loading ? (
              <div className="min-h-[500px] grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5" aria-hidden="true">
                {Array(6).fill(0).map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : papers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <FileText size={48} className="text-gray-300 dark:text-gray-600 dark:text-gray-400 mb-4" />
                <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">No papers found</h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6">Try adjusting your filters to see more results</p>
                <button onClick={clearFilters} className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-all">
                  Clear Filters
                </button>
              </div>
            ) : (
              <motion.div
                className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"
                initial="hidden"
                animate="visible"
                variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
              >
                {papers.map((paper) => (
                  <motion.div
                    key={paper.id}
                    variants={{
                      hidden: { opacity: 0, y: 20 },
                      visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 200, damping: 20 } }
                    }}
                  >
                    <PaperCard
                      paper={paper}
                      category={category}
                      bookmarked={bookmarks.has(paper.id)}
                      onBookmark={handleBookmark}
                      onView={handleView}
                      onDownload={handleDownload}
                      onPractice={handlePractice}
                      onViewDetail={setSelectedPaper}
                      downloadOpenId={downloadOpenId}
                      setDownloadOpenId={setDownloadOpenId}
                    />
                    {examStarting === paper.id && (
                      <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 flex flex-col items-center gap-4">
                          <Loader2 className="animate-spin text-indigo-600 dark:text-indigo-400" size={32} />
                          <p className="font-semibold text-gray-800 dark:text-gray-100">Starting exam...</p>
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}
              </motion.div>
            )}

            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1}
                  className="w-10 h-10 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 flex items-center justify-center text-gray-600 dark:text-gray-400 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-all">
                  <ChevronLeft size={18} />
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let page = i + 1;
                  if (totalPages > 5 && currentPage > 3) page = currentPage - 2 + i;
                  if (page > totalPages) return null;
                  return (
                    <button key={page} onClick={() => handlePageChange(page)}
                      className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${page === currentPage ? 'bg-indigo-600 text-white shadow-md' : 'border dark:border-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700'}`}>
                      {page}
                    </button>
                  );
                })}
                <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages}
                  className="w-10 h-10 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 flex items-center justify-center text-gray-600 dark:text-gray-400 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-all">
                  <ChevronRight size={18} />
                </button>
              </div>
            )}

            {/* Paper Request Board Callout */}
            <div className="mt-12 p-6 rounded-2xl bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-950/40 dark:to-purple-950/30 border border-indigo-100 dark:border-indigo-900/40 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold flex-shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">
                    Can't find a specific question paper or solution?
                  </h4>
                  <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5">
                    Post a request on our community board. Our student network and educators regularly source and upload requested papers.
                  </p>
                </div>
              </div>
              <Link
                to="/paper-requests"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold whitespace-nowrap shadow-sm transition-colors flex items-center gap-1.5 flex-shrink-0"
              >
                <span>Request Missing Paper</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
            <motion.div
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed inset-y-0 left-0 z-50 w-80 bg-white dark:bg-gray-900 shadow-2xl overflow-y-auto p-6 lg:hidden"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-bold text-gray-800 dark:text-gray-100 text-lg">Filters</h2>
                <button onClick={() => setSidebarOpen(false)} className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                  <X size={16} />
                </button>
              </div>
              <FilterSidebar />
              <button onClick={() => setSidebarOpen(false)}
                className={`w-full mt-6 py-3 rounded-xl text-white font-semibold bg-gradient-to-r ${config.gradient}`}>
                Apply Filters
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Paper Detail Modal */}
      <AnimatePresence>
        {selectedPaper && (
          <PaperDetailModal
            paper={selectedPaper}
            category={category}
            onClose={() => setSelectedPaper(null)}
            onDownload={handleDownload}
            onPractice={handlePractice}
          />
        )}
      </AnimatePresence>

      {/* View PDF Modal */}
      <AnimatePresence>
        {viewPaper && (
          <ViewPaperModal paper={viewPaper} onClose={() => setViewPaper(null)} />
        )}
      </AnimatePresence>

      {/* Practice Start Modal */}
      <AnimatePresence>
        {practiceModalPaper && (
          <PracticeStartModal
            paper={practiceModalPaper}
            onClose={() => setPracticeModalPaper(null)}
            onStart={handleStartExam}
            starting={practiceStarting}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default PapersCategoryPage;
