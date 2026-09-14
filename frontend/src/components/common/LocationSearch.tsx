/**
 * LocationSearch Component
 * Autocomplete search input for location/address search
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Search, MapPin, X, Loader, Navigation } from 'lucide-react';
import {
  searchLocation,
  getCurrentLocation,
  getAddressFromCoordinates,
  LocationResult,
  Coordinates,
  isMapboxConfigured
} from '../../services/mapbox';

export interface LocationSearchProps {
  // Value handling
  value?: string;
  selectedLocation?: LocationResult | null;
  onChange?: (value: string) => void;
  onLocationSelect: (location: LocationResult) => void;
  onClear?: () => void;
  
  // UI options
  placeholder?: string;
  label?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  
  // Search options
  debounceMs?: number;
  minChars?: number;
  maxResults?: number;
  showCurrentLocation?: boolean;
  
  // Proximity bias (results near this point will be ranked higher)
  proximityBias?: Coordinates;
}

export const LocationSearch: React.FC<LocationSearchProps> = ({
  value = '',
  selectedLocation = null,
  onChange,
  onLocationSelect,
  onClear,
  placeholder = 'Search for a location...',
  label,
  error,
  required = false,
  disabled = false,
  className = '',
  debounceMs = 300,
  minChars = 2,
  maxResults = 5,
  showCurrentLocation = true,
  proximityBias
}) => {
  const [inputValue, setInputValue] = useState(value);
  const [results, setResults] = useState<LocationResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Update input when external value changes
  useEffect(() => {
    if (selectedLocation) {
      setInputValue(selectedLocation.fullAddress);
    } else {
      setInputValue(value);
    }
  }, [value, selectedLocation]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Search function
  const performSearch = useCallback(async (query: string) => {
    if (query.length < minChars || !isMapboxConfigured()) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    setIsLoading(true);

    const result = await searchLocation(query, {
      limit: maxResults,
      proximity: proximityBias
    });

    if (result.success) {
      setResults(result.results);
      setIsOpen(result.results.length > 0);
      setHighlightedIndex(-1);
    } else {
      setResults([]);
      setIsOpen(false);
    }

    setIsLoading(false);
  }, [minChars, maxResults, proximityBias]);

  // Handle input change with debounce
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    onChange?.(newValue);

    // Clear previous debounce
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    // Debounce search
    debounceRef.current = setTimeout(() => {
      performSearch(newValue);
    }, debounceMs);
  }, [onChange, debounceMs, performSearch]);

  // Handle result selection
  const handleSelectResult = useCallback((result: LocationResult) => {
    setInputValue(result.fullAddress);
    setIsOpen(false);
    setResults([]);
    onLocationSelect(result);
  }, [onLocationSelect]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!isOpen || results.length === 0) {
      if (e.key === 'Enter') {
        e.preventDefault();
        performSearch(inputValue);
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(prev => 
          prev < results.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(prev => 
          prev > 0 ? prev - 1 : results.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < results.length) {
          handleSelectResult(results[highlightedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        break;
    }
  }, [isOpen, results, highlightedIndex, handleSelectResult, inputValue, performSearch]);

  // Handle clear
  const handleClear = useCallback(() => {
    setInputValue('');
    setResults([]);
    setIsOpen(false);
    onChange?.('');
    onClear?.();
    inputRef.current?.focus();
  }, [onChange, onClear]);

  // Handle current location
  const handleGetCurrentLocation = useCallback(async () => {
    setIsGettingLocation(true);

    try {
      const coords = await getCurrentLocation();
      const result = await getAddressFromCoordinates(coords);

      if (result.success && result.location) {
        setInputValue(result.location.fullAddress);
        onLocationSelect(result.location);
      }
    } catch (error) {
      console.error('Error getting location:', error);
    }

    setIsGettingLocation(false);
  }, [onLocationSelect]);

  // Not configured warning
  if (!isMapboxConfigured()) {
    return (
      <div className={className}>
        {label && (
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        <input
          type="text"
          disabled
          placeholder="Location search unavailable"
          className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 dark:text-gray-400 cursor-not-allowed"
        />
      </div>
    );
  }

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <div className="relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 dark:text-gray-400">
          {isLoading ? (
            <Loader className="w-5 h-5 animate-spin" />
          ) : (
            <Search className="w-5 h-5" />
          )}
        </div>

        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => results.length > 0 && setIsOpen(true)}
          placeholder={placeholder}
          disabled={disabled}
          className={`
            w-full pl-10 pr-20 py-2.5 border dark:border-gray-700 rounded-lg
            focus:ring-2 focus:ring-blue-500 focus:border-blue-500
            dark:bg-gray-800 dark:border-gray-600 dark:text-white
            disabled:bg-gray-100 dark:bg-gray-800 disabled:cursor-not-allowed
            ${error ? 'border-red-500 focus:ring-red-500' : ''}
          `}
        />

        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {showCurrentLocation && (
            <button
              type="button"
              onClick={handleGetCurrentLocation}
              disabled={isGettingLocation || disabled}
              className="p-1.5 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-blue-500 disabled:opacity-50"
              title="Use current location"
            >
              <Navigation className={`w-4 h-4 ${isGettingLocation ? 'animate-pulse' : ''}`} />
            </button>
          )}
          {inputValue && (
            <button
              type="button"
              onClick={handleClear}
              disabled={disabled}
              className="p-1.5 text-gray-400 hover:text-gray-600 dark:text-gray-300"
              title="Clear"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Error message */}
      {error && (
        <p className="mt-1 text-sm text-red-500">{error}</p>
      )}

      {/* Results dropdown */}
      {isOpen && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 rounded-lg shadow-lg dark:shadow-gray-900/30 border dark:border-gray-700 z-50 max-h-80 overflow-y-auto">
          {results.map((result, index) => (
            <button
              key={result.id}
              type="button"
              onClick={() => handleSelectResult(result)}
              onMouseEnter={() => setHighlightedIndex(index)}
              className={`
                w-full px-4 py-3 text-left flex items-start gap-3
                border-b dark:border-gray-700 last:border-b-0
                ${highlightedIndex === index 
                  ? 'bg-blue-50 dark:bg-blue-900/30' 
                  : 'hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700'
                }
              `}
            >
              <MapPin className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-gray-800 dark:text-white truncate">
                  {result.name}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                  {result.fullAddress}
                </p>
                {(result.city || result.state) && (
                  <p className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400 mt-0.5">
                    {[result.city, result.state, result.pincode].filter(Boolean).join(', ')}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* No results message */}
      {isOpen && results.length === 0 && inputValue.length >= minChars && !isLoading && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 rounded-lg shadow-lg dark:shadow-gray-900/30 border dark:border-gray-700 z-50 p-4 text-center text-gray-500 dark:text-gray-400">
          No locations found for "{inputValue}"
        </div>
      )}
    </div>
  );
};

export default LocationSearch;
