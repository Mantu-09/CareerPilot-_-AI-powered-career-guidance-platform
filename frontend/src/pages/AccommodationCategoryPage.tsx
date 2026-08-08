import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MapPin,
  Star,
  Home,
  Wifi,
  Shield,
  Coffee,
  CheckCircle,
  RefreshCw,
  ArrowRight
} from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../config/apiBaseUrl';
import SEOHead from '../seo/components/SEOHead';

const ACCOMMODATION_API_URL = process.env.REACT_APP_ACCOMMODATION_API_URL || `${API_BASE_URL}/api/v1/accommodations`;

interface Accommodation {
  id: string;
  name: string;
  propertyType: string;
  genderAllowed: string;
  address: {
    locality: string;
    city: string;
    state: string;
  };
  pricing: {
    minPrice: number;
    maxPrice: number;
    deposit: number;
  };
  images: string[];
  amenities: string[];
  rating: {
    average: number;
    count: number;
  };
  status: string;
}

const resolveImageUrl = (url: string | undefined): string => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/uploads/')) return `${API_BASE_URL}${url}`;
  return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};

const AccommodationCategoryPage: React.FC = () => {
  const { city, locality } = useParams<{ city: string; locality: string }>();
  const navigate = useNavigate();
  
  const [accommodations, setAccommodations] = useState<Accommodation[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Format params for display
  const displayCity = city ? city.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : '';
  const displayLocality = locality ? locality.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : '';
  
  useEffect(() => {
    const fetchAccommodations = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`${ACCOMMODATION_API_URL}/search`, {
          params: {
            city: displayCity,
            locality: displayLocality,
            limit: 20
          }
        });
        
        if (response.data.success && response.data.data && response.data.data.accommodations) {
          setAccommodations(response.data.data.accommodations);
        }
      } catch (error) {
        console.error('Error fetching category accommodations:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchAccommodations();
  }, [displayCity, displayLocality]);

  const pageTitle = `Best PGs & Hostels for Students in ${displayLocality}, ${displayCity}`;
  const pageDescription = `Find verified, safe, and affordable student PGs, hostels, and rooms in ${displayLocality}, ${displayCity}. Compare rent, amenities, and read reviews before booking.`;

  return (
    <>
      <SEOHead 
        title={pageTitle}
        description={pageDescription}
        keywords={[`pg in ${locality}`, `hostels in ${locality} ${city}`, `student accommodation ${city}`, `best pg near me`]}
        ogType="website"
        canonicalUrl={`https://careerpilot.software/pg/${city}/${locality}`}
      />
      
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-12">
            <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 dark:text-white mb-4">
              {pageTitle}
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              {pageDescription}
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <RefreshCw className="h-10 w-10 animate-spin text-blue-600 dark:text-blue-400" />
            </div>
          ) : accommodations.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border dark:border-gray-700">
              <Home className="h-20 w-20 text-gray-300 dark:text-gray-600 dark:text-gray-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-700 dark:text-gray-200 mb-2">No Properties Found</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">We couldn't find any PGs or Hostels in {displayLocality}, {displayCity} at the moment.</p>
              <button
                onClick={() => navigate('/find-pg')}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
              >
                Browse All PGs
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {accommodations.map((acc, index) => (
                <motion.div
                  key={acc.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:shadow-xl dark:border-gray-700 border dark:border-gray-700 transition-all cursor-pointer overflow-hidden flex flex-col h-full"
                  onClick={() => navigate(`/find-pg/property/${acc.id}`)}
                >
                  <div className="relative h-48 bg-gray-200 dark:bg-gray-700">
                    {acc.images && acc.images[0] ? (
                      <img src={resolveImageUrl(acc.images[0])} alt={acc.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <Home size={40} />
                      </div>
                    )}
                    <div className="absolute top-4 left-4 flex gap-2">
                      <span className="px-2.5 py-1 bg-white dark:bg-gray-800/90 dark:bg-gray-900/90 backdrop-blur-sm text-xs font-bold text-gray-900 dark:text-white rounded-md uppercase tracking-wide">
                        {acc.propertyType}
                      </span>
                      <span className={`px-2.5 py-1 backdrop-blur-sm text-xs font-bold text-white rounded-md uppercase tracking-wide ${
                        acc.genderAllowed === 'boys' ? 'bg-blue-500/90' : 
                        acc.genderAllowed === 'girls' ? 'bg-pink-500/90' : 
                        'bg-purple-500/90'
                      }`}>
                        {acc.genderAllowed}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-6 flex-grow flex flex-col">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white line-clamp-1">{acc.name}</h3>
                      {acc.rating?.average > 0 && (
                        <div className="flex items-center gap-1 bg-green-50 dark:bg-green-900/30 px-2 py-1 rounded text-green-700 dark:text-green-400 text-xs font-bold">
                          <Star size={12} className="fill-current" />
                          {acc.rating.average.toFixed(1)}
                        </div>
                      )}
                    </div>
                    
                    <p className="text-sm text-gray-500 dark:text-gray-400 flex items-start gap-1 mb-4 h-10">
                      <MapPin size={16} className="mt-0.5 flex-shrink-0" />
                      <span className="line-clamp-2">{acc.address.locality}, {acc.address.city}</span>
                    </p>
                    
                    <div className="flex flex-wrap gap-2 mb-4">
                      {acc.amenities?.slice(0, 3).map((amenity, i) => (
                        <span key={i} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs rounded flex items-center gap-1">
                          {amenity.toLowerCase().includes('wifi') ? <Wifi size={12} /> : 
                           amenity.toLowerCase().includes('security') ? <Shield size={12} /> :
                           amenity.toLowerCase().includes('food') ? <Coffee size={12} /> :
                           <CheckCircle size={12} />}
                          {amenity}
                        </span>
                      ))}
                      {acc.amenities?.length > 3 && (
                        <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs rounded">
                          +{acc.amenities.length - 3} more
                        </span>
                      )}
                    </div>
                    
                    <div className="mt-auto pt-4 border-t dark:border-gray-700 flex justify-between items-center">
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Starts from</p>
                        <p className="text-lg font-bold text-blue-600 dark:text-blue-400">
                          ₹{acc.pricing.minPrice.toLocaleString()}<span className="text-sm text-gray-500 dark:text-gray-400 font-normal">/mo</span>
                        </p>
                      </div>
                      <ArrowRight size={20} className="text-gray-300 group-hover:text-blue-600 dark:hover:text-blue-300 dark:text-blue-400 transition-colors" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default AccommodationCategoryPage;
