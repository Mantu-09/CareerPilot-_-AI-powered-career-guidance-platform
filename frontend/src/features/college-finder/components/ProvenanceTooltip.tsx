import React, { useState } from 'react';
import { ShieldCheck, AlertCircle, Info, ExternalLink } from 'lucide-react';
import { ProvenanceMetric } from '../types/collegeFinder.types';

interface ProvenanceTooltipProps {
  sourceName?: string;
  sourceUrl?: string | null;
  academicYear?: string | number | null;
  verifiedStatus?: 'verified' | 'unverified' | 'disputed' | string;
  className?: string;
  compact?: boolean;
}

export const ProvenanceTooltip: React.FC<ProvenanceTooltipProps> = ({
  sourceName = 'Official Authority / AISHE',
  sourceUrl,
  academicYear,
  verifiedStatus = 'unverified',
  className = '',
  compact = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const isVerified = verifiedStatus === 'verified';
  const isDisputed = verifiedStatus === 'disputed';

  const badgeColor = isVerified
    ? 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
    : isDisputed
    ? 'text-rose-700 bg-rose-50 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200 dark:border-rose-800'
    : 'text-amber-700 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-800';

  const statusLabel = isVerified ? 'Verified Fact' : isDisputed ? 'Disputed' : 'Unverified Fact';

  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <button
        type="button"
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={`Source: ${sourceName}, Year: ${academicYear || 'N/A'}, Status: ${statusLabel}`}
        aria-expanded={isOpen}
        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium border transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-indigo-500 ${badgeColor}`}
      >
        {isVerified ? (
          <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        ) : (
          <AlertCircle className="w-3 h-3 text-amber-600 dark:text-amber-400" aria-hidden="true" />
        )}
        <span>{isVerified ? 'Verified' : 'Unverified'}</span>
        {academicYear && !compact && <span className="opacity-80">({academicYear})</span>}
      </button>

      {isOpen && (
        <div
          role="tooltip"
          className="absolute z-40 bottom-full left-0 mb-1.5 w-64 p-3 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 text-xs leading-relaxed pointer-events-auto"
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-700/60 pb-1.5 mb-1.5">
            <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-indigo-500" aria-hidden="true" />
              Data Provenance
            </span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${badgeColor}`}>
              {statusLabel}
            </span>
          </div>

          <div className="space-y-1 text-slate-600 dark:text-slate-300">
            <div>
              <span className="text-slate-400 dark:text-slate-400 font-medium">Source: </span>
              <span className="font-medium text-slate-800 dark:text-slate-100">{sourceName}</span>
            </div>
            {academicYear && (
              <div>
                <span className="text-slate-400 dark:text-slate-400 font-medium">Academic Year: </span>
                <span className="font-medium text-slate-800 dark:text-slate-100">{academicYear}</span>
              </div>
            )}
            {sourceUrl && (
              <div className="pt-1">
                <a
                  href={sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline text-[11px] font-medium"
                >
                  View official document <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
