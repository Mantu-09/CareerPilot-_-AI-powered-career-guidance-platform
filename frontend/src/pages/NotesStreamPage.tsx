import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Search, ChevronRight, SlidersHorizontal, X, FileText,
  Eye, Lock, ChevronLeft, Loader2, BookOpen, Calendar, Globe
} from 'lucide-react';
import notesApi, { Note, NoteFilters, NoteSubject, NotesPagination } from '../services/notesApi';
import { getSEOMetadata, useSEO, SEOHead } from '../seo';

// ─── Skeleton ─────────────────────────────────────────────────────────────────
const SkeletonNoteCard = () => (
  <div className="bg-white dark:bg-gray-800 rounded-2xl shadow border border-gray-100 dark:border-gray-700 overflow-hidden animate-pulse">
    <div className="h-40 bg-gray-200 dark:bg-gray-700" />
    <div className="p-5">
      <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2" />
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-4" />
      <div className="flex gap-2 mb-4">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-16" />
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-14" />
      </div>
      <div className="flex gap-2">
        <div className="h-9 bg-gray-200 dark:bg-gray-700 rounded-xl flex-1" />
        <div className="h-9 bg-gray-200 dark:bg-gray-700 rounded-xl flex-1" />
      </div>
    </div>
  </div>
);

// ─── Note Card ────────────────────────────────────────────────────────────────
const NoteCard: React.FC<{ note: Note; streamSlug: string }> = ({ note, streamSlug }) => {
  const navigate = useNavigate();
  const dateStr = note.createdAt
    ? new Date(note.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : '';

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow dark:shadow-gray-900/40 border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col">
      {/* Thumbnail */}
      <div className="relative h-40 bg-gradient-to-br from-teal-500 to-emerald-600 flex-shrink-0 overflow-hidden">
        {note.thumbnailUrl ? (
          <img
            src={note.thumbnailUrl}
            alt={note.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <BookOpen className="w-12 h-12 text-white/60" />
          </div>
        )}
        {/* Subject pill overlay */}
        <div className="absolute bottom-2 left-2">
          <span className="px-2.5 py-1 bg-black/50 backdrop-blur-sm text-white rounded-full text-xs font-medium">
            {note.subject.name}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-semibold text-gray-800 dark:text-white text-base mb-2 line-clamp-2 leading-snug">
          {note.title}
        </h3>

        {/* Meta row */}
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-gray-400 mb-3">
          {note.pages && (
            <span className="inline-flex items-center gap-1">
              <FileText className="w-3 h-3" /> {note.pages} pages
            </span>
          )}
          {note.semesterOrYear && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3 h-3" /> {note.semesterOrYear}
            </span>
          )}
          {note.language && note.language !== 'English' && (
            <span className="inline-flex items-center gap-1">
              <Globe className="w-3 h-3" /> {note.language}
            </span>
          )}
          {dateStr && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3 h-3" /> {dateStr}
            </span>
          )}
        </div>

        {/* View count */}
        <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">
          {note.viewCount.toLocaleString()} views
        </p>

        {/* Action buttons */}
        <div className="flex gap-2 mt-auto">
          <button
            id={`view-note-${note.id}`}
            onClick={() => navigate(`/notes/${streamSlug}/${note.id}`)}
            className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-sm font-semibold transition-colors"
          >
            <Eye className="w-4 h-4" /> View Free
          </button>
          <button
            disabled
            title="Sign in to view full notes or purchase PDF downloads"
            className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 rounded-xl text-sm font-semibold cursor-not-allowed select-none"
          >
            <Lock className="w-4 h-4" /> Download
          </button>
        </div>
        <div className="mt-2 text-right">
          <Link
            to={`/copyright?source=notes&id=${encodeURIComponent(String(note.id))}`}
            className="text-[11px] text-gray-400 hover:text-rose-600 dark:hover:text-rose-400 underline"
          >
            Report copyright / abuse
          </Link>
        </div>
      </div>
    </div>
  );
};

// ─── Pagination ───────────────────────────────────────────────────────────────
const Pagination: React.FC<{ pg: NotesPagination; onPage: (p: number) => void }> = ({ pg, onPage }) => {
  if (pg.totalPages <= 1) return null;
  const pages = Array.from({ length: Math.min(pg.totalPages, 7) }, (_, i) => i + 1);
  return (
    <div className="flex items-center justify-center gap-2 mt-10">
      <button
        disabled={!pg.hasPrev}
        onClick={() => onPage(pg.page - 1)}
        className="p-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 disabled:opacity-40 hover:border-teal-400 transition-colors"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onPage(p)}
          className={`w-10 h-10 rounded-xl text-sm font-semibold transition-colors ${
            p === pg.page
              ? 'bg-teal-600 text-white'
              : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-teal-400'
          }`}
        >
          {p}
        </button>
      ))}
      <button
        disabled={!pg.hasNext}
        onClick={() => onPage(pg.page + 1)}
        className="p-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 disabled:opacity-40 hover:border-teal-400 transition-colors"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────
const NotesStreamPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const DEFAULT_STREAM_NAMES: Record<string, string> = {
  cbse: 'CBSE',
  jee: 'JEE',
  neet: 'NEET',
  upsc: 'UPSC',
  gate: 'GATE',
};
  const [streamName, setStreamName] = useState(() => (slug ? DEFAULT_STREAM_NAMES[slug.toLowerCase()] || '' : ''));
  const [streamNotFound, setStreamNotFound] = useState(false);
  const [subjects, setSubjects] = useState<NoteSubject[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [pagination, setPagination] = useState<NotesPagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasFetched, setHasFetched] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Filter state (kept in sync with URL searchParams)
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [subjectFilter, setSubjectFilter] = useState(searchParams.get('subject') || '');
  const [semesterFilter, setSemesterFilter] = useState(searchParams.get('semester') || '');
  const [sortFilter, setSortFilter] = useState<NoteFilters['sort']>(
    (searchParams.get('sort') as NoteFilters['sort']) || 'newest'
  );
  const [page, setPage] = useState(Number(searchParams.get('page') || 1));

  const searchDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  useSEO({
    ...getSEOMetadata('/papers'),
    title: `${streamName || 'Stream'} Handwritten Notes — CareerPilot`,
    description: `Browse free handwritten notes for ${streamName || 'this stream'}. Filter by subject, semester, and language.`,
  });

  // Load subjects (once per slug)
  useEffect(() => {
    if (!slug) return;
    notesApi.getSubjects(slug)
      .then(({ stream, subjects: subs }) => {
        setStreamName(stream.name);
        setSubjects(subs);
      })
      .catch((err) => {
        if (err?.response?.status === 404 && !DEFAULT_STREAM_NAMES[slug.toLowerCase()]) {
          setStreamNotFound(true);
        }
      });
  }, [slug]);

  // Load notes (whenever filters change)
  const fetchNotes = useCallback(() => {
    if (!slug) return;
    setLoading(true);
    const filters: NoteFilters = {
      subject: subjectFilter || undefined,
      semester: semesterFilter || undefined,
      search: search || undefined,
      sort: sortFilter,
      page,
      limit: 12,
    };
    notesApi.getNotes(slug, filters)
      .then(({ notes: n, pagination: pg }) => { setNotes(n); setPagination(pg); })
      .catch(() => {})
      .finally(() => { setLoading(false); setHasFetched(true); });
  }, [slug, subjectFilter, semesterFilter, search, sortFilter, page]);

  useEffect(() => { fetchNotes(); }, [fetchNotes]);

  // Keep URL in sync with filter state
  useEffect(() => {
    const params: Record<string, string> = {};
    if (search) params.search = search;
    if (subjectFilter) params.subject = subjectFilter;
    if (semesterFilter) params.semester = semesterFilter;
    if (sortFilter !== 'newest') params.sort = sortFilter!;
    if (page > 1) params.page = String(page);
    setSearchParams(params, { replace: true });
  }, [search, subjectFilter, semesterFilter, sortFilter, page, setSearchParams]);

  const handleSearch = (val: string) => {
    setSearch(val);
    setPage(1);
    if (searchDebounce.current) clearTimeout(searchDebounce.current);
  };

  const resetFilters = () => {
    setSearch(''); setSubjectFilter(''); setSemesterFilter(''); setSortFilter('newest'); setPage(1);
  };

  const hasActiveFilters = !!(search || subjectFilter || semesterFilter || (sortFilter && sortFilter !== 'newest'));

  // Unknown stream slug → show a noindex not-found page
  if (streamNotFound) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center p-8 bg-gray-50 dark:bg-gray-900">
        <SEOHead
          title="Notes Stream Not Found — CareerPilot"
          description="The notes stream you requested does not exist."
          noindex
        />
        <BookOpen size={64} className="text-gray-300 dark:text-gray-600 mb-6" />
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-3">Stream Not Found</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-6">
          The notes stream <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded text-sm">{slug}</code> does not exist.
        </p>
        <Link
          to="/notes"
          className="px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-semibold transition-colors"
        >
          Browse All Notes
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <SEOHead
        title={`${streamName || 'Stream'} Handwritten Notes — CareerPilot`}
        description={`Browse free handwritten notes for ${streamName || 'this stream'}. Filter by subject, semester, and language.`}
        canonicalUrl={`https://careerpilot.software/notes/${slug}`}
        robots="noindex,follow"
      />
      {/* Hero */}
      <div className="bg-gradient-to-r from-teal-600 via-emerald-600 to-green-500 text-white pt-12 pb-24 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-sm text-white/70 mb-6" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to="/notes" className="hover:text-white transition-colors">Handwritten Notes</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white font-medium">{streamName || '…'}</span>
          </nav>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            {streamName || 'Loading…'} Notes
          </h1>
          <p className="text-teal-100">
            Browse free handwritten notes — view in-app, download with purchase.
          </p>
        </div>
      </div>

      {/* Sticky filter bar */}
      <div className="sticky top-0 z-30 bg-white dark:bg-gray-800 shadow-md border-b border-gray-100 dark:border-gray-700 -mt-14">
        <div className="max-w-6xl mx-auto px-4 py-3">
          <div className="flex flex-wrap gap-2 items-center">
            {/* Search */}
            <div className="relative flex-1 min-w-[180px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                id="notes-search"
                type="search"
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search notes…"
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            {/* Subject */}
            <select
              id="notes-subject-filter"
              value={subjectFilter}
              onChange={(e) => { setSubjectFilter(e.target.value); setPage(1); }}
              className="py-2.5 px-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500 min-w-[130px]"
            >
              <option value="">All Subjects</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.slug}>{s.name}</option>
              ))}
            </select>

            {/* Semester/Year */}
            <input
              id="notes-semester-filter"
              type="text"
              value={semesterFilter}
              onChange={(e) => { setSemesterFilter(e.target.value); setPage(1); }}
              placeholder="Sem / Year"
              className="py-2.5 px-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 w-28"
            />

            {/* Sort */}
            <select
              id="notes-sort-filter"
              value={sortFilter}
              onChange={(e) => { setSortFilter(e.target.value as NoteFilters['sort']); setPage(1); }}
              className="py-2.5 px-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="newest">Newest</option>
              <option value="most_viewed">Most Viewed</option>
              <option value="a_z">A–Z</option>
            </select>

            {/* Reset */}
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="flex items-center gap-1 px-3 py-2.5 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm font-medium hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
              >
                <X className="w-3.5 h-3.5" /> Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Notes Grid */}
      <div data-dynamic-region="true" className="max-w-6xl mx-auto px-4 py-8">
        {!hasFetched || loading ? (
          <div className="min-h-[500px] grid sm:grid-cols-2 lg:grid-cols-3 gap-5" aria-hidden="true">
            {[...Array(9)].map((_, i) => <SkeletonNoteCard key={i} />)}
          </div>
        ) : notes.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">No notes found</h3>
            <p className="text-gray-400 dark:text-gray-500 mb-6">
              {hasActiveFilters ? 'Try adjusting your filters.' : 'No live notes are available in this directory right now. Browse our static exam guides or check back shortly.'}
            </p>
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="px-5 py-2.5 bg-teal-600 text-white rounded-xl font-semibold hover:bg-teal-700 transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Count */}
            <p data-dynamic-region="true" className="text-sm text-gray-500 dark:text-gray-400 mb-5">
              {hasFetched ? `${pagination?.total.toLocaleString() || 0} ${pagination?.total === 1 ? 'note' : 'notes'} found` : <span className="inline-block w-24 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" aria-hidden="true" />}
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {notes.map((note) => (
                <NoteCard key={note.id} note={note} streamSlug={slug!} />
              ))}
            </div>
            {pagination && (
              <Pagination pg={pagination} onPage={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default NotesStreamPage;
