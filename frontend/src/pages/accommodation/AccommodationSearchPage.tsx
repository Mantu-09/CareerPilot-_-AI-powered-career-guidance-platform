import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import EmptyState from '../../components/common/EmptyState';
import { API_BASE_URL } from '../../config/apiBaseUrl';
import { getSEOMetadata, useSEO } from '../../seo';
import { useAuth } from '../../context/AuthContext';

// API Base URL for accommodation service

// Accommodation service URL for serving static uploaded images
const ACCOMMODATION_BACKEND_URL = 'https://careerpilot-apii.onrender.com';

// Helper to resolve image URLs - converts relative paths to full backend URLs
const resolveImageUrl = (url: string | undefined): string => {
  if (!url) return '';
  // If already a full URL (Cloudinary, etc.), return as is (rewriting stale localhost URLs)
  if (url.startsWith('http://') || url.startsWith('https://')) {
    if (url.includes('localhost:') || url.includes('127.0.0.1:')) {
      return url.replace(/http:\/\/(localhost|127\.0\.0\.1):\d+/, ACCOMMODATION_BACKEND_URL);
    }
    return url;
  }
  // If relative path, prepend accommodation service URL (where uploads are stored)
  return `${ACCOMMODATION_BACKEND_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};

// Types
interface Owner {
  id: string;
  owner_name: string;
  phone?: string;
  is_verified?: boolean;
  rating?: number;
  response_rate?: number;
}

interface Property {
  id: string;
  property_name: string;
  slug?: string;
  property_slug?: string;
  property_type: 'pg' | 'hostel' | 'flat' | 'room' | 'apartment';
  gender_preference: 'male' | 'female' | 'coed';
  locality: string;
  city: string;
  state: string;
  min_rent: number;
  max_rent: number;
  available_beds: number;
  available_rooms: number;
  is_featured: boolean;
  is_verified: boolean;
  food_available: boolean;
  food_type?: string;
  rating?: number;
  review_count?: number;
  total_reviews?: number;
  views_count: number;
  images: { image_url: string; is_primary: boolean }[];
  amenities: { name: string; display_name: string; icon: string }[];
  highlights?: string[];
  owner?: Owner;
  owner_name?: string;
}

interface SearchFilters {
  city: string;
  locality: string;
  propertyType: string;
  gender: string;
  minRent: number;
  maxRent: number;
  roomType: string;
  amenities: string[];
  foodAvailable: boolean | null;
  isVerified: boolean | null;
  sortBy: string;
}

// Icons
const SearchIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const MapPinIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const HeartIcon = ({ filled }: { filled?: boolean }) => (
  <svg className="w-5 h-5" fill={filled ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
  </svg>
);

const StarIcon = () => (
  <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

const FilterIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
  </svg>
);

const VerifiedIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
  </svg>
);

const GridIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
  </svg>
);

const ListIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
  </svg>
);

// Popular Cities Data
const popularCities = [
  { name: 'Delhi', hub: 'NCR & North Campus', image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=400' },
  { name: 'Mumbai', hub: 'Western & Central Hub', image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=400' },
  { name: 'Bangalore', hub: 'IT & Student Hub', image: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=400' },
  { name: 'Pune', hub: 'Kothrud & Viman Nagar', image: 'https://images.unsplash.com/photo-1625758476104-f2ed6c81248f?w=400' },
  { name: 'Kota', hub: 'Coaching Corridor', image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=400' },
  { name: 'Hyderabad', hub: 'Madhapur & Cyberabad', image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400' },
];

// Property Card Component
const PropertyCard: React.FC<{ property: Property; viewMode: 'grid' | 'list'; onAuthRequired: () => void }> = ({ property, viewMode, onAuthRequired }) => {
  const { isAuthenticated } = useAuth();
  const [isWishlisted, setIsWishlisted] = useState(false);

  // Build image URL: prefer PropertyImage records, fall back to highlights field
  let rawImageUrl = property.images?.find(img => img.is_primary)?.image_url || 
                       property.images?.[0]?.image_url;
  
  // If no PropertyImage records, extract first image from highlights (stores uploaded photo URLs)
  if (!rawImageUrl && property.highlights) {
    try {
      const parsed = typeof property.highlights === 'string'
        ? JSON.parse(property.highlights)
        : property.highlights;
      if (Array.isArray(parsed) && parsed.length > 0) {
        const firstUrl = parsed[0];
        if (typeof firstUrl === 'string' && (firstUrl.startsWith('http://') || firstUrl.startsWith('https://'))) {
          rawImageUrl = firstUrl;
        }
      }
    } catch { /* not valid JSON, ignore */ }
  }

  const primaryImage = rawImageUrl ? resolveImageUrl(rawImageUrl) : 
                       'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800';

  // Normalize gender_preference — DB may store 'boys'/'girls'/'co-ed' or 'male'/'female'/'coed'
  const normalizeGender = (g: string): 'male' | 'female' | 'coed' => {
    const map: Record<string, 'male' | 'female' | 'coed'> = {
      male: 'male', boys: 'male', boy: 'male',
      female: 'female', girls: 'female', girl: 'female',
      coed: 'coed', 'co-ed': 'coed', mixed: 'coed', both: 'coed',
    };
    return map[String(g || '').toLowerCase()] || 'coed';
  };
  const normalizedGender = normalizeGender(property.gender_preference);

  const genderBadge = {
    male: { bg: 'bg-blue-100 dark:bg-blue-900/40', text: 'text-blue-700 dark:text-blue-300', label: 'Boys' },
    female: { bg: 'bg-pink-100 dark:bg-pink-900/40', text: 'text-pink-700 dark:text-pink-300', label: 'Girls' },
    coed: { bg: 'bg-purple-100 dark:bg-purple-900/40', text: 'text-purple-700 dark:text-purple-300', label: 'Co-ed' },
  };

  const propertyTypeLabel: Record<string, string> = {
    pg: 'PG', hostel: 'Hostel', flat: 'Flat', room: 'Room', apartment: 'Apartment'
  };
  const minRent = Number(property.min_rent) || 0;
  const maxRent = Number(property.max_rent) || 0;

  if (viewMode === 'list') {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl dark:shadow-gray-900/40 transition-all duration-300 overflow-hidden flex">
        <div className="relative w-72 h-52 flex-shrink-0">
          <img src={primaryImage} alt={property.property_name} loading="lazy" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800"; }} className="w-full h-full object-cover" />
          <button
            onClick={(e) => { e.preventDefault(); setIsWishlisted(!isWishlisted); }}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className="absolute top-3 right-3 p-2 bg-white dark:bg-gray-800/90 rounded-full shadow-md hover:bg-white dark:bg-gray-800 transition-colors"
          >
            <span className={isWishlisted ? 'text-red-500' : 'text-gray-400 dark:text-gray-500 dark:text-gray-400'}>
              <HeartIcon filled={isWishlisted} />
            </span>
          </button>
          {property.is_featured && (
            <span className="absolute top-3 left-3 px-2 py-1 bg-yellow-400 text-yellow-900 dark:text-yellow-200 text-xs font-semibold rounded-full">
              Featured
            </span>
          )}
          {/* Photo count indicator */}
          {property.images && property.images.length > 1 && (
            <span className="absolute bottom-3 left-3 px-2 py-1 bg-black/70 text-white text-xs font-medium rounded-full flex items-center gap-1">
              📷 {property.images.length} photos
            </span>
          )}
        </div>

        <div className="p-5 flex-1 flex flex-col">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${genderBadge[normalizedGender].bg} ${genderBadge[normalizedGender].text}`}>
                  {genderBadge[normalizedGender].label}
                </span>
                <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-xs font-medium rounded-full">
                  {propertyTypeLabel[property.property_type] || property.property_type || 'PG'}
                </span>
                <span className="text-green-500 flex items-center gap-1 text-xs font-medium">
                  <VerifiedIcon /> Verified
                </span>
              </div>
              <Link to={`/accommodation/${property.property_slug || property.slug || property.id}`}>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400 transition-colors">
                  {property.property_name}
                </h3>
              </Link>
              {/* Owner Name */}
              {(property.owner?.owner_name || property.owner_name) && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  by <span className="font-medium text-indigo-600 dark:text-indigo-400">{property.owner?.owner_name || property.owner_name}</span>
                  {property.owner?.is_verified && (
                    <span className="ml-1 text-green-500 inline-flex items-center">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </span>
                  )}
                </p>
              )}
              <p className="text-gray-500 dark:text-gray-400 text-sm flex items-center gap-1 mt-1">
                <MapPinIcon />
                {property.locality}, {property.city}
              </p>
            </div>
            {(property.rating && property.rating > 0) ? (
              <div className="flex items-center gap-1 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded">
                <span className="text-yellow-500"><StarIcon /></span>
                <span className="font-semibold text-green-700 dark:text-green-400">{property.rating.toFixed(1)}</span>
                <span className="text-gray-500 dark:text-gray-400 text-xs">({property.review_count || property.total_reviews || 0} reviews)</span>
              </div>
            ) : (
              <span className="text-xs text-gray-400 bg-gray-50 dark:bg-gray-900 px-2 py-1 rounded italic">No reviews yet</span>
            )}
          </div>



          <div className="mt-auto pt-4 flex items-center justify-between border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
            <div>
              <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                ₹{minRent.toLocaleString()}
                {maxRent !== minRent && maxRent > 0 && (
                  <span className="text-lg font-normal text-gray-400"> - ₹{maxRent.toLocaleString()}</span>
                )}
                <span className="text-sm font-normal text-gray-500 dark:text-gray-400">/month</span>
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {property.available_beds} beds available
              </p>
            </div>
            {isAuthenticated ? (
              <Link
                to={`/accommodation/${property.slug || property.id}`}
                className="px-5 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors"
              >
                View Details
              </Link>
            ) : (
              <button
                onClick={onAuthRequired}
                className="px-5 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors"
              >
                View Details
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Grid View
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl dark:shadow-gray-900/40 transition-all duration-300 overflow-hidden group">
      <div className="relative h-36">
        <img src={primaryImage} alt={property.property_name} loading="lazy" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800"; }} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        <button
          onClick={(e) => { e.preventDefault(); setIsWishlisted(!isWishlisted); }}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-3 right-3 p-2 bg-white dark:bg-gray-800/90 rounded-full shadow-md hover:bg-white dark:bg-gray-800 transition-colors"
        >
          <span className={isWishlisted ? 'text-red-500' : 'text-gray-400 dark:text-gray-500 dark:text-gray-400'}>
            <HeartIcon filled={isWishlisted} />
          </span>
        </button>
        {property.is_featured && (
          <span className="absolute top-3 left-3 px-2 py-1 bg-yellow-400 text-yellow-900 dark:text-yellow-200 text-xs font-semibold rounded-full">
            Featured
          </span>
        )}
        {/* Photo count indicator */}
        {property.images && property.images.length > 1 && (
          <span className="absolute top-3 left-3 mt-8 px-2 py-1 bg-black/70 text-white text-xs font-medium rounded-full flex items-center gap-1">
            📷 {property.images.length}
          </span>
        )}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${genderBadge[normalizedGender].bg} ${genderBadge[normalizedGender].text}`}>
              {genderBadge[normalizedGender].label}
            </span>
            {property.food_available && (
              <span className="px-2 py-0.5 bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 text-xs font-medium rounded-full">
                🍽️ Food
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="p-3">
        <div className="flex items-start justify-between mb-1">
          <Link to={`/accommodation/${property.property_slug || property.slug || property.id}`}>
            <h3 className="font-semibold text-gray-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400 transition-colors line-clamp-1">
              {property.property_name}
            </h3>
          </Link>
          <span className="text-green-500">
            <VerifiedIcon />
          </span>
        </div>

        {/* Owner Name */}
        {(property.owner?.owner_name || property.owner_name) && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
            by <span className="font-medium text-indigo-600 dark:text-indigo-400">{property.owner?.owner_name || property.owner_name}</span>
            {property.owner?.is_verified && (
              <span className="ml-1 text-green-500 inline-flex items-center">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </span>
            )}
          </p>
        )}

        <p className="text-gray-500 dark:text-gray-400 text-xs flex items-center gap-1 mb-1.5">
          <MapPinIcon />
          {property.locality}, {property.city}
        </p>

        {/* Rating Display */}
        <div className="flex items-center gap-2 mb-2">
          {(property.rating && property.rating > 0) ? (
            <div className="flex items-center gap-1 bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded">
              <span className="text-yellow-500"><StarIcon /></span>
              <span className="font-semibold text-green-700 dark:text-green-400 text-xs">{property.rating.toFixed(1)}</span>
              <span className="text-gray-500 dark:text-gray-400 text-xs">({property.review_count || property.total_reviews || 0})</span>
            </div>
          ) : (
            <span className="text-xs text-gray-400 italic">No reviews yet</span>
          )}
        </div>



        <div className="pt-2 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <p className="text-base font-bold text-indigo-600 dark:text-indigo-400">
              ₹{minRent.toLocaleString()}
              <span className="text-xs font-normal text-gray-500 dark:text-gray-400">/mo</span>
            </p>
            <span className="text-xs text-gray-500 dark:text-gray-400">{property.available_beds} beds left</span>
          </div>
          {isAuthenticated ? (
            <Link
              to={`/accommodation/${property.slug || property.id}`}
              className="w-full block text-center px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors text-sm"
            >
              View Details
            </Link>
          ) : (
            <button
              onClick={onAuthRequired}
              className="w-full block text-center px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors text-sm"
            >
              View Details
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// Filter Sidebar
const FilterSidebar: React.FC<{
  filters: SearchFilters;
  setFilters: React.Dispatch<React.SetStateAction<SearchFilters>>;
  isOpen: boolean;
  onClose: () => void;
}> = ({ filters, setFilters, isOpen, onClose }) => {
  const toggleAmenity = (amenity: string) => {
    setFilters(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 bg-black/50 z-40 xl:hidden" onClick={onClose} />
        )}
      </AnimatePresence>

      {/* Sidebar - Desktop: always visible, Mobile: slide in */}
      <aside
        className={`
          xl:block xl:w-64 xl:shrink-0 xl:sticky xl:top-24 xl:self-start
          fixed inset-y-0 left-0 w-72 bg-gradient-to-b from-white to-gray-50 
          border-r dark:border-gray-700 xl:border border-gray-200 dark:border-gray-700 z-50 xl:z-0 overflow-y-auto 
          shadow-2xl xl:shadow-lg dark:shadow-gray-900/30 xl:rounded-2xl xl:max-h-[calc(100vh-120px)] 
          transform transition-transform duration-300
          ${isOpen ? 'translate-x-0' : '-translate-x-full xl:translate-x-0'}
        `}
      >
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 xl:rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              <h2 className="text-lg font-bold">Filters</h2>
            </div>
            <button onClick={onClose} aria-label="Close filters" className="xl:hidden p-1.5 hover:bg-white/20 rounded-lg transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-4 space-y-5">
          {/* Property Type */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
            <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3 flex items-center gap-2 text-sm">
              <span className="w-6 h-6 bg-blue-100 dark:bg-blue-900/40 rounded-lg flex items-center justify-center">🏠</span>
              Property Type
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                { value: 'all', label: 'All', icon: '📋' },
                { value: 'pg', label: 'PG', icon: '🏢' },
                { value: 'hostel', label: 'Hostel', icon: '🏨' },
                { value: 'apartment', label: 'Apartment', icon: '🏙️' },
                { value: 'flat', label: 'Flat', icon: '🏠' },
                { value: 'room', label: 'Room', icon: '🚪' },
              ].map((type) => (
                <button
                  key={type.value}
                  onClick={() => setFilters(prev => ({ ...prev, propertyType: type.value }))}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                    filters.propertyType === type.value
                      ? 'bg-indigo-600 text-white shadow-md scale-[1.02]'
                      : 'bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 border dark:border-gray-700 border-gray-200 dark:border-gray-700'
                  }`}
                >
                  <span>{type.icon}</span>
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {/* Gender */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
            <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3 flex items-center gap-2 text-sm">
              <span className="w-6 h-6 bg-pink-100 dark:bg-pink-900/40 rounded-lg flex items-center justify-center">👥</span>
              Gender Preference
            </h3>
            <div className="flex gap-2 flex-wrap">
              {[
                { value: 'all', label: 'All', color: 'gray' },
                { value: 'male', label: '👦 Boys', color: 'blue' },
                { value: 'female', label: '👧 Girls', color: 'pink' },
                { value: 'coed', label: '👫 Co-ed', color: 'purple' },
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() => setFilters(prev => ({ ...prev, gender: option.value }))}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-all flex-1 min-w-[70px] ${
                    filters.gender === option.value
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 border dark:border-gray-700 border-gray-200 dark:border-gray-700'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Room Type */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
            <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3 flex items-center gap-2 text-sm">
              <span className="w-6 h-6 bg-green-100 dark:bg-green-900/40 rounded-lg flex items-center justify-center">🛏️</span>
              Room Type
            </h3>
            <div className="space-y-2">
              {[
                { value: 'all', label: 'All Types', desc: 'Show all' },
                { value: 'single', label: 'Single', desc: 'Private room' },
                { value: 'sharing_2', label: 'Double', desc: '2 sharing' },
                { value: 'sharing_3', label: 'Triple', desc: '3 sharing' },
                { value: 'sharing_4', label: '4+ Sharing', desc: 'Dormitory' },
              ].map((type) => (
                <label
                  key={type.value}
                  className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-all ${
                    filters.roomType === type.value
                      ? 'bg-indigo-50 dark:bg-indigo-900/30 border-2 border-indigo-500'
                      : 'bg-gray-50 dark:bg-gray-900 dark:hover:bg-gray-700 border-2 border-transparent hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="roomType"
                      value={type.value}
                      checked={filters.roomType === type.value}
                      onChange={(e) => setFilters(prev => ({ ...prev, roomType: e.target.value }))}
                      className="w-4 h-4 text-indigo-600 dark:text-indigo-400"
                    />
                    <span className="text-gray-800 dark:text-gray-100 text-sm font-medium">{type.label}</span>
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400">{type.desc}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Budget Range */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
            <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3 flex items-center gap-2 text-sm">
              <span className="w-6 h-6 bg-yellow-100 dark:bg-yellow-900/40 rounded-lg flex items-center justify-center">💰</span>
              Budget / Month
            </h3>
            <div className="flex gap-2 mb-3">
              <div className="flex-1">
                <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">Min ₹</label>
                <input
                  type="number"
                  placeholder="0"
                  value={filters.minRent || ''}
                  onChange={(e) => setFilters(prev => ({ ...prev, minRent: parseInt(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 text-sm border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                />
              </div>
              <div className="flex items-end pb-2 text-gray-400">—</div>
              <div className="flex-1">
                <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">Max ₹</label>
                <input
                  type="number"
                  placeholder="50000"
                  value={filters.maxRent || ''}
                  onChange={(e) => setFilters(prev => ({ ...prev, maxRent: parseInt(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 text-sm border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                />
              </div>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { min: 0, max: 5000, label: '< 5K' },
                { min: 5000, max: 10000, label: '₹5,000 - ₹10,000' },
                { min: 10000, max: 15000, label: '10-15K' },
                { min: 15000, max: 100000, label: '15K+' },
              ].map((range, idx) => (
                <button
                  key={idx}
                  onClick={() => setFilters(prev => ({ ...prev, minRent: range.min, maxRent: range.max }))}
                  className={`py-1.5 text-xs rounded-lg font-medium transition-all ${
                    filters.minRent === range.min && filters.maxRent === range.max
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>

          {/* Food & Verified */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
            <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3 flex items-center gap-2 text-sm">
              <span className="w-6 h-6 bg-orange-100 dark:bg-orange-900/40 rounded-lg flex items-center justify-center">🍽️</span>
              Food & Verification
            </h3>
            
            <div className="mb-3">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Meals Included</p>
              <div className="flex gap-2">
                {[
                  { value: null, label: 'Any', icon: '📋' },
                  { value: true, label: 'Yes', icon: '✅' },
                  { value: false, label: 'No', icon: '❌' },
                ].map((option) => (
                  <button
                    key={String(option.value)}
                    onClick={() => setFilters(prev => ({ ...prev, foodAvailable: option.value }))}
                    className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${
                      filters.foodAvailable === option.value
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    {option.icon} {option.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-3 p-2 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg cursor-pointer border-2 border-green-200 dark:border-green-800 hover:border-green-400 transition-all">
              <input
                type="checkbox"
                checked={filters.isVerified === true}
                onChange={(e) => setFilters(prev => ({ ...prev, isVerified: e.target.checked ? true : null }))}
                className="w-5 h-5 text-green-600 dark:text-green-400 rounded"
              />
              <div>
                <span className="text-gray-800 dark:text-gray-100 text-sm font-semibold flex items-center gap-1">
                  ✅ Verified Only
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">Trusted properties</span>
              </div>
            </label>
          </div>

          {/* Amenities */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
            <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3 flex items-center gap-2 text-sm">
              <span className="w-6 h-6 bg-purple-100 dark:bg-purple-900/40 rounded-lg flex items-center justify-center">⭐</span>
              Amenities
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                { value: 'wifi', label: 'WiFi', icon: '📶' },
                { value: 'ac', label: 'AC', icon: '❄️' },
                { value: 'attached_bathroom', label: 'Bathroom', icon: '🚿' },
                { value: 'power_backup', label: 'Power', icon: '⚡' },
                { value: 'geyser', label: 'Geyser', icon: '🔥' },
                { value: 'washing_machine', label: 'Laundry', icon: '👕' },
                { value: 'study_table', label: 'Study', icon: '📚' },
                { value: 'wardrobe', label: 'Wardrobe', icon: '🚪' },
                { value: 'cctv', label: 'CCTV', icon: '📹' },
                { value: 'security_guard', label: 'Security', icon: '👮' },
              ].map((amenity) => (
                <button
                  key={amenity.value}
                  onClick={() => toggleAmenity(amenity.value)}
                  className={`flex items-center gap-1.5 px-2 py-2 rounded-lg text-xs font-medium transition-all ${
                    filters.amenities.includes(amenity.value)
                      ? 'bg-indigo-600 text-white shadow-md'
            : 'bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 border dark:border-gray-700 border-gray-200 dark:border-gray-700'
                  }`}
                >
                  <span>{amenity.icon}</span>
                  {amenity.label}
                </button>
              ))}
            </div>
          </div>

          {/* Clear Filters */}
          <button
            onClick={() => setFilters({
              city: '',
              locality: '',
              propertyType: 'all',
              gender: 'all',
              minRent: 0,
              maxRent: 0,
              roomType: 'all',
              amenities: [],
              foodAvailable: null,
              isVerified: null,
              sortBy: 'relevance'
            })}
            className="w-full py-3 bg-gradient-to-r from-gray-800 to-gray-900 text-white font-semibold rounded-xl hover:from-gray-700 hover:to-gray-800 transition-all shadow-lg dark:shadow-gray-900/30 flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Clear All Filters
          </button>
        </div>
      </aside>
    </>
  );
};

// Main Page Component
const AccommodationSearchPage: React.FC = () => {
  useSEO(getSEOMetadata('/accommodation'));
  const navigate = useNavigate();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasFetched, setHasFetched] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('city') || '');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [totalResults, setTotalResults] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const [filters, setFilters] = useState<SearchFilters>({
    city: searchParams.get('city') || '',
    locality: searchParams.get('locality') || '',
    propertyType: searchParams.get('type') || 'all',
    gender: searchParams.get('gender') || 'all',
    minRent: parseInt(searchParams.get('minRent') || '0'),
    maxRent: parseInt(searchParams.get('maxRent') || '0'),
    roomType: searchParams.get('roomType') || 'all',
    amenities: searchParams.get('amenities')?.split(',').filter(Boolean) || [],
    foodAvailable: searchParams.get('food') === 'true' ? true : searchParams.get('food') === 'false' ? false : null,
    isVerified: searchParams.get('verified') === 'true' ? true : null,
    sortBy: searchParams.get('sort') || 'relevance'
  });

  // Fetch properties
  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.city) params.set('city', filters.city);
      if (filters.locality) params.set('locality', filters.locality);
      if (filters.propertyType !== 'all') params.set('property_type', filters.propertyType);
      if (filters.gender !== 'all') params.set('gender', filters.gender);
      if (filters.minRent) params.set('min_rent', filters.minRent.toString());
      if (filters.maxRent) params.set('max_rent', filters.maxRent.toString());
      if (filters.roomType !== 'all') params.set('occupancy', filters.roomType);
      if (filters.amenities.length) params.set('amenities', filters.amenities.join(','));
      if (filters.foodAvailable !== null) params.set('food_available', filters.foodAvailable.toString());
      if (filters.isVerified) params.set('verified_only', 'true');
      params.set('sort_by', filters.sortBy);
      params.set('page', currentPage.toString());
      params.set('limit', '12');

      const response = await fetch(`${API_BASE_URL}/api/v1/accommodation/search?${params}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const text = await response.text();
      let data: any;
      try { data = JSON.parse(text); } catch { data = { success: false }; }
      
      if (data.success) {
        setFetchError(false);
        setProperties(data.data.properties || []);
        setTotalResults(data.data.pagination?.total || 0);
      } else {
        setFetchError(true);
        setProperties([]);
      }
    } catch (error) {
      console.error('Error fetching properties:', error);
      // Return empty array on error - no demo data
      setFetchError(true);
      setProperties([]);
    } finally {
      setLoading(false);
      setHasFetched(true);
    }
  }, [filters, currentPage]);

  // Fetch suggestions
  const fetchSuggestions = async (query: string) => {
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/accommodation/search/suggestions?query=${query}`);
      const text = await response.text();
      let data: any;
      try { data = JSON.parse(text); } catch { data = { success: false }; }
      if (data.success) {
        setSuggestions(data.data?.suggestions?.map((s: any) => s.text) || []);
      }
    } catch {
      setSuggestions([]);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSuggestions(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearch = () => {
    setFilters(prev => ({ ...prev, city: searchQuery }));
    setShowSuggestions(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 overflow-x-clip">
      <Helmet><meta name="robots" content="noindex, follow" /></Helmet>
      {/* Hero Search Section */}
      <section className="bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-800 text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-3">Find Your Perfect PG & Hostel</h1>
            <p className="text-indigo-200 text-lg">Discover student accommodations near your college or workplace</p>
          </div>

          {/* Search Bar */}
          <div className="max-w-3xl mx-auto relative">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex-1 min-w-0 relative">
                <input
                  type="text"
                  placeholder="Search by city, locality, or near college..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="w-full px-5 py-4 pl-12 text-gray-900 dark:text-white bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:shadow-gray-900/30 focus:ring-4 focus:ring-indigo-300 focus:outline-none"
                />
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 dark:text-gray-400">
                  <SearchIcon />
                </span>
                
                {/* Suggestions Dropdown */}
                <AnimatePresence>
                  {showSuggestions && suggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:shadow-gray-900/30 overflow-hidden z-50">
                      {suggestions.map((suggestion, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            setSearchQuery(suggestion);
                            setShowSuggestions(false);
                            setFilters(prev => ({ ...prev, city: suggestion }));
                          }}
                          className="w-full px-5 py-3 text-left text-gray-700 dark:text-gray-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 flex items-center gap-3"
                        >
                          <MapPinIcon />
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </AnimatePresence>
              </div>
              <button
                onClick={handleSearch}
                className="w-full sm:w-auto shrink-0 px-6 sm:px-8 py-3.5 sm:py-4 bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold rounded-xl shadow-lg dark:shadow-gray-900/30 transition-colors"
              >
                Search
              </button>
            </div>
          </div>

          {/* Popular Cities */}
          <div
            className="mt-6 flex flex-wrap justify-center gap-3"
          >
            <span className="text-indigo-200">Popular:</span>
            {popularCities.slice(0, 5).map((city) => (
              <button
                key={city.name}
                onClick={() => {
                  setSearchQuery(city.name);
                  setFilters(prev => ({ ...prev, city: city.name }));
                }}
                className="px-4 py-1.5 bg-white/20 hover:bg-white/30 text-white rounded-full text-sm transition-colors"
              >
                {city.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Find Roommate - Roommate Matching Banner */}
      <section className="max-w-7xl mx-auto px-4 -mt-6 relative z-10">
        <div>
          <Link
            to="/rentmate/discover"
            className="block bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 rounded-2xl shadow-xl dark:shadow-gray-900/40 overflow-hidden hover:shadow-2xl transition-shadow"
          >
            <div className="flex items-center justify-between gap-3 p-4 sm:p-5 md:p-6">
              <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                <div className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <span className="text-2xl sm:text-3xl">🤝</span>
                </div>
                <div className="text-white min-w-0">
                  <h3 className="text-lg sm:text-xl font-bold flex flex-wrap items-center gap-2">
                    Find Roommate 
                    <span className="text-xs bg-white/30 text-white px-2 py-0.5 rounded-full font-normal">NEW</span>
                  </h3>
                  <p className="text-white/90 text-sm md:text-base">
                    Find your perfect roommate with smart compatibility matching!
                  </p>
                </div>
              </div>
              <div className="hidden sm:flex items-center gap-2 bg-white dark:bg-gray-800 text-purple-600 dark:text-purple-400 px-5 py-2.5 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                Find Roommates
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </div>
              <svg className="w-6 h-6 text-white sm:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </Link>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-4 xl:gap-6">
          {/* Filter Sidebar */}
          <FilterSidebar
            filters={filters}
            setFilters={setFilters}
            isOpen={showFilters}
            onClose={() => setShowFilters(false)}
          />

          {/* Results Section */}
          <div className="flex-1 min-w-0">
            {/* Results Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div className="min-w-0">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {filters.city ? `PG in ${filters.city}` : 'All Properties'}
                </h2>
                <p data-dynamic-region="true" className="text-gray-500 dark:text-gray-400">{hasFetched ? `${totalResults} properties found` : <span className="inline-block w-24 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" aria-hidden="true" />}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:gap-4 max-w-full">
                {/* Mobile Filter Button */}
                <button
                  onClick={() => setShowFilters(true)}
                  className="xl:hidden flex items-center gap-2 px-3 sm:px-4 py-2 bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 text-sm sm:text-base"
                >
                  <FilterIcon />
                  Filters
                </button>

                {/* Sort */}
                <select
                  value={filters.sortBy}
                  onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value }))}
                  aria-label="Sort properties"
                  className="max-w-full px-3 sm:px-4 py-2 bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm sm:text-base"
                >
                  <option value="relevance">Relevance</option>
                  <option value="price_low">Price: Low to High</option>
                  <option value="price_high">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                  <option value="newest">Newest First</option>
                </select>

                {/* View Toggle */}
                <div className="hidden sm:flex bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setViewMode('grid')}
                    aria-label="Grid view"
                    className={`p-2 ${viewMode === 'grid' ? 'bg-indigo-600 text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700'}`}
                  >
                    <GridIcon />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    aria-label="List view"
   className={`p-2 ${viewMode === 'list' ? 'bg-indigo-600 text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700'}`}
                  >
                    <ListIcon />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Filters */}
            {(filters.city || filters.amenities.length > 0 || filters.gender !== 'all' || filters.propertyType !== 'all') && (
              <div className="flex flex-wrap gap-2 mb-4">
                {filters.city && (
                  <span className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 rounded-full text-sm flex items-center gap-1">
                    {filters.city}
                    <button onClick={() => setFilters(prev => ({ ...prev, city: '' }))} className="ml-1 hover:text-indigo-900 dark:hover:text-indigo-300 dark:text-indigo-200">×</button>
                  </span>
                )}
                {filters.gender !== 'all' && (
                  <span className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 rounded-full text-sm flex items-center gap-1">
                    {filters.gender === 'male' ? 'Boys' : filters.gender === 'female' ? 'Girls' : 'Co-ed'}
                    <button onClick={() => setFilters(prev => ({ ...prev, gender: 'all' }))} className="ml-1 hover:text-indigo-900 dark:hover:text-indigo-300 dark:text-indigo-200">×</button>
                  </span>
                )}
                {filters.amenities.map(amenity => (
                  <span key={amenity} className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 rounded-full text-sm flex items-center gap-1">
                    {amenity}
                    <button onClick={() => setFilters(prev => ({ ...prev, amenities: prev.amenities.filter(a => a !== amenity) }))} className="ml-1 hover:text-indigo-900 dark:hover:text-indigo-300 dark:text-indigo-200">×</button>
                  </span>
                ))}
              </div>
            )}

            {/* Results / Empty Container (Live Data Dynamic Region) */}
            <div data-dynamic-region="true">
            {!hasFetched || loading ? (
              <div className="min-h-[500px] grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" aria-hidden="true">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden animate-pulse">
                    <div className="h-44 bg-gray-200 dark:bg-gray-700" />
                    <div className="p-4">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2" />
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-4" />
                      <div className="flex gap-2">
                        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-16" />
                        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-16" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : properties.length > 0 ? (
              <>
                <div className={viewMode === 'grid' 
                  ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3'
                  : 'space-y-4'
                }>
                  {properties.map((property) => (
                    <PropertyCard key={property.id} property={property} viewMode={viewMode} onAuthRequired={() => setShowAuthModal(true)} />
                  ))}
                </div>

                {/* Pagination */}
                <div className="mt-8 flex justify-center gap-2">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700"
                  >
                    Previous
                  </button>
                  <span className="px-4 py-2 bg-indigo-600 text-white rounded-lg">
                    Page {currentPage}
                  </span>
                  <button
                    onClick={() => setCurrentPage(prev => prev + 1)}
                    disabled={properties.length < 12}
                    className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    Next
                  </button>
                </div>
              </>
            ) : (
              // Check if any filters are applied
              (() => {
                const hasFilters = filters.city || filters.locality || 
                  filters.propertyType !== 'all' || filters.gender !== 'all' ||
                  filters.minRent > 0 || filters.maxRent > 0 ||
                  filters.roomType !== 'all' || filters.amenities.length > 0 ||
                  filters.foodAvailable !== null || filters.isVerified ||
                  searchQuery;
                
                const clearAllFilters = () => {
                  setFilters({
                    city: '',
                    locality: '',
                    propertyType: 'all',
                    gender: 'all',
                    minRent: 0,
                    maxRent: 0,
                    roomType: 'all',
                    amenities: [],
                    foodAvailable: null,
                    isVerified: null,
                    sortBy: 'relevance'
                  });
                  setSearchQuery('');
                };

                return hasFilters ? (
                  <EmptyState
                    type="no-results"
                    title="No Properties Found"
                    description="We couldn't find PGs matching your criteria. Try adjusting your filters or search in a different city."
                    onClearFilters={clearAllFilters}
                    onRefresh={fetchProperties}
                  />
                ) : (
                  <EmptyState
                    type="no-data"
                    title={fetchError ? 'Could Not Refresh PG Directory' : 'No Approved PG or Hostel Listings Right Now'}
                    description={
                      fetchError
                        ? 'The accommodation directory did not respond right now. Retry below, browse roommate discovery, or use the student deposit checklist below.'
                        : 'There are currently no active PG or hostel listings visible in search. Owners can list a property below, and students can review our deposit safety checklist or look for roommates.'
                    }
                    featureName="FindPG - Accommodation Finder"
                    onRefresh={fetchProperties}
                    actions={
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            if (isAuthenticated) {
                              navigate('/pg-owner/onboarding');
                            } else {
                              navigate('/register?redirectTo=' + encodeURIComponent('/pg-owner/onboarding') + '&role=pg_owner');
                            }
                          }}
                          className="px-5 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-100 font-medium rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                        >
                          List Your PG Free
                        </button>
                        <Link
                          to="/rentmate/discover"
                          className="px-5 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                        >
                          Find Roommates
                        </Link>
                      </>
                    }
                  />
                );
              })()
            )}
            </div>
          </div>
        </div>

        {/* Popular Cities Section */}
        {!filters.city && (
          <section className="mt-12">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Popular Cities for PG</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-3">
              {popularCities.map((city) => (
                <button key={city.name} onClick={() => {
                    setSearchQuery(city.name);
                    setFilters(prev => ({ ...prev, city: city.name }));
                  }}
                  className="relative h-40 rounded-xl overflow-hidden group"
                >
                  <img src={city.image} alt={city.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                  <div className="absolute bottom-3 left-3 text-white">
                    <h3 className="font-semibold">{city.name}</h3>
                    <p className="text-sm text-gray-300">{city.hub}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      
      {/* Student Accommodation Advisory Guide */}
      <section className="max-w-7xl mx-auto px-4 mt-12 mb-12">
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 md:p-10 border border-gray-100 dark:border-gray-700 shadow-sm">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Student PG &amp; Hostel Checklist: What to Verify Before Paying a Deposit
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
            Finding student housing away from home requires careful verification. Never pay a booking deposit without inspecting the premises in person or having a trusted colleague verify the living conditions.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-5 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-100 dark:border-gray-800">
              <h3 className="font-bold text-gray-900 dark:text-white mb-2">1. Essential Amenities &amp; Safety</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                Check reliable drinking water supply (RO/purifier), electricity backup / inverters, functioning geysers, CCTV coverage at entryways, and round-the-clock security guard availability before committing.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-100 dark:border-gray-800">
              <h3 className="font-bold text-gray-900 dark:text-white mb-2">2. Clear Financial Terms</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                Demand a written rental receipt and agreement. Clarify monthly rent inclusions (Wi-Fi, meals, housekeeping), security deposit refund conditions, electricity sub-meter charges, and notice period (typically 30 days).
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-100 dark:border-gray-800">
              <h3 className="font-bold text-gray-900 dark:text-white mb-2">3. Transit &amp; Campus Proximity</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                Measure actual commute time to your college during peak morning hours. Proximity to metro stations, bus stops, local markets, and medical clinics reduces daily stress and transit expenses.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-100 dark:border-gray-800">
              <h3 className="font-bold text-gray-900 dark:text-white mb-2">4. How Listings Are Reviewed</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                PG owners submit room types, monthly rent, amenities, and property photographs through the owner onboarding workflow. Platform administrators review submissions before verified status badges are enabled, and students sign in to send property inquiries.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== PG Owner CTA Banner ===== */}
      <section className="max-w-7xl mx-auto px-4 mt-12 mb-6">
        <div className="relative overflow-hidden rounded-3xl shadow-2xl">
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-700 via-purple-700 to-pink-600" />

          {/* Decorative blobs */}
          <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/10 rounded-full blur-2xl" />
          <div className="absolute -bottom-20 -left-10 w-72 h-72 bg-pink-400/20 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />

          {/* Floating emoji decorations */}
          <span className="absolute top-6 right-32 text-4xl opacity-20 select-none hidden md:block">🏘️</span>
          <span className="absolute bottom-6 right-16 text-3xl opacity-20 select-none hidden md:block">📋</span>
          <span className="absolute top-10 left-1/3 text-2xl opacity-15 select-none hidden xl:block">✨</span>

          {/* Content */}
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8 p-8 md:p-12">
            {/* Left – Text */}
            <div className="flex-1 text-center lg:text-left">
              {/* Badge */}
              <span className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full mb-4">
                🏠 For PG &amp; Hostel Owners
              </span>

              <h2 className="text-3xl md:text-4xl font-extrabold text-white leading-tight mb-3">
                List Your PG for{' '}
                <span className="text-yellow-300">Free</span> &amp; Get{' '}
                <span className="text-yellow-300">Direct Inquiries</span>
              </h2>

              <p className="text-white/80 text-base md:text-lg mb-6 max-w-lg mx-auto lg:mx-0">
                Connect directly with PG and hostel owners — zero commission, full control.
              </p>

              {/* Feature pills */}
              <div className="flex flex-wrap justify-center lg:justify-start gap-2 mb-8">
                {[
                  { icon: '✅', text: 'Zero Commission' },
                  { icon: '🎓', text: 'Student-Ready Tenants' },
                  { icon: '📸', text: 'Free Photo Listing' },
                  { icon: '🔒', text: 'Direct Platform' },
                  { icon: '📊', text: 'Dashboard Analytics' },
                ].map((pill) => (
                  <span
                    key={pill.text}
                    className="flex items-center gap-1.5 bg-white/15 backdrop-blur-sm text-white text-sm px-3 py-1.5 rounded-full font-medium"
                  >
                    {pill.icon} {pill.text}
                  </span>
                ))}
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                <div>
                  <button
                    onClick={() => {
                      if (isAuthenticated) {
                        navigate('/pg-owner/onboarding');
                      } else {
                        navigate('/register?redirectTo=' + encodeURIComponent('/pg-owner/onboarding') + '&role=pg_owner');
                      }
                    }}
                    className="inline-flex items-center justify-center gap-2 bg-yellow-400 hover:bg-yellow-300 text-gray-900 font-bold px-8 py-4 rounded-2xl text-lg shadow-lg shadow-yellow-400/30 transition-colors"
                  >
                    🚀 List Your PG Now — It's Free
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </button>
                </div>
                <div>
                  <button
                    onClick={() => {
                      if (isAuthenticated) {
                        navigate('/pg-owner');
                      } else {
                        navigate('/register?redirectTo=' + encodeURIComponent('/pg-owner') + '&role=pg_owner');
                      }
                    }}
                    className="inline-flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white font-semibold px-6 py-4 rounded-2xl text-base border border-white/30 transition-colors"
                  >
                    Learn More
                  </button>
                </div>
              </div>
            </div>

            {/* Right – Stats card */}
            <div className="flex-shrink-0 w-full lg:w-auto">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 grid grid-cols-2 gap-4 sm:min-w-[260px]">
                {[
                  { number: '₹0', label: 'Listing Fee', icon: '💸' },
                  { number: '48h', label: 'Avg. Inquiry Time', icon: '⚡' },
                ].map((stat) => (
                  <div key={stat.label} className="text-center">
                    <div className="text-2xl mb-1">{stat.icon}</div>
                    <div className="text-2xl font-extrabold text-white">{stat.number}</div>
                    <div className="text-white/70 text-xs mt-0.5">{stat.label}</div>
                  </div>
                ))}
              </div>
              <p className="text-center text-white/50 text-xs mt-3">
                Connecting student tenants and accommodation owners directly 🇮🇳
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Auth Required Modal */}
      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setShowAuthModal(false)}
          >
            <div onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border dark:border-gray-700 border-gray-200 dark:border-gray-700"
            >
              {/* Header with gradient */}
              <div className="relative bg-gradient-to-br from-indigo-600 to-purple-700 p-8 text-center">
                <button
                  onClick={() => setShowAuthModal(false)}
                  className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <div className="w-16 h-16 bg-white dark:bg-gray-800/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-3xl">🏠</span>
                </div>
                <h2 className="text-xl font-bold text-white mb-1">Unlock Full Details</h2>
                <p className="text-indigo-200 text-sm">Sign in to view property details, contact owners & book your PG</p>
              </div>

              {/* Body */}
              <div className="p-6">
                <div className="space-y-3 mb-6">
                  {[
                    { icon: '📋', text: 'Full property details & room photos' },
                    { icon: '📞', text: 'Owner contact information' },
                    { icon: '💬', text: 'Send inquiries & book visits' },
                    { icon: '❤️', text: 'Save properties to wishlist' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-lg">{item.icon}</span>
                      <span className="text-sm text-gray-700 dark:text-gray-300">{item.text}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <button
                    onClick={() => {
                      setShowAuthModal(false);
                      navigate(`/login?redirectTo=${encodeURIComponent(window.location.pathname + window.location.search)}`);
                    }}
                    className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
                  >
                    Login to View Details
                  </button>
                  <button
                    onClick={() => {
                      setShowAuthModal(false);
                      navigate(`/register?redirectTo=${encodeURIComponent(window.location.pathname + window.location.search)}`);
                    }}
                    className="w-full py-3 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white font-semibold rounded-xl hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-700 transition-colors"
                  >
                    Create Free Account
                  </button>
                </div>

                <p className="text-center text-xs text-gray-500 dark:text-gray-400 mt-4">
                  Free to join • Connect directly with PG and hostel owners
                </p>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AccommodationSearchPage;
