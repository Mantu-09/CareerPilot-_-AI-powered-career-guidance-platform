import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

// ============================================
// RentMate - Settings & Privacy Page
// Privacy controls and app settings
// ============================================

// Icons
const ArrowLeftIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
  </svg>
);

const ShieldIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
  </svg>
);

const EyeIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);

const BellIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
  </svg>
);

const FilterIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
  </svg>
);

const TrashIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

const HelpIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

// Toggle Switch Component
const ToggleSwitch: React.FC<{
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  id?: string;
}> = ({ enabled, onChange, id }) => (
  <label className="relative inline-flex items-center cursor-pointer">
    <input
      type="checkbox"
      id={id}
      checked={enabled}
      onChange={(e) => onChange(e.target.checked)}
      className="sr-only peer"
      aria-label={enabled ? 'Enabled' : 'Disabled'}
    />
    <div className={`relative w-11 h-6 rounded-full transition-colors ${enabled ? 'bg-purple-600' : 'bg-gray-300'}`}>
      <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${enabled ? 'translate-x-5' : ''}`} />
    </div>
  </label>
);

// Setting Item Component
const SettingItem: React.FC<{
  icon: React.ReactNode;
  title: string;
  description?: string;
  onClick?: () => void;
  rightElement?: React.ReactNode;
  danger?: boolean;
}> = ({ icon, title, description, onClick, rightElement, danger }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors ${danger ? 'text-red-600' : ''}`}
  >
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
      danger ? 'bg-red-100 text-red-600' : 'bg-purple-100 text-purple-600'
    }`}>
      {icon}
    </div>
    <div className="flex-1 text-left">
      <p className={`font-medium ${danger ? 'text-red-600' : 'text-gray-800'}`}>{title}</p>
      {description && <p className="text-sm text-gray-500">{description}</p>}
    </div>
    {rightElement || <ChevronRightIcon />}
  </button>
);

const RentMateSettingsPage: React.FC = () => {
  const navigate = useNavigate();
  
  // Privacy Settings State
  const [privacySettings, setPrivacySettings] = useState({
    showPhotoTo: 'everyone' as 'everyone' | 'matches_only' | 'no_one',
    showContactTo: 'matches_only' as 'matches_only' | 'connected_only' | 'no_one',
    anonymousUntilMatch: false,
    showInstitution: true,
    showExactLocation: false,
  });

  // Notification Settings State
  const [notifications, setNotifications] = useState({
    newMatches: true,
    messages: true,
    likes: true,
    superLikes: true,
    weeklyDigest: false,
    promotions: false,
  });

  // Discovery Settings State
  const [discovery, setDiscovery] = useState({
    minMatchScore: 50,
    maxDistance: 50,
    showActiveOnly: true,
    isProfileActive: true,
  });

  // Modal States
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [showDiscoveryModal, setShowDiscoveryModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-lg mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="text-gray-600 hover:text-gray-800"
              aria-label="Go back"
            >
              <ArrowLeftIcon />
            </button>
            <h1 className="text-lg font-semibold text-gray-800">Settings</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-lg mx-auto pb-8">
        {/* Profile Visibility */}
        <div className="bg-white mt-4 rounded-xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b">
            <h2 className="font-semibold text-gray-800">Profile Status</h2>
          </div>
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-800">Profile Active</p>
                <p className="text-sm text-gray-500">
                  {discovery.isProfileActive ? 'Others can see your profile' : 'Your profile is hidden'}
                </p>
              </div>
              <ToggleSwitch
                enabled={discovery.isProfileActive}
                onChange={(enabled) => setDiscovery(prev => ({ ...prev, isProfileActive: enabled }))}
              />
            </div>
          </div>
        </div>

        {/* Settings List */}
        <div className="bg-white mt-4 rounded-xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b">
            <h2 className="font-semibold text-gray-800">Settings</h2>
          </div>
          
          <SettingItem
            icon={<ShieldIcon />}
            title="Privacy Settings"
            description="Control who can see your info"
            onClick={() => setShowPrivacyModal(true)}
          />
          
          <SettingItem
            icon={<EyeIcon />}
            title="Discovery Settings"
            description="Adjust match preferences"
            onClick={() => setShowDiscoveryModal(true)}
          />
          
          <SettingItem
            icon={<BellIcon />}
            title="Notifications"
            description="Manage alerts and updates"
            onClick={() => setShowNotificationModal(true)}
          />
          
          <SettingItem
            icon={<FilterIcon />}
            title="Blocked Profiles"
            description="Manage blocked users"
            onClick={() => {}}
          />
        </div>

        {/* Support Section */}
        <div className="bg-white mt-4 rounded-xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b">
            <h2 className="font-semibold text-gray-800">Support</h2>
          </div>
          
          <SettingItem
            icon={<HelpIcon />}
            title="Help & FAQ"
            description="Get help with RentMate"
            onClick={() => {}}
          />
          
          <SettingItem
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            }
            title="Contact Support"
            description="Report an issue"
            onClick={() => {}}
          />
        </div>

        {/* Danger Zone */}
        <div className="bg-white mt-4 rounded-xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b">
            <h2 className="font-semibold text-red-600">Danger Zone</h2>
          </div>
          
          <SettingItem
            icon={<TrashIcon />}
            title="Delete Profile"
            description="Permanently remove your RentMate profile"
            onClick={() => setShowDeleteConfirm(true)}
            danger
          />
        </div>

        {/* App Info */}
        <div className="text-center py-6 text-gray-500 text-sm">
          <p>RentMate v1.0.0</p>
          <p className="mt-1">A CarrierPilot Feature</p>
        </div>
      </main>

      {/* Privacy Modal */}
      {showPrivacyModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center">
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[80vh] overflow-y-auto"
          >
            <div className="sticky top-0 bg-white px-4 py-4 border-b flex items-center justify-between">
              <h3 className="text-lg font-semibold">Privacy Settings</h3>
              <button
                onClick={() => setShowPrivacyModal(false)}
                className="text-gray-500 hover:text-gray-700"
                aria-label="Close privacy settings"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="p-4 space-y-6">
              {/* Photo Visibility */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Show my photo to
                </label>
                <div className="space-y-2">
                  {['everyone', 'matches_only', 'no_one'].map((option) => (
                    <button
                      key={option}
                      onClick={() => setPrivacySettings(prev => ({ ...prev, showPhotoTo: option as any }))}
                      className={`w-full p-3 rounded-xl text-left transition-all ${
                        privacySettings.showPhotoTo === option
                          ? 'bg-purple-100 border-2 border-purple-500'
                          : 'bg-gray-50 border-2 border-transparent'
                      }`}
                    >
                      <p className="font-medium capitalize">{option.replace('_', ' ')}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Contact Visibility */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Share contact info with
                </label>
                <div className="space-y-2">
                  {['matches_only', 'connected_only', 'no_one'].map((option) => (
                    <button
                      key={option}
                      onClick={() => setPrivacySettings(prev => ({ ...prev, showContactTo: option as any }))}
                      className={`w-full p-3 rounded-xl text-left transition-all ${
                        privacySettings.showContactTo === option
                          ? 'bg-purple-100 border-2 border-purple-500'
                          : 'bg-gray-50 border-2 border-transparent'
                      }`}
                    >
                      <p className="font-medium capitalize">{option.replace(/_/g, ' ')}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggle Options */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-800">Anonymous Mode</p>
                    <p className="text-sm text-gray-500">Hide name until you match</p>
                  </div>
                  <ToggleSwitch
                    enabled={privacySettings.anonymousUntilMatch}
                    onChange={(enabled) => setPrivacySettings(prev => ({ ...prev, anonymousUntilMatch: enabled }))}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-800">Show Institution</p>
                    <p className="text-sm text-gray-500">Display your college/company</p>
                  </div>
                  <ToggleSwitch
                    enabled={privacySettings.showInstitution}
                    onChange={(enabled) => setPrivacySettings(prev => ({ ...prev, showInstitution: enabled }))}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-800">Show Exact Location</p>
                    <p className="text-sm text-gray-500">Display specific locality</p>
                  </div>
                  <ToggleSwitch
                    enabled={privacySettings.showExactLocation}
                    onChange={(enabled) => setPrivacySettings(prev => ({ ...prev, showExactLocation: enabled }))}
                  />
                </div>
              </div>
            </div>
            
            <div className="sticky bottom-0 bg-white p-4 border-t">
              <button
                onClick={() => setShowPrivacyModal(false)}
                className="w-full py-3 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 transition-colors"
              >
                Save Changes
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Notification Modal */}
      {showNotificationModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center">
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[80vh] overflow-y-auto"
          >
            <div className="sticky top-0 bg-white px-4 py-4 border-b flex items-center justify-between">
              <h3 className="text-lg font-semibold">Notifications</h3>
              <button
                onClick={() => setShowNotificationModal(false)}
                className="text-gray-500 hover:text-gray-700"
                aria-label="Close notifications"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="p-4 space-y-4">
              {Object.entries(notifications).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between">
                  <p className="font-medium text-gray-800 capitalize">{key.replace(/([A-Z])/g, ' $1')}</p>
                  <ToggleSwitch
                    enabled={value}
                    onChange={(enabled) => setNotifications(prev => ({ ...prev, [key]: enabled }))}
                  />
                </div>
              ))}
            </div>
            
            <div className="sticky bottom-0 bg-white p-4 border-t">
              <button
                onClick={() => setShowNotificationModal(false)}
                className="w-full py-3 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 transition-colors"
              >
                Save Changes
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Discovery Modal */}
      {showDiscoveryModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center">
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[80vh] overflow-y-auto"
          >
            <div className="sticky top-0 bg-white px-4 py-4 border-b flex items-center justify-between">
              <h3 className="text-lg font-semibold">Discovery Settings</h3>
              <button
                onClick={() => setShowDiscoveryModal(false)}
                className="text-gray-500 hover:text-gray-700"
                aria-label="Close discovery settings"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="p-4 space-y-6">
              <div>
                <label htmlFor="match-score-slider" className="block text-sm font-medium text-gray-700 mb-2">
                  Minimum Match Score: {discovery.minMatchScore}%
                </label>
                <input
                  id="match-score-slider"
                  type="range"
                  min={30}
                  max={90}
                  step={5}
                  value={discovery.minMatchScore}
                  onChange={(e) => setDiscovery(prev => ({ ...prev, minMatchScore: Number(e.target.value) }))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                  aria-label="Minimum match score"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>30%</span>
                  <span>60%</span>
                  <span>90%</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-800">Active Profiles Only</p>
                  <p className="text-sm text-gray-500">Show only recently active users</p>
                </div>
                <ToggleSwitch
                  enabled={discovery.showActiveOnly}
                  onChange={(enabled) => setDiscovery(prev => ({ ...prev, showActiveOnly: enabled }))}
                />
              </div>
            </div>
            
            <div className="sticky bottom-0 bg-white p-4 border-t">
              <button
                onClick={() => setShowDiscoveryModal(false)}
                className="w-full py-3 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 transition-colors"
              >
                Save Changes
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl w-full max-w-sm p-6 text-center"
          >
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <TrashIcon />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Delete Profile?</h3>
            <p className="text-gray-600 mb-6">
              This will permanently delete your RentMate profile, matches, and chat history. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  // Handle delete
                  setShowDeleteConfirm(false);
                  navigate('/accommodation');
                }}
                className="flex-1 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default RentMateSettingsPage;
