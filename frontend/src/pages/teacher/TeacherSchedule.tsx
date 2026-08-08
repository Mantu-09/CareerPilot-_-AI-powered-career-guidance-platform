import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Video,
  MapPin,
  Clock,
  Users,
  X,  Trash2,} from 'lucide-react';

// Types
interface TimeSlot {
  start: string;
  end: string;
}

interface Availability {
  [key: string]: TimeSlot[];
}

// Empty initial data - will be populated from API
const initialEvents: any[] = [];

const initialAvailability: Availability = {
  Monday: [],
  Tuesday: [],
  Wednesday: [],
  Thursday: [],
  Friday: [],
  Saturday: [],
  Sunday: [],
};

const TeacherSchedule: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');
  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [events] = useState<any[]>(initialEvents);
  const [availability] = useState<Availability>(initialAvailability);

  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const timeSlots = Array.from({ length: 14 }, (_, i) => `${(i + 8).toString().padStart(2, '0')}:00`);

  const getWeekDates = () => {
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
    
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      return date;
    });
  };

  const weekDates = getWeekDates();

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() + (direction === 'next' ? 7 : -7));
    setCurrentDate(newDate);
  };

  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const getEventsForDate = (date: Date) => {
    const dateStr = formatDate(date);
    return events.filter(event => event.date === dateStr);
  };

  const getEventColor = (type: string, status: string) => {
    if (status === 'pending') return 'bg-yellow-100 dark:bg-yellow-900/40 border-yellow-300 dark:border-yellow-700 text-yellow-800 dark:text-yellow-200';
    switch (type) {
      case 'demo': return 'bg-purple-100 dark:bg-purple-900/40 border-purple-300 dark:border-purple-700 text-purple-800 dark:text-purple-200';
      case 'group': return 'bg-blue-100 dark:bg-blue-900/40 border-blue-300 dark:border-blue-700 text-blue-800 dark:text-blue-200';
      default: return 'bg-indigo-100 dark:bg-indigo-900/40 border-indigo-300 dark:border-indigo-700 text-indigo-800 dark:text-indigo-200';
    }
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Schedule</h1>
          <p className="text-gray-500 dark:text-gray-400">Manage your teaching schedule and availability</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowAvailabilityModal(true)}
            className="flex items-center gap-2 px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700"
          >
            <Clock size={18} />
            Set Availability
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
            <Plus size={18} />
            Block Time
          </button>
        </div>
      </div>

      {/* Calendar Navigation */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
        <div className="p-4 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <button 
                onClick={() => navigateWeek('prev')}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <ChevronLeft size={20} />
              </button>
              <button 
                onClick={() => navigateWeek('next')}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <ChevronRight size={20} />
              </button>
            </div>
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
              {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h2>
            <button 
              onClick={() => setCurrentDate(new Date())}
              className="px-3 py-1 text-sm text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 rounded-lg"
            >
              Today
            </button>
          </div>
          <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            <button 
              onClick={() => setViewMode('week')}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                viewMode === 'week' ? 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 shadow-sm' : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              Week
            </button>
            <button 
              onClick={() => setViewMode('month')}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                viewMode === 'month' ? 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 shadow-sm' : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              Month
            </button>
          </div>
        </div>

        {/* Week View */}
        <div className="overflow-x-auto">
          <div className="min-w-[800px]">
            {/* Days Header */}
            <div className="grid grid-cols-8 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700">
              <div className="p-3 text-center text-xs text-gray-500 dark:text-gray-400">
                <Clock size={16} className="mx-auto" />
              </div>
              {weekDates.map((date, index) => (
                <div 
                  key={index} 
                  className={`p-3 text-center border-l dark:border-gray-700 border-gray-100 dark:border-gray-700 ${
                    isToday(date) ? 'bg-indigo-50 dark:bg-indigo-900/30' : ''
                  }`}
                >
                  <p className="text-xs text-gray-500 dark:text-gray-400">{daysOfWeek[date.getDay()].slice(0, 3)}</p>
                  <p className={`text-lg font-semibold ${
                    isToday(date) ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-800 dark:text-gray-100'
                  }`}>
                    {date.getDate()}
                  </p>
                </div>
              ))}
            </div>

            {/* Time Grid */}
            <div className="relative">
              {timeSlots.map((time, timeIndex) => (
                <div key={time} className="grid grid-cols-8 border-b dark:border-gray-700 border-gray-50">
                  <div className="p-2 text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400 text-right pr-3">
                    {time}
                  </div>
                  {weekDates.map((date, dateIndex) => {
                    const events = getEventsForDate(date).filter(
                      e => e.startTime === time
                    );
                    return (
                      <div 
                        key={dateIndex} 
                        className={`relative h-16 border-l dark:border-gray-700 border-gray-100 dark:border-gray-700 ${
                          isToday(date) ? 'bg-indigo-50 dark:bg-indigo-900/30/30' : ''
                        }`}
                      >
                        {events.map((event) => (
                          <div
                            key={event.id}
                            onClick={() => setSelectedEvent(event)}
                            className={`absolute inset-x-1 top-1 p-2 rounded-lg border dark:border-gray-700 cursor-pointer hover:opacity-90 transition-opacity ${
                              getEventColor(event.type, event.status)
                            }`}
                            style={{
                              minHeight: '56px',
                            }}
                          >
                            <p className="text-xs font-medium truncate">{event.title}</p>
                            <p className="text-xs opacity-75">{event.startTime}</p>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4">
        <span className="text-sm text-gray-500 dark:text-gray-400">Legend:</span>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-indigo-200 dark:bg-indigo-900/50 border dark:border-gray-700 border-indigo-300 dark:border-indigo-700"></div>
          <span className="text-sm text-gray-600 dark:text-gray-300">Regular</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-purple-200 dark:bg-purple-900/50 border dark:border-gray-700 border-purple-300 dark:border-purple-700"></div>
          <span className="text-sm text-gray-600 dark:text-gray-300">Demo</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-blue-200 dark:bg-blue-900/50 border dark:border-gray-700 border-blue-300 dark:border-blue-700"></div>
          <span className="text-sm text-gray-600 dark:text-gray-300">Group</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-yellow-200 dark:bg-yellow-900/50 border dark:border-gray-700 border-yellow-300 dark:border-yellow-700"></div>
          <span className="text-sm text-gray-600 dark:text-gray-300">Pending</span>
        </div>
      </div>

      {/* Upcoming Sessions Quick View */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm p-5">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Upcoming Sessions</h3>
        <div className="space-y-3">
          {events.length > 0 ? events.slice(0, 4).map((event) => (
            <div key={event.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  event.mode === 'online' ? 'bg-indigo-100 dark:bg-indigo-900/40' : 'bg-green-100 dark:bg-green-900/40'
                }`}>
                  {event.mode === 'online' ? (
                    <Video className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  ) : (
                    <MapPin className="w-5 h-5 text-green-600 dark:text-green-400" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-800 dark:text-gray-100">{event.title}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {new Date(event.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} • {event.startTime}
                  </p>
                </div>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                event.status === 'confirmed' ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300' : 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300'
              }`}>
                {event.status}
              </span>
            </div>
          )) : (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <p>No upcoming sessions</p>
            </div>
          )}
        </div>
      </div>

      {/* Event Detail Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md">
            <div className="p-6 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">Session Details</h2>
              <button onClick={() => setSelectedEvent(null)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">{selectedEvent.title}</h3>
                <p className="text-gray-500 dark:text-gray-400">{selectedEvent.subject}</p>
              </div>
              
              <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                <Users className="w-5 h-5 text-gray-400" />
                <span>{selectedEvent.studentName}</span>
              </div>

              <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                <Clock className="w-5 h-5 text-gray-400" />
                <span>
                  {new Date(selectedEvent.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </span>
              </div>

              <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                <Clock className="w-5 h-5 text-gray-400" />
                <span>{selectedEvent.startTime} - {selectedEvent.endTime}</span>
              </div>

              <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                {selectedEvent.mode === 'online' ? (
                  <Video className="w-5 h-5 text-gray-400" />
                ) : (
                  <MapPin className="w-5 h-5 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                )}
                <span className="capitalize">{selectedEvent.mode}</span>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                  selectedEvent.status === 'confirmed' ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300' : 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300'
                }`}>
                  {selectedEvent.status}
                </span>
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                  selectedEvent.type === 'demo' ? 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300' : 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'
                }`}>
                  {selectedEvent.type}
                </span>
              </div>
            </div>
            <div className="p-6 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700 flex gap-3">
              {selectedEvent.mode === 'online' && (
                <button className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                  Start Meeting
                </button>
              )}
              <button className="flex-1 px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
                Reschedule
              </button>
              <button className="px-4 py-2 border dark:border-gray-700 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Availability Modal */}
      {showAvailabilityModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700 flex items-center justify-between sticky top-0 bg-white dark:bg-gray-800">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">Set Your Availability</h2>
              <button onClick={() => setShowAvailabilityModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {Object.entries(availability).map(([day, slots]) => (
                <div key={day} className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                  <div className="w-24">
                    <label className="flex items-center gap-2">
                      <input 
                        type="checkbox" 
                        checked={slots.length > 0}
                        className="rounded text-indigo-600 dark:text-indigo-400 focus:ring-indigo-500" 
                        onChange={() => {}}
                      />
                      <span className="font-medium text-gray-800 dark:text-gray-100">{day}</span>
                    </label>
                  </div>
                  <div className="flex-1 space-y-2">
                    {slots.length > 0 ? (
                      slots.map((slot, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <input 
                            type="time" 
                            value={slot.start}
                            className="px-3 py-1.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-sm"
                            onChange={() => {}}
                          />
                          <span className="text-gray-400 dark:text-gray-500 dark:text-gray-400">to</span>
                          <input 
                            type="time" 
                            value={slot.end}
                            className="px-3 py-1.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-sm"
                            onChange={() => {}}
                          />
                          <button className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 rounded">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-gray-500 dark:text-gray-400">Not available</p>
                    )}
                    <button className="flex items-center gap-1 text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 dark:text-indigo-200">
                      <Plus size={16} />
                      Add time slot
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-6 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700 flex gap-3 justify-end sticky bottom-0 bg-white dark:bg-gray-800">
              <button 
                onClick={() => setShowAvailabilityModal(false)}
                className="px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                Save Availability
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherSchedule;
