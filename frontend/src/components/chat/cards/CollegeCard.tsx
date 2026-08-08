import React from 'react';
import { Building2, MapPin, IndianRupee, Trophy, Users, ExternalLink } from 'lucide-react';

export interface CollegeCardProps {
  name: string;
  location: string;
  fees: string;
  nirf_rank?: number;
  seats?: number;
  apply_link?: string;
}

const CollegeCard: React.FC<CollegeCardProps> = ({
  name,
  location,
  fees,
  nirf_rank,
  seats,
  apply_link,
}) => {
  return (
    <div className="my-3 rounded-xl border dark:border-gray-700 border-blue-200 dark:border-blue-800/60 bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-blue-950/40 dark:via-gray-800 dark:to-indigo-950/30 shadow-sm hover:shadow-md transition-shadow overflow-hidden group">
      {/* Accent bar */}
      <div className="h-1 bg-gradient-to-r from-blue-500 to-indigo-500" />

      <div className="p-4">
        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0 shadow-sm">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="font-semibold text-gray-900 dark:text-white text-sm leading-snug truncate">
              {name}
            </h4>
            <div className="flex items-center gap-1 mt-0.5 text-xs text-gray-500 dark:text-gray-400">
              <MapPin className="w-3 h-3 flex-shrink-0" />
              <span className="truncate">{location}</span>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="flex flex-wrap gap-2 mb-3">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs font-medium border dark:border-gray-700 border-green-200 dark:border-green-800/50">
            <IndianRupee className="w-3 h-3" />
            {fees}
          </span>
          {nirf_rank && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 text-xs font-medium border dark:border-gray-700 border-amber-200 dark:border-amber-800/50">
              <Trophy className="w-3 h-3" />
              NIRF #{nirf_rank}
            </span>
          )}
          {seats && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs font-medium border dark:border-gray-700 border-purple-200 dark:border-purple-800/50">
              <Users className="w-3 h-3" />
              {seats.toLocaleString('en-IN')} seats
            </span>
          )}
        </div>

        {/* Action */}
        {apply_link && (
          <a
            href={apply_link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
          >
            View / Apply
            <ExternalLink className="w-3 h-3" />
          </a>
        )}

        {/* Disclaimer */}
        <p className="mt-2 text-[10px] text-gray-400 dark:text-gray-500 dark:text-gray-400 leading-snug">
          ⚠️ Data is approximate and AI-sourced. Fees, rankings, and seats may change — please verify on the official college or NIRF website.
        </p>
      </div>
    </div>
  );
};

export default CollegeCard;
