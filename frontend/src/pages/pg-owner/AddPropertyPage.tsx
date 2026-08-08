import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../config/apiBaseUrl';

// ───── Types ─────
interface RoomEntry {
  room_type: 'single' | 'sharing_2' | 'sharing_3' | 'sharing_4' | 'dormitory';
  count: number;
  rent_per_bed: number;
  is_ac: boolean;
  is_attached_bathroom: boolean;
  is_furnished: boolean;
  images: ImageEntry[];
}

interface ImageEntry {
  file: File;
  preview: string;
  type: string;
  caption: string;
}

interface AmenityItem {
  id: number;
  name: string;
  display_name: string;
  icon: string;
  category: string;
}

const ROOM_TYPE_LABELS: Record<string, { label: string; beds: number; icon: string }> = {
  single: { label: 'Single Room', beds: 1, icon: '🛏️' },
  sharing_2: { label: 'Double Sharing', beds: 2, icon: '🛏️🛏️' },
  sharing_3: { label: 'Triple Sharing', beds: 3, icon: '👥' },
  sharing_4: { label: 'Four Sharing', beds: 4, icon: '👨‍👩‍👦‍👦' },
  dormitory: { label: 'Dormitory (6 beds)', beds: 6, icon: '🏢' },
};

const STEPS = ['Basic Details', 'Rooms & Pricing', 'Amenities & Rules', 'Property Images'];

const AMENITY_CATEGORY_ICONS: Record<string, string> = {
  basic: '⚡', comfort: '🛋️', security: '🔒', food: '🍽️',
  study: '📚', entertainment: '🎮', parking: '🅿️', other: '📦',
};

// ───── Component ─────
const AddPropertyPage: React.FC = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [ownerId, setOwnerId] = useState<string | null>(null);
  const [loadingOwner, setLoadingOwner] = useState(true);
  const [ownerLookupError, setOwnerLookupError] = useState('');

  // Step 1 – Basic Details
  const [basic, setBasic] = useState({
    property_name: '',
    property_type: 'pg' as string,
    gender_preference: 'coed' as string,
    description: '',
    address_line1: '',
    locality: '',
    city: '',
    state: '',
    pincode: '',
    landmark: '',
    // Owner details
    owner_name: '',
    owner_phone: '',
    experience_years: '',
    // Nearby places
    nearby_colleges: '',
    nearby_metro: '',
    nearby_bus_stand: '',
    nearby_railway: '',
    google_maps_link: '',
    custom_nearby: '[]',
  });

  // Step 2 – Rooms
  const [rooms, setRooms] = useState<RoomEntry[]>([
    { room_type: 'single', count: 1, rent_per_bed: 0, is_ac: false, is_attached_bathroom: false, is_furnished: false, images: [] },
  ]);

  // Step 3 – Amenities + Rules
  const [amenityList, setAmenityList] = useState<Record<string, AmenityItem[]>>({});
  const [selectedAmenities, setSelectedAmenities] = useState<number[]>([]);
  const [rules, setRules] = useState({
    food_available: false,
    food_type: 'veg',
    meals_provided: { breakfast: false, lunch: false, dinner: false },
    food_charges: 0,
    gate_closing_time: '22:00',
    visitor_allowed: true,
    opposite_gender_allowed: false,
    security_deposit: 0,
    notice_period_days: 30,
    electricity_charges: 'extra' as string,
    water_charges: 'included' as string,
    maintenance_charges: 0,
  });

  // Step 4 – Property Images
  const [propertyImages, setPropertyImages] = useState<ImageEntry[]>([]);

  // ── Fetch owner id (auto-create if approved but missing) ──
  useEffect(() => {
    const fetchOwner = async () => {
      if (!user?.id || !token) return;

      setOwnerLookupError('');

      try {
        let isPgOwnerVerified = user.pgOwnerVerified === true;

        // Use a fresh profile snapshot so recently approved users are not blocked
        // by stale auth state in local storage.
        if (!isPgOwnerVerified) {
          try {
            const profileRes = await fetch(`${API_BASE_URL}/api/v1/auth/profile`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (profileRes.ok) {
              const profileData = await profileRes.json();
              isPgOwnerVerified = profileData?.data?.user?.pgOwnerVerified === true;
            }
          } catch {
            // Best-effort refresh only; fallback to current auth state.
          }
        }

        const ownerName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email || '';
        const params = isPgOwnerVerified
          ? `?name=${encodeURIComponent(ownerName)}&email=${encodeURIComponent(user.email || '')}&phone=${encodeURIComponent(user.phone || '')}`
          : '';
        const res = await fetch(`${API_BASE_URL}/api/v1/accommodation/owners/user/${user.id}${params}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) {
          if ([404, 502, 503, 504].includes(res.status)) {
            setOwnerLookupError('Accommodation service is temporarily unavailable. Please try again in a moment.');
          }
          setOwnerId(null);
          return;
        }

        if (res.ok) {
          const data = await res.json();
          setOwnerId(data?.data?.id || null);
        }
      } catch { /* ignore */ }
      setLoadingOwner(false);
    };
    fetchOwner();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.pgOwnerVerified, token]);

  // ── Fetch amenities ──
  useEffect(() => {
    const fetchAmenities = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/accommodation/amenities`);
        if (!res.ok) {
          if ([404, 502, 503, 504].includes(res.status)) {
            setError('Accommodation services are currently unavailable. Please retry in a moment.');
          }
          return;
        }

        const data = await res.json();
        setAmenityList(data?.data?.grouped || {});
      } catch { /* ignore */ }
    };
    fetchAmenities();
  }, []);

  // ── Cleanup image previews on unmount ──
  useEffect(() => {
    return () => {
      propertyImages.forEach(i => URL.revokeObjectURL(i.preview));
      rooms.forEach(r => r.images.forEach(i => URL.revokeObjectURL(i.preview)));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Room helpers ──
  const addRoom = () => {
    setRooms(prev => [
      ...prev,
      { room_type: 'single', count: 1, rent_per_bed: 0, is_ac: false, is_attached_bathroom: false, is_furnished: false, images: [] },
    ]);
  };

  const updateRoom = (idx: number, field: string, value: any) => {
    setRooms(prev => prev.map((r, i) => (i === idx ? { ...r, [field]: value } : r)));
  };

  const removeRoom = (idx: number) => {
    if (rooms.length <= 1) return;
    setRooms(prev => prev.filter((_, i) => i !== idx));
  };

  // ── Image helpers ──
  const addImages = (files: FileList, target: 'property' | number) => {
    const entries: ImageEntry[] = Array.from(files).map(file => ({
      file,
      preview: URL.createObjectURL(file),
      type: target === 'property' ? 'exterior' : 'room',
      caption: '',
    }));
    if (target === 'property') {
      setPropertyImages(prev => [...prev, ...entries]);
    } else {
      setRooms(prev =>
        prev.map((r, i) => (i === target ? { ...r, images: [...r.images, ...entries] } : r))
      );
    }
  };

  const removeImage = (target: 'property' | number, imgIdx: number) => {
    if (target === 'property') {
      setPropertyImages(prev => {
        URL.revokeObjectURL(prev[imgIdx].preview);
        return prev.filter((_, i) => i !== imgIdx);
      });
    } else {
      setRooms(prev =>
        prev.map((r, i) => {
          if (i !== target) return r;
          URL.revokeObjectURL(r.images[imgIdx].preview);
          return { ...r, images: r.images.filter((_, j) => j !== imgIdx) };
        })
      );
    }
  };

  // ── Validation ──
  const validateStep = (): string | null => {
    if (step === 0) {
      if (!basic.property_name.trim()) return 'Property name is required';
      if (!basic.owner_name.trim()) return 'Owner name is required';
      if (!basic.owner_phone.trim()) return 'Contact number is required';
      if (basic.owner_phone.trim().length < 10) return 'Please enter a valid 10-digit phone number';
      if (!basic.address_line1.trim()) return 'Address is required';
      if (!basic.city.trim()) return 'City is required';
      if (!basic.state.trim()) return 'State is required';
      if (!basic.pincode.trim()) return 'Pincode is required';
    }
    if (step === 1) {
      for (let i = 0; i < rooms.length; i++) {
        if (!rooms[i].rent_per_bed || rooms[i].rent_per_bed <= 0) return `Room ${i + 1}: Rent per bed is required`;
        if (!rooms[i].count || rooms[i].count <= 0) return `Room ${i + 1}: Number of rooms must be at least 1`;
      }
    }
    return null;
  };

  const nextStep = () => {
    const err = validateStep();
    if (err) { setError(err); return; }
    setError('');
    setStep(s => Math.min(s + 1, STEPS.length - 1));
  };

  const prevStep = () => { setError(''); setStep(s => Math.max(s - 1, 0)); };

  // ── Convert File → base64 ──
  const fileToBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  // ── Submit ──
  const handleSubmit = async () => {
    const err = validateStep();
    if (err) { setError(err); return; }
    if (!ownerId) { setError('Owner profile not found. Please complete onboarding first.'); return; }

    setSaving(true);
    setError('');

    try {
      // 0. Update owner profile with name, phone, experience
      if (basic.owner_name || basic.owner_phone) {
        try {
          await fetch(`${API_BASE_URL}/api/v1/accommodation/owners/${ownerId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({
              owner_name: basic.owner_name || undefined,
              phone: basic.owner_phone || undefined,
              bio: basic.experience_years ? `${basic.experience_years} years of experience in PG management` : undefined,
            }),
          });
        } catch { /* best-effort owner update */ }
      }

      // 1. Upload property images
      let uploadedPropertyImages: { url: string; type: string; caption: string }[] = [];
      if (propertyImages.length > 0) {
        const base64Images = await Promise.all(
          propertyImages.map(async img => ({
            url: await fileToBase64(img.file),
            type: img.type,
            caption: img.caption,
          }))
        );
        const uploadRes = await fetch(`${API_BASE_URL}/api/v1/accommodation/upload/images`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ images: base64Images }),
        });
        if (!uploadRes.ok) {
          setError('Failed to upload property images. Please try with smaller or fewer images.');
          setSaving(false);
          return;
        }
        const uploadData = await uploadRes.json();
        if (!uploadData.success) {
          setError(uploadData.message || 'Failed to upload property images.');
          setSaving(false);
          return;
        }
        uploadedPropertyImages = uploadData.data.images;
      }

      // 2. Calculate pricing from rooms
      const rents = rooms.map(r => r.rent_per_bed);
      const minRent = Math.min(...rents);
      const maxRent = Math.max(...rents);
      const totalRooms = rooms.reduce((sum, r) => sum + r.count, 0);
      const totalBeds = rooms.reduce((sum, r) => sum + r.count * ROOM_TYPE_LABELS[r.room_type].beds, 0);

      // 3. Create property
      // Build nearby_colleges JSON array
      const nearbyColleges = basic.nearby_colleges.trim()
        ? basic.nearby_colleges.split(',').map((c: string) => c.trim()).filter(Boolean)
        : [];

      // Build custom nearby places and merge into highlights/description
      let customNearbyEntries: { place: string; distance: string }[] = [];
      try { customNearbyEntries = JSON.parse(basic.custom_nearby || '[]'); } catch { /* ignore */ }
      const customNearbyFormatted = customNearbyEntries
        .filter(e => e.place.trim())
        .map(e => `${e.place.trim()}${e.distance.trim() ? ' - ' + e.distance.trim() : ''}`);
      
      // Add custom nearby to nearby_colleges array for storage
      const allNearby = [...nearbyColleges, ...customNearbyFormatted];
      const nearbyCollegesFinal = allNearby.length > 0 ? allNearby : undefined;

      const propertyBody = {
        owner_id: ownerId,
        property_name: basic.property_name,
        property_type: basic.property_type,
        gender_preference: basic.gender_preference,
        description: basic.description,
        address_line1: basic.address_line1,
        locality: basic.locality,
        city: basic.city,
        state: basic.state,
        pincode: basic.pincode,
        landmark: basic.landmark,
        // Nearby places
        nearby_colleges: nearbyCollegesFinal,
        nearby_metro: basic.nearby_metro || undefined,
        nearby_bus_stand: basic.nearby_bus_stand || undefined,
        nearby_railway: basic.nearby_railway || undefined,
        google_maps_link: basic.google_maps_link || undefined,
        min_rent: minRent,
        max_rent: maxRent,
        total_rooms: totalRooms,
        available_rooms: totalRooms,
        total_beds: totalBeds,
        available_beds: totalBeds,
        total_floors: 1,
        security_deposit: rules.security_deposit,
        maintenance_charges: rules.maintenance_charges,
        electricity_charges: rules.electricity_charges,
        water_charges: rules.water_charges,
        notice_period_days: rules.notice_period_days,
        gate_closing_time: rules.gate_closing_time ? `${rules.gate_closing_time}:00` : undefined,
        visitor_allowed: rules.visitor_allowed,
        opposite_gender_allowed: rules.opposite_gender_allowed,
        food_available: rules.food_available,
        food_type: rules.food_type,
        meals_provided: rules.food_available ? rules.meals_provided : undefined,
        food_charges: rules.food_available ? rules.food_charges : 0,
        amenities: selectedAmenities,
      };

      const propRes = await fetch(`${API_BASE_URL}/api/v1/accommodation/properties`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(propertyBody),
      });
      const propData = await propRes.json();

      if (!propData.success) {
        setError(propData.message || 'Failed to create property');
        setSaving(false);
        return;
      }

      const propertyId = propData.data?.id;

      // 4. Create rooms
      let roomErrors: string[] = [];
      for (const room of rooms) {
        // Upload room images first
        let roomImageUrls: string[] = [];
        if (room.images.length > 0) {
          const base64Imgs = await Promise.all(
            room.images.map(async img => ({
              url: await fileToBase64(img.file),
              type: 'room',
              caption: img.caption,
            }))
          );
          try {
            const roomUploadRes = await fetch(`${API_BASE_URL}/api/v1/accommodation/upload/images`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
              body: JSON.stringify({ images: base64Imgs }),
            });
            if (roomUploadRes.ok) {
              const roomUploadData = await roomUploadRes.json();
              if (roomUploadData.success) {
                roomImageUrls = roomUploadData.data.images.map((img: any) => img.url);
              }
            }
          } catch { /* continue without room images */ }
        }

        // Create N rooms of this type
        for (let i = 0; i < room.count; i++) {
          try {
            const roomRes = await fetch(`${API_BASE_URL}/api/v1/accommodation/rooms`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
              body: JSON.stringify({
                property_id: propertyId,
                room_number: `${room.room_type.toUpperCase()}-${i + 1}`,
                room_type: room.room_type,
                total_beds: ROOM_TYPE_LABELS[room.room_type].beds,
                available_beds: ROOM_TYPE_LABELS[room.room_type].beds,
                rent_per_bed: room.rent_per_bed,
                is_ac: room.is_ac,
                is_attached_bathroom: room.is_attached_bathroom,
                is_furnished: room.is_furnished,
                images: roomImageUrls,
              }),
            });
            if (!roomRes.ok) {
              const errData = await roomRes.json().catch(() => null);
              roomErrors.push(`${room.room_type} room ${i + 1}: ${errData?.message || 'creation failed'}`);
            }
          } catch {
            roomErrors.push(`${room.room_type} room ${i + 1}: network error`);
          }
        }
      }

      if (roomErrors.length > 0) {
        console.warn('Some rooms failed to create:', roomErrors);
      }

      // 5. Link property images (save image records for the property)
      if (uploadedPropertyImages.length > 0) {
        // The property images need to be saved as PropertyImage records
        // Check if there's an endpoint for that, otherwise they're already uploaded
        // For now the uploaded URLs can be stored via the property update
        await fetch(`${API_BASE_URL}/api/v1/accommodation/properties/${propertyId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            highlights: uploadedPropertyImages.map(img => img.url),
          }),
        });
      }

      // Success – redirect
      navigate('/pg-owner/properties');
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  // ── Loading state ──
  if (loadingOwner) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t dark:border-gray-700-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (ownerLookupError) {
    return (
      <div className="p-6 max-w-2xl mx-auto text-center">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-12">
          <span className="text-5xl mb-4 block">⚠️</span>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Service Temporarily Unavailable</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">{ownerLookupError}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!ownerId) {
    return (
      <div className="p-6 max-w-2xl mx-auto text-center">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-12">
          <span className="text-5xl mb-4 block">🚫</span>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Owner Profile Not Found</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Please complete your PG Owner onboarding before adding a property.</p>
          <Link to="/pg-owner/onboarding" className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium">
            Complete Onboarding
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link to="/pg-owner/properties" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors">
          <svg className="w-5 h-5 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Add New Property</h1>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
        {STEPS.map((label, i) => (
          <React.Fragment key={label}>
            {i > 0 && <div className={`flex-shrink-0 h-0.5 w-8 ${i <= step ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-600'}`} />}
            <button
              onClick={() => { if (i < step) setStep(i); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                i === step ? 'bg-indigo-600 text-white' : i < step ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 dark:bg-indigo-900/40 dark:text-indigo-300' : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 dark:bg-gray-700 dark:text-gray-400'
              }`}
            >
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                i === step ? 'bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400' : i < step ? 'bg-indigo-600 text-white' : 'bg-gray-300 text-gray-600 dark:text-gray-400 dark:bg-gray-600 dark:text-gray-300'
              }`}>{i < step ? '✓' : i + 1}</span>
              {label}
            </button>
          </React.Fragment>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border dark:border-gray-700 border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300 text-sm font-medium">
          {error}
        </div>
      )}

      {/* Step Content */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
        {step === 0 && <StepBasicDetails basic={basic} setBasic={setBasic} />}
        {step === 1 && (
          <StepRooms
            rooms={rooms}
            updateRoom={updateRoom}
            addRoom={addRoom}
            removeRoom={removeRoom}
            addImages={addImages}
            removeImage={removeImage}
          />
        )}
        {step === 2 && (
          <StepAmenities
            amenityList={amenityList}
            selectedAmenities={selectedAmenities}
            setSelectedAmenities={setSelectedAmenities}
            rules={rules}
            setRules={setRules}
          />
        )}
        {step === 3 && (
          <StepImages
            images={propertyImages}
            addImages={(files) => addImages(files, 'property')}
            removeImage={(idx) => removeImage('property', idx)}
            updateImageType={(idx, type) => setPropertyImages(prev => prev.map((img, i) => i === idx ? { ...img, type } : img))}
          />
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-6">
        <button
          onClick={prevStep}
          disabled={step === 0}
          className="px-6 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 disabled:opacity-40 font-medium"
        >
          ← Back
        </button>

        {step < STEPS.length - 1 ? (
          <button onClick={nextStep} className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium">
            Next →
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="px-8 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 font-medium flex items-center gap-2"
          >
            {saving && <div className="w-4 h-4 border-2 border-white border-t dark:border-gray-700-transparent rounded-full animate-spin" />}
            {saving ? 'Creating Property...' : '✓ Create Property'}
          </button>
        )}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════
// STEP 1 – Basic Details
// ═══════════════════════════════════════
const StepBasicDetails: React.FC<{ basic: any; setBasic: (fn: any) => void }> = ({ basic, setBasic }) => {
  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setBasic((prev: any) => ({ ...prev, [field]: e.target.value }));

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Property Information</h2>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Property Name *</label>
        <input type="text" value={basic.property_name} onChange={set('property_name')} placeholder="e.g. Sunrise PG for Boys" className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Property Type</label>
          <select value={basic.property_type} onChange={set('property_type')} title="Property Type" className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white">
            <option value="pg">PG (Paying Guest)</option>
            <option value="hostel">Hostel</option>
            <option value="apartment">Apartment</option>
            <option value="flat">Flat</option>
            <option value="room">Room</option>
            <option value="shared_room">Shared Room</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Gender Preference</label>
          <select value={basic.gender_preference} onChange={set('gender_preference')} title="Gender Preference" className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white">
            <option value="male">Boys Only</option>
            <option value="female">Girls Only</option>
            <option value="coed">Co-Ed (Both)</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
        <textarea rows={3} value={basic.description} onChange={set('description')} placeholder="Describe your property, facilities, and surrounding area..." className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
      </div>

      <hr className="border-gray-200 dark:border-gray-700" />
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">👤 Owner Details</h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Owner Name *</label>
          <input type="text" value={basic.owner_name} onChange={set('owner_name')} placeholder="e.g. Raushan Kumar" className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Contact Number *</label>
          <input type="tel" value={basic.owner_phone} onChange={set('owner_phone')} placeholder="e.g. 9876543210" maxLength={10} className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Experience (Years)</label>
          <input type="number" min={0} max={50} value={basic.experience_years} onChange={set('experience_years')} placeholder="e.g. 5" className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
        </div>
      </div>

      <hr className="border-gray-200 dark:border-gray-700" />
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">📍 Address</h2>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Address Line 1 *</label>
        <input type="text" value={basic.address_line1} onChange={set('address_line1')} placeholder="House/Building number, Street name" className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Locality / Area</label>
          <input type="text" value={basic.locality} onChange={set('locality')} placeholder="e.g. Koramangala" className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Landmark</label>
          <input type="text" value={basic.landmark} onChange={set('landmark')} placeholder="Near any famous place" className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">City *</label>
          <input type="text" value={basic.city} onChange={set('city')} placeholder="e.g. Bangalore" className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">State *</label>
          <input type="text" value={basic.state} onChange={set('state')} placeholder="e.g. Karnataka" className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Pincode *</label>
          <input type="text" value={basic.pincode} onChange={set('pincode')} placeholder="6-digit pincode" maxLength={6} className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white" />
        </div>
      </div>

      <hr className="border-gray-200 dark:border-gray-700" />
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">🗺️ Nearby Places & Distances</h2>
      <p className="text-sm text-gray-500 dark:text-gray-400">Help students know how far your PG is from important places. This builds trust and helps them decide!</p>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nearby Universities / Colleges</label>
        <input type="text" value={basic.nearby_colleges} onChange={set('nearby_colleges')} placeholder="e.g. LPU - 2km, CT University - 5km (comma separated)" className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
        <p className="text-xs text-gray-400 mt-1">Separate multiple entries with commas</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nearest Metro Station</label>
          <input type="text" value={basic.nearby_metro} onChange={set('nearby_metro')} placeholder="e.g. Phagwara Metro - 1km" className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nearest Bus Stand</label>
          <input type="text" value={basic.nearby_bus_stand} onChange={set('nearby_bus_stand')} placeholder="e.g. Phagwara Bus Stand - 3km" className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nearest Railway Station</label>
          <input type="text" value={basic.nearby_railway} onChange={set('nearby_railway')} placeholder="e.g. Phagwara Jn - 4km" className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Google Maps Link</label>
        <input type="url" value={basic.google_maps_link} onChange={set('google_maps_link')} placeholder="Paste your Google Maps location link" className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
      </div>

      {/* Custom Nearby Places */}
      <CustomNearbyPlaces basic={basic} setBasic={setBasic} />
    </div>
  );
};

// ═══════════════════════════════════════
// Custom Nearby Places Sub-component
// ═══════════════════════════════════════
const CustomNearbyPlaces: React.FC<{ basic: any; setBasic: (fn: any) => void }> = ({ basic, setBasic }) => {
  const entries: { place: string; distance: string }[] = (() => {
    try { return JSON.parse(basic.custom_nearby || '[]'); } catch { return []; }
  })();

  const updateEntries = (newEntries: { place: string; distance: string }[]) => {
    setBasic((prev: any) => ({ ...prev, custom_nearby: JSON.stringify(newEntries) }));
  };

  const addEntry = () => {
    updateEntries([...entries, { place: '', distance: '' }]);
  };

  const removeEntry = (idx: number) => {
    updateEntries(entries.filter((_, i) => i !== idx));
  };

  const updateEntry = (idx: number, field: 'place' | 'distance', value: string) => {
    updateEntries(entries.map((e, i) => i === idx ? { ...e, [field]: value } : e));
  };

  return (
    <div className="mt-4 space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          📌 Other Nearby Places
        </label>
        <button
          type="button"
          onClick={addEntry}
          className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 dark:text-indigo-300 flex items-center gap-1 transition"
        >
          + Add Place
        </button>
      </div>
      {entries.length === 0 && (
        <p className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400">No custom places added. Click "Add Place" to add places like Hospital, Market, Shopping Mall, etc.</p>
      )}
      {entries.map((entry, idx) => (
        <div key={idx} className="flex items-center gap-3">
          <input
            type="text"
            value={entry.place}
            onChange={e => updateEntry(idx, 'place', e.target.value)}
            placeholder="e.g. City Hospital, D-Mart, Park"
            className="flex-1 px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
          />
          <input
            type="text"
            value={entry.distance}
            onChange={e => updateEntry(idx, 'distance', e.target.value)}
            placeholder="e.g. 500m, 2km"
            className="w-28 px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
          />
          <button
            type="button"
            onClick={() => removeEntry(idx)}
            className="p-2 text-red-400 hover:text-red-600 dark:hover:text-red-300 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 dark:hover:bg-red-900/20 rounded-lg transition"
            title="Remove"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
};

// ═══════════════════════════════════════
// STEP 2 – Rooms & Pricing
// ═══════════════════════════════════════
const StepRooms: React.FC<{
  rooms: RoomEntry[];
  updateRoom: (idx: number, field: string, value: any) => void;
  addRoom: () => void;
  removeRoom: (idx: number) => void;
  addImages: (files: FileList, target: number) => void;
  removeImage: (target: number, imgIdx: number) => void;
}> = ({ rooms, updateRoom, addRoom, removeRoom, addImages, removeImage }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Room Configuration</h2>
        <button onClick={addRoom} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700">
          + Add Room Type
        </button>
      </div>
      <p className="text-sm text-gray-500 dark:text-gray-400">Define the types of rooms available, pricing, and upload photos for each.</p>

      {rooms.map((room, idx) => (
        <RoomCard
          key={idx}
          room={room}
          index={idx}
          total={rooms.length}
          updateRoom={updateRoom}
          removeRoom={removeRoom}
          addImages={addImages}
          removeImage={removeImage}
        />
      ))}
    </div>
  );
};

const RoomCard: React.FC<{
  room: RoomEntry;
  index: number;
  total: number;
  updateRoom: (idx: number, field: string, value: any) => void;
  removeRoom: (idx: number) => void;
  addImages: (files: FileList, target: number) => void;
  removeImage: (target: number, imgIdx: number) => void;
}> = ({ room, index, total, updateRoom, removeRoom, addImages, removeImage }) => {
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div className="border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl p-5 space-y-4 bg-gray-50 dark:bg-gray-900/50">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 dark:text-white">
          {ROOM_TYPE_LABELS[room.room_type]?.icon} Room Type {index + 1}
        </h3>
        {total > 1 && (
          <button onClick={() => removeRoom(index)} className="text-red-500 hover:text-red-700 dark:hover:text-red-300 dark:text-red-300 text-sm font-medium">
            Remove
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Room Type *</label>
          <select
            value={room.room_type}
            onChange={e => updateRoom(index, 'room_type', e.target.value)}
            title="Room Type"
            className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white"
          >
            {Object.entries(ROOM_TYPE_LABELS).map(([val, { label }]) => (
              <option key={val} value={val}>{label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Number of Rooms *</label>
          <input
            type="number" min={1} value={room.count}
            onChange={e => updateRoom(index, 'count', parseInt(e.target.value) || 1)}
            placeholder="How many rooms of this type"
            className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Rent/Bed (₹/month) *</label>
          <input
            type="number" min={0} value={room.rent_per_bed || ''}
            onChange={e => updateRoom(index, 'rent_per_bed', parseInt(e.target.value) || 0)}
            placeholder="e.g. 5000"
            className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white"
          />
        </div>
      </div>

      {/* Amenity toggles */}
      <div className="flex flex-wrap gap-3">
        {[
          { key: 'is_ac', label: '❄️ AC' },
          { key: 'is_attached_bathroom', label: '🚿 Attached Bathroom' },
          { key: 'is_furnished', label: '🛋️ Furnished' },
        ].map(({ key, label }) => (
          <label key={key} className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={(room as any)[key]}
              onChange={e => updateRoom(index, key, e.target.checked)}
              className="w-4 h-4 text-indigo-600 dark:text-indigo-400 rounded border-gray-300 dark:border-gray-600"
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">{label}</span>
          </label>
        ))}
      </div>

      {/* Room Images */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Room Photos</label>
        <div className="flex flex-wrap gap-3">
          {room.images.map((img, imgIdx) => (
            <div key={imgIdx} className="relative w-24 h-24 rounded-lg overflow-hidden border dark:border-gray-700 border-gray-200 dark:border-gray-600 group">
              <img src={img.preview} alt="Room" className="w-full h-full object-cover" />
              <button
                onClick={() => removeImage(index, imgIdx)}
                className="absolute top-1 right-1 w-5 h-5 bg-red-600 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
              >×</button>
            </div>
          ))}
          <button
            onClick={() => fileRef.current?.click()}
            className="w-24 h-24 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex flex-col items-center justify-center text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400 hover:border-indigo-400 transition-colors"
          >
            <span className="text-2xl">+</span>
            <span className="text-xs">Photo</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            title="Upload room photos"
            onChange={e => e.target.files && addImages(e.target.files, index)}
          />
        </div>
      </div>

      {/* Summary */}
      <div className="text-sm text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 rounded-lg p-3">
        {room.count} room{room.count > 1 ? 's' : ''} × {ROOM_TYPE_LABELS[room.room_type].beds} bed{ROOM_TYPE_LABELS[room.room_type].beds > 1 ? 's' : ''} = <strong className="text-gray-900 dark:text-white">{room.count * ROOM_TYPE_LABELS[room.room_type].beds} total beds</strong> at ₹{room.rent_per_bed.toLocaleString()}/bed/month
      </div>
    </div>
  );
};

// ═══════════════════════════════════════
// STEP 3 – Amenities & Rules
// ═══════════════════════════════════════
const StepAmenities: React.FC<{
  amenityList: Record<string, AmenityItem[]>;
  selectedAmenities: number[];
  setSelectedAmenities: React.Dispatch<React.SetStateAction<number[]>>;
  rules: any;
  setRules: (fn: any) => void;
}> = ({ amenityList, selectedAmenities, setSelectedAmenities, rules, setRules }) => {
  const toggleAmenity = (id: number) => {
    setSelectedAmenities(prev => prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]);
  };

  const setRule = (field: string, value: any) => setRules((prev: any) => ({ ...prev, [field]: value }));

  // Fallback amenities when DB table is empty
  const FALLBACK_AMENITIES: Record<string, AmenityItem[]> = {
    basic: [
      { id: 1001, name: 'wifi', display_name: 'WiFi / Internet', icon: 'wifi', category: 'basic' },
      { id: 1002, name: 'power_backup', display_name: 'Power Backup', icon: 'zap', category: 'basic' },
      { id: 1003, name: 'water_supply', display_name: '24x7 Water Supply', icon: 'droplet', category: 'basic' },
      { id: 1004, name: 'geyser', display_name: 'Geyser / Hot Water', icon: 'thermometer', category: 'basic' },
      { id: 1005, name: 'washing_machine', display_name: 'Washing Machine', icon: 'shirt', category: 'basic' },
      { id: 1006, name: 'iron', display_name: 'Iron / Ironing Board', icon: 'iron', category: 'basic' },
      { id: 1007, name: 'ro_water', display_name: 'RO Drinking Water', icon: 'glass-water', category: 'basic' },
    ],
    comfort: [
      { id: 1010, name: 'ac', display_name: 'Air Conditioning', icon: 'snowflake', category: 'comfort' },
      { id: 1011, name: 'fan', display_name: 'Ceiling Fan', icon: 'fan', category: 'comfort' },
      { id: 1012, name: 'cooler', display_name: 'Air Cooler', icon: 'wind', category: 'comfort' },
      { id: 1013, name: 'attached_bathroom', display_name: 'Attached Bathroom', icon: 'bath', category: 'comfort' },
      { id: 1014, name: 'furnished', display_name: 'Fully Furnished', icon: 'sofa', category: 'comfort' },
      { id: 1015, name: 'wardrobe', display_name: 'Wardrobe / Almirah', icon: 'archive', category: 'comfort' },
      { id: 1016, name: 'study_table', display_name: 'Study Table & Chair', icon: 'square', category: 'comfort' },
      { id: 1017, name: 'bed_with_mattress', display_name: 'Bed with Mattress', icon: 'bed', category: 'comfort' },
      { id: 1020, name: 'balcony', display_name: 'Balcony', icon: 'door-open', category: 'comfort' },
    ],
    security: [
      { id: 1021, name: 'cctv', display_name: 'CCTV Surveillance', icon: 'camera', category: 'security' },
      { id: 1022, name: 'security_guard', display_name: 'Security Guard', icon: 'shield', category: 'security' },
      { id: 1023, name: 'biometric', display_name: 'Biometric Entry', icon: 'fingerprint', category: 'security' },
      { id: 1024, name: 'fire_safety', display_name: 'Fire Safety', icon: 'flame', category: 'security' },
    ],
    food: [
      { id: 1026, name: 'mess_facility', display_name: 'Mess / Dining', icon: 'utensils', category: 'food' },
      { id: 1027, name: 'kitchen_access', display_name: 'Kitchen Access', icon: 'chef-hat', category: 'food' },
      { id: 1028, name: 'tiffin_service', display_name: 'Tiffin Service', icon: 'box', category: 'food' },
      { id: 1029, name: 'refrigerator', display_name: 'Refrigerator', icon: 'refrigerator', category: 'food' },
    ],
    study: [
      { id: 1032, name: 'study_room', display_name: 'Study Room', icon: 'book', category: 'study' },
      { id: 1033, name: 'library', display_name: 'Library', icon: 'library', category: 'study' },
    ],
    entertainment: [
      { id: 1035, name: 'tv', display_name: 'TV / Common Room', icon: 'tv', category: 'entertainment' },
      { id: 1036, name: 'gym', display_name: 'Gym / Fitness', icon: 'dumbbell', category: 'entertainment' },
      { id: 1037, name: 'indoor_games', display_name: 'Indoor Games', icon: 'gamepad', category: 'entertainment' },
      { id: 1038, name: 'terrace', display_name: 'Terrace Access', icon: 'mountain', category: 'entertainment' },
    ],
    parking: [
      { id: 1039, name: 'two_wheeler_parking', display_name: 'Two Wheeler Parking', icon: 'bike', category: 'parking' },
      { id: 1040, name: 'four_wheeler_parking', display_name: 'Car Parking', icon: 'car', category: 'parking' },
    ],
    other: [
      { id: 1042, name: 'housekeeping', display_name: 'Housekeeping', icon: 'sparkles', category: 'other' },
      { id: 1043, name: 'laundry', display_name: 'Laundry Service', icon: 'shirt', category: 'other' },
      { id: 1044, name: 'elevator', display_name: 'Elevator / Lift', icon: 'arrow-up-down', category: 'other' },
    ],
  };

  // Use API amenities if available, otherwise use fallback
  const displayAmenities = Object.keys(amenityList).length > 0 ? amenityList : FALLBACK_AMENITIES;

  return (
    <div className="space-y-8">
      {/* Amenities */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Amenities</h2>
        {Object.keys(displayAmenities).length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-sm">Loading amenities...</p>
        ) : (
          <div className="space-y-5">
            {Object.entries(displayAmenities).map(([category, items]) => (
              <div key={category}>
                <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-2">
                  {AMENITY_CATEGORY_ICONS[category] || '📦'} {category}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(items as AmenityItem[]).map(amenity => (
                    <button
                      key={amenity.id}
                      onClick={() => toggleAmenity(amenity.id)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium border dark:border-gray-700 transition-colors ${
                        selectedAmenities.includes(amenity.id)
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-indigo-400'
                      }`}
                    >
                      {amenity.display_name || amenity.name}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Food */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Food & Meals</h2>
        <label className="flex items-center gap-3 mb-4 cursor-pointer">
          <input type="checkbox" checked={rules.food_available} onChange={e => setRule('food_available', e.target.checked)} className="w-4 h-4 text-indigo-600 dark:text-indigo-400 rounded" />
          <span className="text-gray-700 dark:text-gray-300 font-medium">Food / Meals Available</span>
        </label>
        {rules.food_available && (
          <div className="ml-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Food Type</label>
                <select value={rules.food_type} onChange={e => setRule('food_type', e.target.value)} title="Food Type" className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white">
                  <option value="veg">Vegetarian</option>
                  <option value="non_veg">Non-Vegetarian</option>
                  <option value="both">Both</option>
                  <option value="jain">Jain</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Monthly Food Charges (₹)</label>
                <input type="number" min={0} value={rules.food_charges || ''} onChange={e => setRule('food_charges', parseInt(e.target.value) || 0)} placeholder="e.g. 3000" className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white" />
              </div>
            </div>
            <div className="flex flex-wrap gap-4">
              {['breakfast', 'lunch', 'dinner'].map(meal => (
                <label key={meal} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rules.meals_provided[meal]}
                    onChange={e => setRule('meals_provided', { ...rules.meals_provided, [meal]: e.target.checked })}
                    className="w-4 h-4 text-indigo-600 dark:text-indigo-400 rounded"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">{meal}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Charges */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Charges & Deposits</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Security Deposit (₹)</label>
            <input type="number" min={0} value={rules.security_deposit || ''} onChange={e => setRule('security_deposit', parseInt(e.target.value) || 0)} placeholder="e.g. 10000" className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Maintenance Charges (₹/month)</label>
            <input type="number" min={0} value={rules.maintenance_charges || ''} onChange={e => setRule('maintenance_charges', parseInt(e.target.value) || 0)} placeholder="e.g. 500" className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Electricity Charges</label>
            <select value={rules.electricity_charges} onChange={e => setRule('electricity_charges', e.target.value)} title="Electricity Charges" className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white">
              <option value="included">Included in Rent</option>
              <option value="extra">Extra (As per usage)</option>
              <option value="fixed">Fixed Amount</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Water Charges</label>
            <select value={rules.water_charges} onChange={e => setRule('water_charges', e.target.value)} title="Water Charges" className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white">
              <option value="included">Included in Rent</option>
              <option value="extra">Extra</option>
            </select>
          </div>
        </div>
      </div>

      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Rules */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Rules & Timings</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Gate Closing Time</label>
            <input type="time" value={rules.gate_closing_time} onChange={e => setRule('gate_closing_time', e.target.value)} title="Gate Closing Time" className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Notice Period (days)</label>
            <input type="number" min={0} value={rules.notice_period_days} onChange={e => setRule('notice_period_days', parseInt(e.target.value) || 0)} placeholder="e.g. 30" className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white" />
          </div>
        </div>
        <div className="flex flex-wrap gap-6 mt-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={rules.visitor_allowed} onChange={e => setRule('visitor_allowed', e.target.checked)} className="w-4 h-4 text-indigo-600 dark:text-indigo-400 rounded" />
            <span className="text-sm text-gray-700 dark:text-gray-300">Visitors Allowed</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={rules.opposite_gender_allowed} onChange={e => setRule('opposite_gender_allowed', e.target.checked)} className="w-4 h-4 text-indigo-600 dark:text-indigo-400 rounded" />
            <span className="text-sm text-gray-700 dark:text-gray-300">Opposite Gender Visitors Allowed</span>
          </label>
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════
// STEP 4 – Property Images
// ═══════════════════════════════════════
const StepImages: React.FC<{
  images: ImageEntry[];
  addImages: (files: FileList) => void;
  removeImage: (idx: number) => void;
  updateImageType: (idx: number, type: string) => void;
}> = ({ images, addImages, removeImage, updateImageType }) => {
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">Property Photos</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Upload photos of the exterior, common areas, entrance, etc. Room photos can be added in Step 2.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {images.map((img, idx) => (
          <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border dark:border-gray-700 border-gray-200 dark:border-gray-600 group">
            <img src={img.preview} alt={`Property ${idx + 1}`} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <button
                onClick={() => removeImage(idx)}
                className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-sm font-medium"
              >
                Remove
              </button>
            </div>
            <select
              value={img.type}
              onChange={e => {
                const newType = e.target.value;
                updateImageType(idx, newType);
              }}
              title="Image type"
              className="absolute bottom-2 left-2 right-2 text-xs bg-white dark:bg-gray-800/90 dark:bg-gray-800/90 rounded px-2 py-1 border-0"
            >
              <option value="exterior">Exterior</option>
              <option value="common_area">Common Area</option>
              <option value="entrance">Entrance</option>
              <option value="kitchen">Kitchen</option>
              <option value="bathroom">Bathroom</option>
              <option value="terrace">Terrace</option>
              <option value="other">Other</option>
            </select>
          </div>
        ))}

        {/* Upload button */}
        <button
          onClick={() => fileRef.current?.click()}
          className="aspect-square border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400 hover:border-indigo-400 transition-colors cursor-pointer"
        >
          <span className="text-4xl mb-1">📷</span>
          <span className="text-sm font-medium">Add Photos</span>
          <span className="text-xs mt-1">JPG, PNG</span>
        </button>
        <input
          ref={fileRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          title="Upload property photos"
          onChange={e => e.target.files && addImages(e.target.files)}
        />
      </div>

      {images.length === 0 && (
        <div className="text-center py-8 text-gray-400">
          <span className="text-5xl block mb-3">🏠</span>
          <p>No property photos added yet. Click the button above to upload.</p>
        </div>
      )}

      {images.length > 0 && (
        <p className="text-sm text-gray-500 dark:text-gray-400">{images.length} photo{images.length !== 1 ? 's' : ''} added</p>
      )}
    </div>
  );
};

export default AddPropertyPage;
