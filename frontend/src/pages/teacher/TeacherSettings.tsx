import React, { useState } from 'react';
import {
  Settings,
  Bell,
  Lock,
  Shield,
  CreditCard,
  Globe,
  Moon,
  Sun,
  Smartphone,
  Mail,
  Eye,
  EyeOff,  X,
  AlertTriangle,
  Trash2,
  Download
} from 'lucide-react';

const TeacherSettings: React.FC = () => {
  const [activeSection, setActiveSection] = useState('notifications');
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const [notifications, setNotifications] = useState({
    emailBookings: true,
    emailReminders: true,
    emailPromotions: false,
    pushBookings: true,
    pushMessages: true,
    pushReminders: true,
    smsBookings: false,
    smsReminders: false,
  });

  const [privacy, setPrivacy] = useState({
    showProfile: true,
    showRating: true,
    showStudentCount: true,
    allowMessages: true,
    showOnlineStatus: false,
  });

  const menuItems = [
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy & Visibility', icon: Shield },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'payments', label: 'Payment Settings', icon: CreditCard },
    { id: 'preferences', label: 'Preferences', icon: Settings },
    { id: 'data', label: 'Data & Account', icon: Download },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Settings</h1>
        <p className="text-gray-500 dark:text-gray-400">Manage your account preferences and settings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                  activeSection === item.id
                    ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 border-l dark:border-gray-700-4 border-indigo-600'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700'
                }`}
              >
                <item.icon size={20} />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
            {/* Notifications Section */}
            {activeSection === 'notifications' && (
              <div className="p-6">
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-6">Notification Preferences</h2>
                
                {/* Email Notifications */}
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Mail className="w-5 h-5 text-gray-400" />
                    <h3 className="font-medium text-gray-800 dark:text-gray-100">Email Notifications</h3>
                  </div>
                  <div className="space-y-3 ml-7">
                    {[
                      { key: 'emailBookings', label: 'New booking requests' },
                      { key: 'emailReminders', label: 'Session reminders' },
                      { key: 'emailPromotions', label: 'Promotions and offers' },
                    ].map((item) => (
                      <label key={item.key} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700">
                        <span className="text-gray-700 dark:text-gray-300">{item.label}</span>
                        <div className="relative">
                          <input
                            type="checkbox"
                            checked={notifications[item.key as keyof typeof notifications]}
                            onChange={(e) => setNotifications({ ...notifications, [item.key]: e.target.checked })}
                            className="sr-only"
                          />
                          <div className={`w-10 h-6 rounded-full transition-colors ${
                            notifications[item.key as keyof typeof notifications] ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-700'
                          }`}>
                            <div className={`w-4 h-4 bg-white dark:bg-gray-800 rounded-full shadow transform transition-transform ${
                              notifications[item.key as keyof typeof notifications] ? 'translate-x-5' : 'translate-x-1'
                            } mt-1`}></div>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Push Notifications */}
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Smartphone className="w-5 h-5 text-gray-400" />
                    <h3 className="font-medium text-gray-800 dark:text-gray-100">Push Notifications</h3>
                  </div>
                  <div className="space-y-3 ml-7">
                    {[
                      { key: 'pushBookings', label: 'New booking requests' },
                      { key: 'pushMessages', label: 'New messages' },
                      { key: 'pushReminders', label: 'Session reminders' },
                    ].map((item) => (
                      <label key={item.key} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700">
                        <span className="text-gray-700 dark:text-gray-300">{item.label}</span>
                        <div className="relative">
                          <input
                            type="checkbox"
                            checked={notifications[item.key as keyof typeof notifications]}
                            onChange={(e) => setNotifications({ ...notifications, [item.key]: e.target.checked })}
                            className="sr-only"
                          />
                          <div className={`w-10 h-6 rounded-full transition-colors ${
                            notifications[item.key as keyof typeof notifications] ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-700'
                          }`}>
                            <div className={`w-4 h-4 bg-white dark:bg-gray-800 rounded-full shadow transform transition-transform ${
                              notifications[item.key as keyof typeof notifications] ? 'translate-x-5' : 'translate-x-1'
                            } mt-1`}></div>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* SMS Notifications */}
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Bell className="w-5 h-5 text-gray-400" />
                    <h3 className="font-medium text-gray-800 dark:text-gray-100">SMS Notifications</h3>
                  </div>
                  <div className="space-y-3 ml-7">
                    {[
                      { key: 'smsBookings', label: 'Booking confirmations' },
                      { key: 'smsReminders', label: 'Session reminders' },
                    ].map((item) => (
                      <label key={item.key} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-9 dark:hover:bg-gray-70000 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700">
                        <span className="text-gray-700 dark:text-gray-300">{item.label}</span>
                        <div className="relative">
                          <input
                            type="checkbox"
                            checked={notifications[item.key as keyof typeof notifications]}
                            onChange={(e) => setNotifications({ ...notifications, [item.key]: e.target.checked })}
                            className="sr-only"
                          />
                          <div className={`w-10 h-6 rounded-full transition-colors ${
                            notifications[item.key as keyof typeof notifications] ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-700'
                          }`}>
                            <div className={`w-4 h-4 bg-white dark:bg-gray-800 rounded-full shadow transform transition-transform ${
                              notifications[item.key as keyof typeof notifications] ? 'translate-x-5' : 'translate-x-1'
                            } mt-1`}></div>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Privacy Section */}
            {activeSection === 'privacy' && (
              <div className="p-6">
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-6">Privacy & Visibility</h2>
                
                <div className="space-y-4">
                  <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                    <h3 className="font-medium text-gray-800 dark:text-gray-100 mb-3">Profile Visibility</h3>
                    <div className="space-y-3">
                      {[
                        { key: 'showProfile', label: 'Show profile in search results' },
                        { key: 'showRating', label: 'Display rating on profile' },
                        { key: 'showStudentCount', label: 'Show student count' },
                        { key: 'allowMessages', label: 'Allow students to message' },
                        { key: 'showOnlineStatus', label: 'Show online status' },
                      ].map((item) => (
                        <label key={item.key} className="flex items-center justify-between py-2 cursor-pointer">
                          <span className="text-gray-700 dark:text-gray-300">{item.label}</span>
                          <div className="relative">
                            <input
                              type="checkbox"
                              checked={privacy[item.key as keyof typeof privacy]}
                              onChange={(e) => setPrivacy({ ...privacy, [item.key]: e.target.checked })}
                              className="sr-only"
                            />
                            <div className={`w-10 h-6 rounded-full transition-colors ${
                              privacy[item.key as keyof typeof privacy] ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-700'
                            }`}>
                              <div className={`w-4 h-4 bg-white dark:bg-gray-800 rounded-full shadow transform transition-transform ${
                                privacy[item.key as keyof typeof privacy] ? 'translate-x-5' : 'translate-x-1'
                              } mt-1`}></div>
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 bg-yellow-50 dark:bg-yellow-900/30 border dark:border-gray-700 border-yellow-200 dark:border-yellow-800 rounded-xl">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-yellow-800 dark:text-yellow-200">Profile Visibility</h4>
                        <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                          If you hide your profile from search results, new students won't be able to find you. 
                          Existing students can still book sessions.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Security Section */}
            {activeSection === 'security' && (
              <div className="p-6">
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-6">Security Settings</h2>
                
                <div className="space-y-4">
                  <div className="p-4 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-100 dark:bg-indigo-900/40 rounded-lg">
                          <Lock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-800 dark:text-gray-100">Password</h4>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Last changed 30 days ago</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => setShowPasswordModal(true)}
                        className="px-4 py-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 rounded-lg transition-colors"
                      >
                        Change
                      </button>
                    </div>
                  </div>

                  <div className="p-4 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-100 dark:bg-green-900/40 rounded-lg">
                          <Shield className="w-5 h-5 text-green-600 dark:text-green-400" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-800 dark:text-gray-100">Two-Factor Authentication</h4>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Add an extra layer of security</p>
                        </div>
                      </div>
                      <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                        Enable
                      </button>
                    </div>
                  </div>

                  <div className="p-4 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-100 dark:bg-purple-900/40 rounded-lg">
                          <Smartphone className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-800 dark:text-gray-100">Active Sessions</h4>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Manage your active sessions</p>
                        </div>
                      </div>
                      <button className="px-4 py-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 rounded-lg transition-colors">
                        View All
                      </button>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                    <h4 className="font-medium text-gray-800 dark:text-gray-100 mb-3">Login History</h4>
                    <div className="space-y-3">
                      {[
                        { device: 'Chrome on Windows', location: 'New Delhi, India', time: 'Just now', current: true },
                        { device: 'Safari on iPhone', location: 'New Delhi, India', time: '2 hours ago', current: false },
                        { device: 'Chrome on MacOS', location: 'Mumbai, India', time: 'Yesterday', current: false },
                      ].map((session, index) => (
                        <div key={index} className="flex items-center justify-between py-2">
                          <div>
                            <p className="font-medium text-gray-800 dark:text-gray-100">
                              {session.device}
                              {session.current && (
                                <span className="ml-2 px-2 py-0.5 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 text-xs rounded-full">
                                  Current
                                </span>
                              )}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{session.location} • {session.time}</p>
                          </div>
                          {!session.current && (
                            <button className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 dark:text-red-200 text-sm">
                              Revoke
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Payments Section */}
            {activeSection === 'payments' && (
              <div className="p-6">
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-6">Payment Settings</h2>
                
                <div className="space-y-4">
                  <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                    <h4 className="font-medium text-gray-800 dark:text-gray-100 mb-3">Payout Schedule</h4>
                    <div className="space-y-3">
                      {['Weekly', 'Bi-weekly', 'Monthly'].map((schedule) => (
                        <label key={schedule} className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="radio"
                            name="payoutSchedule"
                            defaultChecked={schedule === 'Weekly'}
                            className="text-indigo-600 dark:text-indigo-400 focus:ring-indigo-500"
                          />
                          <span className="text-gray-700 dark:text-gray-300">{schedule}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                    <h4 className="font-medium text-gray-800 dark:text-gray-100 mb-3">Minimum Payout Amount</h4>
                    <select className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                      <option>₹500</option>
                      <option>₹1000</option>
                      <option>₹2000</option>
                      <option>₹5000</option>
                    </select>
                  </div>

                  <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                    <h4 className="font-medium text-gray-800 dark:text-gray-100 mb-3">Invoice Settings</h4>
                    <label className="flex items-center justify-between py-2 cursor-pointer">
                      <span className="text-gray-700 dark:text-gray-300">Auto-generate invoices for sessions</span>
                      <div className="relative">
                        <input type="checkbox" defaultChecked className="sr-only" />
                        <div className="w-10 h-6 bg-indigo-600 rounded-full">
                          <div className="w-4 h-4 bg-white dark:bg-gray-800 rounded-full shadow transform translate-x-5 mt-1"></div>
                        </div>
                      </div>
                    </label>
                    <label className="flex items-center justify-between py-2 cursor-pointer">
                      <span className="text-gray-700 dark:text-gray-300">Send invoice copy to email</span>
                      <div className="relative">
                        <input type="checkbox" defaultChecked className="sr-only" />
                        <div className="w-10 h-6 bg-indigo-600 rounded-full">
                          <div className="w-4 h-4 bg-white dark:bg-gray-800 rounded-full shadow transform translate-x-5 mt-1"></div>
                        </div>
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Preferences Section */}
            {activeSection === 'preferences' && (
              <div className="p-6">
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-6">Preferences</h2>
                
                <div className="space-y-4">
                  <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {isDarkMode ? <Moon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" /> : <Sun className="w-5 h-5 text-yellow-500" />}
                        <div>
                          <h4 className="font-medium text-gray-800 dark:text-gray-100">Dark Mode</h4>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Toggle dark theme</p>
                        </div>
                      </div>
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={isDarkMode}
                          onChange={(e) => setIsDarkMode(e.target.checked)}
                          className="sr-only"
                        />
                        <div 
                          onClick={() => setIsDarkMode(!isDarkMode)}
                          className={`w-10 h-6 rounded-full transition-colors cursor-pointer ${
                            isDarkMode ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-700'
                          }`}
                        >
                          <div className={`w-4 h-4 bg-white dark:bg-gray-800 rounded-full shadow transform transition-transform ${
                            isDarkMode ? 'translate-x-5' : 'translate-x-1'
                          } mt-1`}></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                    <div className="flex items-center gap-3 mb-3">
                      <Globe className="w-5 h-5 text-gray-400" />
                      <h4 className="font-medium text-gray-800 dark:text-gray-100">Language</h4>
                    </div>
                    <select className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                      <option>English</option>
                      <option>Hindi</option>
                      <option>Tamil</option>
                      <option>Telugu</option>
                    </select>
                  </div>

                  <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                    <h4 className="font-medium text-gray-800 dark:text-gray-100 mb-3">Timezone</h4>
                    <select className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                      <option>Asia/Kolkata (IST)</option>
                      <option>Asia/Dubai (GST)</option>
                      <option>America/New_York (EST)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Data & Account Section */}
            {activeSection === 'data' && (
              <div className="p-6">
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-6">Data & Account</h2>
                
                <div className="space-y-4">
                  <div className="p-4 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-100 dark:bg-indigo-900/40 rounded-lg">
                          <Download className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-800 dark:text-gray-100">Download Your Data</h4>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Get a copy of all your data</p>
                        </div>
                      </div>
                      <button className="px-4 py-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 rounded-lg transition-colors">
                        Download
                      </button>
                    </div>
                  </div>

                  <div className="p-4 border dark:border-gray-700 border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/30 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-100 dark:bg-red-900/40 rounded-lg">
                          <Trash2 className="w-5 h-5 text-red-600 dark:text-red-400" />
                        </div>
                        <div>
                          <h4 className="font-medium text-red-800 dark:text-red-200">Delete Account</h4>
                          <p className="text-sm text-red-600 dark:text-red-400">Permanently delete your account and data</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => setShowDeleteModal(true)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Save Button */}
            <div className="p-6 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700 flex justify-end">
              <button className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
                Save Changes
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md">
            <div className="p-6 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">Change Password</h2>
              <button onClick={() => setShowPasswordModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Current Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button 
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 dark:text-gray-400"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">New Password</label>
                <input
                  type="password"
                  className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Confirm New Password</label>
                <input
                  type="password"
                  className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
            <div className="p-6 border-t dark:border-gray-700 border-gray-100 flex gap-3">
              <button 
                onClick={() => setShowPasswordModal(false)}
                className="flex-1 px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button 
                onClick={() => setShowPasswordModal(false)}
                className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Update Password
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md">
            <div className="p-6 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-red-600 dark:text-red-400">Delete Account</h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="p-4 bg-red-50 dark:bg-red-900/30 rounded-xl">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-red-800 dark:text-red-200">Warning</h4>
                    <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                      This action is irreversible. All your data, including profile, students, bookings, 
                      and earnings history will be permanently deleted.
                    </p>
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Type "DELETE" to confirm
                </label>
                <input
                  type="text"
                  placeholder="DELETE"
                  className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
            </div>
            <div className="p-6 border-t dark:border-gray-700 border-gray-100 flex gap-3">
              <button 
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherSettings;
