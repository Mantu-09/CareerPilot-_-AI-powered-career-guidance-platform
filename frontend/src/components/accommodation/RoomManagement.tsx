import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Trash2,
  Edit2,
  Save,
  X,
  Bed,
  DoorOpen,
  Snowflake,
  Sofa,
  Bath,
  CheckCircle,
  XCircle,
  Wrench,
  ChevronDown,
  Loader2
} from 'lucide-react';
import { API_BASE_URL } from '../../config/apiBaseUrl';



interface Room {
  id?: string;
  room_number?: string;
  room_name?: string;
  floor_number: number;
  room_type: 'single' | 'sharing_2' | 'sharing_3' | 'sharing_4' | 'dormitory';
  total_beds: number;
  available_beds: number;
  room_size_sqft?: number;
  rent_per_bed: number;
  rent_per_room?: number;
  is_attached_bathroom: boolean;
  is_balcony: boolean;
  is_ac: boolean;
  is_furnished: boolean;
  is_available?: boolean;
}

const ROOM_STATUSES = [
  { value: 'available', label: 'Available', icon: CheckCircle, color: 'text-green-600 dark:text-green-400', bg: 'bg-green-100 dark:bg-green-900/40', textColor: 'text-green-700 dark:text-green-300' },
  { value: 'booked', label: 'Fully Booked', icon: XCircle, color: 'text-red-600 dark:text-red-400', bg: 'bg-red-100 dark:bg-red-900/40', textColor: 'text-red-700 dark:text-red-300' },
  { value: 'maintenance', label: 'Under Maintenance', icon: Wrench, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-100 dark:bg-amber-900/40', textColor: 'text-amber-700 dark:text-amber-300' },
];

interface RoomManagementProps {
  propertyId: string;
  onRoomsChange?: (rooms: Room[]) => void;
  readOnly?: boolean;
}

const ROOM_TYPES = [
  { value: 'single', label: 'Single Occupancy', beds: 1, icon: '🛏️' },
  { value: 'sharing_2', label: 'Double Sharing', beds: 2, icon: '🛏️🛏️' },
  { value: 'sharing_3', label: 'Triple Sharing', beds: 3, icon: '👥' },
  { value: 'sharing_4', label: 'Four Sharing', beds: 4, icon: '👨‍👩‍👦‍👦' },
  { value: 'dormitory', label: 'Dormitory', beds: 6, icon: '🏢' }
];

const RoomManagement: React.FC<RoomManagementProps> = ({ propertyId, onRoomsChange, readOnly = false }) => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [statusMenuOpen, setStatusMenuOpen] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

  const emptyRoom: Room = {
    room_number: '',
    room_name: '',
    floor_number: 0,
    room_type: 'single',
    total_beds: 1,
    available_beds: 1,
    room_size_sqft: undefined,
    rent_per_bed: 0,
    rent_per_room: undefined,
    is_attached_bathroom: false,
    is_balcony: false,
    is_ac: false,
    is_furnished: false
  };

  const [formData, setFormData] = useState<Room>(emptyRoom);

  // Fetch rooms
  useEffect(() => {
    if (propertyId) {
      fetchRooms();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [propertyId]);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/v1/accommodation/rooms/property/${propertyId}`);
      const data = await response.json();
      if (data.success) {
        setRooms(data.data.rooms || []);
        onRoomsChange?.(data.data.rooms || []);
      }
    } catch (err) {
      console.error('Error fetching rooms:', err);
      setError('Failed to load rooms');
    } finally {
      setLoading(false);
    }
  };

  const handleRoomTypeChange = (roomType: 'single' | 'sharing_2' | 'sharing_3' | 'sharing_4' | 'dormitory') => {
    const selectedType = ROOM_TYPES.find(t => t.value === roomType);
    setFormData(prev => ({
      ...prev,
      room_type: roomType,
      total_beds: selectedType?.beds || 1,
      available_beds: selectedType?.beds || 1
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.rent_per_bed || formData.rent_per_bed <= 0) {
      setError('Please enter a valid rent amount');
      return;
    }

    try {
      const url = editingRoom?.id 
        ? `${API_BASE_URL}/api/v1/accommodation/rooms/${editingRoom.id}`
        : `${API_BASE_URL}/api/v1/accommodation/rooms`;
      
      const method = editingRoom?.id ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          property_id: propertyId
        })
      });

      const data = await response.json();

      if (data.success) {
        setSuccessMessage(editingRoom?.id ? 'Room updated successfully!' : 'Room added successfully!');
        setTimeout(() => setSuccessMessage(null), 3000);
        setShowAddForm(false);
        setEditingRoom(null);
        setFormData(emptyRoom);
        fetchRooms();
      } else {
        setError(data.message || 'Failed to save room');
      }
    } catch (err) {
      console.error('Error saving room:', err);
      setError('Failed to save room');
    }
  };

  const handleDelete = async (roomId: string) => {
    if (!window.confirm('Are you sure you want to delete this room?')) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/accommodation/rooms/${roomId}`, {
        method: 'DELETE'
      });

      const data = await response.json();
      if (data.success) {
        setSuccessMessage('Room deleted successfully!');
        setTimeout(() => setSuccessMessage(null), 3000);
        fetchRooms();
      } else {
        setError(data.message || 'Failed to delete room');
      }
    } catch (err) {
      setError('Failed to delete room');
    }
  };

  const startEdit = (room: Room) => {
    setFormData(room);
    setEditingRoom(room);
    setShowAddForm(true);
  };

  const cancelForm = () => {
    setShowAddForm(false);
    setEditingRoom(null);
    setFormData(emptyRoom);
    setError(null);
  };

  const handleStatusChange = async (room: Room, status: string) => {
    if (!room.id) return;
    setUpdatingStatus(room.id);
    setStatusMenuOpen(null);
    try {
      const updateData: any = { ...room, property_id: propertyId };
      if (status === 'available') {
        updateData.is_available = true;
        updateData.available_beds = room.total_beds;
      } else if (status === 'booked') {
        updateData.is_available = true;
        updateData.available_beds = 0;
      } else {
        updateData.is_available = false;
        updateData.available_beds = 0;
      }
      const res = await fetch(`${API_BASE_URL}/api/v1/accommodation/rooms/${room.id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMessage(`Room marked as "${ROOM_STATUSES.find(s => s.value === status)?.label}"!`);
        setTimeout(() => setSuccessMessage(null), 3000);
        fetchRooms();
      } else { setError(data.message || 'Failed to update'); }
    } catch { setError('Failed to update room status'); }
    finally { setUpdatingStatus(null); }
  };

  const getRoomStatus = (room: Room): string => {
    if (room.is_available === false) return 'maintenance';
    if (room.available_beds === 0) return 'booked';
    return 'available';
  };

  // Group rooms by type for display
  const roomsByType = rooms.reduce((acc, room) => {
    if (!acc[room.room_type]) acc[room.room_type] = [];
    acc[room.room_type].push(room);
    return acc;
  }, {} as Record<string, Room[]>);

  const totalBeds = rooms.reduce((sum, r) => sum + r.total_beds, 0);
  const availableBeds = rooms.reduce((sum, r) => sum + r.available_beds, 0);

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
        <div className="grid gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-24 bg-gray-100 dark:bg-gray-800 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Room Management</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {rooms.length} rooms • {totalBeds} total beds • {availableBeds} available
          </p>
        </div>
        {!readOnly && (
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
          >
            <Plus className="w-4 h-4" />
            Add Room
          </button>
        )}
      </div>

      {/* Messages */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg"
          >
            {error}
          </motion.div>
        )}
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-4 py-3 rounded-lg"
          >
            {successMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add/Edit Form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-semibold text-gray-900 dark:text-white">
                {editingRoom ? 'Edit Room' : 'Add New Room'}
              </h4>
              <button onClick={cancelForm} className="text-gray-400 hover:text-gray-600 dark:text-gray-400" title="Close form" aria-label="Close form">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Room Type Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Room Type *
                </label>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {ROOM_TYPES.map(type => (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => handleRoomTypeChange(type.value as Room['room_type'])}
                      className={`p-4 rounded-xl border-2 text-center transition ${
                        formData.room_type === type.value
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:border-gray-600'
                      }`}
                    >
                      <span className="text-2xl block mb-1">{type.icon}</span>
                      <span className="text-sm font-medium">{type.label}</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 block">{type.beds} bed(s)</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Room Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Room Name/Number
                  </label>
                  <input
                    type="text"
                    value={formData.room_name || ''}
                    onChange={e => setFormData(prev => ({ ...prev, room_name: e.target.value }))}
                    placeholder="e.g., Room 101, Deluxe Room"
                    className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Floor Number
                  </label>
                  <select
                    value={formData.floor_number}
                    onChange={e => setFormData(prev => ({ ...prev, floor_number: parseInt(e.target.value) }))}
                    className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    title="Floor Number"
                  >
                    <option value={0}>Ground Floor</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(floor => (
                      <option key={floor} value={floor}>Floor {floor}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Room Size (sq.ft)
                  </label>
                  <input
                    type="number"
                    value={formData.room_size_sqft || ''}
                    onChange={e => setFormData(prev => ({ ...prev, room_size_sqft: parseInt(e.target.value) || undefined }))}
                    placeholder="e.g., 150"
                    className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Beds & Pricing */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Total Beds
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={formData.total_beds}
                    onChange={e => setFormData(prev => ({ 
                      ...prev, 
                      total_beds: parseInt(e.target.value) || 1,
                      available_beds: Math.min(prev.available_beds, parseInt(e.target.value) || 1)
                    }))}
                    className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Available Beds
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={formData.total_beds}
                    value={formData.available_beds}
                    onChange={e => setFormData(prev => ({ ...prev, available_beds: parseInt(e.target.value) || 0 }))}
                    className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Rent per Bed (₹/month) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.rent_per_bed || ''}
                    onChange={e => setFormData(prev => ({ ...prev, rent_per_bed: parseInt(e.target.value) || 0 }))}
                    placeholder="e.g., 5000"
                    className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Rent per Room (₹/month)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.rent_per_room || ''}
                    onChange={e => setFormData(prev => ({ ...prev, rent_per_room: parseInt(e.target.value) || undefined }))}
                    placeholder="Optional"
                    className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Room Features */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Room Features
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { key: 'is_attached_bathroom', label: 'Attached Bathroom', icon: Bath },
                    { key: 'is_ac', label: 'Air Conditioned', icon: Snowflake },
                    { key: 'is_furnished', label: 'Furnished', icon: Sofa },
                    { key: 'is_balcony', label: 'Balcony', icon: DoorOpen }
                  ].map(feature => (
                    <label
                      key={feature.key}
                      className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition ${
                        formData[feature.key as keyof Room]
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:border-gray-600'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={!!formData[feature.key as keyof Room]}
                        onChange={e => setFormData(prev => ({ ...prev, [feature.key]: e.target.checked }))}
                        className="sr-only"
                      />
                      <feature.icon className={`w-5 h-5 ${formData[feature.key as keyof Room] ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400'}`} />
                      <span className={`text-sm font-medium ${formData[feature.key as keyof Room] ? 'text-indigo-700 dark:text-indigo-300' : 'text-gray-600 dark:text-gray-300'}`}>
                        {feature.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t dark:border-gray-700">
                <button
                  type="button"
                  onClick={cancelForm}
                  className="px-6 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                >
                  <Save className="w-4 h-4" />
                  {editingRoom ? 'Update Room' : 'Add Room'}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Rooms List */}
      {rooms.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 dark:bg-gray-900 rounded-xl">
          <Bed className="w-12 h-12 mx-auto text-gray-300 mb-3" />
          <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-1">No Rooms Added Yet</h4>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Add different room types with their prices and availability
          </p>
          {!readOnly && (
            <button
              onClick={() => setShowAddForm(true)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
              Add Your First Room
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {ROOM_TYPES.filter(type => roomsByType[type.value]).map(type => (
            <div key={type.value} className="bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
              {/* Type Header */}
              <div className="bg-gray-50 dark:bg-gray-900 px-4 py-3 border-b dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{type.icon}</span>
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white">{type.label}</h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {roomsByType[type.value].length} room(s) • 
                        {roomsByType[type.value].reduce((sum, r) => sum + r.available_beds, 0)} beds available
                      </p>
                    </div>
                  </div>
                  <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
                    ₹{Math.min(...roomsByType[type.value].map(r => r.rent_per_bed)).toLocaleString()}/bed
                  </p>
                </div>
              </div>

              {/* Rooms */}
              <div className="divide-y">
                {roomsByType[type.value].map(room => (
                  <div key={room.id} className={`p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 ${room.is_available === false ? 'opacity-60' : ''}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        getRoomStatus(room) === 'available' ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300' :
                        getRoomStatus(room) === 'booked' ? 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300' :
                        'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300'
                      }`}>
                        <Bed className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-900 dark:text-white">
                            {room.room_name || `Room ${room.room_number || ''}`}
                          </p>
                          {(() => {
                            const st = ROOM_STATUSES.find(s => s.value === getRoomStatus(room))!;
                            return (
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${st.bg} ${st.textColor}`}>
                                <st.icon className="w-3 h-3" />
                                {st.label}
                              </span>
                            );
                          })()}
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Floor {room.floor_number} • {room.available_beds}/{room.total_beds} beds available
                          {room.is_ac && ' • AC'}
                          {room.is_attached_bathroom && ' • Attached Bath'}
                          {room.is_furnished && ' • Furnished'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900 dark:text-white">
                        ₹{room.rent_per_bed.toLocaleString()}/bed
                      </span>
                      {!readOnly && (
                        <>
                          {/* Status Dropdown */}
                          <div className="relative">
                            <button
                              onClick={() => setStatusMenuOpen(statusMenuOpen === room.id ? null : room.id!)}
                              disabled={updatingStatus === room.id}
                              className={`flex items-center gap-1 px-2 py-1.5 text-xs font-medium rounded-lg border dark:border-gray-700 transition ${
                                getRoomStatus(room) === 'available' ? 'border-green-300 dark:border-green-700 text-green-700 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 dark:bg-green-900/30 dark:hover:bg-green-900/30' :
                                getRoomStatus(room) === 'booked' ? 'border-red-300 dark:border-red-700 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 dark:hover:bg-red-900/30' :
                                'border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/30 dark:bg-amber-900/30 dark:hover:bg-amber-900/30'
                              }`}
                              title="Change room status"
                            >
                              {updatingStatus === room.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <ChevronDown className="w-3 h-3" />}
                              Status
                            </button>
                            {statusMenuOpen === room.id && (
                              <div className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-20 py-1">
                                {ROOM_STATUSES.map(st => (
                                  <button
                                    key={st.value}
                                    onClick={() => handleStatusChange(room, st.value)}
                                    className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 transition ${
                                      getRoomStatus(room) === st.value ? 'font-semibold' : ''
                                    }`}
                                  >
                                    <st.icon className={`w-4 h-4 ${st.color}`} />
                                    <span className="text-gray-700 dark:text-gray-300">{st.label}</span>
                                    {getRoomStatus(room) === st.value && <CheckCircle className="w-3 h-3 ml-auto text-indigo-600 dark:text-indigo-400" />}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                          <button
                            onClick={() => startEdit(room)}
                            className="p-2 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 rounded-lg transition"
                            title="Edit room"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => room.id && handleDelete(room.id)}
                            className="p-2 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-300 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 rounded-lg transition"
                            title="Delete room"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RoomManagement;
