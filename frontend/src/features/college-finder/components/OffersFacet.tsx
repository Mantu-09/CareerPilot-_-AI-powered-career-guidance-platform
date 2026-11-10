import React, { useEffect, useState } from 'react';
import { Sparkles, Cpu, Database, Shield, Plane, Bot, Network, Dna } from 'lucide-react';
import { OfferFacetItem } from '../types/collegeFinder.types';
import { getOffersFacets } from '../services/collegeFinderApi';

interface OffersFacetProps {
  selectedBranch?: string;
  onSelectBranch: (branchKey: string | undefined) => void;
}

const BRANCH_ICONS: Record<string, React.ReactNode> = {
  ai_ml: <Cpu className="w-3.5 h-3.5 text-indigo-500" />,
  data_science: <Database className="w-3.5 h-3.5 text-blue-500" />,
  cyber_security: <Shield className="w-3.5 h-3.5 text-emerald-500" />,
  aerospace: <Plane className="w-3.5 h-3.5 text-sky-500" />,
  robotics: <Bot className="w-3.5 h-3.5 text-amber-500" />,
  iot: <Network className="w-3.5 h-3.5 text-purple-500" />,
  biotech: <Dna className="w-3.5 h-3.5 text-rose-500" />,
};

export const OffersFacet: React.FC<OffersFacetProps> = ({
  selectedBranch,
  onSelectBranch,
}) => {
  const [offers, setOffers] = useState<OfferFacetItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    getOffersFacets()
      .then((data) => {
        if (mounted) {
          setOffers(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-2 py-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Offers (Specialisations)
        </label>
        <div className="animate-pulse space-y-1.5">
          <div className="h-6 bg-slate-100 dark:bg-slate-700 rounded-lg"></div>
          <div className="h-6 bg-slate-100 dark:bg-slate-700 rounded-lg"></div>
        </div>
      </div>
    );
  }

  if (!offers || offers.length === 0) return null;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
          Offers (Specialisations)
        </label>
        {selectedBranch && (
          <button
            type="button"
            onClick={() => onSelectBranch(undefined)}
            className="text-[11px] text-rose-600 dark:text-rose-400 hover:underline font-semibold"
          >
            Clear
          </button>
        )}
      </div>

      <div className="space-y-1">
        {offers.map((item) => {
          const isSelected = selectedBranch === item.key;
          const icon = BRANCH_ICONS[item.key] || <Sparkles className="w-3.5 h-3.5 text-indigo-400" />;

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onSelectBranch(isSelected ? undefined : item.key)}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
                isSelected
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 font-semibold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-750'
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                {icon}
                <span className="truncate">{item.label}</span>
              </span>
              <span
                className={`ml-2 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                  isSelected
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                }`}
              >
                {item.collegeCount.toLocaleString()}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
