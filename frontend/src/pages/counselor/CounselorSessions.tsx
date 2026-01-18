import React, { useState } from 'react';
import {
  ClipboardList,
  Search,
  Plus,
  Filter,
  Calendar,
  Clock,
  User,
  FileText,
  Video,
  Phone,
  MessageSquare,
  MoreVertical,
  ChevronRight,
  Edit,
  Trash2,
  Download,
  Tag,
  AlertCircle,
  CheckCircle,
  Target,
  TrendingUp,
  Brain,
  Heart
} from 'lucide-react';

interface SessionNote {
  id: number;
  clientName: string;
  clientAvatar: string;
  sessionDate: string;
  sessionTime: string;
  sessionType: 'video' | 'audio' | 'chat' | 'in-person';
  duration: number;
  status: 'draft' | 'completed' | 'reviewed';
  topics: string[];
  mood: 'positive' | 'neutral' | 'challenging';
  followUpRequired: boolean;
  nextSessionDate?: string;
  summary: string;
  goals: string[];
  insights: string[];
}

const CounselorSessions: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'draft' | 'completed' | 'reviewed'>('all');
  const [selectedSession, setSelectedSession] = useState<SessionNote | null>(null);
  const [showNoteForm, setShowNoteForm] = useState(false);

  const sessions: SessionNote[] = [
    {
      id: 1,
      clientName: 'Rahul Sharma',
      clientAvatar: 'RS',
      sessionDate: '2024-02-25',
      sessionTime: '10:00 AM',
      sessionType: 'video',
      duration: 60,
      status: 'completed',
      topics: ['Career Transition', 'Skill Assessment', 'Action Planning'],
      mood: 'positive',
      followUpRequired: true,
      nextSessionDate: '2024-03-04',
      summary: 'Productive session discussing career transition from software development to product management. Client showed strong motivation and clarity about goals.',
      goals: ['Complete PM course by March', 'Update resume', 'Network with 5 PMs'],
      insights: ['Strong analytical skills transferable to PM', 'Needs to work on stakeholder communication']
    },
    {
      id: 2,
      clientName: 'Priya Patel',
      clientAvatar: 'PP',
      sessionDate: '2024-02-24',
      sessionTime: '2:00 PM',
      sessionType: 'video',
      duration: 45,
      status: 'draft',
      topics: ['College Selection', 'Course Options'],
      mood: 'neutral',
      followUpRequired: true,
      nextSessionDate: '2024-03-01',
      summary: 'Discussed various college options for MBA. Client is undecided between IIMs and international programs.',
      goals: ['Research 3 international programs', 'Take GMAT practice test'],
      insights: ['Interested in entrepreneurship track', 'Budget is a consideration']
    },
    {
      id: 3,
      clientName: 'Amit Kumar',
      clientAvatar: 'AK',
      sessionDate: '2024-02-23',
      sessionTime: '11:00 AM',
      sessionType: 'audio',
      duration: 30,
      status: 'reviewed',
      topics: ['Work-Life Balance', 'Stress Management'],
      mood: 'challenging',
      followUpRequired: true,
      summary: 'Client is experiencing burnout. Discussed immediate stress management strategies and long-term career adjustments.',
      goals: ['Practice daily meditation', 'Set work boundaries', 'Consider role change'],
      insights: ['High achiever personality contributing to burnout', 'Supportive family environment']
    },
    {
      id: 4,
      clientName: 'Sneha Reddy',
      clientAvatar: 'SR',
      sessionDate: '2024-02-22',
      sessionTime: '4:00 PM',
      sessionType: 'video',
      duration: 60,
      status: 'completed',
      topics: ['Career Path', 'Skill Development'],
      mood: 'positive',
      followUpRequired: false,
      summary: 'Final session of the counseling program. Client has clear direction and action plan.',
      goals: ['Join data analytics bootcamp', 'Apply to target companies by April'],
      insights: ['Excellent progress over 6 sessions', 'Self-motivated and organized']
    },
    {
      id: 5,
      clientName: 'Vikram Singh',
      clientAvatar: 'VS',
      sessionDate: '2024-02-21',
      sessionTime: '3:00 PM',
      sessionType: 'chat',
      duration: 45,
      status: 'completed',
      topics: ['Interview Preparation', 'Salary Negotiation'],
      mood: 'positive',
      followUpRequired: true,
      nextSessionDate: '2024-02-28',
      summary: 'Mock interview practice for upcoming Google interview. Covered behavioral questions and negotiation strategies.',
      goals: ['Practice STAR method responses', 'Research market salary data'],
      insights: ['Strong technical skills', 'Needs confidence in negotiation']
    }
  ];

  const getSessionTypeIcon = (type: string) => {
    switch (type) {
      case 'video': return Video;
      case 'audio': return Phone;
      case 'chat': return MessageSquare;
      case 'in-person': return User;
      default: return Video;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-700';
      case 'draft': return 'bg-amber-100 text-amber-700';
      case 'reviewed': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getMoodIcon = (mood: string) => {
    switch (mood) {
      case 'positive': return { icon: TrendingUp, color: 'text-green-500' };
      case 'neutral': return { icon: Target, color: 'text-amber-500' };
      case 'challenging': return { icon: AlertCircle, color: 'text-red-500' };
      default: return { icon: Target, color: 'text-gray-500' };
    }
  };

  const filteredSessions = sessions.filter(session => {
    const matchesSearch = session.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         session.summary.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || session.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: sessions.length,
    drafts: sessions.filter(s => s.status === 'draft').length,
    completed: sessions.filter(s => s.status === 'completed').length,
    followUps: sessions.filter(s => s.followUpRequired).length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Session Notes</h1>
          <p className="text-gray-500 mt-1">Document and track client sessions</p>
        </div>
        <button
          onClick={() => setShowNoteForm(true)}
          className="inline-flex items-center px-5 py-2.5 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:from-teal-600 hover:to-cyan-600 transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5 mr-2" />
          New Session Note
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
              <ClipboardList className="w-5 h-5 text-teal-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
              <p className="text-gray-500 text-sm">Total Sessions</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <Edit className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{stats.drafts}</p>
              <p className="text-gray-500 text-sm">Drafts</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{stats.completed}</p>
              <p className="text-gray-500 text-sm">Completed</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{stats.followUps}</p>
              <p className="text-gray-500 text-sm">Follow-ups</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search sessions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div className="flex items-center space-x-3">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="all">All Status</option>
              <option value="draft">Drafts</option>
              <option value="completed">Completed</option>
              <option value="reviewed">Reviewed</option>
            </select>
            <button className="inline-flex items-center px-4 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
              <Download className="w-5 h-5 mr-2" />
              Export
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sessions List */}
        <div className={`${selectedSession ? 'lg:w-1/2' : 'w-full'}`}>
          <div className="space-y-4">
            {filteredSessions.map((session) => {
              const TypeIcon = getSessionTypeIcon(session.sessionType);
              const moodInfo = getMoodIcon(session.mood);
              const MoodIcon = moodInfo.icon;
              
              return (
                <div
                  key={session.id}
                  onClick={() => setSelectedSession(session)}
                  className={`bg-white rounded-xl shadow-sm border p-5 cursor-pointer transition-all hover:shadow-md ${
                    selectedSession?.id === session.id ? 'border-teal-500 ring-1 ring-teal-500' : 'border-gray-100'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-full flex items-center justify-center text-white font-semibold">
                        {session.clientAvatar}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">{session.clientName}</h3>
                        <div className="flex items-center space-x-3 mt-1 text-sm text-gray-500">
                          <span className="flex items-center">
                            <Calendar className="w-4 h-4 mr-1" />
                            {new Date(session.sessionDate).toLocaleDateString()}
                          </span>
                          <span className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {session.duration} mins
                          </span>
                          <TypeIcon className="w-4 h-4" />
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <MoodIcon className={`w-5 h-5 ${moodInfo.color}`} />
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(session.status)}`}>
                        {session.status}
                      </span>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm mt-3 line-clamp-2">{session.summary}</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {session.topics.slice(0, 3).map((topic, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">
                        {topic}
                      </span>
                    ))}
                  </div>
                  {session.followUpRequired && session.nextSessionDate && (
                    <div className="flex items-center mt-3 pt-3 border-t border-gray-100 text-sm text-teal-600">
                      <Calendar className="w-4 h-4 mr-1" />
                      Next: {new Date(session.nextSessionDate).toLocaleDateString()}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Session Detail */}
        {selectedSession && (
          <div className="lg:w-1/2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-full flex items-center justify-center text-white text-xl font-semibold">
                    {selectedSession.clientAvatar}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">{selectedSession.clientName}</h2>
                    <p className="text-gray-500">
                      {new Date(selectedSession.sessionDate).toLocaleDateString()} at {selectedSession.sessionTime}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg">
                    <Edit className="w-5 h-5" />
                  </button>
                  <button className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg">
                    <MoreVertical className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="space-y-6">
                {/* Summary */}
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2 flex items-center">
                    <FileText className="w-5 h-5 mr-2 text-teal-500" />
                    Session Summary
                  </h3>
                  <p className="text-gray-600">{selectedSession.summary}</p>
                </div>

                {/* Topics */}
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2 flex items-center">
                    <Tag className="w-5 h-5 mr-2 text-cyan-500" />
                    Topics Discussed
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedSession.topics.map((topic, idx) => (
                      <span key={idx} className="px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-sm">
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Goals */}
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2 flex items-center">
                    <Target className="w-5 h-5 mr-2 text-green-500" />
                    Goals Set
                  </h3>
                  <ul className="space-y-2">
                    {selectedSession.goals.map((goal, idx) => (
                      <li key={idx} className="flex items-start space-x-2">
                        <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-600">{goal}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Insights */}
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2 flex items-center">
                    <Brain className="w-5 h-5 mr-2 text-purple-500" />
                    Key Insights
                  </h3>
                  <ul className="space-y-2">
                    {selectedSession.insights.map((insight, idx) => (
                      <li key={idx} className="flex items-start space-x-2">
                        <Heart className="w-5 h-5 text-purple-500 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-600">{insight}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Follow-up */}
                {selectedSession.followUpRequired && selectedSession.nextSessionDate && (
                  <div className="p-4 bg-teal-50 rounded-lg">
                    <h3 className="font-semibold text-teal-800 mb-1">Follow-up Scheduled</h3>
                    <p className="text-teal-600">
                      Next session: {new Date(selectedSession.nextSessionDate).toLocaleDateString()}
                    </p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex space-x-3 pt-4 border-t border-gray-100">
                  <button className="flex-1 px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:from-teal-600 hover:to-cyan-600 transition-colors">
                    Edit Notes
                  </button>
                  <button className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                    <Download className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* New Note Form Modal */}
      {showNoteForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-full max-w-2xl mx-4 p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-gray-800 mb-6">New Session Note</h2>
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Client</label>
                  <select className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500">
                    <option>Select client...</option>
                    <option>Rahul Sharma</option>
                    <option>Priya Patel</option>
                    <option>Amit Kumar</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Session Type</label>
                  <select className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500">
                    <option value="video">Video Call</option>
                    <option value="audio">Audio Call</option>
                    <option value="chat">Chat</option>
                    <option value="in-person">In-Person</option>
                  </select>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                  <input
                    type="date"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Duration (mins)</label>
                  <input
                    type="number"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    placeholder="60"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Session Summary</label>
                <textarea
                  rows={4}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="Describe what was discussed during the session..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Topics Discussed</label>
                <input
                  type="text"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="Enter topics separated by commas"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Goals Set</label>
                <textarea
                  rows={3}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="Enter each goal on a new line"
                />
              </div>
              <div className="flex items-center">
                <input type="checkbox" id="followUp" className="w-4 h-4 text-teal-600 rounded focus:ring-teal-500" />
                <label htmlFor="followUp" className="ml-2 text-sm text-gray-600">Schedule follow-up session</label>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowNoteForm(false)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                Save Draft
              </button>
              <button className="px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:from-teal-600 hover:to-cyan-600 transition-colors">
                Save & Complete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CounselorSessions;
