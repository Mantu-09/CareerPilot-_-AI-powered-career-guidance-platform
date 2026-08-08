import React, { useState } from 'react';
import {
  MessageSquare,
  Search,
  Send,
  Paperclip,
  MoreVertical,
  Phone,
  Video,
  Star,
  Clock,
  Check,
  CheckCheck,
  Image,
  File,
  Smile,  Pin,} from 'lucide-react';

interface Message {
  id: number;
  content: string;
  timestamp: string;
  sender: 'counselor' | 'client';
  read: boolean;
  type: 'text' | 'image' | 'file';
  fileName?: string;
}

interface Conversation {
  id: number;
  clientName: string;
  clientAvatar: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  isOnline: boolean;
  isPinned: boolean;
  priority?: 'high' | 'medium' | 'low';
}

const CounselorMessages: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [activeConversation, setActiveConversation] = useState<number>(1);
  const [filter, setFilter] = useState<'all' | 'unread' | 'pinned'>('all');

  const conversations: Conversation[] = [
    {
      id: 1,
      clientName: 'Rahul Sharma',
      clientAvatar: 'RS',
      lastMessage: 'Thank you for the session today!',
      timestamp: '2 mins ago',
      unreadCount: 2,
      isOnline: true,
      isPinned: true,
      priority: 'high'
    },
    {
      id: 2,
      clientName: 'Priya Patel',
      clientAvatar: 'PP',
      lastMessage: 'Can we reschedule our Friday session?',
      timestamp: '1 hour ago',
      unreadCount: 1,
      isOnline: true,
      isPinned: false,
      priority: 'medium'
    },
    {
      id: 3,
      clientName: 'Amit Kumar',
      clientAvatar: 'AK',
      lastMessage: 'I completed the exercises you suggested',
      timestamp: '3 hours ago',
      unreadCount: 0,
      isOnline: false,
      isPinned: true
    },
    {
      id: 4,
      clientName: 'Sneha Reddy',
      clientAvatar: 'SR',
      lastMessage: 'Looking forward to our next session',
      timestamp: 'Yesterday',
      unreadCount: 0,
      isOnline: false,
      isPinned: false
    },
    {
      id: 5,
      clientName: 'Vikram Singh',
      clientAvatar: 'VS',
      lastMessage: 'The career assessment was very helpful',
      timestamp: 'Yesterday',
      unreadCount: 0,
      isOnline: true,
      isPinned: false
    },
    {
      id: 6,
      clientName: 'Ananya Gupta',
      clientAvatar: 'AG',
      lastMessage: 'Can you share the resources we discussed?',
      timestamp: '2 days ago',
      unreadCount: 3,
      isOnline: false,
      isPinned: false,
      priority: 'high'
    }
  ];

  const messages: Message[] = [
    {
      id: 1,
      content: "Hi Dr. Meera, I wanted to follow up on our discussion about career paths.",
      timestamp: '10:30 AM',
      sender: 'client',
      read: true,
      type: 'text'
    },
    {
      id: 2,
      content: "Of course, Rahul! I'm glad you're thinking about this. What specific areas are you considering?",
      timestamp: '10:32 AM',
      sender: 'counselor',
      read: true,
      type: 'text'
    },
    {
      id: 3,
      content: "I'm torn between pursuing data science and product management. Both seem interesting.",
      timestamp: '10:35 AM',
      sender: 'client',
      read: true,
      type: 'text'
    },
    {
      id: 4,
      content: "career_comparison.pdf",
      timestamp: '10:40 AM',
      sender: 'counselor',
      read: true,
      type: 'file',
      fileName: 'career_comparison.pdf'
    },
    {
      id: 5,
      content: "I've shared a comparison document that might help. Let's discuss this in detail during our session.",
      timestamp: '10:40 AM',
      sender: 'counselor',
      read: true,
      type: 'text'
    },
    {
      id: 6,
      content: "This is exactly what I needed! Thank you so much.",
      timestamp: '10:45 AM',
      sender: 'client',
      read: true,
      type: 'text'
    },
    {
      id: 7,
      content: "Thank you for the session today!",
      timestamp: '2:30 PM',
      sender: 'client',
      read: false,
      type: 'text'
    },
    {
      id: 8,
      content: "I feel much clearer about my direction now.",
      timestamp: '2:30 PM',
      sender: 'client',
      read: false,
      type: 'text'
    }
  ];

  const activeClient = conversations.find(c => c.id === activeConversation);

  const filteredConversations = conversations.filter(conv => {
    if (filter === 'unread') return conv.unreadCount > 0;
    if (filter === 'pinned') return conv.isPinned;
    return true;
  }).filter(conv =>
    conv.clientName.toLowerCase().includes(searchQuery.toLowerCase())
  ).sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return 0;
  });

  return (
    <div className="h-[calc(100dvh-140px)] md:h-[calc(100vh-140px)] flex bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 overflow-hidden">
      {/* Conversations Sidebar */}
      <div className="w-80 border-r dark:border-gray-700 border-gray-100 dark:border-gray-700 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-3">Messages</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm"
            />
          </div>
          <div className="flex space-x-2 mt-3">
            {(['all', 'unread', 'pinned'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1 rounded-full text-sm capitalize ${
                  filter === f
                    ? 'bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300'
                    : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto">
          {filteredConversations.map((conv) => (
            <div
              key={conv.id}
              onClick={() => setActiveConversation(conv.id)}
              className={`flex items-start space-x-3 p-4 cursor-pointer border-b dark:border-gray-700 border-gray-50 transition-colors ${
                activeConversation === conv.id ? 'bg-teal-50 dark:bg-teal-900/30' : 'hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700'
              }`}
            >
              <div className="relative">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white text-sm font-semibold ${
                  conv.priority === 'high' ? 'bg-gradient-to-br from-red-400 to-red-500' :
                  conv.priority === 'medium' ? 'bg-gradient-to-br from-amber-400 to-amber-500' :
                  'bg-gradient-to-br from-teal-400 to-cyan-500'
                }`}>
                  {conv.clientAvatar}
                </div>
                {conv.isOnline && (
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-gray-800 dark:text-gray-100 truncate flex items-center">
                    {conv.isPinned && <Pin className="w-3 h-3 mr-1 text-teal-500" />}
                    {conv.clientName}
                  </p>
                  <span className="text-xs text-gray-400">{conv.timestamp}</span>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 truncate mt-1">{conv.lastMessage}</p>
              </div>
              {conv.unreadCount > 0 && (
                <span className="w-5 h-5 bg-teal-500 text-white text-xs rounded-full flex items-center justify-center">
                  {conv.unreadCount}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {activeClient ? (
          <>
            {/* Chat Header */}
            <div className="px-6 py-4 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-full flex items-center justify-center text-white font-semibold">
                    {activeClient.clientAvatar}
                  </div>
                  {activeClient.isOnline && (
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full"></span>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100">{activeClient.clientName}</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {activeClient.isOnline ? 'Online' : 'Last seen recently'}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors">
                  <Phone className="w-5 h-5" />
                </button>
                <button className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors">
                  <Video className="w-5 h-5" />
                </button>
                <button className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors">
                  <Star className="w-5 h-5" />
                </button>
                <button className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors">
                  <MoreVertical className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="text-center">
                <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-xs rounded-full">Today</span>
              </div>
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.sender === 'counselor' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-md ${message.sender === 'counselor' ? 'order-2' : ''}`}>
                    {message.type === 'file' ? (
                      <div className={`px-4 py-3 rounded-2xl ${
                        message.sender === 'counselor'
                          ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100'
                      }`}>
                        <div className="flex items-center space-x-2">
                          <File className="w-5 h-5" />
                          <span className="text-sm">{message.fileName}</span>
                        </div>
                      </div>
                    ) : (
                      <div className={`px-4 py-2.5 rounded-2xl ${
                        message.sender === 'counselor'
                          ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-br-md'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-bl-md'
                      }`}>
                        <p className="text-sm">{message.content}</p>
                      </div>
                    )}
                    <div className={`flex items-center mt-1 space-x-1 ${
                      message.sender === 'counselor' ? 'justify-end' : ''
                    }`}>
                      <span className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400">{message.timestamp}</span>
                      {message.sender === 'counselor' && (
                        message.read
                          ? <CheckCheck className="w-4 h-4 text-teal-500" />
                          : <Check className="w-4 h-4 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Message Input */}
            <div className="px-6 py-4 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <button className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors">
                  <Paperclip className="w-5 h-5" />
                </button>
                <button className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors">
                  <Image className="w-5 h-5" />
                </button>
                <div className="flex-1 relative">
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500 pr-10"
                  />
                  <button className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:text-gray-300">
                    <Smile className="w-5 h-5" />
                  </button>
                </div>
                <button className="p-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-full hover:from-teal-600 hover:to-cyan-600 transition-colors">
                  <Send className="w-5 h-5" />
                </button>
              </div>
              <div className="flex items-center justify-center space-x-4 mt-3 text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400">
                <span className="flex items-center">
                  <Clock className="w-3 h-3 mr-1" />
                  Usually responds within 2 hours
                </span>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-600 dark:text-gray-300">Select a conversation</h3>
              <p className="text-gray-400 text-sm">Choose a client to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CounselorMessages;
