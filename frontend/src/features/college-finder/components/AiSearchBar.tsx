import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Search,
  X,
  Loader2,
  Tag,
  AlertCircle,
  HelpCircle,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';
import { VoiceInputButton } from './VoiceInputButton';
import { smartSearchColleges } from '../services/collegeFinderApi';
import {
  SmartSearchInterpretation,
  CollegeSummaryItem,
  SmartSearchResponse,
} from '../types/collegeFinder.types';

interface AiSearchBarProps {
  onSmartResults?: (
    results: CollegeSummaryItem[],
    interpretation: SmartSearchInterpretation | null,
    aiMode: 'llm' | 'fallback'
  ) => void;
  onClear?: () => void;
  className?: string;
}

export const AiSearchBar: React.FC<AiSearchBarProps> = ({
  onSmartResults,
  onClear,
  className = '',
}) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [interpretation, setInterpretation] = useState<SmartSearchInterpretation | null>(null);
  const [aiMode, setAiMode] = useState<'llm' | 'fallback' | null>(null);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState<string>('');

  const inputRef = useRef<HTMLInputElement>(null);

  const executeSearch = async (textToSearch: string) => {
    const trimmed = textToSearch.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);
    try {
      const response: SmartSearchResponse = await smartSearchColleges(trimmed);
      setInterpretation(response.interpretation);
      setAiMode(response.ai_mode);
      if (onSmartResults) {
        onSmartResults(response.results, response.interpretation, response.ai_mode);
      }
    } catch (err: any) {
      setError(err.message || 'AI search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch(query);
  };

  const handleVoiceTranscript = (transcript: string) => {
    setQuery(transcript);
    executeSearch(transcript);
  };

  // Re-run search when chips are modified
  const handleRemoveChip = (key: keyof SmartSearchInterpretation, valueToRemove?: string) => {
    if (!interpretation) return;

    const nextInterp: SmartSearchInterpretation = { ...interpretation };

    if (key === 'states' && Array.isArray(nextInterp.states)) {
      nextInterp.states = nextInterp.states.filter((s) => s !== valueToRemove);
      if (nextInterp.states.length === 0) delete nextInterp.states;
    } else if (key === 'keywords' && Array.isArray(nextInterp.keywords)) {
      nextInterp.keywords = nextInterp.keywords.filter((k) => k !== valueToRemove);
      if (nextInterp.keywords.length === 0) delete nextInterp.keywords;
    } else {
      delete nextInterp[key];
    }

    setInterpretation(nextInterp);

    // Reconstruct query text from remaining interpretation
    const parts: string[] = [];
    if (nextInterp.stream) parts.push(nextInterp.stream);
    if (nextInterp.keywords && nextInterp.keywords.length > 0) parts.push(nextInterp.keywords.join(' '));
    if (nextInterp.states && nextInterp.states.length > 0) parts.push(`in ${nextInterp.states.join(', ')}`);
    if (nextInterp.city) parts.push(`in ${nextInterp.city}`);
    if (nextInterp.budgetMaxInr) parts.push(`under ₹${(nextInterp.budgetMaxInr / 100000).toFixed(1)} lakh`);
    if (nextInterp.exam) parts.push(`${nextInterp.exam}`);
    if (nextInterp.rank) parts.push(`rank ${nextInterp.rank}`);
    if (nextInterp.collegeType) parts.push(`${nextInterp.collegeType} college`);

    const newQueryText = parts.join(' ') || query;
    setQuery(newQueryText);
    executeSearch(newQueryText);
  };

  const handleClearAll = () => {
    setQuery('');
    setInterpretation(null);
    setAiMode(null);
    setError(null);
    if (onClear) onClear();
    inputRef.current?.focus();
  };

  return (
    <div className={`w-full ${className}`}>
      {/* Search Input Box */}
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative flex items-center bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-transparent transition-all overflow-hidden">
          <div className="pl-4 pr-2 text-indigo-600 dark:text-indigo-400">
            <Sparkles className="w-5 h-5 animate-pulse" aria-hidden="true" />
          </div>

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Describe your ideal college, e.g. CSE under 4 lakh/year, JEE Main rank 40000..."
            className="w-full py-4 px-2 text-sm sm:text-base bg-transparent text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none"
          />

          <div className="flex items-center gap-1 pr-3 flex-shrink-0">
            {loading && <Loader2 className="w-4 h-4 text-indigo-500 animate-spin mr-1" />}

            {query && (
              <button
                type="button"
                onClick={handleClearAll}
                aria-label="Clear query"
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {/* Hinglish Voice Input */}
            <VoiceInputButton onTranscript={handleVoiceTranscript} />

            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="ml-1 px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 text-white rounded-xl text-xs sm:text-sm font-semibold shadow-sm transition-all"
            >
              Search
            </button>
          </div>
        </div>
      </form>

      {/* AI Mode Indicator & "I Understood" Editable Chips */}
      {interpretation && (
        <div
          data-testid="ai-interpretation-box"
          className="mt-3 p-3 bg-slate-900/60 dark:bg-slate-800/80 backdrop-blur-md border border-slate-700/80 rounded-xl text-xs space-y-2 animate-fadeIn"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-semibold text-slate-200">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>I understood:</span>
            </div>

            {/* AI-Powered vs Basic Search Mode Badge */}
            <div className="flex items-center gap-1.5">
              {aiMode === 'llm' ? (
                <span
                  data-testid="ai-mode-indicator"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                >
                  <Sparkles className="w-3 h-3 text-indigo-400" />
                  AI-Powered Search
                </span>
              ) : (
                <span
                  data-testid="ai-mode-indicator"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-700/60 text-slate-300 border border-slate-600/60"
                >
                  <SlidersHorizontal className="w-3 h-3 text-slate-400" />
                  Basic Search Mode
                </span>
              )}
            </div>
          </div>

          {/* Chips List */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {interpretation.stream && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-950/60 text-indigo-200 border border-indigo-800/60 font-medium">
                Stream: <strong className="capitalize">{interpretation.stream}</strong>
                <button
                  type="button"
                  onClick={() => handleRemoveChip('stream')}
                  aria-label="Remove stream filter"
                  className="ml-1 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {interpretation.states &&
              interpretation.states.map((st) => (
                <span
                  key={st}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-950/60 text-emerald-200 border border-emerald-800/60 font-medium"
                >
                  State: <strong>{st}</strong>
                  <button
                    type="button"
                    onClick={() => handleRemoveChip('states', st)}
                    aria-label={`Remove state ${st}`}
                    className="ml-1 hover:text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}

            {interpretation.city && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-950/60 text-teal-200 border border-teal-800/60 font-medium">
                City: <strong>{interpretation.city}</strong>
                <button
                  type="button"
                  onClick={() => handleRemoveChip('city')}
                  aria-label="Remove city filter"
                  className="ml-1 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {interpretation.budgetMaxInr && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-950/60 text-amber-200 border border-amber-800/60 font-medium">
                Max Budget: <strong>₹{(interpretation.budgetMaxInr / 100000).toFixed(1)} Lakh/yr</strong>
                <button
                  type="button"
                  onClick={() => handleRemoveChip('budgetMaxInr')}
                  aria-label="Remove budget filter"
                  className="ml-1 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {interpretation.exam && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-950/60 text-purple-200 border border-purple-800/60 font-medium">
                Exam: <strong>{interpretation.exam}</strong>
                <button
                  type="button"
                  onClick={() => handleRemoveChip('exam')}
                  aria-label="Remove exam filter"
                  className="ml-1 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {interpretation.rank && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-950/60 text-rose-200 border border-rose-800/60 font-medium">
                Rank: <strong>{interpretation.rank.toLocaleString()}</strong>
                <button
                  type="button"
                  onClick={() => handleRemoveChip('rank')}
                  aria-label="Remove rank filter"
                  className="ml-1 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {interpretation.collegeType && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-950/60 text-sky-200 border border-sky-800/60 font-medium">
                Type: <strong>{interpretation.collegeType}</strong>
                <button
                  type="button"
                  onClick={() => handleRemoveChip('collegeType')}
                  aria-label="Remove college type filter"
                  className="ml-1 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {interpretation.keywords &&
              interpretation.keywords.map((kw) => (
                <span
                  key={kw}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 border border-slate-700 font-medium"
                >
                  Keyword: <strong>{kw}</strong>
                  <button
                    type="button"
                    onClick={() => handleRemoveChip('keywords', kw)}
                    aria-label={`Remove keyword ${kw}`}
                    className="ml-1 hover:text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
          </div>
        </div>
      )}

      {error && (
        <div className="mt-2 text-xs text-rose-400 flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
