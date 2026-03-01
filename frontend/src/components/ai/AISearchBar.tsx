import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  aiSearch,
  AISearchResult,
  AISearchResponse,
  ENTITY_TYPE_LABELS,
} from '../../services/aiApi';

/**
 * AISearchBar — Global AI-powered search component
 * Works like Grok on X: searches across ALL platform content
 * and returns AI-powered results with direct links
 */
const AISearchBar: React.FC<{
  className?: string;
  placeholder?: string;
  compact?: boolean;
}> = ({ className = '', placeholder = 'Ask AI anything about careers, colleges, coaching...', compact = false }) => {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<AISearchResponse | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const navigate = useNavigate();

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard shortcut: Ctrl+K to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setShowResults(false);
        inputRef.current?.blur();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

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
    navigate(result.url);
  };

  const entityTypes = ['college', 'coaching', 'career', 'job', 'paper', 'tutor', 'accommodation', 'counselor'];

  return (
    <div ref={searchRef} className={`relative ${className}`}>
      {/* Search Input */}
      <form onSubmit={handleSubmit} className="relative">
        <div className={`flex items-center bg-white border-2 border-gray-200 rounded-xl shadow-sm
          focus-within:border-blue-500 focus-within:shadow-md transition-all duration-200
          ${compact ? 'px-3 py-2' : 'px-4 py-3'}`}
        >
          {/* AI Icon */}
          <div className="flex-shrink-0 mr-3">
            <svg className={`${compact ? 'w-5 h-5' : 'w-6 h-6'} text-blue-500`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
              />
            </svg>
          </div>

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={handleInputChange}
            onFocus={() => results && setShowResults(true)}
            placeholder={placeholder}
            className={`flex-1 outline-none bg-transparent text-gray-800 placeholder-gray-400
              ${compact ? 'text-sm' : 'text-base'}`}
          />

          {/* Loading spinner */}
          {isSearching && (
            <div className="flex-shrink-0 ml-2">
              <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {/* Keyboard shortcut hint */}
          {!compact && !query && (
            <div className="flex-shrink-0 ml-2 hidden sm:flex items-center gap-1 text-xs text-gray-400">
              <kbd className="px-1.5 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs">Ctrl</kbd>
              <span>+</span>
              <kbd className="px-1.5 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs">K</kbd>
            </div>
          )}
        </div>
      </form>

      {/* Entity Type Filters */}
      {showResults && (
        <div className="absolute top-full left-0 right-0 mt-2 z-50">
          <div className="bg-white border border-gray-200 rounded-xl shadow-xl max-h-[70vh] overflow-hidden">
            {/* Filter chips */}
            <div className="flex flex-wrap gap-1.5 px-4 pt-3 pb-2 border-b border-gray-100">
              <button
                onClick={() => { setSelectedFilter(null); handleSearch(query); }}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors
                  ${!selectedFilter ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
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
                      ${selectedFilter === type ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                  >
                    {meta?.icon} {meta?.label || type}
                  </button>
                );
              })}
            </div>

            {/* AI Response */}
            {results?.aiResponse && (
              <div className="px-4 py-3 bg-gradient-to-r from-blue-50 to-purple-50 border-b border-gray-100">
                <div className="flex items-start gap-2">
                  <span className="text-lg mt-0.5">✨</span>
                  <div className="text-sm text-gray-700 leading-relaxed prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{
                      __html: formatAIResponse(results.aiResponse),
                    }}
                  />
                </div>
              </div>
            )}

            {/* Search Results */}
            <div className="max-h-[40vh] overflow-y-auto">
              {isSearching && !results && (
                <div className="flex items-center justify-center py-8 text-gray-500">
                  <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mr-3" />
                  Searching across platform...
                </div>
              )}

              {results && results.results.length === 0 && (
                <div className="text-center py-8 text-gray-500">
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
                    className="w-full px-4 py-3 flex items-start gap-3 hover:bg-gray-50 transition-colors border-b border-gray-50 text-left"
                  >
                    {/* Entity icon */}
                    <span className="text-xl flex-shrink-0 mt-0.5">{meta?.icon || '📄'}</span>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-gray-900 text-sm truncate">{result.title}</h4>
                        <span className={`flex-shrink-0 px-2 py-0.5 rounded-full text-xs font-medium bg-${meta?.color || 'gray'}-100 text-${meta?.color || 'gray'}-700`}>
                          {meta?.label || result.type}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{result.summary}</p>

                      {/* Metadata chips */}
                      <div className="flex flex-wrap gap-1 mt-1">
                        {result.metadata?.city && (
                          <span className="text-xs text-gray-400">📍 {result.metadata.city}</span>
                        )}
                        {result.metadata?.rating && (
                          <span className="text-xs text-gray-400">⭐ {result.metadata.rating}</span>
                        )}
                        {result.relevance > 0 && (
                          <span className="text-xs text-blue-400">{result.relevance}% match</span>
                        )}
                      </div>
                    </div>

                    {/* Arrow */}
                    <svg className="w-4 h-4 text-gray-300 flex-shrink-0 mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                );
              })}
            </div>

            {/* Footer */}
            {results && results.totalResults > 0 && (
              <div className="px-4 py-2 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
                <span className="text-xs text-gray-400">
                  {results.totalResults} results in {results.responseTimeMs}ms
                </span>
                <button
                  onClick={() => navigate(`/ai-chat?q=${encodeURIComponent(query)}`)}
                  className="text-xs text-blue-600 hover:text-blue-700 font-medium"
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
  return text
    // Bold
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    // Links: [text](url) → clickable links
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-blue-600 hover:underline font-medium">$1</a>')
    // Line breaks
    .replace(/\n/g, '<br/>');
}

export default AISearchBar;
