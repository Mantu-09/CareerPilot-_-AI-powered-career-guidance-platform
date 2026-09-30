import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Trash2,
  Eye,
  Home,
  MapPin,
  IndianRupee,
  Check,
  X,
  Star,
  RefreshCw,
  Phone,
  Mail,
  Calendar,
  UserCheck,
  Settings,
  Plus,
  Upload,
  Building2,
  Edit,
} from 'lucide-react';
import { API_BASE_URL, ACCOM_API_BASE_URL } from '../../config/apiBaseUrl';

interface Property {
  id: string;
  title: string;
  type: 'pg' | 'hostel' | 'flat' | 'room';
  propertyType: 'boys' | 'girls' | 'coed';
  address: string;
  city: string;
  state: string;
  pincode: string;
  rent: number;
  deposit: number;
  amenities: string[];
  images: string[];
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  rating: number;
  reviewCount: number;
  capacity: number;
  occupancy: number;
  isVerified: boolean;
  isFeatured: boolean;
  status: 'active' | 'inactive' | 'pending' | 'rejected';
  createdAt: string;
  // Database field name variants (snake_case)
  property_name?: string;
  owner_name?: string;
  owner_phone?: string;
  owner_email?: string;
  address_line1?: string;
  min_rent?: number;
  max_rent?: number;
  total_beds?: number;
  total_reviews?: number;
  gender_preference?: string;
  room_types?: string;
}

interface Booking {
  id: string;
  propertyId: string;
  propertyTitle: string;
  userId: string;
  userName: string;
  userPhone: string;
  checkInDate: string;
  duration: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  amount: number;
  createdAt: string;
}

interface OwnerApplication {
  id: string;
  name: string;
  email: string;
  phone: string;
  businessName: string;
  propertiesCount: number;
  documents: string[];
  status: 'pending' | 'approved' | 'rejected';
  appliedAt: string;
}

interface AccommodationStats {
  totalProperties: number;
  activeListings: number;
  pendingApprovals: number;
  totalBookings: number;
  totalRevenue: number;
  occupancyRate: number;
  ownerApplications: number;
}



// Image type for property photos
interface PropertyImage {
  id: string;
  file?: File;
  preview: string;
  type: 'exterior' | 'room' | 'bathroom' | 'kitchen' | 'balcony' | 'common_area' | 'other';
  caption: string;
}

// Image type options
const IMAGE_TYPE_OPTIONS = [
  { value: 'exterior', label: 'Exterior/Building', icon: '🏠' },
  { value: 'room', label: 'Room/Bedroom', icon: '🛏️' },
  { value: 'bathroom', label: 'Bathroom', icon: '🚿' },
  { value: 'kitchen', label: 'Kitchen', icon: '🍳' },
  { value: 'balcony', label: 'Balcony', icon: '🌇' },
  { value: 'common_area', label: 'Common Area', icon: '🛋️' },
  { value: 'other', label: 'Other', icon: '📷' },
];

// Initial form state for new property
const initialPropertyForm = {
  title: '',
  type: 'pg' as 'pg' | 'hostel' | 'flat' | 'room',
  propertyType: 'boys' as 'boys' | 'girls' | 'coed',
  description: '',
  address: '',
  locality: '',
  landmark: '',
  city: '',
  state: '',
  pincode: '',
  rent: 0,
  deposit: 0,
  maintenanceCharges: 0,
  electricityIncluded: false,
  totalBeds: 1,
  availableBeds: 1,
  totalRooms: 1,
  availableRooms: 1,
  // Room type breakdown
  roomTypes: {
    single: { total: 0, available: 0, rent: 0 },
    doubleShare: { total: 0, available: 0, rent: 0 },
    tripleShare: { total: 0, available: 0, rent: 0 },
    fourShare: { total: 0, available: 0, rent: 0 },
    dormitory: { total: 0, available: 0, rent: 0, bedsPerRoom: 6 }
  },
  // Nearby colleges/universities with distance
  nearbyColleges: [] as { name: string; distance: number; unit: 'km' | 'm' }[],
  amenities: [] as string[],
  foodAvailable: false,
  foodType: 'veg' as 'veg' | 'non_veg' | 'both',
  foodCharges: 0,
  gateClosingTime: '',
  visitorAllowed: true,
  oppositeGenderAllowed: false,
  // Owner details (for admin-added properties)
  ownerName: '',
  ownerPhone: '',
  ownerEmail: '',
  ownerWhatsapp: '',
  images: [] as PropertyImage[],
};

const AMENITY_OPTIONS = [
  { name: 'wifi', display: 'WiFi/Internet' },
  { name: 'power_backup', display: 'Power Backup' },
  { name: 'water_supply', display: '24x7 Water Supply' },
  { name: 'geyser', display: 'Geyser/Hot Water' },
  { name: 'washing_machine', display: 'Washing Machine' },
  { name: 'ac', display: 'Air Conditioning' },
  { name: 'attached_bathroom', display: 'Attached Bathroom' },
  { name: 'furnished', display: 'Fully Furnished' },
  { name: 'wardrobe', display: 'Wardrobe' },
  { name: 'study_table', display: 'Study Table' },
  { name: 'cctv', display: 'CCTV Surveillance' },
  { name: 'security_guard', display: 'Security Guard' },
  { name: 'mess_facility', display: 'Mess Facility' },
  { name: 'kitchen_access', display: 'Kitchen Access' },
  { name: 'study_room', display: 'Study Room' },
  { name: 'two_wheeler_parking', display: 'Two Wheeler Parking' },
  { name: 'housekeeping', display: 'Housekeeping' }
];

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi'
];

const AccommodationManagement: React.FC = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [ownerApplications, setOwnerApplications] = useState<OwnerApplication[]>([]);
  const [stats, setStats] = useState<AccommodationStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'properties' | 'bookings' | 'owners' | 'settings'>('properties');
  const [showModal, setShowModal] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [modalMode, setModalMode] = useState<'view' | 'edit'>('view');
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');
  
  // Add Property Modal
  const [showAddPropertyModal, setShowAddPropertyModal] = useState(false);
  const [propertyForm, setPropertyForm] = useState(initialPropertyForm);
  const [formStep, setFormStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  
  // Edit Property Modal
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [editImages, setEditImages] = useState<PropertyImage[]>([]);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editAmenities, setEditAmenities] = useState<string[]>([]);
  const [editTab, setEditTab] = useState<'images' | 'amenities' | 'rooms' | 'room_types'>('images');
  const [editRoomTypes, setEditRoomTypes] = useState({
    single: { total: 0, available: 0, rent: 0 },
    doubleShare: { total: 0, available: 0, rent: 0 },
    tripleShare: { total: 0, available: 0, rent: 0 },
    fourShare: { total: 0, available: 0, rent: 0 },
    dormitory: { total: 0, available: 0, rent: 0, bedsPerRoom: 6 }
  });
  const [newRoom, setNewRoom] = useState({
    room_name: '',
    room_type: 'single' as 'single' | 'double' | 'triple' | 'four' | 'dormitory',
    total_beds: 0,
    available_beds: 0,
    rent_per_bed: 0,
    is_attached_bathroom: false,
    is_ac: false,
    is_furnished: true
  });

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch data based on active tab
      await Promise.all([
        fetchProperties(),
        fetchStats()
      ]);
      if (activeTab === 'bookings') {
        await fetchBookings();
      }
      if (activeTab === 'owners') {
        await fetchOwnerApplications();
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProperties = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${ACCOM_API_BASE_URL}/admin/properties?limit=100`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success && Array.isArray(data.data)) {
        setProperties(mapApiProperties(data.data));
      } else if (data.success && data.data?.properties && Array.isArray(data.data.properties)) {
        setProperties(mapApiProperties(data.data.properties));
      } else {
        setProperties([]);
      }
    } catch (error) {
      console.error('Failed to fetch properties:', error);
      setProperties([]);
    }
  };

  // Map API property format to component format
  const mapApiProperties = (apiProps: any[]): any[] => {
    return apiProps.map(p => ({
      id: p.id,
      title: p.property_name,
      type: p.property_type,
      propertyType: p.gender_preference,
      address: p.address_line1,
      city: p.city,
      state: p.state,
      pincode: p.pincode,
      rent: p.min_rent,
      deposit: p.security_deposit,
      amenities: (p.amenities || []).map((a: any) => a.display_name || a.name),
      images: (p.images || []).map((img: any) => img.image_url),
      ownerId: p.owner_id,
      ownerName: p.owner?.owner_name || 'Unknown',
      ownerPhone: p.owner?.phone || '',
      ownerEmail: p.owner?.email || '',
      rating: p.rating || 0,
      reviewCount: p.review_count || 0,
      capacity: p.total_beds || 0,
      occupancy: (p.total_beds || 0) - (p.available_beds || 0),
      isVerified: p.is_verified,
      isFeatured: p.is_featured,
      status: p.status,
      createdAt: p.created_at
    }));
  };

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/bookings`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success && Array.isArray(data.data)) {
        setBookings(data.data.map((b: any) => ({
          id: b.id,
          propertyId: b.property_id,
          propertyTitle: b.property?.property_name || 'Unknown Property',
          userId: b.student_id,
          userName: b.student_name || 'Unknown User',
          userPhone: b.student_phone || '',
          checkInDate: b.check_in_date,
          duration: b.duration || '1 month',
          status: b.status,
          amount: b.total_amount || 0,
          createdAt: b.created_at
        })));
      } else {
        setBookings([]);
      }
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
      setBookings([]);
    }
  };

  const fetchOwnerApplications = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${ACCOM_API_BASE_URL}/admin/owners`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success && Array.isArray(data.data)) {
        setOwnerApplications(data.data.map((o: any) => ({
          id: o.id,
          name: o.owner_name,
          email: o.email || '',
          phone: o.phone || '',
          businessName: o.company_name || o.owner_name,
          propertiesCount: o.properties_count || 0,
          documents: o.documents || [],
          status: o.verification_status || 'pending',
          appliedAt: o.created_at
        })));
      } else {
        setOwnerApplications([]);
      }
    } catch (error) {
      console.error('Failed to fetch owner applications:', error);
      setOwnerApplications([]);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${ACCOM_API_BASE_URL}/admin/stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success && data.data) {
        // Backend returns nested: data.stats.properties.total, data.stats.owners.total, etc.
        const stats = data.data.stats || data.data;
        setStats({
          totalProperties: stats.properties?.total ?? data.data.totalProperties ?? 0,
          activeListings: stats.properties?.active ?? data.data.activeListings ?? 0,
          pendingApprovals: stats.properties?.pending ?? data.data.pendingApprovals ?? 0,
          totalBookings: stats.bookings?.total ?? data.data.totalBookings ?? 0,
          totalRevenue: data.data.totalRevenue || 0,
          occupancyRate: data.data.occupancyRate || 0,
          ownerApplications: stats.owners?.total ?? data.data.ownerApplications ?? 0
        });
      } else {
        setStats({
          totalProperties: 0,
          activeListings: 0,
          pendingApprovals: 0,
          totalBookings: 0,
          totalRevenue: 0,
          occupancyRate: 0,
          ownerApplications: 0
        });
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
      setStats({
        totalProperties: 0,
        activeListings: 0,
        pendingApprovals: 0,
        totalBookings: 0,
        totalRevenue: 0,
        occupancyRate: 0,
        ownerApplications: 0
      });
    }
  };

  const handleApproveProperty = async (id: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${ACCOM_API_BASE_URL}/admin/properties/${id}/verify`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        fetchProperties();
      } else {
        alert(data.message || 'Failed to approve property.');
      }
    } catch (error) {
      console.error('Error approving property:', error);
      alert('Failed to approve property. Please try again.');
    }
  };

  const handleRejectProperty = async (id: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${ACCOM_API_BASE_URL}/admin/properties/${id}/toggle-status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: 'inactive' })
      });
      const data = await response.json();
      if (data.success) {
        fetchProperties();
      } else {
        alert(data.message || 'Failed to reject property.');
      }
    } catch (error) {
      console.error('Error rejecting property:', error);
      setProperties(prev =>
        prev.map(p =>
          p.id === id ? { ...p, status: 'rejected' } : p
        )
      );
    }
  };

  const handleToggleFeatured = async (property: Property) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${ACCOM_API_BASE_URL}/admin/properties/${property.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ is_featured: !property.isFeatured })
      });
      const data = await response.json();
      if (data.success) {
        fetchProperties();
      } else {
        setProperties(prev =>
          prev.map(p =>
            p.id === property.id ? { ...p, isFeatured: !p.isFeatured } : p
          )
        );
      }
    } catch (error) {
      setProperties(prev =>
        prev.map(p =>
          p.id === property.id ? { ...p, isFeatured: !p.isFeatured } : p
        )
      );
    }
  };

  const handleDeleteProperty = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this property? This action cannot be undone.')) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${ACCOM_API_BASE_URL}/admin/properties/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setProperties(prev => prev.filter(p => p.id !== id));
      } else {
        alert(data.message || 'Failed to delete property.');
      }
    } catch (error) {
      console.error('Error deleting property:', error);
      alert('Failed to delete property. Please try again.');
    }
  };

  const handleApproveOwner = async (id: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${ACCOM_API_BASE_URL}/admin/owners/${id}/verify`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setOwnerApplications(prev => prev.map(o =>
          o.id === id ? { ...o, status: 'approved' } : o
        ));
      } else {
        alert(data.message || 'Failed to approve owner.');
      }
    } catch (error) {
      console.error('Error approving owner:', error);
      alert('Failed to approve owner. Please try again.');
    }
  };

  const handleRejectOwner = async (id: string) => {
    if (!window.confirm('Are you sure you want to reject/delete this owner application?')) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${ACCOM_API_BASE_URL}/admin/owners/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setOwnerApplications(prev => prev.filter(o => o.id !== id));
      } else {
        alert(data.message || 'Failed to reject owner.');
      }
    } catch (error) {
      console.error('Error rejecting owner:', error);
      alert('Failed to reject owner. Please try again.');
    }
  };

  const handleUpdateBookingStatus = async (id: string, status: string) => {
    setBookings(prev => prev.map(b =>
      b.id === id ? { ...b, status: status as any } : b
    ));
  };

  // Open edit modal for a property
  const handleEditProperty = (property: Property) => {
    setEditingProperty(property);
    setEditImages([]);
    setEditAmenities(property.amenities || []);
    setEditTab('images');
    // Initialize room types from property data
    const existingRoomTypes = property.room_types 
      ? (typeof property.room_types === 'string' ? JSON.parse(property.room_types) : property.room_types)
      : {};
    setEditRoomTypes({
      single: existingRoomTypes.single || { total: 0, available: 0, rent: 0 },
      doubleShare: existingRoomTypes.doubleShare || { total: 0, available: 0, rent: 0 },
      tripleShare: existingRoomTypes.tripleShare || { total: 0, available: 0, rent: 0 },
      fourShare: existingRoomTypes.fourShare || { total: 0, available: 0, rent: 0 },
      dormitory: existingRoomTypes.dormitory || { total: 0, available: 0, rent: 0, bedsPerRoom: 6 }
    });
    setNewRoom({
      room_name: '',
      room_type: 'single',
      total_beds: 0,
      available_beds: 0,
      rent_per_bed: property.rent || property.min_rent || 0,
      is_attached_bathroom: false,
      is_ac: false,
      is_furnished: true
    });
    setShowEditModal(true);
  };

  // Toggle edit amenity
  const toggleEditAmenity = (amenity: string) => {
    setEditAmenities(prev => 
      prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
    );
  };

  // Save amenities
  const handleSaveAmenities = async () => {
    if (!editingProperty) return;
    
    setEditSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${ACCOM_API_BASE_URL}/admin/properties/${editingProperty.id}/amenities`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ amenities: editAmenities })
      });

      const data = await response.json();
      if (data.success) {
        alert('Amenities updated successfully!');
        fetchProperties();
      } else {
        throw new Error(data.message || 'Failed to update amenities');
      }
    } catch (error: any) {
      alert('Failed to update amenities: ' + error.message);
    } finally {
      setEditSubmitting(false);
    }
  };

  // Add room
  const handleAddRoom = async () => {
    if (!editingProperty) return;
    
    setEditSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${ACCOM_API_BASE_URL}/admin/properties/${editingProperty.id}/rooms`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newRoom)
      });

      const data = await response.json();
      if (data.success) {
        alert('Room added successfully!');
        setNewRoom({
          room_name: '',
          room_type: 'single',
          total_beds: 0,
          available_beds: 0,
          rent_per_bed: editingProperty.rent || editingProperty.min_rent || 0,
          is_attached_bathroom: false,
          is_ac: false,
          is_furnished: true
        });
        fetchProperties();
      } else {
        throw new Error(data.message || 'Failed to add room');
      }
    } catch (error: any) {
      alert('Failed to add room: ' + error.message);
    } finally {
      setEditSubmitting(false);
    }
  };

  // Save room types for existing property
  const handleSaveRoomTypes = async () => {
    if (!editingProperty) return;

    // Calculate totals
    const totalRooms = (editRoomTypes.single.total || 0) + 
                       (editRoomTypes.doubleShare.total || 0) + 
                       (editRoomTypes.tripleShare.total || 0) + 
                       (editRoomTypes.fourShare.total || 0) + 
                       (editRoomTypes.dormitory.total || 0);
    
    const availableRooms = (editRoomTypes.single.available || 0) + 
                           (editRoomTypes.doubleShare.available || 0) + 
                           (editRoomTypes.tripleShare.available || 0) + 
                           (editRoomTypes.fourShare.available || 0) + 
                           (editRoomTypes.dormitory.available || 0);
    
    const totalBeds = (editRoomTypes.single.total || 0) * 1 + 
                      (editRoomTypes.doubleShare.total || 0) * 2 + 
                      (editRoomTypes.tripleShare.total || 0) * 3 + 
                      (editRoomTypes.fourShare.total || 0) * 4 + 
                      (editRoomTypes.dormitory.total || 0) * (editRoomTypes.dormitory.bedsPerRoom || 6);
    
    const availableBeds = (editRoomTypes.single.available || 0) * 1 + 
                          (editRoomTypes.doubleShare.available || 0) * 2 + 
                          (editRoomTypes.tripleShare.available || 0) * 3 + 
                          (editRoomTypes.fourShare.available || 0) * 4 + 
                          (editRoomTypes.dormitory.available || 0) * (editRoomTypes.dormitory.bedsPerRoom || 6);

    // Calculate min/max rent
    const rents = [
      editRoomTypes.single.rent,
      editRoomTypes.doubleShare.rent,
      editRoomTypes.tripleShare.rent,
      editRoomTypes.fourShare.rent,
      editRoomTypes.dormitory.rent
    ].filter(r => r > 0);
    
    const minRent = rents.length > 0 ? Math.min(...rents) : editingProperty.min_rent || 0;
    const maxRent = rents.length > 0 ? Math.max(...rents) : editingProperty.max_rent || minRent;

    setEditSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${ACCOM_API_BASE_URL}/admin/properties/${editingProperty.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          room_types: editRoomTypes,
          total_rooms: totalRooms,
          available_rooms: availableRooms,
          total_beds: totalBeds,
          available_beds: availableBeds,
          min_rent: minRent,
          max_rent: maxRent
        })
      });

      const data = await response.json();
      if (data.success) {
        alert('Room types updated successfully!');
        fetchProperties();
      } else {
        throw new Error(data.message || 'Failed to update room types');
      }
    } catch (error: any) {
      console.error('Error updating room types:', error);
      alert('Failed to update room types: ' + error.message);
    } finally {
      setEditSubmitting(false);
    }
  };

  // Handle edit image upload
  const handleEditImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    for (const file of Array.from(files)) {
      const id = `img_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      try {
        const preview = await compressImage(file, 1200, 0.7);
        setEditImages(prev => [...prev, {
          id,
          file,
          preview,
          type: 'room' as const,
          caption: file.name.replace(/\.[^/.]+$/, '')
        }]);
      } catch (error) {
        console.error('Error processing image:', error);
      }
    }
    e.target.value = '';
  };

  // Update edit image type/caption
  const updateEditImage = (imageId: string, field: 'type' | 'caption', value: string) => {
    setEditImages(prev => prev.map(img => 
      img.id === imageId ? { ...img, [field]: value } : img
    ));
  };

  // Remove edit image
  const removeEditImage = (imageId: string) => {
    setEditImages(prev => prev.filter(img => img.id !== imageId));
  };

  // Submit edit (add images to existing property)
  const handleSubmitEdit = async () => {
    if (!editingProperty || editImages.length === 0) {
      alert('Please add at least one image');
      return;
    }

    setEditSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      
      // First upload images to get local URLs
      const imagesToUpload = editImages.map(img => ({
        url: img.preview,
        type: img.type,
        caption: img.caption
      }));

      const uploadResponse = await fetch(`${ACCOM_API_BASE_URL}/upload/images`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ images: imagesToUpload })
      });

      const uploadData = await uploadResponse.json();
      
      if (!uploadData.success) {
        throw new Error(uploadData.message || 'Failed to upload images');
      }

      // Convert local paths to full URLs
      const backendUrl = ACCOM_API_BASE_URL.replace('/api/v1/accommodation', '');
      const uploadedImages = uploadData.data.images.map((img: any) => ({
        url: img.url.startsWith('http') ? img.url : `${backendUrl}${img.url}`,
        type: img.type,
        caption: img.caption
      }));

      // Now add images to the property
      const response = await fetch(`${ACCOM_API_BASE_URL}/admin/properties/${editingProperty.id}/images`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ images: uploadedImages })
      });

      const data = await response.json();
      
      if (data.success) {
        alert(`${editImages.length} image(s) added successfully!`);
        setShowEditModal(false);
        setEditingProperty(null);
        setEditImages([]);
        fetchProperties(); // Refresh the list
      } else {
        throw new Error(data.message || 'Failed to add images');
      }
    } catch (error: any) {
      console.error('Error adding images:', error);
      alert('Failed to add images: ' + error.message);
    } finally {
      setEditSubmitting(false);
    }
  };

  // Handle property form changes
  const handleFormChange = (field: string, value: any) => {
    setPropertyForm(prev => ({ ...prev, [field]: value }));
  };

  // Toggle amenity selection
  const toggleAmenity = (amenity: string) => {
    setPropertyForm(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  // Compress image before upload
  const compressImage = (file: File, maxWidth: number = 1200, quality: number = 0.7): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          // Scale down if wider than maxWidth
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
          
          canvas.width = width;
          canvas.height = height;
          
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(event.target?.result as string);
            return;
          }
          
          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(compressedDataUrl);
        };
        img.onerror = () => resolve(event.target?.result as string);
        img.src = event.target?.result as string;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Handle image file selection with compression
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    for (const file of Array.from(files)) {
      const id = `img_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      try {
        // Compress image to reduce upload size
        const preview = await compressImage(file, 1200, 0.7);
        setPropertyForm(prev => ({
          ...prev,
          images: [...prev.images, {
            id,
            file,
            preview,
            type: 'room' as const,
            caption: file.name.replace(/\.[^/.]+$/, '')
          }]
        }));
      } catch (error) {
        console.error('Error processing image:', error);
      }
    }
    // Reset input
    e.target.value = '';
  };

  // Update image type/caption
  const updateImage = (imageId: string, field: 'type' | 'caption', value: string) => {
    setPropertyForm(prev => ({
      ...prev,
      images: prev.images.map(img => 
        img.id === imageId ? { ...img, [field]: value } : img
      )
    }));
  };

  // Remove an image
  const removeImage = (imageId: string) => {
    setPropertyForm(prev => ({
      ...prev,
      images: prev.images.filter(img => img.id !== imageId)
    }));
  };

  // Set primary image (move to first position)
  const setPrimaryImage = (imageId: string) => {
    setPropertyForm(prev => {
      const images = [...prev.images];
      const index = images.findIndex(img => img.id === imageId);
      if (index > 0) {
        const [image] = images.splice(index, 1);
        images.unshift(image);
      }
      return { ...prev, images };
    });
  };

  // Submit new property (admin-added, auto-verified)
  const handleSubmitProperty = async () => {
    // Calculate totals from roomTypes
    const totalRooms = (propertyForm.roomTypes?.single?.total || 0) + 
                       (propertyForm.roomTypes?.doubleShare?.total || 0) + 
                       (propertyForm.roomTypes?.tripleShare?.total || 0) + 
                       (propertyForm.roomTypes?.fourShare?.total || 0) + 
                       (propertyForm.roomTypes?.dormitory?.total || 0);
    
    const availableRooms = (propertyForm.roomTypes?.single?.available || 0) + 
                           (propertyForm.roomTypes?.doubleShare?.available || 0) + 
                           (propertyForm.roomTypes?.tripleShare?.available || 0) + 
                           (propertyForm.roomTypes?.fourShare?.available || 0) + 
                           (propertyForm.roomTypes?.dormitory?.available || 0);
    
    const totalBeds = (propertyForm.roomTypes?.single?.total || 0) * 1 + 
                      (propertyForm.roomTypes?.doubleShare?.total || 0) * 2 + 
                      (propertyForm.roomTypes?.tripleShare?.total || 0) * 3 + 
                      (propertyForm.roomTypes?.fourShare?.total || 0) * 4 + 
                      (propertyForm.roomTypes?.dormitory?.total || 0) * (propertyForm.roomTypes?.dormitory?.bedsPerRoom || 6);
    
    const availableBeds = (propertyForm.roomTypes?.single?.available || 0) * 1 + 
                          (propertyForm.roomTypes?.doubleShare?.available || 0) * 2 + 
                          (propertyForm.roomTypes?.tripleShare?.available || 0) * 3 + 
                          (propertyForm.roomTypes?.fourShare?.available || 0) * 4 + 
                          (propertyForm.roomTypes?.dormitory?.available || 0) * (propertyForm.roomTypes?.dormitory?.bedsPerRoom || 6);

    // Calculate min and max rent from roomTypes
    const rents = [
      propertyForm.roomTypes?.single?.rent,
      propertyForm.roomTypes?.doubleShare?.rent,
      propertyForm.roomTypes?.tripleShare?.rent,
      propertyForm.roomTypes?.fourShare?.rent,
      propertyForm.roomTypes?.dormitory?.rent
    ].filter(r => r && r > 0) as number[];
    
    const minRent = rents.length > 0 ? Math.min(...rents) : (propertyForm.rent || 0);
    const maxRent = rents.length > 0 ? Math.max(...rents) : (propertyForm.rent || minRent);

    // Validation
    if (!propertyForm.title || !propertyForm.city || !propertyForm.state || 
        !propertyForm.ownerName || !propertyForm.ownerPhone) {
      alert('Please fill in all required fields (Property Name, City, State, Owner Name, Owner Phone)');
      return;
    }

    if (minRent <= 0 && propertyForm.rent <= 0) {
      alert('Please enter rent for at least one room type');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      
      // First, upload images to get local URLs
      let uploadedImages: { url: string; type: string; caption: string }[] = [];
      
      if (propertyForm.images.length > 0) {
        console.log('Uploading images:', propertyForm.images.length);
        const imagesToUpload = propertyForm.images.map(img => ({
          url: img.preview, // base64 data
          type: img.type,
          caption: img.caption
        }));

        const uploadResponse = await fetch(`${ACCOM_API_BASE_URL}/upload/images`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ images: imagesToUpload })
        });

        const uploadData = await uploadResponse.json();
        console.log('Upload response:', uploadData);
        
        if (uploadData.success && uploadData.data?.images) {
          // Convert local paths to full URLs
          const backendUrl = ACCOM_API_BASE_URL.replace('/api/v1/accommodation', '');
          uploadedImages = uploadData.data.images.map((img: any) => ({
            url: img.url.startsWith('http') ? img.url : `${backendUrl}${img.url}`,
            type: img.type,
            caption: img.caption
          }));
          console.log('Processed uploaded images:', uploadedImages);
        } else {
          console.error('Image upload failed:', uploadData);
        }
      } else {
        console.log('No images to upload');
      }
      
      // Create property with uploaded image URLs
      const response = await fetch(`${ACCOM_API_BASE_URL}/admin/properties`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          property_name: propertyForm.title,
          property_type: propertyForm.type,
          gender_preference: propertyForm.propertyType === 'boys' ? 'male' : propertyForm.propertyType === 'girls' ? 'female' : 'coed',
          description: propertyForm.description,
          address_line1: propertyForm.address,
          locality: propertyForm.locality,
          landmark: propertyForm.landmark,
          city: propertyForm.city,
          state: propertyForm.state,
          pincode: propertyForm.pincode,
          min_rent: minRent || propertyForm.rent,
          max_rent: maxRent || propertyForm.rent,
          security_deposit: propertyForm.deposit,
          maintenance_charges: propertyForm.maintenanceCharges,
          electricity_charges: propertyForm.electricityIncluded ? 'included' : 'extra',
          total_beds: totalBeds || propertyForm.totalBeds,
          available_beds: availableBeds || propertyForm.availableBeds,
          total_rooms: totalRooms || propertyForm.totalRooms,
          available_rooms: availableRooms || propertyForm.availableRooms,
          room_types: propertyForm.roomTypes,
          nearby_colleges: propertyForm.nearbyColleges,
          food_available: propertyForm.foodAvailable,
          food_type: propertyForm.foodType,
          food_charges: propertyForm.foodCharges,
          gate_closing_time: propertyForm.gateClosingTime,
          visitor_allowed: propertyForm.visitorAllowed,
          opposite_gender_allowed: propertyForm.oppositeGenderAllowed,
          amenities: propertyForm.amenities,
          // Owner details
          owner_name: propertyForm.ownerName,
          owner_phone: propertyForm.ownerPhone,
          owner_email: propertyForm.ownerEmail,
          owner_whatsapp: propertyForm.ownerWhatsapp,
          // Images with local URLs (uploaded first)
          images: uploadedImages.map((img, index) => ({
            url: img.url,
            type: img.type,
            caption: img.caption,
            is_primary: index === 0
          })),
          // Admin-added properties are auto-verified
          is_verified: true,
          status: 'active',
          added_by_admin: true
        })
      });

      const data = await response.json();
      
      if (data.success) {
        // Add to local state
        const newProperty: Property = {
          id: data.data?.id || Date.now().toString(),
          title: propertyForm.title,
          type: propertyForm.type,
          propertyType: propertyForm.propertyType,
          address: propertyForm.address,
          city: propertyForm.city,
          state: propertyForm.state,
          pincode: propertyForm.pincode,
          rent: propertyForm.rent,
          deposit: propertyForm.deposit,
          amenities: propertyForm.amenities,
          images: [],
          ownerId: 'admin',
          ownerName: propertyForm.ownerName,
          ownerPhone: propertyForm.ownerPhone,
          ownerEmail: propertyForm.ownerEmail,
          rating: 0,
          reviewCount: 0,
          capacity: propertyForm.totalBeds,
          occupancy: 0,
          isVerified: true,
          isFeatured: false,
          status: 'active',
          createdAt: new Date().toISOString().split('T')[0]
        };
        
        setProperties(prev => [newProperty, ...prev]);
        setShowAddPropertyModal(false);
        setPropertyForm(initialPropertyForm);
        setFormStep(1);
        alert('Property added successfully! It is now live on the platform.');
      } else {
        throw new Error(data.message || 'Failed to add property');
      }
    } catch (error) {
      console.error('Error adding property:', error);
      alert('Failed to add property. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredProperties = Array.isArray(properties) ? properties.filter(property => {
    const title = property.title || property.property_name || '';
    const city = property.city || '';
    const matchesSearch = title.toLowerCase().includes(search.toLowerCase()) ||
                          city.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !filterStatus || property.status === filterStatus;
    const matchesType = !filterType || property.type === filterType;
    return matchesSearch && matchesStatus && matchesType;
  }) : [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300';
      case 'inactive': return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100';
      case 'pending': return 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-300';
      case 'rejected': return 'bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-300';
      case 'confirmed': return 'bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300';
      case 'completed': return 'bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-300';
      case 'cancelled': return 'bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-300';
      case 'approved': return 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100';
    }
  };

  const getPropertyTypeColor = (type: string) => {
    switch (type) {
      case 'boys': return 'bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300';
      case 'girls': return 'bg-pink-100 dark:bg-pink-900/40 text-pink-800 dark:text-pink-300';
      case 'coed': return 'bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-300';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b dark:border-gray-700-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">🏠 Accommodation Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage PG, hostel listings, bookings, and property owners</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddPropertyModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add Property
          </button>
          <button
            onClick={() => fetchData()}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-7 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-4 text-white"
          >
            <p className="text-blue-100 text-sm">Total Properties</p>
            <p className="text-2xl font-bold">{stats.totalProperties}</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-4 text-white"
          >
            <p className="text-green-100 text-sm">Active Listings</p>
            <p className="text-2xl font-bold">{stats.activeListings}</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl p-4 text-white"
          >
            <p className="text-yellow-100 text-sm">Pending</p>
            <p className="text-2xl font-bold">{stats.pendingApprovals}</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-4 text-white"
          >
            <p className="text-purple-100 text-sm">Bookings</p>
            <p className="text-2xl font-bold">{stats.totalBookings}</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl p-4 text-white"
          >
            <p className="text-emerald-100 text-sm">Revenue</p>
            <p className="text-2xl font-bold">₹{(stats.totalRevenue / 100000).toFixed(1)}L</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl p-4 text-white"
          >
            <p className="text-indigo-100 text-sm">Occupancy</p>
            <p className="text-2xl font-bold">{stats.occupancyRate}%</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-4 text-white"
          >
            <p className="text-orange-100 text-sm">Owner Apps</p>
            <p className="text-2xl font-bold">{stats.ownerApplications}</p>
          </motion.div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b dark:border-gray-700 border-gray-200 dark:border-gray-700">
        <div className="flex gap-4">
          {[
            { id: 'properties', label: 'Properties', icon: Home },
            { id: 'bookings', label: 'Bookings', icon: Calendar },
            { id: 'owners', label: 'Owner Applications', icon: UserCheck },
            { id: 'settings', label: 'Settings', icon: Settings }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3 border-b dark:border-gray-700-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-primary-600 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Properties Tab */}
      {activeTab === 'properties' && (
        <>
          {/* Filters */}
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex-1 min-w-[300px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 dark:text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search properties by name or city..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="inactive">Inactive</option>
              <option value="rejected">Rejected</option>
            </select>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
            >
              <option value="">All Types</option>
              <option value="pg">PG</option>
              <option value="hostel">Hostel</option>
              <option value="flat">Flat</option>
              <option value="room">Room</option>
            </select>
          </div>

          {/* Properties Table */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Property</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Location</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Rent</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Occupancy</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Rating</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Status</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredProperties.map((property) => (
                  <tr key={property.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/40 rounded-lg flex items-center justify-center">
                          <Home className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-800 dark:text-gray-100">{property.title || property.property_name || 'Unnamed Property'}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">{property.ownerName || property.owner_name || '-'}</p>
                        </div>
                        {property.isFeatured && (
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-col gap-1">
                        <span className="text-sm text-gray-600 dark:text-gray-300 capitalize">{property.type}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full inline-block w-fit ${getPropertyTypeColor(property.propertyType)}`}>
                          {property.propertyType || property.gender_preference || '-'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                        <MapPin className="w-4 h-4" />
                        {property.city || '-'}, {property.state || '-'}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1 text-gray-800 dark:text-gray-100 font-medium">
                        <IndianRupee className="w-4 h-4" />
                        {(property.rent || property.min_rent || 0).toLocaleString()}/mo
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div 
                            className="bg-primary-600 h-2 rounded-full" 
                            style={{ width: `${((property.occupancy || 0) / (property.capacity || property.total_beds || 1)) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm text-gray-600 dark:text-gray-300">{property.occupancy || 0}/{property.capacity || property.total_beds || 0}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span>{property.rating || 0}</span>
                        <span className="text-gray-400 dark:text-gray-500 dark:text-gray-400 text-sm">({property.reviewCount || property.total_reviews || 0})</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(property.status || 'active')}`}>
                        {property.status || 'active'}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {property.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApproveProperty(property.id)}
                              className="p-1 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 dark:bg-green-900/30 rounded"
                              title="Approve"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleRejectProperty(property.id)}
                              className="p-1 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 rounded"
                              title="Reject"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => {
                            setSelectedProperty(property);
                            setModalMode('view');
                            setShowModal(true);
                          }}
                          className="p-1 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-300 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 dark:bg-blue-900/30 rounded"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEditProperty(property)}
                          className="p-1 text-gray-500 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-300 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 dark:bg-green-900/30 rounded"
                          title="Edit / Add Images"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleToggleFeatured(property)}
                          className={`p-1 rounded ${property.isFeatured ? 'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/30' : 'text-gray-500 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-300 dark:text-yellow-400 hover:bg-yellow-50 dark:hover:bg-yellow-900/30 dark:bg-yellow-900/30'}`}
                          title="Toggle Featured"
                        >
                          <Star className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProperty(property.id)}
                          className="p-1 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-300 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 rounded"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Bookings Tab */}
      {activeTab === 'bookings' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Booking ID</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Property</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">User</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Check-in</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Duration</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Amount</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Status</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {bookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900">
                  <td className="px-4 py-4 text-gray-800 dark:text-gray-100 font-mono">#{booking.id}</td>
                  <td className="px-4 py-4 text-gray-800 dark:text-gray-100">{booking.propertyTitle}</td>
                  <td className="px-4 py-4">
                    <div>
                      <p className="text-gray-800 dark:text-gray-100">{booking.userName}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{booking.userPhone}</p>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{booking.checkInDate}</td>
                  <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{booking.duration}</td>
                  <td className="px-4 py-4 text-gray-800 dark:text-gray-100 font-medium">₹{booking.amount.toLocaleString()}</td>
                  <td className="px-4 py-4">
                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(booking.status)}`}>
                      {booking.status}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {booking.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleUpdateBookingStatus(booking.id, 'confirmed')}
                            className="p-1 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 dark:bg-green-900/30 rounded"
                            title="Confirm"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleUpdateBookingStatus(booking.id, 'cancelled')}
                            className="p-1 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 rounded"
                            title="Cancel"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      <button className="p-1 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-300 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 dark:bg-blue-900/30 rounded">
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Owners Tab */}
      {activeTab === 'owners' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Owner</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Business</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Contact</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Properties</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Documents</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Status</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {ownerApplications.map((owner) => (
                <tr key={owner.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/40 rounded-full flex items-center justify-center">
                        <span className="text-primary-600 dark:text-primary-400 font-medium">{owner.name.charAt(0)}</span>
                      </div>
                      <span className="font-medium text-gray-800 dark:text-gray-100">{owner.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{owner.businessName}</td>
                  <td className="px-4 py-4">
                    <div className="text-sm">
                      <p className="text-gray-600 dark:text-gray-300">{owner.email}</p>
                      <p className="text-gray-500 dark:text-gray-400">{owner.phone}</p>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-gray-600 dark:text-gray-300">{owner.propertiesCount}</td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-1">
                      {owner.documents.map((doc, i) => (
                        <span key={i} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-xs rounded">
                          {doc}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(owner.status)}`}>
                      {owner.status}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {owner.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApproveOwner(owner.id)}
                            className="px-3 py-1 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 rounded text-sm hover:bg-green-200 dark:hover:bg-green-800 dark:bg-green-900/50"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleRejectOwner(owner.id)}
                            className="px-3 py-1 bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 rounded text-sm hover:bg-red-200 dark:hover:bg-red-800 dark:bg-red-900/50"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      <button className="p-1 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-300 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 dark:bg-blue-900/30 rounded">
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-6">Accommodation Settings</h3>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Commission Rate (%)</label>
                <input
                  type="number"
                  defaultValue={10}
                  className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Minimum Deposit (%)</label>
                <input
                  type="number"
                  defaultValue={100}
                  className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Auto-Approve Verified Owners</label>
                <select className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg">
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Max Featured Listings</label>
                <input
                  type="number"
                  defaultValue={20}
                  className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                />
              </div>
            </div>
            <button className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
              Save Settings
            </button>
          </div>
        </div>
      )}

      {/* Property View Modal */}
      <AnimatePresence>
        {showModal && selectedProperty && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-xl dark:shadow-gray-900/40 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b dark:border-gray-700 flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Property Details</h2>
                <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 bg-primary-100 dark:bg-primary-900/40 rounded-xl flex items-center justify-center">
                    <Home className="w-10 h-10 text-primary-600 dark:text-primary-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">{selectedProperty.title || selectedProperty.property_name || 'Property Details'}</h3>
                    <p className="text-gray-600 dark:text-gray-400">{selectedProperty.address || selectedProperty.address_line1 || ''}</p>
                    <p className="text-gray-500 dark:text-gray-400">{selectedProperty.city || ''}, {selectedProperty.state || ''} - {selectedProperty.pincode || ''}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Rent</p>
                    <p className="text-lg font-bold text-gray-800 dark:text-gray-100">₹{(selectedProperty.rent || selectedProperty.min_rent || 0).toLocaleString()}/month</p>
                  </div>
                  <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Deposit</p>
                    <p className="text-lg font-bold text-gray-800 dark:text-gray-100">₹{(selectedProperty.deposit || 0).toLocaleString()}</p>
                  </div>
                  <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Capacity</p>
                    <p className="text-lg font-bold text-gray-800 dark:text-gray-100">{selectedProperty.occupancy || 0}/{selectedProperty.capacity || selectedProperty.total_beds || 0}</p>
                  </div>
                  <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Rating</p>
                    <div className="flex items-center gap-1">
                      <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                      <span className="text-lg font-bold text-gray-800 dark:text-gray-100">{selectedProperty.rating || 0}</span>
                      <span className="text-gray-500 dark:text-gray-400">({selectedProperty.reviewCount || selectedProperty.total_reviews || 0} reviews)</span>
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Amenities</p>
                  <div className="flex flex-wrap gap-2">
                    {(selectedProperty.amenities || []).map((amenity, i) => (
                      <span key={i} className="px-3 py-1 bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 rounded-full text-sm">
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Owner Details</p>
                  <div className="space-y-1">
                    <p className="text-gray-800 dark:text-gray-100">{selectedProperty.ownerName || selectedProperty.owner_name || '-'}</p>
                    <p className="text-gray-600 dark:text-gray-400 flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      {selectedProperty.ownerPhone || selectedProperty.owner_phone || '-'}
                    </p>
                    <p className="text-gray-600 dark:text-gray-300 flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      {selectedProperty.ownerEmail || selectedProperty.owner_email || '-'}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Property Modal */}
      <AnimatePresence>
        {showAddPropertyModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowAddPropertyModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-xl dark:shadow-gray-900/40 max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="p-6 border-b dark:border-gray-700 flex justify-between items-center bg-gradient-to-r from-primary-600 to-primary-700 text-white">
                <div className="flex items-center gap-3">
                  <Building2 className="w-8 h-8" />
                  <div>
                    <h2 className="text-xl font-bold">Add New Property</h2>
                    <p className="text-primary-100 text-sm">Admin-added properties are auto-verified and go live immediately</p>
                  </div>
                </div>
                <button onClick={() => setShowAddPropertyModal(false)} className="p-2 hover:bg-white dark:bg-gray-800/10 rounded-lg transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Step Indicator */}
              <div className="px-6 py-4 bg-gray-50 dark:bg-gray-900 border-b dark:border-gray-700">
                <div className="flex items-center justify-between max-w-md mx-auto">
                  {[1, 2, 3].map((step) => (
                    <div key={step} className="flex items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-medium ${
                        formStep >= step ? 'bg-primary-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                      }`}>
                        {step}
                      </div>
                      {step < 3 && (
                        <div className={`w-20 h-1 mx-2 ${formStep > step ? 'bg-primary-600' : 'bg-gray-200 dark:bg-gray-700'}`} />
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex justify-between max-w-md mx-auto mt-2 text-xs text-gray-500 dark:text-gray-400">
                  <span>Basic Info</span>
                  <span>Details & Amenities</span>
                  <span>Owner & Submit</span>
                </div>
              </div>

              {/* Form Content */}
              <div className="p-6 overflow-y-auto flex-1">
                {/* Step 1: Basic Information */}
                {formStep === 1 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Basic Information</h3>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Property Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={propertyForm.title}
                        onChange={(e) => handleFormChange('title', e.target.value)}
                        placeholder="e.g., Sunshine Boys PG"
                        className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Property Type</label>
                        <select
                          value={propertyForm.type}
                          onChange={(e) => handleFormChange('type', e.target.value)}
                          className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                        >
                          <option value="pg">PG</option>
                          <option value="hostel">Hostel</option>
                          <option value="flat">Flat</option>
                          <option value="room">Room</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Gender Preference</label>
                        <select
                          value={propertyForm.propertyType}
                          onChange={(e) => handleFormChange('propertyType', e.target.value)}
                          className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                        >
                          <option value="boys">Boys Only</option>
                          <option value="girls">Girls Only</option>
                          <option value="coed">Co-ed (Both)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                      <textarea
                        value={propertyForm.description}
                        onChange={(e) => handleFormChange('description', e.target.value)}
                        placeholder="Describe the property..."
                        rows={3}
                        className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={propertyForm.address}
                        onChange={(e) => handleFormChange('address', e.target.value)}
                        placeholder="Full address"
                        className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Locality</label>
                        <input
                          type="text"
                          value={propertyForm.locality}
                          onChange={(e) => handleFormChange('locality', e.target.value)}
                          placeholder="Area / Locality"
                          className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Landmark</label>
                        <input
                          type="text"
                          value={propertyForm.landmark}
                          onChange={(e) => handleFormChange('landmark', e.target.value)}
                          placeholder="Near..."
                          className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          City <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={propertyForm.city}
                          onChange={(e) => handleFormChange('city', e.target.value)}
                          placeholder="City"
                          className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          State <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={propertyForm.state}
                          onChange={(e) => handleFormChange('state', e.target.value)}
                          className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                        >
                          <option value="">Select State</option>
                          {INDIAN_STATES.map(state => (
                            <option key={state} value={state}>{state}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Pincode</label>
                        <input
                          type="text"
                          value={propertyForm.pincode}
                          onChange={(e) => handleFormChange('pincode', e.target.value)}
                          placeholder="Pincode"
                          maxLength={6}
                          className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 2: Pricing, Capacity & Amenities */}
                {formStep === 2 && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Pricing</h3>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Monthly Rent (₹) <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            value={propertyForm.rent || ''}
                            onChange={(e) => handleFormChange('rent', Number(e.target.value))}
                            placeholder="5000"
                            className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Security Deposit (₹)</label>
                          <input
                            type="number"
                            value={propertyForm.deposit || ''}
                            onChange={(e) => handleFormChange('deposit', Number(e.target.value))}
                            placeholder="10000"
                            className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Maintenance (₹/month)</label>
                          <input
                            type="number"
                            value={propertyForm.maintenanceCharges || ''}
                            onChange={(e) => handleFormChange('maintenanceCharges', Number(e.target.value))}
                            placeholder="500"
                            className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                          />
                        </div>
                      </div>
                      <label className="flex items-center gap-2 mt-3">
                        <input
                          type="checkbox"
                          checked={propertyForm.electricityIncluded}
                          onChange={(e) => handleFormChange('electricityIncluded', e.target.checked)}
                          className="w-4 h-4 text-primary-600 dark:text-primary-400 rounded"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">Electricity included in rent</span>
                      </label>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Room Types & Capacity</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Specify how many rooms of each type are available. This helps students find exactly what they need.</p>
                      
                      {/* Room Type Cards */}
                      <div className="space-y-4">
                        {/* Single Room */}
                        <div className="bg-blue-50 dark:bg-blue-900/30 rounded-xl p-4 border dark:border-gray-700 border-blue-100">
                          <div className="flex items-center gap-3 mb-3">
                            <span className="text-2xl">🛏️</span>
                            <div>
                              <h4 className="font-semibold text-gray-900 dark:text-white">Single Room</h4>
                              <p className="text-xs text-gray-500 dark:text-gray-400">1 bed per room - Private occupancy</p>
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-3">
                            <div>
                              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Total Rooms</label>
                              <input
                                type="number"
                                min="0"
                                value={propertyForm.roomTypes?.single?.total || 0}
                                onChange={(e) => {
                                  const val = Number(e.target.value);
                                  setPropertyForm(prev => ({
                                    ...prev,
                                    roomTypes: {
                                      ...prev.roomTypes,
                                      single: { ...prev.roomTypes.single, total: val, available: Math.min(prev.roomTypes.single.available, val) }
                                    }
                                  }));
                                }}
                                className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm"
                                placeholder="0"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Available</label>
                              <input
                                type="number"
                                min="0"
                                max={propertyForm.roomTypes?.single?.total || 0}
                                value={propertyForm.roomTypes?.single?.available || 0}
                                onChange={(e) => {
                                  const val = Math.min(Number(e.target.value), propertyForm.roomTypes?.single?.total || 0);
                                  setPropertyForm(prev => ({
                                    ...prev,
                                    roomTypes: { ...prev.roomTypes, single: { ...prev.roomTypes.single, available: val } }
                                  }));
                                }}
                                className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm"
                                placeholder="0"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Rent ₹/month</label>
                              <input
                                type="number"
                                min="0"
                                value={propertyForm.roomTypes?.single?.rent || ''}
                                onChange={(e) => {
                                  setPropertyForm(prev => ({
                                    ...prev,
                                    roomTypes: { ...prev.roomTypes, single: { ...prev.roomTypes.single, rent: Number(e.target.value) } }
                                  }));
                                }}
                                className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm"
                                placeholder="8000"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Double Sharing */}
                        <div className="bg-green-50 dark:bg-green-900/30 rounded-xl p-4 border dark:border-gray-700 border-green-100">
                          <div className="flex items-center gap-3 mb-3">
                            <span className="text-2xl">🛏️🛏️</span>
                            <div>
                              <h4 className="font-semibold text-gray-900 dark:text-white">Double Sharing</h4>
                              <p className="text-xs text-gray-500 dark:text-gray-400">2 beds per room - Share with 1 roommate</p>
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-3">
                            <div>
                              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Total Rooms</label>
                              <input
                                type="number"
                                min="0"
                                value={propertyForm.roomTypes?.doubleShare?.total || 0}
                                onChange={(e) => {
                                  const val = Number(e.target.value);
                                  setPropertyForm(prev => ({
                                    ...prev,
                                    roomTypes: {
                                      ...prev.roomTypes,
                                      doubleShare: { ...prev.roomTypes.doubleShare, total: val, available: Math.min(prev.roomTypes.doubleShare.available, val) }
                                    }
                                  }));
                                }}
                                className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm"
                                placeholder="0"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Available</label>
                              <input
                                type="number"
                                min="0"
                                max={propertyForm.roomTypes?.doubleShare?.total || 0}
                                value={propertyForm.roomTypes?.doubleShare?.available || 0}
                                onChange={(e) => {
                                  const val = Math.min(Number(e.target.value), propertyForm.roomTypes?.doubleShare?.total || 0);
                                  setPropertyForm(prev => ({
                                    ...prev,
                                    roomTypes: { ...prev.roomTypes, doubleShare: { ...prev.roomTypes.doubleShare, available: val } }
                                  }));
                                }}
                                className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm"
                                placeholder="0"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Rent ₹/bed/month</label>
                              <input
                                type="number"
                                min="0"
                                value={propertyForm.roomTypes?.doubleShare?.rent || ''}
                                onChange={(e) => {
                                  setPropertyForm(prev => ({
                                    ...prev,
                                    roomTypes: { ...prev.roomTypes, doubleShare: { ...prev.roomTypes.doubleShare, rent: Number(e.target.value) } }
                                  }));
                                }}
                                className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm"
                                placeholder="5000"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Triple Sharing */}
                        <div className="bg-yellow-50 dark:bg-yellow-900/30 rounded-xl p-4 border dark:border-gray-700 border-yellow-100">
                          <div className="flex items-center gap-3 mb-3">
                            <span className="text-2xl">👥</span>
                            <div>
                              <h4 className="font-semibold text-gray-900 dark:text-white">Triple Sharing</h4>
                              <p className="text-xs text-gray-500 dark:text-gray-400">3 beds per room - Share with 2 roommates</p>
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-3">
                            <div>
                              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Total Rooms</label>
                              <input
                                type="number"
                                min="0"
                                value={propertyForm.roomTypes?.tripleShare?.total || 0}
                                onChange={(e) => {
                                  const val = Number(e.target.value);
                                  setPropertyForm(prev => ({
                                    ...prev,
                                    roomTypes: {
                                      ...prev.roomTypes,
                                      tripleShare: { ...prev.roomTypes.tripleShare, total: val, available: Math.min(prev.roomTypes.tripleShare.available, val) }
                                    }
                                  }));
                                }}
                                className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm"
                                placeholder="0"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Available</label>
                              <input
                                type="number"
                                min="0"
                                max={propertyForm.roomTypes?.tripleShare?.total || 0}
                                value={propertyForm.roomTypes?.tripleShare?.available || 0}
                                onChange={(e) => {
                                  const val = Math.min(Number(e.target.value), propertyForm.roomTypes?.tripleShare?.total || 0);
                                  setPropertyForm(prev => ({
                                    ...prev,
                                    roomTypes: { ...prev.roomTypes, tripleShare: { ...prev.roomTypes.tripleShare, available: val } }
                                  }));
                                }}
                                className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm"
                                placeholder="0"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Rent ₹/bed/month</label>
                              <input
                                type="number"
                                min="0"
                                value={propertyForm.roomTypes?.tripleShare?.rent || ''}
                                onChange={(e) => {
                                  setPropertyForm(prev => ({
                                    ...prev,
                                    roomTypes: { ...prev.roomTypes, tripleShare: { ...prev.roomTypes.tripleShare, rent: Number(e.target.value) } }
                                  }));
                                }}
                                className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm"
                                placeholder="4000"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Four Sharing */}
                        <div className="bg-purple-50 dark:bg-purple-900/30 rounded-xl p-4 border dark:border-gray-700 border-purple-100">
                          <div className="flex items-center gap-3 mb-3">
                            <span className="text-2xl">👨‍👩‍👦‍👦</span>
                            <div>
                              <h4 className="font-semibold text-gray-900 dark:text-white">Four Sharing</h4>
                              <p className="text-xs text-gray-500 dark:text-gray-400">4 beds per room - Share with 3 roommates</p>
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-3">
                            <div>
                              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Total Rooms</label>
                              <input
                                type="number"
                                min="0"
                                value={propertyForm.roomTypes?.fourShare?.total || 0}
                                onChange={(e) => {
                                  const val = Number(e.target.value);
                                  setPropertyForm(prev => ({
                                    ...prev,
                                    roomTypes: {
                                      ...prev.roomTypes,
                                      fourShare: { ...prev.roomTypes.fourShare, total: val, available: Math.min(prev.roomTypes.fourShare.available, val) }
                                    }
                                  }));
                                }}
                                className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm"
                                placeholder="0"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Available</label>
                              <input
                                type="number"
                                min="0"
                                max={propertyForm.roomTypes?.fourShare?.total || 0}
                                value={propertyForm.roomTypes?.fourShare?.available || 0}
                                onChange={(e) => {
                                  const val = Math.min(Number(e.target.value), propertyForm.roomTypes?.fourShare?.total || 0);
                                  setPropertyForm(prev => ({
                                    ...prev,
                                    roomTypes: { ...prev.roomTypes, fourShare: { ...prev.roomTypes.fourShare, available: val } }
                                  }));
                                }}
                                className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm"
                                placeholder="0"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Rent ₹/bed/month</label>
                              <input
                                type="number"
                                min="0"
                                value={propertyForm.roomTypes?.fourShare?.rent || ''}
                                onChange={(e) => {
                                  setPropertyForm(prev => ({
                                    ...prev,
                                    roomTypes: { ...prev.roomTypes, fourShare: { ...prev.roomTypes.fourShare, rent: Number(e.target.value) } }
                                  }));
                                }}
                                className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm"
                                placeholder="3500"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Dormitory */}
                        <div className="bg-orange-50 dark:bg-orange-900/30 rounded-xl p-4 border dark:border-gray-700 border-orange-100">
                          <div className="flex items-center gap-3 mb-3">
                            <span className="text-2xl">🏢</span>
                            <div>
                              <h4 className="font-semibold text-gray-900 dark:text-white">Dormitory</h4>
                              <p className="text-xs text-gray-500 dark:text-gray-400">6+ beds per room - Budget-friendly option</p>
                            </div>
                          </div>
                          <div className="grid grid-cols-4 gap-3">
                            <div>
                              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Total Rooms</label>
                              <input
                                type="number"
                                min="0"
                                value={propertyForm.roomTypes?.dormitory?.total || 0}
                                onChange={(e) => {
                                  const val = Number(e.target.value);
                                  setPropertyForm(prev => ({
                                    ...prev,
                                    roomTypes: {
                                      ...prev.roomTypes,
                                      dormitory: { ...prev.roomTypes.dormitory, total: val, available: Math.min(prev.roomTypes.dormitory.available, val) }
                                    }
                                  }));
                                }}
                                className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm"
                                placeholder="0"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Available</label>
                              <input
                                type="number"
                                min="0"
                                max={propertyForm.roomTypes?.dormitory?.total || 0}
                                value={propertyForm.roomTypes?.dormitory?.available || 0}
                                onChange={(e) => {
                                  const val = Math.min(Number(e.target.value), propertyForm.roomTypes?.dormitory?.total || 0);
                                  setPropertyForm(prev => ({
                                    ...prev,
                                    roomTypes: { ...prev.roomTypes, dormitory: { ...prev.roomTypes.dormitory, available: val } }
                                  }));
                                }}
                                className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm"
                                placeholder="0"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Beds/Room</label>
                              <input
                                type="number"
                                min="5"
                                value={propertyForm.roomTypes?.dormitory?.bedsPerRoom || 6}
                                onChange={(e) => {
                                  setPropertyForm(prev => ({
                                    ...prev,
                                    roomTypes: { ...prev.roomTypes, dormitory: { ...prev.roomTypes.dormitory, bedsPerRoom: Number(e.target.value) } }
                                  }));
                                }}
                                className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm"
                                placeholder="6"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Rent ₹/bed/month</label>
                              <input
                                type="number"
                                min="0"
                                value={propertyForm.roomTypes?.dormitory?.rent || ''}
                                onChange={(e) => {
                                  setPropertyForm(prev => ({
                                    ...prev,
                                    roomTypes: { ...prev.roomTypes, dormitory: { ...prev.roomTypes.dormitory, rent: Number(e.target.value) } }
                                  }));
                                }}
                                className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm"
                                placeholder="2500"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Summary Card */}
                      <div className="mt-6 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-4 text-white">
                        <h4 className="font-semibold mb-3">Capacity Summary</h4>
                        <div className="grid grid-cols-4 gap-4 text-center">
                          <div className="bg-white dark:bg-gray-800/20 rounded-lg p-3">
                            <p className="text-2xl font-bold">
                              {(propertyForm.roomTypes?.single?.total || 0) + 
                               (propertyForm.roomTypes?.doubleShare?.total || 0) + 
                               (propertyForm.roomTypes?.tripleShare?.total || 0) + 
                               (propertyForm.roomTypes?.fourShare?.total || 0) + 
                               (propertyForm.roomTypes?.dormitory?.total || 0)}
                            </p>
                            <p className="text-xs text-white/80">Total Rooms</p>
                          </div>
                          <div className="bg-white dark:bg-gray-800/20 rounded-lg p-3">
                            <p className="text-2xl font-bold">
                              {(propertyForm.roomTypes?.single?.available || 0) + 
                               (propertyForm.roomTypes?.doubleShare?.available || 0) + 
                               (propertyForm.roomTypes?.tripleShare?.available || 0) + 
                               (propertyForm.roomTypes?.fourShare?.available || 0) + 
                               (propertyForm.roomTypes?.dormitory?.available || 0)}
                            </p>
                            <p className="text-xs text-white/80">Available Rooms</p>
                          </div>
                          <div className="bg-white dark:bg-gray-800/20 rounded-lg p-3">
                            <p className="text-2xl font-bold">
                              {(propertyForm.roomTypes?.single?.total || 0) * 1 + 
                               (propertyForm.roomTypes?.doubleShare?.total || 0) * 2 + 
                               (propertyForm.roomTypes?.tripleShare?.total || 0) * 3 + 
                               (propertyForm.roomTypes?.fourShare?.total || 0) * 4 + 
                               (propertyForm.roomTypes?.dormitory?.total || 0) * (propertyForm.roomTypes?.dormitory?.bedsPerRoom || 6)}
                            </p>
                            <p className="text-xs text-white/80">Total Beds</p>
                          </div>
                          <div className="bg-white dark:bg-gray-800/20 rounded-lg p-3">
                            <p className="text-2xl font-bold">
                              ₹{Math.min(
                                ...[
                                  propertyForm.roomTypes?.single?.rent,
                                  propertyForm.roomTypes?.doubleShare?.rent,
                                  propertyForm.roomTypes?.tripleShare?.rent,
                                  propertyForm.roomTypes?.fourShare?.rent,
                                  propertyForm.roomTypes?.dormitory?.rent
                                ].filter(r => r && r > 0) as number[]
                              ) || 0}
                            </p>
                            <p className="text-xs text-white/80">Starting From</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Nearby Colleges/Universities */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">Nearby Universities & Colleges</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Add colleges/universities near this property so students can easily find accommodation near their institution.</p>
                      
                      {/* Existing nearby colleges */}
                      <div className="space-y-3 mb-4">
                        {propertyForm.nearbyColleges?.map((college, index) => (
                          <div key={index} className="flex items-center gap-3 bg-gray-50 dark:bg-gray-900 p-3 rounded-lg">
                            <span className="text-xl">🎓</span>
                            <div className="flex-1">
                              <p className="font-medium text-gray-900 dark:text-white">{college.name}</p>
                              <p className="text-sm text-gray-500 dark:text-gray-400">{college.distance} {college.unit} away</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setPropertyForm(prev => ({
                                  ...prev,
                                  nearbyColleges: prev.nearbyColleges.filter((_, i) => i !== index)
                                }));
                              }}
                              className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 rounded-lg transition"
                              title="Remove college"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* Add new college */}
                      <div className="bg-blue-50 dark:bg-blue-900/30 rounded-xl p-4 border dark:border-gray-700 border-blue-100">
                        <h4 className="font-medium text-gray-800 dark:text-gray-100 mb-3">Add Nearby College/University</h4>
                        <div className="grid grid-cols-12 gap-3">
                          <div className="col-span-6">
                            <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">College/University Name</label>
                            <input
                              type="text"
                              id="newCollegeName"
                              placeholder="e.g., IIT Delhi, Delhi University"
                              className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm"
                            />
                          </div>
                          <div className="col-span-3">
                            <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Distance</label>
                            <input
                              type="number"
                              id="newCollegeDistance"
                              min="0"
                              step="0.1"
                              placeholder="e.g., 2.5"
                              className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm"
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Unit</label>
                            <select
                              id="newCollegeUnit"
                              className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm"
                              title="Distance unit"
                            >
                              <option value="km">km</option>
                              <option value="m">meters</option>
                            </select>
                          </div>
                          <div className="col-span-1 flex items-end">
                            <button
                              type="button"
                              onClick={() => {
                                const nameInput = document.getElementById('newCollegeName') as HTMLInputElement;
                                const distanceInput = document.getElementById('newCollegeDistance') as HTMLInputElement;
                                const unitSelect = document.getElementById('newCollegeUnit') as HTMLSelectElement;
                                
                                const name = nameInput?.value?.trim();
                                const distance = parseFloat(distanceInput?.value);
                                const unit = unitSelect?.value as 'km' | 'm';
                                
                                if (name && distance > 0) {
                                  setPropertyForm(prev => ({
                                    ...prev,
                                    nearbyColleges: [...(prev.nearbyColleges || []), { name, distance, unit }]
                                  }));
                                  // Clear inputs
                                  nameInput.value = '';
                                  distanceInput.value = '';
                                }
                              }}
                              className="w-full px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                              title="Add college"
                            >
                              +
                            </button>
                          </div>
                        </div>
                        
                        {/* Quick Add Popular Colleges */}
                        <div className="mt-4">
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Quick add popular institutions:</p>
                          <div className="flex flex-wrap gap-2">
                            {['IIT', 'NIT', 'AIIMS', 'DU', 'JNU', 'BHU', 'IIM', 'Delhi University', 'State University'].map((name) => (
                              <button
                                key={name}
                                type="button"
                                onClick={() => {
                                  const nameInput = document.getElementById('newCollegeName') as HTMLInputElement;
                                  if (nameInput) nameInput.value = name;
                                }}
                                className="px-2 py-1 text-xs bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900/40 dark:bg-blue-900/40 hover:border-blue-300 dark:border-blue-700 transition"
                              >
                                {name}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Added colleges count */}
                      {(propertyForm.nearbyColleges?.length || 0) > 0 && (
                        <div className="mt-3 flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          {propertyForm.nearbyColleges.length} college(s) added
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Food</h3>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={propertyForm.foodAvailable}
                              onChange={(e) => handleFormChange('foodAvailable', e.target.checked)}
                              className="w-4 h-4 text-primary-600 dark:text-primary-400 rounded"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">Food Available</span>
                          </label>
                        </div>
                        {propertyForm.foodAvailable && (
                          <>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Food Type</label>
                              <select
                                value={propertyForm.foodType}
                                onChange={(e) => handleFormChange('foodType', e.target.value)}
                                className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                              >
                                <option value="veg">Veg Only</option>
                                <option value="non_veg">Non-Veg</option>
                                <option value="both">Both</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Food Charges (₹/month)</label>
                              <input
                                type="number"
                                value={propertyForm.foodCharges || ''}
                                onChange={(e) => handleFormChange('foodCharges', Number(e.target.value))}
                                className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                              />
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Rules & Timings</h3>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Gate Closing Time</label>
                          <input
                            type="time"
                            value={propertyForm.gateClosingTime}
                            onChange={(e) => handleFormChange('gateClosingTime', e.target.value)}
                            className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                          />
                        </div>
                        <div className="flex items-center">
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={propertyForm.visitorAllowed}
                              onChange={(e) => handleFormChange('visitorAllowed', e.target.checked)}
                              className="w-4 h-4 text-primary-600 dark:text-primary-400 rounded"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">Visitors Allowed</span>
                          </label>
                        </div>
                        <div className="flex items-center">
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={propertyForm.oppositeGenderAllowed}
                              onChange={(e) => handleFormChange('oppositeGenderAllowed', e.target.checked)}
                              className="w-4 h-4 text-primary-600 dark:text-primary-400 rounded"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">Opposite Gender Visitors</span>
                          </label>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Amenities</h3>
                      <div className="grid grid-cols-4 gap-3">
                        {AMENITY_OPTIONS.map(({ name, display }) => (
                          <label key={name} className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={propertyForm.amenities.includes(name)}
                              onChange={() => toggleAmenity(name)}
                              className="w-4 h-4 text-primary-600 dark:text-primary-400 rounded"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">{display}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 3: Owner Details & Submit */}
                {formStep === 3 && (
                  <div className="space-y-6">
                    <div className="bg-blue-50 dark:bg-blue-900/30 border dark:border-gray-700 border-blue-200 dark:border-blue-800 rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg">
                          <UserCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <h4 className="font-medium text-blue-800 dark:text-blue-200">Owner Contact Details</h4>
                          <p className="text-sm text-blue-600 dark:text-blue-400">These details will be shown to students when they inquire about this property. The owner doesn't need to create an account.</p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Owner Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={propertyForm.ownerName}
                        onChange={(e) => handleFormChange('ownerName', e.target.value)}
                        placeholder="Full name of property owner"
                        className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Phone Number <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="tel"
                          value={propertyForm.ownerPhone}
                          onChange={(e) => handleFormChange('ownerPhone', e.target.value)}
                          placeholder="+91 98765 43210"
                          className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">WhatsApp Number</label>
                        <input
                          type="tel"
                          value={propertyForm.ownerWhatsapp}
                          onChange={(e) => handleFormChange('ownerWhatsapp', e.target.value)}
                          placeholder="+91 98765 43210"
                          className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
                      <input
                        type="email"
                        value={propertyForm.ownerEmail}
                        onChange={(e) => handleFormChange('ownerEmail', e.target.value)}
                        placeholder="owner@example.com"
                        className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                      />
                    </div>

                    {/* Multiple Photo Upload Section */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Property Photos <span className="text-gray-500 dark:text-gray-400">(Add multiple photos)</span>
                        </label>
                        <span className="text-sm text-gray-500 dark:text-gray-400">{propertyForm.images.length} photo(s) added</span>
                      </div>

                      {/* Upload Area */}
                      <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-primary-400 transition-colors">
                        <Upload className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-600 dark:text-gray-300 mb-2">Upload Property Photos</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">Add photos of rooms, kitchen, bathroom, balcony, building exterior, etc.</p>
                        <input 
                          type="file" 
                          id="property-images"
                          multiple 
                          accept="image/*" 
                          className="hidden" 
                          onChange={handleImageUpload}
                        />
                        <label 
                          htmlFor="property-images"
                          className="inline-block px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 cursor-pointer"
                        >
                          Select Photos
                        </label>
                      </div>

                      {/* Uploaded Images Grid */}
                      {propertyForm.images.length > 0 && (
                        <div className="space-y-3">
                          <p className="text-sm text-gray-600 dark:text-gray-300 flex items-center gap-2">
                            <span className="text-yellow-500">⭐</span>
                            First photo will be shown as the main thumbnail. Drag to reorder or click "Set as Primary".
                          </p>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {propertyForm.images.map((image, index) => (
                              <div 
                                key={image.id} 
                                className={`relative border-2 rounded-lg overflow-hidden ${
                                  index === 0 ? 'border-primary-500 ring-2 ring-primary-200' : 'border-gray-200 dark:border-gray-700'
                                }`}
                              >
                                {/* Primary Badge */}
                                {index === 0 && (
                                  <div className="absolute top-2 left-2 px-2 py-1 bg-primary-600 text-white text-xs font-medium rounded-full z-10">
                                    ⭐ Primary
                                  </div>
                                )}

                                {/* Remove Button */}
                                <button
                                  onClick={() => removeImage(image.id)}
                                  className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 z-10"
                                >
                                  ×
                                </button>

                                {/* Image Preview */}
                                <div className="aspect-video bg-gray-100 dark:bg-gray-800">
                                  <img 
                                    src={image.preview} 
                                    alt={image.caption} 
                                    className="w-full h-full object-cover"
                                  />
                                </div>

                                {/* Image Details */}
                                <div className="p-2 space-y-2 bg-white dark:bg-gray-800">
                                  {/* Image Type Selector */}
                                  <select
                                    value={image.type}
                                    onChange={(e) => updateImage(image.id, 'type', e.target.value)}
                                    className="w-full px-2 py-1 text-sm border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded"
                                  >
                                    {IMAGE_TYPE_OPTIONS.map(opt => (
                                      <option key={opt.value} value={opt.value}>
                                        {opt.icon} {opt.label}
                                      </option>
                                    ))}
                                  </select>

                                  {/* Caption */}
                                  <input
                                    type="text"
                                    value={image.caption}
                                    onChange={(e) => updateImage(image.id, 'caption', e.target.value)}
                                    placeholder="Caption (e.g., Master Bedroom)"
                                    className="w-full px-2 py-1 text-sm border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded"
                                  />

                                  {/* Set Primary Button */}
                                  {index !== 0 && (
                                    <button
                                      onClick={() => setPrimaryImage(image.id)}
                                      className="w-full px-2 py-1 text-xs bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600"
                                    >
                                      Set as Primary
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Photo Tips */}
                      <div className="bg-blue-50 dark:bg-blue-900/30 border dark:border-gray-700 border-blue-200 dark:border-blue-800 rounded-lg p-3">
                        <p className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-1">📸 Photo Tips:</p>
                        <ul className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
                          <li>• Add at least 5-6 photos for better visibility</li>
                          <li>• Include: Room, Bathroom, Kitchen, Balcony, Building exterior</li>
                          <li>• Use well-lit, clear photos for best results</li>
                          <li>• The first photo will be shown as thumbnail in search results</li>
                        </ul>
                      </div>
                    </div>

                    {/* Summary */}
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                      <h4 className="font-medium text-gray-800 dark:text-gray-100 mb-3">Property Summary</h4>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-gray-500 dark:text-gray-400">Name:</span>
                          <span className="ml-2 font-medium">{propertyForm.title || '-'}</span>
                        </div>
                        <div>
                          <span className="text-gray-500 dark:text-gray-400">Type:</span>
                          <span className="ml-2 font-medium capitalize">{propertyForm.type} ({propertyForm.propertyType})</span>
                        </div>
                        <div>
                          <span className="text-gray-500 dark:text-gray-400">Location:</span>
                          <span className="ml-2 font-medium">{propertyForm.city}, {propertyForm.state}</span>
                        </div>
                        <div>
                          <span className="text-gray-500 dark:text-gray-400">Rent:</span>
                          <span className="ml-2 font-medium">₹{propertyForm.rent.toLocaleString()}/month</span>
                        </div>
                        <div>
                          <span className="text-gray-500 dark:text-gray-400">Capacity:</span>
                          <span className="ml-2 font-medium">{propertyForm.totalBeds} beds in {propertyForm.totalRooms} rooms</span>
                        </div>
                        <div>
                          <span className="text-gray-500 dark:text-gray-400">Owner:</span>
                          <span className="ml-2 font-medium">{propertyForm.ownerName || '-'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-green-50 dark:bg-green-900/30 border dark:border-gray-700 border-green-200 dark:border-green-800 rounded-lg p-4">
                      <div className="flex items-center gap-3">
                        <Check className="w-5 h-5 text-green-600 dark:text-green-400" />
                        <div>
                          <p className="font-medium text-green-800 dark:text-green-200">Auto-Verified Property</p>
                          <p className="text-sm text-green-600 dark:text-green-400">This property will be marked as verified and go live immediately after submission.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t dark:border-gray-700 flex justify-between bg-gray-50 dark:bg-gray-900">
                <button
                  onClick={() => {
                    if (formStep > 1) setFormStep(formStep - 1);
                    else setShowAddPropertyModal(false);
                  }}
                  className="px-6 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
                >
                  {formStep > 1 ? 'Previous' : 'Cancel'}
                </button>
                {formStep < 3 ? (
                  <button
                    onClick={() => setFormStep(formStep + 1)}
                    className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    onClick={handleSubmitProperty}
                    disabled={submitting}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t dark:border-gray-700-transparent rounded-full animate-spin" />
                        Adding...
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        Add Property
                      </>
                    )}
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Property Modal - Images, Amenities, Rooms */}
      <AnimatePresence>
        {showEditModal && editingProperty && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowEditModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-xl dark:shadow-gray-900/40 max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="p-6 border-b dark:border-gray-700 flex justify-between items-center bg-gradient-to-r from-green-600 to-green-700 text-white">
                <div className="flex items-center gap-3">
                  <Edit className="w-8 h-8" />
                  <div>
                    <h2 className="text-xl font-bold">Edit Property</h2>
                    <p className="text-green-100 text-sm">{editingProperty.title || editingProperty.property_name}</p>
                  </div>
                </div>
                <button onClick={() => setShowEditModal(false)} className="p-2 hover:bg-white dark:bg-gray-800/10 rounded-lg transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Tabs */}
              <div className="flex border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                <button
                  onClick={() => setEditTab('images')}
                  className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${editTab === 'images' ? 'text-green-600 dark:text-green-400 border-b dark:border-gray-700-2 border-green-600 bg-white dark:bg-gray-800' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300'}`}
                >
                  📷 Images
                </button>
                <button
                  onClick={() => setEditTab('room_types')}
                  className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${editTab === 'room_types' ? 'text-green-600 dark:text-green-400 border-b dark:border-gray-700-2 border-green-600 bg-white dark:bg-gray-800' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300'}`}
                >
                  🏠 Room Types
                </button>
                <button
                  onClick={() => setEditTab('amenities')}
                  className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${editTab === 'amenities' ? 'text-green-600 dark:text-green-400 border-b dark:border-gray-700-2 border-green-600 bg-white dark:bg-gray-800' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300'}`}
                >
                  ✨ Amenities
                </button>
                <button
                  onClick={() => setEditTab('rooms')}
                  className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${editTab === 'rooms' ? 'text-green-600 dark:text-green-400 border-b dark:border-gray-700-2 border-green-600 bg-white dark:bg-gray-800' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300'}`}
                >
                  🛏️ Rooms
                </button>
              </div>

              {/* Modal Content */}
              <div className="flex-1 overflow-y-auto p-6">
                {/* Images Tab */}
                {editTab === 'images' && (
                  <div className="space-y-6">
                    <div className="bg-blue-50 dark:bg-blue-900/30 border dark:border-gray-700 border-blue-200 dark:border-blue-800 rounded-lg p-4">
                      <p className="text-blue-800 dark:text-blue-200 text-sm">
                        <strong>Note:</strong> Upload images for this property. Existing images will be preserved.
                      </p>
                    </div>

                    <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center hover:border-green-400 transition-colors">
                      <input
                        type="file"
                        id="editImageUpload"
                        multiple
                        accept="image/*"
                        onChange={handleEditImageUpload}
                        className="hidden"
                      />
                      <label htmlFor="editImageUpload" className="cursor-pointer">
                        <Upload className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                        <p className="text-gray-600 dark:text-gray-300 font-medium">Click to upload images</p>
                        <p className="text-gray-400 text-sm mt-1">PNG, JPG up to 10MB each</p>
                      </label>
                    </div>

                    {editImages.length > 0 && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                          New Images to Add ({editImages.length})
                        </label>
                        <div className="grid grid-cols-2 gap-4">
                          {editImages.map((img) => (
                            <div key={img.id} className="relative border dark:border-gray-700 rounded-lg overflow-hidden bg-gray-50 dark:bg-gray-900">
                              <img src={img.preview} alt={img.caption} className="w-full h-32 object-cover" />
                              <button
                                type="button"
                                onClick={() => removeEditImage(img.id)}
                                className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                              >
                                <X className="w-4 h-4" />
                              </button>
                              <div className="p-3 space-y-2">
                                <select
                                  value={img.type}
                                  onChange={(e) => updateEditImage(img.id, 'type', e.target.value)}
                                  className="w-full text-sm border dark:border-gray-700 rounded px-2 py-1"
                                >
                                  {IMAGE_TYPE_OPTIONS.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.icon} {opt.label}</option>
                                  ))}
                                </select>
                                <input
                                  type="text"
                                  value={img.caption}
                                  onChange={(e) => updateEditImage(img.id, 'caption', e.target.value)}
                                  placeholder="Caption"
                                  className="w-full text-sm border dark:border-gray-700 rounded px-2 py-1"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <button
                      onClick={handleSubmitEdit}
                      disabled={editSubmitting || editImages.length === 0}
                      className="w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {editSubmitting ? (
                        <><div className="w-4 h-4 border-2 border-white border-t dark:border-gray-700-transparent rounded-full animate-spin" /> Uploading...</>
                      ) : (
                        <><Upload className="w-4 h-4" /> Add {editImages.length || 0} Image{editImages.length !== 1 ? 's' : ''}</>
                      )}
                    </button>
                  </div>
                )}

                {/* Room Types Tab */}
                {editTab === 'room_types' && (
                  <div className="space-y-6">
                    <div className="bg-indigo-50 dark:bg-indigo-900/30 border dark:border-gray-700 border-indigo-200 dark:border-indigo-800 rounded-lg p-4">
                      <p className="text-indigo-800 dark:text-indigo-200 text-sm">
                        <strong>Configure room types and availability.</strong> Set the number of rooms, available rooms, and rent for each sharing type.
                      </p>
                    </div>

                    {/* Single Room */}
                    <div className="bg-blue-50 dark:bg-blue-900/30 rounded-xl p-4 border dark:border-gray-700 border-blue-200 dark:border-blue-800">
                      <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-3 flex items-center gap-2">
                        🛏️ Single Room (1 person per room)
                      </h4>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Total Rooms</label>
                          <input
                            type="number"
                            min="0"
                            value={editRoomTypes.single.total}
                            onChange={(e) => setEditRoomTypes(prev => ({ ...prev, single: { ...prev.single, total: parseInt(e.target.value) || 0 } }))}
                            className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Available</label>
                          <input
                            type="number"
                            min="0"
                            value={editRoomTypes.single.available}
                            onChange={(e) => setEditRoomTypes(prev => ({ ...prev, single: { ...prev.single, available: parseInt(e.target.value) || 0 } }))}
                            className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Rent (₹/month)</label>
                          <input
                            type="number"
                            min="0"
                            value={editRoomTypes.single.rent}
                            onChange={(e) => setEditRoomTypes(prev => ({ ...prev, single: { ...prev.single, rent: parseInt(e.target.value) || 0 } }))}
                            className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Double Sharing */}
                    <div className="bg-green-50 dark:bg-green-900/30 rounded-xl p-4 border dark:border-gray-700 border-green-200 dark:border-green-800">
                      <h4 className="font-semibold text-green-800 dark:text-green-200 mb-3 flex items-center gap-2">
                        👥 Double Sharing (2 persons per room)
                      </h4>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Total Rooms</label>
                          <input
                            type="number"
                            min="0"
                            value={editRoomTypes.doubleShare.total}
                            onChange={(e) => setEditRoomTypes(prev => ({ ...prev, doubleShare: { ...prev.doubleShare, total: parseInt(e.target.value) || 0 } }))}
                            className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Available</label>
                          <input
                            type="number"
                            min="0"
                            value={editRoomTypes.doubleShare.available}
                            onChange={(e) => setEditRoomTypes(prev => ({ ...prev, doubleShare: { ...prev.doubleShare, available: parseInt(e.target.value) || 0 } }))}
                            className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Rent (₹/bed/month)</label>
                          <input
                            type="number"
                            min="0"
                            value={editRoomTypes.doubleShare.rent}
                            onChange={(e) => setEditRoomTypes(prev => ({ ...prev, doubleShare: { ...prev.doubleShare, rent: parseInt(e.target.value) || 0 } }))}
                            className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Triple Sharing */}
                    <div className="bg-yellow-50 dark:bg-yellow-900/30 rounded-xl p-4 border dark:border-gray-700 border-yellow-200 dark:border-yellow-800">
                      <h4 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-3 flex items-center gap-2">
                        👨‍👩‍👦 Triple Sharing (3 persons per room)
                      </h4>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Total Rooms</label>
                          <input
                            type="number"
                            min="0"
                            value={editRoomTypes.tripleShare.total}
                            onChange={(e) => setEditRoomTypes(prev => ({ ...prev, tripleShare: { ...prev.tripleShare, total: parseInt(e.target.value) || 0 } }))}
                            className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Available</label>
                          <input
                            type="number"
                            min="0"
                            value={editRoomTypes.tripleShare.available}
                            onChange={(e) => setEditRoomTypes(prev => ({ ...prev, tripleShare: { ...prev.tripleShare, available: parseInt(e.target.value) || 0 } }))}
                            className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Rent (₹/bed/month)</label>
                          <input
                            type="number"
                            min="0"
                            value={editRoomTypes.tripleShare.rent}
                            onChange={(e) => setEditRoomTypes(prev => ({ ...prev, tripleShare: { ...prev.tripleShare, rent: parseInt(e.target.value) || 0 } }))}
                            className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Four Sharing */}
                    <div className="bg-purple-50 dark:bg-purple-900/30 rounded-xl p-4 border dark:border-gray-700 border-purple-200 dark:border-purple-800">
                      <h4 className="font-semibold text-purple-800 dark:text-purple-200 mb-3 flex items-center gap-2">
                        👨‍👩‍👦‍👦 Four Sharing (4 persons per room)
                      </h4>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Total Rooms</label>
                          <input
                            type="number"
                            min="0"
                            value={editRoomTypes.fourShare.total}
                            onChange={(e) => setEditRoomTypes(prev => ({ ...prev, fourShare: { ...prev.fourShare, total: parseInt(e.target.value) || 0 } }))}
                            className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Available</label>
                          <input
                            type="number"
                            min="0"
                            value={editRoomTypes.fourShare.available}
                            onChange={(e) => setEditRoomTypes(prev => ({ ...prev, fourShare: { ...prev.fourShare, available: parseInt(e.target.value) || 0 } }))}
                            className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Rent (₹/bed/month)</label>
                          <input
                            type="number"
                            min="0"
                            value={editRoomTypes.fourShare.rent}
                            onChange={(e) => setEditRoomTypes(prev => ({ ...prev, fourShare: { ...prev.fourShare, rent: parseInt(e.target.value) || 0 } }))}
                            className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Dormitory */}
                    <div className="bg-orange-50 dark:bg-orange-900/30 rounded-xl p-4 border dark:border-gray-700 border-orange-200 dark:border-orange-800">
                      <h4 className="font-semibold text-orange-800 dark:text-orange-200 mb-3 flex items-center gap-2">
                        🏢 Dormitory (6+ persons per room)
                      </h4>
                      <div className="grid grid-cols-4 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Total Rooms</label>
                          <input
                            type="number"
                            min="0"
                            value={editRoomTypes.dormitory.total}
                            onChange={(e) => setEditRoomTypes(prev => ({ ...prev, dormitory: { ...prev.dormitory, total: parseInt(e.target.value) || 0 } }))}
                            className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Available</label>
                          <input
                            type="number"
                            min="0"
                            value={editRoomTypes.dormitory.available}
                            onChange={(e) => setEditRoomTypes(prev => ({ ...prev, dormitory: { ...prev.dormitory, available: parseInt(e.target.value) || 0 } }))}
                            className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Beds/Room</label>
                          <input
                            type="number"
                            min="1"
                            value={editRoomTypes.dormitory.bedsPerRoom || 6}
                            onChange={(e) => setEditRoomTypes(prev => ({ ...prev, dormitory: { ...prev.dormitory, bedsPerRoom: parseInt(e.target.value) || 6 } }))}
                            className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Rent (₹/bed)</label>
                          <input
                            type="number"
                            min="0"
                            value={editRoomTypes.dormitory.rent}
                            onChange={(e) => setEditRoomTypes(prev => ({ ...prev, dormitory: { ...prev.dormitory, rent: parseInt(e.target.value) || 0 } }))}
                            className="w-full px-3 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Save Button */}
                    <button
                      onClick={handleSaveRoomTypes}
                      disabled={editSubmitting}
                      className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {editSubmitting ? (
                        <><div className="w-4 h-4 border-2 border-white border-t dark:border-gray-700-transparent rounded-full animate-spin" /> Saving...</>
                      ) : (
                        <>💾 Save Room Types</>
                      )}
                    </button>
                  </div>
                )}

                {/* Amenities Tab */}
                {editTab === 'amenities' && (
                  <div className="space-y-6">
                    <div className="bg-purple-50 dark:bg-purple-900/30 border dark:border-gray-700 border-purple-200 dark:border-purple-800 rounded-lg p-4">
                      <p className="text-purple-800 dark:text-purple-200 text-sm">
                        <strong>Select amenities</strong> available at this property. Click to toggle.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {AMENITY_OPTIONS.map(({ name, display }) => (
                        <button
                          key={name}
                          type="button"
                          onClick={() => toggleEditAmenity(name)}
                          className={`p-3 rounded-lg border dark:border-gray-700 text-sm text-left transition-all ${
                            editAmenities.includes(name)
                              ? 'border-green-500 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 ring-2 ring-green-200'
                              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {editAmenities.includes(name) && (
                              <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
                            )}
                            <span>{display}</span>
                          </div>
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={handleSaveAmenities}
                      disabled={editSubmitting}
                      className="w-full px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {editSubmitting ? (
                        <><div className="w-4 h-4 border-2 border-white border-t dark:border-gray-700-transparent rounded-full animate-spin" /> Saving...</>
                      ) : (
                        <><Check className="w-4 h-4" /> Save Amenities ({editAmenities.length})</>
                      )}
                    </button>
                  </div>
                )}

                {/* Rooms Tab */}
                {editTab === 'rooms' && (
                  <div className="space-y-6">
                    <div className="bg-orange-50 dark:bg-orange-900/30 border dark:border-gray-700 border-orange-200 dark:border-orange-800 rounded-lg p-4">
                      <p className="text-orange-800 dark:text-orange-200 text-sm">
                        <strong>Add rooms</strong> to show availability and pricing details.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Room Type</label>
                        <select
                          value={newRoom.room_type}
                          onChange={(e) => setNewRoom(prev => ({ ...prev, room_type: e.target.value as any }))}
                          className="w-full border dark:border-gray-700 rounded-lg px-3 py-2"
                        >
                          <option value="single">Single Sharing</option>
                          <option value="double">Double Sharing</option>
                          <option value="triple">Triple Sharing</option>
                          <option value="four">Four Sharing</option>
                          <option value="dormitory">Dormitory</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Rent per Month (₹)</label>
                        <input
                          type="number"
                          min={0}
                          value={newRoom.rent_per_bed}
                          onChange={(e) => setNewRoom(prev => ({ ...prev, rent_per_bed: parseInt(e.target.value) || 0 }))}
                          placeholder="Monthly rent for this room type"
                          className="w-full border dark:border-gray-700 rounded-lg px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Total Rooms</label>
                        <input
                          type="number"
                          min={0}
                          value={newRoom.total_beds}
                          onChange={(e) => setNewRoom(prev => ({ ...prev, total_beds: parseInt(e.target.value) || 0 }))}
                          placeholder="Total rooms of this type"
                          className="w-full border dark:border-gray-700 rounded-lg px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Available Rooms</label>
                        <input
                          type="number"
                          min={0}
                          value={newRoom.available_beds || 0}
                          onChange={(e) => setNewRoom(prev => ({ ...prev, available_beds: parseInt(e.target.value) || 0 }))}
                          placeholder="Currently available"
                          className="w-full border dark:border-gray-700 rounded-lg px-3 py-2"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newRoom.is_attached_bathroom}
                          onChange={(e) => setNewRoom(prev => ({ ...prev, is_attached_bathroom: e.target.checked }))}
                          className="rounded"
                        />
                        <span className="text-sm">Attached Bathroom</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newRoom.is_ac}
                          onChange={(e) => setNewRoom(prev => ({ ...prev, is_ac: e.target.checked }))}
                          className="rounded"
                        />
                        <span className="text-sm">Air Conditioned</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newRoom.is_furnished}
                          onChange={(e) => setNewRoom(prev => ({ ...prev, is_furnished: e.target.checked }))}
                          className="rounded"
                        />
                        <span className="text-sm">Furnished</span>
                      </label>
                    </div>

                    <button
                      onClick={handleAddRoom}
                      disabled={editSubmitting}
                      className="w-full px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {editSubmitting ? (
                        <><div className="w-4 h-4 border-2 border-white border-t dark:border-gray-700-transparent rounded-full animate-spin" /> Adding...</>
                      ) : (
                        <><Plus className="w-4 h-4" /> Add Room</>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-900 flex justify-end">
                <button
                  onClick={() => setShowEditModal(false)}
                  className="px-6 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AccommodationManagement;
