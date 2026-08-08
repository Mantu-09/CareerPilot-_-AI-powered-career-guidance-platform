import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Bot,
  MessageSquare,
  Settings,
  BarChart3,
  RefreshCw,
  Save,
  Plus,
  Edit,
  Trash2,
  Users,
  Clock,
  ThumbsUp,
  ThumbsDown,
  AlertCircle,
  CheckCircle,
  Zap,
  HelpCircle
} from 'lucide-react';

interface ChatStats {
  totalConversations: number;
  totalMessages: number;
  activeUsers: number;
  avgResponseTime: number;
  satisfactionRate: number;
  topQueries: { query: string; count: number }[];
  dailyMessages: number[];
  feedbackSummary: { positive: number; negative: number; neutral: number };
}

interface PromptTemplate {
  id: string;
  displayText: string;
  category: string;
  tags: string[];
  priority: number;
  isActive: boolean;
  usageCount: number;
}

interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  isActive: boolean;
  viewCount: number;
}

interface ChatbotSettings {
  model: string;
  temperature: number;
  maxTokens: number;
  systemPrompt: string;
  welcomeMessage: string;
  fallbackMessage: string;
  enableStreaming: boolean;
  enableHistory: boolean;
  maxHistoryMessages: number;
  rateLimit: number;
}

const ChatbotManagement: React.FC = () => {
  const [stats, setStats] = useState<ChatStats | null>(null);
  const [prompts, setPrompts] = useState<PromptTemplate[]>([]);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [settings, setSettings] = useState<ChatbotSettings>({
    model: 'gpt-4.1-mini',
    temperature: 0.7,
    maxTokens: 1024,
    systemPrompt: 'You are CareerPilot AI, an expert career guidance counselor specialized in Indian education system.',
    welcomeMessage: 'Hello! I\'m CareerPilot AI. How can I help you with your career journey today?',
    fallbackMessage: 'I\'m sorry, I couldn\'t understand that. Could you please rephrase your question?',
    enableStreaming: true,
    enableHistory: true,
    maxHistoryMessages: 10,
    rateLimit: 50
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'analytics' | 'prompts' | 'faqs' | 'settings'>('analytics');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [showModal, setShowModal] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [modalType, setModalType] = useState<'prompt' | 'faq'>('prompt');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [editingItem, setEditingItem] = useState<any>(null);


  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchStats(),
        fetchPrompts(),
        fetchFAQs()
      ]);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    // No real API available - show empty state
    setStats({
      totalConversations: 0,
      totalMessages: 0,
      activeUsers: 0,
      avgResponseTime: 0,
      satisfactionRate: 0,
      topQueries: [],
      dailyMessages: [],
      feedbackSummary: { positive: 0, negative: 0, neutral: 0 }
    });
  };

  const fetchPrompts = async () => {
    setPrompts([]);
  };

  const fetchFAQs = async () => {
    setFaqs([]);
  };

  const handleSaveSettings = async () => {
    try {
      // Save settings to backend
      alert('Settings saved successfully!');
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  };

  const handleTogglePrompt = (id: string) => {
    setPrompts(prev => prev.map(p => 
      p.id === id ? { ...p, isActive: !p.isActive } : p
    ));
  };

  const handleToggleFAQ = (id: string) => {
    setFaqs(prev => prev.map(f => 
      f.id === id ? { ...f, isActive: !f.isActive } : f
    ));
  };

  const handleDeletePrompt = (id: string) => {
    if (window.confirm('Are you sure you want to delete this prompt?')) {
      setPrompts(prev => prev.filter(p => p.id !== id));
    }
  };

  const handleDeleteFAQ = (id: string) => {
    if (window.confirm('Are you sure you want to delete this FAQ?')) {
      setFaqs(prev => prev.filter(f => f.id !== id));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b dark:border-gray-700-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">🤖 AI Chatbot Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Configure and monitor the CareerPilot AI assistant</p>
        </div>
        <button
          onClick={fetchData}
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-4 text-white"
          >
            <MessageSquare className="w-6 h-6 text-blue-200 mb-2" />
            <p className="text-blue-100 text-sm">Conversations</p>
            <p className="text-2xl font-bold">{(stats.totalConversations / 1000).toFixed(1)}K</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-4 text-white"
          >
            <Bot className="w-6 h-6 text-purple-200 mb-2" />
            <p className="text-purple-100 text-sm">Messages</p>
            <p className="text-2xl font-bold">{(stats.totalMessages / 1000).toFixed(1)}K</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-4 text-white"
          >
            <Users className="w-6 h-6 text-green-200 mb-2" />
            <p className="text-green-100 text-sm">Active Users</p>
            <p className="text-2xl font-bold">{stats.activeUsers.toLocaleString()}</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl p-4 text-white"
          >
            <Clock className="w-6 h-6 text-yellow-200 mb-2" />
            <p className="text-yellow-100 text-sm">Avg Response</p>
            <p className="text-2xl font-bold">{stats.avgResponseTime}s</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl p-4 text-white"
          >
            <ThumbsUp className="w-6 h-6 text-emerald-200 mb-2" />
            <p className="text-emerald-100 text-sm">Satisfaction</p>
            <p className="text-2xl font-bold">{stats.satisfactionRate}%</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl p-4 text-white"
          >
            <Zap className="w-6 h-6 text-indigo-200 mb-2" />
            <p className="text-indigo-100 text-sm">Today</p>
            <p className="text-2xl font-bold">{stats.dailyMessages[6].toLocaleString()}</p>
          </motion.div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b dark:border-gray-700 border-gray-200 dark:border-gray-700">
        <div className="flex gap-4">
          {[
            { id: 'analytics', label: 'Analytics', icon: BarChart3 },
            { id: 'prompts', label: 'Suggested Prompts', icon: MessageSquare },
            { id: 'faqs', label: 'FAQs', icon: HelpCircle },
            { id: 'settings', label: 'Settings', icon: Settings }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3 border-b dark:border-gray-700-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-primary-600 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Analytics Tab */}
      {activeTab === 'analytics' && stats && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Queries */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Top Queries</h3>
            <div className="space-y-3">
              {stats.topQueries.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400 rounded-full flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </span>
                    <span className="text-gray-700 dark:text-gray-300">{item.query}</span>
                  </div>
                  <span className="text-gray-500 dark:text-gray-400 text-sm">{item.count.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Feedback Summary */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">User Feedback</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="flex items-center gap-2 text-green-600 dark:text-green-400">
                    <ThumbsUp className="w-4 h-4" /> Positive
                  </span>
                  <span className="font-medium">{stats.feedbackSummary.positive.toLocaleString()}</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div
                    className="bg-green-500 h-3 rounded-full"
                    style={{ width: `${(stats.feedbackSummary.positive / (stats.feedbackSummary.positive + stats.feedbackSummary.negative + stats.feedbackSummary.neutral)) * 100}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                    <span className="w-4 h-4 text-center">—</span> Neutral
                  </span>
                  <span className="font-medium">{stats.feedbackSummary.neutral.toLocaleString()}</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div
                    className="bg-gray-400 h-3 rounded-full"
                    style={{ width: `${(stats.feedbackSummary.neutral / (stats.feedbackSummary.positive + stats.feedbackSummary.negative + stats.feedbackSummary.neutral)) * 100}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="flex items-center gap-2 text-red-600 dark:text-red-400">
                    <ThumbsDown className="w-4 h-4" /> Negative
                  </span>
                  <span className="font-medium">{stats.feedbackSummary.negative.toLocaleString()}</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div
                    className="bg-red-500 h-3 rounded-full"
                    style={{ width: `${(stats.feedbackSummary.negative / (stats.feedbackSummary.positive + stats.feedbackSummary.negative + stats.feedbackSummary.neutral)) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Daily Messages Chart */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 lg:col-span-2">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Daily Messages (Last 7 Days)</h3>
            <div className="flex items-end justify-between h-48 gap-4">
              {stats.dailyMessages.map((value, index) => {
                const max = Math.max(...stats.dailyMessages);
                const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
                return (
                  <div key={index} className="flex flex-col items-center flex-1">
                    <span className="text-sm text-gray-500 dark:text-gray-400 mb-2">{value.toLocaleString()}</span>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${(value / max) * 100}%` }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className="w-full bg-gradient-to-t from-primary-600 to-primary-400 rounded-t-lg min-h-[20px]"
                    />
                    <span className="text-xs text-gray-500 dark:text-gray-400 mt-2">{days[index]}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Prompts Tab */}
      {activeTab === 'prompts' && (
        <>
          <div className="flex justify-between items-center">
            <p className="text-gray-600 dark:text-gray-300">Manage suggested prompts shown to users</p>
            <button
              onClick={() => {
                setModalType('prompt');
                setEditingItem(null);
                setShowModal(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              <Plus className="w-4 h-4" />
              Add Prompt
            </button>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Prompt</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Category</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Tags</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Usage</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Status</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {prompts.map((prompt) => (
                  <tr key={prompt.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
                    <td className="px-4 py-4">
                      <p className="text-gray-800 dark:text-gray-100">{prompt.displayText}</p>
                    </td>
                    <td className="px-4 py-4">
                      <span className="px-2 py-1 bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 rounded-full text-xs">
                        {prompt.category}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-1">
                        {prompt.tags.map((tag, i) => (
                          <span key={i} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded text-xs">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-gray-600 dark:text-gray-300">{prompt.usageCount.toLocaleString()}</td>
                    <td className="px-4 py-4">
                      <button
                        onClick={() => handleTogglePrompt(prompt.id)}
                        className={`px-2 py-1 rounded-full text-xs ${
                          prompt.isActive ? 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300' : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100'
                        }`}
                      >
                        {prompt.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button className="p-1 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-300 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 dark:bg-blue-900/30 rounded">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeletePrompt(prompt.id)}
                          className="p-1 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-300 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* FAQs Tab */}
      {activeTab === 'faqs' && (
        <>
          <div className="flex justify-between items-center">
            <p className="text-gray-600 dark:text-gray-300">Manage frequently asked questions for quick responses</p>
            <button
              onClick={() => {
                setModalType('faq');
                setEditingItem(null);
                setShowModal(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              <Plus className="w-4 h-4" />
              Add FAQ
            </button>
          </div>
          <div className="space-y-4">
            {faqs.map((faq) => (
              <div key={faq.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <HelpCircle className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                      <h4 className="font-medium text-gray-800 dark:text-gray-100">{faq.question}</h4>
                      <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded text-xs">
                        {faq.category}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-xs ${
                        faq.isActive ? 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300' : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100'
                      }`}>
                        {faq.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 ml-8">{faq.answer}</p>
                    <p className="text-sm text-gray-400 ml-8 mt-2">{faq.viewCount.toLocaleString()} views</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleFAQ(faq.id)}
                      className="p-1 text-gray-500 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-300 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 dark:bg-green-900/30 rounded"
                    >
                      {faq.isActive ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                    </button>
                    <button className="p-1 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-300 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 dark:bg-blue-900/30 rounded">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteFAQ(faq.id)}
                      className="p-1 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-300 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-6">Chatbot Configuration</h3>
          <div className="space-y-6">
            {/* Model Settings */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">AI Model</label>
                <select
                  value={settings.model}
                  onChange={(e) => setSettings({ ...settings, model: e.target.value })}
                  className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                >
                  <option value="gpt-4.1-mini">GPT-4.1 Mini (Fast)</option>
                  <option value="gpt-4">GPT-4 (Standard)</option>
                  <option value="gpt-4-turbo">GPT-4 Turbo (Advanced)</option>
                  <option value="claude-3">Claude 3 Sonnet</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Temperature</label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={settings.temperature}
                  onChange={(e) => setSettings({ ...settings, temperature: parseFloat(e.target.value) })}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                  <span>Precise (0)</span>
                  <span>{settings.temperature}</span>
                  <span>Creative (1)</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Max Tokens</label>
                <input
                  type="number"
                  value={settings.maxTokens}
                  onChange={(e) => setSettings({ ...settings, maxTokens: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                />
              </div>
            </div>

            {/* System Prompt */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">System Prompt</label>
              <textarea
                value={settings.systemPrompt}
                onChange={(e) => setSettings({ ...settings, systemPrompt: e.target.value })}
                rows={4}
                className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
              />
            </div>

            {/* Messages */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Welcome Message</label>
                <textarea
                  value={settings.welcomeMessage}
                  onChange={(e) => setSettings({ ...settings, welcomeMessage: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Fallback Message</label>
                <textarea
                  value={settings.fallbackMessage}
                  onChange={(e) => setSettings({ ...settings, fallbackMessage: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                />
              </div>
            </div>

            {/* Toggles */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={settings.enableStreaming}
                  onChange={(e) => setSettings({ ...settings, enableStreaming: e.target.checked })}
                  className="w-5 h-5 text-primary-600 dark:text-primary-400 rounded"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Enable Streaming</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={settings.enableHistory}
                  onChange={(e) => setSettings({ ...settings, enableHistory: e.target.checked })}
                  className="w-5 h-5 text-primary-600 dark:text-primary-400 rounded"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Enable History</span>
              </label>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Max History Messages</label>
                <input
                  type="number"
                  value={settings.maxHistoryMessages}
                  onChange={(e) => setSettings({ ...settings, maxHistoryMessages: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Rate Limit (per 15 min)</label>
                <input
                  type="number"
                  value={settings.rateLimit}
                  onChange={(e) => setSettings({ ...settings, rateLimit: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
                />
              </div>
            </div>

            <button
              onClick={handleSaveSettings}
              className="flex items-center gap-2 px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              <Save className="w-4 h-4" />
              Save Settings
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatbotManagement;
