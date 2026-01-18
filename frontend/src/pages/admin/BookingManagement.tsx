import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Clock,
  Search,
  Filter,
  Eye,
  CheckCircle,
  XCircle,
  AlertCircle,
  User,
  Video,
  Phone,
  MapPin,
  MessageSquare,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Star,
  IndianRupee
} from 'lucide-react';

interface Booking {
  id: string;
  bookingId: string;
  student: {
    id: string;
    name: string;
    email: string;
    phone: string;
    avatar?: string;
  };
  counselor: {
    id: string;
    name: string;
    specialization: string;
    avatar?: string;
    rating: number;
  };
  sessionType: 'video' | 'audio' | 'in_person';
  date: string;
  time: string;
  duration: number; // in minutes
  amount: number;
  status: 'upcoming' | 'completed' | 'cancelled' | 'no_show' | 'rescheduled';
  notes?: string;
  feedback?: {
    rating: number;
    comment: string;
  };
  createdAt: string;
}

const BookingManagement: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

  const stats = {
    totalBookings: 567,
    upcoming: 45,
    completed: 489,
    cancelled: 33,
    todayBookings: 12,
    revenue: 425000
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setBookings([
        {
          id: '1',
          bookingId: 'BK-001234',
          student: {
            id: 's1',
            name: 'Rahul Kumar',
            email: 'rahul@example.com',
            phone: '+91-9876543210'
          },
          counselor: {
            id: 'c1',
            name: 'Dr. Priya Sharma',
            specialization: 'Career Counseling',
            rating: 4.9
          },
          sessionType: 'video',
          date: '2024-12-02',
          time: '10:00 AM',
          duration: 60,
          amount: 1500,
          status: 'upcoming',
          createdAt: '2024-11-28'
        },
        {
          id: '2',
          bookingId: 'BK-001235',
          student: {
            id: 's2',
            name: 'Priya Singh',
            email: 'priya@example.com',
            phone: '+91-9876543211'
          },
          counselor: {
            id: 'c2',
            name: 'Rajesh Kumar',
            specialization: 'Engineering Guidance',
            rating: 4.8
          },
          sessionType: 'audio',
          date: '2024-12-01',
          time: '02:00 PM',
          duration: 45,
          amount: 1000,
          status: 'completed',
          feedback: {
            rating: 5,
            comment: 'Excellent session! Very helpful guidance.'
          },
          createdAt: '2024-11-25'
        },
        {
          id: '3',
          bookingId: 'BK-001236',
          student: {
            id: 's3',
            name: 'Amit Verma',
            email: 'amit@example.com',
            phone: '+91-9876543212'
          },
          counselor: {
            id: 'c3',
            name: 'Dr. Anjali Verma',
            specialization: 'Medical Counseling',
            rating: 4.9
          },
          sessionType: 'video',
          date: '2024-12-03',
          time: '11:00 AM',
          duration: 60,
          amount: 2000,
          status: 'upcoming',
          createdAt: '2024-11-30'
        },
        {
          id: '4',
          bookingId: 'BK-001237',
          student: {
            id: 's4',
            name: 'Sneha Patel',
            email: 'sneha@example.com',
            phone: '+91-9876543213'
          },
          counselor: {
            id: 'c1',
            name: 'Dr. Priya Sharma',
            specialization: 'Career Counseling',
            rating: 4.9
          },
          sessionType: 'in_person',
          date: '2024-11-30',
          time: '03:00 PM',
          duration: 60,
          amount: 2000,
          status: 'cancelled',
          notes: 'Student requested cancellation due to schedule conflict',
          createdAt: '2024-11-20'
        },
        {
          id: '5',
          bookingId: 'BK-001238',
          student: {
            id: 's5',
            name: 'Vikram Singh',
            email: 'vikram@example.com',
            phone: '+91-9876543214'
          },
          counselor: {
            id: 'c2',
            name: 'Rajesh Kumar',
            specialization: 'Engineering Guidance',
            rating: 4.8
          },
          sessionType: 'video',
          date: '2024-11-29',
          time: '04:00 PM',
          duration: 45,
          amount: 1000,
          status: 'no_show',
          notes: 'Student did not join the session',
          createdAt: '2024-11-22'
        }
      ]);
    } catch (err) {
      console.error('Failed to fetch bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'completed': return 'bg-green-100 text-green-700 border-green-200';
      case 'cancelled': return 'bg-red-100 text-red-700 border-red-200';
      case 'no_show': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'rescheduled': return 'bg-purple-100 text-purple-700 border-purple-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getSessionIcon = (type: string) => {
    switch (type) {
      case 'video': return Video;
      case 'audio': return Phone;
      case 'in_person': return MapPin;
      default: return Video;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const filteredBookings = bookings.filter(b => {
    const matchesSearch = b.bookingId.toLowerCase().includes(search.toLowerCase()) ||
                         b.student.name.toLowerCase().includes(search.toLowerCase()) ||
                         b.counselor.name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
    const matchesType = typeFilter === 'all' || b.sessionType === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Booking Management</h1>
          <p className="text-gray-600">Manage counseling session bookings</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex border border-gray-200 rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-2 text-sm ${viewMode === 'list' ? 'bg-primary-100 text-primary-600' : 'bg-white text-gray-600'}`}
            >
              List
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-3 py-2 text-sm ${viewMode === 'calendar' ? 'bg-primary-100 text-primary-600' : 'bg-white text-gray-600'}`}
            >
              Calendar
            </button>
          </div>
          <button
            onClick={fetchBookings}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl border border-gray-200 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Today's Bookings</p>
              <p className="text-2xl font-bold text-gray-900">{stats.todayBookings}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl border border-gray-200 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Upcoming</p>
              <p className="text-2xl font-bold text-blue-600">{stats.upcoming}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl border border-gray-200 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Completed</p>
              <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl border border-gray-200 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.revenue)}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <IndianRupee className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by booking ID, student, or counselor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
            title="Filter by status"
            aria-label="Filter by status"
          >
            <option value="all">All Status</option>
            <option value="upcoming">Upcoming</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="no_show">No Show</option>
            <option value="rescheduled">Rescheduled</option>
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
            title="Filter by type"
            aria-label="Filter by type"
          >
            <option value="all">All Types</option>
            <option value="video">Video Call</option>
            <option value="audio">Audio Call</option>
            <option value="in_person">In Person</option>
          </select>
        </div>
      </div>

      {/* Bookings Table/List */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Calendar className="w-12 h-12 text-gray-300 mb-4" />
            <p className="text-gray-500">No bookings found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Booking</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Student</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Counselor</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Schedule</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredBookings.map(booking => {
                  const SessionIcon = getSessionIcon(booking.sessionType);
                  return (
                    <tr key={booking.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4">
                        <p className="font-medium text-gray-900">{booking.bookingId}</p>
                        <p className="text-xs text-gray-500">{booking.createdAt}</p>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                            <span className="text-xs font-medium text-primary-600">
                              {booking.student.name.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{booking.student.name}</p>
                            <p className="text-xs text-gray-500">{booking.student.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <div>
                            <p className="font-medium text-gray-900">{booking.counselor.name}</p>
                            <div className="flex items-center gap-1 text-xs text-gray-500">
                              <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                              {booking.counselor.rating}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <div>
                            <p className="font-medium text-gray-900">{booking.date}</p>
                            <p className="text-xs text-gray-500">{booking.time} ({booking.duration} min)</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <SessionIcon className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-600 capitalize">{booking.sessionType.replace('_', ' ')}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="font-medium text-gray-900">{formatCurrency(booking.amount)}</span>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(booking.status)}`}>
                          {booking.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <button
                          onClick={() => { setSelectedBooking(booking); setShowModal(true); }}
                          className="p-2 text-gray-400 hover:text-primary-600 rounded-lg"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Booking Detail Modal */}
      <AnimatePresence>
        {showModal && selectedBooking && (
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
              className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">Booking Details</h2>
                    <p className="text-sm text-gray-500">{selectedBooking.bookingId}</p>
                  </div>
                  <span className={`px-3 py-1 text-sm font-medium rounded-full border ${getStatusColor(selectedBooking.status)}`}>
                    {selectedBooking.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
              
              <div className="p-6 space-y-6">
                {/* Student Info */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3">Student Information</h3>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-primary-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{selectedBooking.student.name}</p>
                      <p className="text-sm text-gray-500">{selectedBooking.student.email}</p>
                      <p className="text-sm text-gray-500">{selectedBooking.student.phone}</p>
                    </div>
                  </div>
                </div>

                {/* Counselor Info */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3">Counselor Information</h3>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{selectedBooking.counselor.name}</p>
                      <p className="text-sm text-gray-500">{selectedBooking.counselor.specialization}</p>
                      <div className="flex items-center gap-1 text-sm">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="text-gray-600">{selectedBooking.counselor.rating}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Session Details */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3">Session Details</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-gray-50 rounded-xl">
                      <p className="text-xs text-gray-500 mb-1">Date & Time</p>
                      <p className="font-medium text-gray-900">{selectedBooking.date}</p>
                      <p className="text-sm text-gray-600">{selectedBooking.time}</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-xl">
                      <p className="text-xs text-gray-500 mb-1">Duration</p>
                      <p className="font-medium text-gray-900">{selectedBooking.duration} minutes</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-xl">
                      <p className="text-xs text-gray-500 mb-1">Session Type</p>
                      <p className="font-medium text-gray-900 capitalize">{selectedBooking.sessionType.replace('_', ' ')}</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-xl">
                      <p className="text-xs text-gray-500 mb-1">Amount</p>
                      <p className="font-medium text-green-600">{formatCurrency(selectedBooking.amount)}</p>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                {selectedBooking.notes && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 mb-3">Notes</h3>
                    <p className="text-sm text-gray-600 p-3 bg-yellow-50 rounded-xl">{selectedBooking.notes}</p>
                  </div>
                )}

                {/* Feedback */}
                {selectedBooking.feedback && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 mb-3">Student Feedback</h3>
                    <div className="p-3 bg-green-50 rounded-xl">
                      <div className="flex items-center gap-1 mb-2">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${i < selectedBooking.feedback!.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
                          />
                        ))}
                      </div>
                      <p className="text-sm text-gray-600">{selectedBooking.feedback.comment}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200"
                >
                  Close
                </button>
                {selectedBooking.status === 'upcoming' && (
                  <>
                    <button className="px-4 py-2 text-red-600 bg-red-50 rounded-xl hover:bg-red-100">
                      Cancel Booking
                    </button>
                    <button className="px-4 py-2 text-white bg-primary-600 rounded-xl hover:bg-primary-700">
                      Reschedule
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BookingManagement;
