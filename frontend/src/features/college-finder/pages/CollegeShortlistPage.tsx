import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Bookmark,
  Trash2,
  Layers,
  Bot,
  MapPin,
  Award,
  ArrowLeft,
  Loader2,
  FileText,
  AlertCircle,
  LogIn,
  CheckSquare,
  Square,
  Sparkles,
} from 'lucide-react';
import {
  getUserShortlists,
  removeBookmark,
  addBookmark,
} from '../services/collegeFinderApi';
import { UserShortlistItem } from '../types/collegeFinder.types';
import { TrustBanner } from '../components/TrustBanner';
import toast from 'react-hot-toast';

export const CollegeShortlistPage: React.FC = () => {
  const navigate = useNavigate();
  const [shortlists, setShortlists] = useState<UserShortlistItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token') || localStorage.getItem('accessToken');
    const hasAuth = Boolean(token);
    setIsAuthenticated(hasAuth);

    if (hasAuth) {
      loadShortlists();
    } else {
      setLoading(false);
    }
  }, []);

  const loadShortlists = async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await getUserShortlists();
      setShortlists(items);
    } catch (err: any) {
      setError(err.message || 'Failed to load your shortlist');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (collegeId: string) => {
    try {
      await removeBookmark(collegeId);
      setShortlists((prev) => prev.filter((i) => i.collegeId !== collegeId));
      setSelectedIds((prev) => {
        const copy = new Set(prev);
        copy.delete(collegeId);
        return copy;
      });
      toast.success('Removed from shortlist');
    } catch (err: any) {
      toast.error('Failed to remove college');
    }
  };

  const handleToggleSelect = (collegeId: string) => {
    setSelectedIds((prev) => {
      const copy = new Set(prev);
      if (copy.has(collegeId)) copy.delete(collegeId);
      else {
        if (copy.size >= 4) {
          toast.error('You can select up to 4 colleges to compare');
          return copy;
        }
        copy.add(collegeId);
      }
      return copy;
    });
  };

  const handleCompareSelected = () => {
    if (selectedIds.size < 2) {
      toast.error('Please select at least 2 colleges to compare');
      return;
    }
    const selectedSlugs = shortlists
      .filter((s) => selectedIds.has(s.collegeId))
      .map((s) => s.slug);
    navigate(`/colleges/compare?slugs=${encodeURIComponent(selectedSlugs.join(','))}`);
  };

  const handleAskAiToChoose = () => {
    const names = shortlists.map((s) => s.name).slice(0, 5).join(', ');
    const msg = `Here is my college shortlist: ${names}. Can you help me evaluate and prioritize these based on ROI, placements, and reputation?`;
    navigate(`/colleges/advisor?message=${encodeURIComponent(msg)}`);
  };

  const handleSaveNote = async (collegeId: string) => {
    try {
      await addBookmark(collegeId, noteText);
      setShortlists((prev) =>
        prev.map((s) => (s.collegeId === collegeId ? { ...s, note: noteText } : s))
      );
      setEditingNoteId(null);
      toast.success('Note updated');
    } catch (err: any) {
      toast.error('Failed to save note');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 pb-20">
      <Helmet>
        <title>My College Shortlist &amp; Bookmarks | CareerPilot</title>
        <meta
          name="description"
          content="View and organize your bookmarked universities, add custom notes, compare selected colleges side-by-side, and ask AI to help you choose."
        />
        <link rel="canonical" href="https://careerpilot.software/colleges/shortlist" />
      </Helmet>

      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 px-4 sm:px-6 py-6 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link to="/colleges" className="text-xs text-indigo-600 hover:underline flex items-center gap-1 font-semibold mb-1">
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Directory
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Bookmark className="w-6 h-6 text-indigo-600 fill-indigo-600" />
              My College Shortlist
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Organize, annotate, and compare your dream higher education institutions.
            </p>
          </div>

          {/* Action CTAs */}
          {shortlists.length > 0 && (
            <div className="flex items-center gap-2.5 flex-wrap">
              <button
                type="button"
                onClick={handleCompareSelected}
                disabled={selectedIds.size < 2}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-bold text-xs sm:text-sm rounded-xl shadow-sm transition-all"
              >
                <Layers className="w-4 h-4" />
                <span>Compare Selected ({selectedIds.size})</span>
              </button>

              <button
                type="button"
                onClick={handleAskAiToChoose}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-xs sm:text-sm rounded-xl shadow-sm hover:scale-105 transition-all"
              >
                <Bot className="w-4 h-4" />
                <span>Ask AI to Help Me Choose</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <TrustBanner />

        {!isAuthenticated && (
          <div className="p-8 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-3xl text-center max-w-md mx-auto shadow-sm">
            <LogIn className="w-10 h-10 text-indigo-600 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Sign In to View Shortlist</h2>
            <p className="text-sm text-slate-500 mb-6">
              Create an account or sign in to save colleges, write notes, and access them across all your devices.
            </p>
            <Link
              to="/login?redirect=/colleges/shortlist"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-sm"
            >
              Sign In Now
            </Link>
          </div>
        )}

        {isAuthenticated && loading && (
          <div className="py-20 flex flex-col items-center justify-center">
            <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mb-3" />
            <p className="text-sm text-slate-500 font-medium">Loading your saved shortlist...</p>
          </div>
        )}

        {isAuthenticated && !loading && shortlists.length === 0 && (
          <div className="p-12 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-3xl text-center max-w-lg mx-auto shadow-sm">
            <Bookmark className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Your Shortlist is Empty</h2>
            <p className="text-sm text-slate-500 mb-6">
              Explore 71,000+ colleges and click the bookmark icon on any card to save it here.
            </p>
            <Link
              to="/colleges"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-sm"
            >
              Explore Colleges
            </Link>
          </div>
        )}

        {isAuthenticated && !loading && shortlists.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-500 px-1">
              <span>{shortlists.length} colleges saved in your profile</span>
              <span>Select up to 4 to compare</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {shortlists.map((item) => {
                const isSelected = selectedIds.has(item.collegeId);
                const isEditing = editingNoteId === item.collegeId;

                return (
                  <article
                    key={item.shortlistId || item.collegeId}
                    className={`p-5 rounded-2xl bg-white dark:bg-slate-850 border transition-all shadow-sm space-y-4 ${
                      isSelected
                        ? 'border-indigo-500 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {/* Top Row: Checkbox, Name, Remove */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => handleToggleSelect(item.collegeId)}
                          aria-label={isSelected ? 'Deselect college' : 'Select college to compare'}
                          className="mt-0.5 text-slate-400 hover:text-indigo-600 transition-colors"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-5 h-5 text-indigo-600" />
                          ) : (
                            <Square className="w-5 h-5" />
                          )}
                        </button>

                        <div>
                          <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                            <Link to={`/colleges/${item.slug}`} className="hover:text-indigo-600">
                              {item.name}
                            </Link>
                          </h3>
                          <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            <span>{item.city ? `${item.city}, ` : ''}{item.state}</span>
                            {item.latestNirfRank && (
                              <>
                                <span>•</span>
                                <span className="font-semibold text-amber-600">
                                  NIRF #{item.latestNirfRank}
                                </span>
                              </>
                            )}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemove(item.collegeId)}
                        aria-label={`Remove ${item.name} from shortlist`}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Notes Section */}
                    <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-xs space-y-2">
                      <div className="flex items-center justify-between text-slate-500">
                        <span className="font-semibold flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5" />
                          Personal Notes
                        </span>
                        {!isEditing && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingNoteId(item.collegeId);
                              setNoteText(item.note || '');
                            }}
                            className="text-indigo-600 hover:underline font-medium"
                          >
                            {item.note ? 'Edit' : '+ Add Note'}
                          </button>
                        )}
                      </div>

                      {isEditing ? (
                        <div className="space-y-2">
                          <textarea
                            value={noteText}
                            onChange={(e) => setNoteText(e.target.value)}
                            placeholder="Add application deadlines, target branches, or questions..."
                            rows={2}
                            className="w-full p-2 bg-white dark:bg-slate-750 border border-slate-300 dark:border-slate-600 rounded-lg text-xs text-slate-800 dark:text-slate-100"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingNoteId(null)}
                              className="px-2.5 py-1 text-slate-500 font-semibold"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSaveNote(item.collegeId)}
                              className="px-3 py-1 bg-indigo-600 text-white rounded-md font-semibold"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-slate-700 dark:text-slate-300 italic">
                          {item.note || 'No notes added yet.'}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default CollegeShortlistPage;
