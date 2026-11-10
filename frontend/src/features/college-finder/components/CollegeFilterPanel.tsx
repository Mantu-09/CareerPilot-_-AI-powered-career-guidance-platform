import React, { useState } from 'react';
import { Filter, X, RotateCcw, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { FilterOptionsData } from '../types/collegeFinder.types';
import { OffersFacet } from './OffersFacet';

export interface FilterState {
  state?: string;
  stream?: string;
  category?: string;
  management?: string;
  nirfRankedOnly?: boolean;
  aicteApproved?: boolean;
  naacAccreditedOnly?: boolean;
  nbaAccreditedOnly?: boolean;
  branch?: string;
}

interface CollegeFilterPanelProps {
  filters: FilterState;
  facets: FilterOptionsData | null;
  onChange: (updatedFilters: FilterState) => void;
  onReset: () => void;
  isMobileOpen: boolean;
  onMobileClose: () => void;
  className?: string;
}

export const CollegeFilterPanel: React.FC<CollegeFilterPanelProps> = ({
  filters,
  facets,
  onChange,
  onReset,
  isMobileOpen,
  onMobileClose,
  className = '',
}) => {
  // Count active filters
  const activeCount = Object.entries(filters).filter(([_, val]) => {
    if (typeof val === 'boolean') return val === true;
    return Boolean(val);
  }).length;

  const handleFieldChange = (field: keyof FilterState, value: any) => {
    onChange({
      ...filters,
      [field]: value,
    });
  };

  const renderFilterControls = () => (
    <div className="space-y-6 text-sm">
      {/* Header / Reset */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          <h2 className="font-bold text-slate-900 dark:text-white text-base">Filters</h2>
          {activeCount > 0 && (
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
              {activeCount}
            </span>
          )}
        </div>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-1 text-xs text-rose-600 dark:text-rose-400 hover:underline font-medium"
          >
            <RotateCcw className="w-3 h-3" />
            Reset all
          </button>
        )}
      </div>

      {/* Quality & Accreditation Checkboxes */}
      <div className="space-y-3">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Rankings & Approvals
        </label>
        <div className="space-y-2">
          <label className="flex items-center gap-2.5 cursor-pointer text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400">
            <input
              type="checkbox"
              checked={Boolean(filters.nirfRankedOnly)}
              onChange={(e) => handleFieldChange('nirfRankedOnly', e.target.checked ? true : undefined)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 dark:border-slate-600"
            />
            <span className="font-medium">NIRF Ranked Only</span>
            {facets?.totals?.nirfRankedCount ? (
              <span className="text-xs text-slate-400 ml-auto">({facets.totals.nirfRankedCount.toLocaleString()})</span>
            ) : null}
          </label>

          <label className="flex items-center gap-2.5 cursor-pointer text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400">
            <input
              type="checkbox"
              checked={Boolean(filters.aicteApproved)}
              onChange={(e) => handleFieldChange('aicteApproved', e.target.checked ? true : undefined)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 dark:border-slate-600"
            />
            <span className="font-medium">AICTE Approved</span>
          </label>

          <label className="flex items-center gap-2.5 cursor-pointer text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400">
            <input
              type="checkbox"
              checked={Boolean(filters.naacAccreditedOnly)}
              onChange={(e) => handleFieldChange('naacAccreditedOnly', e.target.checked ? true : undefined)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 dark:border-slate-600"
            />
            <span className="font-medium">NAAC Accredited Only</span>
          </label>

          <label className="flex items-center gap-2.5 cursor-pointer text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400">
            <input
              type="checkbox"
              checked={Boolean(filters.nbaAccreditedOnly)}
              onChange={(e) => handleFieldChange('nbaAccreditedOnly', e.target.checked ? true : undefined)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 dark:border-slate-600"
            />
            <span className="font-medium">NBA Accredited Only</span>
          </label>
        </div>
      </div>

      {/* State Filter */}
      <div className="space-y-2">
        <label htmlFor="filter-state-select" className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          State / UT
        </label>
        <select
          id="filter-state-select"
          value={filters.state || ''}
          onChange={(e) => handleFieldChange('state', e.target.value || undefined)}
          className="w-full px-3 py-2 bg-white dark:bg-slate-750 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">All States & UTs</option>
          {facets?.states?.map((st) => (
            <option key={st.state} value={st.state}>
              {st.state} ({st.count.toLocaleString()})
            </option>
          ))}
        </select>
      </div>

      {/* Stream Filter */}
      <div className="space-y-2">
        <label htmlFor="filter-stream-select" className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Stream / Discipline
        </label>
        <select
          id="filter-stream-select"
          value={filters.stream || ''}
          onChange={(e) => handleFieldChange('stream', e.target.value || undefined)}
          className="w-full px-3 py-2 bg-white dark:bg-slate-750 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 capitalize"
        >
          <option value="">All Streams</option>
          {facets?.streams?.map((st) => (
            <option key={st.stream} value={st.stream} className="capitalize">
              {st.stream} ({st.count.toLocaleString()})
            </option>
          ))}
        </select>
      </div>

      {/* Institution Category / Type */}
      <div className="space-y-2">
        <label htmlFor="filter-type-select" className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Institution Type
        </label>
        <select
          id="filter-type-select"
          value={filters.category || ''}
          onChange={(e) => handleFieldChange('category', e.target.value || undefined)}
          className="w-full px-3 py-2 bg-white dark:bg-slate-750 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 capitalize"
        >
          <option value="">All Types (Colleges, Universities, Standalone)</option>
          {facets?.categories?.map((cat) => (
            <option key={cat.category} value={cat.category} className="capitalize">
              {cat.category} ({cat.count.toLocaleString()})
            </option>
          ))}
        </select>
      </div>

      {/* Management / Ownership */}
      <div className="space-y-2">
        <label htmlFor="filter-mgmt-select" className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Management
        </label>
        <select
          id="filter-mgmt-select"
          value={filters.management || ''}
          onChange={(e) => handleFieldChange('management', e.target.value || undefined)}
          className="w-full px-3 py-2 bg-white dark:bg-slate-750 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 capitalize"
        >
          <option value="">All Management</option>
          {facets?.management?.map((m) => (
            <option key={m.management} value={m.management} className="capitalize">
              {m.management} ({m.count.toLocaleString()})
            </option>
          ))}
        </select>
      </div>

      {/* Offers Specialisations Facet (Phase 6) */}
      <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
        <OffersFacet
          selectedBranch={filters.branch}
          onSelectBranch={(b) => handleFieldChange('branch', b)}
        />
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        aria-label="Filter colleges"
        className={`hidden lg:block w-72 flex-shrink-0 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 shadow-sm h-fit sticky top-24 ${className}`}
      >
        {renderFilterControls()}
      </aside>

      {/* Mobile Drawer (Bottom Sheet) */}
      {isMobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter colleges mobile panel"
          className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end bg-slate-900/60 backdrop-blur-sm"
        >
          <div
            className="w-full max-h-[85vh] bg-white dark:bg-slate-800 rounded-t-3xl shadow-2xl p-6 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-700 mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Filter className="w-5 h-5 text-indigo-600" />
                Filter Colleges
              </h3>
              <button
                type="button"
                onClick={onMobileClose}
                aria-label="Close filters"
                className="p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {renderFilterControls()}

            <div className="pt-6 mt-6 border-t border-slate-200 dark:border-slate-700 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  onReset();
                  onMobileClose();
                }}
                className="flex-1 py-3 px-4 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-center"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={onMobileClose}
                className="flex-1 py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-center shadow-sm"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
