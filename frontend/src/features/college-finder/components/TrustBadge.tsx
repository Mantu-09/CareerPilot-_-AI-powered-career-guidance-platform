/**
 * TrustBadge — Phase 1 Task 4
 *
 * A lightweight ⓘ icon that, on hover/click, fetches and shows a trust
 * receipt for a single fact row (source, method, confidence, licence).
 *
 * Usage:
 *   <TrustBadge table="cf_rankings" id={ranking.id}>
 *     #{ranking.nirfRank}
 *   </TrustBadge>
 */

import React, { useState, useCallback, useRef } from 'react';
import { Info, ExternalLink, ShieldCheck, AlertCircle } from 'lucide-react';

export interface TrustReceipt {
  factId: string;
  table: string;
  sourceId: string | null;
  sourceName: string | null;
  authorityName: string | null;
  url: string | null;
  retrievedAt: string | null;
  method: string | null;
  methodLabel: string | null;
  confidence: number | null;
  verifiedStatus: string | null;
  licenceAttribution: string | null;
  sourceRef: string | null;
}

interface TrustBadgeProps {
  /** Table name in cf_* schema (e.g. "cf_rankings") */
  table: string;
  /** UUID of the fact row */
  id: string;
  /** The fact value to display inline */
  children?: React.ReactNode;
  /** Render a smaller icon */
  compact?: boolean;
  className?: string;
}

const CF_API_BASE = '/api/v1/cf';

function confidenceColor(c: number | null): string {
  if (c === null) return 'text-slate-400';
  if (c >= 0.8) return 'text-emerald-600 dark:text-emerald-400';
  if (c >= 0.5) return 'text-amber-600 dark:text-amber-400';
  return 'text-rose-600 dark:text-rose-400';
}

function statusBadgeClass(status: string | null): string {
  if (status === 'verified') return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800';
  if (status === 'disputed') return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800';
  return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800';
}

function formatDate(iso: string | null): string {
  if (!iso) return 'Unknown';
  try {
    return new Intl.DateTimeFormat('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export const TrustBadge: React.FC<TrustBadgeProps> = ({
  table,
  id,
  children,
  compact = false,
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState<TrustReceipt | null>(null);
  const [error, setError] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchReceipt = useCallback(async () => {
    if (receipt || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${CF_API_BASE}/facts/${encodeURIComponent(table)}/${encodeURIComponent(id)}/receipt`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message ?? `HTTP ${res.status}`);
      }
      setReceipt(await res.json());
    } catch (e: any) {
      setError(e.message ?? 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, [table, id, receipt, loading]);

  const handleOpen = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
    fetchReceipt();
  };

  const handleClose = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 150);
  };

  const iconSize = compact ? 'w-3 h-3' : 'w-3.5 h-3.5';

  return (
    <span className={`inline-flex items-center gap-1 ${className}`}>
      {children}
      <span className="relative inline-flex">
        <button
          type="button"
          aria-label="View data source and trust information"
          aria-expanded={open}
          onMouseEnter={handleOpen}
          onMouseLeave={handleClose}
          onFocus={handleOpen}
          onBlur={handleClose}
          onClick={() => { setOpen(o => !o); if (!open) fetchReceipt(); }}
          className="inline-flex items-center text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 rounded-full"
        >
          <Info className={iconSize} aria-hidden="true" />
        </button>

        {open && (
          <div
            role="tooltip"
            onMouseEnter={() => { if (closeTimer.current) clearTimeout(closeTimer.current); }}
            onMouseLeave={handleClose}
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-72 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-left"
          >
            {/* Arrow */}
            <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 bg-white dark:bg-slate-900 border-b border-r border-slate-200 dark:border-slate-700" />

            <div className="p-3 space-y-2">
              {loading && (
                <p className="text-xs text-slate-500 dark:text-slate-400 animate-pulse">Loading source info…</p>
              )}
              {error && (
                <div className="flex items-start gap-1.5 text-xs text-rose-600 dark:text-rose-400">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              {receipt && (
                <>
                  {/* Source name */}
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400 dark:text-slate-500 font-semibold">Source</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      {receipt.url ? (
                        <a
                          href={receipt.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-0.5"
                        >
                          {receipt.sourceName ?? receipt.authorityName ?? 'Official Source'}
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      ) : (
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          {receipt.sourceName ?? receipt.authorityName ?? 'Official Source'}
                        </span>
                      )}
                    </div>
                    {receipt.authorityName && receipt.authorityName !== receipt.sourceName && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {receipt.authorityName}
                      </p>
                    )}
                  </div>

                  {/* Method + retrieved */}
                  <div className="flex gap-3">
                    {receipt.methodLabel && (
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-slate-400 dark:text-slate-500 font-semibold">Method</p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{receipt.methodLabel}</p>
                      </div>
                    )}
                    {receipt.retrievedAt && (
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-slate-400 dark:text-slate-500 font-semibold">Retrieved</p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{formatDate(receipt.retrievedAt)}</p>
                      </div>
                    )}
                  </div>

                  {/* Confidence + status */}
                  <div className="flex items-center gap-2">
                    {receipt.confidence !== null && (
                      <span className={`text-[11px] font-semibold ${confidenceColor(receipt.confidence)}`}>
                        {Math.round(receipt.confidence * 100)}% confidence
                      </span>
                    )}
                    {receipt.verifiedStatus && (
                      <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-medium border ${statusBadgeClass(receipt.verifiedStatus)}`}>
                        {receipt.verifiedStatus === 'verified' && <ShieldCheck className="w-2.5 h-2.5" />}
                        {receipt.verifiedStatus.charAt(0).toUpperCase() + receipt.verifiedStatus.slice(1)}
                      </span>
                    )}
                  </div>

                  {/* Licence */}
                  {receipt.licenceAttribution && (
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 border-t border-slate-100 dark:border-slate-800 pt-1.5">
                      {receipt.licenceAttribution}
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </span>
    </span>
  );
};

export default TrustBadge;
