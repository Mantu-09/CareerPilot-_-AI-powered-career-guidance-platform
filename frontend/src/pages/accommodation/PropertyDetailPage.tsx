import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
// Google Maps embedded via iframe - no JS API needed
import { useAuthGuard } from '../../components/ProtectedRoute';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../config/apiBaseUrl';
import { getPGPageMetadata, getSEOMetadata, useSEO } from '../../seo';

// Google Maps API Key - Replace with your actual key


// Accommodation service URL for serving static uploaded images
const ACCOMMODATION_BACKEND_URL =
  window.location.hostname === 'localhost'
    ? 'http://localhost:3009'
    : 'https://careerpilot-ai-powered-career-guidance.onrender.com';

// Helper to resolve image URLs - converts relative paths to full backend URLs
const resolveImageUrl = (url: string | undefined): string => {
  if (!url) return '';
  // If already a full URL (Cloudinary, etc.), return as is
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  // If relative path, prepend accommodation service URL (where uploads are stored)
  return `${ACCOMMODATION_BACKEND_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};

// Types
interface PropertyDetails {
  id: string;
  property_name: string;
  slug: string;
  property_type: string;
  gender_preference: string;
  description: string;
  highlights: string[];
  address_line1: string;
  address_line2?: string;
  landmark?: string;
  locality: string;
  city: string;
  state: string;
  pincode: string;
  latitude?: number;
  longitude?: number;
  nearby_colleges?: { name: string; distance_km: number; distance?: number; unit?: string }[];
  nearby_metro?: string;
  metro_distance_km?: number;
  nearby_railway?: string;
  railway_distance_km?: number;
  min_rent: number;
  max_rent: number;
  security_deposit: number;
  security_deposit_months: number;
  maintenance_charges: number;
  electricity_charges: string;
  water_charges?: string;
  total_rooms: number;
  available_rooms: number;
  total_beds: number;
  available_beds: number;
  total_floors: number;
  room_types?: {
    single?: { total: number; available: number; rent: number };
    doubleShare?: { total: number; available: number; rent: number };
    tripleShare?: { total: number; available: number; rent: number };
    fourShare?: { total: number; available: number; rent: number };
    dormitory?: { total: number; available: number; rent: number; bedsPerRoom?: number };
  };
  gate_closing_time?: string;
  visitor_allowed: boolean;
  visitor_timing?: string;
  opposite_gender_allowed?: boolean;
  food_available: boolean;
  food_type?: string;
  meals_provided?: { breakfast: boolean; lunch: boolean; dinner: boolean };
  food_charges?: number;
  status: string;
  is_featured: boolean;
  is_verified: boolean;
  rating: number;
  total_reviews: number;
  views_count: number;
  inquiries_count: number;
  images: { id: string; image_url: string; image_type: string; is_primary: boolean }[];
  rooms: {
    id: string;
    room_name: string;
    room_type: string;
    total_beds: number;
    available_beds: number;
    rent_per_bed: number;
    is_attached_bathroom: boolean;
    is_ac: boolean;
    is_furnished: boolean;
    floor_number: number;
  }[];
  amenities: { name: string; display_name: string; icon: string; category: string }[];
  owner: {
    id: string;
    owner_name: string;
    owner_type: string;
    rating: number;
    total_reviews: number;
    response_rate?: number;
    is_verified: boolean;
    bio?: string;
    phone?: string;
  };
}

// Review interface
interface Review {
  id: string;
  student_id: string;
  user_name: string;
  user_avatar?: string;
  rating: number;
  overall_rating: number;
  review_text?: string;
  comment: string;
  created_at: string;
  helpful_count: number;
  categories: {
    cleanliness: number;
    location: number;
    value: number;
    amenities: number;
    food?: number;
  };
  cleanliness_rating?: number;
  location_rating?: number;
  value_rating?: number;
  amenities_rating?: number;
  food_rating?: number;
}

// Icons
const MapPinIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const HeartIcon = ({ filled }: { filled?: boolean }) => (
  <svg className="w-6 h-6" fill={filled ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
  </svg>
);

const ShareIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
  </svg>
);

const StarIcon = () => (
  <svg className="w-5 h-5 fill-current" viewBox="0 0 20 20">
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

const VerifiedIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
  </svg>
);

const PhoneIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
  </svg>
);

const WhatsAppIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

const ChevronLeftIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
  </svg>
);

// Amenity Icon Map
const amenityIcons: { [key: string]: string } = {
  // Basic
  wifi:                '📶',
  power_backup:        '🔌',
  water_supply:        '💧',
  geyser:              '🚿',
  washing_machine:     '🧺',
  fridge:              '🧊',
  tv:                  '📺',
  microwave:           '📦',
  iron:                '🧲',
  housekeeping:        '🧹',
  laundry_service:     '👕',
  lift:                '🛗',
  // Comfort & Furnishing
  ac:                  '❄️',
  cooler:              '💨',
  fan:                 '🌀',
  attached_bathroom:   '🚽',
  attached_balcony:    '🌅',
  furnished:           '🛋️',
  wardrobe:            '🗄️',
  study_table:         '📐',
  bed:                 '🛏️',
  // Food
  breakfast:           '☕',
  lunch:               '🍱',
  dinner:              '🍽️',
  kitchen_access:      '👨‍🍳',
  mess_facility:       '🥘',
  ro_water:            '🫗',
  // Security
  cctv:                '📹',
  security_guard:      '👮',
  biometric_entry:     '👆',
  fire_safety:         '🧯',
  first_aid:           '🩺',
  // Study
  study_room:          '📖',
  reading_area:        '📚',
  library:             '📕',
  quiet_hours:         '🔇',
  // Recreation
  gym:                 '🏋️',
  indoor_games:        '🎮',
  common_room:         '🛋️',
  rooftop_access:      '🌇',
  garden:              '🌿',
  two_wheeler_parking: '🏍️',
  four_wheeler_parking:'🚗',
  covered_parking:     '🏠',
  wheelchair_access:   '♿',
  pet_friendly:        '🐾',
};

// Image Gallery Component
const ImageGallery: React.FC<{ images: PropertyDetails['images'] }> = ({ images }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showLightbox, setShowLightbox] = useState(false);

  const nextImage = () => setCurrentIndex((prev) => (prev + 1) % images.length);
  const prevImage = () => setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);

  if (!images || images.length === 0) {
    return (
      <div className="aspect-video bg-gray-200 rounded-xl flex items-center justify-center">
        <span className="text-gray-400 dark:text-gray-500 text-4xl">🏠</span>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-4 gap-3 h-[400px]">
        <div className="col-span-2 row-span-2 relative rounded-xl overflow-hidden cursor-pointer" onClick={() => setShowLightbox(true)}>
          <img src={resolveImageUrl(images[0]?.image_url)} alt="Main" className="w-full h-full object-cover" />
        </div>
        {images.slice(1, 5).map((img, idx) => (
          <div key={img.id} className="relative rounded-xl overflow-hidden cursor-pointer" onClick={() => { setCurrentIndex(idx + 1); setShowLightbox(true); }}>
            <img src={resolveImageUrl(img.image_url)} alt={`Property view ${idx + 2}`} className="w-full h-full object-cover" />
            {idx === 3 && images.length > 5 && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-semibold">
                +{images.length - 5} more
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {showLightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center"
            onClick={() => setShowLightbox(false)}
          >
            <button aria-label="Close gallery" className="absolute top-4 right-4 text-white p-2 hover:bg-white/20 rounded-full" onClick={() => setShowLightbox(false)}>
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            
            <button aria-label="Previous image" className="absolute left-4 text-white p-2 hover:bg-white/20 rounded-full" onClick={(e) => { e.stopPropagation(); prevImage(); }}>
              <ChevronLeftIcon />
            </button>
            
            <motion.img
              key={currentIndex}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              src={resolveImageUrl(images[currentIndex]?.image_url)}
              alt=""
              className="max-h-[80vh] max-w-[80vw] object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            
            <button aria-label="Next image" className="absolute right-4 text-white p-2 hover:bg-white/20 rounded-full" onClick={(e) => { e.stopPropagation(); nextImage(); }}>
              <ChevronRightIcon />
            </button>

            <div className="absolute bottom-4 text-white">
              {currentIndex + 1} / {images.length}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

// Inquiry Form Modal
const InquiryModal: React.FC<{ property: PropertyDetails; onClose: () => void }> = ({ property, onClose }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : '',
    phone: user?.phone || '',
    email: user?.email || '',
    message: '',
    preferredMoveIn: '',
    roomType: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    try {
      const payload: any = {
        property_id: property.id,
        guest_name: formData.name,
        guest_email: formData.email || undefined,
        guest_phone: formData.phone,
        message: formData.message || `Interested in ${formData.roomType || 'a room'} at ${property.property_name}. Preferred move-in: ${formData.preferredMoveIn || 'flexible'}.`,
        inquiry_type: 'information',
        source: 'website',
      };

      // Attach student_id if logged in
      if (user?.id) payload.student_id = user.id;

      // Attach preferred visit date if provided
      if (formData.preferredMoveIn) payload.preferred_visit_date = formData.preferredMoveIn;

      const response = await fetch(`${API_BASE_URL}/api/v1/accommodation/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (data.success) {
        setSubmitted(true);
      } else {
        setSubmitError(data.message || 'Failed to send inquiry. Please try again.');
      }
    } catch (err) {
      console.error('Error submitting inquiry:', err);
      setSubmitError('Network error. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full text-center"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="text-6xl mb-4">✅</div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Inquiry Sent!</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-2">The property owner will contact you shortly.</p>
          <p className="text-sm text-indigo-600 dark:text-indigo-400 mb-6">
            You can track owner responses in <strong>My Inquiries</strong>.
          </p>
          <div className="flex flex-col gap-3">
            <a
              href="/accommodation/my-inquiries"
              className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 flex items-center justify-center gap-2"
            >
              📬 View My Inquiries
            </a>
            <button onClick={onClose} className="w-full py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700">
              Close
            </button>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Send Inquiry</h3>
          <button onClick={onClose} aria-label="Close inquiry form" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <p className="text-gray-600 mb-4">{property.property_name}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
              placeholder="Your name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone Number *</label>
            <input
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
              placeholder="10-digit mobile number"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
              placeholder="your@email.com"
            />
          </div>

          <div>
            <label htmlFor="roomType" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Preferred Room Type</label>
            <select
              id="roomType"
              aria-label="Preferred Room Type"
              value={formData.roomType}
              onChange={(e) => setFormData(prev => ({ ...prev, roomType: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select room type</option>
              <option value="single">Single Occupancy</option>
              <option value="double">Double Sharing</option>
              <option value="triple">Triple Sharing</option>
              <option value="any">Any</option>
            </select>
          </div>

          <div>
            <label htmlFor="moveInDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Preferred Move-in Date</label>
            <input
              id="moveInDate"
              type="date"
              aria-label="Preferred Move-in Date"
              value={formData.preferredMoveIn}
              onChange={(e) => setFormData(prev => ({ ...prev, preferredMoveIn: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Message</label>
            <textarea
              value={formData.message}
              onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 resize-none"
              placeholder="Any specific requirements or questions?"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Sending...
              </>
            ) : (
              'Send Inquiry'
            )}
          </button>
          {submitError && (
            <p className="text-red-600 text-sm text-center mt-2">{submitError}</p>
          )}
        </form>
      </motion.div>
    </motion.div>
  );
};

// Main Component
const PropertyDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { requireAuth } = useAuthGuard();
  const [property, setProperty] = useState<PropertyDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'rooms' | 'amenities' | 'location' | 'reviews'>('overview');
  const [shareSuccess, setShareSuccess] = useState(false);
  
  // Review states
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [deletingReviewId, setDeletingReviewId] = useState<string | null>(null);
  const [editingReview, setEditingReview] = useState<{ id: string; rating: number; comment: string; cleanliness: number; location: number; value: number; amenities: number; food: number } | null>(null);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [newReview, setNewReview] = useState({
    rating: 0,
    comment: '',
    cleanliness: 0,
    location: 0,
    value: 0,
    amenities: 0,
    food: 0
  });

  useSEO(
    property
      ? getPGPageMetadata(property.property_name, property.city || 'India')
      : getSEOMetadata('/accommodation')
  );

  // Share property handler
  const handleShareProperty = async () => {
    const shareUrl = window.location.href;
    const shareTitle = property?.property_name || 'Check out this PG';
    const shareText = `Check out ${shareTitle} on CarrierPilot - ${property?.locality}, ${property?.city}`;

    // Try Web Share API first (works on mobile and some desktop browsers)
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch (err) {
        // User cancelled or share failed, fall back to clipboard
        if ((err as Error).name !== 'AbortError') {
          console.log('Share failed, copying to clipboard');
        }
      }
    }

    // Fallback: Copy to clipboard
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareSuccess(true);
      setTimeout(() => setShareSuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
      // Final fallback: prompt user
      prompt('Copy this link:', shareUrl);
    }
  };
  
  // Fetch reviews from API
  const fetchReviews = useCallback(async () => {
    if (!id) return;
    setReviewsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/accommodation/reviews/property/${id}`);
      const data = await response.json();
      if (data.success) {
        // Map API response to Review interface
        const mappedReviews: Review[] = data.data.reviews.map((r: any) => ({
          id: r.id,
          student_id: r.student_id,
          user_name: r.review_title || 'Anonymous',
          rating: r.overall_rating,
          overall_rating: r.overall_rating,
          comment: r.review_text || '',
          review_text: r.review_text,
          created_at: r.created_at,
          helpful_count: r.helpful_count || 0,
          categories: {
            cleanliness: r.cleanliness_rating || 0,
            location: r.location_rating || 0,
            value: r.value_rating || 0,
            amenities: r.amenities_rating || 0,
            food: r.food_rating || 0
          },
          cleanliness_rating: r.cleanliness_rating,
          location_rating: r.location_rating,
          value_rating: r.value_rating,
          amenities_rating: r.amenities_rating,
          food_rating: r.food_rating
        }));
        setReviews(mappedReviews);
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setReviewsLoading(false);
    }
  }, [id]);

  // Submit review
  const handleSubmitReview = async () => {
    if (!isAuthenticated || !user) {
      // Redirect to login
      navigate('/login', { state: { from: `/accommodation/property/${id}` } });
      return;
    }

    if (newReview.rating === 0 || !newReview.comment.trim()) {
      return;
    }

    setReviewSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/accommodation/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          property_id: id,
          student_id: user.id,
          overall_rating: newReview.rating,
          cleanliness_rating: newReview.cleanliness || undefined,
          location_rating: newReview.location || undefined,
          value_rating: newReview.value || undefined,
          amenities_rating: newReview.amenities || undefined,
          food_rating: newReview.food || undefined,
          review_title: user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Anonymous',
          review_text: newReview.comment
        })
      });

      const data = await response.json();
      if (data.success) {
        // Refresh reviews
        await fetchReviews();
        setShowReviewForm(false);
        setNewReview({ rating: 0, comment: '', cleanliness: 0, location: 0, value: 0, amenities: 0, food: 0 });
      } else {
        alert(data.message || 'Failed to submit review');
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      alert('Failed to submit review. Please try again.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  // Delete review
  const handleDeleteReview = async (reviewId: string) => {
    if (!isAuthenticated || !user) return;

    if (!window.confirm('Are you sure you want to delete this review?')) return;

    setDeletingReviewId(reviewId);
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/accommodation/reviews/${reviewId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          student_id: user.id
        })
      });

      const data = await response.json();
      if (data.success) {
        // Remove from local state
        setReviews(reviews.filter(r => r.id !== reviewId));
      } else {
        alert(data.message || 'Failed to delete review');
      }
    } catch (error) {
      console.error('Error deleting review:', error);
      alert('Failed to delete review. Please try again.');
    } finally {
      setDeletingReviewId(null);
    }
  };

  // Start editing a review - pre-populate form with existing values
  const handleStartEdit = (review: Review) => {
    setEditingReview({
      id: review.id,
      rating: review.overall_rating || review.rating || 0,
      comment: review.review_text || review.comment || '',
      cleanliness: review.categories?.cleanliness || 0,
      location: review.categories?.location || 0,
      value: review.categories?.value || 0,
      amenities: review.categories?.amenities || 0,
      food: review.categories?.food || 0,
    });
    setShowReviewForm(false); // close write-new form if open
  };

  // Submit edited review
  const handleUpdateReview = async () => {
    if (!isAuthenticated || !user || !editingReview) return;
    if (editingReview.rating === 0 || !editingReview.comment.trim()) return;

    setEditSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/accommodation/reviews/${editingReview.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: user.id,
          overall_rating: editingReview.rating,
          cleanliness_rating: editingReview.cleanliness || undefined,
          location_rating: editingReview.location || undefined,
          value_rating: editingReview.value || undefined,
          amenities_rating: editingReview.amenities || undefined,
          food_rating: editingReview.food || undefined,
          review_text: editingReview.comment,
        }),
      });

      const data = await response.json();
      if (data.success) {
        // Refresh reviews list
        await fetchReviews();
        setEditingReview(null);
      } else {
        alert(data.message || 'Failed to update review');
      }
    } catch (error) {
      console.error('Error updating review:', error);
      alert('Failed to update review. Please try again.');
    } finally {
      setEditSubmitting(false);
    }
  };

  // Handle write review click - check authentication
  const handleWriteReviewClick = () => {
    if (!isAuthenticated) {
      const redirectTo = `/accommodation/${id}`;
      window.location.href = `/login?redirectTo=${encodeURIComponent(redirectTo)}`;
      return;
    }
    setShowReviewForm(!showReviewForm);
  };

  useEffect(() => {
    const fetchProperty = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/accommodation/properties/${id}`);
        const text = await response.text();
        let data: any;
        try { data = JSON.parse(text); } catch { data = { success: false }; }
        if (data.success) {
          const prop = data.data.property;
          // Parse JSON string fields
          const parseJsonField = (field: any) => {
            if (!field) return null;
            if (typeof field === 'string') {
              try {
                return JSON.parse(field);
              } catch {
                return null;
              }
            }
            return field;
          };

          const parsedHighlights = parseJsonField(prop.highlights) || [];

          // Build images array: use PropertyImage records if available,
          // otherwise fall back to URLs stored in highlights + room.images
          let imageList = prop.images || [];
          if (imageList.length === 0) {
            const fallbackImages: { id: string; image_url: string; image_type: string; is_primary: boolean }[] = [];

            // Property photos stored in highlights field
            const highlightUrls = Array.isArray(parsedHighlights) ? parsedHighlights : [];
            highlightUrls.forEach((url: string, idx: number) => {
              if (typeof url === 'string' && (url.startsWith('/') || url.startsWith('http'))) {
                fallbackImages.push({
                  id: `highlight-${idx}`,
                  image_url: url,
                  image_type: 'property',
                  is_primary: idx === 0
                });
              }
            });

            // Room photos stored in each room's images field
            const rooms = prop.rooms || [];
            rooms.forEach((room: any, rIdx: number) => {
              const roomImgs = parseJsonField(room.images) || [];
              if (Array.isArray(roomImgs)) {
                roomImgs.forEach((url: string, iIdx: number) => {
                  if (typeof url === 'string' && (url.startsWith('/') || url.startsWith('http'))) {
                    // Avoid duplicating URLs already added from highlights
                    if (!fallbackImages.some(fi => fi.image_url === url)) {
                      fallbackImages.push({
                        id: `room-${rIdx}-${iIdx}`,
                        image_url: url,
                        image_type: 'room',
                        is_primary: fallbackImages.length === 0
                      });
                    }
                  }
                });
              }
            });

            imageList = fallbackImages;
          }

          // Only treat highlights as text badges if they aren't image URLs
          const textHighlights = Array.isArray(parsedHighlights)
            ? parsedHighlights.filter((h: string) => typeof h === 'string' && !h.startsWith('/') && !h.startsWith('http'))
            : [];
          
          setProperty({
            ...prop,
            images: imageList,
            highlights: textHighlights,
            nearby_colleges: parseJsonField(prop.nearby_colleges) || [],
            meals_provided: parseJsonField(prop.meals_provided) || null,
            room_types: parseJsonField(prop.room_types) || null
          });
        }
      } catch (error) {
        console.error('Error fetching property:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProperty();
      fetchReviews();
    }
  }, [id, fetchReviews]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 animate-pulse">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="h-[400px] bg-gray-200 rounded-xl mb-8" />
          <div className="grid grid-cols-3 gap-8">
            <div className="col-span-2 space-y-4">
              <div className="h-8 bg-gray-200 rounded w-3/4" />
              <div className="h-4 bg-gray-200 rounded w-1/2" />
              <div className="h-32 bg-gray-200 rounded" />
            </div>
            <div className="h-64 bg-gray-200 rounded" />
          </div>
        </div>
      </div>
    );
  }

  // Auth gate — unauthenticated users must log in to view property details
  if (!isAuthenticated) {
    const redirectTo = encodeURIComponent(`/accommodation/${id}`);
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50/30 to-purple-50/20 dark:from-gray-900 dark:via-gray-900 dark:to-gray-900 flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-md w-full"
        >
          {/* Card */}
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
            {/* Gradient header */}
            <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 p-10 text-center relative overflow-hidden">
              <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
              <div className="relative">
                <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <span className="text-4xl">🔒</span>
                </div>
                <h1 className="text-2xl font-bold text-white mb-2">Members Only</h1>
                <p className="text-indigo-200 text-sm leading-relaxed">
                  Create a free account to view full property details, contact PG owners and find your perfect home.
                </p>
              </div>
            </div>

            {/* Benefits list */}
            <div className="p-6">
              <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3">What you unlock</p>
              <div className="space-y-3 mb-6">
                {[
                  { icon: '🖼️', title: 'Full photo gallery', desc: 'See every room & common area' },
                  { icon: '📞', title: 'Owner contact details', desc: 'Call or WhatsApp directly' },
                  { icon: '💬', title: 'Send inquiries', desc: 'Ask questions & book visits' },
                  { icon: '📋', title: 'Pricing & availability', desc: 'Real-time room status' },
                  { icon: '❤️', title: 'Wishlist & compare', desc: 'Save and shortlist PGs' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                    <span className="text-xl flex-shrink-0">{item.icon}</span>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">{item.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{item.desc}</p>
                    </div>
                    <svg className="w-4 h-4 text-green-500 ml-auto flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                ))}
              </div>

              {/* CTA Buttons */}
              <div className="space-y-3">
                <Link
                  to={`/register?redirectTo=${redirectTo}`}
                  className="w-full block text-center py-3.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all duration-200 shadow-lg shadow-indigo-200 dark:shadow-none"
                >
                  Create Free Account →
                </Link>
                <Link
                  to={`/login?redirectTo=${redirectTo}`}
                  className="w-full block text-center py-3.5 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white font-semibold rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  Already have an account? Login
                </Link>
              </div>

              <div className="mt-4 flex items-center justify-center gap-1 text-xs text-gray-400 dark:text-gray-500">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Free · No spam · Unsubscribe anytime
              </div>
            </div>
          </div>

          {/* Back link */}
          <div className="text-center mt-6">
            <Link to="/accommodation" className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline flex items-center justify-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Find PG
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😔</div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Property Not Found</h2>
          <p className="text-gray-600 mb-6">The property you're looking for doesn't exist or has been removed.</p>
          <Link to="/accommodation" className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700">
            Browse Properties
          </Link>
        </div>
      </div>
    );
  }

  const genderBadge = {
    male: { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-300', label: 'Boys Only' },
    female: { bg: 'bg-pink-100 dark:bg-pink-900/30', text: 'text-pink-700 dark:text-pink-300', label: 'Girls Only' },
    coed: { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-700 dark:text-purple-300', label: 'Co-ed' },
  };

  const propertyTypeLabel: { [key: string]: string } = {
    pg: 'Paying Guest',
    hostel: 'Hostel',
    flat: 'Flat',
    room: 'Room',
    apartment: 'Apartment'
  };

  const roomTypeLabel: { [key: string]: string } = {
    single: 'Single',
    sharing_2: 'Double Sharing',
    sharing_3: 'Triple Sharing',
    sharing_4: 'Four Sharing',
    dormitory: 'Dormitory'
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Breadcrumb */}
      <div className="bg-white dark:bg-gray-800 border-b dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <nav className="flex items-center gap-2 text-sm">
            <Link to="/" className="text-gray-500 dark:text-gray-400 hover:text-indigo-600">Home</Link>
            <span className="text-gray-400">/</span>
            <Link to="/accommodation" className="text-gray-500 dark:text-gray-400 hover:text-indigo-600">PG & Hostels</Link>
            <span className="text-gray-400">/</span>
            <Link to={`/accommodation?city=${property.city}`} className="text-gray-500 hover:text-indigo-600">{property.city}</Link>
            <span className="text-gray-400">/</span>
            <span className="text-gray-900 dark:text-white">{property.property_name}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Image Gallery */}
        <ImageGallery images={property.images} />

        {/* Property Header */}
        <div className="flex items-start justify-between mt-6 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className={`px-3 py-1 text-sm font-medium rounded-full ${genderBadge[property.gender_preference as keyof typeof genderBadge]?.bg} ${genderBadge[property.gender_preference as keyof typeof genderBadge]?.text}`}>
                {genderBadge[property.gender_preference as keyof typeof genderBadge]?.label}
              </span>
              <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-full">
                {propertyTypeLabel[property.property_type]}
              </span>
              {property.is_verified && (
                <span className="text-green-500 flex items-center gap-1 text-sm font-medium">
                  <VerifiedIcon /> Verified
                </span>
              )}
              {property.is_featured && (
                <span className="px-3 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 text-sm font-medium rounded-full">
                  ⭐ Featured
                </span>
              )}
            </div>

            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{property.property_name}</h1>
            
            <p className="text-gray-600 dark:text-gray-300 flex items-center gap-2 mb-4">
              <MapPinIcon />
              {property.address_line1}, {property.locality}, {property.city}, {property.state} - {property.pincode}
            </p>

            {property.rating > 0 && (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-green-100 dark:bg-green-900/20 px-3 py-1 rounded-lg">
                  <span className="text-yellow-500"><StarIcon /></span>
                  <span className="font-bold text-green-700 dark:text-green-400">{property.rating}</span>
                </div>
                <span className="text-gray-500 dark:text-gray-400">({property.total_reviews} reviews)</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => requireAuth(() => setIsWishlisted(!isWishlisted))}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className={`p-3 rounded-full border ${isWishlisted ? 'bg-red-50 border-red-200 text-red-500' : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
            >
              <HeartIcon filled={isWishlisted} />
            </button>
            <div className="relative">
              <button 
                onClick={handleShareProperty}
                aria-label="Share property" 
                className={`p-3 rounded-full border transition-all ${shareSuccess ? 'bg-green-50 border-green-300 text-green-600' : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50'}`}
              >
                {shareSuccess ? (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <ShareIcon />
                )}
              </button>
              {shareSuccess && (
                <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xs text-green-600 whitespace-nowrap bg-green-50 px-2 py-1 rounded">
                  Link copied!
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Tabs */}
            <div className="flex gap-4 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
              {(['overview', 'rooms', 'amenities', 'location', 'reviews'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-3 font-medium whitespace-nowrap border-b-2 transition-colors ${
                    activeTab === tab
                      ? 'text-indigo-600 border-indigo-600'
                      : 'text-gray-500 border-transparent hover:text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
              {activeTab === 'overview' && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  {/* Highlights */}
                  {property.highlights && property.highlights.length > 0 && (
                    <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-6">
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Highlights</h3>
                      <div className="flex flex-wrap gap-3">
                        {property.highlights.map((highlight, idx) => (
                          <span key={idx} className="px-4 py-2 bg-white dark:bg-gray-800 text-indigo-700 rounded-full text-sm font-medium shadow-sm">
                            ✨ {highlight}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Description */}
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-3">About this Property</h3>
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{property.description}</p>
                  </div>

                  {/* Quick Info */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
                      <p className="text-gray-500 text-sm">Available Beds</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{property.available_beds}</p>
                      <p className="text-gray-400 text-sm">of {property.total_beds} total</p>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
                      <p className="text-gray-500 text-sm">Available Rooms</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{property.available_rooms}</p>
                      <p className="text-gray-400 text-sm">of {property.total_rooms} total</p>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
                      <p className="text-gray-500 text-sm">Total Floors</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{property.total_floors}</p>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
                      <p className="text-gray-500 text-sm">Security Deposit</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">₹{property.security_deposit?.toLocaleString()}</p>
                      <p className="text-gray-400 text-sm">{property.security_deposit_months} month(s)</p>
                    </div>
                  </div>

                  {/* Rules */}
                  <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-4">House Rules</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {property.gate_closing_time && (
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">🚪</span>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">Gate Closing Time</p>
                            <p className="text-gray-500 dark:text-gray-400 text-sm">{property.gate_closing_time.substring(0, 5)}</p>
                          </div>
                        </div>
                      )}
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{property.visitor_allowed ? '✅' : '❌'}</span>
                        <div>
                            <p className="font-medium text-gray-900 dark:text-white">Visitors</p>
                          <p className="text-gray-500 dark:text-gray-400 text-sm">{property.visitor_allowed ? property.visitor_timing || 'Allowed' : 'Not Allowed'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{property.opposite_gender_allowed ? '✅' : '❌'}</span>
                        <div>
                            <p className="font-medium text-gray-900 dark:text-white">Opposite Gender</p>
                          <p className="text-gray-500 dark:text-gray-400 text-sm">{property.opposite_gender_allowed ? 'Allowed in common areas' : 'Not Allowed'}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Food */}
                  {property.food_available && (
                    <div className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-6">
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <span className="text-2xl">🍽️</span> Food Details
                      </h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <p className="text-gray-500 dark:text-gray-400 text-sm">Food Type</p>
                          <p className="font-medium capitalize text-gray-900 dark:text-white">{property.food_type === 'both' ? 'Veg & Non-Veg' : property.food_type}</p>
                        </div>
                        <div>
                          <p className="text-gray-500 dark:text-gray-400 text-sm">Monthly Charges</p>
                          <p className="font-medium text-gray-900 dark:text-white">₹{property.food_charges?.toLocaleString()}</p>
                        </div>
                        {property.meals_provided && (
                          <div className="col-span-2">
                            <p className="text-gray-500 dark:text-gray-400 text-sm">Meals Included</p>
                            <div className="flex gap-2 mt-1">
                              {property.meals_provided.breakfast && <span className="px-2 py-1 bg-white dark:bg-gray-800 rounded text-sm">🌅 Breakfast</span>}
                              {property.meals_provided.lunch && <span className="px-2 py-1 bg-white dark:bg-gray-800 rounded text-sm">☀️ Lunch</span>}
                              {property.meals_provided.dinner && <span className="px-2 py-1 bg-white dark:bg-gray-800 rounded text-sm">🌙 Dinner</span>}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'rooms' && (
                <motion.div
                  key="rooms"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  {/* Room Types Summary */}
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900 dark:text-white">Available Room Types</h3>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="w-3 h-3 rounded-full bg-green-500"></span>
                      <span className="text-gray-600 dark:text-gray-300">Available</span>
                      <span className="mx-2 text-gray-300">|</span>
                      <span className="text-indigo-600 font-medium">{property.available_beds} beds available</span>
                    </div>
                  </div>

                  {property.rooms && property.rooms.length > 0 ? (
                    <>
                      {/* Group rooms by type */}
                      {(() => {
                        const roomsByType: Record<string, typeof property.rooms> = {};
                        property.rooms.forEach(room => {
                          if (!roomsByType[room.room_type]) {
                            roomsByType[room.room_type] = [];
                          }
                          roomsByType[room.room_type].push(room);
                        });

                        const typeOrder = ['single', 'sharing_2', 'sharing_3', 'sharing_4', 'dormitory'];
                        const sortedTypes = typeOrder.filter(type => roomsByType[type]);

                        return sortedTypes.map(roomType => {
                          const rooms = roomsByType[roomType];
                          // Calculate beds per room based on room type
                          const bedsPerRoom = roomType === 'single' ? 1 
                            : roomType === 'sharing_2' ? 2 
                            : roomType === 'sharing_3' ? 3 
                            : roomType === 'sharing_4' ? 4 
                            : 6; // dormitory default
                          const totalBeds = rooms.length * bedsPerRoom;
                          const availableBeds = rooms.reduce((sum, r) => sum + Math.min(r.available_beds, bedsPerRoom), 0);
                          const minRent = Math.min(...rooms.map(r => r.rent_per_bed));
                          const maxRent = Math.max(...rooms.map(r => r.rent_per_bed));
                          const hasAC = rooms.some(r => r.is_ac);
                          const hasAttachedBath = rooms.some(r => r.is_attached_bathroom);
                          const isFurnished = rooms.some(r => r.is_furnished);

                          return (
                            <div key={roomType} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg dark:shadow-gray-900/30 transition-shadow">
                              {/* Room Type Header */}
                              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6">
                                <div className="flex items-start justify-between">
                                  <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-white dark:bg-gray-800 rounded-xl shadow-sm flex items-center justify-center">
                                      <span className="text-3xl">
                                        {roomType === 'single' ? '🛏️' : 
                                         roomType === 'sharing_2' ? '🛏️🛏️' :
                                         roomType === 'sharing_3' ? '👥' :
                                         roomType === 'sharing_4' ? '👨‍👩‍👦‍👦' : '🏢'}
                                      </span>
                                    </div>
                                    <div>
                                      <h4 className="text-xl font-bold text-gray-900 dark:text-white">{roomTypeLabel[roomType]}</h4>
                                      <p className="text-gray-500">{rooms.length} room(s) • {totalBeds} beds total</p>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Starting from</p>
                                    <p className="text-2xl font-bold text-indigo-600">
                                      ₹{minRent.toLocaleString()}
                                      {maxRent > minRent && <span className="text-sm font-normal text-gray-500 dark:text-gray-400"> - ₹{maxRent.toLocaleString()}</span>}
                                    </p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">per month</p>
                                  </div>
                                </div>

                                {/* Availability Badge */}
                                <div className="mt-4 flex items-center gap-3">
                                  <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                                    availableBeds > 0 
                                      ? 'bg-green-100 text-green-700 border border-green-200' 
                                      : 'bg-red-100 text-red-700 border border-red-200'
                                  }`}>
                                    {availableBeds > 0 ? `✅ ${availableBeds} bed(s) available` : '❌ No vacancy'}
                                  </span>
                                  {availableBeds > 1 && (
                                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                                      👥 Good for groups!
                                    </span>
                                  )}
                                </div>

                                {/* Features */}
                                <div className="flex flex-wrap gap-2 mt-4">
                                  {hasAttachedBath && (
                                    <span className="px-3 py-1 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg text-sm shadow-sm">
                                      🚽 Attached Bathroom
                                    </span>
                                  )}
                                  {hasAC && (
                                    <span className="px-3 py-1 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg text-sm shadow-sm">
                                      ❄️ AC Available
                                    </span>
                                  )}
                                  {isFurnished && (
                                    <span className="px-3 py-1 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg text-sm shadow-sm">
                                      🛋️ Furnished
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Individual Rooms List */}
                              <div className="p-4">
                                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Room Details:</p>
                                <div className="grid gap-3">
                                  {rooms.map((room, idx) => (
                                    <div 
                                      key={room.id} 
                                      className={`flex items-center justify-between p-4 rounded-xl border ${
                                        room.available_beds > 0 
                                          ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
                                          : 'bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-700 opacity-60'
                                      }`}
                                    >
                                      <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold ${
                                          room.available_beds > 0 ? 'bg-green-500' : 'bg-gray-400'
                                        }`}>
                                          {idx + 1}
                                        </div>
                                        <div>
                                          <p className="font-medium text-gray-900 dark:text-white">
                                            {room.room_name || `Room ${idx + 1}`}
                                          </p>
                                          <p className="text-sm text-gray-500 dark:text-gray-400">
                                            Floor {room.floor_number} • {bedsPerRoom} beds
                                            {room.is_ac && ' • AC'}
                                            {room.is_attached_bathroom && ' • Attached Bath'}
                                          </p>
                                        </div>
                                      </div>
                                      <div className="text-right">
                                        <p className="font-bold text-gray-900 dark:text-white">₹{room.rent_per_bed.toLocaleString()}/month</p>
                                        <p className={`text-sm font-medium ${
                                          room.available_beds > 0 ? 'text-green-600' : 'text-red-500'
                                        }`}>
                                          {room.available_beds > 0 
                                            ? `${Math.min(room.available_beds, bedsPerRoom)}/${bedsPerRoom} available` 
                                            : 'Booked'}
                                        </p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          );
                        });
                      })()}

                      {/* Group Planning CTA */}
                      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-6 text-white">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="text-xl font-bold mb-1">Planning with Friends?</h4>
                            <p className="text-indigo-100">
                              Book multiple beds together and save! Contact the owner to discuss group discounts.
                            </p>
                          </div>
                          <button
                            onClick={() => requireAuth(() => setShowInquiryModal(true))}
                            className="px-6 py-3 bg-white dark:bg-gray-800 text-indigo-600 font-semibold rounded-xl hover:bg-indigo-50 transition-colors whitespace-nowrap"
                          >
                            Inquire for Group
                          </button>
                        </div>
                      </div>
                    </>
                  ) : property.room_types && Object.values(property.room_types).some(rt => rt && rt.total > 0) ? (
                    <>
                      {/* Display room_types from admin-added properties */}
                      <div className="space-y-4">
                        {/* Single Sharing */}
                        {property.room_types.single && property.room_types.single.total > 0 && (
                          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg dark:shadow-gray-900/30 transition-shadow">
                            <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-6">
                              <div className="flex items-start justify-between">
                                <div className="flex items-center gap-4">
                                  <div className="w-14 h-14 bg-blue-500 rounded-xl shadow-sm flex items-center justify-center text-2xl">
                                    🛏️
                                  </div>
                                  <div>
                                    <h4 className="text-xl font-bold text-gray-900 dark:text-white">Single Room</h4>
                                    <p className="text-gray-500">{property.room_types.single.total} room(s) • Private occupancy</p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="text-sm text-gray-500 dark:text-gray-400">Rent</p>
                                  <p className="text-2xl font-bold text-blue-600">₹{property.room_types.single.rent?.toLocaleString() || 0}</p>
                                  <p className="text-sm text-gray-500 dark:text-gray-400">per month</p>
                                </div>
                              </div>
                              <div className="mt-4">
                                <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                                  property.room_types.single.available > 0 
                                    ? 'bg-green-100 text-green-700 border border-green-200' 
                                    : 'bg-red-100 text-red-700 border border-red-200'
                                }`}>
                                  {property.room_types.single.available > 0 
                                    ? `✅ ${property.room_types.single.available} room(s) available` 
                                    : '❌ No vacancy'}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Double Sharing */}
                        {property.room_types.doubleShare && property.room_types.doubleShare.total > 0 && (
                          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg dark:shadow-gray-900/30 transition-shadow">
                            <div className="bg-gradient-to-r from-green-50 to-green-100 p-6">
                              <div className="flex items-start justify-between">
                                <div className="flex items-center gap-4">
                                  <div className="w-14 h-14 bg-green-500 rounded-xl shadow-sm flex items-center justify-center text-2xl">
                                    👥
                                  </div>
                                  <div>
                                    <h4 className="text-xl font-bold text-gray-900 dark:text-white">Double Sharing</h4>
                                    <p className="text-gray-500">{property.room_types.doubleShare.total} room(s) • 2 beds per room</p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="text-sm text-gray-500 dark:text-gray-400">Rent per month</p>
                                  <p className="text-2xl font-bold text-green-600">₹{property.room_types.doubleShare.rent?.toLocaleString() || 0}</p>
                                  <p className="text-sm text-gray-500 dark:text-gray-400">per month</p>
                                </div>
                              </div>
                              <div className="mt-4">
                                <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                                  property.room_types.doubleShare.available > 0 
                                    ? 'bg-green-100 text-green-700 border border-green-200' 
                                    : 'bg-red-100 text-red-700 border border-red-200'
                                }`}>
                                  {property.room_types.doubleShare.available > 0 
                                    ? `✅ ${property.room_types.doubleShare.available} room(s) available (${property.room_types.doubleShare.available * 2} beds)` 
                                    : '❌ No vacancy'}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Triple Sharing */}
                        {property.room_types.tripleShare && property.room_types.tripleShare.total > 0 && (
                          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg dark:shadow-gray-900/30 transition-shadow">
                            <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 p-6">
                              <div className="flex items-start justify-between">
                                <div className="flex items-center gap-4">
                                  <div className="w-14 h-14 bg-yellow-500 rounded-xl shadow-sm flex items-center justify-center text-2xl">
                                    👨‍👩‍👦
                                  </div>
                                  <div>
                                    <h4 className="text-xl font-bold text-gray-900 dark:text-white">Triple Sharing</h4>
                                    <p className="text-gray-500">{property.room_types.tripleShare.total} room(s) • 3 beds per room</p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="text-sm text-gray-500 dark:text-gray-400">Rent per month</p>
                                  <p className="text-2xl font-bold text-yellow-600">₹{property.room_types.tripleShare.rent?.toLocaleString() || 0}</p>
                                  <p className="text-sm text-gray-500 dark:text-gray-400">per month</p>
                                </div>
                              </div>
                              <div className="mt-4">
                                <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                                  property.room_types.tripleShare.available > 0 
                                    ? 'bg-green-100 text-green-700 border border-green-200' 
                                    : 'bg-red-100 text-red-700 border border-red-200'
                                }`}>
                                  {property.room_types.tripleShare.available > 0 
                                    ? `✅ ${property.room_types.tripleShare.available} room(s) available (${property.room_types.tripleShare.available * 3} beds)` 
                                    : '❌ No vacancy'}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Four Sharing */}
                        {property.room_types.fourShare && property.room_types.fourShare.total > 0 && (
                          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg dark:shadow-gray-900/30 transition-shadow">
                            <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-6">
                              <div className="flex items-start justify-between">
                                <div className="flex items-center gap-4">
                                  <div className="w-14 h-14 bg-purple-500 rounded-xl shadow-sm flex items-center justify-center text-2xl">
                                    👨‍👩‍👦‍👦
                                  </div>
                                  <div>
                                    <h4 className="text-xl font-bold text-gray-900 dark:text-white">Four Sharing</h4>
                                    <p className="text-gray-500">{property.room_types.fourShare.total} room(s) • 4 beds per room</p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="text-sm text-gray-500 dark:text-gray-400">Rent per month</p>
                                  <p className="text-2xl font-bold text-purple-600">₹{property.room_types.fourShare.rent?.toLocaleString() || 0}</p>
                                  <p className="text-sm text-gray-500 dark:text-gray-400">per month</p>
                                </div>
                              </div>
                              <div className="mt-4">
                                <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                                  property.room_types.fourShare.available > 0 
                                    ? 'bg-green-100 text-green-700 border border-green-200' 
                                    : 'bg-red-100 text-red-700 border border-red-200'
                                }`}>
                                  {property.room_types.fourShare.available > 0 
                                    ? `✅ ${property.room_types.fourShare.available} room(s) available (${property.room_types.fourShare.available * 4} beds)` 
                                    : '❌ No vacancy'}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Dormitory */}
                        {property.room_types.dormitory && property.room_types.dormitory.total > 0 && (
                          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg dark:shadow-gray-900/30 transition-shadow">
                            <div className="bg-gradient-to-r from-orange-50 to-orange-100 p-6">
                              <div className="flex items-start justify-between">
                                <div className="flex items-center gap-4">
                                  <div className="w-14 h-14 bg-orange-500 rounded-xl shadow-sm flex items-center justify-center text-2xl">
                                    🏢
                                  </div>
                                  <div>
                                    <h4 className="text-xl font-bold text-gray-900 dark:text-white">Dormitory</h4>
                                    <p className="text-gray-500">{property.room_types.dormitory.total} room(s) • {property.room_types.dormitory.bedsPerRoom || 6}+ beds per room</p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="text-sm text-gray-500 dark:text-gray-400">Rent per month</p>
                                  <p className="text-2xl font-bold text-orange-600">₹{property.room_types.dormitory.rent?.toLocaleString() || 0}</p>
                                  <p className="text-sm text-gray-500 dark:text-gray-400">per month</p>
                                </div>
                              </div>
                              <div className="mt-4">
                                <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                                  property.room_types.dormitory.available > 0 
                                    ? 'bg-green-100 text-green-700 border border-green-200' 
                                    : 'bg-red-100 text-red-700 border border-red-200'
                                }`}>
                                  {property.room_types.dormitory.available > 0 
                                    ? `✅ ${property.room_types.dormitory.available} room(s) available` 
                                    : '❌ No vacancy'}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Group Planning CTA */}
                      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-6 text-white mt-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="text-xl font-bold mb-1">Planning with Friends?</h4>
                            <p className="text-indigo-100">
                              Book multiple beds together and save! Contact the owner to discuss group discounts.
                            </p>
                          </div>
                          <button
                            onClick={() => requireAuth(() => setShowInquiryModal(true))}
                            className="px-6 py-3 bg-white dark:bg-gray-800 text-indigo-600 font-semibold rounded-xl hover:bg-indigo-50 transition-colors whitespace-nowrap"
                          >
                            Inquire for Group
                          </button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-12 bg-gray-50 dark:bg-gray-900 rounded-xl">
                      <span className="text-5xl mb-4 block">🏠</span>
                      <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">Room Details Coming Soon</h4>
                      <p className="text-gray-500 mb-4">The owner hasn't added room details yet. Contact them for more information.</p>
                      <button
                        onClick={() => requireAuth(() => setShowInquiryModal(true))}
                        className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition"
                      >
                        Contact Owner
                      </button>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'amenities' && (
                <motion.div
                  key="amenities"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Amenities & Facilities</h3>
                  {(!property.amenities || property.amenities.length === 0) ? (
                    <div className="py-10 text-center text-gray-400 dark:text-gray-500">
                      <span className="text-4xl block mb-2">🏠</span>
                      <p className="text-sm">No amenities listed yet.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {property.amenities.map((amenity) => (
                        <div key={amenity.name} className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                          <span className="text-2xl">{amenityIcons[amenity.name] || '✨'}</span>
                          <span className="text-gray-700 dark:text-gray-300 text-sm">{amenity.display_name || amenity.name?.replace(/_/g, ' ')}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'location' && (
                <motion.div
                  key="location"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Location</h3>
                    
                    {/* Google Map */}
                    <div className="rounded-xl overflow-hidden mb-4 border border-gray-200 dark:border-gray-700">
                      <div className="h-[400px] bg-gray-100 dark:bg-gray-800 relative overflow-hidden">
                        <iframe
                          title="Property Location Map"
                          width="100%"
                          height="100%"
                          style={{ border: 0 }}
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                          src={
                            property.latitude && property.longitude
                              ? `https://maps.google.com/maps?q=${property.latitude},${property.longitude}&z=15&ie=UTF8&iwloc=&output=embed`
                              : `https://maps.google.com/maps?q=${encodeURIComponent(
                                  `${property.property_name} ${property.address_line1} ${property.locality} ${property.city} ${property.state} ${property.pincode}`
                                )}&t=&z=15&ie=UTF8&iwloc=&output=embed`
                          }
                          allowFullScreen
                        />
                      </div>
                    </div>
                    
                    {/* Address Details */}
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4 mb-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-indigo-100 rounded-lg">
                          <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        </div>
                        <div className="flex-1">
                          <p className="text-gray-800 dark:text-gray-100 font-medium">
                            {property.address_line1}
                            {property.address_line2 && `, ${property.address_line2}`}
                          </p>
                          {property.landmark && (
                            <p className="text-gray-600 dark:text-gray-300 text-sm">Near {property.landmark}</p>
                          )}
                          <p className="text-gray-600 dark:text-gray-300">
                            {property.locality}, {property.city}, {property.state} - {property.pincode}
                          </p>
                        </div>
                        {property.latitude && property.longitude ? (
                          <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${property.latitude},${property.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                            </svg>
                            Get Directions
                          </a>
                        ) : (
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                              `${property.address_line1} ${property.locality} ${property.city} ${property.state} ${property.pincode}`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            View on Map
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Nearby */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {property.nearby_metro && (
                      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
                        <p className="text-gray-500 dark:text-gray-400 text-sm">Nearest Metro</p>
                        <p className="font-medium text-gray-900 dark:text-white">{property.nearby_metro}</p>
                        <p className="text-indigo-600">{property.metro_distance_km} km away</p>
                      </div>
                    )}
                    {property.nearby_railway && (
                      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
                        <p className="text-gray-500 dark:text-gray-400 text-sm">Nearest Railway Station</p>
                        <p className="font-medium text-gray-900 dark:text-white">{property.nearby_railway}</p>
                        <p className="text-indigo-600">{property.railway_distance_km} km away</p>
                      </div>
                    )}
                  </div>

                  {property.nearby_colleges && property.nearby_colleges.length > 0 && (
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white mb-3">Nearby Colleges & Institutes</h4>
                      <div className="space-y-2">
                        {property.nearby_colleges.map((college, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                            <span className="text-gray-700 dark:text-gray-300">🎓 {college.name}</span>
                            <span className="text-indigo-600 font-medium">
                              {college.distance_km || college.distance || '?'} {college.unit || 'km'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'reviews' && (
                <motion.div
                  key="reviews"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  {/* Review Summary */}
                  <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Reviews & Ratings</h3>
                        <p className="text-gray-600">
                          {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'} • Share your experience to help other students
                        </p>
                      </div>
                      <button
                        onClick={handleWriteReviewClick}
                        className="px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        {isAuthenticated ? 'Write a Review' : 'Login to Review'}
                      </button>
                    </div>
                    
                    {/* Rating Overview */}
                    <div className="flex items-center gap-8">
                      <div className="text-center">
                        <div className="text-5xl font-bold text-indigo-600">{property.rating || 0}</div>
                        <div className="flex items-center justify-center gap-1 my-2">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <svg
                              key={star}
                              className={`w-5 h-5 ${star <= (property.rating || 0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                              viewBox="0 0 20 20"
                            >
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                        </div>
                        <p className="text-gray-500 dark:text-gray-400 text-sm">{property.total_reviews || 0} reviews</p>
                      </div>
                      <div className="flex-1 space-y-2">
                        {[
                          { label: 'Cleanliness', value: 4.5 },
                          { label: 'Location', value: 4.8 },
                          { label: 'Value for Money', value: 4.2 },
                          { label: 'Amenities', value: 4.0 },
                        ].map((item) => (
                          <div key={item.label} className="flex items-center gap-3">
                            <span className="text-sm text-gray-600 dark:text-gray-300 w-28">{item.label}</span>
                            <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-indigo-500 rounded-full"
                                style={{ width: `${(item.value / 5) * 100}%` }}
                              />
                            </div>
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 w-8">{item.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Review Form */}
                  <AnimatePresence>
                    {showReviewForm && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 overflow-hidden"
                      >
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Write Your Review</h4>
                        
                        {/* Overall Rating */}
                        <div className="mb-6">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Overall Rating *</label>
                          <div className="flex items-center gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setNewReview({ ...newReview, rating: star })}
                                className="p-1 transition-transform hover:scale-110"
                              >
                                <svg
                                  className={`w-8 h-8 ${star <= newReview.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300 hover:text-yellow-300'}`}
                                  viewBox="0 0 20 20"
                                >
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                              </button>
                            ))}
                            <span className="ml-2 text-gray-600 dark:text-gray-300">
                              {newReview.rating === 0 && 'Select rating'}
                              {newReview.rating === 1 && 'Poor'}
                              {newReview.rating === 2 && 'Fair'}
                              {newReview.rating === 3 && 'Good'}
                              {newReview.rating === 4 && 'Very Good'}
                              {newReview.rating === 5 && 'Excellent'}
                            </span>
                          </div>
                        </div>

                        {/* Category Ratings */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                          {[
                            { key: 'cleanliness', label: 'Cleanliness', icon: '🧹' },
                            { key: 'location', label: 'Location', icon: '📍' },
                            { key: 'value', label: 'Value', icon: '💰' },
                            { key: 'amenities', label: 'Amenities', icon: '🛋️' },
                          ].map((category) => (
                            <div key={category.key} className="text-center">
                              <span className="text-2xl">{category.icon}</span>
                              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">{category.label}</p>
                              <div className="flex justify-center gap-0.5">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() => setNewReview({ ...newReview, [category.key]: star })}
                                    className="p-0.5"
                                  >
                                    <svg
                                      className={`w-4 h-4 ${star <= (newReview[category.key as keyof typeof newReview] as number) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                                      viewBox="0 0 20 20"
                                    >
                                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                  </button>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Comment */}
                        <div className="mb-6">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Your Experience *</label>
                          <textarea
                            value={newReview.comment}
                            onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                            placeholder="Share your experience about the property, rooms, staff, food quality, and neighborhood..."
                            rows={4}
                            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                          />
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{newReview.comment.length}/500 characters</p>
                        </div>

                        {/* Submit Buttons */}
                        <div className="flex items-center justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setShowReviewForm(false);
                              setNewReview({ rating: 0, comment: '', cleanliness: 0, location: 0, value: 0, amenities: 0, food: 0 });
                            }}
                            className="px-4 py-2 text-gray-600 hover:text-gray-800 dark:text-gray-100"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={newReview.rating === 0 || !newReview.comment.trim() || reviewSubmitting}
                            onClick={handleSubmitReview}
                            className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                          >
                            {reviewSubmitting ? (
                              <>
                                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                                Submitting...
                              </>
                            ) : 'Submit Review'}
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Reviews Loading */}
                  {reviewsLoading && (
                    <div className="flex justify-center py-8">
                      <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  )}

                  {/* Reviews List */}
                  {!reviewsLoading && reviews.length > 0 ? (
                    <div className="space-y-4">
                      {reviews.map((review) => (
                        <div key={review.id} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                                <span className="text-indigo-600 font-semibold">{review.user_name[0]?.toUpperCase() || 'A'}</span>
                              </div>
                              <div>
                                <h4 className="font-medium text-gray-900 dark:text-white">{review.user_name}</h4>
                                <p className="text-sm text-gray-500">
                                  {new Date(review.created_at).toLocaleDateString('en-IN', { 
                                    day: 'numeric', month: 'short', year: 'numeric' 
                                  })}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              <div className="flex items-center gap-1 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded">
                                <svg className="w-4 h-4 text-yellow-400 fill-yellow-400" viewBox="0 0 20 20">
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                                <span className="font-semibold text-green-700 dark:text-green-400">{review.overall_rating || review.rating}</span>
                              </div>
                              {/* Edit & Delete — only visible to review author */}
                              {isAuthenticated && user && review.student_id === user.id && (
                                <div className="flex items-center gap-1 ml-1">
                                  {/* Edit button */}
                                  <button
                                    onClick={() => editingReview?.id === review.id ? setEditingReview(null) : handleStartEdit(review)}
                                    className={`p-1.5 rounded-lg transition-colors ${editingReview?.id === review.id ? 'bg-indigo-100 text-indigo-600' : 'text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/30'}`}
                                    title="Edit your review"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                    </svg>
                                  </button>
                                  {/* Delete button */}
                                  <button
                                    onClick={() => handleDeleteReview(review.id)}
                                    disabled={deletingReviewId === review.id}
                                    className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50"
                                    title="Delete your review"
                                  >
                                    {deletingReviewId === review.id ? (
                                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                      </svg>
                                    ) : (
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                      </svg>
                                    )}
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                          <p className="text-gray-700 dark:text-gray-300 mb-3">{review.review_text || review.comment}</p>
                          <div className="flex items-center gap-4 text-sm">
                            <button className="flex items-center gap-1 text-gray-500 dark:text-gray-400 hover:text-indigo-600">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                              </svg>
                              Helpful ({review.helpful_count})
                            </button>
                          </div>

                          {/* Inline Edit Form */}
                          <AnimatePresence>
                            {editingReview?.id === review.id && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mt-4 pt-4 border-t border-indigo-100 dark:border-indigo-900/30 overflow-hidden"
                              >
                                <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 mb-3">✏️ Edit Your Review</p>

                                {/* Overall Rating */}
                                <div className="mb-4">
                                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Overall Rating *</label>
                                  <div className="flex items-center gap-1">
                                    {[1,2,3,4,5].map(star => (
                                      <button key={star} type="button" onClick={() => setEditingReview({ ...editingReview, rating: star })} className="p-0.5">
                                        <svg className={`w-7 h-7 ${star <= editingReview.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} viewBox="0 0 20 20">
                                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                        </svg>
                                      </button>
                                    ))}
                                    <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">
                                      {['','Poor','Fair','Good','Very Good','Excellent'][editingReview.rating]}
                                    </span>
                                  </div>
                                </div>

                                {/* Category Ratings */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                                  {[
                                    { key: 'cleanliness', label: 'Cleanliness', icon: '🧹' },
                                    { key: 'location', label: 'Location', icon: '📍' },
                                    { key: 'value', label: 'Value', icon: '💰' },
                                    { key: 'amenities', label: 'Amenities', icon: '🛋️' },
                                  ].map((cat) => (
                                    <div key={cat.key} className="text-center">
                                      <span className="text-lg">{cat.icon}</span>
                                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{cat.label}</p>
                                      <div className="flex justify-center gap-0.5">
                                        {[1,2,3,4,5].map(star => (
                                          <button key={star} type="button" onClick={() => setEditingReview({ ...editingReview, [cat.key]: star })} className="p-0.5">
                                            <svg className={`w-3.5 h-3.5 ${star <= (editingReview[cat.key as keyof typeof editingReview] as number) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} viewBox="0 0 20 20">
                                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                            </svg>
                                          </button>
                                        ))}
                                      </div>
                                    </div>
                                  ))}
                                </div>

                                {/* Comment */}
                                <textarea
                                  value={editingReview.comment}
                                  onChange={(e) => setEditingReview({ ...editingReview, comment: e.target.value })}
                                  rows={3}
                                  className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none dark:bg-gray-900 dark:text-white mb-3"
                                  placeholder="Update your experience..."
                                />

                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setEditingReview(null)}
                                    className="px-4 py-1.5 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-800"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="button"
                                    disabled={editingReview.rating === 0 || !editingReview.comment.trim() || editSubmitting}
                                    onClick={handleUpdateReview}
                                    className="px-5 py-1.5 text-sm bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                                  >
                                    {editSubmitting ? (
                                      <><svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>Saving...</>
                                    ) : 'Save Changes'}
                                  </button>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      ))}
                    </div>
                  ) : !reviewsLoading ? (
                    <div className="text-center py-8 bg-gray-50 dark:bg-gray-900 rounded-xl">
                      <div className="text-6xl mb-4">📝</div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No Reviews Yet</h3>
                      <p className="text-gray-500 mb-4">Be the first to share your experience!</p>
                      <button
                        onClick={handleWriteReviewClick}
                        className="px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700"
                      >
                        {isAuthenticated ? 'Write a Review' : 'Login to Review'}
                      </button>
                    </div>
                  ) : null}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-4 space-y-4">
              {/* Price Card */}
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-lg dark:shadow-gray-900/30">
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-3xl font-bold text-indigo-600">₹{property.min_rent.toLocaleString()}</span>
                  {property.max_rent !== property.min_rent && (
                    <span className="text-lg text-gray-400">- ₹{property.max_rent.toLocaleString()}</span>
                  )}
                  <span className="text-gray-500 dark:text-gray-400">/month</span>
                </div>

                <div className="space-y-3 mb-6 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500 dark:text-gray-400">Security Deposit</span>
                    <span className="font-medium text-gray-900 dark:text-white">₹{property.security_deposit?.toLocaleString()}</span>
                  </div>
                  {property.maintenance_charges > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">Maintenance</span>
                      <span className="font-medium text-gray-900 dark:text-white">₹{property.maintenance_charges}/month</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-500 dark:text-gray-400">Electricity</span>
                    <span className="font-medium capitalize text-gray-900 dark:text-white">{property.electricity_charges}</span>
                  </div>
                </div>

                <button
                  onClick={() => requireAuth(() => setShowInquiryModal(true))}
                  className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors mb-3"
                >
                  {isAuthenticated ? 'Send Inquiry' : 'Login to Send Inquiry'}
                </button>

                <div className="flex gap-3">
                  {property.owner?.phone && (
                  <a
                    href={`tel:${property.owner.phone}`}
                    className="flex-1 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <PhoneIcon /> Call
                  </a>
                  )}
                  {property.owner?.phone && (
                  <a
                    href={`https://wa.me/${property.owner.phone.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-3 bg-[#25D366] text-white font-semibold rounded-lg hover:bg-[#1fb855] transition-colors flex items-center justify-center gap-2"
                  >
                    <WhatsAppIcon /> WhatsApp
                  </a>
                  )}
                </div>
              </div>

              {/* Owner Card */}
              {property.owner && (
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Property Owner</h3>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-xl">
                      {property.owner.owner_name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white flex items-center gap-1">
                        {property.owner.owner_name}
                        {property.owner.is_verified && <span className="text-green-500"><VerifiedIcon /></span>}
                      </p>
                      <p className="text-gray-500 dark:text-gray-400 text-sm capitalize">{property.owner.owner_type}</p>
                    </div>
                  </div>
                  
                  {property.owner.rating > 0 && (
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-yellow-500"><StarIcon /></span>
                      <span className="font-medium text-gray-900 dark:text-white">{property.owner.rating}</span>
                      <span className="text-gray-400 dark:text-gray-500">({property.owner.total_reviews} reviews)</span>
                    </div>
                  )}

                  {property.owner.response_rate && (
                    <p className="text-gray-500 dark:text-gray-400 text-sm">
                      Response rate: <span className="font-medium text-green-600">{property.owner.response_rate}%</span>
                    </p>
                  )}

                  {property.owner.bio && (
                    <p className="text-gray-600 dark:text-gray-300 text-sm mt-3">{property.owner.bio}</p>
                  )}
                </div>
              )}

              {/* Safety Tips */}
              <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-4 border border-yellow-200 dark:border-yellow-800">
                <h4 className="font-semibold text-yellow-800 dark:text-yellow-300 mb-2">🔒 Safety Tips</h4>
                <ul className="text-yellow-700 dark:text-yellow-400 text-sm space-y-1">
                  <li>• Visit the property before making any payment</li>
                  <li>• Verify documents and ownership</li>
                  <li>• Get a proper rent agreement</li>
                  <li>• Don't share OTP or bank details</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Inquiry Modal */}
      <AnimatePresence>
        {showInquiryModal && property && (
          <InquiryModal property={property} onClose={() => setShowInquiryModal(false)} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default PropertyDetailPage;
