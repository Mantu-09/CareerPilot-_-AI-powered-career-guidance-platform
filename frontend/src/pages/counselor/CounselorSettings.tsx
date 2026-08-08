import React, { useState } from 'react';
import {  Bell,  Shield,
  CreditCard,
  Globe,
  Palette,
  Calendar,
  Mail,
  Smartphone,
  Eye,  Save,  CheckCircle,
  Clock,  Moon,
  Sun,
  Trash2
} from 'lucide-react';

const CounselorSettings: React.FC = () => {
  const [activeSection, setActiveSection] = useState<'notifications' | 'privacy' | 'security' | 'payments' | 'preferences' | 'calendar'>('notifications');

  const [notifications, setNotifications] = useState({
    emailBookings: true,
    emailMessages: true,
    emailReviews: true,
    emailMarketing: false,
    pushBookings: true,
    pushMessages: true,
    pushReminders: true,
    smsBookings: true,
    smsReminders: true
  });

  const [privacy, setPrivacy] = useState({
    profileVisibility: 'public',
    showEmail: false,
    showPhone: false,
    allowMessages: true,
    showAvailability: true,
    showReviews: true,
    showEarnings: false
  });

  const [security, setSecurity] = useState({
    twoFactorEnabled: true,
    loginAlerts: true,
    sessionTimeout: '30'
  });

  const [preferences, setPreferences] = useState({
    language: 'en',
    timezone: 'Asia/Kolkata',
    currency: 'INR',
    theme: 'light',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '12h'
  });

  const [calendarSettings, setCalendarSettings] = useState({
    bufferTime: '15',
    minNotice: '24',
    maxAdvance: '30',
    autoConfirm: false,
    showBlockedSlots: true,
    syncGoogle: true,
    syncOutlook: false
  });

  const sections = [
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy', icon: Eye },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'preferences', label: 'Preferences', icon: Palette },
    { id: 'calendar', label: 'Calendar', icon: Calendar }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Settings</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your account preferences</p>
        </div>
        <button className="inline-flex items-center px-5 py-2.5 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:from-teal-600 hover:to-cyan-600 transition-colors shadow-sm">
          <Save className="w-5 h-5 mr-2" />
          Save Changes
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <div className="lg:w-64 flex-shrink-0">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-2">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id as any)}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${
                  activeSection === section.id
                    ? 'bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700'
                }`}
              >
                <section.icon className="w-5 h-5 mr-3" />
                {section.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
          {/* Notifications */}
          {activeSection === 'notifications' && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Notification Settings</h2>

              <div>
                <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-4 flex items-center">
                  <Mail className="w-5 h-5 mr-2 text-teal-500" />
                  Email Notifications
                </h3>
                <div className="space-y-3">
                  {[
                    { key: 'emailBookings', label: 'New bookings and cancellations' },
                    { key: 'emailMessages', label: 'New messages from clients' },
                    { key: 'emailReviews', label: 'New reviews and ratings' },
                    { key: 'emailMarketing', label: 'Marketing and promotional emails' }
                  ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between py-2">
                      <span className="text-gray-600 dark:text-gray-300">{item.label}</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notifications[item.key as keyof typeof notifications]}
                          onChange={(e) => setNotifications({...notifications, [item.key]: e.target.checked})}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-gray-800 after:border-gray-300 dark:border-gray-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-500"></div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-4 flex items-center">
                  <Bell className="w-5 h-5 mr-2 text-cyan-500" />
                  Push Notifications
                </h3>
                <div className="space-y-3">
                  {[
                    { key: 'pushBookings', label: 'Booking updates' },
                    { key: 'pushMessages', label: 'New messages' },
                    { key: 'pushReminders', label: 'Session reminders' }
                  ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between py-2">
                      <span className="text-gray-600 dark:text-gray-300">{item.label}</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notifications[item.key as keyof typeof notifications]}
                          onChange={(e) => setNotifications({...notifications, [item.key]: e.target.checked})}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-gray-800 after:border-gray-300 dark:border-gray-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-500"></div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-4 flex items-center">
                  <Smartphone className="w-5 h-5 mr-2 text-blue-500" />
                  SMS Notifications
                </h3>
                <div className="space-y-3">
                  {[
                    { key: 'smsBookings', label: 'Booking confirmations' },
                    { key: 'smsReminders', label: 'Session reminders' }
                  ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between py-2">
                      <span className="text-gray-600 dark:text-gray-300">{item.label}</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notifications[item.key as keyof typeof notifications]}
                          onChange={(e) => setNotifications({...notifications, [item.key]: e.target.checked})}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-gray-800 after:border-gray-300 dark:border-gray-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-500"></div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Privacy */}
          {activeSection === 'privacy' && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Privacy Settings</h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Profile Visibility</label>
                <select
                  value={privacy.profileVisibility}
                  onChange={(e) => setPrivacy({...privacy, profileVisibility: e.target.value})}
                  className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="public">Public - Anyone can view</option>
                  <option value="registered">Registered Users Only</option>
                  <option value="clients">My Clients Only</option>
                  <option value="hidden">Hidden - Profile not searchable</option>
                </select>
              </div>

              <div className="space-y-3">
                <h3 className="font-medium text-gray-700 dark:text-gray-300">Contact Information</h3>
                {[
                  { key: 'showEmail', label: 'Show email on public profile' },
                  { key: 'showPhone', label: 'Show phone on public profile' },
                  { key: 'allowMessages', label: 'Allow messages from non-clients' }
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between py-2">
                    <span className="text-gray-600 dark:text-gray-300">{item.label}</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={privacy[item.key as keyof typeof privacy] as boolean}
                        onChange={(e) => setPrivacy({...privacy, [item.key]: e.target.checked})}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-gray-800 after:border-gray-300 dark:border-gray-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-500"></div>
                    </label>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <h3 className="font-medium text-gray-700 dark:text-gray-300">Profile Information</h3>
                {[
                  { key: 'showAvailability', label: 'Show availability calendar' },
                  { key: 'showReviews', label: 'Display client reviews' },
                  { key: 'showEarnings', label: 'Show earnings badge' }
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between py-2">
                    <span className="text-gray-600 dark:text-gray-300">{item.label}</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={privacy[item.key as keyof typeof privacy] as boolean}
                        onChange={(e) => setPrivacy({...privacy, [item.key]: e.target.checked})}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-gray-800 after:border-gray-300 dark:border-gray-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-500"></div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Security */}
          {activeSection === 'security' && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Security Settings</h2>

              <div className="p-4 bg-teal-50 dark:bg-teal-900/30 rounded-lg border dark:border-gray-700 border-teal-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Shield className="w-6 h-6 text-teal-600 dark:text-teal-400" />
                    <div>
                      <p className="font-medium text-gray-800 dark:text-gray-100">Two-Factor Authentication</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Extra security for your account</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={security.twoFactorEnabled}
                      onChange={(e) => setSecurity({...security, twoFactorEnabled: e.target.checked})}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-gray-800 after:border-gray-300 dark:border-gray-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-500"></div>
                  </label>
                </div>
              </div>

              <div>
                <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-4">Change Password</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">Current Password</label>
                    <input
                      type="password"
                      className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                      placeholder="Enter current password"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 dark:text-gray-300 mb-2">New Password</label>
                    <input
                      type="password"
                      className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                      placeholder="Enter new password"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 dark:text-gray-300 mb-2">Confirm New Password</label>
                    <input
                      type="password"
                      className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                      placeholder="Confirm new password"
                    />
                  </div>
                  <button className="px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors">
                    Update Password
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-medium text-gray-700 dark:text-gray-300">Session Settings</h3>
                <div className="flex items-center justify-between py-2">
                  <span className="text-gray-600 dark:text-gray-400">Email me about new logins</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={security.loginAlerts}
                      onChange={(e) => setSecurity({...security, loginAlerts: e.target.checked})}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-gray-800 after:border-gray-300 dark:border-gray-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-500"></div>
                  </label>
                </div>
                <div>
                  <label className="block text-sm text-gray-600 dark:text-gray-300 mb-2">Session Timeout (minutes)</label>
                  <select
                    value={security.sessionTimeout}
                    onChange={(e) => setSecurity({...security, sessionTimeout: e.target.value})}
                    className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="15">15 minutes</option>
                    <option value="30">30 minutes</option>
                    <option value="60">1 hour</option>
                    <option value="120">2 hours</option>
                  </select>
                </div>
              </div>

              <div className="pt-6 border-t dark:border-gray-700 border-gray-200 dark:border-gray-700">
                <h3 className="font-medium text-red-600 dark:text-red-400 mb-2">Danger Zone</h3>
                <button className="inline-flex items-center px-4 py-2 border dark:border-gray-700 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 transition-colors">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Account
                </button>
              </div>
            </div>
          )}

          {/* Payments */}
          {activeSection === 'payments' && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Payment Settings</h2>

              <div className="p-4 bg-green-50 dark:bg-green-900/30 rounded-lg border dark:border-gray-700 border-green-100">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-6 h-6 text-green-500" />
                  <div>
                    <p className="font-medium text-gray-800 dark:text-gray-100">Payout Account Verified</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Bank account ending in ****4523</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-4">Default Session Rates</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">30-min session (₹)</label>
                    <input
                      type="number"
                      defaultValue="1000"
                      className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 dark:text-gray-300 mb-2">60-min session (₹)</label>
                    <input
                      type="number"
                      defaultValue="1800"
                      className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-4">Payout Schedule</h3>
                <select className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500">
                  <option value="weekly">Weekly (Every Monday)</option>
                  <option value="biweekly">Bi-weekly</option>
                  <option value="monthly">Monthly (1st of month)</option>
                </select>
              </div>

              <div>
                <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-4">Minimum Payout Amount</h3>
                <select className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500">
                  <option value="500">₹500</option>
                  <option value="1000">₹1,000</option>
                  <option value="2000">₹2,000</option>
                  <option value="5000">₹5,000</option>
                </select>
              </div>
            </div>
          )}

          {/* Preferences */}
          {activeSection === 'preferences' && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">App Preferences</h2>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    <Globe className="w-4 h-4 inline mr-1" /> Language
                  </label>
                  <select
                    value={preferences.language}
                    onChange={(e) => setPreferences({...preferences, language: e.target.value})}
                    className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="en">English</option>
                    <option value="hi">Hindi</option>
                    <option value="mr">Marathi</option>
                    <option value="ta">Tamil</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    <Clock className="w-4 h-4 inline mr-1" /> Timezone
                  </label>
                  <select
                    value={preferences.timezone}
                    onChange={(e) => setPreferences({...preferences, timezone: e.target.value})}
                    className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="Asia/Kolkata">India Standard Time (IST)</option>
                    <option value="Asia/Dubai">Gulf Standard Time (GST)</option>
                    <option value="Europe/London">GMT/BST</option>
                    <option value="America/New_York">Eastern Time (ET)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Currency</label>
                  <select
                    value={preferences.currency}
                    onChange={(e) => setPreferences({...preferences, currency: e.target.value})}
                    className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="INR">Indian Rupee (₹)</option>
                    <option value="USD">US Dollar ($)</option>
                    <option value="EUR">Euro (€)</option>
                    <option value="GBP">British Pound (£)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Date Format</label>
                  <select
                    value={preferences.dateFormat}
                    onChange={(e) => setPreferences({...preferences, dateFormat: e.target.value})}
                    className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">Theme</label>
                <div className="flex space-x-4">
                  {[
                    { value: 'light', label: 'Light', icon: Sun },
                    { value: 'dark', label: 'Dark', icon: Moon }
                  ].map((theme) => (
                    <button
                      key={theme.value}
                      onClick={() => setPreferences({...preferences, theme: theme.value})}
                      className={`flex items-center px-4 py-3 rounded-lg border-2 transition-colors ${
                        preferences.theme === theme.value
                          ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/30'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:border-gray-600'
                      }`}
                    >
                      <theme.icon className={`w-5 h-5 mr-2 ${preferences.theme === theme.value ? 'text-teal-600 dark:text-teal-400' : 'text-gray-500 dark:text-gray-400'}`} />
                      {theme.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Calendar */}
          {activeSection === 'calendar' && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Calendar Settings</h2>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Buffer Time Between Sessions</label>
                  <select
                    value={calendarSettings.bufferTime}
                    onChange={(e) => setCalendarSettings({...calendarSettings, bufferTime: e.target.value})}
                    className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="0">No buffer</option>
                    <option value="15">15 minutes</option>
                    <option value="30">30 minutes</option>
                    <option value="60">1 hour</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Minimum Booking Notice</label>
                  <select
                    value={calendarSettings.minNotice}
                    onChange={(e) => setCalendarSettings({...calendarSettings, minNotice: e.target.value})}
                    className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="2">2 hours</option>
                    <option value="6">6 hours</option>
                    <option value="24">24 hours</option>
                    <option value="48">48 hours</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Maximum Advance Booking</label>
                  <select
                    value={calendarSettings.maxAdvance}
                    onChange={(e) => setCalendarSettings({...calendarSettings, maxAdvance: e.target.value})}
                    className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="7">1 week</option>
                    <option value="14">2 weeks</option>
                    <option value="30">1 month</option>
                    <option value="60">2 months</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-medium text-gray-700 dark:text-gray-300">Booking Options</h3>
                {[
                  { key: 'autoConfirm', label: 'Auto-confirm bookings' },
                  { key: 'showBlockedSlots', label: 'Show blocked time slots to clients' }
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between py-2">
                    <span className="text-gray-600 dark:text-gray-300">{item.label}</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={calendarSettings[item.key as keyof typeof calendarSettings] as boolean}
                        onChange={(e) => setCalendarSettings({...calendarSettings, [item.key]: e.target.checked})}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-gray-800 after:border-gray-300 dark:border-gray-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-500"></div>
                    </label>
                  </div>
                ))}
              </div>

              <div>
                <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-4">Calendar Sync</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 border dark:border-gray-700 border-gray-100 dark:border-gray-700 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-red-100 dark:bg-red-900/40 rounded-lg flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-red-500" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-800 dark:text-gray-100">Google Calendar</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Sync your availability</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={calendarSettings.syncGoogle}
                        onChange={(e) => setCalendarSettings({...calendarSettings, syncGoogle: e.target.checked})}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-gray-800 after:border-gray-300 dark:border-gray-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-500"></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between p-4 border dark:border-gray-700 border-gray-100 dark:border-gray-700 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/40 rounded-lg flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-blue-500" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-800 dark:text-gray-100">Outlook Calendar</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Sync your availability</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={calendarSettings.syncOutlook}
                        onChange={(e) => setCalendarSettings({...calendarSettings, syncOutlook: e.target.checked})}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-gray-800 after:border-gray-300 dark:border-gray-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-500"></div>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CounselorSettings;
