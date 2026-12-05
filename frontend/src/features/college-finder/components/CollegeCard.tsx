import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  MapPin,
  Award,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Calendar,
  Building2,
  Sparkles,
  ChevronRight,
  TrendingUp,
  Receipt,
  FileCheck2,
  Layers,
} from 'lucide-react';
import { CollegeSummaryItem } from '../types/collegeFinder.types';
import { addBookmark, removeBookmark } from '../services/collegeFinderApi';
import { useCompare } from '../context/CompareContext';
import toast from 'react-hot-toast';

function formatTaxonomyLabel(raw?: string | null, fallback = 'College'): string {
  if (!raw || typeof raw !== 'string') return fallback;
  const cleaned = raw.trim().replace(/_/g, ' ');
  if (/^arts\s+science$/i.test(cleaned)) return 'Arts & Science';
  return cleaned.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

interface CollegeCardProps {
  college: CollegeSummaryItem;
  isBookmarked?: boolean;
  onBookmarkToggle?: (collegeId: string, isSaved: boolean) => void;
}

export const CollegeCard: React.FC<CollegeCardProps> = ({
  college,
  isBookmarked = false,
  onBookmarkToggle,
}) => {
  const navigate = useNavigate();
  const [saved, setSaved] = useState(isBookmarked);
  const [saving, setSaving] = useState(false);
  const { isInCompare, addToCompare, removeFromCompare } = useCompare();
  const inCompare = isInCompare(college.id);

  const handleCompareClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (inCompare) {
      removeFromCompare(college.id);
    } else {
      addToCompare(college);
    }
  };

  // Sync prop changes
  React.useEffect(() => {
    setSaved(isBookmarked);
  }, [isBookmarked]);

  const handleBookmarkClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const token = localStorage.getItem('token') || localStorage.getItem('accessToken');
    if (!token) {
      toast.error('Please sign in to save colleges to your shortlist');
      navigate('/login?redirect=' + encodeURIComponent(window.location.pathname + window.location.search));
      return;
    }

    const nextState = !saved;
    // Optimistic update
    setSaved(nextState);
    if (onBookmarkToggle) {
      onBookmarkToggle(college.id, nextState);
    }

    setSaving(true);
    try {
      if (nextState) {
        await addBookmark(college.id);
        toast.success(`Saved ${college.name} to shortlist`);
      } else {
        await removeBookmark(college.id);
        toast.success(`Removed from shortlist`);
      }
    } catch (err: any) {
      // Rollback on error
      setSaved(!nextState);
      if (onBookmarkToggle) {
        onBookmarkToggle(college.id, !nextState);
      }
      toast.error(err.message || 'Failed to update shortlist');
    } finally {
      setSaving(false);
    }
  };

  const completeness = college.data_quality?.completeness_score ?? college.dataCompletenessScore ?? 0;
  const qualityColor =
    completeness >= 80
      ? 'bg-emerald-500'
      : completeness >= 50
      ? 'bg-indigo-500'
      : 'bg-amber-500';

  return (
    <article
      data-testid={`college-card-${college.slug}`}
      itemScope
      itemType="https://schema.org/CollegeOrUniversity"
      className="group relative bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between"
    >
      {/* Schema.org Microdata for SEO */}
      <meta itemProp="name" content={college.name} />
      <meta itemProp="url" content={`https://careerpilot.software/colleges/${college.slug}`} />
      <meta itemProp="addressRegion" content={college.state} />
      {college.city && <meta itemProp="addressLocality" content={college.city} />}
      {(college.latestNirfRank || college.latestNirfBand) && (
        <meta
          itemProp="award"
          content={
            college.latestNirfRank
              ? `NIRF Rank #${college.latestNirfRank}`
              : `NIRF Band ${college.latestNirfBand}`
          }
        />
      )}
      <div>
        {/* Top Badges & Shortlist Button */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Institution Category / Type */}
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
              {formatTaxonomyLabel(college.institutionCategory || college.collegeType, 'College')}
            </span>

            {/* Management */}
            {college.management && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                {formatTaxonomyLabel(college.management, '')}
              </span>
            )}

            {/* AICTE Approved */}
            {college.aicteApproved && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                title="Approved by AICTE"
              >
                <CheckCircle2 className="w-3 h-3 text-emerald-500" aria-hidden="true" />
                AICTE
              </span>
            )}

            {/* NAAC Accredited Badge */}
            {college.data_quality?.has_naac && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                title="NAAC Accredited Higher Education Institution"
              >
                <ShieldCheck className="w-3 h-3 text-blue-500" aria-hidden="true" />
                NAAC
              </span>
            )}

            {/* NBA Accredited Badge */}
            {college.data_quality?.has_nba && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800"
                title="NBA Accredited Technical Programmes"
              >
                <Award className="w-3 h-3 text-indigo-500" aria-hidden="true" />
                NBA
              </span>
            )}

            {/* NIRF Rank / Band */}
            {(college.latestNirfRank || college.latestNirfBand) && (
              <span
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-700/60 shadow-sm"
                title={college.latestNirfYear ? `NIRF ${college.latestNirfYear}` : 'NIRF Ranked'}
              >
                <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                {college.latestNirfRank ? `NIRF #${college.latestNirfRank}` : `NIRF Band ${college.latestNirfBand}`}
              </span>
            )}
          </div>

          {/* Actions: Compare & Shortlist */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {/* Compare Action */}
            <button
              type="button"
              onClick={handleCompareClick}
              aria-label={inCompare ? `Remove ${college.name} from comparison` : `Add ${college.name} to comparison`}
              aria-pressed={inCompare}
              data-testid={`compare-btn-${college.id}`}
              className={`p-2 rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                inCompare
                  ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800'
                  : 'text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
              title={inCompare ? 'In comparison (click to remove)' : 'Add to comparison'}
            >
              <Layers className="w-5 h-5" aria-hidden="true" />
            </button>

            {/* Shortlist Action */}
            <button
              type="button"
              onClick={handleBookmarkClick}
              disabled={saving}
              aria-label={saved ? `Remove ${college.name} from shortlist` : `Save ${college.name} to shortlist`}
              aria-pressed={saved}
              data-testid={`shortlist-btn-${college.id}`}
              className={`p-2 rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                saved
                  ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800'
                  : 'text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {saved ? (
                <BookmarkCheck className="w-5 h-5 fill-current" aria-hidden="true" />
              ) : (
                <Bookmark className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* College Name & Link */}
        <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors mb-2">
          <Link to={`/colleges/${college.slug}`} className="focus:outline-none focus:underline">
            {college.name}
          </Link>
        </h3>

        {/* Location & Year Established */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mb-3">
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" aria-hidden="true" />
            <span>
              {college.city ? `${college.city}, ` : college.district ? `${college.district}, ` : ''}
              {college.state}
            </span>
          </span>

          {college.yearEstablished && (
            <span className="flex items-center gap-1 text-slate-400">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Est. {college.yearEstablished}</span>
            </span>
          )}

          {college.aisheCode && (
            <span className="text-[11px] text-slate-400 font-mono" title="AISHE Code">
              {college.aisheCode}
            </span>
          )}
        </div>

        {/* Streams Available */}
        {college.streams && college.streams.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {college.streams.slice(0, 4).map((str, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300"
              >
                {formatTaxonomyLabel(str, str)}
              </span>
            ))}
            {college.streams.length > 4 && (
              <span className="px-1.5 py-0.5 text-[10px] font-semibold text-slate-400">
                +{college.streams.length - 4} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer: Data Quality Indicator & View Details CTA */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between gap-3 text-xs">
        {/* Data Quality & Fact Availability */}
        <div className="flex items-center gap-2" title={`Profile Completeness: ${completeness}%`}>
          <div className="flex items-center gap-1.5">
            <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className={`h-full ${qualityColor} transition-all`}
                style={{ width: `${Math.min(100, Math.max(5, completeness))}%` }}
              />
            </div>
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {completeness}%
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-1 ml-1 text-slate-400 text-[11px]">
            {college.data_quality?.has_fees && (
              <span title="Fee structure available" className="text-emerald-600 dark:text-emerald-400 flex items-center">
                <Receipt className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            )}
            {college.data_quality?.has_placements && (
              <span title="Placement stats available" className="text-indigo-600 dark:text-indigo-400 flex items-center">
                <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            )}
            {college.data_quality?.has_cutoffs && (
              <span title="Cutoffs available" className="text-purple-600 dark:text-purple-400 flex items-center">
                <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            )}
          </div>
        </div>

        <Link
          to={`/colleges/${college.slug}`}
          className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-semibold group-hover:translate-x-0.5 transition-transform"
        >
          <span>View Details</span>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
};
