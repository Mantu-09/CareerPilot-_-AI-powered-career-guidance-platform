import { SITE_CONFIG } from '../../config/siteConfig';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Save,
  Shield,
  Bell,
  Globe,
  Database,
  Eye,
  EyeOff,
  RefreshCcw,
  AlertTriangle,
  CheckCircle,
  Info
} from 'lucide-react';
import { API_BASE_URL } from '../../config/apiBaseUrl';

interface PlatformSettings {
  general: {
    siteName: string;
    siteUrl: string;
    supportEmail: string;
    maintenanceMode: boolean;
    allowRegistration: boolean;
    defaultRole: string;
  };
  security: {
    sessionTimeout: number;
    maxLoginAttempts: number;
    requireEmailVerification: boolean;
    twoFactorAuth: boolean;
    passwordMinLength: number;
    passwordRequireSpecial: boolean;
  };
  notifications: {
    emailNotifications: boolean;
    pushNotifications: boolean;
    adminAlerts: boolean;
    weeklyReports: boolean;
  };
  integrations: {
    openaiApiKey: string;
    smtpHost: string;
    smtpPort: number;
    smtpUser: string;
    smtpPassword: string;
    analyticsId: string;
  };
}

const AdminSettings: React.FC = () => {
  const [settings, setSettings] = useState<PlatformSettings>({
    general: {
      siteName: 'CareerPilot',
      siteUrl: 'https://careerpilot.software',
      supportEmail: SITE_CONFIG.emails.primary,
      maintenanceMode: false,
      allowRegistration: true,
      defaultRole: 'student'
    },
    security: {
      sessionTimeout: 60,
      maxLoginAttempts: 5,
      requireEmailVerification: true,
      twoFactorAuth: false,
      passwordMinLength: 8,
      passwordRequireSpecial: true
    },
    notifications: {
      emailNotifications: true,
      pushNotifications: false,
      adminAlerts: true,
      weeklyReports: true
    },
    integrations: {
      openaiApiKey: 'sk-****************************',
      smtpHost: 'smtp.gmail.com',
      smtpPort: 587,
      smtpUser: 'noreply@careerpilot.software',
      smtpPassword: '********',
      analyticsId: 'G-XXXXXXXXXX'
    }
  });
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/settings`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (data.success && data.data) {
        setSettings(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch settings:', err);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/settings`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(settings)
      });

      const data = await response.json();
      if (data.success) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (err) {
      console.error('Failed to save settings:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = (category: keyof PlatformSettings, key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
  };

  const toggleSecret = (key: string) => {
    setShowSecrets(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const tabs = [
    { id: 'general', label: 'General', icon: Globe },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'integrations', label: 'Integrations', icon: Database }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Platform Settings</h1>
          <p className="text-gray-500 dark:text-gray-400">Configure platform-wide settings (Super Admin only)</p>
        </div>
        <div className="flex items-center gap-3">
          {saved && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 text-green-600 dark:text-green-400"
            >
              <CheckCircle size={18} />
              <span>Settings saved!</span>
            </motion.div>
          )}
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? <RefreshCcw size={18} className="animate-spin" /> : <Save size={18} />}
            Save Changes
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Tabs */}
        <div className="w-64 shrink-0">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 overflow-hidden">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full px-4 py-3 text-left flex items-center gap-3 transition-colors ${
                  activeTab === tab.id
                    ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 border-l dark:border-gray-700-4 border-primary-600'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700'
                }`}
              >
                <tab.icon size={20} />
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Warning Box */}
          <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/30 border dark:border-gray-700 border-yellow-200 dark:border-yellow-800 rounded-xl">
            <div className="flex items-start gap-3">
              <AlertTriangle size={20} className="text-yellow-600 dark:text-yellow-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">Caution</p>
                <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">
                  Changes to these settings may affect all users. Proceed carefully.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Settings Content */}
        <div className="flex-1">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6"
          >
            {/* General Settings */}
            {activeTab === 'general' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">General Settings</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="settings-siteName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Site Name</label>
                      <input
                        id="settings-siteName"
                        type="text"
                        value={settings.general.siteName}
                        onChange={(e) => updateSettings('general', 'siteName', e.target.value)}
                        className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="settings-siteUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Site URL</label>
                      <input
                        id="settings-siteUrl"
                        type="url"
                        value={settings.general.siteUrl}
                        onChange={(e) => updateSettings('general', 'siteUrl', e.target.value)}
                        className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div className="col-span-2">
                      <label htmlFor="settings-supportEmail" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Support Email</label>
                      <input
                        id="settings-supportEmail"
                        type="email"
                        value={settings.general.supportEmail}
                        onChange={(e) => updateSettings('general', 'supportEmail', e.target.value)}
                        className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="settings-defaultRole" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Default User Role</label>
                      <select
                        id="settings-defaultRole"
                        value={settings.general.defaultRole}
                        onChange={(e) => updateSettings('general', 'defaultRole', e.target.value)}
                        className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      >
                        <option value="student">Student</option>
                        <option value="teacher">Teacher</option>
                        <option value="parent">Parent</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="border-t dark:border-gray-700 border-gray-100 dark:border-gray-700 pt-6">
                  <h4 className="text-md font-semibold text-gray-900 dark:text-white mb-4">Platform Status</h4>
                  <div className="space-y-4">
                    <label className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg cursor-pointer">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Maintenance Mode</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Temporarily disable the platform for maintenance</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.general.maintenanceMode}
                        onChange={(e) => updateSettings('general', 'maintenanceMode', e.target.checked)}
                        className="w-5 h-5 text-primary-600 dark:text-primary-400 rounded"
                      />
                    </label>
                    <label className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg cursor-pointer">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Allow Registration</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Allow new users to register</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.general.allowRegistration}
                        onChange={(e) => updateSettings('general', 'allowRegistration', e.target.checked)}
                        className="w-5 h-5 text-primary-600 dark:text-primary-400 rounded"
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Security Settings */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Security Settings</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="settings-sessionTimeout" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Session Timeout (minutes)</label>
                      <input
                        id="settings-sessionTimeout"
                        type="number"
                        min="5"
                        max="1440"
                        value={settings.security.sessionTimeout}
                        onChange={(e) => updateSettings('security', 'sessionTimeout', parseInt(e.target.value))}
                        className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="settings-maxLoginAttempts" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Max Login Attempts</label>
                      <input
                        id="settings-maxLoginAttempts"
                        type="number"
                        min="3"
                        max="10"
                        value={settings.security.maxLoginAttempts}
                        onChange={(e) => updateSettings('security', 'maxLoginAttempts', parseInt(e.target.value))}
                        className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="settings-passwordMinLength" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Min Password Length</label>
                      <input
                        id="settings-passwordMinLength"
                        type="number"
                        min="6"
                        max="32"
                        value={settings.security.passwordMinLength}
                        onChange={(e) => updateSettings('security', 'passwordMinLength', parseInt(e.target.value))}
                        className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t dark:border-gray-700 border-gray-100 dark:border-gray-700 pt-6">
                  <h4 className="text-md font-semibold text-gray-900 dark:text-white mb-4">Authentication Options</h4>
                  <div className="space-y-4">
                    <label className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg cursor-pointer">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Email Verification</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Require email verification for new accounts</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.security.requireEmailVerification}
                        onChange={(e) => updateSettings('security', 'requireEmailVerification', e.target.checked)}
                        className="w-5 h-5 text-primary-600 dark:text-primary-400 rounded"
                      />
                    </label>
                    <label className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg cursor-pointer">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Two-Factor Authentication</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Enable 2FA for admin accounts</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.security.twoFactorAuth}
                        onChange={(e) => updateSettings('security', 'twoFactorAuth', e.target.checked)}
                        className="w-5 h-5 text-primary-600 dark:text-primary-400 rounded"
                      />
                    </label>
                    <label className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg cursor-pointer">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Require Special Characters</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Passwords must contain special characters</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.security.passwordRequireSpecial}
                        onChange={(e) => updateSettings('security', 'passwordRequireSpecial', e.target.checked)}
                        className="w-5 h-5 text-primary-600 dark:text-primary-400 rounded"
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications Settings */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Notification Settings</h3>
                  <div className="space-y-4">
                    <label className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg cursor-pointer">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Email Notifications</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Send email notifications to users</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.notifications.emailNotifications}
                        onChange={(e) => updateSettings('notifications', 'emailNotifications', e.target.checked)}
                        className="w-5 h-5 text-primary-600 dark:text-primary-400 rounded"
                      />
                    </label>
                    <label className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg cursor-pointer">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Push Notifications</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Enable browser push notifications</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.notifications.pushNotifications}
                        onChange={(e) => updateSettings('notifications', 'pushNotifications', e.target.checked)}
                        className="w-5 h-5 text-primary-600 dark:text-primary-400 rounded"
                      />
                    </label>
                    <label className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg cursor-pointer">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Admin Alerts</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Receive alerts for critical events</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.notifications.adminAlerts}
                        onChange={(e) => updateSettings('notifications', 'adminAlerts', e.target.checked)}
                        className="w-5 h-5 text-primary-600 dark:text-primary-400 rounded"
                      />
                    </label>
                    <label className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg cursor-pointer">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Weekly Reports</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Receive weekly platform reports</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.notifications.weeklyReports}
                        onChange={(e) => updateSettings('notifications', 'weeklyReports', e.target.checked)}
                        className="w-5 h-5 text-primary-600 dark:text-primary-400 rounded"
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Integrations Settings */}
            {activeTab === 'integrations' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">API Integrations</h3>
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="settings-openaiApiKey" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">OpenAI API Key</label>
                      <div className="relative">
                        <input
                          id="settings-openaiApiKey"
                          type={showSecrets['openai'] ? 'text' : 'password'}
                          value={settings.integrations.openaiApiKey}
                          onChange={(e) => updateSettings('integrations', 'openaiApiKey', e.target.value)}
                          className="w-full px-4 py-2 pr-12 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                        <button
                          type="button"
                          onClick={() => toggleSecret('openai')}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:text-gray-300"
                        >
                          {showSecrets['openai'] ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label htmlFor="settings-analyticsId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Google Analytics ID</label>
                      <input
                        id="settings-analyticsId"
                        type="text"
                        value={settings.integrations.analyticsId}
                        onChange={(e) => updateSettings('integrations', 'analyticsId', e.target.value)}
                        className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        placeholder="G-XXXXXXXXXX"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t dark:border-gray-700 border-gray-100 dark:border-gray-700 pt-6">
                  <h4 className="text-md font-semibold text-gray-900 dark:text-white mb-4">SMTP Configuration</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="settings-smtpHost" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">SMTP Host</label>
                      <input
                        id="settings-smtpHost"
                        type="text"
                        value={settings.integrations.smtpHost}
                        onChange={(e) => updateSettings('integrations', 'smtpHost', e.target.value)}
                        className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="settings-smtpPort" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">SMTP Port</label>
                      <input
                        id="settings-smtpPort"
                        type="number"
                        value={settings.integrations.smtpPort}
                        onChange={(e) => updateSettings('integrations', 'smtpPort', parseInt(e.target.value))}
                        className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="settings-smtpUser" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">SMTP User</label>
                      <input
                        id="settings-smtpUser"
                        type="email"
                        value={settings.integrations.smtpUser}
                        onChange={(e) => updateSettings('integrations', 'smtpUser', e.target.value)}
                        className="w-full px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="settings-smtpPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">SMTP Password</label>
                      <div className="relative">
                        <input
                          id="settings-smtpPassword"
                          type={showSecrets['smtp'] ? 'text' : 'password'}
                          value={settings.integrations.smtpPassword}
                          onChange={(e) => updateSettings('integrations', 'smtpPassword', e.target.value)}
                          className="w-full px-4 py-2 pr-12 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                        <button
                          type="button"
                          onClick={() => toggleSecret('smtp')}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:text-gray-300"
                        >
                          {showSecrets['smtp'] ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-blue-50 dark:bg-blue-900/30 border dark:border-gray-700 border-blue-200 dark:border-blue-800 rounded-lg flex items-start gap-3">
                  <Info size={20} className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-800 dark:text-blue-200">API Keys Security</p>
                    <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                      API keys are encrypted before storage. Never share these credentials with anyone.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
