import React from 'react';
import { Calendar, Clock, Users, AlertTriangle, ExternalLink } from 'lucide-react';

export interface ExamCardProps {
  exam_name: string;
  exam_date?: string | null;
  registration_deadline?: string;
  status?: string;
  official_source?: string;
  fee?: string;
  late_fee?: string;
  admit_card_date?: string;
  result_date?: string;
  eligibility?: string;
  seats?: string;
  calendar_link?: string;
}

/**
 * Calculate days until a given ISO YYYY-MM-DD date string.
 * Returns Infinity for ranges, tentative, or non-ISO labels.
 */
function daysUntil(dateStr: string): number {
  const clean = dateStr.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return Infinity;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${clean}T00:00:00`);
  if (isNaN(target.getTime())) return Infinity;
  return Math.ceil((target.getTime() - today.getTime()) / 86_400_000);
}

function formatDate(dateStr: string): string {
  const clean = dateStr.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return clean;
  const d = new Date(`${clean}T00:00:00`);
  if (isNaN(d.getTime())) return clean;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

const VALID_CARD_ROUTE_RE = /^\/(exams\/[a-z0-9-]+|exam-calendar(\?[^#\s]*)?|colleges(\/[^\s]*)?|guides(\/[^\s]*)?|notes(\/[^\s]*)?|papers(\/[^\s]*)?)$/i;

const ExamCard: React.FC<ExamCardProps> = ({
  exam_name,
  exam_date,
  registration_deadline,
  status,
  official_source,
  fee,
  late_fee,
  admit_card_date,
  result_date,
  eligibility,
  seats,
  calendar_link,
}) => {
  const displayDate =
    typeof exam_date === 'string' && exam_date.trim()
      ? exam_date.trim()
      : 'Awaiting official announcement';
  const isUnannounced = /awaiting|unannounced|unknown|tba|to be announced/i.test(displayDate);
  const isTentative = /tentative/i.test(displayDate);
  const regDays = registration_deadline ? daysUntil(registration_deadline) : Infinity;
  const examDays = !isUnannounced && !isTentative ? daysUntil(displayDate) : Infinity;
  const isUrgent = regDays >= 0 && regDays <= 7;
  const safeSeats =
    seats && !/(applicant|candidate|aspirant|appeared|registered|lakh|million|crore)/i.test(seats)
      ? seats
      : undefined;
  const safeCalendarLink =
    calendar_link && VALID_CARD_ROUTE_RE.test(calendar_link.trim())
      ? calendar_link.trim()
      : '/exam-calendar';
  const safeOfficialSource =
    official_source && /^https?:\/\//i.test(official_source.trim())
      ? official_source.trim()
      : undefined;

  return (
    <div
      className={`my-3 rounded-xl border dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow overflow-hidden ${
        isUrgent
          ? 'border-red-300 dark:border-red-700/60 bg-gradient-to-br from-red-50 via-white to-orange-50 dark:from-red-950/40 dark:via-gray-800 dark:to-orange-950/30'
          : 'border-orange-200 dark:border-orange-800/60 bg-gradient-to-br from-orange-50 via-white to-amber-50 dark:from-orange-950/40 dark:via-gray-800 dark:to-amber-950/30'
      }`}
    >
      {/* Accent bar */}
      <div className={`h-1 ${isUrgent ? 'bg-gradient-to-r from-red-500 to-orange-500' : 'bg-gradient-to-r from-orange-500 to-amber-500'}`} />

      <div className="p-4">
        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm ${
              isUrgent
                ? 'bg-gradient-to-br from-red-500 to-orange-600'
                : 'bg-gradient-to-br from-orange-500 to-amber-600'
            }`}
          >
            <Calendar className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-semibold text-gray-900 dark:text-white text-sm leading-snug truncate">
                {exam_name}
              </h4>
              {status && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    /awaiting|pending review/i.test(status)
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                      : /tentative/i.test(status)
                      ? 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300'
                      : /open|announced/i.test(status)
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                      : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                  }`}
                >
                  {status}
                </span>
              )}
            </div>
            {isUrgent && (
              <div className="flex items-center gap-1 mt-0.5 text-red-600 dark:text-red-400 text-xs font-semibold animate-pulse">
                <AlertTriangle className="w-3 h-3" />
                Registration closes in {regDays === 0 ? 'TODAY' : `${regDays} day${regDays !== 1 ? 's' : ''}`}!
              </div>
            )}
          </div>
        </div>

        {/* Date chips */}
        <div className="flex flex-wrap gap-2 mb-3">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border dark:border-gray-700 ${
              isUnannounced
                ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/50'
                : 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800/50'
            }`}
          >
            <Calendar className="w-3 h-3" />
            Exam: {formatDate(displayDate)}
            {examDays >= 0 && examDays <= 90 && (
              <span className="ml-1 text-[10px] opacity-70">({examDays}d)</span>
            )}
          </span>
          {registration_deadline && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border dark:border-gray-700 ${
                isUrgent
                  ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800/50'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600'
              }`}
            >
              <Clock className="w-3 h-3" />
              Reg: {formatDate(registration_deadline)}
            </span>
          )}
          {fee && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium border border-slate-200 dark:border-slate-700">
              Fee: {fee}
            </span>
          )}
          {late_fee && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 text-xs font-medium border border-amber-200 dark:border-amber-800/50">
              Late Fee: {late_fee}
            </span>
          )}
          {admit_card_date && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 text-xs font-medium border border-indigo-200 dark:border-indigo-800/50">
              Admit Card: {admit_card_date}
            </span>
          )}
          {result_date && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300 text-xs font-medium border border-teal-200 dark:border-teal-800/50">
              Result: {result_date}
            </span>
          )}
          {eligibility && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs font-medium border border-blue-200 dark:border-blue-800/50">
              {eligibility}
            </span>
          )}
          {safeSeats && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs font-medium border dark:border-gray-700 border-purple-200 dark:border-purple-800/50">
              <Users className="w-3 h-3" />
              {safeSeats}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2">
          <a
            href={safeCalendarLink}
            className="flex-1 min-w-[140px] flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold transition-colors"
          >
            View in Calendar
            <ExternalLink className="w-3 h-3" />
          </a>
          {safeOfficialSource && (
            <a
              href={safeOfficialSource}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1 py-2 px-3 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 text-xs font-semibold transition-colors"
            >
              Official Portal
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>

        {/* Disclaimer */}
        <p className="mt-2 text-[10px] text-gray-400 dark:text-gray-500 leading-snug">
          Always confirm final dates, fee updates, and notices directly on the official conducting authority portal.
        </p>
      </div>
    </div>
  );
};

export default ExamCard;
