import React, { useState } from 'react';
import {
  Search,
  Filter,
  Calendar,
  Clock,
  Video,
  MapPin,
  User,
  Check,
  X,
  MessageSquare,
  ChevronDown,
  Eye,
  MoreVertical,
  RefreshCw
} from 'lucide-react';

// Mock data
const mockBookings = [
  {
    id: '1',
    studentId: 'STU001',
    studentName: 'Rahul Kumar',
    studentAvatar: null,
    studentPhone: '+91 98765 43210',
    studentEmail: 'rahul@example.com',
    subject: 'Mathematics',
    classType: 'demo',
    mode: 'online',
    date: '2025-12-27',
    time: '10:00 AM',
    duration: 60,
    status: 'pending',
    fee: 0,
    message: 'I want to learn calculus for JEE preparation.',
    createdAt: '2025-12-25',
  },
  {
    id: '2',
    studentId: 'STU002',
    studentName: 'Priya Sharma',
    studentAvatar: null,
    studentPhone: '+91 87654 32109',
    studentEmail: 'priya@example.com',
    subject: 'Physics',
    classType: 'regular',
    mode: 'online',
    date: '2025-12-28',
    time: '11:30 AM',
    duration: 60,
    status: 'confirmed',
    fee: 800,
    message: 'Need help with mechanics.',
    createdAt: '2025-12-24',
  },
  {
    id: '3',
    studentId: 'STU003',
    studentName: 'Amit Patel',
    studentAvatar: null,
    studentPhone: '+91 76543 21098',
    studentEmail: 'amit@example.com',
    subject: 'Chemistry',
    classType: 'regular',
    mode: 'offline',
    date: '2025-12-29',
    time: '04:00 PM',
    duration: 90,
    status: 'confirmed',
    fee: 1200,
    message: 'Weekly chemistry class.',
    createdAt: '2025-12-23',
  },
  {
    id: '4',
    studentId: 'STU004',
    studentName: 'Neha Gupta',
    studentAvatar: null,
    studentPhone: '+91 65432 10987',
    studentEmail: 'neha@example.com',
    subject: 'Biology',
    classType: 'demo',
    mode: 'online',
    date: '2025-12-30',
    time: '05:00 PM',
    duration: 45,
    status: 'pending',
    fee: 0,
    message: 'Want to check teaching style before enrolling.',
    createdAt: '2025-12-25',
  },
  {
    id: '5',
    studentId: 'STU005',
    studentName: 'Vikram Singh',
    studentAvatar: null,
    studentPhone: '+91 54321 09876',
    studentEmail: 'vikram@example.com',
    subject: 'Mathematics',
    classType: 'regular',
    mode: 'online',
    date: '2025-12-26',
    time: '09:00 AM',
    duration: 60,
    status: 'completed',
    fee: 800,
    message: 'Algebra revision session.',
    createdAt: '2025-12-22',
  },
  {
    id: '6',
    studentId: 'STU006',
    studentName: 'Shruti Reddy',
    studentAvatar: null,
    studentPhone: '+91 43210 98765',
    studentEmail: 'shruti@example.com',
    subject: 'English',
    classType: 'demo',
    mode: 'online',
    date: '2025-12-25',
    time: '02:00 PM',
    duration: 45,
    status: 'rejected',
    fee: 0,
    message: 'Demo class for speaking practice.',
    createdAt: '2025-12-20',
  },
];

const TeacherBookings: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [showActionModal, setShowActionModal] = useState(false);
  const [actionType, setActionType] = useState<'accept' | 'reject' | 'reschedule' | null>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'confirmed': return 'bg-green-100 text-green-700';
      case 'completed': return 'bg-blue-100 text-blue-700';
      case 'rejected': return 'bg-red-100 text-red-700';
      case 'cancelled': return 'bg-gray-100 text-gray-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const filteredBookings = mockBookings.filter(booking => {
    const matchesSearch = booking.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          booking.subject.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
    const matchesType = typeFilter === 'all' || booking.classType === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const pendingCount = mockBookings.filter(b => b.status === 'pending').length;
  const todayCount = mockBookings.filter(b => b.date === '2025-12-27').length;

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
          <h1 className="text-2xl font-bold text-gray-800">Bookings</h1>
          <p className="text-gray-500">Manage your class bookings and demo requests</p>
        </div>
        <div className="flex gap-3">
          <div className="flex items-center gap-2 px-4 py-2 bg-yellow-50 border border-yellow-200 rounded-lg">
            <Clock className="w-5 h-5 text-yellow-600" />
            <span className="text-yellow-700 font-medium">{pendingCount} Pending</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 border border-indigo-200 rounded-lg">
            <Calendar className="w-5 h-5 text-indigo-600" />
            <span className="text-indigo-700 font-medium">{todayCount} Today</span>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Bookings', value: mockBookings.length, color: 'bg-indigo-500' },
          { label: 'Pending', value: mockBookings.filter(b => b.status === 'pending').length, color: 'bg-yellow-500' },
          { label: 'Confirmed', value: mockBookings.filter(b => b.status === 'confirmed').length, color: 'bg-green-500' },
          { label: 'Completed', value: mockBookings.filter(b => b.status === 'completed').length, color: 'bg-blue-500' },
        ].map((stat, index) => (
          <div key={index} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 ${stat.color} rounded-lg flex items-center justify-center`}>
                <span className="text-white font-bold">{stat.value}</span>
              </div>
              <span className="text-gray-600">{stat.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search by student name or subject..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none bg-white cursor-pointer"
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
              className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none bg-white cursor-pointer"
            >
              <option value="all">All Types</option>
              <option value="demo">Demo</option>
              <option value="regular">Regular</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bookings List */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">Student</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">Subject</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">Schedule</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">Type</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">Mode</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">Status</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredBookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                        <User className="w-5 h-5 text-indigo-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{booking.studentName}</p>
                        <p className="text-sm text-gray-500">{booking.studentEmail}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-medium text-gray-800">{booking.subject}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span>{new Date(booking.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-500 text-sm">
                      <Clock className="w-3 h-3 text-gray-400" />
                      <span>{booking.time} ({booking.duration} min)</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      booking.classType === 'demo' ? 'bg-purple-100 text-purple-700' : 'bg-indigo-100 text-indigo-700'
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
                      <span className="text-gray-600 capitalize">{booking.mode}</span>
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
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                            title="Accept"
                          >
                            <Check size={18} />
                          </button>
                          <button 
                            onClick={() => handleAction(booking, 'reject')}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                            title="Reject"
                          >
                            <X size={18} />
                          </button>
                        </>
                      )}
                      <button 
                        onClick={() => setSelectedBooking(booking)}
                        className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                        title="View Details"
                      >
                        <Eye size={18} />
                      </button>
                      {booking.status === 'confirmed' && (
                        <button 
                          onClick={() => handleAction(booking, 'reschedule')}
                          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                          title="Reschedule"
                        >
                          <RefreshCw size={18} />
                        </button>
                      )}
                      <button className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg">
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
            <p className="text-gray-500">No bookings found</p>
          </div>
        )}
      </div>

      {/* Booking Detail Modal */}
      {selectedBooking && !showActionModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
              <h2 className="text-xl font-semibold text-gray-800">Booking Details</h2>
              <button onClick={() => setSelectedBooking(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-5">
              {/* Student Info */}
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-indigo-100 flex items-center justify-center">
                  <User className="w-7 h-7 text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">{selectedBooking.studentName}</h3>
                  <p className="text-gray-500">{selectedBooking.studentEmail}</p>
                  <p className="text-gray-500">{selectedBooking.studentPhone}</p>
                </div>
              </div>

              {/* Booking Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500 mb-1">Subject</p>
                  <p className="font-medium text-gray-800">{selectedBooking.subject}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500 mb-1">Class Type</p>
                  <p className="font-medium text-gray-800 capitalize">{selectedBooking.classType}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500 mb-1">Date</p>
                  <p className="font-medium text-gray-800">
                    {new Date(selectedBooking.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                  </p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500 mb-1">Time</p>
                  <p className="font-medium text-gray-800">{selectedBooking.time} ({selectedBooking.duration} min)</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500 mb-1">Mode</p>
                  <div className="flex items-center gap-2">
                    {selectedBooking.mode === 'online' ? (
                      <Video className="w-4 h-4 text-indigo-500" />
                    ) : (
                      <MapPin className="w-4 h-4 text-green-500" />
                    )}
                    <span className="font-medium text-gray-800 capitalize">{selectedBooking.mode}</span>
                  </div>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500 mb-1">Fee</p>
                  <p className="font-medium text-gray-800">
                    {selectedBooking.fee > 0 ? `₹${selectedBooking.fee}` : 'Free Demo'}
                  </p>
                </div>
              </div>

              {/* Message */}
              {selectedBooking.message && (
                <div className="p-4 bg-indigo-50 rounded-xl">
                  <p className="text-sm text-indigo-600 mb-1">Student's Message</p>
                  <p className="text-gray-700">{selectedBooking.message}</p>
                </div>
              )}

              {/* Status */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <span className="text-gray-600">Status</span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedBooking.status)}`}>
                  {selectedBooking.status}
                </span>
              </div>

              {/* Booked On */}
              <p className="text-sm text-gray-500 text-center">
                Booked on {new Date(selectedBooking.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
            </div>
            <div className="p-6 border-t border-gray-100 flex gap-3">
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
                    className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
                  >
                    Reschedule
                  </button>
                </>
              )}
              <button className="px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50">
                <MessageSquare size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Action Modal */}
      {showActionModal && selectedBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-semibold text-gray-800">
                {actionType === 'accept' && 'Accept Booking'}
                {actionType === 'reject' && 'Reject Booking'}
                {actionType === 'reschedule' && 'Reschedule Session'}
              </h2>
            </div>
            <div className="p-6 space-y-4">
              {actionType === 'accept' && (
                <>
                  <p className="text-gray-600">
                    Are you sure you want to accept this booking from <strong>{selectedBooking.studentName}</strong>?
                  </p>
                  <div className="p-4 bg-gray-50 rounded-xl space-y-2">
                    <p className="text-sm text-gray-500">Session Details:</p>
                    <p className="font-medium">{selectedBooking.subject}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(selectedBooking.date).toLocaleDateString()} at {selectedBooking.time}
                    </p>
                  </div>
                </>
              )}
              {actionType === 'reject' && (
                <>
                  <p className="text-gray-600">
                    Are you sure you want to reject this booking?
                  </p>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Reason (optional)</label>
                    <textarea
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      rows={3}
                      placeholder="Let the student know why you're rejecting..."
                    ></textarea>
                  </div>
                </>
              )}
              {actionType === 'reschedule' && (
                <>
                  <p className="text-gray-600">
                    Select a new date and time for this session.
                  </p>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">New Date</label>
                    <input
                      type="date"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">New Time</label>
                    <input
                      type="time"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Message to student (optional)</label>
                    <textarea
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      rows={2}
                      placeholder="Explain the reason for rescheduling..."
                    ></textarea>
                  </div>
                </>
              )}
            </div>
            <div className="p-6 border-t border-gray-100 flex gap-3">
              <button 
                onClick={() => {
                  setShowActionModal(false);
                  setActionType(null);
                }}
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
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
