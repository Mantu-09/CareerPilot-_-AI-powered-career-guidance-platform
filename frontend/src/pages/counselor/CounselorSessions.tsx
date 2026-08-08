import React, { useState } from 'react';
import {
  ClipboardList,
  Search,
  Plus,  Calendar,
  Clock,
  User,
  FileText,
  Video,
  Phone,
  MessageSquare,
  MoreVertical,  Edit,  Download,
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

  // Empty initial data - will be populated from API
  const sessions: SessionNote[] = [];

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
      case 'completed': return 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300';
      case 'draft': return 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300';
      case 'reviewed': return 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
    }
  };

  const getMoodIcon = (mood: string) => {
    switch (mood) {
      case 'positive': return { icon: TrendingUp, color: 'text-green-500' };
      case 'neutral': return { icon: Target, color: 'text-amber-500' };
      case 'challenging': return { icon: AlertCircle, color: 'text-red-500' };
      default: return { icon: Target, color: 'text-gray-500 dark:text-gray-400' };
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
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Session Notes</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Document and track client sessions</p>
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
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-teal-100 dark:bg-teal-900/40 rounded-lg flex items-center justify-center">
              <ClipboardList className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{stats.total}</p>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Total Sessions</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/40 rounded-lg flex items-center justify-center">
              <Edit className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{stats.drafts}</p>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Drafts</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-100 dark:bg-green-900/40 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{stats.completed}</p>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Completed</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/40 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{stats.followUps}</p>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Follow-ups</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-4">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 dark:text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search sessions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div className="flex items-center space-x-3">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="all">All Status</option>
              <option value="draft">Drafts</option>
              <option value="completed">Completed</option>
              <option value="reviewed">Reviewed</option>
            </select>
            <button className="inline-flex items-center px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors">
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
                  className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 p-5 cursor-pointer transition-all hover:shadow-md ${
                    selectedSession?.id === session.id ? 'border-teal-500 ring-1 ring-teal-500' : 'border-gray-100 dark:border-gray-700'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-full flex items-center justify-center text-white font-semibold">
                        {session.clientAvatar}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800 dark:text-gray-100">{session.clientName}</h3>
                        <div className="flex items-center space-x-3 mt-1 text-sm text-gray-500 dark:text-gray-400">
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
                  <p className="text-gray-600 dark:text-gray-300 text-sm mt-3 line-clamp-2">{session.summary}</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {session.topics.slice(0, 3).map((topic, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-xs rounded-full">
                        {topic}
                      </span>
                    ))}
                  </div>
                  {session.followUpRequired && session.nextSessionDate && (
                    <div className="flex items-center mt-3 pt-3 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700 text-sm text-teal-600 dark:text-teal-400">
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
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6 sticky top-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-full flex items-center justify-center text-white text-xl font-semibold">
                    {selectedSession.clientAvatar}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">{selectedSession.clientName}</h2>
                    <p className="text-gray-500 dark:text-gray-400">
                      {new Date(selectedSession.sessionDate).toLocaleDateString()} at {selectedSession.sessionTime}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="p-2 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg">
                    <Edit className="w-5 h-5" />
                  </button>
                  <button className="p-2 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg">
                    <MoreVertical className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="space-y-6">
                {/* Summary */}
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-2 flex items-center">
                    <FileText className="w-5 h-5 mr-2 text-teal-500" />
                    Session Summary
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">{selectedSession.summary}</p>
                </div>

                {/* Topics */}
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-2 flex items-center">
                    <Tag className="w-5 h-5 mr-2 text-cyan-500" />
                    Topics Discussed
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedSession.topics.map((topic, idx) => (
                      <span key={idx} className="px-3 py-1 bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 rounded-full text-sm">
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Goals */}
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-2 flex items-center">
                    <Target className="w-5 h-5 mr-2 text-green-500" />
                    Goals Set
                  </h3>
                  <ul className="space-y-2">
                    {selectedSession.goals.map((goal, idx) => (
                      <li key={idx} className="flex items-start space-x-2">
                        <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-600 dark:text-gray-300">{goal}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Insights */}
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-2 flex items-center">
                    <Brain className="w-5 h-5 mr-2 text-purple-500" />
                    Key Insights
                  </h3>
                  <ul className="space-y-2">
                    {selectedSession.insights.map((insight, idx) => (
                      <li key={idx} className="flex items-start space-x-2">
                        <Heart className="w-5 h-5 text-purple-500 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-600 dark:text-gray-300">{insight}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Follow-up */}
                {selectedSession.followUpRequired && selectedSession.nextSessionDate && (
                  <div className="p-4 bg-teal-50 dark:bg-teal-900/30 rounded-lg">
                    <h3 className="font-semibold text-teal-800 dark:text-teal-200 mb-1">Follow-up Scheduled</h3>
                    <p className="text-teal-600 dark:text-teal-400">
                      Next session: {new Date(selectedSession.nextSessionDate).toLocaleDateString()}
                    </p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex space-x-3 pt-4 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
                  <button className="flex-1 px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:from-teal-600 hover:to-cyan-600 transition-colors">
                    Edit Notes
                  </button>
                  <button className="px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors">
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
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl mx-4 p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-6">New Session Note</h2>
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Client</label>
                  <select className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500">
                    <option>Select client...</option>
                    <option>Rahul Sharma</option>
                    <option>Priya Patel</option>
                    <option>Amit Kumar</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Session Type</label>
                  <select className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500">
                    <option value="video">Video Call</option>
                    <option value="audio">Audio Call</option>
                    <option value="chat">Chat</option>
                    <option value="in-person">In-Person</option>
                  </select>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Date</label>
                  <input
                    type="date"
                    className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Duration (mins)</label>
                  <input
                    type="number"
                    className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    placeholder="60"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Session Summary</label>
                <textarea
                  rows={4}
                  className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="Describe what was discussed during the session..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Topics Discussed</label>
                <input
                  type="text"
                  className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="Enter topics separated by commas"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Goals Set</label>
                <textarea
                  rows={3}
                  className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="Enter each goal on a new line"
                />
              </div>
              <div className="flex items-center">
                <input type="checkbox" id="followUp" className="w-4 h-4 text-teal-600 dark:text-teal-400 rounded focus:ring-teal-500" />
                <label htmlFor="followUp" className="ml-2 text-sm text-gray-600 dark:text-gray-300">Schedule follow-up session</label>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowNoteForm(false)}
                className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button className="px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors">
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
