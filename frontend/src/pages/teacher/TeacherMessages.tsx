import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Send,
  Paperclip,
  Image,
  Smile,
  MoreVertical,
  Phone,
  Video,
  User,
  Check,
  CheckCheck,
  Clock,
  Star,
  Archive,
  Trash2,
  Pin,
  Bell,
  BellOff,
  X,
  ChevronLeft
} from 'lucide-react';

// Mock data
const mockConversations = [
  {
    id: '1',
    studentName: 'Rahul Kumar',
    studentAvatar: null,
    lastMessage: 'Thank you for the session, sir! It was very helpful.',
    lastMessageTime: '10:30 AM',
    unreadCount: 2,
    online: true,
    pinned: true,
    subject: 'Mathematics',
  },
  {
    id: '2',
    studentName: 'Priya Sharma',
    studentAvatar: null,
    lastMessage: 'Can we reschedule tomorrow\'s class?',
    lastMessageTime: '9:15 AM',
    unreadCount: 1,
    online: true,
    pinned: false,
    subject: 'Physics',
  },
  {
    id: '3',
    studentName: 'Amit Patel',
    studentAvatar: null,
    lastMessage: 'I have completed the assignment.',
    lastMessageTime: 'Yesterday',
    unreadCount: 0,
    online: false,
    pinned: false,
    subject: 'Chemistry',
  },
  {
    id: '4',
    studentName: 'Neha Gupta',
    studentAvatar: null,
    lastMessage: 'Looking forward to the demo class!',
    lastMessageTime: 'Yesterday',
    unreadCount: 0,
    online: false,
    pinned: false,
    subject: 'Biology',
  },
  {
    id: '5',
    studentName: 'Vikram Singh',
    studentAvatar: null,
    lastMessage: 'When is the next test?',
    lastMessageTime: 'Dec 24',
    unreadCount: 0,
    online: false,
    pinned: false,
    subject: 'Mathematics',
  },
];

const mockMessages = [
  {
    id: '1',
    senderId: 'student',
    text: 'Good morning sir! I had a doubt about yesterday\'s topic.',
    timestamp: '9:00 AM',
    status: 'read',
  },
  {
    id: '2',
    senderId: 'teacher',
    text: 'Good morning Rahul! Sure, what\'s your doubt?',
    timestamp: '9:05 AM',
    status: 'read',
  },
  {
    id: '3',
    senderId: 'student',
    text: 'In the integration problem, why do we use substitution method instead of by parts?',
    timestamp: '9:07 AM',
    status: 'read',
  },
  {
    id: '4',
    senderId: 'teacher',
    text: 'Great question! We use substitution when we can identify a function and its derivative in the integrand. For example, in ∫2x·e^(x²)dx, we can see that 2x is the derivative of x². This makes substitution the simpler approach.',
    timestamp: '9:15 AM',
    status: 'read',
  },
  {
    id: '5',
    senderId: 'student',
    text: 'Oh I see! So we look for patterns first?',
    timestamp: '9:18 AM',
    status: 'read',
  },
  {
    id: '6',
    senderId: 'teacher',
    text: 'Exactly! Pattern recognition is key. Always scan the integral first to identify potential substitutions before trying more complex methods.',
    timestamp: '9:20 AM',
    status: 'read',
  },
  {
    id: '7',
    senderId: 'student',
    text: 'Thank you for the session, sir! It was very helpful.',
    timestamp: '10:30 AM',
    status: 'delivered',
  },
];

const TeacherMessages: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedConversation, setSelectedConversation] = useState<any>(mockConversations[0]);
  const [messageText, setMessageText] = useState('');
  const [showMobileChat, setShowMobileChat] = useState(false);
  const [showContextMenu, setShowContextMenu] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedConversation]);

  const handleSendMessage = () => {
    if (!messageText.trim()) return;
    // In real app, send message to backend
    setMessageText('');
  };

  const handleConversationClick = (conv: any) => {
    setSelectedConversation(conv);
    setShowMobileChat(true);
  };

  const filteredConversations = mockConversations.filter(conv =>
    conv.studentName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedConversations = [...filteredConversations].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return 0;
  });

  return (
    <div className="h-[calc(100vh-12rem)]">
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm h-full flex overflow-hidden">
        {/* Conversations List */}
        <div className={`w-full md:w-80 lg:w-96 border-r border-gray-100 flex flex-col ${
          showMobileChat ? 'hidden md:flex' : 'flex'
        }`}>
          {/* Search Header */}
          <div className="p-4 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-800 mb-3">Messages</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Conversations */}
          <div className="flex-1 overflow-y-auto">
            {sortedConversations.map((conv) => (
              <div
                key={conv.id}
                onClick={() => handleConversationClick(conv)}
                className={`p-4 flex items-center gap-3 cursor-pointer hover:bg-gray-50 transition-colors relative ${
                  selectedConversation?.id === conv.id ? 'bg-indigo-50' : ''
                }`}
              >
                {conv.pinned && (
                  <Pin className="absolute top-2 right-2 w-3 h-3 text-indigo-500" />
                )}
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
                    <User className="w-6 h-6 text-indigo-600" />
                  </div>
                  {conv.online && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-medium text-gray-800 truncate">{conv.studentName}</h4>
                    <span className="text-xs text-gray-500">{conv.lastMessageTime}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-500 truncate">{conv.lastMessage}</p>
                    {conv.unreadCount > 0 && (
                      <span className="ml-2 px-2 py-0.5 bg-indigo-600 text-white text-xs rounded-full">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className={`flex-1 flex flex-col ${
          !showMobileChat ? 'hidden md:flex' : 'flex'
        }`}>
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setShowMobileChat(false)}
                    className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                      <User className="w-5 h-5 text-indigo-600" />
                    </div>
                    {selectedConversation.online && (
                      <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white"></div>
                    )}
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-800">{selectedConversation.studentName}</h4>
                    <p className="text-sm text-gray-500">
                      {selectedConversation.online ? 'Online' : 'Offline'} • {selectedConversation.subject}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                    <Phone size={20} />
                  </button>
                  <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                    <Video size={20} />
                  </button>
                  <div className="relative">
                    <button 
                      onClick={() => setShowContextMenu(showContextMenu ? null : 'header')}
                      className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                    >
                      <MoreVertical size={20} />
                    </button>
                    {showContextMenu === 'header' && (
                      <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-10">
                        <button className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                          <Pin size={16} />
                          Pin conversation
                        </button>
                        <button className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                          <BellOff size={16} />
                          Mute notifications
                        </button>
                        <button className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                          <Archive size={16} />
                          Archive chat
                        </button>
                        <button className="w-full px-4 py-2 text-left text-red-600 hover:bg-red-50 flex items-center gap-2">
                          <Trash2 size={16} />
                          Delete chat
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                {mockMessages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.senderId === 'teacher' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[70%] ${
                      message.senderId === 'teacher' 
                        ? 'bg-indigo-600 text-white rounded-2xl rounded-br-md' 
                        : 'bg-white text-gray-800 rounded-2xl rounded-bl-md shadow-sm'
                    } px-4 py-3`}>
                      <p className="text-sm">{message.text}</p>
                      <div className={`flex items-center justify-end gap-1 mt-1 ${
                        message.senderId === 'teacher' ? 'text-indigo-200' : 'text-gray-400'
                      }`}>
                        <span className="text-xs">{message.timestamp}</span>
                        {message.senderId === 'teacher' && (
                          message.status === 'read' ? (
                            <CheckCheck className="w-4 h-4" />
                          ) : message.status === 'delivered' ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Clock className="w-3 h-3" />
                          )
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="p-4 border-t border-gray-100 bg-white">
                <div className="flex items-center gap-3">
                  <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                    <Paperclip size={20} />
                  </button>
                  <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                    <Image size={20} />
                  </button>
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      placeholder="Type a message..."
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent pr-12"
                    />
                    <button className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      <Smile size={20} />
                    </button>
                  </div>
                  <button 
                    onClick={handleSendMessage}
                    className="p-3 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-colors"
                  >
                    <Send size={20} />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto bg-gray-200 rounded-full flex items-center justify-center mb-4">
                  <Send className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-800 mb-1">Select a conversation</h3>
                <p className="text-gray-500">Choose a student to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeacherMessages;
