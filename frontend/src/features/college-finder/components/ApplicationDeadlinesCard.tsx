/**
 * ApplicationDeadlinesCard.tsx — Phase 11 Actionability & Verified Voices
 *
 * Displays college-level application deadlines for autonomous & private universities
 * running independent admission procedures (e.g. BITSAT, VITEEE, MET, SLAT).
 *
 * Mandatory provenance:
 * - Direct source URL from the college's official admissions portal
 * - Checked timestamp
 * - Days remaining countdown
 */

import React, { useEffect, useState } from 'react';
import { getCollegeDeadlines } from '../services/collegeFinderApi';

interface ApplicationDeadlinesCardProps {
  collegeId: string;
}

interface DeadlineItem {
  id: string;
  collegeId: string;
  admissionCycle: string;
  examName?: string | null;
  applicationStartDate?: string | null;
  applicationEndDate: string;
  examDate?: string | null;
  sourceUrl: string;
  sourceCheckedAt: string;
  notes?: string | null;
  daysRemaining: number;
  isExpired: boolean;
}

export const ApplicationDeadlinesCard: React.FC<ApplicationDeadlinesCardProps> = ({ collegeId }) => {
  const [deadlines, setDeadlines] = useState<DeadlineItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    getCollegeDeadlines(collegeId)
      .then((data) => {
        if (isMounted) {
          setDeadlines(Array.isArray(data) ? data : []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [collegeId]);

  if (loading || deadlines.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      {deadlines.map((dl) => {
        const isUrgent = dl.daysRemaining <= 14 && !dl.isExpired;

        return (
          <div
            key={dl.id}
            className={`p-4 rounded-2xl border transition-all ${
              dl.isExpired
                ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/60 opacity-80'
                : isUrgent
                ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 shadow-sm'
                : 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 shadow-sm'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                    📅 {dl.examName || 'Independent Application'} — {dl.admissionCycle}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
                    Independent Admission
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {dl.notes || 'Institutional admission window for upcoming academic cycle.'}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs pt-1 text-slate-500 dark:text-slate-400">
                  {dl.applicationStartDate && (
                    <span>
                      Opens:{' '}
                      <strong className="text-slate-700 dark:text-slate-200">
                        {new Date(dl.applicationStartDate).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </strong>
                    </span>
                  )}
                  <span>
                    Deadline:{' '}
                    <strong className="text-slate-900 dark:text-white">
                      {new Date(dl.applicationEndDate).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </strong>
                  </span>
                  {dl.examDate && (
                    <span>
                      Exam Date:{' '}
                      <strong className="text-slate-700 dark:text-slate-200">
                        {new Date(dl.examDate).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </strong>
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2">
                <div>
                  {dl.isExpired ? (
                    <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                      Closed for this cycle
                    </span>
                  ) : (
                    <span
                      className={`inline-block px-2.5 py-1 rounded-full text-xs font-extrabold ${
                        isUrgent
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200 animate-pulse'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200'
                      }`}
                    >
                      ⏳ {dl.daysRemaining} days remaining
                    </span>
                  )}
                </div>

                <a
                  href={dl.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  <span>Apply on Official Portal</span>
                  <span>↗</span>
                </a>
              </div>
            </div>

            <div className="mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-700/40 text-[10px] text-slate-400 dark:text-slate-500 flex justify-between">
              <span>Source: Official University Portal</span>
              <span>
                Last updated{' '}
                {new Date(dl.sourceCheckedAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
