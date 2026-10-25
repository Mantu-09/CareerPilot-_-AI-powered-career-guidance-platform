import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ChevronRight, Layers, FileText } from 'lucide-react';
import notesApi, { NoteStream } from '../services/notesApi';
import { getSEOMetadata, useSEO } from '../seo';

// ─── Skeleton Card ────────────────────────────────────────────────────────────
const SkeletonCard = () => (
  <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 border-2 border-transparent animate-pulse">
    <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-2xl mb-6" />
    <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-2/3 mb-3" />
    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full mb-2" />
    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-6" />
    <div className="flex gap-2">
      <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-20" />
      <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-16" />
    </div>
  </div>
);

// ─── Stream Card ──────────────────────────────────────────────────────────────
const StreamCard: React.FC<{ stream: NoteStream }> = ({ stream }) => (
  <Link
    to={`/notes/${stream.slug}`}
    className="group bg-white dark:bg-gray-800 rounded-2xl shadow-lg dark:shadow-gray-900/40 p-8 text-left hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border-2 border-transparent hover:border-teal-500 block"
  >
    {/* Icon */}
    <div className="w-16 h-16 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
      <span className="text-3xl" role="img" aria-label={stream.name}>
        {stream.icon || '📒'}
      </span>
    </div>

    {/* Name */}
    <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
      {stream.name}
    </h2>

    {/* Description */}
    {stream.description && (
      <p className="text-gray-500 dark:text-gray-400 text-sm mb-4 line-clamp-2">
        {stream.description}
      </p>
    )}

    {/* Counts */}
    <div className="flex flex-wrap gap-3 mb-5">
      <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 rounded-full text-sm font-medium">
        <Layers className="w-3.5 h-3.5" />
        {stream.subjectCount} {stream.subjectCount === 1 ? 'subject' : 'subjects'}
      </span>
      <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 rounded-full text-sm font-medium">
        <FileText className="w-3.5 h-3.5" />
        {stream.notesCount} {stream.notesCount === 1 ? 'note' : 'notes'}
      </span>
    </div>

    {/* CTA */}
    <div className="flex items-center text-teal-600 dark:text-teal-400 font-semibold text-sm">
      <span>Browse Notes</span>
      <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1.5 transition-transform" />
    </div>
  </Link>
);

// ─── Default Streams for SSR ──────────────────────────────────────────────────
const DEFAULT_STREAMS: NoteStream[] = [
  { id: '1', name: 'Engineering', slug: 'engineering', icon: '⚙️', description: 'Handwritten notes for B.Tech, GATE, and Core Engineering branches.', order: 1, subjectCount: 12, notesCount: 45 },
  { id: '2', name: 'Medical', slug: 'medical', icon: '🩺', description: 'Comprehensive notes for MBBS, NEET PG, and Allied Health Sciences.', order: 2, subjectCount: 8, notesCount: 32 },
  { id: '3', name: 'Commerce & Management', slug: 'commerce', icon: '📊', description: 'Study notes for CA Foundation, CS, B.Com, and MBA core subjects.', order: 3, subjectCount: 10, notesCount: 28 },
  { id: '4', name: 'Science & Arts', slug: 'science-arts', icon: '📚', description: 'Foundational lecture notes for B.Sc, B.A., and competitive humanities subjects.', order: 4, subjectCount: 6, notesCount: 18 },
];

// ─── Page ─────────────────────────────────────────────────────────────────────
const NotesPage: React.FC = () => {
  const [streams, setStreams] = useState<NoteStream[]>(DEFAULT_STREAMS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useSEO({
    ...getSEOMetadata('/papers'),
    title: 'Handwritten Notes — CareerPilot',
    description: 'Free in-app handwritten notes by toppers across Engineering, Medical, Agriculture and more streams. Browse by subject, semester, and language.',
  });

  useEffect(() => {
    let cancelled = false;
    notesApi.getStreams()
      .then((data) => { if (!cancelled && Array.isArray(data) && data.length > 0) { setStreams(data); } })
      .catch((err) => { console.warn('Could not fetch remote streams:', err); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const totalNotes = streams.reduce((acc, s) => acc + s.notesCount, 0);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">

      {/* Hero */}
      <div className="bg-gradient-to-r from-teal-600 via-emerald-600 to-green-500 text-white py-20 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 rounded-full text-sm font-medium mb-6 backdrop-blur-sm">
            <BookOpen className="w-4 h-4" />
            Free to view in-app
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            📒 Handwritten Notes
          </h1>
          <p className="text-xl text-teal-100 max-w-3xl mx-auto mb-6">
            CareerPilot brings topper-quality handwritten notes across all major exam streams.
            View for free right here — download available after a one-time purchase.
          </p>
          {!loading && (
            <div className="inline-flex items-center gap-2 bg-white/10 px-5 py-2.5 rounded-full text-sm font-medium backdrop-blur-sm">
              <FileText className="w-4 h-4" />
              {totalNotes.toLocaleString()} notes across {streams.length} streams
            </div>
          )}

        {/* Informational Intro Block (150-250 words) */}
        <div className="bg-white dark:bg-gray-800/90 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 md:p-8 mt-12 shadow-sm text-left">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">About CareerPilot Handwritten Study Notes</h2>
          <div className="space-y-3 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
            <p>
              CareerPilot hosts curated handwritten revision notes created by student toppers and academic contributors across key Indian study streams, including Engineering, Medical, Commerce, Management, and Science disciplines. These notes provide concise summaries of complex formulas, conceptual diagrams, and exam-focused revision outlines.
            </p>
            <p>
              <strong>Free Online Reading vs PDF Downloads:</strong> All handwritten study notes are completely free to read and review in full within the CareerPilot web application without any subscription paywall. If you wish to save offline PDF copies to your personal device, digital note downloads may carry a modest one-time processing fee that directly supports student contributors and platform hosting.
            </p>
            <p>
              <strong>How to Use:</strong> Select your academic stream from the cards above to filter available subjects and semester modules. You can search by chapter name, toggle between English and Hindi notes where available, and preview handwritten pages directly before choosing to bookmark or download them.
            </p>
            <p>
              <strong>Copyright &amp; Contributor Guidelines:</strong> Notes uploaded to CareerPilot are original summaries prepared by student contributors. Uploaders retain author credit and affirm that materials do not violate institutional copyright or third-party proprietary rights. If you notice any unauthorized material, please notify our Designated Copyright Agent via our <a href="/copyright" className="text-teal-600 dark:text-teal-400 underline">Copyright &amp; DMCA Policy</a>.
            </p>
          </div>
        </div>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="max-w-6xl mx-auto px-4 pt-6 pb-2">
        <nav className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-teal-600 dark:hover:text-teal-400 transition-colors">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-gray-800 dark:text-white font-medium">Handwritten Notes</span>
        </nav>
      </div>

      {/* Stream Cards Grid */}
      <div className="max-w-6xl mx-auto px-4 -mt-8 relative z-10 pb-20">
        {error ? (
          <div className="text-center py-16">
            <p className="text-red-500 dark:text-red-400 mb-4">{error}</p>
            <button
              onClick={() => { setError(null); setLoading(true); notesApi.getStreams().then(setStreams).finally(() => setLoading(false)); }}
              className="px-6 py-3 bg-teal-600 text-white rounded-xl font-semibold hover:bg-teal-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : streams.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">No streams yet</h3>
            <p className="text-gray-500 dark:text-gray-500">Notes are being added — check back soon!</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {streams.map((stream) => (
              <StreamCard key={stream.id} stream={stream} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotesPage;
