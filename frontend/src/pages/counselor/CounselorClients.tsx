import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Plus,
  MoreVertical,
  User,
  Mail,
  Phone,
  Calendar,
  Clock,
  MessageSquare,
  FileText,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  Target,
  TrendingUp,
  Heart
} from 'lucide-react';

interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  avatar?: string;
  status: 'active' | 'inactive' | 'completed' | 'on-hold';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  goals: string[];
  concerns: string[];
  totalSessions: number;
  completedSessions: number;
  lastSessionDate?: string;
  nextSessionDate?: string;
  startDate: string;
}

const CounselorClients: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data
    setClients([
      {
        id: '1',
        firstName: 'Rahul',
        lastName: 'Sharma',
        email: 'rahul.sharma@email.com',
        phone: '+91 98765 43210',
        status: 'active',
        priority: 'high',
        goals: ['Career transition', 'Interview preparation'],
        concerns: ['Job uncertainty', 'Skill gaps'],
        totalSessions: 12,
        completedSessions: 8,
        lastSessionDate: '2024-01-18',
        nextSessionDate: '2024-01-22',
        startDate: '2023-10-15'
      },
      {
        id: '2',
        firstName: 'Priya',
        lastName: 'Patel',
        email: 'priya.patel@email.com',
        phone: '+91 87654 32109',
        status: 'active',
        priority: 'medium',
        goals: ['College selection', 'Application guidance'],
        concerns: ['Choosing right major', 'Financial planning'],
        totalSessions: 6,
        completedSessions: 4,
        lastSessionDate: '2024-01-17',
        nextSessionDate: '2024-01-24',
        startDate: '2023-12-01'
      },
      {
        id: '3',
        firstName: 'Amit',
        lastName: 'Kumar',
        email: 'amit.kumar@email.com',
        phone: '+91 76543 21098',
        status: 'active',
        priority: 'urgent',
        goals: ['Stress management', 'Work-life balance'],
        concerns: ['Burnout', 'Anxiety'],
        totalSessions: 15,
        completedSessions: 12,
        lastSessionDate: '2024-01-19',
        nextSessionDate: '2024-01-21',
        startDate: '2023-08-20'
      },
      {
        id: '4',
        firstName: 'Sneha',
        lastName: 'Reddy',
        email: 'sneha.reddy@email.com',
        status: 'on-hold',
        priority: 'low',
        goals: ['Career exploration'],
        concerns: ['Unclear career path'],
        totalSessions: 3,
        completedSessions: 3,
        lastSessionDate: '2024-01-05',
        startDate: '2023-11-10'
      },
      {
        id: '5',
        firstName: 'Vikram',
        lastName: 'Singh',
        email: 'vikram.singh@email.com',
        phone: '+91 65432 10987',
        status: 'completed',
        priority: 'medium',
        goals: ['Resume building', 'Job search strategy'],
        concerns: ['Career change'],
        totalSessions: 10,
        completedSessions: 10,
        lastSessionDate: '2024-01-10',
        startDate: '2023-09-05'
      }
    ]);
    setLoading(false);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-700';
      case 'inactive':
        return 'bg-gray-100 text-gray-700';
      case 'completed':
        return 'bg-blue-100 text-blue-700';
      case 'on-hold':
        return 'bg-amber-100 text-amber-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-100 text-red-700';
      case 'high':
        return 'bg-orange-100 text-orange-700';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700';
      case 'low':
        return 'bg-gray-100 text-gray-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const filteredClients = clients.filter(client => {
    const matchesSearch = 
      client.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || client.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: clients.length,
    active: clients.filter(c => c.status === 'active').length,
    onHold: clients.filter(c => c.status === 'on-hold').length,
    completed: clients.filter(c => c.status === 'completed').length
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
          <h1 className="text-2xl font-bold text-gray-800">Clients</h1>
          <p className="text-gray-500 mt-1">Manage your client relationships and progress</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-lg hover:shadow-lg transition-shadow"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Client
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
              <User className="w-5 h-5 text-teal-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
              <p className="text-sm text-gray-500">Total Clients</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{stats.active}</p>
              <p className="text-sm text-gray-500">Active</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{stats.onHold}</p>
              <p className="text-sm text-gray-500">On Hold</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{stats.completed}</p>
              <p className="text-sm text-gray-500">Completed</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search clients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="on-hold">On Hold</option>
            <option value="completed">Completed</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Clients List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Client</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Priority</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Sessions</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Next Session</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredClients.map((client) => (
                <tr key={client.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-full flex items-center justify-center text-white font-semibold">
                        {client.firstName[0]}{client.lastName[0]}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{client.firstName} {client.lastName}</p>
                        <p className="text-sm text-gray-500">{client.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 text-xs font-medium rounded-full capitalize ${getStatusColor(client.status)}`}>
                      {client.status.replace('-', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 text-xs font-medium rounded-full capitalize ${getPriorityColor(client.priority)}`}>
                      {client.priority}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-gray-800">{client.completedSessions}</span>
                      <span className="text-gray-400">/</span>
                      <span className="text-gray-500">{client.totalSessions}</span>
                    </div>
                    <div className="w-24 bg-gray-100 rounded-full h-1.5 mt-1">
                      <div 
                        className="bg-teal-500 h-1.5 rounded-full" 
                        style={{ width: `${(client.completedSessions / client.totalSessions) * 100}%` }}
                      ></div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {client.nextSessionDate ? (
                      <div className="flex items-center text-sm text-gray-600">
                        <Calendar className="w-4 h-4 mr-2 text-teal-500" />
                        {new Date(client.nextSessionDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">Not scheduled</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end space-x-2">
                      <button className="p-2 hover:bg-gray-100 rounded-lg" title="Message">
                        <MessageSquare className="w-4 h-4 text-gray-500" />
                      </button>
                      <button className="p-2 hover:bg-gray-100 rounded-lg" title="Notes">
                        <FileText className="w-4 h-4 text-gray-500" />
                      </button>
                      <button 
                        onClick={() => setSelectedClient(client)}
                        className="p-2 hover:bg-gray-100 rounded-lg" 
                        title="View"
                      >
                        <ChevronRight className="w-4 h-4 text-gray-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredClients.length === 0 && (
          <div className="text-center py-12">
            <User className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No clients found</p>
          </div>
        )}
      </div>

      {/* Client Detail Modal */}
      {selectedClient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-full flex items-center justify-center text-white text-xl font-semibold">
                    {selectedClient.firstName[0]}{selectedClient.lastName[0]}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">
                      {selectedClient.firstName} {selectedClient.lastName}
                    </h2>
                    <p className="text-gray-500">{selectedClient.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedClient(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-sm text-gray-500">Status</p>
                  <span className={`inline-block px-3 py-1 text-sm font-medium rounded-full capitalize ${getStatusColor(selectedClient.status)}`}>
                    {selectedClient.status.replace('-', ' ')}
                  </span>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-gray-500">Priority</p>
                  <span className={`inline-block px-3 py-1 text-sm font-medium rounded-full capitalize ${getPriorityColor(selectedClient.priority)}`}>
                    {selectedClient.priority}
                  </span>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-2 flex items-center">
                  <Target className="w-4 h-4 mr-2 text-teal-500" />
                  Goals
                </h3>
                <div className="flex flex-wrap gap-2">
                  {selectedClient.goals.map((goal, idx) => (
                    <span key={idx} className="px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-sm">
                      {goal}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-2 flex items-center">
                  <Heart className="w-4 h-4 mr-2 text-rose-500" />
                  Concerns
                </h3>
                <div className="flex flex-wrap gap-2">
                  {selectedClient.concerns.map((concern, idx) => (
                    <span key={idx} className="px-3 py-1 bg-rose-50 text-rose-700 rounded-full text-sm">
                      {concern}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-100">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-800">{selectedClient.completedSessions}</p>
                  <p className="text-sm text-gray-500">Completed Sessions</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-800">{selectedClient.totalSessions - selectedClient.completedSessions}</p>
                  <p className="text-sm text-gray-500">Remaining</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-teal-600">
                    {Math.round((selectedClient.completedSessions / selectedClient.totalSessions) * 100)}%
                  </p>
                  <p className="text-sm text-gray-500">Progress</p>
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <button className="flex-1 py-2 bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-lg hover:shadow-lg transition-shadow">
                  Schedule Session
                </button>
                <button className="flex-1 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                  View Notes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CounselorClients;
