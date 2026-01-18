import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  Video,
  Phone,
  MessageCircle,
  User,
  Plus,
  Filter,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  CheckCircle,
  XCircle,
  AlertCircle,
  MapPin,
  Link as LinkIcon
} from 'lucide-react';

interface Appointment {
  id: string;
  title: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  type: string;
  sessionType: 'video' | 'audio' | 'chat' | 'in_person';
  status: 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'no_show';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  scheduledDate: string;
  startTime: string;
  endTime: string;
  duration: number;
  meetingLink?: string;
  notes?: string;
  fee: number;
}

const CounselorAppointments: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [view, setView] = useState<'list' | 'calendar'>('list');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data
    const today = new Date();
    setAppointments([
      {
        id: '1',
        title: 'Career Guidance Session',
        clientId: '1',
        clientName: 'Rahul Sharma',
        clientEmail: 'rahul@email.com',
        type: 'regular',
        sessionType: 'video',
        status: 'confirmed',
        priority: 'high',
        scheduledDate: today.toISOString().split('T')[0],
        startTime: '09:00',
        endTime: '10:00',
        duration: 60,
        meetingLink: 'https://meet.google.com/abc-defg-hij',
        notes: 'Discuss resume feedback and job search strategies',
        fee: 1500
      },
      {
        id: '2',
        title: 'Initial Consultation',
        clientId: '2',
        clientName: 'Priya Patel',
        clientEmail: 'priya@email.com',
        type: 'initial_consultation',
        sessionType: 'video',
        status: 'scheduled',
        priority: 'medium',
        scheduledDate: today.toISOString().split('T')[0],
        startTime: '11:00',
        endTime: '12:00',
        duration: 60,
        meetingLink: 'https://meet.google.com/xyz-uvwx-yz',
        fee: 2000
      },
      {
        id: '3',
        title: 'Crisis Intervention',
        clientId: '3',
        clientName: 'Amit Kumar',
        clientEmail: 'amit@email.com',
        type: 'crisis',
        sessionType: 'audio',
        status: 'confirmed',
        priority: 'urgent',
        scheduledDate: today.toISOString().split('T')[0],
        startTime: '14:00',
        endTime: '15:00',
        duration: 60,
        fee: 2500
      },
      {
        id: '4',
        title: 'Follow-up Session',
        clientId: '4',
        clientName: 'Sneha Reddy',
        clientEmail: 'sneha@email.com',
        type: 'follow_up',
        sessionType: 'chat',
        status: 'scheduled',
        priority: 'low',
        scheduledDate: new Date(today.getTime() + 86400000).toISOString().split('T')[0],
        startTime: '10:00',
        endTime: '11:00',
        duration: 60,
        fee: 1000
      },
      {
        id: '5',
        title: 'Assessment Review',
        clientId: '5',
        clientName: 'Vikram Singh',
        clientEmail: 'vikram@email.com',
        type: 'assessment',
        sessionType: 'video',
        status: 'completed',
        priority: 'medium',
        scheduledDate: new Date(today.getTime() - 86400000).toISOString().split('T')[0],
        startTime: '16:00',
        endTime: '17:00',
        duration: 60,
        fee: 1800
      }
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-700';
      case 'scheduled':
        return 'bg-blue-100 text-blue-700';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-700';
      case 'completed':
        return 'bg-gray-100 text-gray-700';
      case 'cancelled':
        return 'bg-red-100 text-red-700';
      case 'no_show':
        return 'bg-orange-100 text-orange-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'border-l-4 border-l-red-500';
      case 'high':
        return 'border-l-4 border-l-orange-500';
      case 'medium':
        return 'border-l-4 border-l-yellow-500';
      case 'low':
        return 'border-l-4 border-l-gray-300';
      default:
        return '';
    }
  };

  const filteredAppointments = appointments.filter(apt => {
    if (filterStatus === 'all') return true;
    return apt.status === filterStatus;
  });

  const stats = {
    total: appointments.length,
    today: appointments.filter(a => a.scheduledDate === new Date().toISOString().split('T')[0]).length,
    pending: appointments.filter(a => a.status === 'scheduled').length,
    confirmed: appointments.filter(a => a.status === 'confirmed').length
  };

  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
    setCurrentDate(newDate);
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
          <h1 className="text-2xl font-bold text-gray-800">Appointments</h1>
          <p className="text-gray-500 mt-1">Manage your counseling sessions and bookings</p>
        </div>
        <button className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-lg hover:shadow-lg transition-shadow">
          <Plus className="w-5 h-5 mr-2" />
          New Appointment
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-teal-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
              <p className="text-sm text-gray-500">Total</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-cyan-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-cyan-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{stats.today}</p>
              <p className="text-sm text-gray-500">Today</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{stats.pending}</p>
              <p className="text-sm text-gray-500">Pending</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{stats.confirmed}</p>
              <p className="text-sm text-gray-500">Confirmed</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => navigateDate('prev')}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="font-medium text-gray-800">
              {currentDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            </span>
            <button
              onClick={() => navigateDate('next')}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          <div className="flex items-center space-x-4">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="scheduled">Scheduled</option>
              <option value="confirmed">Confirmed</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setView('list')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  view === 'list' ? 'bg-white shadow-sm text-teal-600' : 'text-gray-600'
                }`}
              >
                List
              </button>
              <button
                onClick={() => setView('calendar')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  view === 'calendar' ? 'bg-white shadow-sm text-teal-600' : 'text-gray-600'
                }`}
              >
                Calendar
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Appointments List */}
      <div className="space-y-4">
        {filteredAppointments.map((appointment) => (
          <div
            key={appointment.id}
            className={`bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow ${getPriorityColor(appointment.priority)}`}
          >
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex items-start space-x-4">
                <div className="w-14 h-14 bg-gradient-to-br from-teal-100 to-cyan-100 rounded-lg flex flex-col items-center justify-center">
                  <span className="text-lg font-bold text-teal-700">{appointment.startTime.split(':')[0]}</span>
                  <span className="text-xs text-teal-600">{parseInt(appointment.startTime.split(':')[0]) >= 12 ? 'PM' : 'AM'}</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                    <h3 className="font-semibold text-gray-800">{appointment.title}</h3>
                    <span className={`px-2 py-0.5 text-xs rounded-full ${getStatusColor(appointment.status)}`}>
                      {appointment.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                    <span className="flex items-center">
                      <User className="w-4 h-4 mr-1" />
                      {appointment.clientName}
                    </span>
                    <span className="flex items-center capitalize">
                      {getSessionIcon(appointment.sessionType)}
                      <span className="ml-1">{appointment.sessionType}</span>
                    </span>
                    <span className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {appointment.startTime} - {appointment.endTime}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    {new Date(appointment.scheduledDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-lg font-semibold text-teal-600">₹{appointment.fee}</span>
                {appointment.status === 'confirmed' && (
                  <button className="px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors flex items-center">
                    <Video className="w-4 h-4 mr-2" />
                    Join
                  </button>
                )}
                {appointment.status === 'scheduled' && (
                  <div className="flex space-x-2">
                    <button className="px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors">
                      <CheckCircle className="w-4 h-4" />
                    </button>
                    <button className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors">
                      <XCircle className="w-4 h-4" />
                    </button>
                  </div>
                )}
                <button className="p-2 hover:bg-gray-100 rounded-lg">
                  <MoreVertical className="w-5 h-5 text-gray-400" />
                </button>
              </div>
            </div>
            {appointment.notes && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-600">{appointment.notes}</p>
              </div>
            )}
            {appointment.meetingLink && appointment.status !== 'completed' && appointment.status !== 'cancelled' && (
              <div className="mt-3 flex items-center space-x-2 text-sm">
                <LinkIcon className="w-4 h-4 text-teal-500" />
                <a href={appointment.meetingLink} target="_blank" rel="noopener noreferrer" className="text-teal-600 hover:underline">
                  {appointment.meetingLink}
                </a>
              </div>
            )}
          </div>
        ))}

        {filteredAppointments.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
            <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No appointments found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CounselorAppointments;
