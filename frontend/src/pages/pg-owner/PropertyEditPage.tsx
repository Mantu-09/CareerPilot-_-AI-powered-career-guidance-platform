import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Save,
  Building2,
  MapPin,
  Users,
  Bed,
  Loader2,
  AlertCircle,
  CheckCircle,
  Camera,
  Trash2,
  Upload,
  ImagePlus,
  RefreshCw
} from 'lucide-react';
import RoomManagement from '../../components/accommodation/RoomManagement';
import { API_BASE_URL } from '../../config/apiBaseUrl';



interface Property {
  id: string;
  name: string;
  property_type: string;
  accommodation_type: string;
  description: string;
  address: string;
  locality: string;
  city: string;
  state: string;
  pincode: string;
  total_beds: number;
  available_beds: number;
  price_min: number;
  price_max: number;
  is_verified: boolean;
  status: string;
  amenities: string[];
  photos: string[];
  gate_closing_time: string;
  visitor_allowed: boolean;
  visitor_timing: string;
  opposite_gender_allowed: boolean;
}

const PropertyEditPage: React.FC = () => {
  const { propertyId } = useParams<{ propertyId: string }>();
  
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'details' | 'amenities' | 'photos' | 'rooms' | 'pricing'>('details');
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [deletingPhoto, setDeletingPhoto] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    if (propertyId) {
      fetchProperty();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [propertyId]);

  const safeFetch = async (url: string, options?: RequestInit) => {
    const res = await fetch(url, options);
    const text = await res.text();
    try {
      return JSON.parse(text);
    } catch {
      // Render returned HTML (502 cold-start page)
      if (res.status === 502 || text.includes('<!DOCTYPE')) {
        throw new Error('SERVICE_WAKING');
      }
      throw new Error(`Invalid response: ${text.substring(0, 100)}`);
    }
  };

  const fetchProperty = async (isRetry = false) => {
    try {
      if (isRetry) setRetrying(true); else setLoading(true);
      setError(null);

      // Try up to 3 times with increasing delays for cold-start
      let data: any = null;
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          data = await safeFetch(`${API_BASE_URL}/api/v1/accommodation/properties/${propertyId}`);
          break;
        } catch (e: any) {
          if (e.message === 'SERVICE_WAKING' && attempt < 3) {
            await new Promise(r => setTimeout(r, attempt * 5000));
            continue;
          }
          throw e;
        }
      }
      
      if (data?.success) {
        const p = data.data.property;
        setProperty({
          id: p.id,
          name: p.property_name || '',
          property_type: p.property_type || 'pg',
          accommodation_type: p.gender_preference || 'boys',
          description: p.description || '',
          address: p.address_line1 || '',
          locality: p.locality || '',
          city: p.city || '',
          state: p.state || '',
          pincode: p.pincode || '',
          total_beds: p.total_beds || 0,
          available_beds: p.available_beds || 0,
          price_min: parseFloat(p.min_rent) || 0,
          price_max: parseFloat(p.max_rent) || 0,
          is_verified: p.is_verified || false,
          status: p.status || 'active',
          amenities: p.amenities?.map((a: any) => a.name) || [],
          photos: (() => {
            try {
              const h = typeof p.highlights === 'string' ? JSON.parse(p.highlights) : p.highlights;
              return Array.isArray(h) ? h.filter((u: string) => typeof u === 'string' && u.startsWith('http')) : [];
            } catch { return []; }
          })(),
          gate_closing_time: p.gate_closing_time ? p.gate_closing_time.substring(0, 5) : '',
          visitor_allowed: p.visitor_allowed || false,
          visitor_timing: p.visitor_timing || '',
          opposite_gender_allowed: p.opposite_gender_allowed || false,
        });
      } else {
        setError(data?.message || 'Failed to load property');
      }
    } catch (err: any) {
      console.error('Error fetching property:', err);
      if (err.message === 'SERVICE_WAKING') {
        setError('Server is starting up. Please click "Retry" or wait a moment.');
      } else {
        setError('Failed to load property. The server may be temporarily unavailable.');
      }
    } finally {
      setLoading(false);
      setRetrying(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const target = e.target;
    const name = target.name;
    const value = target.type === 'checkbox' ? (target as HTMLInputElement).checked : target.value;
    setProperty(prev => prev ? { ...prev, [name]: value } : null);
  };

  const handleSave = async () => {
    if (!property) return;
    
    setSaving(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      // Map frontend state to backend column names
      const payload: Record<string, any> = {
        property_name:           property.name,
        property_type:           property.property_type,
        gender_preference:       property.accommodation_type,
        description:             property.description,
        address_line1:           property.address,
        locality:                property.locality,
        city:                    property.city,
        state:                   property.state,
        pincode:                 property.pincode,
        gate_closing_time:       property.gate_closing_time || null,
        visitor_allowed:         property.visitor_allowed,
        visitor_timing:          property.visitor_timing || null,
        opposite_gender_allowed: property.opposite_gender_allowed,
        // Send amenity names array — backend now handles both names and IDs
        amenities:               property.amenities,
      };

      const response = await fetch(`${API_BASE_URL}/api/v1/accommodation/properties/${propertyId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Property updated successfully!');
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError(data.message || 'Failed to update property');
      }
    } catch (err) {
      console.error('Error saving property:', err);
      setError('Failed to save property');
    } finally {
      setSaving(false);
    }
  };

  // ─── Photo Handlers ──────────────────────────────────────────────────
  const savePhotos = async (newPhotos: string[]) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_BASE_URL}/api/v1/accommodation/properties/${propertyId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ highlights: newPhotos })
      });
      setProperty(prev => prev ? { ...prev, photos: newPhotos } : null);
    } catch (err) {
      console.error('Error saving photos:', err);
      throw err;
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !property) return;
    setUploadingPhotos(true);
    setError(null);
    try {
      const base64Images: { url: string; type: string }[] = [];
      for (const file of Array.from(files)) {
        const reader = new FileReader();
        const base64 = await new Promise<string>((resolve) => {
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
        base64Images.push({ url: base64, type: 'property' });
      }
      const uploadRes = await fetch(`${API_BASE_URL}/api/v1/accommodation/upload/images`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ images: base64Images })
      });
      const uploadData = await uploadRes.json();
      if (uploadData.success) {
        const newUrls = uploadData.data.images.map((img: any) => img.url);
        const updated = [...property.photos, ...newUrls];
        await savePhotos(updated);
        setSuccess(`${newUrls.length} photo(s) uploaded!`);
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError(uploadData.message || 'Upload failed');
      }
    } catch (err) {
      setError('Failed to upload photos');
    } finally {
      setUploadingPhotos(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeletePhoto = async (index: number) => {
    if (!property) return;
    setDeletingPhoto(index);
    try {
      const updated = property.photos.filter((_, i) => i !== index);
      await savePhotos(updated);
      setSuccess('Photo removed!');
      setTimeout(() => setSuccess(null), 2000);
    } catch {
      setError('Failed to remove photo');
    } finally {
      setDeletingPhoto(null);
    }
  };

  const handleReplacePhoto = async (index: number, file: File) => {
    if (!property) return;
    setDeletingPhoto(index);
    try {
      const reader = new FileReader();
      const base64 = await new Promise<string>((resolve) => {
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });
      const uploadRes = await fetch(`${API_BASE_URL}/api/v1/accommodation/upload/images`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ images: [{ url: base64, type: 'property' }] })
      });
      const uploadData = await uploadRes.json();
      if (uploadData.success && uploadData.data.images[0]) {
        const updated = [...property.photos];
        updated[index] = uploadData.data.images[0].url;
        await savePhotos(updated);
        setSuccess('Photo replaced!');
        setTimeout(() => setSuccess(null), 2000);
      }
    } catch {
      setError('Failed to replace photo');
    } finally {
      setDeletingPhoto(null);
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600 dark:text-indigo-400" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="p-6">
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl">
          <AlertCircle className="w-12 h-12 mx-auto text-red-500 mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            {error ? 'Unable to Load Property' : 'Property Not Found'}
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            {error || "The property you're looking for doesn't exist."}
          </p>
          <div className="mt-4 flex items-center justify-center gap-3">
            {error && (
              <button
                onClick={() => fetchProperty(true)}
                disabled={retrying}
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
              >
                {retrying ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                {retrying ? 'Retrying...' : 'Retry'}
              </button>
            )}
            <Link to="/pg-owner/properties" className="inline-block text-indigo-600 dark:text-indigo-400 hover:underline">
              ← Back to Properties
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'details', label: 'Property Details', icon: Building2 },
    { id: 'amenities', label: 'Amenities', icon: CheckCircle },
    { id: 'photos', label: 'Photos', icon: Camera },
    { id: 'rooms', label: 'Room Management', icon: Bed },
    { id: 'pricing', label: 'Pricing & Settings', icon: Users }
  ];

  // Full amenities master list - names MUST match exactly what is in the 'amenities' DB table
  const AMENITY_GROUPS = [
    {
      label: '🛏️ Basic Facilities',
      items: [
        { name: 'wifi',             label: 'WiFi / Internet' },
        { name: 'power_backup',     label: 'Power Backup / Inverter' },
        { name: 'water_supply',     label: '24x7 Water Supply' },
        { name: 'geyser',           label: 'Geyser / Hot Water' },
        { name: 'washing_machine',  label: 'Washing Machine' },
        { name: 'fridge',           label: 'Refrigerator' },
        { name: 'tv',               label: 'TV' },
        { name: 'microwave',        label: 'Microwave' },
        { name: 'iron',             label: 'Iron' },
        { name: 'housekeeping',     label: 'Housekeeping' },
        { name: 'laundry_service',  label: 'Laundry Service' },
        { name: 'lift',             label: 'Lift / Elevator' },
      ]
    },
    {
      label: '🛋️ Comfort & Furnishing',
      items: [
        { name: 'ac',               label: 'Air Conditioning' },
        { name: 'cooler',           label: 'Air Cooler' },
        { name: 'fan',              label: 'Ceiling Fan' },
        { name: 'attached_bathroom',label: 'Attached Bathroom' },
        { name: 'attached_balcony', label: 'Attached Balcony' },
        { name: 'furnished',        label: 'Fully Furnished' },
        { name: 'wardrobe',         label: 'Wardrobe' },
        { name: 'study_table',      label: 'Study Table & Chair' },
        { name: 'bed',              label: 'Bed with Mattress' },
      ]
    },
    {
      label: '🍽️ Food & Dining',
      items: [
        { name: 'breakfast',        label: 'Breakfast Included' },
        { name: 'lunch',            label: 'Lunch Included' },
        { name: 'dinner',           label: 'Dinner Included' },
        { name: 'kitchen_access',   label: 'Kitchen Access' },
        { name: 'mess_facility',    label: 'Mess Facility' },
        { name: 'ro_water',         label: 'RO Drinking Water' },
      ]
    },
    {
      label: '🔒 Security',
      items: [
        { name: 'cctv',             label: 'CCTV Surveillance' },
        { name: 'security_guard',   label: 'Security Guard' },
        { name: 'biometric_entry',  label: 'Biometric Entry' },
        { name: 'fire_safety',      label: 'Fire Safety' },
        { name: 'first_aid',        label: 'First Aid Kit' },
      ]
    },
    {
      label: '📚 Study & Work',
      items: [
        { name: 'study_room',       label: 'Study Room' },
        { name: 'reading_area',     label: 'Reading Area' },
        { name: 'library',          label: 'Library' },
        { name: 'quiet_hours',      label: 'Quiet Hours Policy' },
      ]
    },
    {
      label: '🏃 Recreation & Other',
      items: [
        { name: 'gym',                  label: 'Gym / Fitness' },
        { name: 'indoor_games',         label: 'Indoor Games' },
        { name: 'common_room',          label: 'Common Room / Lounge' },
        { name: 'rooftop_access',       label: 'Rooftop / Terrace Access' },
        { name: 'garden',               label: 'Garden Area' },
        { name: 'two_wheeler_parking',  label: 'Two-Wheeler Parking' },
        { name: 'four_wheeler_parking', label: 'Car Parking' },
        { name: 'covered_parking',      label: 'Covered Parking' },
        { name: 'wheelchair_access',    label: 'Wheelchair Accessible' },
        { name: 'pet_friendly',         label: 'Pet Friendly' },
      ]
    },
  ];

  const toggleAmenity = (name: string) => {
    setProperty(prev => {
      if (!prev) return prev;
      const has = prev.amenities.includes(name);
      return {
        ...prev,
        amenities: has
          ? prev.amenities.filter(a => a !== name)
          : [...prev.amenities, name]
      };
    });
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link
            to="/pg-owner/properties"
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{property.name}</h1>
            <p className="text-gray-500 dark:text-gray-400 flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              {property.locality}, {property.city}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {property.is_verified && (
            <span className="flex items-center gap-1 px-3 py-1 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 rounded-lg text-sm">
              <CheckCircle className="w-4 h-4" />
              Verified
            </span>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Changes
          </button>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg flex items-center gap-2"
        >
          <AlertCircle className="w-5 h-5" />
          {error}
        </motion.div>
      )}
      {success && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-lg flex items-center gap-2"
        >
          <CheckCircle className="w-5 h-5" />
          {success}
        </motion.div>
      )}

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="border-b dark:border-gray-700">
          <div className="flex">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors border-b dark:border-gray-700-2 ${
                  activeTab === tab.id
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30/50'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6">
          {/* Property Details Tab */}
          {activeTab === 'details' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Property Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={property.name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Enter property name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Property Type
                  </label>
                  <select
                    name="property_type"
                    value={property.property_type}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    title="Property Type"
                  >
                    <option value="pg">PG</option>
                    <option value="hostel">Hostel</option>
                    <option value="apartment">Apartment</option>
                    <option value="independent_house">Independent House</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <textarea
                  name="description"
                  value={property.description || ''}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="Describe your property..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Address
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={property.address || ''}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Full address"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Locality
                  </label>
                  <input
                    type="text"
                    name="locality"
                    value={property.locality || ''}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Area/Locality"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={property.city || ''}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="City"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    name="state"
                    value={property.state || ''}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="State"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Pincode
                  </label>
                  <input
                    type="text"
                    name="pincode"
                    value={property.pincode || ''}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="6-digit pincode"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Accommodation Type
                </label>
                <select
                  name="accommodation_type"
                  value={property.accommodation_type || 'boys'}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  title="Accommodation Type"
                >
                  <option value="boys">Boys Only</option>
                  <option value="girls">Girls Only</option>
                  <option value="co-ed">Co-Ed</option>
                </select>
              </div>

              {/* House Rules Section */}
              <div className="bg-gray-50 dark:bg-gray-800/50 p-6 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">House Rules</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Gate Closing Time
                    </label>
                    <input
                      type="time"
                      name="gate_closing_time"
                      value={property.gate_closing_time}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="e.g. 22:00"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-3 cursor-pointer mt-7">
                      <input
                        type="checkbox"
                        name="opposite_gender_allowed"
                        checked={property.opposite_gender_allowed}
                        onChange={handleInputChange}
                        className="w-5 h-5 text-indigo-600 dark:text-indigo-400 border-gray-300 dark:border-gray-600 rounded focus:ring-indigo-500"
                      />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Allow Opposite Gender (in common areas)
                      </span>
                    </label>
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t dark:border-gray-700 border-gray-200 dark:border-gray-700">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      name="visitor_allowed"
                      checked={property.visitor_allowed}
                      onChange={handleInputChange}
                      className="w-5 h-5 text-indigo-600 dark:text-indigo-400 border-gray-300 dark:border-gray-600 rounded focus:ring-indigo-500"
                    />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Visitors Allowed
                    </span>
                  </label>

                  {property.visitor_allowed && (
                    <div className="pl-8 transition-all">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Visitor Timings
                      </label>
                      <input
                        type="text"
                        name="visitor_timing"
                        value={property.visitor_timing}
                        onChange={handleInputChange}
                        className="w-full md:w-1/2 px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        placeholder="e.g., 10:00 AM to 8:00 PM"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ─── Amenities Tab ─────────────────────────────────────── */}
          {activeTab === 'amenities' && (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Amenities & Facilities</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                    {property.amenities.length} selected — click to toggle
                  </p>
                </div>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 text-sm font-medium"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Amenities
                </button>
              </div>

              {AMENITY_GROUPS.map(group => (
                <div key={group.label}>
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">{group.label}</h4>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map(item => {
                      const active = property.amenities.includes(item.name);
                      return (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() => toggleAmenity(item.name)}
                          className={`px-3 py-1.5 rounded-full border dark:border-gray-700 text-sm font-medium transition-all ${
                            active
                              ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                              : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400'
                          }`}
                        >
                          {active ? '✓ ' : ''}{item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Currently selected summary */}
              {property.amenities.length > 0 && (
                <div className="bg-indigo-50 dark:bg-indigo-900/20 border dark:border-gray-700 border-indigo-200 dark:border-indigo-800 rounded-xl p-4">
                  <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-400 mb-2">Selected ({property.amenities.length}):</p>
                  <div className="flex flex-wrap gap-2">
                    {property.amenities.map(name => (
                      <span
                        key={name}
                        className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-100 dark:bg-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs rounded-full"
                      >
                        {name.replace(/_/g, ' ')}
                        <button onClick={() => toggleAmenity(name)} className="ml-1 hover:text-red-500">&times;</button>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Photos Tab */}
          {activeTab === 'photos' && (
            <div className="space-y-6">
              {/* Upload Area */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Property Photos</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {property.photos.length} photo{property.photos.length !== 1 ? 's' : ''} uploaded. Upload high-quality images to attract tenants.
                  </p>
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingPhotos}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                >
                  {uploadingPhotos ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
                  {uploadingPhotos ? 'Uploading...' : 'Add Photos'}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </div>

              {/* Photo Grid */}
              {property.photos.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {property.photos.map((url, index) => (
                    <motion.div
                      key={`${url}-${index}`}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="relative group rounded-xl overflow-hidden border-2 border-gray-200 dark:border-gray-700 aspect-[4/3]"
                    >
                      <img src={url} alt={`Property image ${index + 1}`} className="w-full h-full object-cover" />

                      {/* Overlay with actions */}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all duration-200 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                        {/* Replace button */}
                        <label className="p-2 bg-white dark:bg-gray-800/90 rounded-lg cursor-pointer hover:bg-white dark:bg-gray-800 transition-colors" title="Replace photo">
                          <RefreshCw className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleReplacePhoto(index, file);
                            }}
                          />
                        </label>
                        {/* Delete button */}
                        <button
                          onClick={() => handleDeletePhoto(index)}
                          className="p-2 bg-red-500/90 rounded-lg hover:bg-red-600 transition-colors"
                          title="Delete photo"
                        >
                          <Trash2 className="w-5 h-5 text-white" />
                        </button>
                      </div>

                      {/* Loading overlay */}
                      {deletingPhoto === index && (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                          <Loader2 className="w-6 h-6 text-white animate-spin" />
                        </div>
                      )}

                      {/* Photo number badge */}
                      <div className="absolute top-2 left-2 px-2 py-0.5 bg-black/60 text-white text-xs rounded-md">
                        {index + 1}
                      </div>
                    </motion.div>
                  ))}

                  {/* Add more card */}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingPhotos}
                    className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 aspect-[4/3] hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30/50 dark:hover:bg-indigo-900/20 transition-colors"
                  >
                    <Upload className="w-8 h-8 text-gray-400" />
                    <span className="text-sm text-gray-500 dark:text-gray-400">Add More</span>
                  </button>
                </div>
              ) : (
                /* Empty State */
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingPhotos}
                  className="w-full py-16 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30/30 dark:hover:bg-indigo-900/10 transition-all flex flex-col items-center gap-3"
                >
                  <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                    <Camera className="w-8 h-8 text-gray-400" />
                  </div>
                  <div className="text-center">
                    <p className="font-medium text-gray-700 dark:text-gray-300">No photos uploaded yet</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Click to upload property photos (JPG, PNG, WebP)</p>
                  </div>
                </button>
              )}

              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border dark:border-gray-700 border-blue-200 dark:border-blue-800">
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  💡 <strong>Tips:</strong> Upload clear, well-lit photos. Show rooms, bathrooms, common areas, and the building exterior. Hover over any photo to replace or delete it.
                </p>
              </div>
            </div>
          )}

          {/* Rooms Tab */}
          {activeTab === 'rooms' && (
            <RoomManagement 
              propertyId={propertyId!}
              onRoomsChange={(rooms) => {
                // Update property summary when rooms change
                const totalBeds = rooms.reduce((sum, r) => sum + r.total_beds, 0);
                const availableBeds = rooms.reduce((sum, r) => sum + r.available_beds, 0);
                setProperty(prev => prev ? { ...prev, total_beds: totalBeds, available_beds: availableBeds } : null);
              }}
            />
          )}

          {/* Pricing Tab */}
          {activeTab === 'pricing' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Minimum Price (₹/month)
                  </label>
                  <input
                    type="number"
                    name="price_min"
                    value={property.price_min || ''}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="e.g., 5000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Maximum Price (₹/month)
                  </label>
                  <input
                    type="number"
                    name="price_max"
                    value={property.price_max || ''}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="e.g., 15000"
                  />
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Bed Availability Summary</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border dark:border-gray-700">
                    <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">{property.total_beds}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Total Beds</p>
                  </div>
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border dark:border-gray-700">
                    <p className="text-3xl font-bold text-green-600 dark:text-green-400">{property.available_beds}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Available Beds</p>
                  </div>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
                  💡 Bed counts are automatically calculated from the rooms you add in the Room Management tab.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Property Status
                </label>
                <select
                  name="status"
                  value={property.status || 'active'}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  title="Property Status"
                >
                  <option value="active">Active - Visible to students</option>
                  <option value="inactive">Inactive - Hidden from search</option>
                  <option value="full">Full - No beds available</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PropertyEditPage;
