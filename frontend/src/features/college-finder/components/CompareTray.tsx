import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Layers, X, ArrowRight, RotateCcw } from 'lucide-react';
import { useCompare } from '../context/CompareContext';

export const CompareTray: React.FC = () => {
  const { compareList, removeFromCompare, clearCompare } = useCompare();
  const navigate = useNavigate();

  if (compareList.length === 0) {
    return null;
  }

  const handleCompareClick = () => {
    if (compareList.length < 2) return;
    const slugs = compareList.map((c) => c.slug).join(',');
    navigate(`/colleges/compare?slugs=${encodeURIComponent(slugs)}`);
  };

  return (
    <aside
      aria-label="College Comparison Tray"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[95%] max-w-3xl bg-slate-900/95 dark:bg-slate-800/95 text-white backdrop-blur-md rounded-2xl p-3 sm:p-4 shadow-2xl border border-slate-700/80 transition-all duration-300 animate-slideUp"
      style={{
        paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
      }}
    >
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Info & List */}
        <div className="flex items-center gap-3 w-full sm:w-auto overflow-x-auto no-scrollbar py-1">
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <div className="p-1.5 rounded-lg bg-indigo-600/30 text-indigo-400">
              <Layers className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold whitespace-nowrap">
              Compare ({compareList.length}/4)
            </span>
          </div>

          <div className="flex items-center gap-2">
            {compareList.map((col) => (
              <div
                key={col.id}
                className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-800 dark:bg-slate-700/70 border border-slate-600/60 rounded-xl text-xs flex-shrink-0"
              >
                <span className="font-medium max-w-[120px] truncate" title={col.name}>
                  {col.name}
                </span>
                <button
                  type="button"
                  onClick={() => removeFromCompare(col.id)}
                  aria-label={`Remove ${col.name} from comparison`}
                  className="p-0.5 rounded-full hover:bg-slate-600 text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-shrink-0">
          <button
            type="button"
            onClick={clearCompare}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-rose-400 transition-colors"
          >
            Clear
          </button>

          <button
            type="button"
            onClick={handleCompareClick}
            disabled={compareList.length < 2}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl text-xs sm:text-sm font-bold shadow-md transition-all"
          >
            <span>Compare Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
