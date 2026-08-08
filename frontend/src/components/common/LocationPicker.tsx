/**
 * LocationPicker Component
 * Interactive map component for picking/selecting a location
 * Useful for accommodation listings, college locations, etc.
 */

import React, { useState, useCallback, useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import {
  MAPBOX_ACCESS_TOKEN,
  DEFAULT_MAP_CONFIG,
  MAP_STYLES,
  Coordinates,
  isMapboxConfigured,
  searchLocation,
  getAddressFromCoordinates,
  getCurrentLocation,
  LocationResult
} from '../../services/mapbox';
import { MapPin, Search, Navigation, X, Check } from 'lucide-react';

mapboxgl.accessToken = MAPBOX_ACCESS_TOKEN;

export interface SelectedLocation {
  coordinates: Coordinates;
  address: string;
  city?: string;
  state?: string;
  pincode?: string;
}

export interface LocationPickerProps {
  // Initial value
  initialLocation?: Coordinates;
  initialAddress?: string;
  
  // Callbacks
  onLocationSelect: (location: SelectedLocation) => void;
  onCancel?: () => void;
  
  // UI options
  title?: string;
  placeholder?: string;
  height?: number | string;
  showSearch?: boolean;
  showCurrentLocation?: boolean;
  
  // Map options
  defaultZoom?: number;
  defaultCenter?: Coordinates;
}

export const LocationPicker: React.FC<LocationPickerProps> = ({
  initialLocation,
  initialAddress = '',
  onLocationSelect,
  onCancel,
  title = 'Select Location',
  placeholder = 'Search for an address...',
  height = 400,
  showSearch = true,
  showCurrentLocation = true,
  defaultZoom = 14,
  defaultCenter = DEFAULT_MAP_CONFIG.center
}) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const marker = useRef<mapboxgl.Marker | null>(null);

  const [isLoaded, setIsLoaded] = useState(false);
  const [selectedCoords, setSelectedCoords] = useState<Coordinates | null>(initialLocation || null);
  const [address, setAddress] = useState(initialAddress);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<LocationResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [locationDetails, setLocationDetails] = useState<Partial<LocationResult>>({});

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || !isMapboxConfigured()) return;

    const initialCenter = initialLocation || defaultCenter;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: MAP_STYLES.streets,
      center: [initialCenter.lng, initialCenter.lat],
      zoom: initialLocation ? defaultZoom : 10
    });

    // Add navigation control
    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

    // Map load event
    map.current.on('load', () => {
      setIsLoaded(true);

      // Add initial marker if provided
      if (initialLocation) {
        addMarker(initialLocation);
      }
    });

    // Click to place marker
    map.current.on('click', async (e) => {
      const coords = { lng: e.lngLat.lng, lat: e.lngLat.lat };
      addMarker(coords);
      setSelectedCoords(coords);
      
      // Reverse geocode to get address
      const result = await getAddressFromCoordinates(coords);
      if (result.success && result.location) {
        setAddress(result.location.fullAddress);
        setLocationDetails({
          city: result.location.city,
          state: result.location.state,
          pincode: result.location.pincode
        });
      }
    });

    return () => {
      if (marker.current) marker.current.remove();
      if (map.current) map.current.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Add/update marker
  const addMarker = useCallback((coords: Coordinates) => {
    if (!map.current) return;

    // Remove existing marker
    if (marker.current) {
      marker.current.remove();
    }

    // Create new marker
    marker.current = new mapboxgl.Marker({ 
      color: '#10B981',
      draggable: true 
    })
      .setLngLat([coords.lng, coords.lat])
      .addTo(map.current);

    // Handle marker drag
    marker.current.on('dragend', async () => {
      const lngLat = marker.current!.getLngLat();
      const newCoords = { lng: lngLat.lng, lat: lngLat.lat };
      setSelectedCoords(newCoords);
      
      // Reverse geocode
      const result = await getAddressFromCoordinates(newCoords);
      if (result.success && result.location) {
        setAddress(result.location.fullAddress);
        setLocationDetails({
          city: result.location.city,
          state: result.location.state,
          pincode: result.location.pincode
        });
      }
    });

    // Center map on marker
    map.current.flyTo({
      center: [coords.lng, coords.lat],
      zoom: defaultZoom,
      duration: 500
    });
  }, [defaultZoom]);

  // Search for locations
  const handleSearch = useCallback(async () => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setShowResults(true);

    const result = await searchLocation(searchQuery, { limit: 5 });
    
    if (result.success) {
      setSearchResults(result.results);
    } else {
      setSearchResults([]);
    }

    setIsSearching(false);
  }, [searchQuery]);

  // Handle search result selection
  const handleSelectSearchResult = useCallback((result: LocationResult) => {
    setSelectedCoords(result.coordinates);
    setAddress(result.fullAddress);
    setLocationDetails({
      city: result.city,
      state: result.state,
      pincode: result.pincode
    });
    setSearchQuery(result.name);
    setShowResults(false);
    addMarker(result.coordinates);
  }, [addMarker]);

  // Get current location
  const handleGetCurrentLocation = useCallback(async () => {
    setIsGettingLocation(true);

    try {
      const coords = await getCurrentLocation();
      addMarker(coords);
      setSelectedCoords(coords);

      // Reverse geocode
      const result = await getAddressFromCoordinates(coords);
      if (result.success && result.location) {
        setAddress(result.location.fullAddress);
        setLocationDetails({
          city: result.location.city,
          state: result.location.state,
          pincode: result.location.pincode
        });
      }
    } catch (error) {
      console.error('Error getting location:', error);
      alert('Could not get your location. Please enable location access.');
    }

    setIsGettingLocation(false);
  }, [addMarker]);

  // Confirm selection
  const handleConfirm = useCallback(() => {
    if (!selectedCoords) return;

    onLocationSelect({
      coordinates: selectedCoords,
      address: address,
      city: locationDetails.city,
      state: locationDetails.state,
      pincode: locationDetails.pincode
    });
  }, [selectedCoords, address, locationDetails, onLocationSelect]);

  // Calculate height style
  const heightStyle: React.CSSProperties = {
    height: typeof height === 'number' ? `${height}px` : height
  };

  // Not configured state
  if (!isMapboxConfigured()) {
    return (
      <div 
        className="flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg p-8"
        style={heightStyle}
      >
        <div className="text-center text-gray-500 dark:text-gray-400">
          <MapPin className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>Location picker not available</p>
          <p className="text-sm">Mapbox configuration required</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg dark:shadow-gray-900/30 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b dark:border-gray-700">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">{title}</h3>
          {onCancel && (
            <button
              onClick={onCancel}
              className="p-1 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-300"
              title="Cancel"
              aria-label="Cancel location selection"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Search bar */}
        {showSearch && (
          <div className="relative">
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  onFocus={() => searchResults.length > 0 && setShowResults(true)}
                  placeholder={placeholder}
                  className="w-full pl-10 pr-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                />
              </div>
              <button
                onClick={handleSearch}
                disabled={isSearching}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
              >
                {isSearching ? '...' : 'Search'}
              </button>
              {showCurrentLocation && (
                <button
                  onClick={handleGetCurrentLocation}
                  disabled={isGettingLocation}
                  className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 disabled:opacity-50"
                  title="Use current location"
                >
                  <Navigation className={`w-5 h-5 ${isGettingLocation ? 'animate-pulse' : ''}`} />
                </button>
              )}
            </div>

            {/* Search results dropdown */}
            {showResults && searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 rounded-lg shadow-lg dark:shadow-gray-900/30 border dark:border-gray-700 z-50 max-h-60 overflow-y-auto">
                {searchResults.map((result) => (
                  <button
                    key={result.id}
                    onClick={() => handleSelectSearchResult(result)}
                    className="w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 border-b dark:border-gray-700 last:border-b-0"
                  >
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-gray-400 mt-1 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-gray-800 dark:text-white">{result.name}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{result.fullAddress}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Map */}
      <div className="relative" style={heightStyle}>
        {!isLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800 z-10">
            <div className="animate-spin rounded-full h-8 w-8 border-b dark:border-gray-700-2 border-blue-500"></div>
          </div>
        )}
        <div ref={mapContainer} className="w-full h-full" />
        
        {/* Crosshair for center */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10">
          <div className="w-8 h-8 text-gray-400 dark:text-gray-500 dark:text-gray-400 opacity-30">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="2" x2="12" y2="22" />
              <line x1="2" y1="12" x2="22" y2="12" />
            </svg>
          </div>
        </div>

        {/* Helper text */}
        <div className="absolute bottom-4 left-4 bg-black/50 text-white text-sm px-3 py-1.5 rounded-full">
          Click on map to select location
        </div>
      </div>

      {/* Selected location info & confirm */}
      <div className="p-4 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
        {selectedCoords ? (
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-start gap-2">
                <MapPin className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-gray-800 dark:text-white line-clamp-2">{address || 'Loading address...'}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {selectedCoords.lat.toFixed(6)}, {selectedCoords.lng.toFixed(6)}
                  </p>
                  {locationDetails.city && (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {[locationDetails.city, locationDetails.state, locationDetails.pincode].filter(Boolean).join(', ')}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <button
              onClick={handleConfirm}
              className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
            >
              <Check className="w-4 h-4" />
              Confirm
            </button>
          </div>
        ) : (
          <p className="text-gray-500 dark:text-gray-400 text-center">
            Search or click on the map to select a location
          </p>
        )}
      </div>
    </div>
  );
};

export default LocationPicker;
