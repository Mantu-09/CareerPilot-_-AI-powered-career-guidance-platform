import React, { useState } from 'react';
import {
  Search,  Calendar,
  Clock,
  Video,
  MapPin,
  User,
  Check,
  X,
  MessageSquare,  Eye,  RefreshCw
} from 'lucide-react';

// Empty initial data - will be populated from API
const initialBookings: any[] = [];

const TeacherBookings: React.FC = () => {
  const [bookings] = useState<any[]>(initialBookings);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [showActionModal, setShowActionModal] = useState(false);
  const [actionType, setActionType] = useState<'accept' | 'reject' | 'reschedule' | null>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300';
      case 'confirmed': return 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300';
      case 'completed': return 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300';
      case 'rejected': return 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300';
      case 'cancelled': return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
    }
  };

  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = booking.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          booking.subject.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
    const matchesType = typeFilter === 'all' || booking.classType === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const pendingCount = bookings.filter(b => b.status === 'pending').length;
  const todayCount = bookings.filter(b => b.date === new Date().toISOString().split('T')[0]).length;

  const handleAction = (booking: any, action: 'accept' | 'reject' | 'reschedule') => {
    setSelectedBooking(booking);
    setActionType(action);
    setShowActionModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Bookings</h1>
          <p className="text-gray-500 dark:text-gray-400">Manage your class bookings and demo requests</p>
        </div>
        <div className="flex gap-3">
          <div className="flex items-center gap-2 px-4 py-2 bg-yellow-50 dark:bg-yellow-900/30 border dark:border-gray-700 border-yellow-200 dark:border-yellow-800 rounded-lg">
            <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
            <span className="text-yellow-700 dark:text-yellow-300 font-medium">{pendingCount} Pending</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 dark:bg-indigo-900/30 border dark:border-gray-700 border-indigo-200 dark:border-indigo-800 rounded-lg">
            <Calendar className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span className="text-indigo-700 dark:text-indigo-300 font-medium">{todayCount} Today</span>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Bookings', value: bookings.length, color: 'bg-indigo-500' },
          { label: 'Pending', value: bookings.filter(b => b.status === 'pending').length, color: 'bg-yellow-500' },
          { label: 'Confirmed', value: bookings.filter(b => b.status === 'confirmed').length, color: 'bg-green-500' },
          { label: 'Completed', value: bookings.filter(b => b.status === 'completed').length, color: 'bg-blue-500' },
        ].map((stat, index) => (
          <div key={index} className="bg-white dark:bg-gray-800 p-4 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 ${stat.color} rounded-lg flex items-center justify-center`}>
                <span className="text-white font-bold">{stat.value}</span>
              </div>
              <span className="text-gray-600 dark:text-gray-300">{stat.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 dark:text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search by student name or subject..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none bg-white dark:bg-gray-800 cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="rejected">Rejected</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none bg-white dark:bg-gray-800 cursor-pointer"
            >
              <option value="all">All Types</option>
              <option value="demo">Demo</option>
              <option value="regular">Regular</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bookings List */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-900 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700">
              <tr>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500 dark:text-gray-400">Student</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500 dark:text-gray-400">Subject</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500 dark:text-gray-400">Schedule</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500 dark:text-gray-400">Type</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500 dark:text-gray-400">Mode</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500 dark:text-gray-400">Status</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500 dark:text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {filteredBookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                        <User className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-800 dark:text-gray-100">{booking.studentName}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{booking.studentEmail}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-medium text-gray-800 dark:text-gray-100">{booking.subject}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                      <Calendar className="w-4 h-4 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                      <span>{new Date(booking.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 text-sm">
                      <Clock className="w-3 h-3 text-gray-400" />
                      <span>{booking.time} ({booking.duration} min)</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      booking.classType === 'demo' ? 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300' : 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'
                    }`}>
                      {booking.classType}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {booking.mode === 'online' ? (
                        <Video className="w-4 h-4 text-indigo-500" />
                      ) : (
                        <MapPin className="w-4 h-4 text-green-500" />
                      )}
                      <span className="text-gray-600 dark:text-gray-300 capitalize">{booking.mode}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                      {booking.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {booking.status === 'pending' && (
                        <>
                          <button 
                            onClick={() => handleAction(booking, 'accept')}
                            className="p-2 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 dark:bg-green-900/30 rounded-lg"
                            title="Accept"
                          >
                            <Check size={18} />
                          </button>
                          <button 
                            onClick={() => handleAction(booking, 'reject')}
                            className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 rounded-lg"
                            title="Reject"
                          >
                            <X size={18} />
                          </button>
                        </>
                      )}
                      <button 
                        onClick={() => setSelectedBooking(booking)}
                        className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg"
                        title="View Details"
                      >
                        <Eye size={18} />
                      </button>
                      {booking.status === 'confirmed' && (
                        <button 
                          onClick={() => handleAction(booking, 'reschedule')}
                          className="p-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 rounded-lg"
                          title="Reschedule"
                        >
                          <RefreshCw size={18} />
                        </button>
                      )}
                      <button className="p-2 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg">
                        <MessageSquare size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredBookings.length === 0 && (
          <div className="text-center py-12">
            <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">No bookings found</p>
          </div>
        )}
      </div>

      {/* Booking Detail Modal */}
      {selectedBooking && !showActionModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700 flex items-center justify-between sticky top-0 bg-white dark:bg-gray-800">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">Booking Details</h2>
              <button onClick={() => setSelectedBooking(null)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-5">
              {/* Student Info */}
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                  <User className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">{selectedBooking.studentName}</h3>
                  <p className="text-gray-500 dark:text-gray-400">{selectedBooking.studentEmail}</p>
                  <p className="text-gray-500 dark:text-gray-400">{selectedBooking.studentPhone}</p>
                </div>
              </div>

              {/* Booking Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Subject</p>
                  <p className="font-medium text-gray-800 dark:text-gray-100">{selectedBooking.subject}</p>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Class Type</p>
                  <p className="font-medium text-gray-800 dark:text-gray-100 capitalize">{selectedBooking.classType}</p>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Date</p>
                  <p className="font-medium text-gray-800 dark:text-gray-100">
                    {new Date(selectedBooking.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                  </p>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Time</p>
                  <p className="font-medium text-gray-800 dark:text-gray-100">{selectedBooking.time} ({selectedBooking.duration} min)</p>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Mode</p>
                  <div className="flex items-center gap-2">
                    {selectedBooking.mode === 'online' ? (
                      <Video className="w-4 h-4 text-indigo-500" />
                    ) : (
                      <MapPin className="w-4 h-4 text-green-500" />
                    )}
                    <span className="font-medium text-gray-800 dark:text-gray-100 capitalize">{selectedBooking.mode}</span>
                  </div>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Fee</p>
                  <p className="font-medium text-gray-800 dark:text-gray-100">
                    {selectedBooking.fee > 0 ? `₹${selectedBooking.fee}` : 'Free Demo'}
                  </p>
                </div>
              </div>

              {/* Message */}
              {selectedBooking.message && (
                <div className="p-4 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl">
                  <p className="text-sm text-indigo-600 dark:text-indigo-400 mb-1">Student's Message</p>
                  <p className="text-gray-700 dark:text-gray-300">{selectedBooking.message}</p>
                </div>
              )}

              {/* Status */}
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                <span className="text-gray-600 dark:text-gray-300">Status</span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedBooking.status)}`}>
                  {selectedBooking.status}
                </span>
              </div>

              {/* Booked On */}
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
                Booked on {new Date(selectedBooking.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
            </div>
            <div className="p-6 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700 flex gap-3">
              {selectedBooking.status === 'pending' && (
                <>
                  <button 
                    onClick={() => handleAction(selectedBooking, 'accept')}
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Accept
                  </button>
                  <button 
                    onClick={() => handleAction(selectedBooking, 'reject')}
                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                  >
                    Reject
                  </button>
                </>
              )}
              {selectedBooking.status === 'confirmed' && (
                <>
                  <button className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                    Start Session
                  </button>
                  <button 
                    onClick={() => handleAction(selectedBooking, 'reschedule')}
                    className="flex-1 px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700"
                  >
                    Reschedule
                  </button>
                </>
              )}
              <button className="px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
                <MessageSquare size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Action Modal */}
      {showActionModal && selectedBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md">
            <div className="p-6 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
                {actionType === 'accept' && 'Accept Booking'}
                {actionType === 'reject' && 'Reject Booking'}
                {actionType === 'reschedule' && 'Reschedule Session'}
              </h2>
            </div>
            <div className="p-6 space-y-4">
              {actionType === 'accept' && (
                <>
                  <p className="text-gray-600 dark:text-gray-300">
                    Are you sure you want to accept this booking from <strong>{selectedBooking.studentName}</strong>?
                  </p>
                  <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl space-y-2">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Session Details:</p>
                    <p className="font-medium">{selectedBooking.subject}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {new Date(selectedBooking.date).toLocaleDateString()} at {selectedBooking.time}
                    </p>
                  </div>
                </>
              )}
              {actionType === 'reject' && (
                <>
                  <p className="text-gray-600 dark:text-gray-300">
                    Are you sure you want to reject this booking?
                  </p>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Reason (optional)</label>
                    <textarea
                      className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      rows={3}
                      placeholder="Let the student know why you're rejecting..."
                    ></textarea>
                  </div>
                </>
              )}
              {actionType === 'reschedule' && (
                <>
                  <p className="text-gray-600 dark:text-gray-300">
                    Select a new date and time for this session.
                  </p>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">New Date</label>
                    <input
                      type="date"
                      className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">New Time</label>
                    <input
                      type="time"
                      className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Message to student (optional)</label>
                    <textarea
                      className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      rows={2}
                      placeholder="Explain the reason for rescheduling..."
                    ></textarea>
                  </div>
                </>
              )}
            </div>
            <div className="p-6 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700 flex gap-3">
              <button 
                onClick={() => {
                  setShowActionModal(false);
                  setActionType(null);
                }}
                className="flex-1 px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  setShowActionModal(false);
                  setSelectedBooking(null);
                  setActionType(null);
                }}
                className={`flex-1 px-4 py-2 text-white rounded-lg ${
                  actionType === 'reject' ? 'bg-red-600 hover:bg-red-700' : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {actionType === 'accept' && 'Confirm'}
                {actionType === 'reject' && 'Reject'}
                {actionType === 'reschedule' && 'Reschedule'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherBookings;
