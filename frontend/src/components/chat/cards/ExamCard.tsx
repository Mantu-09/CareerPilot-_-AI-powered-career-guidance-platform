import React from 'react';
import { Calendar, Clock, Users, AlertTriangle, ExternalLink } from 'lucide-react';

export interface ExamCardProps {
  exam_name: string;
  exam_date: string;
  registration_deadline?: string;
  seats?: string;
  calendar_link?: string;
}

/**
 * Calculate days until a given date string.
 * Returns negative if the date is past.
 */
function daysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr);
  if (isNaN(target.getTime())) return Infinity; // unparseable date → skip urgency
  return Math.ceil((target.getTime() - today.getTime()) / 86_400_000);
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr; // return raw if unparseable
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

const ExamCard: React.FC<ExamCardProps> = ({
  exam_name,
  exam_date,
  registration_deadline,
  seats,
  calendar_link,
}) => {
  const regDays = registration_deadline ? daysUntil(registration_deadline) : Infinity;
  const examDays = daysUntil(exam_date);
  const isUrgent = regDays >= 0 && regDays <= 7;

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
            <h4 className="font-semibold text-gray-900 dark:text-white text-sm leading-snug truncate">
              {exam_name}
            </h4>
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
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 text-xs font-medium border dark:border-gray-700 border-orange-200 dark:border-orange-800/50">
            <Calendar className="w-3 h-3" />
            Exam: {formatDate(exam_date)}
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
          {seats && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs font-medium border dark:border-gray-700 border-purple-200 dark:border-purple-800/50">
              <Users className="w-3 h-3" />
              {seats}
            </span>
          )}
        </div>

        {/* Action */}
        {calendar_link && (
          <a
            href={calendar_link}
            className="flex items-center justify-center gap-1.5 w-full py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold transition-colors"
          >
            View in Calendar
            <ExternalLink className="w-3 h-3" />
          </a>
        )}

        {/* Disclaimer */}
        <p className="mt-2 text-[10px] text-gray-400 dark:text-gray-500 dark:text-gray-400 leading-snug">
          ⚠️ Dates are approximate. Always verify exam dates and registration deadlines on the official exam body website.
        </p>
      </div>
    </div>
  );
};

export default ExamCard;
