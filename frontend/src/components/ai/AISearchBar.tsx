import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DOMPurify from 'dompurify';
import {
  aiSearch,
  AISearchResult,
  AISearchResponse,
  ENTITY_TYPE_LABELS,
} from '../../services/aiApi';
import { formatSafeInlineMarkdown } from '../../utils/sanitizeHtml';

/**
 * AISearchBar — Global AI-powered search component
 * Works like Grok on X: searches across ALL platform content
 * and returns AI-powered results with direct links
 * 
 * Supports two modes:
 * - Inline (default): compact bar embedded in the page
 * - Modal: premium command-palette style overlay with glassmorphism
 */
const AISearchBar: React.FC<{
  className?: string;
  placeholder?: string;
  compact?: boolean;
  modal?: boolean;
  autoFocus?: boolean;
  onClose?: () => void;
}> = ({ className = '', placeholder = 'Ask AI anything about careers, colleges, coaching...', compact = false, modal = false, autoFocus = false, onClose }) => {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<AISearchResponse | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const navigate = useNavigate();

  // Auto-focus when modal opens
  useEffect(() => {
    if (autoFocus && inputRef.current) {
      // Small delay to let animation start
      const t = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(t);
    }
  }, [autoFocus]);

  // Close dropdown on outside click (inline mode only)
  useEffect(() => {
    if (modal) return; // modal mode handles closing via overlay
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [modal]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!modal && (e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === 'Escape') {
        if (modal && onClose) {
          onClose();
        } else {
          setShowResults(false);
          inputRef.current?.blur();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [modal, onClose]);

  const handleSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim() || searchQuery.trim().length < 2) {
      setResults(null);
      setShowResults(false);
      return;
    }

    setIsSearching(true);
    setShowResults(true);

    try {
      const response = await aiSearch(searchQuery, {
        entityTypes: selectedFilter ? [selectedFilter] : undefined,
        limit: 8,
        includeAIResponse: true,
      });
      setResults(response);
    } catch (error) {
      console.error('AI search failed:', error);
      setResults(null);
    } finally {
      setIsSearching(false);
    }
  }, [selectedFilter]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);

    // Debounce search
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => handleSearch(value), 500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (debounceRef.current) clearTimeout(debounceRef.current);
    handleSearch(query);
  };

  const handleResultClick = (result: AISearchResult) => {
    setShowResults(false);
    if (onClose) onClose();
    navigate(result.url);
  };

  const entityTypes = ['college', 'coaching', 'career', 'job', 'paper', 'tutor', 'accommodation', 'counselor'];

  return (
    <div ref={searchRef} className={`relative ${className}`}>
      {/* Search Input */}
      <form onSubmit={handleSubmit} className="relative">
        <div className={`flex items-center transition-all duration-300
          ${modal
            ? 'bg-white dark:bg-slate-900 rounded-2xl shadow-2xl shadow-indigo-500/10 dark:shadow-indigo-500/5 border dark:border-gray-700 border-slate-200 dark:border-slate-800/60 dark:border-slate-700/60 ring-1 ring-indigo-500/10 px-5 py-4'
            : compact
              ? 'bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl shadow-sm focus-within:border-blue-500 focus-within:shadow-md px-3 py-2'
              : 'bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl shadow-sm focus-within:border-blue-500 focus-within:shadow-md px-4 py-3'
          }`}
        >
          {/* AI Icon */}
          <div className="flex-shrink-0 mr-3">
            {modal ? (
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg dark:shadow-gray-900/30 shadow-purple-500/25">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                  />
                </svg>
              </div>
            ) : (
              <svg className={`${compact ? 'w-5 h-5' : 'w-6 h-6'} text-blue-500`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                />
              </svg>
            )}
          </div>

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={handleInputChange}
            onFocus={() => results && setShowResults(true)}
            placeholder={placeholder}
            className={`flex-1 outline-none bg-transparent placeholder-slate-400 dark:placeholder-slate-500
              ${modal
                ? 'text-base text-slate-800 dark:text-slate-100'
                : compact
                  ? 'text-sm text-gray-800 dark:text-gray-100'
                  : 'text-base text-gray-800 dark:text-gray-100'
              }`}
          />

          {/* Loading spinner */}
          {isSearching && (
            <div className="flex-shrink-0 ml-3">
              <div className={`border-2 border-indigo-500 border-t dark:border-gray-700-transparent rounded-full animate-spin ${modal ? 'w-6 h-6' : 'w-5 h-5'}`} />
            </div>
          )}

          {/* Keyboard shortcut hint */}
          {modal && !query && (
            <div className="flex-shrink-0 ml-3 flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
              <kbd className="px-2 py-1 bg-slate-100 dark:bg-slate-800 border dark:border-gray-700 border-slate-200 dark:border-slate-700 rounded-md text-[11px] font-medium">Esc</kbd>
              <span>to close</span>
            </div>
          )}

          {!modal && !compact && !query && (
            <div className="flex-shrink-0 ml-2 hidden sm:flex items-center gap-1 text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400">
              <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded text-xs">Ctrl</kbd>
              <span>+</span>
              <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded text-xs">K</kbd>
            </div>
          )}
        </div>

        {/* Modal mode: quick action hints below input */}
        {modal && !query && !showResults && (
          <div className="mt-3 flex flex-wrap items-center gap-2 px-1">
            <span className="text-xs text-slate-400 dark:text-slate-500">Try:</span>
            {['Best engineering colleges', 'Jobs for freshers', 'Find PG near me', 'Career in AI'].map((hint) => (
              <button
                key={hint}
                type="button"
                onClick={() => { setQuery(hint); handleSearch(hint); }}
                className="px-3 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/30 hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400 dark:hover:text-indigo-400 rounded-lg border dark:border-gray-700 border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:border-indigo-700 dark:hover:border-indigo-600 transition-all duration-200 cursor-pointer"
              >
                {hint}
              </button>
            ))}
          </div>
        )}
      </form>

      {/* Results Dropdown */}
      {showResults && (
        <div className={`${modal ? 'mt-3' : 'absolute top-full left-0 right-0 mt-2 z-50'}`}>
          <div className={`bg-white dark:bg-slate-900 border dark:border-gray-700 rounded-xl shadow-xl dark:shadow-gray-900/40 overflow-hidden
            ${modal
              ? 'border-slate-200 dark:border-slate-800/60 dark:border-slate-700/60 shadow-2xl shadow-indigo-500/10'
              : 'border-gray-200 dark:border-gray-700'
            } max-h-[60vh]`}
          >
            {/* Filter chips */}
            <div className="flex flex-wrap gap-1.5 px-4 pt-3 pb-2 border-b dark:border-gray-700 border-slate-100 dark:border-slate-800">
              <button
                onClick={() => { setSelectedFilter(null); handleSearch(query); }}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors
                  ${!selectedFilter ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-700'}`}
              >
                All
              </button>
              {entityTypes.map((type) => {
                const meta = ENTITY_TYPE_LABELS[type];
                return (
                  <button
                    key={type}
                    onClick={() => { setSelectedFilter(type === selectedFilter ? null : type); handleSearch(query); }}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors
                      ${selectedFilter === type ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-700'}`}
                  >
                    {meta?.icon} {meta?.label || type}
                  </button>
                );
              })}
            </div>

            {/* AI Response */}
            {results?.aiResponse && (
              <div className="px-4 py-3 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 border-b dark:border-gray-700 border-slate-100 dark:border-slate-800">
                <div className="flex items-start gap-2">
                  <span className="text-lg mt-0.5">✨</span>
                  <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed prose prose-sm max-w-none dark:prose-invert"
                    dangerouslySetInnerHTML={{
                      __html: DOMPurify.sanitize(formatAIResponse(results.aiResponse), {
                        ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br', 'ul', 'ol', 'li',
                                       'code', 'pre', 'span', 'a'],
                        // 'target' is intentionally excluded — prevents tab-napping via target=_blank
                        // 'rel' is kept so sanitized HTML can carry rel="noopener noreferrer"
                        ALLOWED_ATTR: ['class', 'href', 'rel'],
                        // Security: block javascript: and data: URI hrefs
                        ALLOW_UNKNOWN_PROTOCOLS: false,
                      }),
                    }}
                  />
                </div>
              </div>
            )}

            {/* Search Results */}
            <div className="max-h-[40vh] overflow-y-auto">
              {isSearching && !results && (
                <div className="flex items-center justify-center py-8 text-slate-500 dark:text-slate-400">
                  <div className="w-6 h-6 border-2 border-indigo-500 border-t dark:border-gray-700-transparent rounded-full animate-spin mr-3" />
                  Searching across platform...
                </div>
              )}

              {results && results.results.length === 0 && (
                <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                  <p className="text-lg mb-1">No results found</p>
                  <p className="text-sm">Try a different query or remove filters</p>
                </div>
              )}

              {results?.results.map((result, index) => {
                const meta = ENTITY_TYPE_LABELS[result.type];
                return (
                  <button
                    key={`${result.type}-${result.id}`}
                    onClick={() => handleResultClick(result)}
                    className="w-full px-4 py-3 flex items-start gap-3 hover:bg-slate-50 dark:hover:bg-slate-900/30 dark:bg-slate-900/30/50 transition-colors border-b dark:border-gray-700 border-slate-50 dark:border-slate-800/50 text-left"
                  >
                    {/* Entity icon */}
                    <span className="text-xl flex-shrink-0 mt-0.5">{meta?.icon || '📄'}</span>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-slate-900 dark:text-slate-100 text-sm truncate">{result.title}</h4>
                        <span className={`flex-shrink-0 px-2 py-0.5 rounded-full text-xs font-medium bg-${meta?.color || 'gray'}-100 dark:bg-${meta?.color || 'gray'}-900/30 text-${meta?.color || 'gray'}-700 dark:text-${meta?.color || 'gray'}-400`}>
                          {meta?.label || result.type}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{result.summary}</p>

                      {/* Metadata chips */}
                      <div className="flex flex-wrap gap-1 mt-1">
                        {result.metadata?.city && (
                          <span className="text-xs text-slate-400 dark:text-slate-500">📍 {result.metadata.city}</span>
                        )}
                        {result.metadata?.rating && (
                          <span className="text-xs text-slate-400 dark:text-slate-500">⭐ {result.metadata.rating}</span>
                        )}
                        {result.relevance > 0 && (
                          <span className="text-xs text-indigo-400 dark:text-indigo-500">{result.relevance}% match</span>
                        )}
                      </div>
                    </div>

                    {/* Arrow */}
                    <svg className="w-4 h-4 text-slate-300 dark:text-slate-600 dark:text-slate-400 flex-shrink-0 mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                );
              })}
            </div>

            {/* Footer */}
            {results && results.totalResults > 0 && (
              <div className="px-4 py-2.5 border-t dark:border-gray-700 border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between">
                <span className="text-xs text-slate-400 dark:text-slate-500">
                  {results.totalResults} results in {results.responseTimeMs}ms
                </span>
                <button
                  onClick={() => { if (onClose) onClose(); navigate(`/ai-chat?q=${encodeURIComponent(query)}`); }}
                  className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 dark:text-indigo-300 dark:hover:text-indigo-300 font-medium transition-colors"
                >
                  Continue in AI Chat →
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Convert markdown-like AI response to safe HTML
 */
function formatAIResponse(text: string): string {
  return formatSafeInlineMarkdown(text).replace(/\n/g, '<br/>');
}

export default AISearchBar;
