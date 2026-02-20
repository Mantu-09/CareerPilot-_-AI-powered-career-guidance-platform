/**
 * Mapbox Service
 * Centralized configuration and utilities for Mapbox across the platform
 */

// Mapbox Access Token - loaded from environment
export const MAPBOX_ACCESS_TOKEN = process.env.REACT_APP_MAPBOX_ACCESS_TOKEN || '';

// Default map settings for India
export const DEFAULT_MAP_CONFIG = {
  center: { lng: 78.9629, lat: 20.5937 }, // India center
  zoom: 4,
  minZoom: 2,
  maxZoom: 18,
  style: 'mapbox://styles/mapbox/streets-v12'
};

// Map styles available
export const MAP_STYLES = {
  streets: 'mapbox://styles/mapbox/streets-v12',
  satellite: 'mapbox://styles/mapbox/satellite-streets-v12',
  light: 'mapbox://styles/mapbox/light-v11',
  dark: 'mapbox://styles/mapbox/dark-v11',
  outdoors: 'mapbox://styles/mapbox/outdoors-v12',
  navigation: 'mapbox://styles/mapbox/navigation-day-v1'
} as const;

export type MapStyle = keyof typeof MAP_STYLES;

// Location types
export interface Coordinates {
  lng: number;
  lat: number;
}

export interface LocationResult {
  id: string;
  name: string;
  fullAddress: string;
  coordinates: Coordinates;
  type: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;
}

export interface GeocodingResult {
  success: boolean;
  results: LocationResult[];
  error?: string;
}

export interface ReverseGeocodingResult {
  success: boolean;
  location?: LocationResult;
  error?: string;
}

/**
 * Check if Mapbox is configured
 */
export function isMapboxConfigured(): boolean {
  return Boolean(MAPBOX_ACCESS_TOKEN && MAPBOX_ACCESS_TOKEN.startsWith('pk.'));
}

/**
 * Forward Geocoding - Convert address to coordinates
 * @param query - Address or place name to search
 * @param options - Search options
 */
export async function searchLocation(
  query: string,
  options: {
    country?: string;
    types?: string[];
    limit?: number;
    proximity?: Coordinates;
  } = {}
): Promise<GeocodingResult> {
  if (!isMapboxConfigured()) {
    return { success: false, results: [], error: 'Mapbox not configured' };
  }

  try {
    const params = new URLSearchParams({
      access_token: MAPBOX_ACCESS_TOKEN,
      limit: String(options.limit || 5),
      language: 'en'
    });

    // Bias results to India by default
    if (options.country) {
      params.append('country', options.country);
    } else {
      params.append('country', 'IN');
    }

    // Location types to search
    if (options.types && options.types.length > 0) {
      params.append('types', options.types.join(','));
    }

    // Proximity bias
    if (options.proximity) {
      params.append('proximity', `${options.proximity.lng},${options.proximity.lat}`);
    }

    const response = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?${params}`
    );

    if (!response.ok) {
      throw new Error('Geocoding request failed');
    }

    const data = await response.json();

    const results: LocationResult[] = data.features.map((feature: any) => {
      const context = feature.context || [];
      const city = context.find((c: any) => c.id.startsWith('place'))?.text;
      const state = context.find((c: any) => c.id.startsWith('region'))?.text;
      const country = context.find((c: any) => c.id.startsWith('country'))?.text;
      const pincode = context.find((c: any) => c.id.startsWith('postcode'))?.text;

      return {
        id: feature.id,
        name: feature.text,
        fullAddress: feature.place_name,
        coordinates: {
          lng: feature.center[0],
          lat: feature.center[1]
        },
        type: feature.place_type[0],
        city,
        state,
        country,
        pincode
      };
    });

    return { success: true, results };
  } catch (error) {
    console.error('Geocoding error:', error);
    return {
      success: false,
      results: [],
      error: error instanceof Error ? error.message : 'Geocoding failed'
    };
  }
}

/**
 * Reverse Geocoding - Convert coordinates to address
 * @param coordinates - Latitude and Longitude
 */
export async function getAddressFromCoordinates(
  coordinates: Coordinates
): Promise<ReverseGeocodingResult> {
  if (!isMapboxConfigured()) {
    return { success: false, error: 'Mapbox not configured' };
  }

  try {
    const params = new URLSearchParams({
      access_token: MAPBOX_ACCESS_TOKEN,
      language: 'en'
    });

    const response = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${coordinates.lng},${coordinates.lat}.json?${params}`
    );

    if (!response.ok) {
      throw new Error('Reverse geocoding request failed');
    }

    const data = await response.json();

    if (data.features && data.features.length > 0) {
      const feature = data.features[0];
      const context = feature.context || [];

      return {
        success: true,
        location: {
          id: feature.id,
          name: feature.text,
          fullAddress: feature.place_name,
          coordinates,
          type: feature.place_type[0],
          city: context.find((c: any) => c.id.startsWith('place'))?.text,
          state: context.find((c: any) => c.id.startsWith('region'))?.text,
          country: context.find((c: any) => c.id.startsWith('country'))?.text,
          pincode: context.find((c: any) => c.id.startsWith('postcode'))?.text
        }
      };
    }

    return { success: false, error: 'No address found' };
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Reverse geocoding failed'
    };
  }
}

/**
 * Get user's current location
 */
export function getCurrentLocation(): Promise<Coordinates> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
      },
      (error) => {
        let message = 'Failed to get location';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            message = 'Location permission denied';
            break;
          case error.POSITION_UNAVAILABLE:
            message = 'Location unavailable';
            break;
          case error.TIMEOUT:
            message = 'Location request timeout';
            break;
        }
        reject(new Error(message));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes cache
      }
    );
  });
}

/**
 * Calculate distance between two coordinates (in km)
 */
export function calculateDistance(from: Coordinates, to: Coordinates): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(to.lat - from.lat);
  const dLng = toRad(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

/**
 * Format distance for display
 */
export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${km.toFixed(1)} km`;
}

/**
 * Get static map image URL
 */
export function getStaticMapUrl(
  coordinates: Coordinates,
  options: {
    width?: number;
    height?: number;
    zoom?: number;
    style?: MapStyle;
    marker?: boolean;
    markerColor?: string;
  } = {}
): string {
  if (!isMapboxConfigured()) {
    return '';
  }

  const {
    width = 600,
    height = 400,
    zoom = 14,
    style = 'streets',
    marker = true,
    markerColor = 'ff0000'
  } = options;

  const styleUrl = MAP_STYLES[style].replace('mapbox://styles/', '');
  
  let url = `https://api.mapbox.com/styles/v1/${styleUrl}/static/`;
  
  if (marker) {
    url += `pin-s+${markerColor}(${coordinates.lng},${coordinates.lat})/`;
  }
  
  url += `${coordinates.lng},${coordinates.lat},${zoom}/${width}x${height}@2x`;
  url += `?access_token=${MAPBOX_ACCESS_TOKEN}`;
  
  return url;
}

/**
 * Create Google Maps link for directions (fallback for navigation)
 */
export function getDirectionsUrl(
  destination: Coordinates,
  origin?: Coordinates
): string {
  const destStr = `${destination.lat},${destination.lng}`;
  
  if (origin) {
    return `https://www.google.com/maps/dir/${origin.lat},${origin.lng}/${destStr}`;
  }
  
  return `https://www.google.com/maps/dir//${destStr}`;
}

/**
 * Major cities in India with coordinates for quick selection
 */
export const MAJOR_INDIAN_CITIES: { name: string; state: string; coordinates: Coordinates }[] = [
  { name: 'Mumbai', state: 'Maharashtra', coordinates: { lat: 19.0760, lng: 72.8777 } },
  { name: 'Delhi', state: 'Delhi', coordinates: { lat: 28.6139, lng: 77.2090 } },
  { name: 'Bangalore', state: 'Karnataka', coordinates: { lat: 12.9716, lng: 77.5946 } },
  { name: 'Hyderabad', state: 'Telangana', coordinates: { lat: 17.3850, lng: 78.4867 } },
  { name: 'Chennai', state: 'Tamil Nadu', coordinates: { lat: 13.0827, lng: 80.2707 } },
  { name: 'Kolkata', state: 'West Bengal', coordinates: { lat: 22.5726, lng: 88.3639 } },
  { name: 'Pune', state: 'Maharashtra', coordinates: { lat: 18.5204, lng: 73.8567 } },
  { name: 'Ahmedabad', state: 'Gujarat', coordinates: { lat: 23.0225, lng: 72.5714 } },
  { name: 'Jaipur', state: 'Rajasthan', coordinates: { lat: 26.9124, lng: 75.7873 } },
  { name: 'Lucknow', state: 'Uttar Pradesh', coordinates: { lat: 26.8467, lng: 80.9462 } },
  { name: 'Chandigarh', state: 'Chandigarh', coordinates: { lat: 30.7333, lng: 76.7794 } },
  { name: 'Bhopal', state: 'Madhya Pradesh', coordinates: { lat: 23.2599, lng: 77.4126 } },
  { name: 'Patna', state: 'Bihar', coordinates: { lat: 25.5941, lng: 85.1376 } },
  { name: 'Kochi', state: 'Kerala', coordinates: { lat: 9.9312, lng: 76.2673 } },
  { name: 'Guwahati', state: 'Assam', coordinates: { lat: 26.1445, lng: 91.7362 } },
  { name: 'Indore', state: 'Madhya Pradesh', coordinates: { lat: 22.7196, lng: 75.8577 } },
  { name: 'Nagpur', state: 'Maharashtra', coordinates: { lat: 21.1458, lng: 79.0882 } },
  { name: 'Coimbatore', state: 'Tamil Nadu', coordinates: { lat: 11.0168, lng: 76.9558 } },
  { name: 'Visakhapatnam', state: 'Andhra Pradesh', coordinates: { lat: 17.6868, lng: 83.2185 } },
  { name: 'Bhubaneswar', state: 'Odisha', coordinates: { lat: 20.2961, lng: 85.8245 } }
];

const mapboxService = {
  MAPBOX_ACCESS_TOKEN,
  DEFAULT_MAP_CONFIG,
  MAP_STYLES,
  isMapboxConfigured,
  searchLocation,
  getAddressFromCoordinates,
  getCurrentLocation,
  calculateDistance,
  formatDistance,
  getStaticMapUrl,
  getDirectionsUrl,
  MAJOR_INDIAN_CITIES
};

export default mapboxService;
