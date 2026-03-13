/**
 * MapView Component
 * A reusable Mapbox map component for displaying locations with markers
 */

import React, { useRef, useEffect, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { 
  MAPBOX_ACCESS_TOKEN, 
  DEFAULT_MAP_CONFIG, 
  MAP_STYLES, 
  Coordinates,
  isMapboxConfigured
} from '../../services/mapbox';

// Set access token
mapboxgl.accessToken = MAPBOX_ACCESS_TOKEN;

export interface MapMarker {
  id: string;
  coordinates: Coordinates;
  title?: string;
  description?: string;
  color?: string;
  icon?: 'home' | 'school' | 'marker' | 'star';
  popup?: React.ReactNode | string;
  onClick?: () => void;
}

export interface MapViewProps {
  // Initial map settings
  center?: Coordinates;
  zoom?: number;
  style?: keyof typeof MAP_STYLES;
  
  // Markers
  markers?: MapMarker[];
  showUserLocation?: boolean;
  
  // Map behavior
  interactive?: boolean;
  scrollZoom?: boolean;
  dragPan?: boolean;
  
  // Dimensions
  className?: string;
  height?: string | number;
  width?: string | number;
  
  // Callbacks
  onMapLoad?: (map: mapboxgl.Map) => void;
  onMarkerClick?: (marker: MapMarker) => void;
  onClick?: (coordinates: Coordinates) => void;
  onMoveEnd?: (center: Coordinates, zoom: number) => void;
  
  // Custom controls
  showNavigation?: boolean;
  showFullscreen?: boolean;
  showScale?: boolean;
  showStyleSwitcher?: boolean;
  
  // Fit bounds options
  fitBounds?: boolean;
  boundsPadding?: number;
}

const MARKER_COLORS = {
  home: '#10B981',      // green
  school: '#3B82F6',    // blue
  marker: '#EF4444',    // red
  star: '#F59E0B'       // amber
};

export const MapView: React.FC<MapViewProps> = ({
  center = DEFAULT_MAP_CONFIG.center,
  zoom = 12,
  style = 'streets',
  markers = [],
  showUserLocation = false,
  interactive = true,
  scrollZoom = true,
  dragPan = true,
  className = '',
  height = 400,
  width = '100%',
  onMapLoad,
  onMarkerClick,
  onClick,
  onMoveEnd,
  showNavigation = true,
  showFullscreen = false,
  showScale = false,
  showStyleSwitcher = false,
  fitBounds = false,
  boundsPadding = 50
}) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const [currentStyle, setCurrentStyle] = useState(style);
  const [isLoaded, setIsLoaded] = useState(false);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || !isMapboxConfigured()) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: MAP_STYLES[currentStyle],
      center: [center.lng, center.lat],
      zoom: zoom,
      interactive: interactive,
      scrollZoom: scrollZoom,
      dragPan: dragPan
    });

    const mapInstance = map.current;

    // Add navigation control
    if (showNavigation) {
      mapInstance.addControl(new mapboxgl.NavigationControl(), 'top-right');
    }

    // Add fullscreen control
    if (showFullscreen) {
      mapInstance.addControl(new mapboxgl.FullscreenControl(), 'top-right');
    }

    // Add scale control
    if (showScale) {
      mapInstance.addControl(new mapboxgl.ScaleControl({ unit: 'metric' }), 'bottom-left');
    }

    // Add geolocate control for user location
    if (showUserLocation) {
      const geolocate = new mapboxgl.GeolocateControl({
        positionOptions: { enableHighAccuracy: true },
        trackUserLocation: true,
        showUserHeading: true
      });
      mapInstance.addControl(geolocate, 'top-right');
    }

    // Map load event
    mapInstance.on('load', () => {
      setIsLoaded(true);
      onMapLoad?.(mapInstance);
    });

    // Click event
    if (onClick) {
      mapInstance.on('click', (e) => {
        onClick({ lng: e.lngLat.lng, lat: e.lngLat.lat });
      });
    }

    // Move end event
    if (onMoveEnd) {
      mapInstance.on('moveend', () => {
        const center = mapInstance.getCenter();
        const zoom = mapInstance.getZoom();
        onMoveEnd({ lng: center.lng, lat: center.lat }, zoom);
      });
    }

    return () => {
      // Clean up markers
      markersRef.current.forEach(marker => marker.remove());
      markersRef.current = [];
      
      mapInstance.remove();
      map.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update style when changed
  useEffect(() => {
    if (map.current && isLoaded && currentStyle !== style) {
      map.current.setStyle(MAP_STYLES[style]);
      setCurrentStyle(style);
    }
  }, [style, isLoaded, currentStyle]);

  // Update center when changed
  useEffect(() => {
    if (map.current && isLoaded) {
      map.current.flyTo({
        center: [center.lng, center.lat],
        zoom: zoom,
        duration: 1000
      });
    }
  }, [center.lng, center.lat, zoom, isLoaded]);

  // Add/update markers
  useEffect(() => {
    if (!map.current || !isLoaded) return;

    // Remove existing markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    // Add new markers
    markers.forEach((markerData) => {
      // Create marker element
      const el = document.createElement('div');
      el.className = 'mapbox-marker';
      el.style.width = '30px';
      el.style.height = '30px';
      el.style.borderRadius = '50%';
      el.style.backgroundColor = markerData.color || MARKER_COLORS[markerData.icon || 'marker'];
      el.style.border = '3px solid white';
      el.style.boxShadow = '0 2px 6px rgba(0,0,0,0.3)';
      el.style.cursor = 'pointer';
      el.style.display = 'flex';
      el.style.alignItems = 'center';
      el.style.justifyContent = 'center';

      // Add icon
      if (markerData.icon) {
        const iconSvg = getMarkerIcon(markerData.icon);
        el.innerHTML = iconSvg;
      }

      // Create marker
      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat([markerData.coordinates.lng, markerData.coordinates.lat])
        .addTo(map.current!);

      // Add popup if provided
      if (markerData.popup || markerData.title) {
        const popup = new mapboxgl.Popup({ offset: 25 });

        if (typeof markerData.popup === 'string') {
          popup.setText(markerData.popup);
        } else {
          const container = document.createElement('div');

          if (markerData.title) {
            const strong = document.createElement('strong');
            strong.textContent = markerData.title;
            container.appendChild(strong);
          }

          if (markerData.description) {
            if (markerData.title) {
              container.appendChild(document.createElement('br'));
            }
            const description = document.createElement('span');
            description.textContent = markerData.description;
            container.appendChild(description);
          }

          popup.setDOMContent(container);
        }

        marker.setPopup(popup);
      }

      // Click handler
      if (markerData.onClick || onMarkerClick) {
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          markerData.onClick?.();
          onMarkerClick?.(markerData);
        });
      }

      markersRef.current.push(marker);
    });

    // Fit bounds to markers
    if (fitBounds && markers.length > 1) {
      const bounds = new mapboxgl.LngLatBounds();
      markers.forEach(m => bounds.extend([m.coordinates.lng, m.coordinates.lat]));
      map.current.fitBounds(bounds, { padding: boundsPadding });
    }
  }, [markers, isLoaded, fitBounds, boundsPadding, onMarkerClick]);

  // Style switcher component
  const StyleSwitcher = () => (
    <div className="absolute top-2 left-2 z-10 bg-white dark:bg-gray-800 rounded-lg shadow-lg dark:shadow-gray-900/30 p-1">
      <select
        value={currentStyle}
        onChange={(e) => {
          const newStyle = e.target.value as keyof typeof MAP_STYLES;
          if (map.current) {
            map.current.setStyle(MAP_STYLES[newStyle]);
            setCurrentStyle(newStyle);
          }
        }}
        aria-label="Select map style"
        title="Map style"
        className="bg-transparent text-sm px-2 py-1 rounded border-none focus:outline-none dark:text-white"
      >
        <option value="streets">Streets</option>
        <option value="satellite">Satellite</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
        <option value="outdoors">Outdoors</option>
      </select>
    </div>
  );

  // Calculate dimensions
  const containerStyle: React.CSSProperties = {
    height: typeof height === 'number' ? `${height}px` : height,
    width: typeof width === 'number' ? `${width}px` : width
  };

  // Not configured state
  if (!isMapboxConfigured()) {
    return (
      <div 
        className={`flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg ${className}`}
        style={containerStyle}
      >
        <div className="text-center text-gray-500 dark:text-gray-400 p-4">
          <svg className="w-12 h-12 mx-auto mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
          <p>Map not available</p>
          <p className="text-sm">Mapbox configuration required</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative rounded-lg overflow-hidden ${className}`} style={containerStyle}>
      {/* Loading state */}
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800 z-10">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      )}
      
      {/* Style switcher */}
      {showStyleSwitcher && isLoaded && <StyleSwitcher />}
      
      {/* Map container */}
      <div ref={mapContainer} className="w-full h-full" />
    </div>
  );
};

// Helper function to get marker icon SVG
function getMarkerIcon(icon: string): string {
  const iconMap: Record<string, string> = {
    home: '<svg width="16" height="16" viewBox="0 0 24 24" className="fill-white dark:fill-gray-900"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>',
    school: '<svg width="16" height="16" viewBox="0 0 24 24" className="fill-white dark:fill-gray-900"><path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z"/></svg>',
    marker: '<svg width="12" height="12" viewBox="0 0 24 24" className="fill-white dark:fill-gray-900"><circle cx="12" cy="12" r="8"/></svg>',
    star: '<svg width="16" height="16" viewBox="0 0 24 24" className="fill-white dark:fill-gray-900"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>'
  };
  return iconMap[icon] || iconMap.marker;
}

export default MapView;
