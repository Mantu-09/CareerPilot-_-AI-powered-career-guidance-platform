import React, { useState, useEffect } from 'react';
import {
  Clock,
  Plus,
  Trash2,
  Save,
  Calendar,
  Video,
  Phone,
  MessageCircle,
  MapPin,
  AlertCircle,
  CheckCircle
} from 'lucide-react';

interface TimeSlot {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  sessionTypes: string[];
  isAvailable: boolean;
  maxAppointments: number;
}

interface BlockedSlot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  reason: string;
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const CounselorSchedule: React.FC = () => {
  const [schedule, setSchedule] = useState<TimeSlot[]>([]);
  const [blockedSlots, setBlockedSlots] = useState<BlockedSlot[]>([]);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data
    setSchedule([
      { id: '1', dayOfWeek: 1, startTime: '09:00', endTime: '17:00', sessionTypes: ['video', 'audio', 'chat'], isAvailable: true, maxAppointments: 8 },
      { id: '2', dayOfWeek: 2, startTime: '09:00', endTime: '17:00', sessionTypes: ['video', 'audio', 'chat'], isAvailable: true, maxAppointments: 8 },
      { id: '3', dayOfWeek: 3, startTime: '10:00', endTime: '18:00', sessionTypes: ['video', 'audio'], isAvailable: true, maxAppointments: 7 },
      { id: '4', dayOfWeek: 4, startTime: '09:00', endTime: '17:00', sessionTypes: ['video', 'audio', 'chat'], isAvailable: true, maxAppointments: 8 },
      { id: '5', dayOfWeek: 5, startTime: '09:00', endTime: '15:00', sessionTypes: ['video'], isAvailable: true, maxAppointments: 5 },
      { id: '6', dayOfWeek: 6, startTime: '10:00', endTime: '14:00', sessionTypes: ['video', 'audio'], isAvailable: true, maxAppointments: 4 },
    ]);
    setBlockedSlots([
      { id: '1', date: '2024-01-25', startTime: '09:00', endTime: '12:00', reason: 'Personal appointment' },
      { id: '2', date: '2024-01-30', startTime: '14:00', endTime: '17:00', reason: 'Training workshop' },
    ]);
    setLoading(false);
  }, []);

  const getSessionIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <Video className="w-4 h-4" />;
      case 'audio':
        return <Phone className="w-4 h-4" />;
      case 'chat':
        return <MessageCircle className="w-4 h-4" />;
      case 'in_person':
        return <MapPin className="w-4 h-4" />;
      default:
        return <Video className="w-4 h-4" />;
    }
  };

  const toggleSessionType = (dayId: string, type: string) => {
    setSchedule(prev => prev.map(slot => {
      if (slot.id === dayId) {
        const types = slot.sessionTypes.includes(type)
          ? slot.sessionTypes.filter(t => t !== type)
          : [...slot.sessionTypes, type];
        return { ...slot, sessionTypes: types };
      }
      return slot;
    }));
  };

  const updateSlotTime = (dayId: string, field: 'startTime' | 'endTime', value: string) => {
    setSchedule(prev => prev.map(slot => {
      if (slot.id === dayId) {
        return { ...slot, [field]: value };
      }
      return slot;
    }));
  };

  const toggleDayAvailability = (dayId: string) => {
    setSchedule(prev => prev.map(slot => {
      if (slot.id === dayId) {
        return { ...slot, isAvailable: !slot.isAvailable };
      }
      return slot;
    }));
  };

  const removeBlockedSlot = (id: string) => {
    setBlockedSlots(prev => prev.filter(slot => slot.id !== id));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Schedule</h1>
          <p className="text-gray-500 mt-1">Manage your availability and working hours</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowBlockModal(true)}
            className="inline-flex items-center px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <AlertCircle className="w-5 h-5 mr-2" />
            Block Time
          </button>
          <button
            onClick={() => setEditMode(!editMode)}
            className={`inline-flex items-center px-4 py-2 rounded-lg transition-colors ${
              editMode
                ? 'bg-green-500 text-white hover:bg-green-600'
                : 'bg-gradient-to-r from-teal-500 to-cyan-600 text-white hover:shadow-lg'
            }`}
          >
            {editMode ? (
              <>
                <Save className="w-5 h-5 mr-2" />
                Save Changes
              </>
            ) : (
              <>
                <Clock className="w-5 h-5 mr-2" />
                Edit Schedule
              </>
            )}
          </button>
        </div>
      </div>

      {/* Weekly Schedule */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800">Weekly Availability</h2>
          <p className="text-sm text-gray-500 mt-1">Set your regular working hours for each day</p>
        </div>
        <div className="divide-y divide-gray-100">
          {DAYS.map((day, index) => {
            const daySchedule = schedule.find(s => s.dayOfWeek === index);
            return (
              <div
                key={day}
                className={`p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 ${
                  !daySchedule?.isAvailable ? 'bg-gray-50' : ''
                }`}
              >
                <div className="flex items-center space-x-4">
                  <div className="w-24">
                    <span className="font-medium text-gray-800">{day}</span>
                  </div>
                  {editMode && daySchedule && (
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={daySchedule.isAvailable}
                        onChange={() => toggleDayAvailability(daySchedule.id)}
                        className="sr-only"
                      />
                      <div className={`w-11 h-6 rounded-full transition-colors ${
                        daySchedule.isAvailable ? 'bg-teal-500' : 'bg-gray-300'
                      }`}>
                        <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform ${
                          daySchedule.isAvailable ? 'translate-x-5' : 'translate-x-0.5'
                        } mt-0.5`}></div>
                      </div>
                    </label>
                  )}
                </div>

                {daySchedule?.isAvailable ? (
                  <div className="flex flex-col lg:flex-row lg:items-center gap-4 flex-1">
                    <div className="flex items-center space-x-2">
                      <input
                        type="time"
                        value={daySchedule.startTime}
                        onChange={(e) => updateSlotTime(daySchedule.id, 'startTime', e.target.value)}
                        disabled={!editMode}
                        className="px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-50"
                      />
                      <span className="text-gray-400">to</span>
                      <input
                        type="time"
                        value={daySchedule.endTime}
                        onChange={(e) => updateSlotTime(daySchedule.id, 'endTime', e.target.value)}
                        disabled={!editMode}
                        className="px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-50"
                      />
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-500">Session types:</span>
                      {['video', 'audio', 'chat'].map(type => (
                        <button
                          key={type}
                          onClick={() => editMode && toggleSessionType(daySchedule.id, type)}
                          disabled={!editMode}
                          className={`p-2 rounded-lg transition-colors ${
                            daySchedule.sessionTypes.includes(type)
                              ? 'bg-teal-100 text-teal-600'
                              : 'bg-gray-100 text-gray-400'
                          } ${!editMode ? 'cursor-default' : 'hover:bg-teal-50'}`}
                          title={type}
                        >
                          {getSessionIcon(type)}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-500">Max:</span>
                      <span className="px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-sm font-medium">
                        {daySchedule.maxAppointments} sessions
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex items-center">
                    <span className="text-gray-400">Unavailable</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Blocked Time Slots */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-gray-800">Blocked Time Slots</h2>
            <p className="text-sm text-gray-500 mt-1">Time periods when you're not available</p>
          </div>
        </div>
        <div className="p-5">
          {blockedSlots.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No blocked time slots</p>
            </div>
          ) : (
            <div className="space-y-3">
              {blockedSlots.map((slot) => (
                <div
                  key={slot.id}
                  className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-100"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                      <AlertCircle className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">
                        {new Date(slot.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
                      </p>
                      <p className="text-sm text-gray-500">
                        {slot.startTime} - {slot.endTime} • {slot.reason}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => removeBlockedSlot(slot.id)}
                    className="p-2 hover:bg-red-100 rounded-lg text-red-600"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Settings */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Session Settings</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Default session duration</span>
              <select className="px-3 py-2 border border-gray-200 rounded-lg">
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60" selected>60 minutes</option>
                <option value="90">90 minutes</option>
              </select>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Buffer between sessions</span>
              <select className="px-3 py-2 border border-gray-200 rounded-lg">
                <option value="0">No buffer</option>
                <option value="10">10 minutes</option>
                <option value="15" selected>15 minutes</option>
                <option value="30">30 minutes</option>
              </select>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Minimum notice for booking</span>
              <select className="px-3 py-2 border border-gray-200 rounded-lg">
                <option value="1">1 hour</option>
                <option value="2">2 hours</option>
                <option value="24" selected>24 hours</option>
                <option value="48">48 hours</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Booking Preferences</h3>
          <div className="space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-gray-600">Accept new client bookings</span>
              <div className="w-11 h-6 bg-teal-500 rounded-full">
                <div className="w-5 h-5 bg-white rounded-full shadow-md transform translate-x-5 mt-0.5"></div>
              </div>
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-gray-600">Automatic confirmation</span>
              <div className="w-11 h-6 bg-gray-300 rounded-full">
                <div className="w-5 h-5 bg-white rounded-full shadow-md transform translate-x-0.5 mt-0.5"></div>
              </div>
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-gray-600">Send reminders</span>
              <div className="w-11 h-6 bg-teal-500 rounded-full">
                <div className="w-5 h-5 bg-white rounded-full shadow-md transform translate-x-5 mt-0.5"></div>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* Block Time Modal */}
      {showBlockModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md">
            <div className="p-5 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800">Block Time Slot</h2>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                  <input
                    type="time"
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                  <input
                    type="time"
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                <input
                  type="text"
                  placeholder="e.g., Personal appointment"
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="p-5 border-t border-gray-100 flex space-x-3">
              <button
                onClick={() => setShowBlockModal(false)}
                className="flex-1 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowBlockModal(false)}
                className="flex-1 py-2 bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-lg hover:shadow-lg transition-shadow"
              >
                Block Time
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CounselorSchedule;
