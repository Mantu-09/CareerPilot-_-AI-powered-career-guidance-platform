import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  User,
  Home,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Loader2,
  Wifi,
  Car,
  UtensilsCrossed,
  Dumbbell,
  Shield,
  Droplets,
  Wind,
  Tv,
  WashingMachine,
  MapPin,
  Trash2,
  Plus
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../config/apiBaseUrl';

interface FormData {
  // Owner Info
  firstName: string;
  lastName: string;
  phone: string;
  ownerAadhar: string;
  ownerPan: string;
  experience: string;
  // PG Details
  pgName: string;
  pgType: 'boys' | 'girls' | 'co-ed';
  propertyType: 'apartment' | 'pg' | 'villa' | 'hostel';
  address: string;
  city: string;
  state: string;
  pincode: string;
  landmark: string;
  totalRooms: string;
  availableRooms: string;
  // Amenities
  amenities: string[];
  foodIncluded: boolean;
  mealTypes: string[];
  roomTypes: string[];
  // Pricing
  priceRangeMin: string;
  priceRangeMax: string;
  bio: string;
  rules: string[];
  nearbyPlaces: { name: string; distance: string }[];
}

const AMENITIES = [
  { id: 'wifi', label: 'WiFi', icon: Wifi },
  { id: 'parking', label: 'Parking', icon: Car },
  { id: 'food', label: 'Food/Mess', icon: UtensilsCrossed },
  { id: 'gym', label: 'Gym', icon: Dumbbell },
  { id: 'security', label: '24/7 Security', icon: Shield },
  { id: 'water', label: 'Hot Water', icon: Droplets },
  { id: 'ac', label: 'AC', icon: Wind },
  { id: 'tv', label: 'TV/Common Room', icon: Tv },
  { id: 'laundry', label: 'Laundry', icon: WashingMachine },
];

const ROOM_TYPES = [
  'Single Room',
  'Double Sharing',
  'Triple Sharing',
  'Four Sharing',
  'Dormitory'
];

const MEAL_TYPES = [
  'Breakfast',
  'Lunch',
  'Dinner',
  'All Meals'
];

const STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Chandigarh'
];

const PGOwnerOnboarding: React.FC = () => {
  const navigate = useNavigate();
  const { user, token, updateUser } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    ownerAadhar: '',
    ownerPan: '',
    experience: '',
    pgName: '',
    pgType: 'boys',
    propertyType: 'apartment',
    address: '',
    city: '',
    state: '',
    pincode: '',
    landmark: '',
    totalRooms: '',
    availableRooms: '',
    amenities: [],
    foodIncluded: false,
    mealTypes: [],
    roomTypes: [],
    priceRangeMin: '',
    priceRangeMax: '',
    bio: '',
    rules: [],
    nearbyPlaces: [],
  });

  const steps = [
    { id: 1, title: 'Owner Info', icon: User },
    { id: 2, title: 'Property Details', icon: Building2 },
    { id: 3, title: 'Amenities & Pricing', icon: Home },
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const toggleAmenity = (amenityId: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenityId)
        ? prev.amenities.filter(a => a !== amenityId)
        : [...prev.amenities, amenityId]
    }));
  };

  const toggleRoomType = (roomType: string) => {
    setFormData(prev => ({
      ...prev,
      roomTypes: prev.roomTypes.includes(roomType)
        ? prev.roomTypes.filter(r => r !== roomType)
        : [...prev.roomTypes, roomType]
    }));
  };

  const toggleMealType = (mealType: string) => {
    setFormData(prev => ({
      ...prev,
      mealTypes: prev.mealTypes.includes(mealType)
        ? prev.mealTypes.filter(m => m !== mealType)
        : [...prev.mealTypes, mealType]
    }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/pg-owner-application`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          experience: parseInt(formData.experience) || 0,
          totalRooms: parseInt(formData.totalRooms) || 0,
          availableRooms: parseInt(formData.availableRooms) || 0,
          priceRangeMin: parseFloat(formData.priceRangeMin) || 0,
          priceRangeMax: parseFloat(formData.priceRangeMax) || 0,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(true);
        if (data.data?.user) {
          updateUser(data.data.user);
        }
        setTimeout(() => {
          navigate('/pg-owner');
        }, 3000);
      } else {
        setError(data.message || 'Failed to submit application');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => {
    if (currentStep < 3) setCurrentStep(currentStep + 1);
    else handleSubmit();
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 p-8 max-w-md text-center">
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900/40 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Application Submitted!</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Thank you for applying to list your PG/Hostel on CareerPilot. Our team will review your application and verify your property within 2-3 business days.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Redirecting to your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl flex items-center justify-center">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-gray-900 dark:text-white">PG Owner Registration</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">List your property on CareerPilot</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/pg-owner')}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div className={`flex items-center gap-2 ${
                currentStep >= step.id ? 'text-orange-600 dark:text-orange-400' : 'text-gray-400 dark:text-gray-500 dark:text-gray-400'
              }`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  currentStep >= step.id 
                    ? 'bg-orange-600 text-white' 
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                }`}>
                  {currentStep > step.id ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    <step.icon className="w-5 h-5" />
                  )}
                </div>
                <span className="hidden sm:block font-medium">{step.title}</span>
              </div>
              {index < steps.length - 1 && (
                <div className={`w-12 sm:w-24 h-1 mx-2 rounded ${
                  currentStep > step.id ? 'bg-orange-600' : 'bg-gray-200 dark:bg-gray-700'
                }`} />
              )}
            </div>
          ))}
        </div>

        {/* Form Content */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 p-6 md:p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/30 border dark:border-gray-700 border-red-200 dark:border-red-800 rounded-xl flex items-center gap-3 text-red-700 dark:text-red-300">
              <AlertCircle className="w-5 h-5" />
              {error}
            </div>
          )}

          {/* Step 1: Owner Info */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Owner Information</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">First Name *</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Last Name *</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Years of Experience</label>
                  <input
                    type="number"
                    name="experience"
                    value={formData.experience}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Aadhar Number *</label>
                  <input
                    type="text"
                    name="ownerAadhar"
                    value={formData.ownerAadhar}
                    onChange={handleInputChange}
                    maxLength={12}
                    placeholder="XXXX XXXX XXXX"
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">PAN Number (Optional)</label>
                  <input
                    type="text"
                    name="ownerPan"
                    value={formData.ownerPan}
                    onChange={handleInputChange}
                    maxLength={10}
                    placeholder="ABCDE1234F"
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Property Details */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Property Details</h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">PG/Hostel Name *</label>
                <input
                  type="text"
                  name="pgName"
                  value={formData.pgName}
                  onChange={handleInputChange}
                  placeholder="e.g., Sunshine PG for Boys"
                  className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">PG Type *</label>
                  <select
                    name="pgType"
                    value={formData.pgType}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  >
                    <option value="boys">Boys Only</option>
                    <option value="girls">Girls Only</option>
                    <option value="co-ed">Co-ed (Mixed)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Property Type *</label>
                  <select
                    name="propertyType"
                    value={formData.propertyType}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  >
                    <option value="apartment">Apartment</option>
                    <option value="pg">PG</option>
                    <option value="villa">Villa</option>
                    <option value="hostel">Hostel</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Full Address *</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Enter complete address with building name, street, etc."
                  className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">City *</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">State *</label>
                  <select
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    required
                  >
                    <option value="">Select State</option>
                    {STATES.map(state => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Pincode *</label>
                  <input
                    type="text"
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleInputChange}
                    maxLength={6}
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Landmark</label>
                  <input
                    type="text"
                    name="landmark"
                    value={formData.landmark}
                    onChange={handleInputChange}
                    placeholder="e.g., Near Metro Station"
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Total Rooms *</label>
                  <input
                    type="number"
                    name="totalRooms"
                    value={formData.totalRooms}
                    onChange={handleInputChange}
                    min="1"
                    placeholder="e.g., 20"
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Available Rooms *</label>
                  <input
                    type="number"
                    name="availableRooms"
                    value={formData.availableRooms}
                    onChange={handleInputChange}
                    min="0"
                    max={formData.totalRooms || undefined}
                    placeholder="e.g., 5"
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              {/* Nearby Places */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  Distance from Nearby Places
                </label>
                <div className="space-y-3">
                  {formData.nearbyPlaces.map((place, index) => (
                    <div key={index} className="flex gap-3 items-center">
                      <input
                        type="text"
                        value={place.name}
                        onChange={(e) => {
                          const updated = [...formData.nearbyPlaces];
                          updated[index] = { ...updated[index], name: e.target.value };
                          setFormData(prev => ({ ...prev, nearbyPlaces: updated }));
                        }}
                        placeholder="e.g., Punjab University"
                        className="flex-1 px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      />
                      <input
                        type="text"
                        value={place.distance}
                        onChange={(e) => {
                          const updated = [...formData.nearbyPlaces];
                          updated[index] = { ...updated[index], distance: e.target.value };
                          setFormData(prev => ({ ...prev, nearbyPlaces: updated }));
                        }}
                        placeholder="e.g., 2 km"
                        className="w-32 px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setFormData(prev => ({
                            ...prev,
                            nearbyPlaces: prev.nearbyPlaces.filter((_, i) => i !== index)
                          }));
                        }}
                        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setFormData(prev => ({
                        ...prev,
                        nearbyPlaces: [...prev.nearbyPlaces, { name: '', distance: '' }]
                      }));
                    }}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-orange-600 dark:text-orange-400 border dark:border-gray-700 border-orange-300 dark:border-orange-700 rounded-xl hover:bg-orange-50 dark:hover:bg-orange-900/30 dark:bg-orange-900/30 dark:hover:bg-orange-900/20 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Add Nearby Place
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Amenities & Pricing */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Amenities & Pricing</h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Amenities (Select all that apply)</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {AMENITIES.map((amenity) => (
                    <button
                      key={amenity.id}
                      type="button"
                      onClick={() => toggleAmenity(amenity.id)}
                      className={`flex items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                        formData.amenities.includes(amenity.id)
                          ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:border-gray-600'
                      }`}
                    >
                      <amenity.icon className="w-5 h-5" />
                      <span className="text-sm font-medium">{amenity.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Room Types Available</label>
                <div className="flex flex-wrap gap-2">
                  {ROOM_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => toggleRoomType(type)}
                      className={`px-4 py-2 rounded-full border-2 text-sm font-medium transition-all ${
                        formData.roomTypes.includes(type)
                          ? 'border-orange-500 bg-orange-500 text-white'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:border-gray-600'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="foodIncluded"
                    checked={formData.foodIncluded}
                    onChange={handleInputChange}
                    className="w-5 h-5 text-orange-600 dark:text-orange-400 border-gray-300 dark:border-gray-600 rounded focus:ring-orange-500"
                  />
                  <span className="font-medium text-gray-700 dark:text-gray-300">Food/Meals Included</span>
                </label>
              </div>

              {formData.foodIncluded && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Meal Types</label>
                  <div className="flex flex-wrap gap-2">
                    {MEAL_TYPES.map((meal) => (
                      <button
                        key={meal}
                        type="button"
                        onClick={() => toggleMealType(meal)}
                        className={`px-4 py-2 rounded-full border-2 text-sm font-medium transition-all ${
                          formData.mealTypes.includes(meal)
                            ? 'border-orange-500 bg-orange-500 text-white'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:border-gray-600'
                        }`}
                      >
                        {meal}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Minimum Rent (₹/month) *</label>
                  <input
                    type="number"
                    name="priceRangeMin"
                    value={formData.priceRangeMin}
                    onChange={handleInputChange}
                    placeholder="e.g., 5000"
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Maximum Rent (₹/month) *</label>
                  <input
                    type="number"
                    name="priceRangeMax"
                    value={formData.priceRangeMax}
                    onChange={handleInputChange}
                    placeholder="e.g., 12000"
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description *</label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  rows={4}
                  placeholder="Describe your PG/Hostel, its features, and what makes it special..."
                  className="w-full px-4 py-3 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8 pt-6 border-t dark:border-gray-700 border-gray-200 dark:border-gray-700">
            <button
              onClick={prevStep}
              disabled={currentStep === 1}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
                currentStep === 1
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700'
              }`}
            >
              <ArrowLeft className="w-5 h-5" />
              Previous
            </button>

            <button
              onClick={nextStep}
              disabled={isSubmitting}
              className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-orange-500 to-amber-600 text-white rounded-xl font-medium hover:from-orange-600 hover:to-amber-700 transition-all shadow-lg dark:shadow-gray-900/30 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Submitting...
                </>
              ) : currentStep === 3 ? (
                <>
                  Submit Application
                  <CheckCircle className="w-5 h-5" />
                </>
              ) : (
                <>
                  Next
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PGOwnerOnboarding;
