import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles, X, User, ChevronRight, AlertTriangle, CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../config/apiBaseUrl';

interface ProfileStatus {
  hasProfile: boolean;
  completionPercentage: number;
  onboardingCompleted: boolean;
  currentStep: number;
  profileCompleted: boolean;
  missingFields: string[];
  canAccessAIGuidance: boolean;
  message: string;
}

interface ProfileCompletionPromptProps {
  variant?: 'banner' | 'modal' | 'card';
  onDismiss?: () => void;
  showOnlyIfIncomplete?: boolean;
}

const ProfileCompletionPrompt: React.FC<ProfileCompletionPromptProps> = ({
  variant = 'banner',
  onDismiss,
  showOnlyIfIncomplete = true
}) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [status, setStatus] = useState<ProfileStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Only fetch for students — non-students don't need profile completion for career guidance
    if (user?.role && user.role !== 'student') {
      setLoading(false);
      return;
    }
    fetchProfileStatus();
  }, [user]);

  const fetchProfileStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/v1/profile/completion-status`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      
      if (data.success) {
        setStatus(data.data);
      }
    } catch (error) {
      console.error('Error fetching profile status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    if (onDismiss) {
      onDismiss();
    }
    // Store dismissal in sessionStorage (will show again next session)
    sessionStorage.setItem('profilePromptDismissed', 'true');
  };

  const handleCompleteProfile = () => {
    navigate('/profile/complete');
  };

  // Don't show for non-students (they don't need education/career profile completion)
  if (!user || user.role !== 'student') return null;

  // Don't show if loading, dismissed, or profile is complete (if showOnlyIfIncomplete)
  if (loading || dismissed) return null;
  if (!status) return null;
  if (showOnlyIfIncomplete && status.profileCompleted) return null;
  
  // Check if dismissed this session
  if (sessionStorage.getItem('profilePromptDismissed') === 'true') return null;

  const completionColor = status.completionPercentage >= 70 
    ? 'green' 
    : status.completionPercentage >= 40 
    ? 'yellow' 
    : 'red';

  // Banner variant
  if (variant === 'banner') {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className={`relative overflow-hidden ${
            status.completionPercentage < 40
              ? 'bg-gradient-to-r from-purple-600 to-blue-600'
              : 'bg-gradient-to-r from-blue-500 to-cyan-500'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-2 text-white">
                  <Sparkles className="h-5 w-5" />
                  <span className="font-medium">
                    {status.hasProfile 
                      ? `Profile ${status.completionPercentage}% complete`
                      : 'Complete your profile for personalized AI guidance'
                    }
                  </span>
                </span>
                {status.completionPercentage < 70 && (
                  <span className="hidden sm:inline text-white/80 text-sm">
                    — {status.message}
                  </span>
                )}
              </div>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={handleCompleteProfile}
                  className="inline-flex items-center gap-1 px-4 py-1.5 bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 rounded-full text-sm font-medium hover:bg-blue-50 dark:hover:bg-blue-900/30 dark:bg-blue-900/30 transition-colors"
                >
                  {status.hasProfile ? 'Complete Profile' : 'Get Started'}
                  <ChevronRight size={16} />
                </button>
                
                {onDismiss && (
                  <button
                    onClick={handleDismiss}
                    className="text-white/80 hover:text-white p-1"
                    aria-label="Dismiss profile completion prompt"
                  >
                    <X size={20} />
                  </button>
                )}
              </div>
            </div>
            
            {/* Progress bar */}
            <div className="mt-2 h-1 bg-white dark:bg-gray-800/30 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${status.completionPercentage}%` }}
                transition={{ duration: 1, delay: 0.3 }}
                className="h-full bg-white dark:bg-gray-800 rounded-full"
              />
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    );
  }

  // Modal variant
  if (variant === 'modal') {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={handleDismiss}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 max-w-md w-full overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-6 text-white">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white dark:bg-gray-800/20 rounded-full flex items-center justify-center">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">Unlock AI Guidance</h3>
                    <p className="text-white/80 text-sm">Personalized career & education support</p>
                  </div>
                </div>
                <button onClick={handleDismiss} className="text-white/80 hover:text-white" aria-label="Close modal">
                  <X size={24} />
                </button>
              </div>
            </div>
            
            {/* Content */}
            <div className="p-6">
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Profile Completion
                  </span>
                  <span className={`text-sm font-bold ${
                    completionColor === 'green' ? 'text-green-500' :
                    completionColor === 'yellow' ? 'text-yellow-500' : 'text-red-500'
                  }`}>
                    {status.completionPercentage}%
                  </span>
                </div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${status.completionPercentage}%` }}
                    transition={{ duration: 1 }}
                    className={`h-full rounded-full ${
                      completionColor === 'green' ? 'bg-green-500' :
                      completionColor === 'yellow' ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                  />
                </div>
              </div>
              
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {status.hasProfile 
                  ? "Complete your profile to get more accurate and personalized guidance from our AI. The more we know about you, the better we can help!"
                  : "Tell us about yourself so our AI can provide personalized career guidance, college recommendations, and exam preparation strategies."
                }
              </p>
              
              {/* Benefits */}
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    Get career recommendations based on your strengths
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    Receive personalized college suggestions
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    AI-powered exam preparation strategies
                  </span>
                </div>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={handleDismiss}
                  className="flex-1 px-4 py-2.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors"
                >
                  Later
                </button>
                <button
                  onClick={handleCompleteProfile}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                >
                  Complete Profile
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    );
  }

  // Card variant
  if (variant === 'card') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:shadow-gray-900/30 border dark:border-gray-700 border-gray-200 dark:border-gray-700 overflow-hidden"
      >
        <div className="p-5">
          <div className="flex items-start gap-4">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
              status.completionPercentage < 40 
                ? 'bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 dark:bg-purple-900/30' 
                : 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 dark:bg-blue-900/30'
            }`}>
              {status.completionPercentage < 40 ? (
                <AlertTriangle className="h-6 w-6" />
              ) : (
                <User className="h-6 w-6" />
              )}
            </div>
            
            <div className="flex-1">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-1">
                {status.hasProfile 
                  ? 'Complete Your Profile'
                  : 'Set Up Your Profile'
                }
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                {status.message}
              </p>
              
              {/* Progress */}
              <div className="mb-4">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-gray-500 dark:text-gray-400">Progress</span>
                  <span className="font-medium text-gray-700 dark:text-gray-300">
                    {status.completionPercentage}%
                  </span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      completionColor === 'green' ? 'bg-green-500' :
                      completionColor === 'yellow' ? 'bg-yellow-500' : 'bg-purple-500'
                    }`}
                    style={{ width: `${status.completionPercentage}%` }}
                  />
                </div>
              </div>
              
              <button
                onClick={handleCompleteProfile}
                className="w-full px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2 text-sm font-medium"
              >
                <Sparkles size={16} />
                {status.hasProfile ? 'Continue Setup' : 'Start Now'}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return null;
};

export default ProfileCompletionPrompt;
