import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Filter,
  MessageSquare,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
  Eye,
  Reply,
  User,
  Mail,
  Calendar,
  Tag,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Paperclip,
  Send,
  Star,
  ArrowUpCircle,
  RefreshCw
} from 'lucide-react';

interface Ticket {
  id: string;
  ticketNumber: string;
  subject: string;
  description: string;
  category: 'technical' | 'billing' | 'general' | 'feedback' | 'bug' | 'feature_request';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'waiting_customer' | 'resolved' | 'closed';
  user: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  assignee?: {
    id: string;
    name: string;
  };
  messages: {
    id: string;
    content: string;
    sender: 'user' | 'support';
    senderName: string;
    timestamp: string;
    attachments?: string[];
  }[];
  tags: string[];
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}

const SupportTickets: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [replyMessage, setReplyMessage] = useState('');
  const [showTicketDetail, setShowTicketDetail] = useState(false);

  const stats = {
    open: tickets.filter(t => t.status === 'open').length,
    inProgress: tickets.filter(t => t.status === 'in_progress').length,
    waitingCustomer: tickets.filter(t => t.status === 'waiting_customer').length,
    resolved: tickets.filter(t => t.status === 'resolved').length
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      setTickets([
        {
          id: '1',
          ticketNumber: 'TKT-001',
          subject: 'Unable to access assessment results',
          description: 'I completed the career assessment yesterday but I cannot view my results. The page shows an error.',
          category: 'technical',
          priority: 'high',
          status: 'open',
          user: {
            id: 'u1',
            name: 'Rahul Verma',
            email: 'rahul.verma@example.com'
          },
          messages: [
            {
              id: 'm1',
              content: 'I completed the career assessment yesterday but I cannot view my results. The page shows an error message "Unable to load results".',
              sender: 'user',
              senderName: 'Rahul Verma',
              timestamp: '2024-12-01 10:30 AM'
            }
          ],
          tags: ['assessment', 'error'],
          createdAt: '2024-12-01',
          updatedAt: '2024-12-01'
        },
        {
          id: '2',
          ticketNumber: 'TKT-002',
          subject: 'Question about counselor booking',
          description: 'How do I reschedule my session with a counselor?',
          category: 'general',
          priority: 'medium',
          status: 'in_progress',
          user: {
            id: 'u2',
            name: 'Priya Singh',
            email: 'priya.singh@example.com'
          },
          assignee: {
            id: 'a1',
            name: 'Support Team'
          },
          messages: [
            {
              id: 'm1',
              content: 'How do I reschedule my session with a counselor? I have a conflict on the scheduled date.',
              sender: 'user',
              senderName: 'Priya Singh',
              timestamp: '2024-11-30 02:15 PM'
            },
            {
              id: 'm2',
              content: 'Hi Priya! You can reschedule your session by going to My Bookings > Click on the booking > Reschedule. Let me know if you need help.',
              sender: 'support',
              senderName: 'Support Team',
              timestamp: '2024-11-30 03:00 PM'
            }
          ],
          tags: ['booking', 'counselor'],
          createdAt: '2024-11-30',
          updatedAt: '2024-11-30'
        },
        {
          id: '3',
          ticketNumber: 'TKT-003',
          subject: 'Feature Request: Dark Mode',
          description: 'It would be great if you could add a dark mode option to the website.',
          category: 'feature_request',
          priority: 'low',
          status: 'resolved',
          user: {
            id: 'u3',
            name: 'Amit Kumar',
            email: 'amit.kumar@example.com'
          },
          assignee: {
            id: 'a2',
            name: 'Product Team'
          },
          messages: [
            {
              id: 'm1',
              content: 'It would be great if you could add a dark mode option. It would be easier on the eyes during night time.',
              sender: 'user',
              senderName: 'Amit Kumar',
              timestamp: '2024-11-25 08:00 PM'
            },
            {
              id: 'm2',
              content: 'Thank you for your suggestion! We have added this to our feature backlog and will consider it for future releases.',
              sender: 'support',
              senderName: 'Product Team',
              timestamp: '2024-11-26 10:00 AM'
            }
          ],
          tags: ['feature', 'ui'],
          createdAt: '2024-11-25',
          updatedAt: '2024-11-26',
          resolvedAt: '2024-11-26'
        },
        {
          id: '4',
          ticketNumber: 'TKT-004',
          subject: 'Payment issue with subscription',
          description: 'My payment was deducted twice for the premium subscription.',
          category: 'billing',
          priority: 'urgent',
          status: 'waiting_customer',
          user: {
            id: 'u4',
            name: 'Sneha Patel',
            email: 'sneha.patel@example.com'
          },
          assignee: {
            id: 'a3',
            name: 'Billing Team'
          },
          messages: [
            {
              id: 'm1',
              content: 'My payment was deducted twice for the premium subscription. Please refund the extra amount.',
              sender: 'user',
              senderName: 'Sneha Patel',
              timestamp: '2024-12-01 09:00 AM'
            },
            {
              id: 'm2',
              content: 'We apologize for the inconvenience. Could you please share your transaction ID so we can process the refund?',
              sender: 'support',
              senderName: 'Billing Team',
              timestamp: '2024-12-01 09:30 AM'
            }
          ],
          tags: ['billing', 'refund', 'urgent'],
          createdAt: '2024-12-01',
          updatedAt: '2024-12-01'
        }
      ]);
    } catch (err) {
      console.error('Failed to fetch tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'in_progress': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'waiting_customer': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'resolved': return 'bg-green-100 text-green-700 border-green-200';
      case 'closed': return 'bg-gray-100 text-gray-700 border-gray-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-700';
      case 'high': return 'bg-orange-100 text-orange-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'low': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'technical': return AlertCircle;
      case 'billing': return Tag;
      case 'feature_request': return Star;
      case 'bug': return XCircle;
      default: return MessageSquare;
    }
  };

  const handleSendReply = async () => {
    if (!replyMessage.trim() || !selectedTicket) return;

    const newMessage = {
      id: `m${Date.now()}`,
      content: replyMessage,
      sender: 'support' as const,
      senderName: 'Admin',
      timestamp: new Date().toLocaleString()
    };

    setTickets(prev => prev.map(t => 
      t.id === selectedTicket.id 
        ? { ...t, messages: [...t.messages, newMessage], status: 'waiting_customer' as const }
        : t
    ));
    
    setSelectedTicket(prev => prev ? { ...prev, messages: [...prev.messages, newMessage] } : null);
    setReplyMessage('');
  };

  const handleStatusChange = (ticketId: string, newStatus: Ticket['status']) => {
    setTickets(prev => prev.map(t => 
      t.id === ticketId ? { ...t, status: newStatus } : t
    ));
    if (selectedTicket?.id === ticketId) {
      setSelectedTicket(prev => prev ? { ...prev, status: newStatus } : null);
    }
  };

  const filteredTickets = tickets.filter(ticket => {
    const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || ticket.priority === priorityFilter;
    const matchesSearch = ticket.subject.toLowerCase().includes(search.toLowerCase()) ||
                         ticket.ticketNumber.toLowerCase().includes(search.toLowerCase()) ||
                         ticket.user.name.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesPriority && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Support Tickets</h1>
          <p className="text-gray-600">Manage customer support requests</p>
        </div>
        <button
          onClick={fetchTickets}
          className="flex items-center gap-2 px-4 py-2 text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl border border-gray-200 p-4 cursor-pointer hover:border-blue-300"
          onClick={() => setStatusFilter('open')}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Open</p>
              <p className="text-2xl font-bold text-blue-600">{stats.open}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <MessageSquare className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl border border-gray-200 p-4 cursor-pointer hover:border-yellow-300"
          onClick={() => setStatusFilter('in_progress')}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">In Progress</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.inProgress}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl border border-gray-200 p-4 cursor-pointer hover:border-purple-300"
          onClick={() => setStatusFilter('waiting_customer')}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Waiting Response</p>
              <p className="text-2xl font-bold text-purple-600">{stats.waitingCustomer}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <User className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl border border-gray-200 p-4 cursor-pointer hover:border-green-300"
          onClick={() => setStatusFilter('resolved')}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Resolved</p>
              <p className="text-2xl font-bold text-green-600">{stats.resolved}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </motion.div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Tickets List */}
        <div className={`bg-white rounded-xl border border-gray-200 overflow-hidden ${showTicketDetail ? 'lg:w-1/2' : 'w-full'}`}>
          {/* Filters */}
          <div className="p-4 border-b border-gray-200 bg-gray-50">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search tickets..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <div className="flex gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                  title="Filter by status"
                  aria-label="Filter by status"
                >
                  <option value="all">All Status</option>
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="waiting_customer">Waiting</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                  title="Filter by priority"
                  aria-label="Filter by priority"
                >
                  <option value="all">All Priority</option>
                  <option value="urgent">Urgent</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Tickets */}
          <div className="divide-y divide-gray-200 max-h-[600px] overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              </div>
            ) : filteredTickets.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <MessageSquare className="w-12 h-12 text-gray-300 mb-4" />
                <p className="text-gray-500">No tickets found</p>
              </div>
            ) : (
              filteredTickets.map(ticket => {
                const CategoryIcon = getCategoryIcon(ticket.category);
                return (
                  <div
                    key={ticket.id}
                    onClick={() => {
                      setSelectedTicket(ticket);
                      setShowTicketDetail(true);
                    }}
                    className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                      selectedTicket?.id === ticket.id ? 'bg-primary-50 border-l-4 border-primary-600' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          ticket.priority === 'urgent' ? 'bg-red-100' :
                          ticket.priority === 'high' ? 'bg-orange-100' : 'bg-gray-100'
                        }`}>
                          <CategoryIcon className={`w-5 h-5 ${
                            ticket.priority === 'urgent' ? 'text-red-600' :
                            ticket.priority === 'high' ? 'text-orange-600' : 'text-gray-600'
                          }`} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs text-gray-500">{ticket.ticketNumber}</span>
                            <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getPriorityColor(ticket.priority)}`}>
                              {ticket.priority}
                            </span>
                          </div>
                          <h3 className="font-medium text-gray-900 line-clamp-1">{ticket.subject}</h3>
                          <p className="text-sm text-gray-500 mt-1">{ticket.user.name}</p>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(ticket.status)}`}>
                          {ticket.status.replace('_', ' ')}
                        </span>
                        <p className="text-xs text-gray-400 mt-2">{ticket.createdAt}</p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Ticket Detail */}
        <AnimatePresence>
          {showTicketDetail && selectedTicket && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="lg:w-1/2 bg-white rounded-xl border border-gray-200 overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-semibold text-gray-900">{selectedTicket.ticketNumber}</h2>
                    <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getPriorityColor(selectedTicket.priority)}`}>
                      {selectedTicket.priority}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">{selectedTicket.subject}</p>
                </div>
                <button
                  onClick={() => setShowTicketDetail(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 rounded-lg lg:hidden"
                  title="Close ticket detail"
                  aria-label="Close ticket detail"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              {/* Status Bar */}
              <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <select
                    value={selectedTicket.status}
                    onChange={(e) => handleStatusChange(selectedTicket.id, e.target.value as Ticket['status'])}
                    className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg"
                    title="Change ticket status"
                    aria-label="Change ticket status"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="waiting_customer">Waiting Customer</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <User className="w-4 h-4" />
                  <span>{selectedTicket.user.name}</span>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[400px]">
                {selectedTicket.messages.map(message => (
                  <div
                    key={message.id}
                    className={`flex ${message.sender === 'support' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[80%] rounded-xl p-4 ${
                      message.sender === 'support' 
                        ? 'bg-primary-600 text-white' 
                        : 'bg-gray-100 text-gray-900'
                    }`}>
                      <p className={`text-xs mb-2 ${message.sender === 'support' ? 'text-primary-200' : 'text-gray-500'}`}>
                        {message.senderName} • {message.timestamp}
                      </p>
                      <p className="text-sm">{message.content}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Reply Box */}
              {selectedTicket.status !== 'closed' && (
                <div className="p-4 border-t border-gray-200 bg-gray-50">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      placeholder="Type your reply..."
                      className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      onKeyPress={(e) => e.key === 'Enter' && handleSendReply()}
                    />
                    <button
                      onClick={handleSendReply}
                      disabled={!replyMessage.trim()}
                      className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Send reply"
                      aria-label="Send reply"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="flex items-center gap-4 mt-3">
                    <button className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
                      <Paperclip className="w-4 h-4" />
                      Attach
                    </button>
                    <button 
                      onClick={() => handleStatusChange(selectedTicket.id, 'resolved')}
                      className="flex items-center gap-1 text-sm text-green-600 hover:text-green-700"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Mark Resolved
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default SupportTickets;
