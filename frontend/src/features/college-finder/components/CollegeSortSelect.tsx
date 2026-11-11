import React from 'react';
import { ArrowUpDown } from 'lucide-react';

interface CollegeSortSelectProps {
  value: string;
  onChange: (value: any) => void;
  className?: string;
}

export const CollegeSortSelect: React.FC<CollegeSortSelectProps> = ({
  value,
  onChange,
  className = '',
}) => {
  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <label htmlFor="college-sort-select" className="sr-only">
        Sort colleges by
      </label>
      <div className="relative flex items-center">
        <ArrowUpDown className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" aria-hidden="true" />
        <select
          id="college-sort-select"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label="Sort colleges"
          className="pl-9 pr-8 py-2 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none cursor-pointer"
        >
          <option value="nirf">NIRF Ranking (Top)</option>
          <option value="relevance">Relevance</option>
          <option value="completeness">Most Complete Data</option>
          <option value="name">Name (A to Z)</option>
        </select>
        <div className="absolute right-2.5 pointer-events-none text-slate-400 text-xs">▼</div>
      </div>
    </div>
  );
};
