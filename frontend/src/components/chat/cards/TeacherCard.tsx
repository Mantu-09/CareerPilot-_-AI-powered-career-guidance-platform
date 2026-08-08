import React from 'react';
import { Star, Clock, ExternalLink } from 'lucide-react';

export interface TeacherCardProps {
  name: string;
  subject: string;
  experience_years?: number;
  rating?: number;
  booking_link?: string;
}

const TeacherCard: React.FC<TeacherCardProps> = ({
  name,
  subject,
  experience_years,
  rating,
  booking_link,
}) => {
  // Build initials from name (first two letters of first two words)
  // Guard against empty name or empty segments to prevent crash
  const initials = (name || 'T')
    .split(' ')
    .filter((w) => w.length > 0)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase() || 'T';

  // Render star rating (1-5)
  const renderStars = (r: number) => {
    const clamped = Math.min(5, Math.max(0, r));
    const full = Math.floor(clamped);
    const half = clamped - full >= 0.5;
    return (
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`w-3 h-3 ${
              i < full
                ? 'text-amber-400 fill-amber-400'
                : i === full && half
                ? 'text-amber-400 fill-amber-400/50'
                : 'text-gray-300 dark:text-gray-600 dark:text-gray-400'
            }`}
          />
        ))}
        <span className="text-xs text-gray-500 dark:text-gray-400 ml-1 font-medium">
          {clamped.toFixed(1)}
        </span>
      </div>
    );
  };

  return (
    <div className="my-3 rounded-xl border dark:border-gray-700 border-emerald-200 dark:border-emerald-800/60 bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-emerald-950/40 dark:via-gray-800 dark:to-teal-950/30 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      {/* Accent bar */}
      <div className="h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />

      <div className="p-4">
        {/* Header with avatar */}
        <div className="flex items-start gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center flex-shrink-0 shadow-sm">
            <span className="text-white text-sm font-bold">{initials}</span>
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="font-semibold text-gray-900 dark:text-white text-sm leading-snug truncate">
              {name}
            </h4>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-0.5">
              {subject}
            </p>
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-wrap items-center gap-3 mb-3">
          {rating !== undefined && renderStars(rating)}
          {experience_years !== undefined && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs font-medium">
              <Clock className="w-3 h-3" />
              {experience_years} yr{experience_years !== 1 ? 's' : ''} exp
            </span>
          )}
        </div>

        {/* Action */}
        {booking_link && (
          <a
            href={booking_link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
          >
            Book a Session
            <ExternalLink className="w-3 h-3" />
          </a>
        )}

        {/* Disclaimer */}
        <p className="mt-2 text-[10px] text-gray-400 dark:text-gray-500 dark:text-gray-400 leading-snug">
          ⚠️ Teacher information is AI-sourced. Please verify credentials, experience, and availability independently before booking.
        </p>
      </div>
    </div>
  );
};

export default TeacherCard;
